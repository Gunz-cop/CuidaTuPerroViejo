import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { APIContext } from 'astro';

// Astro resuelve este módulo virtual al paquete de middleware durante el build.
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === 'astro:middleware' ? 'astro/middleware' : specifier, context);
  },
});
const { onRequest } = await import('../src/middleware');
hooks.deregister();

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
};

test('el middleware y la regla global de assets incluyen las cabeceras de seguridad', async () => {
  const request = new Request('https://cuidatuperroviejo.com/api/contact', { method: 'POST' });
  const response = await onRequest({ request } as APIContext, async () => new Response(null, { status: 403 }));
  assert.ok(response instanceof Response, 'el middleware devuelve una respuesta');
  const rules = await readFile(new URL('../public/_headers', import.meta.url), 'utf8');
  const globalRule = rules.split(/\r?\n\r?\n/).find((rule) => rule.startsWith('/*\n') || rule.startsWith('/*\r\n'));
  assert.ok(globalRule, 'public/_headers: regla global /*');
  const globalHeaders = globalRule.split(/\r?\n/).slice(1).map((line) => line.trim());

  for (const [name, value] of Object.entries(securityHeaders)) {
    assert.equal(response.headers.get(name), value, `middleware: ${name}`);
    assert.ok(globalHeaders.includes(`${name}: ${value}`), `public/_headers: ${name}`);
  }
});
