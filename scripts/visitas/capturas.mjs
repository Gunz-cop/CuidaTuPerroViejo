// Capturas de /admin/visitas/ajustes con datos ficticios (390 px y escritorio, claro y
// oscuro), contra `node scripts/visitas/verificar-worker.mjs --servir`. Mismos requisitos
// que navegador.mjs (playwright-core instalado aparte). IPs de documentación (RFC 5737/3849).
//
//   node scripts/visitas/capturas.mjs <servir.json> docs/visitas/capturas-fase-1
import { readFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// PLAYWRIGHT_CORE: ruta a node_modules/playwright-core/index.mjs de la instalación aparte.
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');

const datos = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const SALIDA = process.argv[3];
mkdirSync(SALIDA, { recursive: true });
const BASE = datos.url.replace(/\/$/, '');
const CHROME = process.env.CHROME ?? `${process.env.LOCALAPPDATA}/ms-playwright/chromium-1223/chrome-win64/chrome.exe`;
const IP_FICTICIA = '203.0.113.24'; // TEST-NET-3 (RFC 5737)

const browser = await chromium.launch({ executablePath: CHROME, args: ['--disable-blink-features=AutomationControlled'] });

// Datos ficticios: otros dos navegadores marcados (uno revocado) y dos IPs de documentación.
const api = async (ruta, cuerpo, ip = IP_FICTICIA) => {
  const r = await fetch(`${BASE}${ruta}`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Cf-Access-Jwt-Assertion': datos.token, Origin: BASE, 'content-type': 'application/json', 'cf-connecting-ip': ip },
    body: JSON.stringify(cuerpo),
  });
  return r.json();
};
console.log(await api('/api/admin/visitas/dispositivos', { accion: 'marcar', nombre: 'Safari · iPhone' }));
console.log(await api('/api/admin/visitas/dispositivos', { accion: 'marcar', nombre: 'Firefox · portátil viejo' }));
console.log(await api('/api/admin/visitas/ips', { accion: 'anadir', ip: '198.51.100.40', nota: 'wifi de casa' }));
console.log(await api('/api/admin/visitas/ips', { accion: 'anadir', ip: '2001:db8:4a:7::15', nota: 'fibra de la oficina' }));

const context = await browser.newContext({ extraHTTPHeaders: { 'cf-connecting-ip': IP_FICTICIA } });
await context.route((u) => u.origin !== new URL(BASE).origin, (r) => r.abort('blockedbyclient'));
await context.route('**/admin/**', async (route) => route.continue({ headers: { ...(await route.request().allHeaders()), 'cf-access-jwt-assertion': datos.token } }));
const page = await context.newPage();
await page.goto(`${BASE}/admin/visitas/ajustes`);
// Este navegador se marca desde la propia página (formulario real).
await page.getByRole('button', { name: /No contar este navegador/ }).click();
await page.waitForLoadState('load');
console.log('tras marcar:', page.url());
// Unas vistas propias ficticias para «Vistas tuyas excluidas hoy».
for (const ruta of ['/', '/herramientas', '/herramientas/calculadora-edad-perro']) {
  await page.goto(BASE + ruta, { waitUntil: 'load' });
  await page.waitForTimeout(700);
}
// Revocar uno desde la página para que la lista muestre ambos estados.
await page.goto(`${BASE}/admin/visitas/ajustes`);
await page.getByRole('button', { name: 'Revocar Firefox · portátil viejo' }).click();
await page.waitForLoadState('load');
console.log('tras revocar:', page.url());

const variantes = [
  { nombre: 'movil-390-claro', ancho: 390, alto: 844, esquema: 'light' },
  { nombre: 'movil-390-oscuro', ancho: 390, alto: 844, esquema: 'dark' },
  { nombre: 'escritorio-claro', ancho: 1280, alto: 900, esquema: 'light' },
  { nombre: 'escritorio-oscuro', ancho: 1280, alto: 900, esquema: 'dark' },
];
for (const v of variantes) {
  await page.setViewportSize({ width: v.ancho, height: v.alto });
  await page.emulateMedia({ colorScheme: v.esquema });
  await page.goto(`${BASE}/admin/visitas/ajustes`, { waitUntil: 'load' });
  const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log(v.nombre, 'scrollWidth', ancho);
  await page.screenshot({ path: `${SALIDA}/ajustes-${v.nombre}.png`, fullPage: true });
}
await browser.close();
