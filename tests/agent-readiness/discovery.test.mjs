import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { discoveryIntegration, runDiscoveryCheck, serializeLlms, F3_ASSET_TYPES, F3_LLMS_SECTION } from '../../scripts/agent-readiness/discovery.mjs';
import { inventory } from '../../scripts/agent-readiness/inventory.mjs';
import { collectScriptHashes, composeBuiltHeaders } from '../../scripts/csp-report-only.mjs';

const ORIGIN = 'https://cuidatuperroviejo.com';
const pillars = [
  'alimentacion-perros-senior', 'cuidados-paliativos-perros', 'herramientas',
  'higiene-hogar-perros-senior', 'movilidad-dolor-perros-mayores',
  'salud-mental-emocional-perros', 'salud-perros-mayores',
];
const paths = [
  '/', ...pillars.map((slug) => `/${slug}`),
  ...Array.from({ length: 16 }, (_, index) => `/${pillars[index % pillars.length]}/articulo-${String(index + 1).padStart(2, '0')}`),
  '/herramientas/calculadora-calidad-vida-perros', '/herramientas/selector-movilidad-perros-mayores',
  '/acerca-de', '/politica-editorial', '/herramientas/calculadora-edad-perro',
];

async function makeValidBuild(t) {
  const root = await mkdtemp(join(process.cwd(), 'tests/agent-readiness/.discovery-fixture-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const build = join(root, 'dist');
  const assets = join(build, 'client');
  const catalog = paths.filter((path) => path.includes('/articulo-')).map((href, index) => ({ slug: `articulo-${String(index + 1).padStart(2, '0')}`, href }));
  const sitemap = `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<url><loc>${ORIGIN}${path}</loc></url>`).join('')}</urlset>`;
  await mkdir(join(assets, 'api'), { recursive: true });
  await writeFile(join(assets, 'api/assistant-catalog.json'), JSON.stringify(catalog));
  await writeFile(join(assets, 'sitemap.xml'), sitemap);
  for (const path of paths) {
    const file = path === '/' ? 'index.html' : `${path.slice(1)}.html`;
    const title = path === '/' ? 'Hogar [senior]' : `Guía ${path}`;
    const description = path === '/' ? 'Descripción de home en español' : `Descripción de ${path} con [énfasis]`;
    const html = `<!doctype html><html lang="es"><head><link rel="canonical" href="${ORIGIN}${path}"><meta name="description" content="${description}"></head><body><h1>${title}</h1></body></html>`;
    const fullPath = join(assets, file);
    await mkdir(join(fullPath, '..'), { recursive: true });
    await writeFile(fullPath, html);
  }
  await writeFile(join(assets, 'robots.txt'), await readFile(join(process.cwd(), 'public/robots.txt')));
  // Como el build real: reglas fuente + bloque Report-Only que añade la integración csp-report-only.
  await writeFile(join(assets, '_headers'), composeBuiltHeaders(await readFile(join(process.cwd(), 'public/_headers'), 'utf8'), (await collectScriptHashes(assets)).hashes).text);
  const inventoryOut = join(root, 'inventory');
  assert.equal(await inventory(build, inventoryOut), 0);
  const inventoryData = JSON.parse(await readFile(join(inventoryOut, 'inventory.json'), 'utf8'));
  // This fixture exercises discovery's F1+F3 transport/llms check. Artifact
  // schemas and real bytes remain covered separately by the F3 generation suite.
  for (const path of F3_ASSET_TYPES.keys()) {
    await mkdir(join(assets, path, '..'), { recursive: true });
    await writeFile(join(assets, path), 'fixture de destino generado\n');
  }
  await writeFile(join(assets, 'llms.txt'), Buffer.concat([serializeLlms(inventoryData), Buffer.from(F3_LLMS_SECTION)]));
  return { root, build, assets, inventoryData };
}

function document(kind, path, title, description = `Descripción ${path}`) {
  return {
    kind, disposition: 'document', documentId: kind === 'home' ? 'home' : `${kind}-${path}`,
    canonicalPath: path, canonicalUrl: `${ORIGIN}${path}`, title, description,
  };
}

test('serialización llms es determinista, ordena canonicales y escapa Markdown', () => {
  const data = { state: 'valid', pages: [
    document('home', '/', 'Casa', 'Descripción principal'),
    document('pillar', '/z-tema', 'Z [tema]*', 'Descripción <final>'),
    document('pillar', '/a-tema', 'A _tema_', 'Guía (útil)'),
    document('tool', '/herramienta', 'Herramienta `útil`'),
    document('editorial', '/politica', 'Criterios & fuentes'),
  ] };
  const first = serializeLlms(data);
  assert.ok(first.equals(serializeLlms(data)));
  const text = first.toString('utf8');
  assert.ok(text.indexOf('/a-tema') < text.indexOf('/z-tema'));
  assert.ok(text.includes('Z \\[tema\\]\\*'));
  assert.ok(text.includes('Descripción \\<final\\>'));
  assert.ok(text.includes('Herramienta \\`útil\\`'));
  assert.match(text, /Búsqueda: permitida\. Uso como contexto de IA: permitido\. Entrenamiento de modelos: no permitido\./);
  assert.doesNotMatch(text, /sourceCommit|dirtySource|timestamp|api-catalog|service-desc/);
});

test('serialización rechaza inventario, descripción, canonical y tamaño inválidos', () => {
  const home = document('home', '/', 'Inicio');
  assert.throws(() => serializeLlms({ state: 'invalid', pages: [] }), /inventario/iu);
  assert.throws(() => serializeLlms({ state: 'valid', pages: [home, { ...document('pillar', '/tema', 'Tema'), description: ' \n ' }] }), /description/iu);
  assert.throws(() => serializeLlms({ state: 'valid', pages: [{ ...home, description: 'x', canonicalUrl: `${ORIGIN}/?q=1` }] }), /canonical/iu);
  assert.throws(() => serializeLlms({ state: 'valid', pages: [{ ...home, description: 'á'.repeat(33000) }] }), /64 KiB/iu);
});

test('check CLI verifica bytes sin reescribir y rechaza artefactos o flags inválidos', async (t) => {
  const { build, assets } = await makeValidBuild(t);
  const before = await readFile(join(assets, 'llms.txt'));
  assert.equal(await runDiscoveryCheck(['check', '--build-dir', build]), 0);
  assert.ok((await readFile(join(assets, 'llms.txt'))).equals(before));
  assert.equal(await runDiscoveryCheck(['check', '--build-dir', build, '--build-dir', build]), 3);
  await writeFile(join(assets, 'llms.txt'), Buffer.concat([before, Buffer.from('editado') ]));
  assert.equal(await runDiscoveryCheck(['check', '--build-dir', build]), 3);
  await rm(join(assets, 'llms.txt'));
  assert.equal(await runDiscoveryCheck(['check', '--build-dir', build]), 1);
});

test('hook real falla sin sitemap, no escribe llms y limpia su scratch', async (t) => {
  const root = await mkdtemp(join(process.cwd(), 'tests/agent-readiness/.discovery-negative-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const assets = join(root, 'dist/client');
  await mkdir(join(assets, 'api'), { recursive: true });
  await writeFile(join(assets, 'index.html'), '<!doctype html><html lang="es"><head><link rel="canonical" href="https://cuidatuperroviejo.com/"><meta name="description" content="Home"></head><body><h1>Home</h1></body></html>');
  await writeFile(join(assets, 'api/assistant-catalog.json'), '[]');
  const before = (await readdir(tmpdir())).filter((name) => name.startsWith('ctpv-f1-discovery-')).sort();
  const integration = discoveryIntegration();
  integration.hooks['astro:config:done']({ config: { build: { client: pathToFileURL(assets) } } });
  await assert.rejects(integration.hooks['astro:build:done']({ logger: { info() {} } }), /inventario inválido/iu);
  await assert.rejects(readFile(join(assets, 'llms.txt')), { code: 'ENOENT' });
  const after = (await readdir(tmpdir())).filter((name) => name.startsWith('ctpv-f1-discovery-')).sort();
  assert.deepEqual(after, before);
});

test('_headers construido: acepta exactamente el bloque Report-Only generado y rechaza cualquier otra diferencia', async (t) => {
  const { build, assets } = await makeValidBuild(t);
  const headersFile = join(assets, '_headers');
  const good = await readFile(headersFile, 'utf8');
  const source = await readFile(join(process.cwd(), 'public/_headers'), 'utf8');
  const rule = good.slice(source.replace(/\s*$/, '\n\n').length);
  assert.match(rule, /^\/\*\n {2}Content-Security-Policy-Report-Only: script-src /u);
  const check = () => runDiscoveryCheck(['check', '--build-dir', build]);
  // (a) el build actual, con el bloque, pasa
  assert.equal(await check(), 0);
  const casos = {
    'línea extra al final': good + '  X-Extra: 1\n',
    'línea extra en medio': good.replace('/*\n', '/*\n  X-Extra: 1\n'),
    'bloque duplicado': good + '\n' + rule,
    'bloque en otra posición': rule + '\n' + source,
    'sin el bloque': source,
    'CSP que bloquea distinta de la fuente': good.replace(/(Content-Security-Policy: [^\n]*)/u, '$1; img-src \'self\''),
    'CSP que bloquea añadida': good.replace('/*\n', "/*\n  Content-Security-Policy: default-src 'self'\n"),
    'hash que no corresponde al HTML': good.replace('script-src ', "script-src 'sha256-AAAA' "),
  };
  for (const [nombre, texto] of Object.entries(casos)) {
    await writeFile(headersFile, texto);
    assert.equal(await check(), 3, nombre);
  }
  await writeFile(headersFile, good);
  assert.equal(await check(), 0);
});
