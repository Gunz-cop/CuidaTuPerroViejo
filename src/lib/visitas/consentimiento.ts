import { hashIp } from '../contact/security';
import { isSameOrigin } from '../request-origin';
import { AVISO_MODO, CONSENTIMIENTO_MAX_AGE_S, HOST_PRODUCCION, MAX_CUERPO_CONSENTIMIENTO_BYTES, type AvisoModo } from './config';
import { COOKIE_CONSENT, valorConsentimiento } from './consentimiento-cookie';
import { leerCookie } from './dueno';
import { COOKIE_VID, VID_RE } from './visita';

/**
 * `POST /api/consentimiento` (SDD 1.2.3 §9.3 y §9.6). Guarda la respuesta del lector al aviso en
 * `ctpv_consent` y, si acepta la medición, emite `ctpv_vid`. Al retirar la medición borra
 * `ctpv_vid` y, con `waitUntil`, anonimiza sus eventos y borra su fila de `personas`.
 * Aceptar no escribe en D1: la persona nace con su primera página vista (§7.1).
 */

export interface DependenciasConsentimiento {
  db?: D1Database;
  limite?: RateLimit;
  sal?: string;
  waitUntil: (promesa: Promise<unknown>) => void;
  /** Solo para pruebas; en producción, `AVISO_MODO` de config.ts. */
  modo?: AvisoModo;
}

export interface CuerpoConsentimiento { v: 1; medicion: boolean; publicidad: boolean }

const ATRIBUTOS = `Path=/; Secure; SameSite=Lax; Max-Age=${CONSENTIMIENTO_MAX_AGE_S}`;
export const COOKIE_VID_BORRADA = `${COOKIE_VID}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

/** Retirada en un solo `batch`: el `vid` deja de estar en `eventos` y su fila de `personas` desaparece. */
export const RETIRADA = ['UPDATE eventos SET vid = NULL WHERE vid = ?1', 'DELETE FROM personas WHERE vid = ?1'] as const;

const responder = (status: number, cookies: string[] = []) => {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status, headers });
};

/** Exactamente `{v: 1, medicion: boolean, publicidad: boolean}`; cualquier otra forma es `null`. */
export function leerCuerpoConsentimiento(valor: unknown): CuerpoConsentimiento | null {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return null;
  const claves = Object.keys(valor);
  if (claves.length !== 3) return null;
  const { v, medicion, publicidad } = valor as Record<string, unknown>;
  if (v !== 1 || typeof medicion !== 'boolean' || typeof publicidad !== 'boolean') return null;
  return { v: 1, medicion, publicidad };
}

/** 128 bits aleatorios en base64url (22 caracteres), como `ctpv_dueno`. */
export function nuevoVid(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function manejarConsentimiento(request: Request, deps: DependenciasConsentimiento): Promise<Response> {
  // Con AVISO_MODO = null el endpoint no existe para el público: 404 sin cookies ni escritura.
  if ((deps.modo === undefined ? AVISO_MODO : deps.modo) === null) return responder(404);

  if (!isSameOrigin(request)) return responder(403);
  let bytes: ArrayBuffer;
  try {
    bytes = await request.arrayBuffer();
  } catch {
    return responder(400);
  }
  if (bytes.byteLength > MAX_CUERPO_CONSENTIMIENTO_BYTES) return responder(413);
  let cuerpo: CuerpoConsentimiento | null;
  try {
    cuerpo = leerCuerpoConsentimiento(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    return responder(400);
  }
  if (!cuerpo) return responder(400);

  // En el modo 'propio' no hay publicidad: `publicidad` se ignora y se guarda siempre p0. En el
  // modo 'tcf' se guarda tal como llega (SDD §9.3 y §9.6, «Endpoint»).
  const modo = deps.modo === undefined ? AVISO_MODO : deps.modo;
  const p = modo === 'tcf' && cuerpo.publicidad ? 1 : 0;
  const cookies = [`${COOKIE_CONSENT}=${valorConsentimiento({ m: cuerpo.medicion ? 1 : 0, p })}; ${ATRIBUTOS}`];
  const recibida = leerCookie(request.headers.get('cookie'), COOKIE_VID);
  const valida = recibida !== null && VID_RE.test(recibida) ? recibida : null;

  if (cuerpo.medicion) {
    // Si ya existía con un formato válido, el mismo valor: sigue siendo la misma persona y
    // caduca con la nueva `ctpv_consent`.
    cookies.push(`${COOKIE_VID}=${valida ?? nuevoVid()}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${CONSENTIMIENTO_MAX_AGE_S}`);
    return responder(204, cookies);
  }

  // Retirada o rechazo. Cualquier ctpv_vid recibida, válida o no, se borra.
  if (recibida !== null) cookies.push(COOKIE_VID_BORRADA);
  // La escritura en D1 solo con el host de producción, el mismo filtro que /api/visita (§7,
  // paso 2): otro host es local o de prueba (auditoría del PR #211, C1). Las cookies sí se
  // emiten en cualquier host, porque solo afectan al navegador que llama.
  if (valida && new URL(request.url).hostname === HOST_PRODUCCION) deps.waitUntil(retirar(request, valida, deps));
  return responder(204, cookies);
}

/** Anonimización de mejor esfuerzo, tras el límite de ráfagas. Nunca registra el `vid`. */
export async function retirar(request: Request, vid: string, deps: DependenciasConsentimiento): Promise<void> {
  try {
    if (deps.limite) {
      let permitido = true;
      try {
        const clave = await hashIp(request.headers.get('cf-connecting-ip') || 'unknown', `${deps.sal || 'visita-rate-limit'}:consentimiento`);
        permitido = (await deps.limite.limit({ key: clave })).success;
      } catch {
        // Si el limitador falla se sigue, igual que en /api/visita.
      }
      if (!permitido) {
        console.warn(JSON.stringify({ event: 'consentimiento_rate_limited' }));
        return;
      }
    }
    if (!deps.db) throw new Error('VISITAS_DB no disponible');
    await deps.db.batch(RETIRADA.map((sql) => deps.db!.prepare(sql).bind(vid)));
  } catch {
    console.error(JSON.stringify({ event: 'consentimiento_retirada_failed' }));
  }
}
