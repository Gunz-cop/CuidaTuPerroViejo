// Fase 2, criterio 1 del relevo: «sin cambios públicos» con AVISO_MODO = null (SDD 1.1.3 §4),
// comparando el dist/client de esta rama con el de una compilación de main.
//
//   node scripts/visitas/comparar-dist.mjs <dist/client de main> <dist/client de la rama>
//
// Comprueba, punto por punto de §4:
//   1. el mismo conjunto de HTML y el mismo HTML en cada página, salvo los nombres con hash
//      de /_astro/ (se normalizan); se listan los archivos de /_astro/ cuyo contenido cambia
//      (el chunk de visitas.ts y el CSS global son las diferencias aceptadas);
//   2. ningún elemento ni atributo nuevo (cubierto por 1), ningún script en línea nuevo y la
//      cabecera Report-Only de _headers idéntica (mismos hashes);
//   3. exactamente una etiqueta del cargador de AdSense por HTML, idéntica a la de main;
//   4. ningún archivo de /_astro/ que algún HTML cargue (directamente o por import estático)
//      contiene /api/consentimiento; los que lo contienen y nadie carga se declaran;
//   5. AvisoCookies.astro sin <style> propio.
// La comprobación de <head> en BaseLayout.astro (git diff) va aparte, en el PR.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const [MAIN, RAMA] = process.argv.slice(2);
if (!MAIN || !RAMA) throw new Error('uso: comparar-dist.mjs <main/dist/client> <rama/dist/client>');

