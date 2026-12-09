// Criterios 2, 3 y 6 (cookie) de la fase 1 en Chromium real, contra el Worker compilado
// servido por `node scripts/visitas/verificar-worker.mjs --servir`. Todo tráfico a
// terceros (anuncios incluidos) se bloquea. playwright-core NO es dependencia del repo:
// se instala aparte, p. ej. en una carpeta temporal, con un Chromium ya descargado.
//
//   node scripts/visitas/navegador.mjs <servir.json>
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// PLAYWRIGHT_CORE: ruta a node_modules/playwright-core/index.mjs de la instalación aparte.
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');

const datos = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const BASE = datos.url.replace(/\/$/, '');
const CHROME = process.env.CHROME ?? `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1223/chrome-win64/chrome.exe`;
/** Consulta de solo lectura a la D1 local, a través del servidor de consultas de --servir. */
const d1 = async (sql) => (await fetch(datos.consultas, { method: 'POST', body: sql })).json();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const PAGINA_A = '/herramientas/calculadora-edad-perro';
const PAGINA_B = '/herramientas';
const resultados = [];
const ok = (t) => { resultados.push(t); console.log(`PASS ${t}`); };

// Nada sale del equipo: sin anuncios ni terceros (evita impresiones y cookies ajenas).
const aislar = (context) => context.route((url) => url.origin !== new URL(BASE).origin, (r) => r.abort('blockedbyclient'));
const beacons = (context) => {
  aislar(context);
  const lista = [];
  context.on('request', (r) => { if (new URL(r.url()).pathname === '/api/visita') lista.push(r); });
  return lista;
};

// Criterio 3: Playwright por defecto (navigator.webdriver = true).
{
  const browser = await chromium.launch({ executablePath: CHROME });
  const context = await browser.newContext();
  const lista = beacons(context);
  const page = await context.newPage();
  await page.goto(BASE + PAGINA_A, { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => navigator.webdriver), true);
  await espera(1500);
  assert.equal(lista.length, 0);
  ok('criterio 3: Playwright headless con navigator.webdriver = true no envía nada (0 beacons)');
  await browser.close();
}

// Navegador "real": sin la marca de automatización y con la bfcache activa.
const lanzar = (headless = true) => chromium.launch({
  executablePath: CHROME,
  headless,
  args: ['--disable-blink-features=AutomationControlled', '--window-position=0,0', '--window-size=900,700'],
  ignoreDefaultArgs: ['--disable-back-forward-cache'],
});

// Criterio 2a: una carga visible → exactamente un beacon.
{
  const browser = await lanzar();
  const context = await browser.newContext();
  const lista = beacons(context);
  const page = await context.newPage();
  await page.goto(BASE + PAGINA_A, { waitUntil: 'load' });
  assert.equal(await page.evaluate(() => navigator.webdriver), false);
  await espera(1500);
  assert.equal(lista.length, 1);
  const cuerpo = JSON.parse(lista[0].postData());
  assert.deepEqual(Object.keys(cuerpo).sort(), ['c', 'r', 'ref', 'v']);
  assert.equal(cuerpo.r, PAGINA_A);
  const cabeceras = await lista[0].allHeaders();
  assert.equal(cabeceras.cookie, undefined, 'sin cookies del lector');
  assert.deepEqual(await context.cookies(BASE), [], 'ninguna cookie al lector');
  assert.equal(await page.evaluate(() => localStorage.length), 0);
  ok('criterio 2: una carga visible produce exactamente un beacon {v,r,ref,c}; el lector no recibe cookies ni localStorage');

  await browser.close();
}

// Criterio 2c (prueba directa de bfcache con pageshow.persisted).
{
  const browser = await lanzar();
  const context = await browser.newContext();
  await context.addInitScript(() => { addEventListener('pageshow', (e) => { if (e.persisted) sessionStorage.setItem('bf', '1'); }); });
  const lista = beacons(context);
  const page = await context.newPage();
  await page.goto(BASE + PAGINA_A, { waitUntil: 'load' });
  await espera(800);
  await page.goto(BASE + PAGINA_B, { waitUntil: 'load' });
  await espera(800);
  await page.goBack({ waitUntil: 'commit' });
  await espera(1500);
  const bf = await page.evaluate(() => sessionStorage.getItem('bf'));
  console.log(`  pageshow.persisted tras retroceder: ${bf === '1'}; beacons ${lista.length}`);
  assert.equal(bf, '1', 'la página se restauró desde la bfcache');
  assert.equal(lista.length, 2);
  ok('criterio 2: restauración desde la bfcache confirmada (pageshow.persisted) sin reenvío');
  await browser.close();
}

