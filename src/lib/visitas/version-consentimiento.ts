/**
 * Versión del aviso (SDD §9.3). Vive en un módulo sin nada más para que el código del
 * navegador que la importa no arrastre el resto de `config.ts` (auditoría del PR #211, I2).
 * `config.ts` la reexporta: sigue siendo la constante de §13.
 */
export const CONSENTIMIENTO_VERSION = 1;
