import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair, type JWTPayload, type JWTVerifyGetKey } from 'jose';

export const TEAM = 'https://equipo-prueba.cloudflareaccess.com';
export const AUD = 'aud-de-prueba-0123456789';

export const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };

export interface Fixture { privateKey: CryptoKey; keys: JWTVerifyGetKey }

/** Par RSA generado en cada ejecución; ninguna clave real en el repositorio. */
export async function makeFixture(): Promise<Fixture> {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const jwk = { ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  return { privateKey, keys: createLocalJWKSet({ keys: [jwk] }) };
}

interface SignOptions { key: CryptoKey; claims?: JWTPayload; iss?: string; aud?: string; exp?: string | number | null; nbf?: string | number | null; sub?: string | null }

/** JWT con los claims de Access; cada prueba cambia solo lo que quiere romper. */
export function sign({ key, claims = {}, iss = TEAM, aud = AUD, exp = '10m', nbf = '-1m', sub = 'usuario-de-prueba' }: SignOptions): Promise<string> {
  const jwt = new SignJWT(claims).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(iss).setAudience(aud).setIssuedAt();
  if (sub !== null) jwt.setSubject(sub);
  if (exp !== null) jwt.setExpirationTime(exp);
  if (nbf !== null) jwt.setNotBefore(nbf);
  return jwt.sign(key);
}

export const asRequest = (token?: string, init: RequestInit & { url?: string } = {}) => {
  const { url = 'https://example.com/admin', headers, ...rest } = init;
  return new Request(url, { ...rest, headers: { ...(token ? { 'Cf-Access-Jwt-Assertion': token } : {}), ...(headers as Record<string, string>) } });
};

const b64url = (value: unknown) => Buffer.from(typeof value === 'string' ? value : JSON.stringify(value)).toString('base64url');

/** Token sin firma, `alg: none`. */
export const unsignedToken = (payload: JWTPayload) => `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url(payload)}.`;