// Criterio 2b: pestaña en segundo plano. Playwright emula foco y visibilidad en las
// pestañas que controla, así que aquí Chrome se lanza aparte (sin --enable-automation,
// sin red externa) y se maneja por CDP crudo: la pestaña se abre de verdad en segundo
// plano con Target.createTarget({ background: true }) y luego se activa.
{
  const { spawn } = await import('node:child_process');
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const perfil = mkdtempSync(join(tmpdir(), 'visitas-chrome-'));
  const PUERTO = 9333;
  const chrome = spawn(CHROME, ['--window-position=40,40', '--window-size=800,600', '--disable-features=CalculateNativeWinOcclusion',
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${perfil}`,
    '--no-first-run', '--no-default-browser-check', BASE + PAGINA_B], { stdio: 'ignore' });
  try {
    let version;
    for (let i = 0; i < 40 && !version; i += 1) { try { version = await (await fetch(`http://127.0.0.1:${PUERTO}/json/version`)).json(); } catch { await espera(250); } }
    const ws = new WebSocket(version.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    let siguiente = 0;
    const pendientes = new Map();
    const beaconsCdp = [];
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pendientes.has(m.id)) { pendientes.get(m.id)(m); pendientes.delete(m.id); }
      if (m.method === 'Network.requestWillBeSent' && new URL(m.params.request.url).pathname === '/api/visita') beaconsCdp.push(m.params.request);
    });
    const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      const id = ++siguiente;
      pendientes.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
      ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
    await espera(2000);
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', background: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Network.enable', {}, sessionId);
    await send('Page.enable', {}, sessionId);
    const valor = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true }, sessionId)).result.value;
    await send('Page.navigate', { url: BASE + PAGINA_A }, sessionId);
    for (let i = 0; i < 40 && (await valor('document.readyState')) !== 'complete'; i += 1) await espera(250);
    await espera(1500);
    const estado = await valor('document.visibilityState');
    const webdriver = await valor('navigator.webdriver');
    console.log(`  pestaña de fondo: visibilityState=${estado}, webdriver=${webdriver}, beacons=${beaconsCdp.length}`);
    assert.equal(webdriver, false);
    assert.equal(estado, 'hidden');
    assert.equal(beaconsCdp.length, 0, 'no envía mientras está oculta');
    await send('Target.activateTarget', { targetId });
    await espera(2000);
    const estadoDespues = await valor('document.visibilityState');
    console.log(`  al activarla: visibilityState=${estadoDespues}, beacons=${beaconsCdp.length}`);
    assert.equal(estadoDespues, 'visible');
    assert.equal(beaconsCdp.length, 1, 'envía al hacerse visible');
    assert.equal(JSON.parse(beaconsCdp[0].postData).r, PAGINA_A);
    ok('criterio 2: una pestaña cargada en segundo plano (hidden) no envía hasta hacerse visible, y entonces envía una vez');
    ws.close();
  } finally {
    chrome.kill();
  }
}

// Criterio 2d: endpoint caído → navegación idéntica.
{
  const browser = await lanzar();
  const huella = async (modo) => {
    const context = await browser.newContext();
    await aislar(context);
    const errores = [];
    if (modo === 'abortado') await context.route('**/api/visita', (r) => r.abort('connectionrefused'));
    if (modo === 'error500') await context.route('**/api/visita', (r) => r.fulfill({ status: 500, body: 'x' }));
    if (modo === 'colgado') await context.route('**/api/visita', () => {});
    const page = await context.newPage();
    page.on('pageerror', (e) => errores.push(String(e)));
    const respuesta = await page.goto(BASE + PAGINA_A, { waitUntil: 'load', timeout: 15000 });
    await espera(800);
    const h = {
      status: respuesta.status(),
      titulo: await page.title(),
      h1: await page.locator('h1').first().textContent(),
      enlaces: await page.locator('a[href]').count(),
      errores,
    };
    await page.locator('a[href="/herramientas"]').first().click();
    await page.waitForLoadState('load');
    h.siguiente = new URL(page.url()).pathname;
    await context.close();
    return h;
  };
  const normal = await huella('normal');
  for (const modo of ['abortado', 'error500', 'colgado']) assert.deepEqual(await huella(modo), normal, modo);
  assert.deepEqual(normal.errores, []);
  ok('criterio 2: con el endpoint caído (conexión rechazada, 500 o sin respuesta) la página, sus enlaces y la navegación siguiente son idénticos y sin errores');
  await browser.close();
}

// Criterio 6: la marca del dueño lleva Path=/ y llega a /api/visita.
{
  const browser = await lanzar();
  const context = await browser.newContext();
  await context.route('**/admin/**', async (route) => route.continue({ headers: { ...(await route.request().allHeaders()), 'cf-access-jwt-assertion': datos.token } }));
  const lista = beacons(context);
  const page = await context.newPage();
  await page.goto(BASE + '/admin/visitas/ajustes', { waitUntil: 'load' });
  await page.getByRole('button', { name: /No contar este navegador/ }).click();
  await page.waitForLoadState('load');
  const marca = (await context.cookies()).find((c) => c.name === 'ctpv_dueno');
  assert.ok(marca, 'cookie emitida');
  console.log(`  cookie: path=${marca.path} httpOnly=${marca.httpOnly} secure=${marca.secure} sameSite=${marca.sameSite}`);
  assert.equal(marca.path, '/');
  assert.equal(marca.httpOnly, true);
  await page.goto(BASE + PAGINA_A, { waitUntil: 'load' });
  await espera(1500);
  assert.equal(lista.length, 1);
  assert.match((await lista[0].allHeaders()).cookie ?? '', /ctpv_dueno=v1\./);
  await espera(1000);
  const filas = await d1(`SELECT clase, ruta, vid FROM eventos WHERE ruta = '${PAGINA_A}' ORDER BY id DESC LIMIT 1`);
  assert.deepEqual(filas, [{ clase: 'dueno', ruta: PAGINA_A, vid: null }]);
  ok('criterio 6: la marca ctpv_dueno lleva Path=/ y HttpOnly, llega a /api/visita y la vista queda como dueno');
  await browser.close();
}

console.log(`\n${resultados.length} comprobaciones de navegador superadas.`);
