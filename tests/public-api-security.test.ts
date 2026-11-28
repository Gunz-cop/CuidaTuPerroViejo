import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import type { APIContext } from 'astro';

const envModule = 'data:text/javascript,export const env = { CONTACT_IP_HASH_SALT: "test-salt" }';
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === 'cloudflare:workers' ? envModule : specifier, context);
  },
});

const { env } = await import(envModule) as {
  env: { CONTACT_LIMIT?: RateLimit; FEEDBACK_LIMIT?: RateLimit; TURNSTILE_SECRET_KEY?: string };
};
const { POST: ask } = await import('../src/pages/api/ask');
const { POST: assistantEvent } = await import('../src/pages/api/assistant-event');
const { POST: contact } = await import('../src/pages/api/contact');
const { GET: readFeedback, POST: feedback } = await import('../src/pages/api/feedback');
hooks.deregister();

const site = 'https://cuidatuperroviejo.com';
const contactForm = () => new URLSearchParams({
  name: 'Test',
  email: 'test@example.com',
  subject: 'Consulta',
  message: 'Mensaje de prueba de más de veinte caracteres.',
  'cf-turnstile-response': 'test-token',
});

function context(path: string, origin: string, body?: BodyInit, ip = '192.0.2.1'): APIContext {
  return {
    request: new Request(`${site}/api/${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { Origin: origin, Referer: `${site}/`, 'CF-Connecting-IP': ip },
      body,
    }),
  } as APIContext;
}

for (const { path, post, body, status } of [
  { path: 'ask', post: ask, body: '{}', status: 400 },
  { path: 'assistant-event', post: assistantEvent, body: JSON.stringify({
    id: '11111111-1111-4111-8111-111111111111', type: 'feedback', value: 'up',
  }), status: 204 },
  { path: 'contact', post: contact, body: new URLSearchParams(), status: 200 },
  { path: 'feedback', post: feedback, body: '{}', status: 400 },
]) {
  test(`POST /api/${path} acepta el propio Origin y rechaza otro`, async () => {
    const local = await post(context(path, site, body));
    assert.equal(local.status, status);
    const foreign = await post(context(path, 'https://otro.example', body));
    assert.equal(foreign.status, 403);
  });
}

test('contact devuelve jsonOk ante un campo trampa o un rechazo de Turnstile', async (t) => {
  env.TURNSTILE_SECRET_KEY = 'test-secret';
  t.after(() => { delete env.TURNSTILE_SECRET_KEY; });
  const verify = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: false }));

  const spam = contactForm();
  spam.set('website', 'https://otro.example');
  const trapped = await contact(context('contact', site, spam, 'unknown'));
  assert.equal(verify.mock.callCount(), 0);
  const rejected = await contact(context('contact', site, contactForm(), 'unknown'));
  assert.equal(verify.mock.callCount(), 1);

  for (const response of [trapped, rejected]) {
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  }
});

test('contact limita por IP antes del formulario y deja pasar si falta el binding', async (t) => {
  const counts = new Map<string, number>();
  env.CONTACT_LIMIT = {
    async limit({ key }) {
      const count = (counts.get(key) ?? 0) + 1;
      counts.set(key, count);
      return { success: count === 1 };
    },
  };
  t.after(() => { delete env.CONTACT_LIMIT; });

  assert.equal((await contact(context('contact', 'https://otro.example', ''))).status, 403);
  assert.equal(counts.size, 0);
  assert.equal((await contact(context('contact', site, new URLSearchParams()))).status, 200);
  const blockedContext = context('contact', site, new URLSearchParams());
  const blocked = await contact(blockedContext);
  assert.equal(blockedContext.request.bodyUsed, false);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.headers.get('Retry-After'), '60');
  assert.equal((await contact(context('contact', site, new URLSearchParams(), '192.0.2.2'))).status, 200);

  delete env.CONTACT_LIMIT;
  assert.equal((await contact(context('contact', site, new URLSearchParams()))).status, 200);
});

test('feedback comparte el cupo entre GET y POST y acepta peticiones sin el binding', async (t) => {
  const keys: string[] = [];
  env.FEEDBACK_LIMIT = {
    async limit({ key }) {
      keys.push(key);
      return { success: keys.length === 1 };
    },
  };
  t.after(() => { delete env.FEEDBACK_LIMIT; });

  assert.equal((await feedback(context('feedback', 'https://otro.example', '{}'))).status, 403);
  assert.equal(keys.length, 0);
  assert.equal((await readFeedback(context('feedback?slug=prueba', site))).status, 503);
  const blockedWrite = await feedback(context('feedback', site, '{}'));
  const blockedRead = await readFeedback(context('feedback?slug=prueba', site));
  for (const response of [blockedWrite, blockedRead]) {
    assert.equal(response.status, 429);
    assert.equal(response.headers.get('Retry-After'), '60');
  }
  assert.equal(keys.length, 3);
  assert.ok(keys.every((key) => key === keys[0]));

  delete env.FEEDBACK_LIMIT;
  assert.equal((await feedback(context('feedback', site, '{}'))).status, 400);
  assert.equal((await readFeedback(context('feedback?slug=prueba', site))).status, 503);
});
