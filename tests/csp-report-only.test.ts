import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import type { APIContext } from 'astro';
import {
  ENFORCED_CSP,
  HEADERS_LINE_LIMIT,
  buildReportOnlyPolicy,
  reportOnlyHeadersBlock,
} from '../src/lib/csp-report-only.mjs';
import { readFileSync as readSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { collectScriptHashes, scriptsOf } from '../scripts/csp-report-only.mjs';
import { AVISO_MODO, CMP_ETIQUETA_PROPIA, CMP_ETIQUETA_PROPIA_HTML, etiquetaCmpPropia } from '../src/lib/visitas/config';
import { CARGADOR_DIST, PAUSA_DIST, PAUSA_HASH, problemasH9 } from './helpers/h9';

const envModule = 'data:text/javascript,export const env = { CONTACT_IP_HASH_SALT: "test-salt" }';
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'astro:middleware') return nextResolve('astro/middleware', context);
    return nextResolve(specifier === 'cloudflare:workers' ? envModule : specifier, context);
  },
});
const { env } = await import(envModule) as { env: { CSP_REPORT_LIMIT?: RateLimit } };
const { POST, ALL } = await import('../src/pages/api/csp-report');
const { onRequest } = await import('../src/middleware');
hooks.deregister();

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const directive = (policy: string, name: string) => policy.split(';').map((d) => d.trim()).find((d) => d.startsWith(`${name} `)) ?? '';

// ── Política ────────────────────────────────────────────────────────────────

const sample = ['sha256-AAAA', 'sha256-BBBB', 'sha256-AAAA'];

test('la política Report-Only es estricta: hashes + strict-dynamic, sin comodines ni unsafe-*', () => {
  const policy = buildReportOnlyPolicy(sample);
  const script = directive(policy, 'script-src');
  assert.match(script, /'sha256-AAAA'/);
  assert.equal(script.match(/sha256-AAAA/g)?.length, 1, 'hashes sin duplicar');
  assert.match(script, /'strict-dynamic'/);
  assert.match(script, /\shttps:(\s|$)/, 'https: como respaldo de navegadores antiguos');
  assert.doesNotMatch(script, /unsafe-(inline|eval|hashes)/);
  assert.doesNotMatch(policy, /\*/, 'sin comodines');
  assert.doesNotMatch(policy, /unsafe-(inline|eval)/);
  assert.equal(directive(policy, 'object-src'), "object-src 'none'");
  assert.equal(directive(policy, 'base-uri'), "base-uri 'self'");
  assert.equal(directive(policy, 'report-uri'), 'report-uri /api/csp-report');
  assert.equal(directive(policy, 'report-to'), '', 'sin report-to: Chrome lo prefiere a report-uri y no se pudo verificar');
});

test('la cabecera Report-Only va sola (sin Reporting-Endpoints) y cabe en una línea de _headers', () => {
  const { block, tooLong } = reportOnlyHeadersBlock(sample);
  assert.equal(tooLong, false);
  assert.match(block, /^\/\*\n {2}Content-Security-Policy-Report-Only: script-src /);
  assert.doesNotMatch(block, /Reporting-Endpoints/i);
  assert.equal(block.trim().split('\n').length, 2);
  assert.doesNotMatch(block, /^ {2}Content-Security-Policy:/m);
  assert.ok(HEADERS_LINE_LIMIT === 2000);
});

