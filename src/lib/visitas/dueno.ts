import { timingSafeEqual } from '../contact/security';

/**
 * Exclusión de las visitas del propietario (SDD §8): una marca de navegador firmada
 * (`ctpv_dueno`) y una lista de IPs que el propio propietario añade (I-3).
 */

export const COOKIE_DUENO = 'ctpv_dueno';
/** 400 días en segundos: atributo `Max-Age` y antigüedad máxima de la emisión. */
export const MAX_AGE_DUENO_S = 34_560_000;
export const CACHE_DUENO_MS = 5 * 60 * 1000;

const ID_RE = /^[A-Za-z0-9_-]{22}$/;
const EMITIDO_RE = /^\d{1,12}$/;
const ATRIBUTOS = 'Path=/; HttpOnly; Secure; SameSite=Lax';

const base64url = (bytes: Uint8Array): string => {
  let binario = '';
  for (const byte of bytes) binario += String.fromCharCode(byte);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/** 128 bits aleatorios en base64url (22 caracteres). */
export const nuevoIdDispositivo = (): string => base64url(crypto.getRandomValues(new Uint8Array(16)));

async function firma(secreto: string, mensaje: string): Promise<string> {
  const clave = await crypto.subtle.importKey('raw', new TextEncoder().encode(secreto), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return base64url(new Uint8Array(await crypto.subtle.sign('HMAC', clave, new TextEncoder().encode(mensaje))));
}

/** Valor `v1.<id>.<emitido_s>.<firma>`, con `firma = base64url(HMAC-SHA256(secreto, "v1.<id>.<emitido_s>"))`. */
export async function firmarMarca(secreto: string, id: string, emitidoS: number): Promise<string> {
  const cuerpo = `v1.${id}.${emitidoS}`;
  return `${cuerpo}.${await firma(secreto, cuerpo)}`;
}

/** Devuelve el `id` si la firma coincide (en tiempo constante) y la emisión tiene menos de 400 días. */
export async function verificarMarca(secreto: string, valor: string, ahoraS: number): Promise<string | null> {
  const partes = valor.split('.');
  if (partes.length !== 4) return null;
  const [version, id, emitido, recibida] = partes;
  if (version !== 'v1' || !ID_RE.test(id) || !EMITIDO_RE.test(emitido)) return null;
  const esperada = await firma(secreto, `v1.${id}.${emitido}`);
  if (!timingSafeEqual(esperada, recibida)) return null;
  if (ahoraS - Number(emitido) >= MAX_AGE_DUENO_S) return null;
  return id;
}

export const cookieMarca = (valor: string): string => `${COOKIE_DUENO}=${valor}; ${ATRIBUTOS}; Max-Age=${MAX_AGE_DUENO_S}`;
export const cookieBorrarMarca = (): string => `${COOKIE_DUENO}=; ${ATRIBUTOS}; Max-Age=0`;

export function leerCookie(cabecera: string | null, nombre: string): string | null {
  if (!cabecera) return null;
  for (const parte of cabecera.split(';')) {
    const igual = parte.indexOf('=');
    if (igual < 0) continue;
    if (parte.slice(0, igual).trim() === nombre) return parte.slice(igual + 1).trim();
  }
  return null;
}

// --- IPs ---------------------------------------------------------------------

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

/** Ocho grupos de 16 bits de una IPv6, o null si no es válida. */
function gruposIpv6(texto: string): number[] | null {
  let ip = texto.toLowerCase();
  if (!/^[0-9a-f:.]+$/.test(ip)) return null;
  // Una IPv4 al final (`::ffff:192.0.2.1`) ocupa los dos últimos grupos.
  let cola: number[] = [];
  if (ip.includes('.')) {
    const corte = ip.lastIndexOf(':');
    if (corte < 0) return null;
    const ipv4 = ip.slice(corte + 1);
    if (!IPV4_RE.test(ipv4)) return null;
    const o = ipv4.split('.').map(Number);
    cola = [(o[0] << 8) | o[1], (o[2] << 8) | o[3]];
    ip = ip.slice(0, corte + 1);
    if (!ip.endsWith('::')) ip = ip.slice(0, -1);
  }
  const mitades = ip.split('::');
  if (mitades.length > 2) return null;
  const lado = (s: string) => (s === '' ? [] : s.split(':'));
  const huecos = 8 - cola.length;
  let partes: string[];
  if (mitades.length === 1) {
    partes = lado(mitades[0]);
    if (partes.length !== huecos) return null;
  } else {
    const a = lado(mitades[0]);
    const b = lado(mitades[1]);
    if (a.length + b.length >= huecos) return null;
    partes = [...a, ...Array<string>(huecos - a.length - b.length).fill('0'), ...b];
  }
  if (!partes.every((p) => /^[0-9a-f]{1,4}$/.test(p))) return null;
  return [...partes.map((p) => parseInt(p, 16)), ...cola];
}

/**
 * IPv4 exacta, o prefijo /64 de una IPv6 con el formato `2001:db8:1:2::/64`.
 * Acepta también un prefijo ya escrito con `/64`. Devuelve null si no es una IP válida.
 */
export function normalizarIp(valor: string | null | undefined): string | null {
  if (!valor) return null;
  let ip = valor.trim();
  if (IPV4_RE.test(ip)) return ip;
  if (ip.endsWith('/64')) ip = ip.slice(0, -3);
  if (ip.includes('/')) return null;
  const grupos = gruposIpv6(ip);
  if (!grupos) return null;
  // IPv4 representada como IPv6 (::ffff:a.b.c.d): se compara como IPv4.
  if (grupos.slice(0, 5).every((g) => g === 0) && grupos[5] === 0xffff) {
    return [grupos[6] >> 8, grupos[6] & 255, grupos[7] >> 8, grupos[7] & 255].join('.');
  }
  return `${grupos.slice(0, 4).map((g) => g.toString(16)).join(':')}::/64`;
}

// --- Estado en memoria ---------------------------------------------------------

export interface EstadoDueno { dispositivos: ReadonlySet<string>; ips: ReadonlySet<string> }

let cache: { estado: EstadoDueno; ts: number } | null = null;

/** Tras una mutación en este aislamiento; en los demás, la caché caduca en 5 minutos. */
export const invalidarCacheDueno = () => { cache = null; };

/** Dispositivos activos e IPs excluidas, en caché por aislamiento durante 5 minutos (SDD §8). */
export async function estadoDueno(db: D1Database, ahora = Date.now()): Promise<EstadoDueno> {
  if (cache && ahora - cache.ts < CACHE_DUENO_MS) return cache.estado;
  const [dispositivos, ips] = await db.batch<{ valor: string }>([
    db.prepare('SELECT id AS valor FROM dueno_dispositivos WHERE revocado_ts IS NULL'),
    db.prepare('SELECT ip AS valor FROM dueno_ips'),
  ]);
  const estado: EstadoDueno = {
    dispositivos: new Set(dispositivos.results.map((fila) => fila.valor)),
    ips: new Set(ips.results.map((fila) => fila.valor)),
  };
  cache = { estado, ts: ahora };
  return estado;
}

export interface EntradaDueno { cookie: string | null; ip: string | null; secreto?: string }

export const entradaDueno = (request: Request, secreto?: string): EntradaDueno => ({
  cookie: leerCookie(request.headers.get('cookie'), COOKIE_DUENO),
  ip: request.headers.get('cf-connecting-ip'),
  secreto,
});

/** Id de la marca si es válida y su dispositivo sigue activo. Sin secreto no hay marca válida. */
export async function marcaActiva(entrada: EntradaDueno, estado: EstadoDueno, ahora = Date.now()): Promise<string | null> {
  if (!entrada.secreto || !entrada.cookie) return null;
  const id = await verificarMarca(entrada.secreto, entrada.cookie, Math.floor(ahora / 1000));
  return id && estado.dispositivos.has(id) ? id : null;
}

/** Cookie `ctpv_dueno` válida y no revocada, o IP en `dueno_ips`. */
export async function esDueno(db: D1Database, entrada: EntradaDueno, ahora = Date.now()): Promise<boolean> {
  const estado = await estadoDueno(db, ahora);
  const ip = normalizarIp(entrada.ip);
  if (ip && estado.ips.has(ip)) return true;
  return (await marcaActiva(entrada, estado, ahora)) !== null;
}

/**
 * Renovación (SDD §8): en cada GET a una página `/admin*`, una marca válida se vuelve
 * a emitir con `emitido_s` actual. Devuelve la cabecera `Set-Cookie` o null.
 */
export async function renovarMarca(db: D1Database | undefined, entrada: EntradaDueno, ahora = Date.now()): Promise<string | null> {
  if (!db || !entrada.secreto || !entrada.cookie) return null;
  try {
    const id = await marcaActiva(entrada, await estadoDueno(db, ahora), ahora);
    return id ? cookieMarca(await firmarMarca(entrada.secreto, id, Math.floor(ahora / 1000))) : null;
  } catch {
    return null;
  }
}

/**
 * Para las páginas `/admin*`, después de `guardAdmin`: en un GET con una marca válida,
 * añade a la respuesta la cookie renovada.
 */
export async function renovarMarcaAdmin(
  request: Request,
  cabeceras: Headers,
  env: { VISITAS_DB?: D1Database; VISITAS_OWNER_SECRET?: string },
  ahora = Date.now(),
): Promise<void> {
  if (request.method !== 'GET') return;
  const cookie = await renovarMarca(env.VISITAS_DB, entradaDueno(request, env.VISITAS_OWNER_SECRET), ahora);
  if (cookie) cabeceras.append('Set-Cookie', cookie);
}
