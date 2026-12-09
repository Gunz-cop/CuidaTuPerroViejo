import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

// Criterio 1 de la fase 1 sobre el build real (solo si existe dist/client).
const dist = fileURLToPath(new URL('../dist/client/', import.meta.url));
const built = existsSync(join(dist, 'index.html'));
const skip = !built && 'sin dist/client (ejecuta astro build)';

const htmlDe = (ruta: string) => readFileSync(join(dist, ruta), 'utf8');
const externos = (html: string) => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]);
const scriptVisitas = (html: string) => externos(html).filter((src) => src.startsWith('/_astro/') && readFileSync(join(dist, src), 'utf8').includes('/api/visita'));

/** Código de un chunk y de los que importa de forma estática (`./x.js`), sin repetir. */
const conImports = (src: string, vistos = new Set<string>()): string => {
  const nombre = src.replace(/^\/_astro\//, '');
  if (vistos.has(nombre)) return '';
  vistos.add(nombre);
  const codigo = readFileSync(join(dist, '_astro', nombre), 'utf8');
  return codigo + [...codigo.matchAll(/from"\.\/([^"]+\.js)"/g)].map((m) => conImports(m[1], vistos)).join('');
};

test('V-I1 (verificación del PR #211): src/scripts/visitas.ts no tiene importaciones', () => {
  // Sin importaciones, con AVISO_MODO = null ninguna página carga más archivos de /_astro/ que en
  // la fase 1 (SDD 1.1.5 §9.2). Corre sin dist/, así que el CI la ejecuta siempre.
  const fuente = readFileSync(new URL('../src/scripts/visitas.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(fuente, /^\s*import\b|\bimport\s*\(|^\s*export\s+[^;]*\bfrom\b/m);
});

test('criterio 1 (fase 1) y criterio 7 (fase 2): el script de visitas es externo y pesa 2 KB o menos con lo que importa', { skip }, () => {
  const [src, ...otros] = scriptVisitas(htmlDe('index.html'));
  assert.ok(src, 'la portada referencia el script de visitas');
  assert.deepEqual(otros, []);
  // V-I1: el chunk publicado tampoco importa nada.
  assert.doesNotMatch(readFileSync(join(dist, src), 'utf8'), /\bfrom\s*["']|\bimport\s*\(/);
  const codigo = conImports(src);
  assert.ok(Buffer.byteLength(codigo) <= 2048, `${Buffer.byteLength(codigo)} bytes`);
  // SDD §6: solo lee ctpv_consent. Ni escribe cookies, ni almacenamiento, ni identificadores,
  // ni el puente TCF, ni el endpoint de consentimiento.
  assert.doesNotMatch(codigo, /document\.cookie\s*=[^=]|localStorage|sessionStorage|indexedDB|ctpv_vid|__tcfapi|googlefc|api\/consentimiento/);
  assert.match(codigo, /ctpv_consent/);
});

test('criterio 1: las páginas públicas lo referencian y ningún script en línea lo contiene', { skip }, () => {
  // Portada, pilar, herramienta, artículo y política: el script vive en BaseLayout.
  const paginas = ['index.html', 'herramientas.html', 'herramientas/calculadora-edad-perro.html', 'salud-perros-mayores/chequeo-geriatrico-canino.html', 'politica-de-privacidad.html'];
  const [esperado] = scriptVisitas(htmlDe('index.html'));
  for (const pagina of paginas) {
    const html = htmlDe(pagina);
    assert.deepEqual(scriptVisitas(html), [esperado], pagina);
    const enLinea = [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    for (const codigo of enLinea) assert.doesNotMatch(codigo, /api\/visita|sendBeacon/, `${pagina}: script en línea del contador`);
  }
});
