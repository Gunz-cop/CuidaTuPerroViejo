// Comprueba en Chromium real que los tres formularios POST de /admin/contact-messages
// llegan a /api/admin/contact-messages/[id] y no los rechaza con 403 el control de origen
// (Astro `checkOrigin` o `guardAdmin`). Corre sobre el Worker COMPILADO (dist/server) con
// la API de desarrollo de Wrangler (workerd local) y una D1 local temporal.
//
// Cloudflare Access se sustituye SOLO aquí: `ACCESS_TEAM_DOMAIN` y `ACCESS_AUD` apuntan a
// un equipo ficticio, las claves las sirve `outboundService` con un par RSA generado en
// esta ejecución y el navegador envía el JWT en `Cf-Access-Jwt-Assertion`, como hace el
// borde de Access. `guardAdmin` verifica el JWT de verdad; el código de producción no cambia.
// Ninguna petición sale de la máquina: todo lo que no va al Worker se aborta.
//
// Control negativo: la misma página servida con `Referrer-Policy: no-referrer`
// (reescrita en el navegador) debe producir `Origin: null` y un 403; si no, la prueba no
// distingue el fallo que busca.
//
//   npx astro build
//   node scripts/admin/verificar-formularios-contacto.mjs
//
// Usa el Playwright y el Chromium instalados aparte (no son dependencias del repo).
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { unstable_splitSqlQuery, unstable_startWorker } from 'wrangler';

const { chromium } = createRequire(import.meta.url)('playwright');

const TEAM = 'https://equipo-prueba.cloudflareaccess.com';
const AUD = 'aud-de-prueba-contacto';
const CONFIG = 'dist/server/wrangler.verificacion-contacto.json';
// Sin `ai` ni `send_email`, que solo existen en remoto; `sendContactEmail` no envía nada sin binding.
const { ai, send_email, ...generada } = JSON.parse(readFileSync('dist/server/wrangler.json', 'utf8'));
writeFileSync(CONFIG, JSON.stringify(generada));
const PERSIST = mkdtempSync(join(tmpdir(), 'contacto-verificacion-'));

const { publicKey, privateKey } = await generateKeyPair('RS256');
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] };
const token = await new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(TEAM).setAudience(AUD)
  .setSubject('usuario-de-prueba').setIssuedAt().setNotBefore('-1m').setExpirationTime('15m').sign(privateKey);

const texto = (value) => ({ type: 'plain_text', value });
const worker = await unstable_startWorker({
  config: CONFIG,
  bindings: { ACCESS_TEAM_DOMAIN: texto(TEAM), ACCESS_AUD: texto(AUD), CONTACT_IP_HASH_SALT: texto('sal-local') },
  dev: {
    persist: PERSIST,
    server: { hostname: '127.0.0.1', port: 0 },
    inspector: false,
    watch: false,
    outboundService: (request) => {
      if (request.url === `${TEAM}/cdn-cgi/access/certs`) return Response.json(jwks);
      return new Response('sin red en la verificación', { status: 599 });
    },
  },
});

const resultados = [];
const ok = (t) => { resultados.push(t); console.log(`PASS ${t}`); };
let browser;

