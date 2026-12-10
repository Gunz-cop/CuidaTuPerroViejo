// Fase 2b (SDD 1.2.3 §9.6), criterios 2 y 4 del relevo, en Chromium real contra `astro preview`
// de la compilación de ESTA rama (AVISO_MODO = 'tcf' en el código, sin copias locales). Todo el
// tráfico a terceros se corta (Google incluido): la CMP de Google se SIMULA con un `__tcfapi` y un
// `googlefc` falsos inyectados antes de cargar la página, salvo en «sin región», donde no hay CMP.
// /api/* va al servidor local (no escribe en D1 fuera del host de producción, SDD §7 paso 2).
// Nada sale hacia cuidatuperroviejo.com.
//
//   npx astro build && npx astro preview --port 4321
//   node scripts/visitas/verificar-aviso-tcf.mjs http://localhost:4321 dist/client [<carpeta de capturas>]
//
// Playwright no es dependencia del repo: se usa el instalado en el sistema
// (PLAYWRIGHT_CORE apunta a otro playwright-core/index.mjs si hace falta).
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = process.env.PLAYWRIGHT_CORE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href)
  : createRequire(import.meta.url)('playwright');

const [BASE_ARG, DIST, CAPTURAS] = process.argv.slice(2);
const BASE = BASE_ARG.replace(/\/$/, '');
const ORIGEN = new URL(BASE).origin;
const A = '/herramientas';
const B = '/herramientas/calculadora-edad-perro';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const ok = (t) => console.log(`PASS ${t}`);
if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });

// Criterio de peso del aviso (§9.2, ≤ 3 KB con lo que importa) sobre el build.
{
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const nombres = [...html.matchAll(/<script\b[^>]*\bsrc="\/_astro\/([^"]+)"/g)].map((m) => m[1]);
  const conImports = (n, vistos = new Set()) => {
    if (vistos.has(n)) return '';
    vistos.add(n);
    const c = readFileSync(join(DIST, '_astro', n), 'utf8');
    return c + [...c.matchAll(/from"\.\/([^"]+\.js)"/g)].map((m) => conImports(m[1], vistos)).join('');
  };
  const aviso = nombres.find((n) => /ctpv:mostrar-aviso/.test(readFileSync(join(DIST, '_astro', n), 'utf8')) && !/__tcfapi/.test(readFileSync(join(DIST, '_astro', n), 'utf8')));
  const puente = nombres.find((n) => /__tcfapi/.test(readFileSync(join(DIST, '_astro', n), 'utf8')));
  const [ba, bp] = [Buffer.byteLength(conImports(aviso)), Buffer.byteLength(conImports(puente))];
  assert.ok(ba <= 3072 && bp <= 3072, `${ba} / ${bp} bytes`);
  ok(`peso: aviso ${ba} bytes y puente ${bp} bytes con sus imports (≤ 3 KB cada uno)`);
}

/** CMP de Google simulada (fc-api-docs): procesa la cola al cargar y después ejecuta al momento. */
function cmpFalsa({ gdpr, guardada, retraso = 300 }) {
  const log = (window.__cmp = { revocaciones: 0, escuchas: [] });
  const api = (cmd, version, cb) => {
    if (version !== 2.2) throw new Error('versión ' + version);
    if (cmd === 'ping') cb({ gdprApplies: gdpr, cmpLoaded: true }, true);
    if (cmd === 'addEventListener') {
      log.escuchas.push(cb);
      setTimeout(() => cb({ gdprApplies: gdpr, eventStatus: guardada ? 'tcloaded' : 'cmpuishown', tcString: 'TC-ficticio-1' }, true), 50);
    }
  };
  window.__cmpEmitir = (datos) => log.escuchas.forEach((cb) => cb({ gdprApplies: gdpr, tcString: 'TC-ficticio-2', ...datos }, true));
  addEventListener('DOMContentLoaded', () => setTimeout(() => {
    window.__tcfapi = api;
    const fc = (window.googlefc = window.googlefc || {});
    fc.showRevocationMessage = () => { log.revocaciones += 1; };
    const cola = (fc.callbackQueue = fc.callbackQueue || []);
    const ejecutar = (i) => (typeof i === 'function' ? i() : i.CONSENT_API_READY?.());
    cola.splice(0).forEach(ejecutar);
    cola.push = (...items) => { items.forEach(ejecutar); return 0; };
  }, retraso));
}

