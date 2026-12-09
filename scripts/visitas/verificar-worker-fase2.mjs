// Fase 2, criterio 4 del relevo: la persona de punta a punta sobre el Worker COMPILADO, con
// workerd local, D1 local real y sin bindings remotos (mismo método que verificar-worker.mjs).
// Se compila con una copia local de src/lib/visitas/config.ts en el modo 'propio' y con
// AVISO_COOKIES_DESDE fijado, que NO se sube. Las peticiones llevan el host de producción y
// las cookies puestas a mano; nada sale a la red.
//
//   node scripts/visitas/verificar-worker-fase2.mjs <raíz de la copia compilada>
//
// Con la raíz del propio repositorio (AVISO_MODO = null, lo que se fusiona) comprueba solo
// que el endpoint responde 404 sin cookies y que la portada no trae el aviso.
//
// Lee AVISO_MODO y AVISO_COOKIES_DESDE de la copia. Si el día local de hoy es igual o
// posterior a AVISO_COOKIES_DESDE, comprueba aceptar → dos páginas vistas con vid →
// retirada; si es anterior, comprueba que el evento ignora ctpv_vid (SDD §7, paso 8).
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { unstable_splitSqlQuery, unstable_startWorker } from 'wrangler';

const RAIZ = process.argv[2];
if (!RAIZ) throw new Error('uso: verificar-worker-fase2.mjs <raíz de la copia compilada>');
const PROD = 'https://cuidatuperroviejo.com';
const config = readFileSync(join(RAIZ, 'src/lib/visitas/config.ts'), 'utf8');
const modo = /export const AVISO_MODO = (null|'propio') as AvisoModo;/.exec(config)?.[1];
const desde = /export const AVISO_COOKIES_DESDE: string \| null = '(\d{4}-\d{2}-\d{2})';/.exec(config)?.[1];
// Con AVISO_MODO = null (lo que se fusiona) solo se comprueba el 404 sin cookies (criterio 1).
const SIN_AVISO = modo === 'null';
assert.ok(SIN_AVISO || modo === "'propio'", `AVISO_MODO no reconocido: ${modo}`);
assert.ok(SIN_AVISO || desde, 'la copia en el modo propio debe fijar AVISO_COOKIES_DESDE');
const hoy = new Date(Date.now() - 6 * 3600_000).toISOString().slice(0, 10);
const avisoActivoHoy = !SIN_AVISO && hoy >= desde;
console.log(SIN_AVISO ? 'AVISO_MODO = null: se espera 404 sin cookies'
  : `AVISO_COOKIES_DESDE = ${desde}; hoy (local) = ${hoy}; se espera ${avisoActivoHoy ? 'que se cuente la persona' : 'que se ignore ctpv_vid'}`);

