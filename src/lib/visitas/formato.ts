import type { Valor, Variacion } from './panel';

/** Presentación de los valores del panel de visitas. Sin lógica de negocio. */

const entero = new Intl.NumberFormat('es-CR', { maximumFractionDigits: 0 });
const pct = new Intl.NumberFormat('es-CR', { maximumFractionDigits: 0 });

export const numero = (n: number) => entero.format(n);

export function textoValor(v: Valor): string {
  if (v.tipo === 'numero') return numero(v.valor);
  if (v.tipo === 'porcentaje') return `${pct.format(v.valor)} %`;
  return v.texto;
}

export function textoVariacion(v: Variacion): string {
  if (v.tipo === 'texto') return v.texto;
  const redondo = Math.round(v.valor);
  if (redondo === 0) return '0 %';
  return `${redondo > 0 ? '+' : '−'}${pct.format(Math.abs(redondo))} %`;
}

export function signoVariacion(v: Variacion): 'sube' | 'baja' | 'neutra' {
  if (v.tipo === 'texto') return 'neutra';
  const redondo = Math.round(v.valor);
  return redondo > 0 ? 'sube' : redondo < 0 ? 'baja' : 'neutra';
}
