import { countryFromRequest } from '../affiliate/clicks';
import { hashIp } from '../contact/security';
import { isSameOrigin } from '../request-origin';
import { dispositivo, esBotPorUa, navegador, normalizarRuta, procedencia, type Dispositivo, type RefTipo } from './clasificar';
import { esCentroDatos } from './asn-centros-datos';
import { AVISO_COOKIES_DESDE, HOST_PRODUCCION, MAX_CUERPO_BYTES, PAUSA_VISITA_MS, TOPE_VISTAS_PERSONA } from './config';
import { diaLocal } from './dia';
import { entradaDueno, esDueno, leerCookie } from './dueno';
import { rutaValida, type Assets } from './rutas';

/**
 * `POST /api/visita` (SDD §7). Responde 204 a toda petición bien formada, se cuente o
 * se descarte, para no revelar la clasificación. La clasificación y la escritura en
 * D1 ocurren después de responder, con `waitUntil`.
 */

export type Consent = 'a' | 'r' | 'n' | 'g';
export type Clase = 'lector' | 'bot' | 'dueno' | 'invalido';
export type Motivo = 'ua' | 'centro_datos' | 'tope_persona' | 'ruta';

export interface Evento {
  ts: number;
  dia: string;
  ruta: string | null;
  ref_tipo: RefTipo;
  ref_host: string | null;
  pais: string;
  dispositivo: Dispositivo;
  navegador: string;
  consent: Consent;
  clase: Clase;
  motivo: Motivo | null;
  vid: string | null;
  visita_nueva: 0 | 1;
}

export interface CuerpoVisita { v: 1; r: string; ref: string; c: Consent }

export interface DependenciasVisita {
  db?: D1Database;
  assets?: Assets;
  limite?: RateLimit;
  sal?: string;
  secreto?: string;
  waitUntil: (promesa: Promise<unknown>) => void;
  ahora?: () => number;
  /** Solo para pruebas de la fase 2; en producción, `AVISO_COOKIES_DESDE` de config.ts. */
  avisoCookiesDesde?: string | null;
}

const CONSENTS: ReadonlySet<string> = new Set(['a', 'r', 'n', 'g']);
/** Formato de `ctpv_vid`: 128 bits en base64url (SDD §9.3). */
export const VID_RE = /^[A-Za-z0-9_-]{22}$/;
export const COOKIE_VID = 'ctpv_vid';

const responder = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** Forma del cuerpo: `v` igual a 1, `r` que empieza por `/`, `ref` texto y `c` un consentimiento conocido. */
export function leerCuerpo(valor: unknown): CuerpoVisita | null {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return null;
  const { v, r, ref, c } = valor as Record<string, unknown>;
  if (v !== 1 || typeof r !== 'string' || !r.startsWith('/')) return null;
  if (ref !== undefined && typeof ref !== 'string') return null;
  if (typeof c !== 'string' || !CONSENTS.has(c)) return null;
  return { v: 1, r, ref: ref ?? '', c: c as Consent };
}