/** Registra los eventos del DOM entre el aviso y el puente. */
function registrarEventos() {
  window.__eventos = [];
  for (const nombre of ['ctpv:mostrar-aviso', 'ctpv:consentimiento']) {
    document.addEventListener(nombre, (ev) => window.__eventos.push({ nombre, detail: ev.detail instanceof Element ? 'elemento' : ev.detail ?? null }));
  }
}

const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });

async function contexto({ cmp = null, gpc = false, viewport = { width: 1280, height: 900 }, colorScheme = 'light', deviceScaleFactor = 1 } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, deviceScaleFactor });
  const terceros = [];
  await context.route((url) => url.origin !== ORIGEN, (r) => { terceros.push(new URL(r.request().url()).host); return r.abort('blockedbyclient'); });
  await context.addInitScript(registrarEventos);
  if (cmp) await context.addInitScript(cmpFalsa, cmp);
  if (gpc) await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
  const beacons = [];
  const posts = [];
  context.on('request', (r) => {
    const ruta = new URL(r.url()).pathname;
    if (ruta === '/api/visita') beacons.push(JSON.parse(r.postData()).c);
    if (ruta === '/api/consentimiento') posts.push(JSON.parse(r.postData()));
  });
  const page = await context.newPage();
  const errores = [];
  page.on('pageerror', (e) => errores.push(String(e)));
  const cookies = async () => Object.fromEntries((await context.cookies(ORIGEN)).map((c) => [c.name, c]));
  const visitar = async (ruta) => {
    const antes = beacons.length;
    await page.goto(BASE + ruta, { waitUntil: 'load' });
    for (let i = 0; i < 60 && beacons.length === antes; i += 1) await espera(50);
    assert.equal(beacons.length, antes + 1, `un beacon en ${ruta}`);
    return beacons.at(-1);
  };
  const aviso = page.locator('#aviso-cookies');
  const anuncios = () => page.evaluate(() => ({ pausa: window.adsbygoogle?.pauseAdRequests, npa: window.adsbygoogle?.requestNonPersonalizedAds }));
  const eventos = () => page.evaluate(() => window.__eventos);
  const responder = async (nombre) => {
    const r = page.waitForResponse((x) => new URL(x.url()).pathname === '/api/consentimiento');
    await aviso.getByRole('button', { name: nombre }).click();
    return r;
  };
  return { context, page, beacons, posts, cookies, visitar, aviso, anuncios, eventos, responder, terceros, errores };
}

