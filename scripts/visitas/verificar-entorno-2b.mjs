// Comprobación automática del corte de la vía A (verificación del PR #216, X-I1), sin producción.
// Levanta un servidor LOCAL que imita producción (el dist/ de esta rama sin las piezas de la 2b) y
// anota toda petición que le llegue a /api/*. Configura Playwright con `configurarEntorno`, la misma
// función que usa `entorno-prueba-2b.mjs`, y prueba que ninguna de estas llega al servidor:
// navegación, formulario (el de /contacto, `action="/api/contact"`), `sendBeacon`, `fetch` GET y
// POST, una redirección del servidor hacia /api/*, y el host con `www.`. También que
// cloudflareinsights.com se corta y que el documento sigue llegando modificado.
//
//   npx astro build
//   node scripts/visitas/verificar-entorno-2b.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { configurarEntorno, PAUSA, piezasDelBuild } from './entorno-2b-comun.mjs';

const { chromium } = process.env.PLAYWRIGHT_CORE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href)
  : createRequire(import.meta.url)('playwright');

const DIST = resolve('dist/client');
const piezas = piezasDelBuild(DIST);
const ok = (t) => console.log(`PASS ${t}`);

// Servidor local con el HTML «de producción» (modo null): sin pausa, aviso, botón ni scripts de la 2b.
const llegadas = [];
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const servidor = createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (/^\/api(\/|$)/i.test(u.pathname)) {
    llegadas.push(`${req.method} ${u.pathname}`);
    res.writeHead(204);
    return res.end();
  }
  if (u.pathname === '/redirige-a-portada') {
    res.writeHead(301, { location: '/' });
    return res.end();
  }
  if (u.pathname === '/redirige-a-api') {
    res.writeHead(302, { location: '/api/visita' });
    return res.end();
  }
  if (u.pathname.startsWith('/_astro/') && (u.pathname.includes(piezas.avisoJs) || u.pathname.includes(piezas.puenteJs))) {
    res.writeHead(404);
    return res.end();
  }
  let f = join(DIST, u.pathname === '/' ? 'index.html' : u.pathname);
  if ((!existsSync(f) || statSync(f).isDirectory()) && existsSync(`${f}.html`)) f += '.html';
  if (!existsSync(f) || statSync(f).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  let cuerpo = readFileSync(f);
  if (f.endsWith('.html')) {
    cuerpo = cuerpo.toString().replace(PAUSA, '').replace(piezas.aviso, '').replace(piezas.boton, '')
      .replace(`<script type="module" src="/_astro/${piezas.avisoJs}"></script>`, '')
      .replace(`<script type="module" src="/_astro/${piezas.puenteJs}"></script>`, '');
  }
  res.writeHead(200, { 'content-type': tipos[extname(f)] ?? 'application/octet-stream' });
  res.end(cuerpo);
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const puerto = servidor.address().port;
const SITIO = `http://localhost:${puerto}`;

const registro = [];
const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });
const context = await browser.newContext();
await configurarEntorno(context, { host: 'localhost', dist: DIST, piezas, anotar: (tipo, datos = {}) => registro.push({ tipo, ...datos }) });
const page = await context.newPage();
const intentar = async (fn) => { try { await fn(); } catch { /* el corte hace fallar la petición */ } };

// 0. El documento llega modificado (la vía A sigue funcionando).
await page.goto(`${SITIO}/`);
assert.equal(await page.locator('#aviso-cookies').count(), 1, 'aviso insertado');
assert.ok((await page.content()).includes('pauseAdRequests=1'), 'línea de pausa insertada');
ok('el documento de la copia local llega con las piezas del PR');

