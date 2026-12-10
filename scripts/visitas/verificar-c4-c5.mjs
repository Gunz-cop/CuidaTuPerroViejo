// Condiciones C4 y C5 de la SDD 1.2.3 §9.6, como en V-F1: Chromium contra `astro preview` de la
// compilación de ESTA rama (la línea de pausa ya va en el HTML, sin inyectar nada), con el cargador
// real de Google y TODO `/api/*` cortado (ni beacons ni consentimientos, tampoco en local). Nada
// sale hacia cuidatuperroviejo.com. Solo se registran nombres, rutas y parámetros `npa`, `gdpr`,
// `gdpr_consent`; nunca valores de cookies ni identificadores.
//
//   node scripts/visitas/verificar-c4-c5.mjs http://localhost:4321 [repeticiones]
//
// - C5: con la línea de pausa, `/pagead/ads` no sale (22 s con desplazamiento).
// - C4a: `requestNonPersonalizedAds=1` y `pauseAdRequests=0` asignados en la misma tarea, después de
//   que cargue el cargador → una sola `/pagead/ads` con `npa=1`.
// - C4b: lo mismo hecho por el puente (fuera del EEE simulado con una CMP falsa y
//   `ctpv_consent=v2.m1.p0`); `fundingchoicesmessages.google.com` se corta para que la CMP real no
//   compita con la falsa.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const { chromium } = process.env.PLAYWRIGHT_CORE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href)
  : createRequire(import.meta.url)('playwright');

const [BASE_ARG, REP = '2'] = process.argv.slice(2);
const BASE = BASE_ARG.replace(/\/$/, '');
const ORIGEN = new URL(BASE).origin;
const PAGINAS = ['/', '/alimentacion-perros-senior/comida-casera-perros-mayores'];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });

function cmpFuera() {
  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    window.__tcfapi = (cmd, v, cb) => cb({ gdprApplies: false, cmpLoaded: true, eventStatus: 'tcloaded' }, true);
    const fc = (window.googlefc = window.googlefc || {});
    const cola = (fc.callbackQueue = fc.callbackQueue || []);
    const ejecutar = (i) => (typeof i === 'function' ? i() : i.CONSENT_API_READY?.());
    cola.splice(0).forEach(ejecutar);
    cola.push = (...i) => { i.forEach(ejecutar); return 0; };
  }, 1500));
}

async function corrida(escenario, ruta, duracion) {
  const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1280, height: 900 } });
  await context.route(`${ORIGEN}/api/**`, (r) => r.abort());
  if (escenario === 'C4b') {
    await context.route('**/fundingchoicesmessages.google.com/**', (r) => r.abort());
    await context.addCookies([{ name: 'ctpv_consent', value: 'v2.m1.p0', url: ORIGEN }]);
    await context.addInitScript(cmpFuera);
  }
  const page = await context.newPage();
  const inicio = Date.now();
  const ads = [];
  const hosts = new Set();
  const setCookie = new Set();
  let apiSalio = 0;
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.origin !== ORIGEN) hosts.add(u.host);
    if (u.pathname === '/pagead/ads') ads.push({ t: Date.now() - inicio, npa: u.searchParams.get('npa'), gdpr: u.searchParams.get('gdpr'), gdpr_consent: u.searchParams.has('gdpr_consent') });
  });
  // Un intento cortado por route.abort() dispara 'request' pero no 'requestfinished'.
  page.on('requestfinished', (r) => {
    const u = new URL(r.url());
    if (u.origin === ORIGEN && u.pathname.startsWith('/api/')) apiSalio += 1;
  });
  page.on('response', async (r) => {
    for (const h of await r.headersArray().catch(() => [])) if (h.name.toLowerCase() === 'set-cookie') setCookie.add(`${h.value.split('=')[0]}@${new URL(r.url()).host}`);
  });
  await page.goto(BASE + ruta, { waitUntil: 'load' });
  if (escenario === 'C4a') {
    await page.waitForFunction(() => window.adsbygoogle && !Array.isArray(window.adsbygoogle) && window.adsbygoogle.loaded === true, null, { timeout: 15000 });
    await espera(1000);
    assert.equal(ads.length, 0, 'pausado antes de reanudar');
    await page.evaluate(() => { window.adsbygoogle.requestNonPersonalizedAds = 1; window.adsbygoogle.pauseAdRequests = 0; });
  }
  await espera(5000);
  await page.mouse.wheel(0, 1500);
  await espera(5000);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await espera(Math.max(0, duracion - (Date.now() - inicio)));
  const cargador = await page.evaluate(() => ({ cargado: window.adsbygoogle?.loaded === true, pausa: window.adsbygoogle?.pauseAdRequests, npa: window.adsbygoogle?.requestNonPersonalizedAds }));
  const cookies = (await context.cookies()).map((c) => `${c.name}@${c.domain}`);
  await context.close();
  return { escenario, ruta, ads, cargador, hosts: [...hosts].sort(), setCookie: [...setCookie].sort(), cookies, apiSalio };
}

const resultados = [];
for (let i = 0; i < Number(REP); i += 1) {
  for (const ruta of PAGINAS) {
    for (const [escenario, duracion] of [['C5', 22000], ['C4a', 22000], ['C4b', 22000]]) {
      const r = await corrida(escenario, ruta, duracion);
      resultados.push(r);
      console.log(JSON.stringify(r));
    }
  }
}
await browser.close();

for (const r of resultados) {
  assert.ok(r.cargador.cargado, `${r.escenario} ${r.ruta}: el cargador real cargó`);
  assert.equal(r.apiSalio, 0, 'ninguna petición a /api/* llegó a salir');
  if (r.escenario === 'C5') assert.equal(r.ads.length, 0, `C5 ${r.ruta}: /pagead/ads con la pausa`);
  else {
    assert.equal(r.ads.length, 1, `${r.escenario} ${r.ruta}: una sola /pagead/ads`);
    assert.equal(r.ads[0].npa, '1', `${r.escenario} ${r.ruta}: npa=1`);
  }
}
console.log(`PASS C5: ${resultados.filter((r) => r.escenario === 'C5').length} corridas sin /pagead/ads con la línea de pausa`);
console.log(`PASS C4: ${resultados.filter((r) => r.escenario !== 'C5').length} corridas con una sola /pagead/ads y npa=1 (a mano y por el puente)`);
