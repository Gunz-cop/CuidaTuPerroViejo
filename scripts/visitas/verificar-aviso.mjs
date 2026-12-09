// Fase 2, criterios 2 y 6 del relevo (y 7 para el aviso), en Chromium real contra
// `astro preview` de una compilación con AVISO_MODO = 'propio' hecha con una copia local de
// src/lib/visitas/config.ts que NO se sube. Todo tráfico a terceros (anuncios incluidos) se
// bloquea. /api/visita no escribe en D1 fuera del host de producción (SDD §7, paso 2): aquí
// solo se mira el cuerpo de cada beacon.
//
//   node scripts/visitas/verificar-aviso.mjs <url de astro preview> <dist/client> [<carpeta de capturas>]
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
const PAGINA_A = '/herramientas';
const PAGINA_B = '/herramientas/calculadora-edad-perro';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const ok = (t) => { resultados.push(t); console.log(`PASS ${t}`); };

// Criterio 7 (aviso) sobre el build: ≤ 3 KB minificado sin comprimir, con lo que importa.
{
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const src = [...html.matchAll(/<script\b[^>]*\bsrc="\/_astro\/([^"]+)"/g)].map((m) => m[1])
    .find((n) => readFileSync(join(DIST, '_astro', n), 'utf8').includes('/api/consentimiento'));
  assert.ok(src, 'la portada carga el script del aviso');
  const vistos = new Set();
  const conImports = (n) => {
    if (vistos.has(n)) return '';
    vistos.add(n);
    const c = readFileSync(join(DIST, '_astro', n), 'utf8');
    return c + [...c.matchAll(/from"\.\/([^"]+\.js)"/g)].map((m) => conImports(m[1])).join('');
  };
  const codigo = conImports(src);
  const bytes = Buffer.byteLength(codigo);
  assert.ok(bytes <= 3072, `${bytes} bytes`);
  assert.doesNotMatch(codigo, /document\.cookie\s*=[^=]|localStorage|sessionStorage|indexedDB/);
  ok(`criterio 7: el aviso pesa ${bytes} bytes con sus imports (≤ 3 KB) y no escribe cookies ni usa almacenamiento`);
}

const browser = await chromium.launch({ args: ['--disable-blink-features=AutomationControlled'] });

/** Contexto aislado: sin terceros, con la lista de beacons de /api/visita y GPC opcional. */
async function contexto({ gpc = false, viewport = { width: 1280, height: 900 }, colorScheme = 'light', deviceScaleFactor = 1 } = {}) {
  const context = await browser.newContext({ viewport, colorScheme, deviceScaleFactor });
  await context.route((url) => url.origin !== ORIGEN, (r) => r.abort('blockedbyclient'));
  if (gpc) await context.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
  const beacons = [];
  context.on('request', (r) => {
    if (new URL(r.url()).pathname === '/api/visita') beacons.push(JSON.parse(r.postData()).c);
  });
  const page = await context.newPage();
  const cookies = async () => Object.fromEntries((await context.cookies(ORIGEN)).map((c) => [c.name, c]));
  /** Carga una página y espera su beacon; devuelve su `c`. */
  const visitar = async (ruta) => {
    const antes = beacons.length;
    await page.goto(BASE + ruta, { waitUntil: 'load' });
    for (let i = 0; i < 50 && beacons.length === antes; i += 1) await espera(50);
    assert.equal(beacons.length, antes + 1, `un beacon en ${ruta}`);
    return beacons.at(-1);
  };
  const aviso = page.locator('#aviso-cookies');
  const responder = async (nombre) => {
    const respuesta = page.waitForResponse((r) => new URL(r.url()).pathname === '/api/consentimiento');
    await aviso.getByRole('button', { name: nombre }).click();
    return respuesta;
  };
  return { context, page, beacons, cookies, visitar, aviso, responder };
}

const MAX_AGE_S = 395 * 86400;
const caducaEn395 = (c) => Math.abs(c.expires - (Date.now() / 1000 + MAX_AGE_S)) < 120;

