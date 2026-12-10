// Entorno de prueba de la fase 2b (docs/visitas/SDD.md §9.6), versión Playwright. Lo ejecuta el
// PROPIETARIO, tras la aprobación de AdSense y con el mensaje europeo publicado, desde una conexión
// real de la región que toque (VPN). Guía y lista de comprobación: docs/visitas/entorno-prueba-2b.md.
//
// Abre un Chromium con ventana sobre https://cuidatuperroviejo.com y, SOLO en ese navegador:
// - sustituye cada documento HTML del sitio por el de producción con las piezas del PR insertadas
//   (línea de pausa justo antes del cargador, aviso, «Preferencias de cookies» y scripts);
// - sirve los archivos /_astro/ del PR desde dist/client con route.fulfill (en producción dan 404);
// - CORTA todo cuidatuperroviejo.com/api/* (contador, consentimiento, informes CSP y asistente) y
//   *cloudflareinsights.com*. Nada se escribe en producción;
// - anota el cuerpo de cada POST /api/consentimiento cortado y crea a mano la cookie ctpv_consent
//   que habría emitido el endpoint (no es HttpOnly; ctpv_vid no se crea, no hace falta);
// - registra, sin valores de cookies ni cadenas TC: los eventos de __tcfapi (ping y addEventListener,
//   con el eventStatus de la PRIMERA llamada en cada página, para C8), las /pagead/ads (npa, gdpr y
//   si llevan gdpr_consent), las peticiones a fundingchoicesmessages.google.com, los Set-Cookie por
//   nombre y dominio, y al cerrar, las cookies y claves de almacenamiento por nombre.
//
// Uso (desde la raíz del repo, con la rama del PR compilada: npx astro build):
//   node scripts/visitas/entorno-prueba-2b.mjs [--c1b archivo-con-la-etiqueta.html] [--vista-previa] [--salida registro.json] [ruta]
//   ruta: por defecto «/». --vista-previa añade ?fc=alwaysshow&fctype=gdpr: SOLO PARA ENSAYAR, nunca
//   para dar por cumplida una condición. Cierra la ventana para terminar y guardar el registro.
//   $env:CHROME = "C:\ruta\a\chrome.exe" (PowerShell) usa ese navegador en vez del de Playwright.
//
// Pulsa solo lo que pide la lista de comprobación. NO PULSES ANUNCIOS.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { insertar, piezasDelBuild, VERSION } from './entorno-2b-comun.mjs';

