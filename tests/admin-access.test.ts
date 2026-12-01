import assert from 'node:assert/strict';
import { test, before } from 'node:test';
import { createHmac } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { exportSPKI, generateKeyPair } from 'jose';
import { guardAdmin } from '../src/lib/admin/access';
import { AUD, TEAM, asRequest, env, makeFixture, sign, unsignedToken, type Fixture } from './helpers/access-jwt';

let fx: Fixture;
let other: Fixture;
before(async () => { fx = await makeFixture(); other = await makeFixture(); });

const guard = (request: Request, bindings: object = env, keys = fx.keys) => guardAdmin(request, bindings, { keys });
const assertDenied = (response: Response | null, status: number) => {
  assert.ok(response, 'debe rechazar');
  assert.equal(response.status, status);
  assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
};
const silence = async <T>(run: () => Promise<T>) => { const warn = console.warn; console.warn = () => {}; try { return await run(); } finally { console.warn = warn; } };

test('JWT válido de Access pasa', async () => {
  assert.equal(await guard(asRequest(await sign({ key: fx.privateKey }))), null);
});

test('rechaza JWT inválidos con 403 sin detalles', async () => {
  const cases: Record<string, () => Promise<string>> = {
    'firma de otra clave': () => sign({ key: other.privateKey }),
    'aud distinto': () => sign({ key: fx.privateKey, aud: 'otra-aplicacion' }),
    'iss distinto': () => sign({ key: fx.privateKey, iss: 'https://otro.cloudflareaccess.com' }),
    'caducado': () => sign({ key: fx.privateKey, exp: Math.floor(Date.now() / 1000) - 3600, nbf: Math.floor(Date.now() / 1000) - 7200 }),
    'nbf futuro': () => sign({ key: fx.privateKey, nbf: '1h', exp: '2h' }),
    'sin sub': () => sign({ key: fx.privateKey, sub: null }),
    'sub vacío': () => sign({ key: fx.privateKey, sub: '' }),
    'sin nbf': () => sign({ key: fx.privateKey, nbf: null }),
    'alg none': async () => unsignedToken({ iss: TEAM, aud: AUD, sub: 'x', exp: Math.floor(Date.now() / 1000) + 600, nbf: 0 }),
    'mal formado': async () => 'esto.no.es-un-jwt',
    'basura': async () => 'x',
  };
  for (const [name, make] of Object.entries(cases)) {
    const response = await silence(async () => guard(asRequest(await make())));
    assertDenied(response, 403);
    assert.equal(await response!.text(), 'Forbidden', name);
  }
});

test('confusión de algoritmo: HS256 firmado con la clave pública como secreto se rechaza', async () => {
  const { publicKey } = await generateKeyPair('RS256', { extractable: true });
  const pem = await exportSPKI(publicKey);
  const now = Math.floor(Date.now() / 1000);
  const part = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');
  const body = `${part({ alg: 'HS256', typ: 'JWT', kid: 'k1' })}.${part({ iss: TEAM, aud: AUD, sub: 'x', exp: now + 600, nbf: now - 60 })}`;
  const token = `${body}.${createHmac('sha256', pem).update(body).digest('base64url')}`;
  assertDenied(await silence(() => guard(asRequest(token))), 403);
});

test('cabecera ausente, o solo el correo autenticado sin JWT, se rechaza', async () => {
  assertDenied(await guard(asRequest()), 403);
  assertDenied(await guard(asRequest(undefined, { headers: { 'Cf-Access-Authenticated-User-Email': 'dueno@example.com' } })), 403);
  assertDenied(await guard(asRequest(undefined, { headers: { Authorization: 'Basic ' + btoa('admin:fixture') } })), 403);
});

test('configuración ausente o inválida falla cerrado con 503', async () => {
  const token = await sign({ key: fx.privateKey });
  for (const bindings of [
    {}, { ACCESS_TEAM_DOMAIN: TEAM }, { ACCESS_AUD: AUD },
    { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: '  ' },
    { ACCESS_TEAM_DOMAIN: 'http://equipo.cloudflareaccess.com', ACCESS_AUD: AUD },
    { ACCESS_TEAM_DOMAIN: 'equipo.cloudflareaccess.com', ACCESS_AUD: AUD },
    { ACCESS_TEAM_DOMAIN: 'https://', ACCESS_AUD: AUD },
    { ACCESS_TEAM_DOMAIN: TEAM + '/ruta', ACCESS_AUD: AUD },
  ]) assertDenied(await guard(asRequest(token), bindings), 503);
});