// 2a. Antes de responder: ninguna cookie del sitio y nada nuevo en el almacenamiento.
{
  const t = await contexto();
  const c = await t.visitar(PAGINA_A);
  await t.aviso.waitFor({ state: 'visible' });
  assert.equal(c, 'n');
  await espera(500);
  assert.deepEqual(await t.cookies(), {});
  const almacen = await t.page.evaluate(() => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage) }));
  assert.deepEqual(almacen.local, []);
  assert.ok(almacen.session.every((k) => k === 'ctpv-assistant-v1-open'), JSON.stringify(almacen.session));
  ok(`2 · antes de responder: aviso visible, c = 'n', ninguna cookie del sitio, localStorage vacío y sessionStorage ${JSON.stringify(almacen.session)}`);

  // 2b. Al aceptar.
  const r = await t.responder('Aceptar');
  assert.equal(r.status(), 204);
  await t.aviso.waitFor({ state: 'hidden' });
  const k = await t.cookies();
  assert.deepEqual(Object.keys(k).sort(), ['ctpv_consent', 'ctpv_vid']);
  assert.equal(k.ctpv_consent.value, 'v1.m1.p0');
  assert.deepEqual([k.ctpv_consent.httpOnly, k.ctpv_consent.secure, k.ctpv_consent.sameSite, k.ctpv_consent.path], [false, true, 'Lax', '/']);
  assert.match(k.ctpv_vid.value, /^[A-Za-z0-9_-]{22}$/);
  assert.deepEqual([k.ctpv_vid.httpOnly, k.ctpv_vid.secure, k.ctpv_vid.sameSite, k.ctpv_vid.path], [true, true, 'Lax', '/']);
  assert.ok(caducaEn395(k.ctpv_consent) && caducaEn395(k.ctpv_vid), 'Max-Age de 395 días');
  const legible = await t.page.evaluate(() => document.cookie);
  assert.equal(legible, 'ctpv_consent=v1.m1.p0', 'ctpv_vid no es legible por JavaScript');
  assert.equal(await t.visitar(PAGINA_B), 'a');
  assert.equal(await t.aviso.isVisible(), false);
  ok("2 · al aceptar: ctpv_consent = v1.m1.p0 legible por JS, ctpv_vid HttpOnly/Secure/Lax/Path=/ con 395 días; el siguiente beacon lleva c = 'a' y el aviso no vuelve");

  // 2d. Retirada desde el pie: el aviso muestra la elección actual; ctpv_vid desaparece.
  const pie = t.page.getByRole('button', { name: 'Preferencias de cookies' });
  await pie.click();
  await t.aviso.waitFor({ state: 'visible' });
  assert.match(await t.aviso.textContent(), /Tu elección actual: aceptada\./);
  assert.equal(await t.page.evaluate(() => document.activeElement?.id), 'aviso-cookies', 'el foco pasa al aviso');
  assert.equal((await t.responder('Rechazar')).status(), 204);
  await t.aviso.waitFor({ state: 'hidden' });
  assert.equal(await t.page.evaluate(() => document.activeElement?.hasAttribute('data-preferencias-cookies')), true, 'el foco vuelve al botón del pie');
  const k2 = await t.cookies();
  assert.deepEqual(Object.keys(k2), ['ctpv_consent']);
  assert.equal(k2.ctpv_consent.value, 'v1.m0.p0');
  assert.equal(await t.visitar(PAGINA_A), 'r');
  ok("2 · retirada desde el pie: muestra «aceptada», borra ctpv_vid, deja v1.m0.p0, devuelve el foco al pie y los beacons siguientes llevan c = 'r'");
  await t.context.close();
}

// 2c. Al rechazar: solo ctpv_consent = v1.m0.p0.
{
  const t = await contexto();
  await t.visitar(PAGINA_A);
  assert.equal((await t.responder('Rechazar')).status(), 204);
  await t.aviso.waitFor({ state: 'hidden' });
  const k = await t.cookies();
  assert.deepEqual(Object.keys(k), ['ctpv_consent']);
  assert.equal(k.ctpv_consent.value, 'v1.m0.p0');
  assert.equal(await t.visitar(PAGINA_B), 'r');
  assert.equal(await t.visitar(PAGINA_A), 'r');
  ok("2 · al rechazar: solo ctpv_consent = v1.m0.p0 y los beacons siguientes llevan c = 'r'");
  await t.context.close();
}