test('la cabecera que sí bloquea no restringe scripts, estilos, imágenes ni marcos de anuncios', () => {
  assert.equal(ENFORCED_CSP, "frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  const names = ENFORCED_CSP.split(';').map((d) => d.trim().split(' ')[0]);
  assert.deepEqual(names, ['frame-ancestors', 'base-uri', 'object-src']);
  for (const forbidden of ['default-src', 'script-src', 'script-src-elem', 'style-src', 'img-src', 'connect-src', 'frame-src', 'child-src', 'form-action']) {
    assert.ok(!names.includes(forbidden), `la política que bloquea no puede llevar ${forbidden}`);
  }
});

test('public/_headers y el middleware solo envían la CSP que no bloquea scripts; Report-Only no se escribe a mano', async () => {
  const headers = read('public/_headers');
  const enforced = headers.match(/^ {2}Content-Security-Policy: (.*)$/gm) ?? [];
  assert.equal(enforced.length, 1);
  assert.equal(enforced[0].trim(), `Content-Security-Policy: ${ENFORCED_CSP}`);
  assert.doesNotMatch(headers, /Report-Only/i, 'la cabecera Report-Only la genera el build con los hashes');

  const response = await onRequest(
    { request: new Request('https://cuidatuperroviejo.com/api/csp-report', { method: 'POST' }) } as APIContext,
    async () => new Response(null, { status: 204 }),
  ) as Response;
  assert.equal(response.headers.get('Content-Security-Policy'), ENFORCED_CSP);
  assert.equal(response.headers.get('Content-Security-Policy-Report-Only'), null);
});

// ── Cargador de AdSense ─────────────────────────────────────────────────────

// H9 del modo 'tcf' (docs/visitas/SDD.md §9.4 y §9.6): la etiqueta del cargador sigue idéntica,
// byte a byte, a la de main, y con 'tcf' la precede la línea de pausa, y solo ella.
const LINEA_PAUSA = "{AVISO_MODO === 'tcf' && <script is:inline>(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script>}";
const LINEA_C1B = "{AVISO_MODO === 'tcf' && etiquetaCmp && <Fragment set:html={etiquetaCmp} />}";

test('la etiqueta de AdSense del layout es idéntica, byte a byte, a la de main, precedida por la línea de pausa y la de C1-B', () => {
  const layout = readSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  const lineas = layout.split('\n').map((l) => l.trim());
  const i = lineas.findIndex((l) => l.includes('pagead2.googlesyndication.com'));
  assert.deepEqual([lineas[i - 2], lineas[i - 1]], [LINEA_C1B, LINEA_PAUSA]);
  assert.equal(lineas.filter((l) => l.includes('pauseAdRequests')).length, 1);
  const tag = (text: string) => text.split('\n').filter((l) => l.includes('pagead2.googlesyndication.com'));
  const current = tag(layout);
  assert.equal(current.length, 1);
  assert.equal(current[0].trim(), '<script is:inline async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>');
  // Comparación con main solo si el repositorio lo tiene a mano (en CI con clon superficial puede faltar).
  try {
    const onMain = tag(execFileSync('git', ['show', 'origin/main:src/layouts/BaseLayout.astro'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }));
    assert.deepEqual(current, onMain);
  } catch (error) {
    if (error instanceof assert.AssertionError) throw error;
  }
});

test('scriptsOf distingue en línea, externos y bloques de datos', () => {
  const html = '<script>a()</script><script type="module" src="/x.js"></script><script type="application/ld+json">{}</script><script type="module">b()</script>';
  const { inline, external } = scriptsOf(html);
  assert.equal(inline.length, 2);
  assert.deepEqual(external, ['/x.js']);
});

// ── Build (solo si existe dist/client) ──────────────────────────────────────

const dist = new URL('../dist/client/', import.meta.url).pathname;
const built = existsSync(join(dist, '_headers'));

test('build: _headers lleva Report-Only con el hash de cada script en línea y ningún on*=', { skip: !built && 'sin dist/client (ejecuta astro build)' }, () => {
  const headers = readFileSync(join(dist, '_headers'), 'utf8');
  const line = headers.split('\n').find((l) => l.trim().startsWith('Content-Security-Policy-Report-Only:'));
  assert.ok(line, 'cabecera Report-Only presente');
  assert.ok(line.length <= HEADERS_LINE_LIMIT, `línea de ${line.length} caracteres`);
  assert.doesNotMatch(headers, /^ {2}Content-Security-Policy: .*(script-src|default-src)/m);
  const missing: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) { if (entry.name !== 'pagefind' && entry.name !== 'agent-content') walk(full); continue; }
      if (!entry.name.endsWith('.html')) continue;
      const html = readFileSync(full, 'utf8');
      for (const hash of scriptsOf(html).inline) if (!line.includes(`'${hash}'`)) missing.push(`${full}: ${hash}`);
      const markup = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
      assert.doesNotMatch(markup, /<[a-z][^>]*\son[a-z]+\s*=/i, `${full}: atributo on*=`);
      assert.doesNotMatch(markup, /(?:href|src|action)\s*=\s*["']?\s*javascript:/i, `${full}: javascript:`);
    }
  };
  walk(dist);
  assert.deepEqual(missing, []);
});