export async function manejarVisita(request: Request, deps: DependenciasVisita): Promise<Response> {
  // 1. Forma.
  if (!isSameOrigin(request)) return responder(403);
  let bytes: ArrayBuffer;
  try {
    bytes = await request.arrayBuffer();
  } catch {
    return responder(400);
  }
  if (bytes.byteLength > MAX_CUERPO_BYTES) return responder(413);
  let cuerpo: CuerpoVisita | null;
  try {
    cuerpo = leerCuerpo(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch {
    return responder(400);
  }
  if (!cuerpo) return responder(400);

  // 2. Entorno: cualquier host que no sea producción es local o de prueba.
  if (new URL(request.url).hostname !== HOST_PRODUCCION) return responder(204);

  const ts = (deps.ahora ?? Date.now)();
  const tarea = registrarVisita(request, cuerpo, ts, deps).catch(() => {
    // Sin datos del lector ni detalle del error, que podría incluir valores de la fila.
    console.error(JSON.stringify({ event: 'visita_write_failed' }));
  });
  deps.waitUntil(tarea);
  return responder(204);
}

/** Pasos 3 a 8 y escritura. Se ejecuta con `waitUntil`, después de responder. */
export async function registrarVisita(request: Request, cuerpo: CuerpoVisita, ts: number, deps: DependenciasVisita): Promise<Evento | null> {
  // 3. Ráfagas. La clave es una huella efímera que no se guarda (I-2).
  if (deps.limite) {
    let permitido = true;
    try {
      const clave = await hashIp(request.headers.get('cf-connecting-ip') || 'unknown', `${deps.sal || 'visita-rate-limit'}:visita`);
      permitido = (await deps.limite.limit({ key: clave })).success;
    } catch {
      // Si el limitador falla se sigue contando, igual que si faltara el binding.
    }
    if (!permitido) {
      console.warn(JSON.stringify({ event: 'visita_rate_limited' }));
      return null;
    }
  }

  const db = deps.db;
  if (!db) throw new Error('VISITAS_DB no disponible');
  const evento = await clasificarVisita(request, cuerpo, ts, db, deps);
  return guardarEvento(db, evento);
}

/** Pasos 4 a 8 de la SDD §7, en ese orden. */
export async function clasificarVisita(
  request: Request,
  cuerpo: CuerpoVisita,
  ts: number,
  db: D1Database,
  deps: Pick<DependenciasVisita, 'assets' | 'secreto' | 'avisoCookiesDesde'>,
): Promise<Evento> {
  const ua = request.headers.get('user-agent');
  const { tipo, host } = procedencia(cuerpo.ref);
  const base: Evento = {
    ts,
    dia: diaLocal(ts),
    ruta: null,
    ref_tipo: tipo,
    ref_host: host,
    pais: countryFromRequest(request),
    dispositivo: dispositivo(ua),
    navegador: navegador(ua),
    consent: cuerpo.c,
    clase: 'lector',
    motivo: null,
    vid: null,
    visita_nueva: 0,
  };
  const ruta = normalizarRuta(cuerpo.r);

  // 4. Dueño, antes que la ruta: sus vistas a páginas inexistentes también se excluyen.
  if (await esDueno(db, entradaDueno(request, deps.secreto), ts)) return { ...base, ruta, clase: 'dueno' };

  // 5. Ruta.
  if (ruta === null || !(await rutaValida(ruta, deps.assets, ts))) return { ...base, clase: 'invalido', motivo: 'ruta' };

  // 6. Bot por User-Agent.
  if (esBotPorUa(ua)) return { ...base, ruta, clase: 'bot', motivo: 'ua' };

  // 7. Centro de datos.
  const asn = (request as Request & { cf?: { asn?: unknown } }).cf?.asn;
  if (esCentroDatos(asn)) return { ...base, ruta, clase: 'bot', motivo: 'centro_datos' };

  // 8. Lector. Con c ∈ {r, g, n}, cualquier ctpv_vid recibida se ignora. Mientras no haya aviso de
  // cookies (AVISO_COOKIES_DESDE = null), o si el día del evento es anterior a él, tampoco con
  // c = 'a': nadie ha podido aceptar, así que esa cookie es fabricada y no debe crear filas en
  // `personas` (SDD 1.1.5 §7, paso 8).
  const avisoDesde = deps.avisoCookiesDesde === undefined ? AVISO_COOKIES_DESDE : deps.avisoCookiesDesde;
  const avisoActivo = avisoDesde !== null && base.dia >= avisoDesde;
  const vid = cuerpo.c === 'a' && avisoActivo ? leerCookie(request.headers.get('cookie'), COOKIE_VID) : null;
  return { ...base, ruta, vid: vid && VID_RE.test(vid) ? vid : null };
}

/** *Upsert* de persona de la SDD §7.1, en una sola sentencia. */
export const UPSERT_PERSONA = `INSERT INTO personas (vid, primera_ts, ultima_ts, visita_inicio_ts, dia_ultima, vistas_dia)
VALUES (?1, ?2, ?2, ?2, ?3, 1)
ON CONFLICT (vid) DO UPDATE SET
  visita_inicio_ts = CASE WHEN ?2 - personas.ultima_ts > ${PAUSA_VISITA_MS} OR ?4 = 1
                          THEN ?2 ELSE personas.visita_inicio_ts END,
  vistas_dia = CASE WHEN personas.dia_ultima = ?3 THEN personas.vistas_dia + 1 ELSE 1 END,
  dia_ultima = ?3,
  primera_ts = MIN(personas.primera_ts, ?2),
  ultima_ts  = MAX(personas.ultima_ts, ?2)
RETURNING primera_ts, visita_inicio_ts, vistas_dia`;

const INSERTAR_EVENTO = `INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva)
VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)`;

export interface FilaPersona { primera_ts: number; visita_inicio_ts: number; vistas_dia: number }

export const upsertPersona = (db: D1Database, vid: string, ts: number, dia: string, externa: boolean) =>
  db.prepare(UPSERT_PERSONA).bind(vid, ts, dia, externa ? 1 : 0).first<FilaPersona>();

/** Aplica el *upsert* si hay `vid` (y el tope de 300) y guarda el evento. */
export async function guardarEvento(db: D1Database, entrada: Evento): Promise<Evento> {
  let evento = entrada;
  if (evento.clase === 'lector' && evento.vid) {
    const externa = evento.ref_tipo !== 'directo' && evento.ref_tipo !== 'interno';
    const fila = await upsertPersona(db, evento.vid, evento.ts, evento.dia, externa);
    if (!fila) throw new Error('upsert sin fila');
    evento = fila.vistas_dia > TOPE_VISTAS_PERSONA
      ? { ...evento, clase: 'bot', motivo: 'tope_persona', vid: null, visita_nueva: 0 }
      : { ...evento, visita_nueva: fila.visita_inicio_ts === evento.ts ? 1 : 0 };
  }
  await db.prepare(INSERTAR_EVENTO).bind(
    evento.ts, evento.dia, evento.ruta, evento.ref_tipo, evento.ref_host, evento.pais, evento.dispositivo,
    evento.navegador, evento.consent, evento.clase, evento.motivo, evento.vid, evento.visita_nueva,
  ).run();
  return evento;
}