// 2e. Retirada con el endpoint caído: el aviso sigue con el error y los botones activos;
// al reintentar con éxito, ctpv_vid desaparece.
{
  const t = await contexto();
  await t.visitar(PAGINA_A);
  await t.responder('Aceptar');
  await t.aviso.waitFor({ state: 'hidden' });
  await t.page.route('**/api/consentimiento', (r) => r.abort('connectionrefused'));
  await t.page.getByRole('button', { name: 'Preferencias de cookies' }).click();
  await t.aviso.getByRole('button', { name: 'Rechazar' }).click();
  const error = t.aviso.locator('[data-aviso-error]');
  await error.waitFor({ state: 'visible' });
  assert.equal(await error.textContent(), 'No se pudo guardar tu elección. Inténtalo de nuevo.');
  assert.equal(await error.getAttribute('role'), 'alert');
  assert.equal(await t.aviso.isVisible(), true);
  for (const nombre of ['Aceptar', 'Rechazar']) assert.equal(await t.aviso.getByRole('button', { name: nombre }).isEnabled(), true);
  assert.ok((await t.cookies()).ctpv_vid, 'la cookie sigue mientras no se guarde la retirada');
  await t.page.unroute('**/api/consentimiento');
  assert.equal((await t.responder('Rechazar')).status(), 204);
  await t.aviso.waitFor({ state: 'hidden' });
  assert.equal((await t.cookies()).ctpv_vid, undefined);
  ok('2 · retirada con el endpoint caído: aviso visible con «No se pudo guardar tu elección…» (role=alert) y botones activos; al reintentar, ctpv_vid desaparece');
  await t.context.close();
}

// 2f. Primera respuesta con el endpoint caído (y con tiempo agotado): el aviso no se oculta y
// la navegación sigue (I-5).
{
  const t = await contexto();
  await t.visitar(PAGINA_A);
  await t.page.route('**/api/consentimiento', () => {}); // nunca responde: tiempo de espera de 10 s
  const inicio = Date.now();
  await t.aviso.getByRole('button', { name: 'Aceptar' }).click();
  await t.aviso.locator('[data-aviso-error]').waitFor({ state: 'visible', timeout: 15_000 });
  const tardo = Date.now() - inicio;
  assert.ok(tardo >= 9_500 && tardo < 14_000, `${tardo} ms`);
  assert.equal(await t.aviso.isVisible(), true);
  assert.deepEqual(await t.cookies(), {});
  // La página sigue siendo usable: un enlace del menú navega y el aviso vuelve a salir.
  await Promise.all([t.page.waitForURL(`**${PAGINA_B}`), t.page.locator(`footer a[href="${PAGINA_B}"]`).click()]);
  await t.aviso.waitFor({ state: 'visible' });
  ok(`2 · primera respuesta sin respuesta del endpoint: error a los ${tardo} ms (límite de 10 s), sin cookies, el aviso no se oculta y la navegación sigue (I-5)`);
  await t.context.close();
}

// 2g. Versión: una ctpv_consent v0 o mal formada → el aviso vuelve y c = 'n'.
for (const valor of ['v0.m1.p0', 'basura', 'v1.m1']) {
  const t = await contexto();
  await t.context.addCookies([{ name: 'ctpv_consent', value: valor, url: ORIGEN }]);
  assert.equal(await t.visitar(PAGINA_A), 'n', valor);
  await t.aviso.waitFor({ state: 'visible' });
  await t.context.close();
}
{
  const t = await contexto();
  await t.context.addCookies([{ name: 'ctpv_consent', value: 'v1.m1.p0', url: ORIGEN }]);
  assert.equal(await t.visitar(PAGINA_A), 'a');
  await espera(300);
  assert.equal(await t.aviso.isVisible(), false);
  await t.context.close();
}
ok("2 · versión: ctpv_consent = v0.m1.p0, «basura» o «v1.m1» → el aviso vuelve a salir y c = 'n'; v1.m1.p0 → sin aviso y c = 'a'");

// 2h. GPC: sin aviso y c = 'g'; tras aceptar desde el pie, c = 'a'.
{
  const t = await contexto({ gpc: true });
  assert.equal(await t.visitar(PAGINA_A), 'g');
  await espera(300);
  assert.equal(await t.aviso.isVisible(), false);
  assert.deepEqual(await t.cookies(), {});
  await t.page.getByRole('button', { name: 'Preferencias de cookies' }).click();
  await t.aviso.waitFor({ state: 'visible' });
  assert.equal((await t.responder('Aceptar')).status(), 204);
  assert.equal(await t.visitar(PAGINA_B), 'a');
  assert.equal(await t.aviso.isVisible(), false);
  ok("2 · GPC: sin aviso ni cookies y c = 'g'; tras aceptar desde «Preferencias de cookies», c = 'a'");
  await t.context.close();
}

