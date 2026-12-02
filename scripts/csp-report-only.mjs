// Tras el build: calcula el hash de TODOS los scripts en línea del HTML
// generado y añade a dist/client/_headers la cabecera
// Content-Security-Policy-Report-Only (solo informa; no bloquea nada).
// Autoriza únicamente texto escrito en este repositorio, porque se lee del
// HTML ya construido.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reportOnlyHeadersBlock } from '../src/lib/csp-report-only.mjs';

const SKIP_DIRS = new Set(['pagefind', 'agent-content']);
const JS_TYPES = new Set(['', 'module', 'text/javascript', 'application/javascript']);

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* htmlFiles(full);
    } else if (entry.name.endsWith('.html')) yield full;
  }
}

/** Scripts de un HTML: hashes de los en línea y URLs de los externos. */
export function scriptsOf(html) {
  const inline = [];
  const external = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1];
    const type = (attrs.match(/\stype=["']?([^"'\s>]*)/i)?.[1] ?? '').toLowerCase();
    if (!JS_TYPES.has(type)) continue; // JSON-LD y otros bloques de datos no se ejecutan
    const src = attrs.match(/\ssrc=["']?([^"'\s>]*)/i)?.[1];
    if (src) external.push(src);
    else inline.push('sha256-' + createHash('sha256').update(m[2]).digest('base64'));
  }
  return { inline, external };
}

/** Recorre el HTML construido: hashes de scripts en línea, scripts externos y número de páginas. */
export async function collectScriptHashes(root) {
  const hashes = new Set();
  const externals = new Map();
  let pages = 0;
  for await (const file of htmlFiles(root)) {
    pages++;
    const { inline, external } = scriptsOf(await readFile(file, 'utf8'));
    inline.forEach((h) => hashes.add(h));
    external.forEach((src) => externals.set(src, (externals.get(src) ?? 0) + 1));
  }
  return { hashes, externals, pages };
}

/**
 * _headers que debe producir el build: las reglas fuente más el bloque Report-Only, nada más.
 * Es la única definición; la integración la escribe y `discovery.mjs check` exige igualdad exacta con ella.
 * Devuelve `text: null` si la cabecera no cabe en una línea de _headers (entonces no se añade).
 */
export function composeBuiltHeaders(sourceHeaders, hashes) {
  const { block, tooLong, length } = reportOnlyHeadersBlock(hashes);
  return { text: tooLong ? null : sourceHeaders.replace(/\s*$/, '\n\n') + block, tooLong, length };
}

export function cspReportOnlyIntegration() {
  return {
    name: 'csp-report-only',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const { hashes, externals, pages } = await collectScriptHashes(root);
        const headersPath = join(root, '_headers');
        const current = await readFile(headersPath, 'utf8').catch(() => '');
        const { text, tooLong, length } = composeBuiltHeaders(current, hashes);
        if (tooLong) {
          logger.warn(`CSP Report-Only: la cabecera tendría ${length} caracteres (límite de _headers: 2000). NO se añade; reducir scripts en línea distintos.`);
          return;
        }
        await writeFile(headersPath, text);
        const foreign = [...externals.keys()].filter((src) => !src.startsWith('/'));
        logger.info(`CSP Report-Only: ${pages} páginas, ${hashes.size} hashes, cabecera de ${length} caracteres; ${externals.size} scripts externos distintos (${foreign.length} de terceros en el HTML).`);
        if (externals.size) logger.warn(`CSP Report-Only: con 'strict-dynamic' un <script src> escrito en el HTML se informa como violación: ${[...externals.keys()].slice(0, 8).join(', ')}`);
      },
    },
  };
}
