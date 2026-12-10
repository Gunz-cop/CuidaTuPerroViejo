/**
 * Configuración del contador propio de visitas (SDD `docs/visitas/SDD.md`).
 */

/**
 * Día local (`YYYY-MM-DD`) desde el que el aviso de cookies está activo (SDD §11).
 * Vale `null` hasta que la fase 2 lo fije con el día de su despliegue. Mientras sea
 * `null`, el panel no muestra personas, visitas, personas nuevas ni aceptación.
 */
// Fase 2b (modo 'tcf'): día local PREVISTO del merge, que solo llega tras la aprobación de
// AdSense y los requisitos de la SDD §9.6. **Si el merge se hace otro día, se actualiza en este PR
// antes de fusionar; ante la duda, un día posterior** (SDD §11 y §9.6, «Versión y fecha»).
export const AVISO_COOKIES_DESDE: string | null = '2026-12-11';

/**
 * Modo del aviso de cookies (SDD §9.1). `null` mientras dure la revisión de AdSense: sin
 * aviso, sin enlace en el pie, sin cookies nuevas y `POST /api/consentimiento` responde 404.
 * `'propio'` solo tras un rechazo, en el PR B. `'tcf'` solo tras una aprobación, en la fase 2b
 * (§9.6): mensaje de Google en el EEE, el Reino Unido y Suiza, y aviso propio con dos categorías
 * en el resto. Cambiarlo exige un PR.
 */
export type AvisoModo = null | 'propio' | 'tcf';
export const AVISO_MODO = 'tcf' as AvisoModo;

/**
 * Variante C1-B (SDD §9.6, «Cargador»). Con `true`, `BaseLayout.astro` añade antes de la línea
 * de pausa la etiqueta de **recuperación de bloqueo de anuncios** de la cuenta («Ad blocking
 * recovery → Tagging»), copiada sin cambios en `CMP_ETIQUETA_PROPIA_HTML`. Activarla es un PR
 * pequeño, con auditoría, que incluye las políticas (§9.5) y la tabla «Cookies de Google».
 */
export const CMP_ETIQUETA_PROPIA = false as boolean;

/**
 * Marcador de la etiqueta de C1-B. El propietario no la ha entregado: vale `null`. La SDD no fija
 * su URL; vale la que entregue la cuenta. Con `CMP_ETIQUETA_PROPIA = true` y sin etiqueta, el
 * build falla (`etiquetaCmpPropia`).
 */
export const CMP_ETIQUETA_PROPIA_HTML = null as string | null;

/**
 * La etiqueta de C1-B que va en `<head>`, o `null` si la variante está apagada. Lanza un error,
 * que hace fallar el build, si la variante está activa sin etiqueta (SDD §9.6).
 */
export function etiquetaCmpPropia(activa: boolean = CMP_ETIQUETA_PROPIA, html: string | null = CMP_ETIQUETA_PROPIA_HTML): string | null {
  if (!activa) return null;
  if (!html || !html.trim()) throw new Error('CMP_ETIQUETA_PROPIA = true sin CMP_ETIQUETA_PROPIA_HTML: pega la etiqueta de recuperación de bloqueo de anuncios de la cuenta (SDD §9.6, C1-B)');
  return html;
}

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
