// Entorno de prueba de la fase 2b SIN Playwright (docs/visitas/entorno-prueba-2b.md, «Vía B»): genera
// lo que hay que pegar en el HTML de producción guardado con las «Local overrides» de Chrome, o lo
// pega directamente en ese archivo. Los scripts del PR van EN LÍNEA (en producción, /_astro/ del PR da
// 404): se compilan con esbuild desde las mismas fuentes que usa Astro (src/scripts/aviso-cookies.ts y
// src/scripts/puente-tcf.ts), en un solo bloque cada uno, sin importaciones. La hoja de estilos del
// PR también va en línea, porque el aviso usa clases que la de producción no tiene.
//
//   npx astro build
//   node scripts/visitas/fragmentos-entorno-2b.mjs --carpeta <salida>        → cabeza.html, pie.html, cuerpo.html
//   node scripts/visitas/fragmentos-entorno-2b.mjs --parchear <index.html>   → modifica ese archivo guardado
//   [--c1b <archivo con la etiqueta de la cuenta>]
//
// No hace ninguna petición de red.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import { CARGADOR, insertar, PAUSA, piezasDelBuild } from './entorno-2b-comun.mjs';

const args = process.argv.slice(2);
const opcion = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const DIST = resolve('dist/client');
const piezas = piezasDelBuild(DIST);
const etiquetaC1B = opcion('--c1b') ? readFileSync(opcion('--c1b'), 'utf8').trim() : '';

const compilar = async (entrada) => {
  const r = await build({ entryPoints: [entrada], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, logLevel: 'silent' });
  return r.outputFiles[0].text.trim().replace(/<\/script/gi, '<\\/script');
};
const aviso = await compilar('src/scripts/aviso-cookies.ts');
const puente = await compilar('src/scripts/puente-tcf.ts');
// Clásicos al final de <body>: el DOM del aviso ya existe y el orden (aviso, puente) es el de BaseLayout.
const scripts = `<script data-ctpv-prueba="aviso">${aviso}</script><script data-ctpv-prueba="puente">${puente}</script>`;
const estilos = `<style data-ctpv-prueba="estilos">${readFileSync(join(DIST, piezas.css.slice(1)), 'utf8').replace(/<\/style/gi, '<\\/style')}</style>`;

if (opcion('--parchear')) {
  const archivo = opcion('--parchear');
  writeFileSync(archivo, insertar(readFileSync(archivo, 'utf8'), { piezas, estilos, scripts, etiquetaC1B }));
  console.log(`Parcheado: ${archivo}`);
} else {
  const carpeta = opcion('--carpeta') ?? 'fragmentos-2b';
  mkdirSync(carpeta, { recursive: true });
  writeFileSync(join(carpeta, 'cabeza.html'), `${estilos}${etiquetaC1B}${PAUSA}\n`);
  writeFileSync(join(carpeta, 'pie.html'), `${piezas.boton}\n`);
  writeFileSync(join(carpeta, 'cuerpo.html'), `${piezas.aviso}${scripts}\n`);
  console.log(`En ${carpeta}:\n- cabeza.html: justo ANTES de ${CARGADOR.slice(0, 60)}…\n- pie.html: justo DESPUÉS del enlace «Cookies» del pie\n- cuerpo.html: justo ANTES de </body>`);
}