// ── Endpoint ────────────────────────────────────────────────────────────────

const legacy = {
  'csp-report': {
    'document-uri': 'https://cuidatuperroviejo.com/herramientas/calculadora-edad-perro?email=a@b.c#frag',
    'violated-directive': "script-src-elem 'sha256-x' 'strict-dynamic' https:",
    'effective-directive': 'script-src-elem',
    'blocked-uri': 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1&token=secret',
    'source-file': 'https://cuidatuperroviejo.com/x.js?v=1',
    'line-number': 12,
    'script-sample': 'texto que no se debe registrar',
    disposition: 'report',
  },
};
const modern = [{
  type: 'csp-violation', age: 5, url: 'https://cuidatuperroviejo.com/',
  body: {
    documentURL: 'https://cuidatuperroviejo.com/?utm=1', effectiveDirective: 'script-src-elem',
    blockedURL: 'inline', sourceFile: '', lineNumber: 3, disposition: 'report', sample: 'secreto', referrer: 'https://otro/',
  },
}];

function post(body: BodyInit | null, headers: Record<string, string> = { 'Content-Type': 'application/csp-report' }) {
  return POST({
    request: new Request('https://cuidatuperroviejo.com/api/csp-report', { method: 'POST', headers: { 'CF-Connecting-IP': '203.0.113.9', ...headers }, body }),
  } as APIContext) as Promise<Response>;
}

async function captureLogs<T>(fn: () => Promise<T>): Promise<{ result: T; logs: string[] }> {
  const original = console.log;
  const logs: string[] = [];
  console.log = (...args: unknown[]) => { logs.push(args.map(String).join(' ')); };
  try { return { result: await fn(), logs }; } finally { console.log = original; }
}

test('endpoint: informe legado → 204 sin cuerpo, no-store, y un registro de una línea sin query, fragmento ni muestra', async () => {
  const { result, logs } = await captureLogs(() => post(JSON.stringify(legacy)));
  assert.equal(result.status, 204);
  assert.equal(await result.text(), '');
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  assert.equal(result.headers.get('Set-Cookie'), null);
  assert.equal(logs.length, 1);
  assert.ok(!logs[0].includes('\n'));
  assert.deepEqual(JSON.parse(logs[0]), {
    event: 'csp_violation',
    directive: 'script-src-elem',
    blockedURI: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js',
    documentURI: 'https://cuidatuperroviejo.com/herramientas/calculadora-edad-perro',
    sourceFile: 'https://cuidatuperroviejo.com/x.js',
    line: 12,
    disposition: 'report',
  });
  for (const leak of ['secret', 'email', 'frag', 'texto que', '203.0.113.9', '?']) assert.ok(!logs[0].includes(leak), `el registro filtra «${leak}»`);
});

test('endpoint: formato de la Reporting API (application/reports+json)', async () => {
  const { result, logs } = await captureLogs(() => post(JSON.stringify(modern), { 'Content-Type': 'application/reports+json' }));
  assert.equal(result.status, 204);
  assert.equal(logs.length, 1);
  const entry = JSON.parse(logs[0]);
  assert.equal(entry.blockedURI, 'inline');
  assert.equal(entry.documentURI, 'https://cuidatuperroviejo.com/');
  assert.deepEqual(Object.keys(entry).sort(), ['blockedURI', 'directive', 'disposition', 'documentURI', 'event', 'line', 'sourceFile']);
  assert.ok(!logs[0].includes('secreto') && !logs[0].includes('otro'));
});