test('el límite se evalúa antes que la configuración y que el JWT', async () => {
  const calls: string[] = [];
  const limiter = (success: boolean, fail = false) => ({ async limit() { calls.push('limit'); if (fail) throw Error('down'); return { success }; } }) as unknown as RateLimit;
  assertDenied(await guard(asRequest(), { ...env, ADMIN_LIMIT: limiter(false) }), 429);
  assertDenied(await guard(asRequest(), { ADMIN_LIMIT: limiter(false) }), 429); // 429 y no 503: el límite va primero
  assertDenied(await guard(asRequest(), { ...env, ADMIN_LIMIT: limiter(true, true) }), 503);
  assert.equal((await guard(asRequest(), { ...env, ADMIN_LIMIT: limiter(false) }))!.headers.get('Retry-After'), '60');
  assert.equal(await guard(asRequest(await sign({ key: fx.privateKey })), { ...env, ADMIN_LIMIT: limiter(true) }), null);
  assert.equal(calls.length, 5);
});

test('mutaciones: origen o Sec-Fetch-Site ajenos se rechazan aunque el JWT sea válido', async () => {
  const token = await sign({ key: fx.privateKey });
  const url = 'https://example.com/api/admin/contact-messages/1';
  const post = (headers: Record<string, string> = {}) => asRequest(token, { url, method: 'POST', headers });
  assert.equal(await guard(post()), null);
  assert.equal(await guard(post({ Origin: 'https://example.com', 'Sec-Fetch-Site': 'same-origin' })), null);
  assertDenied(await guard(post({ Origin: 'https://evil.example' })), 403);
  assertDenied(await guard(post({ 'Sec-Fetch-Site': 'cross-site' })), 403);
  assertDenied(await guard(post({ 'Sec-Fetch-Site': 'same-site' })), 403);
  assert.equal(await guard(asRequest(token, { headers: { Origin: 'https://evil.example' } })), null); // GET no se bloquea por origen
});

test('un JWT bien formado pero firmado con una clave ajena a Access se rechaza', async () => {
  const forged = await sign({ key: other.privateKey });
  assertDenied(await silence(() => guard(asRequest(forged))), 403);
});

// Ninguna página ni endpoint de admin conserva autenticación propia distinta de la guarda.
const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

test('todas las páginas y endpoints de admin pasan por guardAdmin y no queda Basic Auth', () => {
  const files = [...walk('src/pages/admin'), ...walk('src/pages/api/admin')];
  assert.ok(files.length >= 6);
  for (const file of files) {
    const code = readFileSync(file, 'utf8');
    if (file.endsWith('recover-days.ts')) { assert.match(code, /handleRecovery/); continue; }
    assert.match(code, /await guardAdmin\(/, file);
    if (code.includes('CONTACT_DB')) assert.ok(code.indexOf('guardAdmin(') < code.indexOf('CONTACT_DB'), `${file}: la guarda va antes de D1`);
    assert.doesNotMatch(code, /ADMIN_LIMIT|authorization|CONTACT_ADMIN|Basic/i, `${file}: autenticación propia`);
  }
  assert.match(readFileSync('src/lib/admin/audience-recovery.ts', 'utf8'), /guardAdmin\(/);
  for (const file of walk('src').filter((f) => /\.(ts|astro)$/.test(f))) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /hasValidBasicAuth|unauthorizedResponse|CONTACT_ADMIN_(USER|PASSWORD)|requireAdmin/, file);
  }
});

test('configuración: workers_dev y preview_urls desactivados; Access en vars', () => {
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  assert.match(config.vars.ACCESS_TEAM_DOMAIN, /^https:\/\//);
  assert.ok(config.vars.ACCESS_AUD.length > 0);
});
