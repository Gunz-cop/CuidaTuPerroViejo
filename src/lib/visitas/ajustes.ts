import { privateHeaders } from '../admin/access';
import { isSameOrigin } from '../request-origin';
import { diaLocal } from './dia';
import {
  COOKIE_DUENO,
  cookieBorrarMarca,
  cookieMarca,
  firmarMarca,
  invalidarCacheDueno,
  leerCookie,
  normalizarIp,
  nuevoIdDispositivo,
  verificarMarca,
} from './dueno';

/**
 * Exclusión del dueño: acciones de `/api/admin/visitas/*` y datos de
 * `/admin/visitas/ajustes` (SDD §8). Los endpoints llaman a `guardAdmin` antes que a
 * cualquiera de estas funciones (I-8).
 */

export const PAGINA_AJUSTES = '/admin/visitas/ajustes';
const ID_RE = /^[A-Za-z0-9_-]{22}$/;
const MAX_NOMBRE = 60;
const MAX_NOTA = 80;

export interface DepsAjustes { db: D1Database; secreto?: string; ahora?: () => number }

type Campos = Record<string, string>;

const esJson = (request: Request) => (request.headers.get('content-type') ?? '').toLowerCase().includes('application/json');

/** Acepta JSON (`fetch`) o un formulario HTML; solo campos de texto. */
async function leerCampos(request: Request): Promise<Campos | null> {
  try {
    if (esJson(request)) {
      const valor = await request.json();
      if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return null;
      return Object.fromEntries(Object.entries(valor).filter(([, v]) => typeof v === 'string')) as Campos;
    }
    const formulario = await request.formData();
    const campos: Campos = {};
    for (const [clave, valor] of formulario) if (typeof valor === 'string') campos[clave] = valor;
    return campos;
  } catch {
    return null;
  }
}

/** JSON para `fetch`; redirección 303 a la página de ajustes para formularios. */
function responder(request: Request, status: number, resultado: string, cookies: string[] = []): Response {
  const headers = new Headers(privateHeaders);
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  if (esJson(request)) {
    headers.set('Content-Type', 'application/json; charset=utf-8');
    return new Response(JSON.stringify({ ok: status < 400, resultado }), { status, headers });
  }
  headers.set('Location', `${PAGINA_AJUSTES}?resultado=${encodeURIComponent(resultado)}`);
  return new Response(null, { status: 303, headers });
}

const limpiar = (texto: string | undefined, max: number) => (texto ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);

/** `POST /api/admin/visitas/dispositivos` con `{accion:'marcar', nombre}` o `{accion:'revocar', id}`. */
export async function accionDispositivos(request: Request, deps: DepsAjustes): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { ...privateHeaders, Allow: 'POST' } });
  if (!isSameOrigin(request)) return new Response('Forbidden', { status: 403, headers: privateHeaders });
  const campos = await leerCampos(request);
  if (!campos) return responder(request, 400, 'peticion_invalida');
  const ahora = (deps.ahora ?? Date.now)();

  if (campos.accion === 'marcar') {
    if (!deps.secreto) return responder(request, 503, 'sin_secreto');
    const nombre = limpiar(campos.nombre, MAX_NOMBRE) || 'Navegador sin nombre';
    const id = nuevoIdDispositivo();
    await deps.db.prepare('INSERT INTO dueno_dispositivos (id, nombre, creado_ts, revocado_ts) VALUES (?1, ?2, ?3, NULL)').bind(id, nombre, ahora).run();
    invalidarCacheDueno();
    return responder(request, 200, 'marcado', [cookieMarca(await firmarMarca(deps.secreto, id, Math.floor(ahora / 1000)))]);
  }

  if (campos.accion === 'revocar') {
    const id = campos.id ?? '';
    if (!ID_RE.test(id)) return responder(request, 400, 'peticion_invalida');
    const salida = await deps.db
      .prepare('UPDATE dueno_dispositivos SET revocado_ts = ?1 WHERE id = ?2 AND revocado_ts IS NULL')
      .bind(ahora, id)
      .run();
    invalidarCacheDueno();
    // Si es el navegador actual, se borra su cookie.
    const actual = leerCookie(request.headers.get('cookie'), COOKIE_DUENO);
    const esActual = !!actual && actual.split('.')[1] === id
      && (!deps.secreto || (await verificarMarca(deps.secreto, actual, Math.floor(ahora / 1000))) === id);
    const cambios = salida.meta?.changes ?? 0;
    return responder(request, cambios ? 200 : 404, cambios ? 'revocado' : 'no_encontrado', esActual ? [cookieBorrarMarca()] : []);
  }

  return responder(request, 400, 'peticion_invalida');
}

