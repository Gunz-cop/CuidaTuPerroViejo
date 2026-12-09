import { isbot } from 'isbot';
import { googleDomains } from '../admin/google-domains';
import { HOST_PRODUCCION } from './config';

/**
 * Clasificación de una vista a partir de la petición (SDD §7). Todo se calcula
 * durante la petición: el User-Agent, la IP y el ASN no se guardan (I-2).
 */

export type Dispositivo = 'movil' | 'tableta' | 'escritorio' | 'otro';
export type RefTipo = 'directo' | 'interno' | 'buscador' | 'social' | 'otro';

export const MAX_RUTA = 200;

/** Bot por User-Agent: ausente o reconocido por `isbot` (T1). */
export const esBotPorUa = (ua: string | null | undefined): boolean => !ua || isbot(ua);

/** Regla de Linkzip (`src/lib/analytics.ts`) con las etiquetas de la SDD. */
export function dispositivo(ua: string | null | undefined): Dispositivo {
  const u = (ua ?? '').toLowerCase();
  if (u.includes('ipad') || (u.includes('android') && !u.includes('mobile'))) return 'tableta';
  if (u.includes('mobi') || u.includes('iphone') || u.includes('android') || u.includes('windows phone')) return 'movil';
  if (/windows|macintosh|x11|linux|cros/.test(u)) return 'escritorio';
  return 'otro';
}

const NAVEGADORES: ReadonlyArray<readonly [string, ReadonlyArray<string>]> = [
  ['Edge', ['edg/']],
  ['Opera', ['opr/', 'opera']],
  ['Samsung Internet', ['samsungbrowser']],
  ['Chrome', ['chrome', 'chromium', 'crios']],
  ['Firefox', ['firefox', 'fxios']],
  ['Safari', ['safari']],
];

export function navegador(ua: string | null | undefined): string {
  const u = (ua ?? '').toLowerCase();
  for (const [nombre, marcas] of NAVEGADORES) if (marcas.some((marca) => u.includes(marca))) return nombre;
  return 'Otro';
}

const BUSCADORES = new Set(['bing.com', 'duckduckgo.com', 'search.yahoo.com', 'ecosia.org', 'search.brave.com']);
const SOCIALES = new Set([
  'facebook.com', 'l.facebook.com', 'instagram.com', 't.co', 'x.com', 'twitter.com',
  'reddit.com', 'linkedin.com', 'tiktok.com', 'youtube.com',
]);

/** Tipo y host de la procedencia. Del `ref` solo se conserva el host, en minúsculas y sin `www.`. */
export function procedencia(ref: unknown): { tipo: RefTipo; host: string | null } {
  if (typeof ref !== 'string' || !ref) return { tipo: 'directo', host: null };
  let host: string;
  try {
    host = new URL(ref).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return { tipo: 'directo', host: null };
  }
  if (!host) return { tipo: 'directo', host: null };
  if (host === HOST_PRODUCCION) return { tipo: 'interno', host };
  if (googleDomains.has(host) || BUSCADORES.has(host) || host.startsWith('yandex.')) return { tipo: 'buscador', host };
  if (SOCIALES.has(host) || host.startsWith('pinterest.')) return { tipo: 'social', host };
  return { tipo: 'otro', host };
}

/**
 * Normaliza la ruta en el orden de la SDD §7, paso 5. Devuelve `null` si la ruta es
 * inválida por su forma (no decodificable, demasiado larga o privada).
 */
export function normalizarRuta(r: string): string | null {
  let ruta = r.split(/[?#]/, 1)[0];
  try {
    ruta = decodeURI(ruta);
  } catch {
    return null;
  }
  if (ruta.endsWith('.html')) ruta = ruta.slice(0, -'.html'.length);
  if (ruta.length > 1 && ruta.endsWith('/')) ruta = ruta.slice(0, -1);
  if (!ruta.startsWith('/')) return null;
  if (ruta.length > MAX_RUTA) return null;
  if (ruta === '/admin' || ruta.startsWith('/admin/') || ruta.startsWith('/api/')) return null;
  return ruta;
}
