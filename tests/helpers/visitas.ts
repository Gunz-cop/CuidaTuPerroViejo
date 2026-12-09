import { invalidarCacheDueno } from '../../src/lib/visitas/dueno';
import { vaciarMemoriaRutas } from '../../src/lib/visitas/rutas';
import { manejarVisita, type DependenciasVisita } from '../../src/lib/visitas/visita';
import { crearBaseVisitas, type BaseVisitas } from './d1-sqlite';

export const PROD = 'https://cuidatuperroviejo.com';
export const UA_IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1';
export const IP_LECTOR = '203.0.113.77';
/** Páginas publicadas del fixture de ASSETS. */
export const PUBLICADAS = new Set(['/', '/salud-perros-mayores', '/herramientas/calculadora-edad-perro']);

export interface PeticionVisita {
  cuerpo?: unknown;
  texto?: string;
  url?: string;
  origin?: string | null;
  ua?: string | null;
  ip?: string;
  cookie?: string;
  cf?: Record<string, unknown>;
}

export function peticionVisita({ cuerpo, texto, url = `${PROD}/api/visita`, origin, ua = UA_IPHONE, ip = IP_LECTOR, cookie, cf = { country: 'CR', asn: 11830 } }: PeticionVisita = {}): Request {
  const headers: Record<string, string> = { 'content-type': 'text/plain;charset=UTF-8', 'cf-connecting-ip': ip };
  const origen = origin === undefined ? new URL(url).origin : origin;
  if (origen) headers.origin = origen;
  if (ua) headers['user-agent'] = ua;
  if (cookie) headers.cookie = cookie;
  const body = texto ?? JSON.stringify(cuerpo ?? { v: 1, r: '/', ref: '', c: 'n' });
  return Object.assign(new Request(url, { method: 'POST', headers, body }), { cf });
}

export interface Entorno extends BaseVisitas {
  deps: DependenciasVisita;
  pendientes: Promise<unknown>[];
  /** Llama al endpoint y espera a que termine el trabajo de `waitUntil`. */
  enviar: (peticion: PeticionVisita) => Promise<Response>;
  reloj: { ahora: number };
  limite: { permitidas: number; claves: string[] };
}

export function crearEntorno(extra: Partial<DependenciasVisita> = {}): Entorno {
  invalidarCacheDueno();
  vaciarMemoriaRutas();
  const base = crearBaseVisitas();
  const pendientes: Promise<unknown>[] = [];
  const reloj = { ahora: Date.parse('2026-12-08T15:00:00Z') };
  const limite = { permitidas: Infinity, claves: [] as string[] };
  const deps: DependenciasVisita = {
    db: base.db,
    assets: { fetch: async (request: Request) => new Response(null, { status: PUBLICADAS.has(new URL(request.url).pathname) ? 200 : 404 }) },
    limite: {
      async limit({ key }: { key: string }) {
        limite.claves.push(key);
        return { success: limite.claves.length <= limite.permitidas };
      },
    } as RateLimit,
    sal: 'sal-de-prueba',
    secreto: 'secreto-de-prueba-de-32-bytes-o-mas!!',
    waitUntil: (promesa) => { pendientes.push(promesa); },
    ahora: () => reloj.ahora,
    ...extra,
  };
  return {
    ...base,
    deps,
    pendientes,
    reloj,
    limite,
    async enviar(peticion) {
      const respuesta = await manejarVisita(peticionVisita(peticion), deps);
      await Promise.all(pendientes.splice(0));
      return respuesta;
    },
  };
}