const { chromium } = process.env.PLAYWRIGHT_CORE
  ? await import(pathToFileURL(process.env.PLAYWRIGHT_CORE).href)
  : createRequire(import.meta.url)('playwright');

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const bandera = (n) => { const i = args.indexOf(n); if (i >= 0) args.splice(i, 1); return i >= 0; };
const c1b = opcion('--c1b');
const salida = opcion('--salida') ?? `registro-2b-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
const vistaPrevia = bandera('--vista-previa');
const ruta = args[0] ?? '/';
// CTPV_SITIO solo para el ensayo de la sesión implementadora contra una copia LOCAL que imita
// producción; el propietario no lo usa. CTPV_SIN_VENTANA y CTPV_ENSAYO, igual (ensayo automático).
const SITIO = process.env.CTPV_SITIO ?? 'https://cuidatuperroviejo.com';
const HOST = new URL(SITIO).hostname;
const DIST = resolve('dist/client');

const piezas = piezasDelBuild(DIST);
const etiquetaC1B = c1b ? readFileSync(c1b, 'utf8').trim() : '';
const registro = [];
const anotar = (tipo, datos = {}) => {
  const e = { t: new Date().toISOString(), tipo, ...datos };
  registro.push(e);
  console.log(JSON.stringify(e));
};
anotar('inicio', { ruta, vistaPrevia, c1b: !!c1b, versionCookie: VERSION, aviso: piezas.avisoJs, puente: piezas.puenteJs });
if (vistaPrevia) console.log('AVISO: la vista previa ?fc=alwaysshow muestra el mensaje sin tener en cuenta la región. Solo para ensayar; no cumple ninguna condición.');

/** En la página: escucha __tcfapi sin cambiar su comportamiento y avisa a Node. */
function vigilarCmp() {
  const pagina = location.pathname;
  let primera = true;
  let actual;
  const envolver = (api) => (cmd, version, cb, ...resto) => {
    if (typeof cb !== 'function') return api(cmd, version, cb, ...resto);
    return api(cmd, version, (datos, ok) => {
      const evento = { pagina, cmd, version, ok, gdprApplies: datos?.gdprApplies, eventStatus: datos?.eventStatus, cmpStatus: datos?.cmpStatus };
      if (cmd === 'addEventListener') { evento.primeraLlamada = primera; primera = false; }
      if (cmd === 'addEventListener' && datos?.eventStatus === 'useractioncomplete') {
        const c = (o, n) => o?.consents?.[n] === true;
        evento.publisherConsents_1_8_9 = [c(datos.publisher, 1), c(datos.publisher, 8), c(datos.publisher, 9)];
        evento.purpose1 = c(datos.purpose, 1);
        evento.vendor755 = c(datos.vendor, 755);
      }
      try { window.__ctpvRegistro?.('tcfapi', evento); } catch {}
      return cb(datos, ok);
    }, ...resto);
  };
  Object.defineProperty(window, '__tcfapi', {
    configurable: true,
    get: () => actual,
    set: (v) => {
      actual = typeof v === 'function' ? envolver(v) : v;
      try { window.__ctpvRegistro?.('tcfapi-definida', { pagina }); } catch {}
    },
  });
  addEventListener('load', () => setTimeout(() => {
    // El cargador sustituye el array por su objeto: el estado de la pausa no se puede leer de forma
    // fiable. Lo que cuenta son las /pagead/ads del registro de red.
    try { window.__ctpvRegistro?.('cargador', { pagina, cargado: window.adsbygoogle?.loaded === true, cmp: typeof actual === 'function' }); } catch {}
  }, 8000));
}

const browser = await chromium.launch({ headless: process.env.CTPV_SIN_VENTANA === '1', args: ['--disable-blink-features=AutomationControlled'], ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}) });
const context = await browser.newContext({ locale: 'es-ES' });
await context.exposeBinding('__ctpvRegistro', (_fuente, tipo, datos) => anotar(tipo, datos));
await context.addInitScript(vigilarCmp);

// 1. Cortes: todo /api/* del sitio y Cloudflare Insights.
await context.route((u) => u.hostname === HOST && u.pathname.startsWith('/api/'), async (route) => {
  const r = route.request();
  const { pathname } = new URL(r.url());
  if (pathname === '/api/consentimiento' && r.method() === 'POST') {
    let cuerpo = null;
    try { cuerpo = JSON.parse(r.postData() ?? 'null'); } catch {}
    anotar('consentimiento-cortado', { cuerpo });
    if (cuerpo && typeof cuerpo.medicion === 'boolean' && typeof cuerpo.publicidad === 'boolean') {
      const valor = `v${VERSION}.m${cuerpo.medicion ? 1 : 0}.p${cuerpo.publicidad ? 1 : 0}`;
      await context.addCookies([{ name: 'ctpv_consent', value: valor, domain: HOST, path: '/', secure: true, sameSite: 'Lax', expires: Math.floor(Date.now() / 1000) + 34128000 }]);
      anotar('cookie-creada-a-mano', { valor });
    }
  } else anotar('api-cortada', { ruta: pathname, metodo: r.method() });
  return route.abort('blockedbyclient');
});
await context.route(/cloudflareinsights\.com/, (route) => { anotar('cloudflareinsights-cortado'); return route.abort('blockedbyclient'); });

// 2. /_astro/ del PR desde dist/; 3. documentos HTML con las piezas insertadas.
await context.route((u) => u.hostname === HOST, async (route) => {
  const r = route.request();
  const u = new URL(r.url());
  const nombre = u.pathname.startsWith('/_astro/') ? u.pathname.slice('/_astro/'.length) : null;
  if (nombre && piezas.astro.has(nombre)) {
    const tipo = nombre.endsWith('.css') ? 'text/css' : 'text/javascript';
    return route.fulfill({ status: 200, contentType: tipo, body: readFileSync(join(DIST, '_astro', nombre)) });
  }
  if (r.resourceType() !== 'document') return route.fallback();
  let respuesta;
  try {
    respuesta = await route.fetch();
  } catch (error) {
    anotar('documento-error', { pagina: u.pathname, error: String(error.message).slice(0, 200) });
    return route.abort();
  }
  const tipo = respuesta.headers()['content-type'] ?? '';
  if (!tipo.includes('text/html')) {
    anotar('documento-sin-html', { pagina: u.pathname, estado: respuesta.status() });
    return route.fulfill({ response: respuesta });
  }
  const original = await respuesta.text();
  let html;
  try {
    html = insertar(original, {
      piezas,
      estilos: `<link rel="stylesheet" href="${piezas.css}">`,
      scripts: `<script type="module" src="/_astro/${piezas.avisoJs}"></script><script type="module" src="/_astro/${piezas.puenteJs}"></script>`,
      etiquetaC1B,
    });
  } catch (error) {
    anotar('DETENER', { motivo: String(error.message), pagina: u.pathname });
    console.error('\nDETENER LA PRUEBA:', error.message);
    return route.fulfill({ response: respuesta, body: original });
  }
  anotar('documento-modificado', { pagina: u.pathname });
  return route.fulfill({ response: respuesta, body: html });
});

// Registro de red: /pagead/ads, CMP, /api/visita bloqueado y Set-Cookie (solo nombres).
context.on('request', (r) => {
  const u = new URL(r.url());
  if (u.pathname === '/pagead/ads') anotar('pagead-ads', { npa: u.searchParams.get('npa'), gdpr: u.searchParams.get('gdpr'), conGdprConsent: u.searchParams.has('gdpr_consent') });
  if (u.hostname === 'fundingchoicesmessages.google.com') anotar('fundingchoices', { ruta: u.pathname.replace(/pub-\d+/, 'pub-…') });
});
context.on('requestfailed', (r) => {
  const u = new URL(r.url());
  if (u.hostname === HOST && u.pathname === '/api/visita') anotar('api-visita-bloqueada', { error: r.failure()?.errorText });
});
context.on('requestfinished', (r) => {
  const u = new URL(r.url());
  if (u.hostname === HOST && u.pathname.startsWith('/api/')) {
    anotar('DETENER', { motivo: `una petición a ${u.pathname} llegó a producción` });
    console.error('\nDETENER LA PRUEBA: una petición a /api/* no se cortó.');
  }
});
context.on('response', async (r) => {
  for (const h of await r.headersArray().catch(() => [])) {
    if (h.name.toLowerCase() === 'set-cookie') anotar('set-cookie', { nombre: h.value.split('=')[0], host: new URL(r.url()).host });
  }
});

const page = await context.newPage();
const url = new URL(ruta, SITIO);
if (vistaPrevia) { url.searchParams.set('fc', 'alwaysshow'); url.searchParams.set('fctype', 'gdpr'); }
await page.goto(url.href);
console.log('\nNavegador abierto. Sigue la lista de comprobación. Cierra la ventana para terminar.\n');

let terminado = false;
const guardarYSalir = async () => {
  if (terminado) return;
  terminado = true;
  try {
    const cookies = (await context.cookies()).map((c) => ({ nombre: c.name, dominio: c.domain }));
    const almacen = [];
    for (const p of context.pages()) for (const f of p.frames()) {
      try { almacen.push({ origen: new URL(f.url()).origin, ...(await f.evaluate(() => ({ local: Object.keys(localStorage), sesion: Object.keys(sessionStorage) }))) }); } catch {}
    }
    anotar('final', { cookies, almacen });
  } catch {}
  writeFileSync(salida, JSON.stringify(registro, null, 2));
  console.log(`\nRegistro guardado en ${salida} (${registro.length} entradas, sin valores de cookies ni cadenas TC).`);
  if (registro.some((e) => e.tipo === 'DETENER')) console.log('ATENCIÓN: hubo al menos un «DETENER». La prueba no vale.');
  if (!registro.some((e) => e.tipo === 'api-visita-bloqueada')) console.log('ATENCIÓN: no se vio /api/visita bloqueado. Compruébalo en la lista.');
  await browser.close().catch(() => {});
  process.exit(0);
};
page.on('close', () => { if (context.pages().length === 0) guardarYSalir(); });
browser.on('disconnected', guardarYSalir);
process.on('SIGINT', guardarYSalir);

if (process.env.CTPV_ENSAYO === '1') {
  // Ensayo automático (sesión implementadora): espera el aviso, rechaza, pasa a otra página y cierra.
  const aviso = page.locator('#aviso-cookies');
  await aviso.waitFor({ state: 'visible', timeout: 15000 });
  await aviso.getByRole('button', { name: 'Rechazar' }).click();
  await page.waitForTimeout(1500);
  await page.goto(new URL('/herramientas', SITIO).href);
  await page.waitForTimeout(9000);
  await guardarYSalir();
}
