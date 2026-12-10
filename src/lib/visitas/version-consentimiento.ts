/**
 * Versión del aviso (SDD §9.3). Vive en un módulo sin nada más para que el código del
 * navegador que la importa no arrastre el resto de `config.ts` (auditoría del PR #211, I2).
 * `config.ts` la reexporta: sigue siendo la constante de §13.
 */
// `1` con los modos `null` y `'propio'`; `2` con el modo `'tcf'` viniendo de `null` (SDD §9.6,
// «Versión y fecha»). Un segundo intento de la 2b tras revertirla usaría `3`.
export const CONSENTIMIENTO_VERSION = 2;