// ── Sin región: sin CMP (el bloqueo corta fundingchoicesmessages) ─────────────
{
  const t = await contexto();
  const inicio = Date.now();
  assert.equal(await t.visitar(A), 'n');
  await espera(1000);
  assert.equal(await t.aviso.isVisible(), false, 'antes del plazo, ningún aviso');
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  await t.aviso.waitFor({ state: 'visible', timeout: 9000 });
  const tardo = Date.now() - inicio;
  assert.ok(tardo >= 4500 && tardo < 8000, `${tardo} ms`);
  assert.equal(await t.aviso.getAttribute('data-modo'), 'tcf');
  assert.match(await t.aviso.innerText(), /Medición de audiencia[\s\S]*Anuncios personalizados de Google[\s\S]*no son personalizados[\s\S]*limitar repeticiones y evitar fraudes/);
  assert.match(await t.aviso.innerText(), /El contenido se lee igual aceptes o no/);
  const r = await t.responder('Aceptar');
  assert.equal(r.status(), 204);
  assert.deepEqual(t.posts, [{ v: 1, medicion: true, publicidad: true }]);
  const k = await t.cookies();
  assert.equal(k.ctpv_consent.value, 'v2.m1.p1');
  assert.equal(k.ctpv_vid.httpOnly, true);
  assert.equal(await t.aviso.isVisible(), false);
  assert.deepEqual((await t.eventos()).map((e) => e.nombre), ['ctpv:mostrar-aviso', 'ctpv:consentimiento']);
  assert.deepEqual((await t.eventos())[1].detail, { medicion: true, publicidad: true });
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined }, 'sin región, la respuesta se guarda pero no reanuda');
  assert.equal(await t.visitar(B), 'a');
  await espera(6000);
  assert.equal(await t.aviso.isVisible(), false, 'con cookie vigente, sin aviso tras el plazo');
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  assert.ok(t.terceros.includes('pagead2.googlesyndication.com'), 'el cargador se pidió (y se cortó)');
  assert.deepEqual(t.errores, []);
  ok(`sin región: nada antes del plazo, aviso a los ${tardo} ms con dos categorías; «Aceptar» → POST {v:1,medicion:true,publicidad:true}, ctpv_consent = v2.m1.p1, ctpv_vid HttpOnly, evento ctpv:consentimiento; anuncios pausados; la página siguiente, c = 'a' y sin aviso`);
  await t.context.close();
}

// ── Fuera del EEE (gdprApplies: false) ───────────────────────────────────────
{
  const t = await contexto({ cmp: { gdpr: false, guardada: false } });
  assert.equal(await t.visitar(A), 'n');
  await t.aviso.waitFor({ state: 'visible', timeout: 3000 });
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  await t.responder('Rechazar');
  assert.deepEqual(t.posts, [{ v: 1, medicion: false, publicidad: false }]);
  const k = await t.cookies();
  assert.equal(k.ctpv_consent.value, 'v2.m0.p0');
  assert.equal(k.ctpv_vid, undefined);
  assert.deepEqual(await t.anuncios(), { pausa: 0, npa: 1 }, 'no personalizados');
  assert.equal(await t.visitar(B), 'r');
  await espera(800);
  assert.equal(await t.aviso.isVisible(), false);
  assert.deepEqual(await t.anuncios(), { pausa: 0, npa: 1 });
  ok("fuera: aviso al llegar la región; «Rechazar» → POST {v:1,medicion:false,publicidad:false}, v2.m0.p0 sin ctpv_vid, npa=1 y pausa 0; la página siguiente reanuda con npa sin aviso y c = 'r'");

  // «Preferencias de cookies»: lo atiende el puente; el aviso muestra la elección actual y devuelve el foco.
  const pie = t.page.locator('[data-preferencias-cookies]');
  await pie.focus();
  await t.page.keyboard.press('Enter');
  await t.aviso.waitFor({ state: 'visible' });
  assert.match(await t.aviso.innerText(), /Tu elección actual: rechazada/);
  assert.equal(await t.page.evaluate(() => document.activeElement?.id), 'aviso-cookies');
  const r = t.page.waitForResponse((x) => new URL(x.url()).pathname === '/api/consentimiento');
  await t.page.keyboard.press('Tab');
  await t.page.keyboard.press('Tab');
  assert.equal(await t.page.evaluate(() => document.activeElement?.textContent), 'Aceptar');
  await t.page.keyboard.press('Enter');
  await r;
  assert.equal(await t.page.evaluate(() => document.activeElement?.hasAttribute('data-preferencias-cookies')), true, 'foco devuelto al pie');
  assert.equal((await t.cookies()).ctpv_consent.value, 'v2.m1.p1');
  assert.deepEqual(await t.anuncios(), { pausa: 0, npa: 1 }, 'una sola reanudación por página');
  assert.equal(await t.visitar(A), 'a');
  await espera(800);
  assert.deepEqual(await t.anuncios(), { pausa: 0, npa: undefined }, 'p1 en la página siguiente');
  ok('fuera · «Preferencias»: el puente pide el aviso con la elección actual, foco al aviso y de vuelta al pie; la nueva elección (v2.m1.p1) se aplica a los anuncios en la página siguiente');
  await t.context.close();
}