const CONFIG = join(RAIZ, 'dist/server/wrangler.verificacion.json');
const { ai, send_email, ...generada } = JSON.parse(readFileSync(join(RAIZ, 'dist/server/wrangler.json'), 'utf8'));
writeFileSync(CONFIG, JSON.stringify(generada));
const externas = [];
const texto = (value) => ({ type: 'plain_text', value });
const worker = await unstable_startWorker({
  config: CONFIG,
  bindings: { CONTACT_IP_HASH_SALT: texto('sal-local'), VISITAS_OWNER_SECRET: texto('secreto-local-de-prueba-0123456789abcdef') },
  dev: {
    persist: mkdtempSync(join(tmpdir(), 'visitas-fase2-')),
    server: { hostname: '127.0.0.1', port: 0 },
    inspector: false,
    watch: false,
    outboundService: (request) => {
      externas.push(new URL(request.url).origin);
      return new Response('sin red en la verificación', { status: 599 });
    },
  },
});
await worker.ready;
let mf;
for (let i = 0; i < 100 && !mf; i += 1) {
  mf = worker.raw.runtimes.find((r) => r.mf)?.mf;
  if (!mf) await new Promise((r) => setTimeout(r, 100));
}
const db = await mf.getD1Database('VISITAS_DB', 'cuidatuperroviejo');
await db.batch(unstable_splitSqlQuery(readFileSync('migrations-visitas/0001_esquema.sql', 'utf8')).map((sql) => db.prepare(sql)));
const d1 = async (sql) => (await db.prepare(sql).all()).results;
const resultados = [];
const ok = (t) => { resultados.push(t); console.log(`PASS ${t}`); };
const esperar = async (fn, descripcion) => {
  for (let i = 0; i < 30; i += 1) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`no se cumplió: ${descripcion}`);
};
const IP = '203.0.113.9'; // TEST-NET-3 (RFC 5737)
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
const consentir = (medicion, cookie) => worker.fetch(`${PROD}/api/consentimiento`, {
  method: 'POST',
  headers: { origin: PROD, 'content-type': 'application/json', 'cf-connecting-ip': IP, ...(cookie ? { cookie } : {}) },
  body: JSON.stringify({ v: 1, medicion, publicidad: false }),
});
// El `cf` por defecto de Miniflare trae un ASN de centro de datos (el endpoint lo clasificaría
// como bot, motivo centro_datos): se fija uno residencial ficticio, como en las pruebas.
const CF = { asn: 11830, country: 'CR' };
const beacon = (ruta, c, cookie) => worker.fetch(`${PROD}/api/visita`, {
  method: 'POST',
  cf: CF,
  headers: { origin: PROD, 'content-type': 'text/plain;charset=UTF-8', 'user-agent': UA, 'cf-connecting-ip': IP, ...(cookie ? { cookie } : {}) },
  body: JSON.stringify({ v: 1, r: ruta, ref: '', c }),
});

