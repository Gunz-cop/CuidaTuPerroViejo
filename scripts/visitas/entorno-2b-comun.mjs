// Piezas comunes del entorno de prueba de la fase 2b (docs/visitas/SDD.md §9.6, «Entorno de prueba
// antes del merge»): qué se inserta en el HTML de producción, SOLO en el navegador de quien prueba.
// Lo usan `entorno-prueba-2b.mjs` (Playwright) y `fragmentos-entorno-2b.mjs` (DevTools).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** El cargador de AdSense tal como lo sirve producción (idéntico al de `main` y al de este PR). */
export const CARGADOR = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>';
export const PAUSA = '<script>(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script>';
/** Versión de `ctpv_consent` de este PR (`CONSENTIMIENTO_VERSION`). */
export const VERSION = 2;

/** Piezas del build del PR (dist/client): aviso, botón del pie, scripts y hoja de estilos. */
export function piezasDelBuild(dist) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const aviso = html.match(/<section[^>]*id="aviso-cookies"[\s\S]*?<\/section>/)?.[0];
  const boton = html.match(/<button type="button" data-preferencias-cookies[^>]*>[^<]*<\/button>/)?.[0];
  const css = html.match(/<link rel="stylesheet" href="(\/_astro\/BaseLayout\.[^"]+\.css)"/)?.[1];
  const scripts = [...html.matchAll(/<script type="module" src="\/_astro\/([^"]+)"><\/script>/g)].map((m) => m[1]);
  const leer = (n) => readFileSync(join(dist, '_astro', n), 'utf8');
  const avisoJs = scripts.find((n) => leer(n).includes('ctpv:mostrar-aviso') && !leer(n).includes('__tcfapi'));
  const puenteJs = scripts.find((n) => leer(n).includes('__tcfapi'));
  if (!aviso || !boton || !css || !avisoJs || !puenteJs) throw new Error(`dist/ no es de este PR (modo 'tcf'): ${JSON.stringify({ aviso: !!aviso, boton: !!boton, css, avisoJs, puenteJs })}`);
  if (!aviso.includes('data-modo="tcf"')) throw new Error('el aviso de dist/ no es el del modo tcf');
  const astro = new Set(readdirSync(join(dist, '_astro')));
  return { aviso, boton, css, avisoJs, puenteJs, astro };
}

/**
 * Inserta las piezas en el HTML de producción:
 * - en `<head>`, inmediatamente antes del cargador (que no se toca): la etiqueta C1-B si se pide, la
 *   línea de pausa y, delante, la hoja de estilos del PR (el aviso usa clases que producción no tiene);
 * - en el pie, el botón «Preferencias de cookies», junto al enlace «Cookies»;
 * - al final de `<body>`, el aviso y los scripts del PR (aviso antes que puente, como en `BaseLayout`).
 * El aviso y el botón van en `<body>`, no delante del cargador: un `<section>` dentro de `<head>`
 * cerraría la cabecera antes de tiempo. Lo que importa para C1 (la pausa justo antes del cargador) se
 * conserva igual que en el PR.
 * `scripts` es el HTML de los scripts: `<script type="module" src>` (Playwright) o en línea (DevTools).
 */
export function insertar(html, { piezas, estilos, scripts, etiquetaC1B = '' }) {
  if (html.split(CARGADOR).length !== 2) throw new Error('el HTML no tiene exactamente una etiqueta del cargador idéntica a la esperada: se detiene la prueba');
  if (html.includes('pauseAdRequests')) throw new Error('el HTML ya trae una línea de pausa: ¿la 2b ya está en producción?');
  let salida = html.replace(CARGADOR, `${estilos}${etiquetaC1B}${PAUSA}${CARGADOR}`);
  const cookies = salida.match(/<a href="\/politica-de-cookies"[^>]*>Cookies<\/a>/)?.[0];
  salida = cookies ? salida.replace(cookies, `${cookies}${piezas.boton}`) : salida.replace('</footer>', `${piezas.boton}</footer>`);
  return salida.replace('</body>', `${piezas.aviso}${scripts}</body>`);
}
