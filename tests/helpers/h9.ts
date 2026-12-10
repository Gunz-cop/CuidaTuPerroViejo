// H9 del modo 'tcf' (docs/visitas/SDD.md §9.4 y §9.6), como función pura para poder probarla con
// HTML sintético (los dos valores de CMP_ETIQUETA_PROPIA) y con cada HTML real de dist/.
import { createHash } from 'node:crypto';
import type { AvisoModo } from '../../src/lib/visitas/config';

/** El cargador tal como sale en dist/ (Astro quita `is:inline`). Idéntico al de `main`. */
export const CARGADOR_DIST = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>';
export const PAUSA_CODIGO = '(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;';
export const PAUSA_DIST = `<script>${PAUSA_CODIGO}</script>`;
/** Hash de la línea de pausa en la CSP Report-Only. */
export const PAUSA_HASH = `sha256-${createHash('sha256').update(PAUSA_CODIGO).digest('base64')}`;

const cuenta = (texto: string, trozo: string) => texto.split(trozo).length - 1;

/** Problemas de H9 en un HTML compilado; vacío si cumple. */
export function problemasH9(html: string, { modo, etiqueta }: { modo: AvisoModo; etiqueta: string | null }): string[] {
  const p: string[] = [];
  const cabeza = html.slice(0, html.indexOf('</head>'));
  if (cuenta(html, CARGADOR_DIST) !== 1) p.push(`cargador ×${cuenta(html, CARGADOR_DIST)}`);
  if (!cabeza.includes(CARGADOR_DIST)) p.push('cargador fuera de <head>');
  if (modo === 'tcf') {
    if (cuenta(html, PAUSA_DIST) !== 1) p.push(`línea de pausa ×${cuenta(html, PAUSA_DIST)}`);
    if (cuenta(html, 'pauseAdRequests') !== 1) p.push('pauseAdRequests fuera de la línea de pausa');
    // La línea de pausa precede exactamente al cargador; con C1-B, la etiqueta de la cuenta va antes.
    if (!cabeza.includes(`${etiqueta ?? ''}${PAUSA_DIST}${CARGADOR_DIST}`)) p.push(etiqueta ? 'etiqueta C1-B + pausa + cargador no contiguos' : 'pausa no inmediatamente antes del cargador');
    if (etiqueta && cuenta(html, etiqueta) !== 1) p.push(`etiqueta C1-B ×${cuenta(html, etiqueta)}`);
    if (!etiqueta && /fundingchoicesmessages\.google\.com|googlefcPresent/.test(html)) p.push('etiqueta C1-B sin CMP_ETIQUETA_PROPIA');
  } else if (/pauseAdRequests/.test(html)) p.push('línea de pausa fuera del modo tcf');
  return p;
}
