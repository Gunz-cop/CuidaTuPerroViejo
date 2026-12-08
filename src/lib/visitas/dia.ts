import { DESFASE_LOCAL_MS, DIA_MS } from './config';

/**
 * Días, semanas y meses locales de `America/Costa_Rica` (UTC−6 fijo, SDD §3).
 * Un día local va de las 06:00 UTC a las 06:00 UTC del día siguiente.
 */

export type TipoPeriodo = 'dia' | 'semana' | 'mes';

const DIA_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Día local (`YYYY-MM-DD`) de un instante en epoch ms: `fecha UTC de (ts − 6 h)`. */
export const diaLocal = (ts: number): string => new Date(ts - DESFASE_LOCAL_MS).toISOString().slice(0, 10);

/** Medianoche UTC del día `YYYY-MM-DD` como fecha de calendario (sin desfase). */
const utc = (dia: string): number => {
  if (!DIA_RE.test(dia)) throw new RangeError(`día inválido: ${dia}`);
  const ms = Date.parse(`${dia}T00:00:00Z`);
  if (Number.isNaN(ms)) throw new RangeError(`día inválido: ${dia}`);
  return ms;
};

const aDia = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Instante (epoch ms) en que empieza el día local: sus 00:00 locales = 06:00 UTC. */
export const inicioDiaTs = (dia: string): number => utc(dia) + DESFASE_LOCAL_MS;

export const sumarDias = (dia: string, n: number): string => aDia(utc(dia) + n * DIA_MS);

/** Lunes de la semana del día (semana de lunes a domingo, P6). */
export const inicioSemana = (dia: string): string => {
  const diaSemana = new Date(utc(dia)).getUTCDay(); // 0 = domingo
  return sumarDias(dia, -((diaSemana + 6) % 7));
};

export const inicioMes = (dia: string): string => `${dia.slice(0, 8)}01`;

export const inicioPeriodo = (tipo: TipoPeriodo, dia: string): string =>
  tipo === 'dia' ? dia : tipo === 'semana' ? inicioSemana(dia) : inicioMes(dia);

/** `inicio` del periodo siguiente: el fin del periodo, exclusivo (SDD §10). */
export const siguientePeriodo = (tipo: TipoPeriodo, inicio: string): string => {
  if (tipo === 'dia') return sumarDias(inicio, 1);
  if (tipo === 'semana') return sumarDias(inicio, 7);
  const fecha = new Date(utc(inicio));
  return aDia(Date.UTC(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, 1));
};

/** Fin del periodo como instante: las 00:00 locales del periodo siguiente (06:00 UTC). */
export const finPeriodoTs = (tipo: TipoPeriodo, inicio: string): number => inicioDiaTs(siguientePeriodo(tipo, inicio));