try {
  await worker.ready;
  const BASE = String(await worker.url).replace(/\/$/, '');
  const db = await worker.raw.runtimes[0].mf.getD1Database('CONTACT_DB', 'cuidatuperroviejo');
  await db.batch(unstable_splitSqlQuery(readFileSync('migrations/0001_contact_messages.sql', 'utf8')).map((sql) => db.prepare(sql)));
  const insertar = (asunto) => db.prepare(
    `INSERT INTO contact_messages (name, email, subject, message, status, created_at)
     VALUES ('Persona ficticia', 'ficticia@example.invalid', ?, 'Mensaje de prueba', 'quarantine', datetime('now'))`,
  ).bind(asunto).run();
  for (const asunto of ['Uno', 'Dos', 'Tres', 'Cuatro']) await insertar(asunto);
  const estado = async (id) => (await db.prepare('SELECT status FROM contact_messages WHERE id = ?').bind(id).first()).status;

  // Premisa: sin JWT, o con `Origin: null`, el POST se rechaza con 403.
  const post = (headers) => fetch(`${BASE}/api/admin/contact-messages/1`, {
    method: 'POST', redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    body: new URLSearchParams({ status: 'allowed' }),
  });
  assert.equal((await post({ origin: BASE })).status, 403);
  assert.equal((await post({ origin: 'null', 'Cf-Access-Jwt-Assertion': token })).status, 403);
  assert.equal(await estado(1), 'quarantine');
  ok('premisa: POST sin JWT → 403; POST con JWT y Origin: null → 403; la fila no cambia');

  browser = await chromium.launch();
  /** Contexto con el JWT que añadiría Access y sin red fuera del Worker. */
  const contexto = async () => {
    const context = await browser.newContext({ extraHTTPHeaders: { 'Cf-Access-Jwt-Assertion': token } });
    await context.route((url) => url.origin !== BASE, (r) => r.abort('blockedbyclient'));
    return context;
  };
  /** Envía el formulario cuyo botón tiene `texto` en el artículo `id` y devuelve lo que vio el navegador. */
  const enviar = async (page, id, boton) => {
    const article = page.locator('article', { has: page.locator('.meta', { hasText: `#${id}` }) });
    const peticion = page.waitForRequest((r) => r.method() === 'POST' && new URL(r.url()).pathname === `/api/admin/contact-messages/${id}`);
    await Promise.all([page.waitForLoadState('load'), article.getByRole('button', { name: boton }).click()]);
    const request = await peticion;
    const cabeceras = await request.allHeaders();
    const respuesta = await request.response();
    return { origin: cabeceras.origin, site: cabeceras['sec-fetch-site'], status: respuesta.status(), destino: page.url() };
  };

  // Caso real: la página tal como la sirve el Worker.
  {
    const context = await contexto();
    const page = await context.newPage();
    const get = await page.goto(`${BASE}/admin/contact-messages`);
    assert.equal(get.status(), 200);
    const politica = (await get.allHeaders())['referrer-policy'];
    console.log(`  GET /admin/contact-messages → 200, Referrer-Policy: ${politica}`);
    const casos = [
      { id: 1, boton: 'Marcar allowed', esperado: 'allowed' },
      { id: 2, boton: 'Allowed y notificar', esperado: 'allowed' },
      { id: 3, boton: 'Marcar rejected', esperado: 'rejected' },
    ];
    for (const { id, boton, esperado } of casos) {
      await page.goto(`${BASE}/admin/contact-messages?status=quarantine`);
      const r = await enviar(page, id, boton);
      console.log(`  «${boton}» #${id}: Origin=${r.origin}, Sec-Fetch-Site=${r.site}, POST → ${r.status}, destino ${new URL(r.destino).pathname}${new URL(r.destino).search}`);
      assert.equal(r.origin, BASE);
      // Playwright no siempre expone `Sec-Fetch-Site` en un POST redirigido; si aparece, debe ser same-origin.
      assert.ok(r.site === undefined || r.site === 'same-origin', `Sec-Fetch-Site=${r.site}`);
      assert.equal(r.status, 303);
      assert.equal(new URL(r.destino).search, `?status=${esperado}`);
      assert.equal(await estado(id), esperado);
    }
    ok(`los tres formularios funcionan en Chromium con Referrer-Policy: ${politica} (Origin propio, 303, fila actualizada)`);
    await context.close();
  }

  // Control negativo: la misma página con `no-referrer` debe fallar con 403.
  {
    const context = await contexto();
    await context.route((url) => url.origin === BASE && url.pathname === '/admin/contact-messages', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, headers: { ...response.headers(), 'referrer-policy': 'no-referrer' } });
    });
    const page = await context.newPage();
    await page.goto(`${BASE}/admin/contact-messages?status=quarantine`);
    const r = await enviar(page, 4, 'Marcar allowed');
    console.log(`  control con no-referrer: Origin=${r.origin}, Sec-Fetch-Site=${r.site}, POST → ${r.status}`);
    assert.equal(r.origin, 'null');
    assert.equal(r.status, 403);
    assert.equal(await estado(4), 'quarantine');
    ok('control negativo: con Referrer-Policy: no-referrer Chromium envía Origin: null y el POST recibe 403');
    await context.close();
  }

  console.log(`\n${resultados.length} comprobaciones superadas.`);
} finally {
  await browser?.close();
  await worker.dispose();
  rmSync(CONFIG, { force: true });
  rmSync(PERSIST, { recursive: true, force: true });
}
