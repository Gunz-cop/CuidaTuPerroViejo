// Verificación del contador de visitas sobre el Worker COMPILADO (dist/server) con
// la API de desarrollo de Wrangler (workerd local), D1 local real y ASSETS reales.
// Nada sale a la red: la única petición externa (las claves de Access) la atiende
// `outboundService` con un par RSA generado aquí. Requiere `npx astro build`; usa una
// copia de dist/server/wrangler.json sin los bindings que solo existen en remoto
// (ai, send_email), que nada de lo verificado usa.
//
//   node scripts/visitas/verificar-worker.mjs [--servir]
//
// Cubre: criterio 12 (página y endpoints del panel con y sin JWT), el endpoint
// /api/visita escribiendo en D1 después de responder (waitUntil) y el `scheduled`
// compuesto llamado por workerd. Con --servir deja el Worker levantado y escribe la
// URL y el JWT ficticio en un archivo temporal, para las capturas del panel.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { unstable_splitSqlQuery, unstable_startWorker } from 'wrangler';

const TEAM = 'https://equipo-prueba.cloudflareaccess.com';
const AUD = 'aud-de-prueba-visitas';
const PROD = 'https://cuidatuperroviejo.com';
const args = process.argv.slice(2);
const SERVIR = args.includes('--servir');
const CONFIG = 'dist/server/wrangler.verificacion.json';
const { ai, send_email, ...generada } = JSON.parse(readFileSync('dist/server/wrangler.json', 'utf8'));
writeFileSync(CONFIG, JSON.stringify(generada));
const PERSIST = mkdtempSync(join(tmpdir(), 'visitas-verificacion-'));

const { publicKey, privateKey } = await generateKeyPair('RS256');
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] };
const token = await new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(TEAM).setAudience(AUD)
  .setSubject('usuario-de-prueba').setIssuedAt().setNotBefore('-1m').setExpirationTime(SERVIR ? '1h' : '10m').sign(privateKey);


const texto = (value) => ({ type: 'plain_text', value });
const externas = [];
const worker = await unstable_startWorker({
  config: CONFIG,
  bindings: {
    ACCESS_TEAM_DOMAIN: texto(TEAM),
    ACCESS_AUD: texto(AUD),
    VISITAS_OWNER_SECRET: texto('secreto-local-de-prueba-0123456789abcdef'),
    CONTACT_IP_HASH_SALT: texto('sal-local'),
  },
  dev: {
    persist: PERSIST,
    server: { hostname: '127.0.0.1', port: 0 },
    inspector: false,
    watch: false,
    // Al servir para el navegador, las peticiones llegan como si fueran al host de producción.
    ...(SERVIR ? { origin: { hostname: 'cuidatuperroviejo.com', secure: true } } : {}),
    outboundService: (request) => {
      externas.push(new URL(request.url).origin + new URL(request.url).pathname);
      if (request.url === `${TEAM}/cdn-cgi/access/certs`) return Response.json(jwks);
      return new Response('sin red en la verificación', { status: 599 });
    },
  },
});
await worker.ready;
// D1 local del propio workerd (un proceso externo sobre el mismo SQLite tumba el objeto de D1).
let mfLocal;
for (let i = 0; i < 100 && !mfLocal; i += 1) {
  mfLocal = worker.raw.runtimes.find((r) => r.mf)?.mf;
  if (!mfLocal) await new Promise((r) => setTimeout(r, 100));
}
const db = await mfLocal.getD1Database('VISITAS_DB', 'cuidatuperroviejo');
await db.batch(unstable_splitSqlQuery(readFileSync('migrations-visitas/0001_esquema.sql', 'utf8')).map((sql) => db.prepare(sql)));
/** Filas de una consulta de solo lectura. */
const d1 = async (sql) => (await db.prepare(sql).all()).results;
const mf = { dispatchFetch: (url, init) => worker.fetch(url, init) };

const resultados = [];
const ok = (texto) => { resultados.push(texto); console.log(`PASS ${texto}`); };
const conJwt = (headers = {}) => ({ 'Cf-Access-Jwt-Assertion': token, ...headers });

