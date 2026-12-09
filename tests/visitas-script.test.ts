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

test('criterio 1: el script de visitas es un archivo externo de 2 KB o menos', { skip }, () => {
  const [src, ...otros] = scriptVisitas(htmlDe('index.html'));
  assert.ok(src, 'la portada referencia el script de visitas');
  assert.deepEqual(otros, []);
  const codigo = readFileSync(join(dist, src), 'utf8');
  assert.ok(Buffer.byteLength(codigo) <= 2048, `${Buffer.byteLength(codigo)} bytes`);
  // Fase 1: ni cookies, ni almacenamiento, ni identificadores.
  assert.doesNotMatch(codigo, /document\.cookie|localStorage|sessionStorage|indexedDB/);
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