// 1. Navegación directa a /api/*.
await intentar(() => page.goto(`${SITIO}/api/visita`));
await intentar(() => page.goto(`${SITIO}/API/Visita`));
// 2. Redirección del servidor hacia /api/*.
await intentar(() => page.goto(`${SITIO}/redirige-a-api`));
// 2b. Una redirección normal (como .html → ruta limpia) sigue llevando a la página modificada.
assert.deepEqual(llegadas, [], `llegaron al servidor tras navegaciones y redirecciones: ${JSON.stringify(llegadas)}`);
const paginaRedir = await context.newPage();
await paginaRedir.goto(`${SITIO}/redirige-a-portada`, { waitUntil: 'commit' });
await paginaRedir.waitForURL(`${SITIO}/`);
await paginaRedir.waitForLoadState('load');
assert.equal(await paginaRedir.locator('#aviso-cookies').count(), 1, 'tras una redirección normal, el documento también llega modificado');
await paginaRedir.close();
// 3. El formulario real de /contacto (action="/api/contact"), enviado.
await page.goto(`${SITIO}/contacto`);
assert.equal(await page.locator('form[action="/api/contact"]').count(), 1, 'formulario de contacto presente');
await intentar(() => Promise.all([
  page.waitForEvent('requestfailed', { predicate: (r) => r.url().includes('/api/contact'), timeout: 5000 }),
  page.evaluate(() => HTMLFormElement.prototype.submit.call(document.querySelector('form[action="/api/contact"]'))),
]));
// 4. sendBeacon y fetch (GET y POST), y el host con www. En una pestaña nueva: la anterior quedó en
// la página de error del envío cortado.
const page2 = await context.newPage();
await page2.goto(`${SITIO}/`);
await page2.evaluate(async () => {
  navigator.sendBeacon('/api/visita', JSON.stringify({ v: 1, r: '/', ref: '', c: 'n' }));
  for (const [url, init] of [['/api/geo', {}], ['/api/consentimiento', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"v":1,"medicion":true,"publicidad":true}' }], ['/api/assistant', { method: 'POST', body: '{}' }]]) {
    try { await fetch(url, init); } catch {}
  }
  try { await fetch('https://static.cloudflareinsights.com/beacon.min.js', { mode: 'no-cors' }); } catch {}
});
await page2.waitForTimeout(1500);

// 5. El host con www.: una página servida en www.localhost (que sin el corte de www. llegaría al
// servidor) navega a /api/* y lanza sendBeacon y fetch del mismo origen.
const WWW = `http://www.localhost:${puerto}`;
const paginaWww = await context.newPage();
await paginaWww.goto(`${WWW}/politica-de-cookies`);
await paginaWww.evaluate(async () => {
  navigator.sendBeacon('/api/visita', '{}');
  try { await fetch('/api/consentimiento', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); } catch {}
});
await paginaWww.waitForTimeout(1500);
await intentar(() => paginaWww.goto(`${WWW}/api/visita`));
await paginaWww.waitForTimeout(500);

assert.deepEqual(llegadas, [], `peticiones que llegaron al servidor: ${JSON.stringify(llegadas)}`);
const cortadas = registro.filter((e) => e.tipo === 'api-cortada' || e.tipo === 'consentimiento-cortado');
const rutas = new Set(registro.filter((e) => e.tipo === 'api-cortada').map((e) => e.ruta));
for (const ruta of ['/api/visita', '/API/Visita', '/api/contact', '/api/geo', '/api/assistant']) assert.ok(rutas.has(ruta), `cortada ${ruta}`);
assert.ok(registro.some((e) => e.tipo === 'api-cortada' && e.ruta === '/api/visita' && e.metodo === 'GET' && e.recurso === 'document'), 'navegación GET /api/visita cortada');
assert.ok(registro.some((e) => e.tipo === 'api-cortada' && e.ruta === '/api/contact' && e.metodo === 'POST'), 'formulario POST /api/contact cortado');
assert.ok(registro.some((e) => e.tipo === 'consentimiento-cortado'), 'POST /api/consentimiento cortado y anotado');
assert.ok(registro.some((e) => e.tipo === 'cloudflareinsights-cortado'), 'cloudflareinsights cortado');
assert.ok(llegadas.length === 0 && registro.filter((e) => e.tipo === 'api-cortada' && e.ruta === '/api/visita').length >= 4, 'los cortes de www. también se anotan');
ok(`ninguna petición a /api/* llegó al servidor local (0 llegadas; ${cortadas.length} cortadas): navegación (también en mayúsculas), redirección del servidor, formulario de /contacto, sendBeacon, fetch GET y POST y host con www.; cloudflareinsights.com cortado`);

await browser.close();
servidor.close();
