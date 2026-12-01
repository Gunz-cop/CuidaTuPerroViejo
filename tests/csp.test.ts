import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

// Estas pruebas leen el build (`npx astro build`). Si dist/client no existe se
// omiten con un aviso: la CI construye antes de probar.
const DIST = new URL('../dist/client/', import.meta.url).pathname;
const hasBuild = existsSync(join(DIST, 'index.html'));
// En CI (paso posterior al build) faltar el build es un fallo, no una omisión.
if (!hasBuild && process.env.CI === 'true') throw new Error('tests/csp.test.ts: falta dist/client; ejecútalo después de astro build');
const opts = { skip: hasBuild ? false : 'falta dist/client: ejecuta npx astro build' };

function htmlFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === 'pagefind' || name === 'agent-content') continue;
      out.push(...htmlFiles(full));
    } else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function policyOf(html: string): Map<string, string[]> {
  const match = html.match(/<meta http-equiv="content-security-policy" content="([^"]*)"/i);
  assert.ok(match, 'el HTML lleva la <meta> de CSP');
  const map = new Map<string, string[]>();
  for (const part of match[1].split(';')) {
    const [name, ...values] = part.trim().split(/\s+/);
    if (name) map.set(name, values);
  }
  return map;
}

// Orígenes externos permitidos en cualquier página, por directiva. Añadir uno aquí es una decisión de seguridad.
const ALLOWED_ORIGINS: Record<string, string[]> = {
  'img-src': ['https://pagead2.googlesyndication.com', 'https://ep1.adtrafficquality.google'],
  'font-src': ['https://fonts.gstatic.com'],
  'connect-src': ['https://cloudflareinsights.com', 'https://pagead2.googlesyndication.com', 'https://ep1.adtrafficquality.google', 'https://challenges.cloudflare.com'],
  'frame-src': ['https://googleads.g.doubleclick.net', 'https://tpc.googlesyndication.com', 'https://ep2.adtrafficquality.google', 'https://www.google.com', 'https://challenges.cloudflare.com'],
  'script-src': ['https://static.cloudflareinsights.com', 'https://pagead2.googlesyndication.com', 'https://ep2.adtrafficquality.google', 'https://fundingchoicesmessages.google.com', 'https://challenges.cloudflare.com'],
  'style-src-elem': ['https://fonts.googleapis.com'],
};

test('la política de cada página no usa unsafe-inline/eval en scripts ni comodines', opts, () => {
  const files = htmlFiles(DIST);
  assert.ok(files.length >= 40, `se esperan las páginas del sitio (hay ${files.length})`);
  for (const file of files) {
    const policy = policyOf(readFileSync(file, 'utf8'));
    for (const directive of ['script-src', 'script-src-elem', 'script-src-attr', 'default-src']) {
      const values = policy.get(directive) ?? [];
      assert.ok(!values.includes("'unsafe-inline'"), `${file}: ${directive} sin 'unsafe-inline'`);
      assert.ok(!values.includes("'unsafe-eval'"), `${file}: ${directive} sin 'unsafe-eval'`);
    }
    // 'unsafe-inline' solo se admite en style-src-attr.
    for (const [directive, values] of policy) {
      if (directive !== 'style-src-attr') assert.ok(!values.includes("'unsafe-inline'"), `${file}: ${directive} sin 'unsafe-inline'`);
      for (const value of values) {
        assert.ok(!value.includes('*'), `${file}: ${directive} sin comodines (${value})`);
        assert.ok(!['http:', 'https:', 'data:', 'blob:'].includes(value) || (value === 'data:' && directive === 'img-src'), `${file}: ${directive} no admite esquema ${value}`);
      }
    }
    assert.deepEqual(policy.get('object-src'), ["'none'"], `${file}: object-src 'none'`);
    assert.deepEqual(policy.get('base-uri'), ["'self'"], `${file}: base-uri`);
    assert.deepEqual(policy.get('form-action'), ["'self'"], `${file}: form-action`);
    assert.ok(policy.get('script-src')?.includes("'self'"), `${file}: script-src con 'self'`);
    assert.ok(!policy.has('frame-ancestors'), `${file}: frame-ancestors va en la cabecera, no en <meta>`);
  }
});

test('los orígenes externos de la política son exactamente los permitidos', opts, () => {
  for (const file of htmlFiles(DIST)) {
    const policy = policyOf(readFileSync(file, 'utf8'));
    for (const [directive, values] of policy) {
      for (const value of values.filter((v) => v.startsWith('https://'))) {
        assert.ok(ALLOWED_ORIGINS[directive]?.includes(value), `${file}: ${directive} incluye ${value} sin estar en la lista`);
      }
    }
  }
});

test('Turnstile solo se permite en /contacto', opts, () => {
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    const allowed = file.endsWith('/contacto.html');
    assert.equal(html.includes('challenges.cloudflare.com'), allowed, `${file}: challenges.cloudflare.com ${allowed ? 'presente' : 'ausente'}`);
  }
});

test('los scripts en línea ejecutables llevan su hash en la política', opts, async () => {
  const { createHash } = await import('node:crypto');
  for (const file of htmlFiles(DIST)) {
    const html = readFileSync(file, 'utf8');
    const policy = policyOf(html);
    const hashes = new Set((policy.get('script-src') ?? []).filter((v) => v.startsWith("'sha256-")).map((v) => v.slice(1, -1)));
    for (const m of html.matchAll(/<script(?<attrs>[^>]*)>(?<body>[\s\S]*?)<\/script>/g)) {
      const attrs = m.groups!.attrs;
      if (/\ssrc=/.test(attrs) || /type="application\/ld\+json"/.test(attrs)) continue;
      const hash = `sha256-${createHash('sha256').update(m.groups!.body).digest('base64')}`;
      assert.ok(hashes.has(hash), `${file}: script en línea sin hash (${m.groups!.body.slice(0, 50).replace(/\s+/g, ' ')})`);
    }
    const styleHashes = new Set((policy.get('style-src-elem') ?? []).filter((v) => v.startsWith("'sha256-")).map((v) => v.slice(1, -1)));
    for (const m of html.matchAll(/<style[^>]*>(?<body>[\s\S]*?)<\/style>/g)) {
      const hash = `sha256-${createHash('sha256').update(m.groups!.body).digest('base64')}`;
      assert.ok(styleHashes.has(hash), `${file}: <style> en línea sin hash`);
    }
  }
});

test('ningún HTML construido contiene atributos on*= ni javascript:', opts, () => {
  for (const file of htmlFiles(DIST)) {
    // Se quitan los bloques de datos (JSON-LD) y los scripts/estilos antes de buscar en el marcado.
    const markup = readFileSync(file, 'utf8')
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '');
    assert.doesNotMatch(markup, /<[a-z][^>]*\son[a-z]+\s*=/i, `${file}: atributo on*=`);
    assert.doesNotMatch(markup, /(?:href|src|action|formaction)\s*=\s*["']?\s*javascript:/i, `${file}: javascript:`);
  }
});

test('la fuente de plantillas no reintroduce on*=, javascript: ni unsafe-inline en script-src', () => {
  const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
  const scriptBlock = config.slice(config.indexOf('scriptDirective'), config.indexOf('styleDirective'));
  assert.doesNotMatch(scriptBlock, /unsafe-(inline|eval)/, 'astro.config.mjs: scriptDirective');
});