// ── Fuera, con GPC ───────────────────────────────────────────────────────────
{
  const t = await contexto({ cmp: { gdpr: false, guardada: false }, gpc: true });
  assert.equal(await t.visitar(A), 'g');
  await espera(6000);
  assert.equal(await t.aviso.isVisible(), false);
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  assert.deepEqual(await t.cookies(), {});
  ok("fuera con GPC: ningún aviso ni cookie, c = 'g' y peticiones pausadas");
  await t.context.close();
}

// ── EEE (gdprApplies: true) ──────────────────────────────────────────────────
{
  const t = await contexto({ cmp: { gdpr: true, guardada: false } });
  assert.equal(await t.visitar(A), 'n');
  await espera(6000);
  assert.equal(await t.aviso.isVisible(), false, 'en el EEE no aparece el aviso propio');
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined }, 'cmpuishown: pausadas');
  const r = t.page.waitForResponse((x) => new URL(x.url()).pathname === '/api/consentimiento');
  await t.page.evaluate(() => window.__cmpEmitir({
    eventStatus: 'useractioncomplete',
    publisher: { consents: { 1: true, 8: true, 9: true } }, purpose: { consents: { 1: false } }, vendor: { consents: { 755: true } },
  }));
  assert.equal((await r).status(), 204);
  assert.deepEqual(t.posts, [{ v: 1, medicion: true, publicidad: false }]);
  assert.deepEqual(await t.anuncios(), { pausa: 0, npa: undefined }, 'useractioncomplete: reanudar');
  assert.equal((await t.cookies()).ctpv_consent.value, 'v2.m1.p0');
  // Página siguiente: la CMP ya tiene decisión guardada (tcloaded). Contexto nuevo con las cookies de este.
  const guardadas = await t.context.cookies(ORIGEN);
  await t.context.close();
  const t2 = await contexto({ cmp: { gdpr: true, guardada: true } });
  await t2.context.addCookies(guardadas);
  assert.equal(await t2.visitar(B), 'a');
  await espera(800);
  assert.deepEqual(await t2.anuncios(), { pausa: 0, npa: undefined }, 'tcloaded con cookie vigente: reanudar');
  assert.deepEqual(t2.posts, [], 'sin POST con tcloaded');
  assert.equal(await t2.page.evaluate(() => window.__cmp.revocaciones), 0);
  await t2.page.locator('[data-preferencias-cookies]').click();
  assert.equal(await t2.page.evaluate(() => window.__cmp.revocaciones), 1);
  assert.equal(await t2.aviso.isVisible(), false);
  ok("EEE: el aviso propio no aparece; useractioncomplete → reanudar y un POST del puente (v2.m1.p0); tcloaded con cookie → reanudar sin POST; «Preferencias» → showRevocationMessage");
  await t2.context.close();

  const sinCookie = await contexto({ cmp: { gdpr: true, guardada: true } });
  await sinCookie.visitar(A);
  await espera(800);
  assert.equal(await sinCookie.page.evaluate(() => window.__cmp.revocaciones), 1);
  assert.deepEqual(await sinCookie.anuncios(), { pausa: 1, npa: undefined });
  ok('EEE: tcloaded sin cookie vigente → showRevocationMessage automático y pausadas');
  await sinCookie.context.close();
}

