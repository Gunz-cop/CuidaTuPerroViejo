// Fecha `lastmod` del sitemap para guías y pilares.
//
// Sale del frontmatter: `dateModified` si existe (última revisión real) y, si
// no, `datePublished`. Las demás páginas no llevan `lastmod`: sin una fecha
// real, es mejor no declarar ninguna que inventarla con la hora del build.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function frontmatterField(source, field) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!block) return undefined;
  const line = new RegExp(`^${field}:\\s*["']?([^"'\\r\\n]+?)["']?\\s*$`, 'm').exec(block[1]);
  return line?.[1];
}

function contentDate(source) {
  for (const field of ['dateModified', 'datePublished']) {
    const value = frontmatterField(source, field);
    if (value && ISO_DATE.test(value) && !Number.isNaN(Date.parse(value))) return value;
  }
  return undefined;
}

function contentFiles(directory) {
  return readdirSync(directory)
    .filter((name) => /\.(md|mdx)$/.test(name))
    .map((name) => ({ id: name.replace(/\.[^.]+$/, ''), source: readFileSync(join(directory, name), 'utf8') }));
}

/** Devuelve un Map de ruta pública → fecha ISO (AAAA-MM-DD). */
export function buildLastmodMap(contentRoot) {
  const map = new Map();
  for (const { id, source } of contentFiles(join(contentRoot, 'pilares'))) {
    const date = contentDate(source);
    if (date) map.set(`/${id}`, date);
  }
  for (const { id, source } of contentFiles(join(contentRoot, 'blog'))) {
    const pilar = frontmatterField(source, 'pilar');
    const date = contentDate(source);
    if (pilar && date) map.set(`/${pilar}/${id}`, date);
  }
  return map;
}