test('endpoint: application/json también se acepta y application/csp-report admite charset', async () => {
  assert.equal((await captureLogs(() => post(JSON.stringify(legacy), { 'Content-Type': 'application/json' }))).result.status, 204);
  assert.equal((await captureLogs(() => post(JSON.stringify(legacy), { 'Content-Type': 'application/csp-report; charset=utf-8' }))).result.status, 204);
});

test('endpoint: tipo no admitido → 415; JSON roto → 400; cuerpo grande → 413; todos sin cuerpo y sin registro', async () => {
  for (const [body, headers, status] of [
    ['{}', { 'Content-Type': 'text/plain' }, 415],
    ['{}', {}, 415],
    ['no es json', { 'Content-Type': 'application/csp-report' }, 400],
    ['x'.repeat(8 * 1024 + 1), { 'Content-Type': 'application/json' }, 413],
  ] as const) {
    const { result, logs } = await captureLogs(() => post(body, { ...headers }));
    assert.equal(result.status, status);
    assert.equal(await result.text(), '');
    assert.equal(result.headers.get('Cache-Control'), 'no-store');
    assert.deepEqual(logs, []);
  }
});

test('endpoint: el límite de tamaño vale también con Content-Length falso o cuerpo en trozos', async () => {
  const huge = new ReadableStream({ start(c) { for (let i = 0; i < 20; i++) c.enqueue(new TextEncoder().encode('x'.repeat(1024))); c.close(); } });
  const request = new Request('https://cuidatuperroviejo.com/api/csp-report', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: huge, duplex: 'half',
  } as RequestInit);
  assert.equal(((await captureLogs(() => POST({ request } as APIContext) as Promise<Response>)).result).status, 413);
  const declared = await post('{}', { 'Content-Type': 'application/json', 'Content-Length': '999999' });
  assert.equal(declared.status, 413);
});