const recorrer = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? recorrer(p) : [p];
});
const htmls = (dir) => recorrer(dir).filter((p) => p.endsWith('.html')).map((p) => relative(dir, p)).sort();
const leer = (dir, ruta) => readFileSync(join(dir, ruta), 'utf8');
const HASH = /\/_astro\/([^"'\s)?#]+?)\.[A-Za-z0-9_-]{8}\.([a-z0-9]+)/g;
// Identificadores que siete componentes de artículos generan con crypto.randomUUID() al
// compilar (`const uid = \`dental-${crypto.randomUUID().slice(0, 8)}\``…): cambian en cada
// build, también entre dos builds de main, así que no son una diferencia de esta rama.
const UID = /\b((?:feeding-v2|polvora|halitosis|golpe-calor)-[a-z-]+|leish-calendario|leish-revision|dental)-[0-9a-f]{8}\b/g;
const normalizar = (html) => html.replace(HASH, '/_astro/$1.HASH.$2').replace(UID, '$1-UID')
  // Marca de tiempo del build en el formulario de contacto (antispam de /contacto).
  .replace(/(name="startedAt" value=")\d+"/g, '$1TS"');
const CARGADOR = /<script\b[^>]*adsbygoogle\.js[^>]*><\/script>/g;
const enLinea = (html) => [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[0]);
const resultados = [];
const ok = (t) => { resultados.push(t); console.log(`PASS ${t}`); };

// 1. Mismo HTML salvo hashes de /_astro/.
const paginasMain = htmls(MAIN);
const paginasRama = htmls(RAMA);
assert.deepEqual(paginasRama, paginasMain, 'mismo conjunto de páginas');
for (const p of paginasMain) {
  const a = normalizar(leer(MAIN, p));
  const b = normalizar(leer(RAMA, p));
  if (a !== b) {
    let i = 0;
    while (a[i] === b[i]) i += 1;
    throw new Error(`${p} difiere en la posición ${i}:\n main: …${a.slice(Math.max(0, i - 80), i + 120)}…\n rama: …${b.slice(Math.max(0, i - 80), i + 120)}…`);
  }
}
ok(`1. ${paginasMain.length} HTML idénticos a main salvo los nombres con hash de /_astro/`);

// Archivos de /_astro/ que cambian de contenido (por nombre normalizado).
const porNombre = (dir) => new Map(readdirSync(join(dir, '_astro')).map((n) => [n.replace(/\.[A-Za-z0-9_-]{8}\.([a-z0-9]+)$/, '.HASH.$1'), n]));
const astroMain = porNombre(MAIN);
const astroRama = porNombre(RAMA);
const cambiados = [];
for (const [clave, n] of astroRama) {
  const m = astroMain.get(clave);
  if (!m) cambiados.push(`nuevo: ${n}`);
  else if (readFileSync(join(MAIN, '_astro', m), 'utf8') !== readFileSync(join(RAMA, '_astro', n), 'utf8')) cambiados.push(`cambia: ${m} → ${n}`);
}
for (const [clave, m] of astroMain) if (!astroRama.has(clave)) cambiados.push(`desaparece: ${m}`);
console.log('   Archivos de /_astro/ con contenido distinto (diferencias que se declaran):');
for (const c of cambiados) console.log(`   - ${c}`);

// 2. Ningún script en línea nuevo y Report-Only idéntica.
for (const p of paginasRama) assert.deepEqual(enLinea(leer(RAMA, p)), enLinea(leer(MAIN, p)), `${p}: scripts en línea`);
const reportOnly = (dir) => readFileSync(join(dir, '_headers'), 'utf8').split('\n').filter((l) => l.includes('Content-Security-Policy-Report-Only'));
assert.ok(reportOnly(MAIN).length > 0);
assert.deepEqual(reportOnly(RAMA), reportOnly(MAIN));
ok('2. los mismos scripts en línea en cada página y la cabecera Report-Only de _headers idéntica (mismos hashes)');

// 3. Una etiqueta del cargador por HTML, idéntica a la de main.
const [etiquetaMain] = leer(MAIN, 'index.html').match(CARGADOR);
for (const p of paginasRama) {
  const etiquetas = leer(RAMA, p).match(CARGADOR) ?? [];
  assert.deepEqual(etiquetas, [etiquetaMain], p);
}
ok(`3. cada HTML contiene exactamente una etiqueta del cargador, idéntica a la de main: ${etiquetaMain}`);

// 4. Ningún archivo de /_astro/ que algún HTML cargue contiene /api/consentimiento.
const cargados = new Set();
const pendientes = [];
for (const p of paginasRama) {
  const html = leer(RAMA, p);
  for (const m of html.matchAll(/(?:src|href)="\/_astro\/([^"?#]+)"/g)) pendientes.push(m[1]);
}
while (pendientes.length) {
  const n = pendientes.pop();
  if (cargados.has(n) || !existsSync(join(RAMA, '_astro', n))) continue;
  cargados.add(n);
  if (!n.endsWith('.js')) continue;
  const codigo = readFileSync(join(RAMA, '_astro', n), 'utf8');
  // Imports estáticos y dinámicos entre chunks: "./x.js" o "/_astro/x.js".
  for (const m of codigo.matchAll(/["'](?:\.\/|\/_astro\/)([^"']+\.js)["']/g)) pendientes.push(m[1]);
}
const conEndpoint = readdirSync(join(RAMA, '_astro')).filter((n) => readFileSync(join(RAMA, '_astro', n), 'utf8').includes('/api/consentimiento'));
const cargadosConEndpoint = conEndpoint.filter((n) => cargados.has(n));
assert.deepEqual(cargadosConEndpoint, [], 'archivos cargados por algún HTML que contienen /api/consentimiento');
ok(`4. ninguno de los ${cargados.size} archivos de /_astro/ que cargan los HTML contiene /api/consentimiento`);
console.log(`   Archivos de /_astro/ con /api/consentimiento que ningún HTML carga (se declaran): ${conEndpoint.length ? conEndpoint.join(', ') : 'ninguno'}`);

// 6. (Auditoría del PR #211, I1) Ninguna página carga más archivos de /_astro/ que en main,
// contando los imports en cascada: mismo número y mismos nombres sin hash.
const cargadosPorPagina = (dir, pagina) => {
  const vistos = new Set();
  const cola = [...leer(dir, pagina).matchAll(/(?:src|href)="\/_astro\/([^"?#]+)"/g)].map((m) => m[1]);
  while (cola.length) {
    const n = cola.pop();
    if (vistos.has(n) || !existsSync(join(dir, '_astro', n))) continue;
    vistos.add(n);
    if (n.endsWith('.js')) for (const m of readFileSync(join(dir, '_astro', n), 'utf8').matchAll(/["'](?:\.\/|\/_astro\/)([^"']+\.js)["']/g)) cola.push(m[1]);
  }
  return [...vistos].map((n) => n.replace(/\.[A-Za-z0-9_-]{8}\.([a-z0-9]+)$/, '.HASH.$1')).sort();
};
for (const p of paginasRama) assert.deepEqual(cargadosPorPagina(RAMA, p), cargadosPorPagina(MAIN, p), `${p}: archivos de /_astro/ cargados`);
ok(`6. ninguna de las ${paginasRama.length} páginas carga más archivos de /_astro/ que en main (mismos nombres, imports en cascada incluidos)`);

// 5. AvisoCookies.astro sin <style>.
const componente = readFileSync(new URL('../../src/components/AvisoCookies.astro', import.meta.url), 'utf8');
assert.doesNotMatch(componente, /<style\b/);
ok('5. AvisoCookies.astro no lleva <style> propio');

// Además: ningún HTML menciona el aviso, el endpoint ni el botón del pie.
for (const p of paginasRama) assert.doesNotMatch(leer(RAMA, p), /aviso-cookies|api\/consentimiento|data-preferencias-cookies|Preferencias de cookies/, p);
ok('ningún HTML contiene el aviso, el botón «Preferencias de cookies» ni /api/consentimiento');

console.log(`\n${resultados.length} comprobaciones superadas.`);