/** `POST /api/admin/visitas/ips` con `{accion:'anadir'|'quitar', ip?, nota?}`. Sin `ip`, usa `cf-connecting-ip`. */
export async function accionIps(request: Request, deps: DepsAjustes): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: { ...privateHeaders, Allow: 'POST' } });
  if (!isSameOrigin(request)) return new Response('Forbidden', { status: 403, headers: privateHeaders });
  const campos = await leerCampos(request);
  if (!campos || (campos.accion !== 'anadir' && campos.accion !== 'quitar')) return responder(request, 400, 'peticion_invalida');
  const indicada = campos.ip?.trim();
  const ip = normalizarIp(indicada ? indicada : request.headers.get('cf-connecting-ip'));
  if (!ip) return responder(request, 400, 'ip_invalida');
  const ahora = (deps.ahora ?? Date.now)();

  if (campos.accion === 'anadir') {
    await deps.db
      .prepare('INSERT INTO dueno_ips (ip, nota, creado_ts) VALUES (?1, ?2, ?3) ON CONFLICT (ip) DO UPDATE SET nota = excluded.nota')
      .bind(ip, limpiar(campos.nota, MAX_NOTA), ahora)
      .run();
    invalidarCacheDueno();
    return responder(request, 200, 'ip_anadida');
  }
  const salida = await deps.db.prepare('DELETE FROM dueno_ips WHERE ip = ?1').bind(ip).run();
  invalidarCacheDueno();
  const cambios = salida.meta?.changes ?? 0;
  return responder(request, cambios ? 200 : 404, cambios ? 'ip_quitada' : 'no_encontrado');
}

export interface Dispositivo { id: string; nombre: string; creado_ts: number; revocado_ts: number | null }
export interface IpExcluida { ip: string; nota: string; creado_ts: number }

export type Dato<T> = { ok: true; valor: T } | { ok: false };

const dato = async <T>(leer: () => Promise<T>): Promise<Dato<T>> => {
  try {
    return { ok: true, valor: await leer() };
  } catch {
    return { ok: false };
  }
};

export interface DatosAjustes {
  secretoConfigurado: boolean;
  dispositivos: Dato<Dispositivo[]>;
  ips: Dato<IpExcluida[]>;
  excluidasHoy: Dato<number>;
  /** Estado de este navegador según la base, sin la caché de 5 minutos del endpoint. */
  marca: 'sin_secreto' | 'sin_marca' | 'invalida' | 'activa' | 'revocada';
  idMarca: string | null;
  ipActual: string | null;
  ipExcluida: boolean;
  hoy: string;
}

/** Lecturas de la página de ajustes. Cada fallo se muestra como «No disponible» (I-4). */
export async function cargarAjustes(request: Request, db: D1Database | undefined, secreto: string | undefined, ahora = Date.now()): Promise<DatosAjustes> {
  const hoy = diaLocal(ahora);
  const sinBase = () => Promise.reject(new Error('VISITAS_DB no disponible'));
  const [dispositivos, ips, excluidasHoy] = await Promise.all([
    dato(async () => db ? (await db.prepare('SELECT id, nombre, creado_ts, revocado_ts FROM dueno_dispositivos ORDER BY creado_ts DESC').all<Dispositivo>()).results : sinBase()),
    dato(async () => db ? (await db.prepare('SELECT ip, nota, creado_ts FROM dueno_ips ORDER BY creado_ts DESC').all<IpExcluida>()).results : sinBase()),
    dato(async () => {
      if (!db) return sinBase();
      const fila = await db.prepare(`SELECT COUNT(*) AS n FROM eventos WHERE dia = ?1 AND clase = 'dueno'`).bind(hoy).first<{ n: number }>();
      return fila?.n ?? 0;
    }),
  ]);

  const cookie = leerCookie(request.headers.get('cookie'), COOKIE_DUENO);
  let marca: DatosAjustes['marca'] = 'sin_secreto';
  let idMarca: string | null = null;
  if (secreto) {
    idMarca = cookie ? await verificarMarca(secreto, cookie, Math.floor(ahora / 1000)) : null;
    if (!cookie) marca = 'sin_marca';
    else if (!idMarca) marca = 'invalida';
    else {
      const fila = dispositivos.ok ? dispositivos.valor.find((d) => d.id === idMarca) : undefined;
      marca = fila && fila.revocado_ts === null ? 'activa' : 'revocada';
    }
  }
  const ipActual = normalizarIp(request.headers.get('cf-connecting-ip'));
  const ipExcluida = !!ipActual && ips.ok && ips.valor.some((fila) => fila.ip === ipActual);
  return { secretoConfigurado: !!secreto, dispositivos, ips, excluidasHoy, marca, idMarca, ipActual, ipExcluida, hoy };
}

/** Nombre sugerido para la marca a partir del User-Agent, p. ej. «iPhone · Safari». */
export function nombreSugerido(ua: string | null): string {
  const u = (ua ?? '').toLowerCase();
  const equipo = u.includes('iphone') ? 'iPhone' : u.includes('ipad') ? 'iPad' : u.includes('android') ? 'Android'
    : u.includes('macintosh') ? 'Mac' : u.includes('windows') ? 'Windows' : u.includes('linux') ? 'Linux' : 'Navegador';
  const marcas: Array<[string, string]> = [['edg', 'Edge'], ['opr/', 'Opera'], ['samsungbrowser', 'Samsung Internet'], ['crios', 'Chrome'],
    ['fxios', 'Firefox'], ['firefox', 'Firefox'], ['chrome', 'Chrome'], ['safari', 'Safari']];
  const programa = marcas.find(([clave]) => u.includes(clave))?.[1];
  return programa ? `${equipo} · ${programa}` : equipo;
}
