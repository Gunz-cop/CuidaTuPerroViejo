// Completa la CSP de cada HTML construido con los hashes de TODOS sus scripts y
// estilos en línea. Astro hashea lo que procesa, pero omite los estilos de
// componentes que solo se importan desde MDX y los <style> dentro de
// expresiones de plantilla (se comprobó en el build: ~20 páginas quedaban con
// <style> sin hash y el navegador los bloqueaba). Esto se ejecuta sobre el HTML
// ya generado, es decir, solo autoriza contenido escrito en el repositorio.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const META = /(<meta http-equiv="content-security-policy" content=")([^"]*)(")/i;
const hash = (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === 'agent-content') continue;
      yield* htmlFiles(full);
    } else if (entry.name.endsWith('.html')) yield full;
  }
}

export function completeCspHashes(html) {
  const match = html.match(META);
  if (!match) return { html, added: 0, hasMeta: false };
  const directives = new Map();
  for (const part of match[2].split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name) directives.set(name, values);
  }
  const wanted = { 'script-src': new Set(), 'style-src-elem': new Set() };
  for (const m of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(m[1]) || /type="application\/ld\+json"/.test(m[1])) continue;
    wanted['script-src'].add(hash(m[2]));
  }
  for (const m of html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) wanted['style-src-elem'].add(hash(m[1]));
  let added = 0;
  for (const [name, hashes] of Object.entries(wanted)) {
    const values = directives.get(name) ?? ["'self'"];
    for (const h of hashes) if (!values.includes(h)) { values.push(h); added++; }
    directives.set(name, values);
  }
  const content = [...directives].map(([n, v]) => [n, ...v].join(' ')).join('; ');
  return { html: html.replace(META, (_, a, _b, c) => `${a}${content}${c}`), added, hasMeta: true };
}

export function cspCompleteHashesIntegration() {
  return {
    name: 'csp-complete-hashes',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        let pages = 0, added = 0;
        for await (const file of htmlFiles(root)) {
          const source = await readFile(file, 'utf8');
          const result = completeCspHashes(source);
          if (!result.hasMeta) { logger.warn(`${file}: sin <meta> de CSP`); continue; }
          pages++;
          if (result.added) { added += result.added; await writeFile(file, result.html); }
        }
        logger.info(`CSP: ${pages} páginas revisadas, ${added} hashes añadidos a los de Astro.`);
      },
    },
  };
}