try {
  if (SIN_AVISO) {
    for (const medicion of [true, false]) {
      const r = await consentir(medicion, 'ctpv_vid=VVVVVVVVVVVVVVVVVVVVVV');
      assert.equal(r.status, 404);
      assert.deepEqual(r.headers.getSetCookie(), []);
    }
    const portada = await (await worker.fetch(`${PROD}/`)).text();
    assert.doesNotMatch(portada, /aviso-cookies|Preferencias de cookies|api\/consentimiento/);
    assert.equal((await d1('SELECT COUNT(*) AS n FROM eventos')).at(0).n + (await d1('SELECT COUNT(*) AS n FROM personas')).at(0).n, 0);
    ok('workerd con AVISO_MODO = null: POST /api/consentimiento responde 404 sin Set-Cookie ni escritura, y la portada no trae el aviso');
    assert.deepEqual(externas, []);
    ok('ninguna petición externa');
    process.exitCode = 0;
  } else {
    // Aceptar en el Worker compilado: 204, no-store, las dos cookies y ninguna escritura en D1.
    const aceptar = await consentir(true);
    assert.equal(aceptar.status, 204);
    assert.equal(aceptar.headers.get('cache-control'), 'no-store');
    const setCookie = aceptar.headers.getSetCookie();
    assert.equal(setCookie[0], 'ctpv_consent=v1.m1.p0; Path=/; Secure; SameSite=Lax; Max-Age=34128000');
    const vid = /^ctpv_vid=([A-Za-z0-9_-]{22}); Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=34128000$/.exec(setCookie[1])?.[1];
    assert.ok(vid, setCookie[1]);
    assert.equal(setCookie.length, 2);
    await new Promise((r) => setTimeout(r, 300));
    assert.equal((await d1('SELECT COUNT(*) AS n FROM personas'))[0].n, 0);
    ok('workerd: aceptar responde 204 con no-store, ctpv_consent = v1.m1.p0 y ctpv_vid HttpOnly, sin escribir en D1');
    const cookie = `ctpv_consent=v1.m1.p0; ctpv_vid=${vid}`;

    // Dos páginas vistas con la cookie y c = 'a'.
    assert.equal((await beacon('/herramientas', 'a', cookie)).status, 204);
    assert.equal((await beacon('/herramientas/calculadora-edad-perro', 'a', cookie)).status, 204);
    await esperar(async () => (await d1('SELECT COUNT(*) AS n FROM eventos'))[0].n === 2, 'dos eventos');
    const eventos = await d1('SELECT dia, clase, consent, vid, visita_nueva FROM eventos ORDER BY id');

    if (!avisoActivoHoy) {
      assert.deepEqual(eventos.map((e) => [e.dia, e.clase, e.consent, e.vid]), [[hoy, 'lector', 'a', null], [hoy, 'lector', 'a', null]]);
      assert.equal((await d1('SELECT COUNT(*) AS n FROM personas'))[0].n, 0);
      ok(`workerd: con el día del evento (${hoy}) anterior a AVISO_COOKIES_DESDE (${desde}), ctpv_vid se ignora aunque c = 'a': eventos sin vid y ninguna fila en personas`);
    } else {
      assert.deepEqual(eventos.map((e) => [e.clase, e.consent, e.vid, e.visita_nueva]), [['lector', 'a', vid, 1], ['lector', 'a', vid, 0]]);
      const personas = await d1('SELECT vid, vistas_dia, dia_ultima FROM personas');
      assert.deepEqual(personas, [{ vid, vistas_dia: 2, dia_ultima: hoy }]);
      ok(`workerd: aceptar y dos páginas vistas → una fila en personas (vistas_dia = 2) y eventos.vid en las dos, con una visita nueva`);

      // Otro lector ficticio que no debe tocarse, y un resumen cerrado de prueba.
      const OTRO = 'OOOOOOOOOOOOOOOOOOOOOO';
      assert.equal((await beacon('/herramientas', 'a', `ctpv_vid=${OTRO}`)).status, 204);
      await esperar(async () => (await d1('SELECT COUNT(*) AS n FROM personas'))[0].n === 2, 'segunda persona');
      await db.prepare(`INSERT INTO resumenes VALUES ('dia', '2026-11-30', 7, 3, 2, 1, 1, 2, 1, 2, 0, 0, 0, 0, 0, 'cerrado', 0)`).run();
      const resumenAntes = await d1('SELECT * FROM resumenes');

      // Retirada con la cookie: Max-Age=0, sin eventos con ese vid ni fila en personas.
      const retirar = await consentir(false, cookie);
      assert.equal(retirar.status, 204);
      assert.deepEqual(retirar.headers.getSetCookie(), [
        'ctpv_consent=v1.m0.p0; Path=/; Secure; SameSite=Lax; Max-Age=34128000',
        'ctpv_vid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
      ]);
      await esperar(async () => (await d1(`SELECT COUNT(*) AS n FROM personas WHERE vid = '${vid}'`))[0].n === 0, 'persona borrada');
      assert.equal((await d1(`SELECT COUNT(*) AS n FROM eventos WHERE vid = '${vid}'`))[0].n, 0);
      assert.equal((await d1('SELECT COUNT(*) AS n FROM eventos')).at(0).n, 3, 'los eventos quedan como vistas anónimas');
      assert.deepEqual(await d1('SELECT vid FROM personas'), [{ vid: OTRO }]);
      assert.deepEqual(await d1(`SELECT vid FROM eventos WHERE vid IS NOT NULL`), [{ vid: OTRO }]);
      assert.deepEqual(await d1('SELECT * FROM resumenes'), resumenAntes);
      ok('workerd: retirar → Set-Cookie ctpv_vid Max-Age=0; ningún evento con ese vid ni fila en personas; el otro lector intacto y el resumen cerrado de prueba sin cambios');

      // Tras la retirada, una página vista sin ctpv_vid (el navegador ya la borró) y c = 'r'.
      assert.equal((await beacon('/herramientas', 'r', 'ctpv_consent=v1.m0.p0')).status, 204);
      await esperar(async () => (await d1('SELECT COUNT(*) AS n FROM eventos')).at(0).n === 4, 'cuarto evento');
      assert.deepEqual((await d1('SELECT consent, vid FROM eventos ORDER BY id DESC LIMIT 1'))[0], { consent: 'r', vid: null });
      ok("workerd: después de retirar, la siguiente página vista (c = 'r') se cuenta sin vid");
    }

    assert.deepEqual(externas, []);
    ok('ninguna petición externa');
  }
} finally {
  await worker.dispose();
}
console.log(`\n${resultados.length} comprobaciones superadas.`);
