import { HOST_PRODUCCION } from './config';

/**
 * Páginas públicas que sirve el Worker y no `dist/` (SDD §7, paso 5). Hoy está vacía:
 * todas las páginas públicas son estáticas. Si alguna pasa a renderizarse en el
 * Worker, se añade aquí con su ruta normalizada.
 */
export const RUTAS_WORKER: ReadonlySet<string> = new Set<string>([]);

export interface Assets { fetch(request: Request): Promise<Response> }

const MAX_ENTRADAS = 2000;
const CADUCIDAD_INVALIDA_MS = 10 * 60 * 1000;

/** Memoria por aislamiento: las válidas no caducan; las inválidas, a los 10 minutos. */
const memoria = new Map<string, { valida: boolean; ts: number }>();

export const vaciarMemoriaRutas = () => memoria.clear();
export const tamanoMemoriaRutas = () => memoria.size;

const recordar = (ruta: string, valida: boolean, ahora: number) => {
  memoria.delete(ruta);
  if (memoria.size >= MAX_ENTRADAS) {
    // Se descarta la entrada más antigua (orden de inserción del Map).
    const masAntigua = memoria.keys().next().value;
    if (masAntigua !== undefined) memoria.delete(masAntigua);
  }
  memoria.set(ruta, { valida, ts: ahora });
};

/**
 * Una ruta normalizada es válida si está en `RUTAS_WORKER` o si `ASSETS` responde
 * 200 a un HEAD. Con `format: 'file'` y `trailingSlash: 'never'`, una ruta
 * normalizada que existe da 200; un 3xx indica que la normalización no está completa
 * y se registra.
 */
export async function rutaValida(ruta: string, assets: Assets | undefined, ahora = Date.now()): Promise<boolean> {
  if (RUTAS_WORKER.has(ruta)) return true;
  const previa = memoria.get(ruta);
  if (previa && (previa.valida || ahora - previa.ts < CADUCIDAD_INVALIDA_MS)) return previa.valida;
  if (!assets) throw new Error('ASSETS no disponible');

  const respuesta = await assets.fetch(new Request(`https://${HOST_PRODUCCION}${ruta}`, { method: 'HEAD' }));
  const valida = respuesta.status === 200;
  if (respuesta.status >= 300 && respuesta.status < 400) {
    console.warn(JSON.stringify({ event: 'visita_ruta_redirige', status: respuesta.status, ruta }));
  }
  recordar(ruta, valida, ahora);
  return valida;
}
