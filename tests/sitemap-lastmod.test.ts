import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLastmodMap } from '../scripts/sitemap-lastmod.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'lastmod-'));
  mkdirSync(join(root, 'blog'));
  mkdirSync(join(root, 'pilares'));
  writeFileSync(join(root, 'blog', 'revisada.mdx'), '---\ntitle: "A"\npilar: "salud-perros-mayores"\ndatePublished: "2025-10-01"\ndateModified: "2026-10-21"\n---\nTexto\n');
  writeFileSync(join(root, 'blog', 'sin-revision.mdx'), '---\ntitle: "B"\npilar: "cuidados-paliativos-perros"\ndatePublished: "2026-11-08"\n---\nTexto\n');
  writeFileSync(join(root, 'blog', 'fecha-rota.mdx'), '---\ntitle: "C"\npilar: "salud-perros-mayores"\ndatePublished: "ayer"\n---\n');
  writeFileSync(join(root, 'pilares', 'salud-perros-mayores.mdx'), "---\ntitle: 'P'\ndateModified: '2026-10-16'\n---\n");
  return root;
}

test('usa dateModified, si no datePublished, y omite fechas no válidas', () => {
  const map = buildLastmodMap(fixture());
  assert.equal(map.get('/salud-perros-mayores/revisada'), '2026-10-21');
  assert.equal(map.get('/cuidados-paliativos-perros/sin-revision'), '2026-11-08');
  assert.equal(map.has('/salud-perros-mayores/fecha-rota'), false);
  assert.equal(map.get('/salud-perros-mayores'), '2026-10-16');
});

test('el contenido real del sitio da fecha a todas las guías', () => {
  const map = buildLastmodMap(fileURLToPath(new URL('../src/content', import.meta.url)));
  const guias = [...map.keys()].filter((ruta) => ruta.split('/').length === 3);
  assert.ok(guias.length >= 30, `solo ${guias.length} guías con fecha`);
});
