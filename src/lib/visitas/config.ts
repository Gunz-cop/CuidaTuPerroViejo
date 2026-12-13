/**
 * Configuración del contador propio de visitas (SDD `docs/visitas/SDD.md`).
 */

/**
 * Día local (`YYYY-MM-DD`) desde el que el aviso de cookies está activo (SDD §11).
 * Vale `null` hasta que la fase 2 lo fije con el día de su despliegue. Mientras sea
 * `null`, el panel no muestra personas, visitas, personas nuevas ni aceptación.
 */
// PR B (activación propia tras el rechazo de AdSense del 2026-12-13): día local previsto
// del merge. Si el merge se hace otro día, se actualiza en este PR antes de fusionar; ante
// la duda, un día posterior (SDD §11).
export const AVISO_COOKIES_DESDE: string | null = '2026-12-14';

/**
 * Modo del aviso de cookies (SDD §9.1). `null` mientras dure la revisión de AdSense: sin
 * aviso, sin enlace en el pie, sin cookies nuevas y `POST /api/consentimiento` responde 404.
 * `'propio'` solo tras un rechazo, en el PR de activación. El modo `'tcf'` no existe hasta
 * la SDD 1.2 (§13). Cambiarlo exige un PR.
 */
export type AvisoModo = null | 'propio';
export const AVISO_MODO = 'propio' as AvisoModo;

/** Versión del aviso (SDD §9.3). Una `ctpv_consent` de versión anterior cuenta como ausente. */
export { CONSENTIMIENTO_VERSION } from './version-consentimiento';

/** Duración de `ctpv_consent` y `ctpv_vid`: 395 días, en segundos (SDD §9.3, P4). */
export const CONSENTIMIENTO_MAX_AGE_S = 395 * 24 * 60 * 60;

/** Tamaño máximo del cuerpo de `POST /api/consentimiento`, en bytes (SDD §9.3). */
export const MAX_CUERPO_CONSENTIMIENTO_BYTES = 256;

/**
 * Primer día local (`YYYY-MM-DD`, America/Costa_Rica) que el contador calcula (SDD 1.0.3 §10):
 * el día previsto del merge de la fase 1. El cron nunca escribe filas de días anteriores, que
 * por I-9 quedarían cerrados con ceros falsos para siempre. **Si el merge se hace otro día,
 * actualízalo en el mismo PR antes de fusionar; ante la duda, un día posterior.**
 */
export const CONTADOR_DESDE = '2026-12-09';

/** Único host que cuenta (T12). `www.` redirige por regla de zona. */
export const HOST_PRODUCCION = 'cuidatuperroviejo.com';

/** Desfase fijo de `America/Costa_Rica` (UTC−6, sin horario de verano). */
export const DESFASE_LOCAL_MS = 6 * 60 * 60 * 1000;

export const DIA_MS = 24 * 60 * 60 * 1000;

/** Detalle de eventos y personas: 395 días (P9). */
export const RETENCION_MS = 395 * DIA_MS;

/** Días completos que el cron recalcula hacia atrás (SDD §10). */
export const DIAS_RECALCULO = 35;

/** Ventana tras el fin de un periodo antes de cerrarlo (T9). */
export const CIERRE_TRAS_MS = 3 * DIA_MS;

/** Pausa que abre una visita nueva (SDD §3). */
export const PAUSA_VISITA_MS = 30 * 60 * 1000;

/** Vistas por persona y día a partir de las cuales se trata como bot (SDD §7, paso 8). */
export const TOPE_VISTAS_PERSONA = 300;

/** Tamaño máximo del cuerpo de `POST /api/visita`, en bytes (SDD §6 y §7). */
export const MAX_CUERPO_BYTES = 512;