test('endpoint: solo POST; el resto de métodos → 405 con Allow', async () => {
  const response = await ALL({ request: new Request('https://cuidatuperroviejo.com/api/csp-report') } as APIContext) as Response;
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('Allow'), 'POST');
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

test('endpoint: informes sin directiva válida o de otro tipo no se registran, y el lote se acota a 5', async () => {
  const junk = [{ type: 'deprecation', body: {} }, { 'csp-report': { 'blocked-uri': 'x' } }, 7, null, 'texto'];
  const first = await captureLogs(() => post(JSON.stringify(junk)));
  assert.equal(first.result.status, 204);
  assert.deepEqual(first.logs, []);
  const many = Array.from({ length: 20 }, () => modern[0]);
  const second = await captureLogs(() => post(JSON.stringify(many), { 'Content-Type': 'application/reports+json' }));
  assert.equal(second.logs.length, 5);

  // El ruido conocido se descarta ANTES del tope: una violación real tras 5 de ruido se registra.
  const noise = (i: number) => ({ type: 'csp-violation', body: { documentURL: 'https://cuidatuperroviejo.com/', effectiveDirective: 'script-src-elem', blockedURL: `https://cuidatuperroviejo.com/_astro/a${i}.js`, disposition: 'report' } });
  const real = { type: 'csp-violation', body: { documentURL: 'https://cuidatuperroviejo.com/', effectiveDirective: 'script-src-elem', blockedURL: 'inline', disposition: 'report' } };
  const third = await captureLogs(() => post(JSON.stringify([...[0, 1, 2, 3, 4, 5, 6].map(noise), real]), { 'Content-Type': 'application/reports+json' }));
  assert.equal(third.logs.length, 1);
  assert.equal(JSON.parse(third.logs[0]).blockedURI, 'inline');
});

test('endpoint: los scripts propios de /_astro/ (ruido conocido de strict-dynamic) no se registran, pero sí lo desconocido', async () => {
  const report = (blocked: string) => JSON.stringify({ 'csp-report': { 'document-uri': 'https://cuidatuperroviejo.com/', 'effective-directive': 'script-src-elem', 'blocked-uri': blocked } });
  assert.deepEqual((await captureLogs(() => post(report('https://cuidatuperroviejo.com/_astro/SiteSearch.astro_astro_type_script_index_0_lang.-bIea98D.js')))).logs, []);
  assert.deepEqual((await captureLogs(() => post(report('https://cuidatuperroviejo.com/pagefind/pagefind.js')))).logs, []);
  assert.equal((await captureLogs(() => post(report('inline')))).logs.length, 1);
  assert.equal((await captureLogs(() => post(report('https://evil.example/_astro/x.js')))).logs.length, 1);
});

test('endpoint: usa CSP_REPORT_LIMIT con clave que no es la IP, y devuelve 429 al agotarse', async () => {
  const keys: string[] = [];
  env.CSP_REPORT_LIMIT = { limit: async ({ key }: { key: string }) => { keys.push(key); return { success: keys.length < 2 }; } } as unknown as RateLimit;
  try {
    const ok = await captureLogs(() => post(JSON.stringify(legacy)));
    const limited = await captureLogs(() => post(JSON.stringify(legacy)));
    assert.equal(ok.result.status, 204);
    assert.equal(limited.result.status, 429);
    assert.equal(limited.result.headers.get('Retry-After'), '60');
    assert.deepEqual(limited.logs, []);
    assert.ok(keys.every((k) => /^[0-9a-f]{64}$/.test(k) && !k.includes('203.0.113.9')));
  } finally {
    delete env.CSP_REPORT_LIMIT;
  }
});

test('endpoint: no usa D1, KV ni cookies y wrangler declara el límite y observability', () => {
  const route = read('src/pages/api/csp-report.ts') + read('src/lib/csp-report.ts');
  assert.doesNotMatch(route, /CONTACT_DB|CONTACT_KV|SESSION|Set-Cookie|\.prepare\(|\.put\(/);
  const wrangler = read('wrangler.jsonc');
  assert.match(wrangler, /"observability":\s*\{\s*"enabled":\s*true/);
  assert.match(wrangler, /"name":\s*"CSP_REPORT_LIMIT"/);
});

// ── H9 del modo 'tcf' sobre dist/ (SDD 1.2.3 §9.6) ──────────────────────────
// El CI la ejecuta después de compilar con CTPV_REQUIERE_DIST=1 (.github/workflows/ci.yml): entonces
// falla, en vez de omitirse, si no hay dist/.
const requiereDist = process.env.CTPV_REQUIERE_DIST === '1';
const sinDist = !built && !requiereDist && 'sin dist/client (ejecuta astro build)';
const paginasDist = (dir: string): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? (e.name === 'pagefind' || e.name === 'agent-content' ? [] : paginasDist(join(dir, e.name))) : e.name.endsWith('.html') ? [join(dir, e.name)] : []));

/** Etiqueta de recuperación de bloqueo de anuncios FICTICIA, con la forma que Google documenta: un script externo y otro en línea. */
const ETIQUETA_FICTICIA = '<script async src="https://fundingchoicesmessages.google.com/i/pub-0000000000000000?ers=1"></script><script>(function(){function signalGooglefcPresent(){/* ficticio */}signalGooglefcPresent();})();</script>';
const htmlSintetico = (cabeza: string) => `<!DOCTYPE html><html><head><title>x</title>${cabeza}</head><body><p>x</p></body></html>`;

test('H9 (función): los dos valores de CMP_ETIQUETA_PROPIA, con HTML sintético', () => {
  const tcf = { modo: 'tcf' as const };
  assert.deepEqual(problemasH9(htmlSintetico(PAUSA_DIST + CARGADOR_DIST), { ...tcf, etiqueta: null }), []);
  assert.deepEqual(problemasH9(htmlSintetico(ETIQUETA_FICTICIA + PAUSA_DIST + CARGADOR_DIST), { ...tcf, etiqueta: ETIQUETA_FICTICIA }), []);
  // Fallos que debe detectar.
  assert.ok(problemasH9(htmlSintetico(CARGADOR_DIST), { ...tcf, etiqueta: null }).length > 0, 'sin pausa');
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + '<meta x>' + CARGADOR_DIST), { ...tcf, etiqueta: null }).length > 0, 'pausa no contigua');
  assert.ok(problemasH9(htmlSintetico(CARGADOR_DIST + PAUSA_DIST), { ...tcf, etiqueta: null }).length > 0, 'pausa después');
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + PAUSA_DIST + CARGADOR_DIST), { ...tcf, etiqueta: null }).length > 0, 'dos pausas');
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + CARGADOR_DIST.replace('anonymous', 'use-credentials')), { ...tcf, etiqueta: null }).length > 0, 'cargador cambiado');
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + CARGADOR_DIST), { ...tcf, etiqueta: ETIQUETA_FICTICIA }).length > 0, 'C1-B sin etiqueta');
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + ETIQUETA_FICTICIA + CARGADOR_DIST), { ...tcf, etiqueta: ETIQUETA_FICTICIA }).length > 0, 'C1-B en mal sitio');
  assert.ok(problemasH9(htmlSintetico(ETIQUETA_FICTICIA + PAUSA_DIST + CARGADOR_DIST), { ...tcf, etiqueta: null }).length > 0, 'etiqueta sin la constante');
  // Fuera del modo 'tcf', la línea de pausa no está.
  assert.deepEqual(problemasH9(htmlSintetico(CARGADOR_DIST), { modo: null, etiqueta: null }), []);
  assert.ok(problemasH9(htmlSintetico(PAUSA_DIST + CARGADOR_DIST), { modo: null, etiqueta: null }).length > 0);
});