// ── Región tardía true con el aviso visible ──────────────────────────────────
{
  // La CMP llega a los 7 s: después del plazo de 5 s.
  const t = await contexto({ cmp: { gdpr: true, guardada: false, retraso: 7000 } });
  await t.visitar(A);
  await t.aviso.waitFor({ state: 'visible', timeout: 7000 });
  await t.aviso.waitFor({ state: 'hidden', timeout: 5000 });
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  ok('región tardía true: el aviso propio, visible y sin responder, se oculta');
  await t.context.close();
}

// ── Endpoint caído ───────────────────────────────────────────────────────────
{
  const t = await contexto({ cmp: { gdpr: false, guardada: false } });
  await t.context.route('**/api/consentimiento', (r) => r.fulfill({ status: 500 }));
  await t.visitar(A);
  await t.aviso.waitFor({ state: 'visible', timeout: 3000 });
  await t.aviso.getByRole('button', { name: 'Aceptar' }).click();
  await t.aviso.getByRole('alert').waitFor({ state: 'visible' });
  assert.equal(await t.aviso.isVisible(), true);
  assert.deepEqual(await t.anuncios(), { pausa: 1, npa: undefined });
  assert.deepEqual((await t.eventos()).map((e) => e.nombre), ['ctpv:mostrar-aviso'], 'sin 204 no hay ctpv:consentimiento');
  ok('endpoint caído: «No se pudo guardar tu elección», el aviso sigue, sin evento ctpv:consentimiento y anuncios pausados');
  await t.context.close();
}

// ── 390 px y escritorio, claro y oscuro: capturas (datos ficticios, sin audiencia) ──
for (const [nombre, viewport] of [['movil-390', { width: 390, height: 844 }], ['escritorio', { width: 1280, height: 900 }]]) {
  for (const colorScheme of ['light', 'dark']) {
    const t = await contexto({ cmp: { gdpr: false, guardada: false }, viewport, colorScheme, deviceScaleFactor: CAPTURAS ? 2 : 1 });
    await t.visitar('/');
    await t.aviso.waitFor({ state: 'visible', timeout: 3000 });
    if (colorScheme === 'dark') await t.page.evaluate(() => document.documentElement.classList.add('dark'));
    await espera(400);
    const ancho = await t.page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    assert.ok(ancho[0] <= ancho[1], `sin desbordamiento horizontal: ${ancho}`);
    const caja = await t.aviso.boundingBox();
    assert.ok(caja.x >= 0 && caja.x + caja.width <= viewport.width && caja.y + caja.height <= viewport.height, JSON.stringify(caja));
    assert.equal(await t.aviso.evaluate((el) => getComputedStyle(el).zIndex), '2147483647');
    const asistente = await t.page.locator('[data-ac-toggle]').boundingBox();
    assert.ok(asistente, 'botón del asistente presente');
    {
      const solapa = !(caja.x + caja.width <= asistente.x || asistente.x + asistente.width <= caja.x || caja.y + caja.height <= asistente.y || asistente.y + asistente.height <= caja.y);
      assert.equal(solapa, false, 'no tapa el botón del asistente');
    }
    const [aceptar, rechazar] = await Promise.all(['Aceptar', 'Rechazar'].map((n) => t.aviso.getByRole('button', { name: n }).boundingBox()));
    assert.equal(Math.round(aceptar.width), Math.round(rechazar.width));
    assert.equal(Math.round(aceptar.height), Math.round(rechazar.height));
    if (CAPTURAS) await t.page.screenshot({ path: join(CAPTURAS, `aviso-tcf-${nombre}-${colorScheme === 'light' ? 'claro' : 'oscuro'}.png`) });
    await t.context.close();
  }
}
ok('390 px y escritorio, claro y oscuro: dentro de la ventana, sin desbordar, z-index 2147483647, sin tapar el botón del asistente y botones del mismo tamaño' + (CAPTURAS ? `; capturas en ${CAPTURAS}` : ''));

await browser.close();