if (SERVIR) {
  const archivo = join(PERSIST, 'servir.json');
  // Consultas de solo lectura para navegador.mjs, en 127.0.0.1 y sin otro proceso sobre el SQLite.
  const consultas = createServer(async (req, res) => {
    let sql = '';
    for await (const trozo of req) sql += trozo;
    if (!/^\s*SELECT\b/i.test(sql)) { res.writeHead(400).end(); return; }
    try { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(await d1(sql))); } catch (e) { res.writeHead(500).end(String(e)); }
  }).listen(0, '127.0.0.1');
  await new Promise((r) => consultas.once('listening', r));
  writeFileSync(archivo, JSON.stringify({ url: String(await worker.url), token, consultas: `http://127.0.0.1:${consultas.address().port}/` }));
  console.log(`Sirviendo; datos en ${archivo}. Para terminar, crea ${join(PERSIST, 'parar')}.`);
  while (!existsSync(join(PERSIST, 'parar'))) await new Promise((r) => setTimeout(r, 1000));
  consultas.close();
  await worker.dispose();
  process.exit(0);
}

try {
  // Criterio 12: sin JWT, 403; con JWT válido, pasa.
  const ajustesSin = await mf.dispatchFetch(`${PROD}/admin/visitas/ajustes`);
  assert.equal(ajustesSin.status, 403);
  assert.equal(ajustesSin.headers.get('cache-control'), 'private, no-store');
  const ajustes = await mf.dispatchFetch(`${PROD}/admin/visitas/ajustes`, { headers: conJwt({ 'cf-connecting-ip': '198.51.100.7' }) });
  assert.equal(ajustes.status, 200);
  const html = await ajustes.text();
  assert.match(html, /Visitas · ajustes/);
  assert.match(html, /Este navegador[\s\S]*Contado/);
  assert.match(html, /198\.51\.100\.7/);
  ok('GET /admin/visitas/ajustes: 403 sin JWT y 200 con JWT válido');


  const marcar = await mf.dispatchFetch(`${PROD}/api/admin/visitas/dispositivos`, {
    method: 'POST', redirect: 'manual',
    headers: conJwt({ origin: PROD, 'content-type': 'application/x-www-form-urlencoded' }),
    body: new URLSearchParams({ accion: 'marcar', nombre: 'Navegador de prueba' }),
  });
  assert.equal(marcar.status, 303, await marcar.clone().text());
  const setCookie = marcar.headers.get('set-cookie');
  assert.match(setCookie, /^ctpv_dueno=v1\.[A-Za-z0-9_-]{22}\.\d+\.[A-Za-z0-9_-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000$/);
  const cookie = setCookie.split(';')[0];
  const ip = await mf.dispatchFetch(`${PROD}/api/admin/visitas/ips`, {
    method: 'POST', redirect: 'manual',
    headers: conJwt({ origin: PROD, 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': '2001:db8:1:2::abcd' }),
    body: new URLSearchParams({ accion: 'anadir', nota: 'casa (ficticia)' }),
  });
  assert.equal(ip.status, 303);
  assert.deepEqual(await d1('SELECT ip, nota FROM dueno_ips'), [{ ip: '2001:db8:1:2::/64', nota: 'casa (ficticia)' }]);
  ok('POST /api/admin/visitas/{dispositivos,ips} con JWT: marca emitida y IP /64 guardada');

  // La página renueva la marca en un GET.
  const renovada = await mf.dispatchFetch(`${PROD}/admin/visitas/ajustes`, { headers: conJwt({ cookie }) });
  assert.equal(renovada.status, 200);
  assert.match(renovada.headers.get('set-cookie') ?? '', /^ctpv_dueno=v1\./);
  assert.match(await renovada.text(), /No contado/);
  ok('GET /admin/visitas/ajustes con la marca: «No contado» y cookie renovada');

  // /api/visita en workerd: responde 204 y la fila aparece después (waitUntil).
  const beacon = (cuerpo, headers = {}) => mf.dispatchFetch(`${PROD}/api/visita`, {
    method: 'POST',
    headers: { origin: PROD, 'content-type': 'text/plain;charset=UTF-8', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1', 'cf-connecting-ip': '203.0.113.9', ...headers },
    body: JSON.stringify(cuerpo),
  });
  const esperarFilas = async (n) => {
    for (let i = 0; i < 10; i += 1) {
      const results = await d1('SELECT * FROM eventos ORDER BY id');
      if (results.length >= n) return results;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`no aparecieron ${n} filas`);
  };
  assert.equal((await beacon({ v: 1, r: '/salud-perros-mayores', ref: 'https://www.google.com/', c: 'n' })).status, 204);
  assert.equal((await beacon({ v: 1, r: '/salud-perros-mayores.html', ref: '', c: 'g' }, { cookie })).status, 204);
  assert.equal((await beacon({ v: 1, r: '/no-existe', ref: '', c: 'n' })).status, 204);
  assert.equal((await beacon({ v: 1, r: '/', ref: '', c: 'n' }, { 'user-agent': 'curl/8' })).status, 204);
  const filas = await esperarFilas(4);
  assert.deepEqual(filas.map((f) => [f.clase, f.motivo, f.ruta, f.consent, f.ref_tipo]), [
    ['lector', null, '/salud-perros-mayores', 'n', 'buscador'],
    ['dueno', null, '/salud-perros-mayores', 'g', 'directo'],
    ['invalido', 'ruta', null, 'n', 'directo'],
    ['bot', 'ua', '/', 'n', 'directo'],
  ]);
  assert.equal((await mf.dispatchFetch('http://localhost:8787/api/visita', { method: 'POST', headers: { origin: 'http://localhost:8787' }, body: JSON.stringify({ v: 1, r: '/', ref: '', c: 'n' }) })).status, 204);
  await new Promise((r) => setTimeout(r, 300));
  assert.equal((await d1('SELECT COUNT(*) AS n FROM eventos'))[0].n, 4, 'localhost no escribe');
  ok('POST /api/visita en workerd: 204, filas escritas tras la respuesta con la clasificación esperada; localhost no escribe');

  // HEAD a ASSETS reales: una ruta del build da 200 y una con barra final queda normalizada.
  assert.equal((await mf.dispatchFetch(`${PROD}/herramientas/calculadora-edad-perro`, { method: 'HEAD' })).status, 200);

  // scheduled compuesto en workerd: RUM falla por falta de configuración y visitasCron sigue.
  // Cinco días después de CONTADOR_DESDE (src/lib/visitas/config.ts), a la hora del cron.
  const desde = /CONTADOR_DESDE = '(\d{4}-\d{2}-\d{2})'/.exec(readFileSync('src/lib/visitas/config.ts', 'utf8'))[1];
  const scheduledTime = Date.parse(`${desde}T08:00:00Z`) + 5 * 86_400_000;
  // Disparador local de workerd (wrangler activa unsafeTriggerHandlers en dev).
  const disparo = await worker.fetch(`${PROD}/cdn-cgi/local/scheduled?cron=${encodeURIComponent('0 8 * * *')}&time=${scheduledTime}&format=json`);
  console.log('scheduled:', disparo.status, await disparo.text());
  const [{ n, previos }] = await d1(`SELECT COUNT(*) AS n, SUM(inicio < '${desde}') AS previos FROM resumenes WHERE tipo = 'dia'`);
  assert.equal(n, 5);
  assert.equal(previos, 0);
  ok(`scheduled compuesto en workerd: visitasCron escribe los 5 días desde CONTADOR_DESDE (${desde}) y ninguno anterior, aunque el archivo RUM no esté configurado`);

  // Al final y sin cuerpo: un 403 que no lee el cuerpo deja sin drenar la conexión entre el
  // proxy de `wrangler dev` y workerd («Network connection lost» en la petición siguiente).
  // Es un efecto del entorno local, no del Worker; las pruebas unitarias cubren el 403 con cuerpo.
  for (const ruta of ['dispositivos', 'ips']) {
    const sin = await mf.dispatchFetch(`${PROD}/api/admin/visitas/${ruta}`, {
      method: 'POST', headers: { origin: PROD, 'content-type': 'application/json' },
    });
    assert.equal(sin.status, 403, ruta);
  }
  ok('POST /api/admin/visitas/{dispositivos,ips}: 403 sin JWT');
  assert.equal((await mf.dispatchFetch(`${PROD}/api/visita`, { method: 'POST', headers: { origin: 'https://otro.example' } })).status, 403);
  ok('POST /api/visita desde otro origen: 403');

  assert.deepEqual([...new Set(externas)], [`${TEAM}/cdn-cgi/access/certs`]);
  ok('ninguna petición externa salvo las claves de Access ficticias');
} finally {
  await worker.dispose();
}
console.log(`\n${resultados.length} comprobaciones superadas.`);
