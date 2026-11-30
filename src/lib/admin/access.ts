import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { hashIp } from '../contact/security';

export type AdminBindings = Partial<Pick<Cloudflare.Env, 'ADMIN_LIMIT' | 'CONTACT_IP_HASH_SALT' | 'ACCESS_TEAM_DOMAIN' | 'ACCESS_AUD'>>;

export const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
};

/** Resolución de claves inyectable solo para pruebas (p. ej. `createLocalJWKSet`). */
export interface GuardOptions { keys?: JWTVerifyGetKey }

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const remoteKeys = new Map<string, JWTVerifyGetKey>();

const deny = (status: number, body: string, extra: Record<string, string> = {}) =>
  new Response(body, { status, headers: { ...privateHeaders, ...extra } });

/** Devuelve el emisor (`https://equipo.cloudflareaccess.com`) o null si la configuración no es válida. */
function issuerOf(teamDomain: string | undefined): string | null {
  if (!teamDomain || !teamDomain.startsWith('https://')) return null;
  try {
    const url = new URL(teamDomain);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password || url.search || url.hash) return null;
    if (url.pathname !== '/' && url.pathname !== '') return null;
    return url.origin;
  } catch {
    return null;
  }
}

function remoteKeysFor(issuer: string): JWTVerifyGetKey {
  let keys = remoteKeys.get(issuer);
  if (!keys) {
    keys = createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`), {
      timeoutDuration: 3000,
      cooldownDuration: 30_000,
      cacheMaxAge: 600_000,
    });
    remoteKeys.set(issuer, keys);
  }
  return keys;
}

/** En mutaciones, un origen o un contexto de navegación ajenos se rechazan; sin cabeceras, decide el JWT. */
function crossSiteMutation(request: Request): boolean {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return false;
  const site = request.headers.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin') return true;
  const origin = request.headers.get('Origin');
  return !!origin && origin !== new URL(request.url).origin;
}

/**
 * Única guarda del panel (`/admin/*`, `/api/admin/*`). Orden: límite de peticiones,
 * configuración (falla cerrado), origen en mutaciones y verificación del JWT que
 * Cloudflare Access añade en `Cf-Access-Jwt-Assertion`. La cabecera
 * `Cf-Access-Authenticated-User-Email` no se usa: sin JWT firmado no hay acceso.
 * Devuelve la respuesta de rechazo, o null si la petición puede continuar.
 */
export async function guardAdmin(request: Request, env: AdminBindings, options: GuardOptions = {}): Promise<Response | null> {
  if (env.ADMIN_LIMIT) {
    try {
      const key = await hashIp(request.headers.get('cf-connecting-ip') || 'unknown', env.CONTACT_IP_HASH_SALT || 'admin-rate-limit');
      const outcome = await env.ADMIN_LIMIT.limit({ key });
      if (!outcome.success) return deny(429, 'Demasiadas solicitudes. Inténtalo de nuevo en un minuto.', { 'Retry-After': '60' });
    } catch {
      return deny(503, 'Acceso temporalmente no disponible.');
    }
  }

  const issuer = issuerOf(env.ACCESS_TEAM_DOMAIN);
  const audience = env.ACCESS_AUD?.trim();
  if (!issuer || !audience) return deny(503, 'Acceso temporalmente no disponible.');

  if (crossSiteMutation(request)) return deny(403, 'Forbidden');

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return deny(403, 'Forbidden');
  try {
    const { payload } = await jwtVerify(token, options.keys ?? remoteKeysFor(issuer), {
      algorithms: ['RS256'],
      issuer,
      audience,
      requiredClaims: ['exp', 'nbf', 'sub', 'iss'],
      clockTolerance: 5,
    });
    if (typeof payload.sub !== 'string' || !payload.sub) return deny(403, 'Forbidden');
    return null;
  } catch (error) {
    console.warn(JSON.stringify({ event: 'admin_access_denied', reason: (error as { code?: string })?.code ?? 'ERR_UNKNOWN' }));
    return deny(403, 'Forbidden');
  }
}