// 6. Accesibilidad, 390 px, botón del asistente y capturas.
{
  const t = await contexto();
  await t.visitar(PAGINA_A);
  await t.aviso.waitFor({ state: 'visible' });
  const region = t.page.getByRole('region', { name: '¿Nos ayudas a contar lectores?' });
  assert.equal(await region.isVisible(), true);
  assert.equal(await t.aviso.getAttribute('aria-modal'), null);
  // Teclado: desde el último control del pie, Tab entra en el aviso (enlace, Aceptar, Rechazar).
  await t.page.getByRole('button', { name: 'Preferencias de cookies' }).focus();
  const pasos = [];
  for (let i = 0; i < 3; i += 1) {
    await t.page.keyboard.press('Tab');
    pasos.push(await t.page.evaluate(() => document.activeElement?.textContent?.trim()));
  }
  assert.deepEqual(pasos, ['Política de cookies', 'Aceptar', 'Rechazar']);
  // Foco visible: el anillo de :focus-visible (box-shadow) está presente con el foco del teclado.
  const anillo = await t.page.evaluate(() => getComputedStyle(document.activeElement).boxShadow);
  assert.notEqual(anillo, 'none');
  // Responder con el teclado devuelve el foco a donde estaba antes de entrar (el botón del pie).
  await t.page.keyboard.press('Shift+Tab');
  const respuesta = t.page.waitForResponse((r) => new URL(r.url()).pathname === '/api/consentimiento');
  await t.page.keyboard.press('Enter');
  assert.equal((await respuesta).status(), 204);
  await t.aviso.waitFor({ state: 'hidden' });
  assert.equal(await t.page.evaluate(() => document.activeElement?.hasAttribute('data-preferencias-cookies')), true);
  ok('6 · región con nombre accesible, no modal; alcanzable con Tab (enlace, Aceptar, Rechazar), foco visible y foco devuelto al responder con el teclado');
  await t.context.close();
}

// Botones con la misma prominencia: mismas clases y mismo tamaño.
{
  const t = await contexto();
  await t.visitar(PAGINA_A);
  await t.aviso.waitFor({ state: 'visible' });
  const [a, r] = await Promise.all(['Aceptar', 'Rechazar'].map(async (n) => {
    const b = t.aviso.getByRole('button', { name: n });
    return { clase: await b.getAttribute('class'), caja: await b.boundingBox() };
  }));
  assert.equal(a.clase, r.clase);
  assert.equal(Math.round(a.caja.width), Math.round(r.caja.width));
  assert.equal(Math.round(a.caja.height), Math.round(r.caja.height));
  ok('9.2 · Aceptar y Rechazar con las mismas clases y el mismo tamaño');
  await t.context.close();
}

if (CAPTURAS) mkdirSync(CAPTURAS, { recursive: true });
for (const [nombre, viewport] of [['movil-390', { width: 390, height: 844 }], ['escritorio', { width: 1280, height: 900 }]]) {
  for (const colorScheme of ['light', 'dark']) {
    const t = await contexto({ viewport, colorScheme, deviceScaleFactor: CAPTURAS ? 2 : 1 });
    // El tema del sitio sigue a prefers-color-scheme si no hay preferencia guardada.
    await t.visitar('/');
    await t.aviso.waitFor({ state: 'visible' });
    const ancho = await t.page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    assert.ok(ancho[0] <= ancho[1], `sin desbordamiento horizontal: ${ancho}`);
    const caja = await t.aviso.boundingBox();
    assert.ok(caja.x >= 0 && caja.x + caja.width <= viewport.width && caja.y + caja.height <= viewport.height, JSON.stringify(caja));
    const asistente = await t.page.locator('.ac-toggle').boundingBox();
    assert.ok(asistente, 'botón del asistente presente');
    const solapa = !(caja.x + caja.width <= asistente.x || asistente.x + asistente.width <= caja.x || caja.y + caja.height <= asistente.y || asistente.y + asistente.height <= caja.y);
    assert.equal(solapa, false, `el aviso ${JSON.stringify(caja)} tapa el asistente ${JSON.stringify(asistente)}`);
    // El punto central del botón del asistente sigue siendo el propio botón (nada encima).
    const encima = await t.page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.ac-toggle') !== null, { x: asistente.x + asistente.width / 2, y: asistente.y + asistente.height / 2 });
    assert.equal(encima, true);
    if (CAPTURAS) await t.page.screenshot({ path: join(CAPTURAS, `aviso-${nombre}-${colorScheme === 'light' ? 'claro' : 'oscuro'}.png`) });
    await t.context.close();
  }
}
ok('6 · a 390 px y en escritorio, claro y oscuro: sin desbordar, dentro de la ventana y sin tapar el botón del asistente' + (CAPTURAS ? `; capturas en ${CAPTURAS}` : ''));

await browser.close();
console.log(`\n${resultados.length} comprobaciones superadas.`);