test('C1-B: el marcador hace fallar el build con CMP_ETIQUETA_PROPIA = true y sin etiqueta', () => {
  assert.equal(CMP_ETIQUETA_PROPIA, false);
  assert.equal(CMP_ETIQUETA_PROPIA_HTML, null);
  assert.equal(etiquetaCmpPropia(), null);
  assert.equal(etiquetaCmpPropia(false, null), null);
  assert.throws(() => etiquetaCmpPropia(true, null), /CMP_ETIQUETA_PROPIA/);
  assert.throws(() => etiquetaCmpPropia(true, '  '), /CMP_ETIQUETA_PROPIA/);
  assert.equal(etiquetaCmpPropia(true, ETIQUETA_FICTICIA), ETIQUETA_FICTICIA);
  // El layout la llama en su frontmatter: el build falla ahí.
  assert.match(readSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8'), /const etiquetaCmp = etiquetaCmpPropia\(\);/);
});

test('Report-Only (los dos valores de CMP_ETIQUETA_PROPIA): la política lleva el hash de la línea de pausa y, con C1-B, el del script en línea de la etiqueta', () => {
  const sinC1B = scriptsOf(htmlSintetico(PAUSA_DIST + CARGADOR_DIST)).inline;
  assert.deepEqual(sinC1B, [PAUSA_HASH]);
  assert.match(directive(buildReportOnlyPolicy(sinC1B), 'script-src'), new RegExp(`'${PAUSA_HASH.replace(/[+/]/g, '\\$&')}'`));
  const conC1B = scriptsOf(htmlSintetico(ETIQUETA_FICTICIA + PAUSA_DIST + CARGADOR_DIST));
  assert.equal(conC1B.inline.length, 2);
  assert.ok(conC1B.external.some((src) => src.startsWith('https://fundingchoicesmessages.google.com/')));
  const politica = buildReportOnlyPolicy(conC1B.inline);
  for (const h of conC1B.inline) assert.ok(politica.includes(`'${h}'`), h);
});

test('H9 sobre dist/: cada HTML lleva una sola etiqueta del cargador, idéntica a la de main, precedida exactamente por la línea de pausa', { skip: sinDist }, () => {
  assert.ok(built, 'CTPV_REQUIERE_DIST=1 y no hay dist/client: compila antes de este paso');
  assert.equal(AVISO_MODO, 'tcf');
  const htmls = paginasDist(dist);
  assert.ok(htmls.length > 40, `${htmls.length} páginas`);
  const etiqueta = etiquetaCmpPropia();
  const fallos = htmls.flatMap((archivo) => problemasH9(readFileSync(archivo, 'utf8'), { modo: AVISO_MODO, etiqueta }).map((p) => `${archivo}: ${p}`));
  assert.deepEqual(fallos, []);
});

test('H9 sobre dist/: la cabecera Report-Only está (no se omitió por superar 2000 caracteres) y lleva el hash de la línea de pausa', { skip: sinDist }, async () => {
  assert.ok(built, 'CTPV_REQUIERE_DIST=1 y no hay dist/client: compila antes de este paso');
  const linea = readFileSync(join(dist, '_headers'), 'utf8').split('\n').find((l) => l.trim().startsWith('Content-Security-Policy-Report-Only:'));
  assert.ok(linea, 'cabecera Report-Only presente');
  assert.ok(linea.includes(`'${PAUSA_HASH}'`), 'hash de la línea de pausa');
  // Con C1-B (un script en línea más), la cabecera seguiría cabiendo en una línea de _headers.
  const { hashes } = await collectScriptHashes(dist);
  const conC1B = reportOnlyHeadersBlock([...hashes, ...scriptsOf(ETIQUETA_FICTICIA).inline]);
  assert.equal(conC1B.tooLong, false, `${conC1B.length} caracteres`);
});

test('fase 2b sobre dist/: el puente sale como archivo, nunca en línea, en cada página, y pesa 3 KB o menos con lo que importa', { skip: sinDist }, () => {
  assert.ok(built, 'CTPV_REQUIERE_DIST=1 y no hay dist/client: compila antes de este paso');
  const astro = join(dist, '_astro');
  const conImports = (nombre: string, vistos = new Set<string>()): string => {
    if (vistos.has(nombre)) return '';
    vistos.add(nombre);
    const codigo = readFileSync(join(astro, nombre), 'utf8');
    return codigo + [...codigo.matchAll(/from"\.\/([^"]+\.js)"/g)].map((m) => conImports(m[1], vistos)).join('');
  };
  let puente: string | undefined;
  for (const archivo of paginasDist(dist)) {
    const html = readFileSync(archivo, 'utf8');
    for (const m of html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
      assert.doesNotMatch(m[1], /__tcfapi|CONSENT_API_READY|showRevocationMessage|ctpv:mostrar-aviso/, `${archivo}: el puente quedó en línea`);
    }
    const propios = [...html.matchAll(/<script\b[^>]*\bsrc="\/_astro\/([^"]+)"/g)].map((m) => m[1]);
    const delPuente = propios.filter((n) => readFileSync(join(astro, n), 'utf8').includes('__tcfapi'));
    assert.equal(delPuente.length, 1, `${archivo}: un script del puente`);
    puente ??= delPuente[0];
    assert.equal(delPuente[0], puente);
  }
  const codigo = conImports(puente!);
  assert.ok(Buffer.byteLength(codigo) <= 3072, `${Buffer.byteLength(codigo)} bytes`);
  assert.doesNotMatch(codigo, /document\.cookie\s*=[^=]|localStorage|sessionStorage|indexedDB|CONSENT_DATA_READY/);
});

test('fase 2b sobre dist/: el aviso de dos categorías está en cada página, oculto, con data-modo="tcf" y z-index máximo; «Preferencias» en el pie', { skip: sinDist }, () => {
  assert.ok(built, 'CTPV_REQUIERE_DIST=1 y no hay dist/client: compila antes de este paso');
  for (const archivo of paginasDist(dist)) {
    const html = readFileSync(archivo, 'utf8');
    const seccion = html.match(/<section[^>]*id="aviso-cookies"[^>]*>/)?.[0];
    assert.ok(seccion, `${archivo}: aviso`);
    assert.match(seccion, /\shidden[\s>]/);
    assert.match(seccion, /data-modo="tcf"/);
    assert.match(seccion, /z-\[2147483647\]/);
    assert.equal(html.split('data-preferencias-cookies').length - 1, 1, `${archivo}: un botón «Preferencias»`);
  }
});
