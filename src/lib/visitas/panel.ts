import { AVISO_COOKIES_DESDE, CONTADOR_DESDE, DIA_MS } from './config';
import { diaLocal, inicioDiaTs, inicioMes, inicioSemana, siguientePeriodo, sumarDias } from './dia';

/**
 * Consultas y reglas del panel de visitas (SDD §10 y §11, fase 3). **Solo lectura:** ningún
 * SQL de este archivo escribe. Los periodos cerrados o provisionales salen de `resumenes` y
 * `desgloses`; los periodos en curso (hoy, semana y mes actuales) y los tramos «hasta la
 * misma hora» salen de `eventos`, que conserva 395 días.
 *
 * Las fechas de inicio del contador y del aviso de cookies llegan como opciones con los
 * valores de `config.ts` por defecto, para poder probarlas.
 */

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

/** Resultado de una consulta: un fallo nunca se convierte en 0 (I-4). */
export type Res<T> = { ok: true; valor: T } | { ok: false };

export interface OpcionesPanel {
  /** Instante de referencia (epoch ms). */
  ahora?: number;
  contadorDesde?: string;
  avisoCookiesDesde?: string | null;
}

interface Fechas { ahora: number; contadorDesde: string; avisoDesde: string | null }

const fechas = (o: OpcionesPanel = {}): Fechas => ({
  ahora: o.ahora ?? Date.now(),
  contadorDesde: o.contadorDesde ?? CONTADOR_DESDE,
  avisoDesde: o.avisoCookiesDesde === undefined ? AVISO_COOKIES_DESDE : o.avisoCookiesDesde,
});

/** Contadores de un periodo, con los nombres de la tabla `resumenes`. */
export interface Metricas {
  vistas: number;
  vistas_a: number;
  vistas_r: number;
  vistas_g: number;
  personas: number;
  visitas: number;
}

export interface Transparencia { bots_ua: number; bots_centro_datos: number; bots_tope: number; invalidos: number; dueno: number }

export interface FilaResumen extends Metricas, Transparencia {
  inicio: string;
  personas_nuevas: number;
  estado: 'provisional' | 'cerrado';
}

/** Un valor ya decidido para pintar: número, porcentaje o un rótulo que nunca es un 0 falso. */
export type Valor =
  | { tipo: 'numero'; valor: number }
  | { tipo: 'porcentaje'; valor: number }
  | { tipo: 'texto'; texto: string };

export type Variacion =
  | { tipo: 'porcentaje'; valor: number }
  | { tipo: 'texto'; texto: string };

// ---------------------------------------------------------------------------
// Rótulos (SDD §11)
// ---------------------------------------------------------------------------

export const TEXTO = {
  noDisponible: 'No disponible',
  antesContador: 'Antes del contador',
  sinBase: 'Sin base de comparación',
  sinCambio: 'Sin cambio',
  avisoPendiente: 'Disponible cuando se active el aviso de cookies',
  antesAviso: 'Antes del aviso de cookies',
  sinRespuestas: 'Sin respuestas al aviso',
} as const;

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «10 dic 2026». */
export const fechaCorta = (dia: string): string => `${Number(dia.slice(8, 10))} ${MESES[Number(dia.slice(5, 7)) - 1]} ${dia.slice(0, 4)}`;
/** «dic 2026». */
export const mesCorto = (inicio: string): string => `${MESES[Number(inicio.slice(5, 7)) - 1]} ${inicio.slice(0, 4)}`;

export const parcialContador = (contadorDesde: string) => `parcial: contador activo desde ${fechaCorta(contadorDesde)}`;
export const parcialAviso = (avisoDesde: string) => `parcial: aviso activo desde ${fechaCorta(avisoDesde)}`;

export type EstadoInicio = 'antes' | 'parcial' | 'completo';

/**
 * Periodo `[inicio, fin)` en días locales frente a `CONTADOR_DESDE`. Termina antes → «Antes del
 * contador»; lo contiene, incluido el propio día de inicio (el despliegue fue a mitad del día)
 * → parcial.
 */
export function estadoContador(inicio: string, fin: string, contadorDesde: string): EstadoInicio {
  if (fin <= contadorDesde) return 'antes';
  if (inicio <= contadorDesde) return 'parcial';
  return 'completo';
}

/**
 * Periodo frente a `AVISO_COOKIES_DESDE`: un periodo que termina antes es «antes»; uno que lo
 * contiene, **incluido el propio día de `AVISO_COOKIES_DESDE`**, es parcial, porque el aviso se
 * activa a mitad de ese día (SDD 1.1.5 §11, igual que `estadoContador`). `null` → pendiente.
 */
export function estadoAviso(inicio: string, fin: string, avisoDesde: string | null): EstadoInicio | 'pendiente' {
  if (avisoDesde === null) return 'pendiente';
  if (fin <= avisoDesde) return 'antes';
  if (inicio <= avisoDesde) return 'parcial';
  return 'completo';
}

/** Variación porcentual. Base cero → «Sin base de comparación», salvo que ambos sean cero. */
export function variacion(actual: number | null, base: number | null): Variacion {
  if (actual === null || base === null) return { tipo: 'texto', texto: TEXTO.noDisponible };
  if (base === 0) return { tipo: 'texto', texto: actual === 0 ? TEXTO.sinCambio : TEXTO.sinBase };
  return { tipo: 'porcentaje', valor: ((actual - base) / base) * 100 };
}

/** Aceptación = vistas_a / (vistas_a + vistas_r + vistas_g). Las vistas `'n'` no entran. */
export function aceptacion(m: Pick<Metricas, 'vistas_a' | 'vistas_r' | 'vistas_g'>): Valor {
  const respuestas = m.vistas_a + m.vistas_r + m.vistas_g;
  if (respuestas <= 0) return { tipo: 'texto', texto: TEXTO.sinRespuestas };
  return { tipo: 'porcentaje', valor: (m.vistas_a / respuestas) * 100 };
}

// ---------------------------------------------------------------------------
// Consultas
// ---------------------------------------------------------------------------

/** Tramo de instantes `[desde, hasta)` en epoch ms. */
export interface Tramo { desde: number; hasta: number }

const METRICAS_TRAMO = (i: number) => {
  const en = `ts >= ?${2 * i + 1} AND ts < ?${2 * i + 2}`;
  return [
    `COUNT(CASE WHEN ${en} AND clase = 'lector' THEN 1 END) AS t${i}_vistas`,
    `COUNT(CASE WHEN ${en} AND clase = 'lector' AND consent = 'a' THEN 1 END) AS t${i}_vistas_a`,
    `COUNT(CASE WHEN ${en} AND clase = 'lector' AND consent = 'r' THEN 1 END) AS t${i}_vistas_r`,
    `COUNT(CASE WHEN ${en} AND clase = 'lector' AND consent = 'g' THEN 1 END) AS t${i}_vistas_g`,
    `COUNT(DISTINCT CASE WHEN ${en} AND clase = 'lector' THEN vid END) AS t${i}_personas`,
    `COUNT(CASE WHEN ${en} AND clase = 'lector' AND vid IS NOT NULL AND visita_nueva = 1 THEN 1 END) AS t${i}_visitas`,
    `COUNT(CASE WHEN ${en} AND clase = 'bot' AND motivo = 'ua' THEN 1 END) AS t${i}_bots_ua`,
    `COUNT(CASE WHEN ${en} AND clase = 'bot' AND motivo = 'centro_datos' THEN 1 END) AS t${i}_bots_centro_datos`,
    `COUNT(CASE WHEN ${en} AND clase = 'bot' AND motivo = 'tope_persona' THEN 1 END) AS t${i}_bots_tope`,
    `COUNT(CASE WHEN ${en} AND clase = 'invalido' THEN 1 END) AS t${i}_invalidos`,
    `COUNT(CASE WHEN ${en} AND clase = 'dueno' THEN 1 END) AS t${i}_dueno`,
    `(SELECT COUNT(*) FROM personas WHERE primera_ts >= ?${2 * i + 1} AND primera_ts < ?${2 * i + 2}) AS t${i}_personas_nuevas`,
  ];
};

export type MetricasVivas = Metricas & Transparencia & { personas_nuevas: number };

/**
 * Métricas en vivo de varios tramos en **una** consulta sobre `eventos` (índice `eventos_ts`),
 * con las mismas definiciones que el cron usa para `resumenes`.
 */
export async function consultarTramos(db: D1Database, tramos: Tramo[]): Promise<MetricasVivas[]> {
  if (!tramos.length) return [];
  const desde = Math.min(...tramos.map((t) => t.desde));
  const hasta = Math.max(...tramos.map((t) => t.hasta));
  const n = tramos.length * 2;
  const sql = `SELECT ${tramos.flatMap((_, i) => METRICAS_TRAMO(i)).join(',\n  ')}
FROM eventos WHERE ts >= ?${n + 1} AND ts < ?${n + 2}`;
  const fila = await db.prepare(sql).bind(...tramos.flatMap((t) => [t.desde, t.hasta]), desde, hasta).first<Record<string, number>>();
  if (!fila) throw new Error('sin fila');
  const campos = ['vistas', 'vistas_a', 'vistas_r', 'vistas_g', 'personas', 'visitas', 'bots_ua', 'bots_centro_datos', 'bots_tope', 'invalidos', 'dueno', 'personas_nuevas'] as const;
  return tramos.map((_, i) => Object.fromEntries(campos.map((c) => [c, Number(fila[`t${i}_${c}`] ?? 0)])) as unknown as MetricasVivas);
}

const COLUMNAS_RESUMEN = `inicio, vistas, vistas_a, vistas_r, vistas_g, personas, personas_nuevas, visitas,
  bots_ua, bots_centro_datos, bots_tope, invalidos, dueno, estado`;

/** Resúmenes de un tipo con `inicio` en `[desde, hasta)`, indexados por `inicio`. */
export async function consultarResumenes(db: D1Database, tipo: 'dia' | 'mes', desde: string, hasta: string): Promise<Map<string, FilaResumen>> {
  const { results } = await db
    .prepare(`SELECT ${COLUMNAS_RESUMEN} FROM resumenes WHERE tipo = ?1 AND inicio >= ?2 AND inicio < ?3 ORDER BY inicio`)
    .bind(tipo, desde, hasta)
    .all<FilaResumen>();
  return new Map(results.map((f) => [f.inicio, f]));
}

const intentar = async <T>(fn: () => Promise<T>): Promise<Res<T>> => {
  try {
    return { ok: true, valor: await fn() };
  } catch (error) {
    console.error(JSON.stringify({ event: 'visitas_panel_error', message: (error instanceof Error ? error.message : String(error)).slice(0, 200) }));
    return { ok: false };
  }
};

// ---------------------------------------------------------------------------
// Tarjetas: hoy, ayer, esta semana y este mes (SDD §11)
// ---------------------------------------------------------------------------

export type IdTarjeta = 'hoy' | 'ayer' | 'semana' | 'mes';

export interface Tarjeta {
  diferencia?: number;
  id: IdTarjeta;
  titulo: string;
  /** «frente a …» completo, con su contracción («frente al mismo…»). */
  comparaCon: string;
  /** Periodo en días locales `[inicio, fin)`. */
  inicio: string;
  fin: string;
  enCurso: boolean;
  /** Rótulos de periodo parcial o de periodo anterior al contador. */
  notas: string[];
  vistas: Valor;
  personas: Valor;
  visitas: Valor;
  aceptacion: Valor;
  variacion: { vistas: Variacion; personas: Variacion; visitas: Variacion };
}

/** Los cuatro pares (actual, base) de las tarjetas. */
export function tramosTarjetas(ahora: number) {
  const hoy = diaLocal(ahora);
  const ayer = sumarDias(hoy, -1);
  const lunes = inicioSemana(hoy);
  const mes = inicioMes(hoy);
  const mesAnterior = inicioMes(sumarDias(mes, -1));
  const transcurridoMes = ahora - inicioDiaTs(mes);
  return {
    hoy, ayer, lunes, mes, mesAnterior,
    /** Hoy hasta ahora y ayer hasta la misma hora (UTC−6 fijo: sin cambios de hora). */
    hoy_: { desde: inicioDiaTs(hoy), hasta: ahora },
    hoyBase: { desde: inicioDiaTs(ayer), hasta: ahora - DIA_MS },
    semana: { desde: inicioDiaTs(lunes), hasta: ahora },
    semanaBase: { desde: inicioDiaTs(lunes) - 7 * DIA_MS, hasta: ahora - 7 * DIA_MS },
    mes_: { desde: inicioDiaTs(mes), hasta: ahora },
    /** El mismo tramo del mes anterior; si el anterior es más corto, se corta en su final. */
    mesBase: { desde: inicioDiaTs(mesAnterior), hasta: Math.min(inicioDiaTs(mesAnterior) + transcurridoMes, inicioDiaTs(mes)) },
  };
}

type Fuente = Res<Metricas | null>;

/**
 * Decide qué muestra una tarjeta. `actual` y `base` son las métricas (o `null` si el periodo
 * no tiene fila de resumen; `ok: false` si la consulta falló).
 */
export function construirTarjeta(
  def: { id: IdTarjeta; titulo: string; comparaCon: string; inicio: string; fin: string; baseInicio: string; baseFin: string; enCurso: boolean },
  actual: Fuente,
  base: Fuente,
  f: Pick<Fechas, 'contadorDesde' | 'avisoDesde'>,
): Tarjeta {
  const notas: string[] = [];
  const contador = estadoContador(def.inicio, def.fin, f.contadorDesde);
  const aviso = estadoAviso(def.inicio, def.fin, f.avisoDesde);
  const baseContador = estadoContador(def.baseInicio, def.baseFin, f.contadorDesde);
  const baseAviso = estadoAviso(def.baseInicio, def.baseFin, f.avisoDesde);
  const texto = (t: string): Valor => ({ tipo: 'texto', texto: t });
  const sinBase: Variacion = { tipo: 'texto', texto: TEXTO.sinBase };

  if (contador === 'antes') {
    const v = texto(TEXTO.antesContador);
    const sinComparar: Variacion = { tipo: 'texto', texto: TEXTO.antesContador };
    return { ...def, notas, vistas: v, personas: v, visitas: v, aceptacion: v, variacion: { vistas: sinComparar, personas: sinComparar, visitas: sinComparar } };
  }
  if (contador === 'parcial') notas.push(parcialContador(f.contadorDesde));
  if (aviso === 'parcial' && f.avisoDesde) notas.push(parcialAviso(f.avisoDesde));

  const m = actual.ok ? actual.valor : null;
  const b = base.ok && baseContador === 'completo' ? base.valor : null;
  const vistas: Valor = m ? { tipo: 'numero', valor: m.vistas } : texto(TEXTO.noDisponible);

  // Personas, visitas y aceptación dependen del aviso de cookies (I-6, SDD §11).
  const textoAviso = aviso === 'pendiente' ? TEXTO.avisoPendiente : aviso === 'antes' ? TEXTO.antesAviso : null;
  const personas: Valor = textoAviso ? texto(textoAviso) : m ? { tipo: 'numero', valor: m.personas } : texto(TEXTO.noDisponible);
  const visitas: Valor = textoAviso ? texto(textoAviso) : m ? { tipo: 'numero', valor: m.visitas } : texto(TEXTO.noDisponible);
  const acept: Valor = textoAviso ? texto(textoAviso) : m ? aceptacion(m) : texto(TEXTO.noDisponible);

  const varVistas = !m ? variacion(null, null) : baseContador !== 'completo' ? sinBase : !base.ok || !b ? variacion(m.vistas, null) : variacion(m.vistas, b.vistas);
  const varPersonas = (campo: 'personas' | 'visitas'): Variacion => {
    if (textoAviso) return { tipo: 'texto', texto: textoAviso };
    if (!m) return variacion(null, null);
    if (baseContador !== 'completo' || baseAviso !== 'completo') return sinBase;
    return b ? variacion(m[campo], b[campo]) : variacion(m[campo], null);
  };
  return { ...def, diferencia: m && b ? m.vistas - b.vistas : undefined, notas, vistas, personas, visitas, aceptacion: acept, variacion: { vistas: varVistas, personas: varPersonas('personas'), visitas: varPersonas('visitas') } };
}

export interface DatosTarjetas { tarjetas: Tarjeta[]; mesEnCurso: Res<MetricasVivas>; hoyEnCurso: Res<MetricasVivas> }

/**
 * Tarjetas a partir de las métricas vivas (6 tramos) y de los resúmenes diarios de ayer y del
 * mismo día de la semana anterior.
 */
export function armarTarjetas(vivas: Res<MetricasVivas[]>, dias: Res<Map<string, FilaResumen>>, f: Fechas): Tarjeta[] {
  const t = tramosTarjetas(f.ahora);
  const viva = (i: number): Fuente => (vivas.ok ? { ok: true, valor: vivas.valor[i] } : { ok: false });
  const dia = (d: string): Fuente => (dias.ok ? { ok: true, valor: dias.valor.get(d) ?? null } : { ok: false });
  const ayerBase = sumarDias(t.ayer, -7);
  return [
    construirTarjeta({ id: 'hoy', titulo: 'Hoy', comparaCon: 'frente a ayer hasta la misma hora', inicio: t.hoy, fin: sumarDias(t.hoy, 1), baseInicio: t.ayer, baseFin: t.hoy, enCurso: true }, viva(0), viva(1), f),
    construirTarjeta({ id: 'ayer', titulo: 'Ayer', comparaCon: 'frente al mismo día de la semana anterior', inicio: t.ayer, fin: t.hoy, baseInicio: ayerBase, baseFin: sumarDias(ayerBase, 1), enCurso: false }, dia(t.ayer), dia(ayerBase), f),
    construirTarjeta({ id: 'semana', titulo: 'Esta semana', comparaCon: 'frente a la semana anterior, de lunes a la misma hora', inicio: t.lunes, fin: sumarDias(t.lunes, 7), baseInicio: sumarDias(t.lunes, -7), baseFin: t.lunes, enCurso: true }, viva(2), viva(3), f),
    construirTarjeta({ id: 'mes', titulo: 'Este mes', comparaCon: 'frente al mismo tramo del mes anterior', inicio: t.mes, fin: siguientePeriodo('mes', t.mes), baseInicio: t.mesAnterior, baseFin: t.mes, enCurso: true }, viva(4), viva(5), f),
  ];
}

const tramosDeTarjetas = (ahora: number): Tramo[] => {
  const t = tramosTarjetas(ahora);
  return [t.hoy_, t.hoyBase, t.semana, t.semanaBase, t.mes_, t.mesBase];
};

/** Lo que necesita la portada `/admin`: dos consultas. */
export async function cargarTarjetas(db: D1Database | undefined, opciones: OpcionesPanel = {}): Promise<Tarjeta[]> {
  const f = fechas(opciones);
  const sinBase = { ok: false } as const;
  if (!db) return armarTarjetas(sinBase, sinBase, f);
  const t = tramosTarjetas(f.ahora);
  const [vivas, dias] = await Promise.all([
    intentar(() => consultarTramos(db, tramosDeTarjetas(f.ahora))),
    intentar(() => consultarResumenes(db, 'dia', sumarDias(t.ayer, -7), t.hoy)),
  ]);
  return armarTarjetas(vivas, dias, f);
}

// ---------------------------------------------------------------------------
// Serie diaria (30 o 90 días) con «últimos 7 días»
// ---------------------------------------------------------------------------

export type EstadoDia = 'cerrado' | 'provisional' | 'en_curso' | 'sin_dato';

export interface PuntoDia {
  dia: string;
  /** Páginas vistas; `null` si no hay fila de resumen o la consulta falló. */
  vistas: number | null;
  estado: EstadoDia;
  /** Media de los 7 días completos que acaban en este; `null` si falta alguno. */
  media7: number | null;
}

export function serieDiaria(
  dias: Res<Map<string, FilaResumen>>,
  hoyVivo: Res<MetricasVivas>,
  ahora: number,
  n: number,
  contadorDesde: string,
): PuntoDia[] {
  const hoy = diaLocal(ahora);
  let desde = sumarDias(hoy, -(n - 1));
  if (desde < contadorDesde) desde = contadorDesde; // nunca se dibujan días anteriores al contador
  const puntos: PuntoDia[] = [];
  for (let d = desde; d <= hoy; d = sumarDias(d, 1)) {
    if (d === hoy) {
      puntos.push({ dia: d, vistas: hoyVivo.ok ? hoyVivo.valor.vistas : null, estado: 'en_curso', media7: null });
      continue;
    }
    const fila = dias.ok ? dias.valor.get(d) : undefined;
    puntos.push({ dia: d, vistas: fila ? fila.vistas : null, estado: fila ? fila.estado : 'sin_dato', media7: null });
  }
  // La media necesita los 7 días completos; el día en curso no entra.
  const valores = new Map(puntos.filter((p) => p.estado !== 'en_curso').map((p) => [p.dia, p.vistas]));
  if (dias.ok) for (const [d, fila] of dias.valor) if (!valores.has(d) && d >= contadorDesde && d < hoy) valores.set(d, fila.vistas);
  for (const p of puntos) {
    if (p.estado === 'en_curso') continue;
    let suma = 0;
    let completo = true;
    for (let k = 0; k < 7; k += 1) {
      const d = sumarDias(p.dia, -k);
      const v = d < contadorDesde ? null : valores.get(d);
      if (v === null || v === undefined) { completo = false; break; }
      suma += v;
    }
    p.media7 = completo && estadoContador(sumarDias(p.dia, -6), sumarDias(p.dia, 1), contadorDesde) === 'completo' ? suma / 7 : null;
  }
  return puntos;
}

/**
 * «Últimos 7 días completos»: suma de los 7 días cerrados o provisionales más recientes (sin
 * hoy). `null` si falta alguno. Si entra el día de `CONTADOR_DESDE`, que es parcial, lleva su nota.
 */
export function ultimos7Completos(puntos: PuntoDia[], contadorDesde: string): { suma: number | null; nota: string | null } {
  const ultimos = puntos.filter((d) => d.estado !== 'en_curso').slice(-7);
  const suma = ultimos.length === 7 && ultimos.every((d) => d.vistas !== null) ? ultimos.reduce((s, d) => s + (d.vistas ?? 0), 0) : null;
  return { suma, nota: suma !== null && ultimos.some((d) => d.dia === contadorDesde) ? parcialContador(contadorDesde) : null };
}

// ---------------------------------------------------------------------------
// Últimos 28 días frente a los 28 anteriores
// ---------------------------------------------------------------------------

export interface Comparacion28 {
  actual: Valor;
  base: Valor;
  variacion: Variacion;
  notas: string[];
  desde: string;
  hasta: string;
  baseDesde: string;
  baseHasta: string;
}

/** Días completos: `[hoy−28, hoy)` frente a `[hoy−56, hoy−28)`, desde los resúmenes diarios. */
export function comparar28(dias: Res<Map<string, FilaResumen>>, ahora: number, contadorDesde: string): Comparacion28 {
  const hoy = diaLocal(ahora);
  const desde = sumarDias(hoy, -28);
  const baseDesde = sumarDias(hoy, -56);
  const rango = { desde, hasta: sumarDias(hoy, -1), baseDesde, baseHasta: sumarDias(desde, -1) };
  const suma = (inicio: string, fin: string): Valor => {
    if (!dias.ok) return { tipo: 'texto', texto: TEXTO.noDisponible };
    const estado = estadoContador(inicio, fin, contadorDesde);
    if (estado === 'antes') return { tipo: 'texto', texto: TEXTO.antesContador };
    let total = 0;
    for (let d = inicio < contadorDesde ? contadorDesde : inicio; d < fin; d = sumarDias(d, 1)) {
      const fila = dias.valor.get(d);
      if (!fila) return { tipo: 'texto', texto: TEXTO.noDisponible }; // un día sin fila: no se suma como 0
      total += fila.vistas;
    }
    return { tipo: 'numero', valor: total };
  };
  const actual = suma(desde, hoy);
  const base = suma(baseDesde, desde);
  const notas = estadoContador(desde, hoy, contadorDesde) === 'parcial' ? [parcialContador(contadorDesde)] : [];
  const baseCompleta = estadoContador(baseDesde, desde, contadorDesde) === 'completo';
  let v: Variacion;
  if (actual.tipo !== 'numero') v = { tipo: 'texto', texto: actual.tipo === 'texto' ? actual.texto : TEXTO.noDisponible };
  else if (!baseCompleta) v = { tipo: 'texto', texto: TEXTO.sinBase };
  else v = variacion(actual.valor, base.tipo === 'numero' ? base.valor : null);
  return { actual, base: baseCompleta ? base : { tipo: 'texto', texto: base.tipo === 'texto' && base.texto === TEXTO.antesContador ? TEXTO.antesContador : TEXTO.sinBase }, variacion: v, notas, ...rango };
}

// ---------------------------------------------------------------------------
// Meses: histórico completo, personas nuevas y recurrentes
// ---------------------------------------------------------------------------

export interface PuntoMes {
  inicio: string;
  vistas: number | null;
  /** `cerrado`, `provisional`, `en_curso` (mes actual, en vivo) o `sin_dato`. */
  estado: EstadoDia;
  parcial: boolean;
  personas: Valor;
  nuevas: Valor;
  recurrentes: Valor;
  aceptacion: Valor;
  notas: string[];
  fila: (Metricas & Transparencia & { personas_nuevas: number }) | null;
}

export function serieMensual(meses: Res<Map<string, FilaResumen>>, mesVivo: Res<MetricasVivas>, f: Fechas): PuntoMes[] {
  const actual = inicioMes(diaLocal(f.ahora));
  const primero = inicioMes(f.contadorDesde);
  const puntos: PuntoMes[] = [];
  for (let m = primero; m <= actual; m = siguientePeriodo('mes', m)) {
    const fin = siguientePeriodo('mes', m);
    const fila = m === actual ? (mesVivo.ok ? mesVivo.valor : null) : meses.ok ? meses.valor.get(m) ?? null : null;
    const estado: EstadoDia = m === actual ? 'en_curso' : fila ? (fila as FilaResumen).estado : 'sin_dato';
    const parcial = estadoContador(m, fin, f.contadorDesde) === 'parcial';
    const aviso = estadoAviso(m, fin, f.avisoDesde);
    const notas = parcial ? [parcialContador(f.contadorDesde)] : [];
    if (aviso === 'parcial' && f.avisoDesde) notas.push(parcialAviso(f.avisoDesde));
    const textoAviso = aviso === 'pendiente' ? TEXTO.avisoPendiente : aviso === 'antes' ? TEXTO.antesAviso : null;
    const t = (texto: string): Valor => ({ tipo: 'texto', texto });
    const num = (valor: number): Valor => ({ tipo: 'numero', valor });
    const sin = t(TEXTO.noDisponible);
    puntos.push({
      inicio: m,
      vistas: fila ? fila.vistas : null,
      estado,
      parcial,
      personas: textoAviso ? t(textoAviso) : fila ? num(fila.personas) : sin,
      nuevas: textoAviso ? t(textoAviso) : fila ? num(fila.personas_nuevas) : sin,
      // Recurrentes: personas del mes que ya existían antes. Nunca negativo: si el upsert de la
      // persona se aplicó pero su evento no llegó a guardarse (son dos sentencias en la fase 1),
      // `personas_nuevas` (de `personas.primera_ts`) puede superar a `personas` (de `eventos`).
      recurrentes: textoAviso ? t(textoAviso) : fila ? num(Math.max(0, fila.personas - fila.personas_nuevas)) : sin,
      aceptacion: textoAviso ? t(textoAviso) : fila ? aceptacion(fila) : sin,
      notas,
      fila,
    });
  }
  return puntos;
}

// ---------------------------------------------------------------------------
// Desgloses top 10 con «Otros»
// ---------------------------------------------------------------------------

export const DIMENSIONES_PANEL = ['ruta', 'ref_tipo', 'ref_host', 'pais', 'dispositivo', 'navegador'] as const;
export type DimensionPanel = (typeof DIMENSIONES_PANEL)[number];
export const OTROS = 'Otros';
const TOP = 10;

export interface FilaDesglose { valor: string; vistas: number }
export type Desgloses = Record<DimensionPanel, FilaDesglose[]>;

/** Top 10 por vistas; el resto (incluido el `(otros)` que guarda el cron) se suma en «Otros». */
export function top10(filas: FilaDesglose[], limite = TOP): FilaDesglose[] {
  const propias = filas.filter((f) => f.valor !== '(otros)').sort((a, b) => b.vistas - a.vistas || a.valor.localeCompare(b.valor));
  const resto = propias.slice(limite).reduce((s, f) => s + f.vistas, 0) + filas.filter((f) => f.valor === '(otros)').reduce((s, f) => s + f.vistas, 0);
  return resto > 0 ? [...propias.slice(0, limite), { valor: OTROS, vistas: resto }] : propias.slice(0, limite);
}

const agrupar = (filas: { dimension: string; valor: string; vistas: number }[], limite = TOP): Desgloses => {
  const salida = Object.fromEntries(DIMENSIONES_PANEL.map((d) => [d, [] as FilaDesglose[]])) as Desgloses;
  for (const f of filas) if (f.dimension in salida) salida[f.dimension as DimensionPanel].push({ valor: f.valor, vistas: Number(f.vistas) });
  for (const d of DIMENSIONES_PANEL) salida[d] = top10(salida[d], limite);
  return salida;
};

/**
 * Desgloses en vivo del mes en curso, en una consulta y un solo recorrido de `eventos`. Cada
 * evento se multiplica por las seis dimensiones con `json_each`; no se usa `UNION ALL` porque
 * D1 limita los términos de un SELECT compuesto («too many terms in compound SELECT»).
 */
export async function desglosesVivos(db: D1Database, tramo: Tramo, limite = TOP): Promise<Desgloses> {
  const sql = `SELECT d.value AS dimension, CASE d.value ${DIMENSIONES_PANEL.map((x) => `WHEN '${x}' THEN e.${x}`).join(' ')} END AS valor, COUNT(*) AS vistas
FROM eventos e, json_each('${JSON.stringify(DIMENSIONES_PANEL)}') d
WHERE e.ts >= ?1 AND e.ts < ?2 AND e.clase = 'lector'
GROUP BY dimension, valor
HAVING valor IS NOT NULL`;
  const { results } = await db.prepare(sql).bind(tramo.desde, tramo.hasta).all<{ dimension: string; valor: string; vistas: number }>();
  return agrupar(results, limite);
}

/** Desgloses guardados por el cron para un mes cerrado o provisional. */
export async function desglosesGuardados(db: D1Database, mes: string, limite = TOP): Promise<Desgloses> {
  const { results } = await db
    .prepare(`SELECT dimension, valor, vistas FROM desgloses WHERE tipo = 'mes' AND inicio = ?1`)
    .bind(mes)
    .all<{ dimension: string; valor: string; vistas: number }>();
  return agrupar(results, limite);
}

// ---------------------------------------------------------------------------
// Los días guardados ya pueden contener «(otros)». Nunca se redistribuyen esas vistas.
async function desgloseRango(db: D1Database, inicio: string, fin: string, hoy: string, ahora: number, limite: number) {
  const { results } = await db.prepare(`SELECT dimension, valor, SUM(vistas) AS vistas FROM desgloses
    WHERE tipo = 'dia' AND inicio >= ?1 AND inicio <= ?2 AND inicio < ?3 GROUP BY dimension, valor`)
    .bind(inicio, fin, hoy).all<{dimension: string; valor: string; vistas: number}>();
  if (fin === hoy) {
    const vivo = await desglosesVivos(db, { desde: inicioDiaTs(hoy), hasta: ahora }, Infinity);
    for (const dimension of DIMENSIONES_PANEL) {
      const previos = new Map(results.filter(r => r.dimension === dimension).map(r => [r.valor, r]));
      for (const fila of vivo[dimension]) {
        const previa = previos.get(fila.valor);
        if (previa) previa.vistas += fila.vistas;
        else results.push({ dimension, ...fila });
      }
    }
  }
  return agrupar(results, limite);
}

// Panel completo
// ---------------------------------------------------------------------------

export interface DatosPanel {
  ahora: number;
  hoy: string;
  contadorDesde: string;
  avisoDesde: string | null;
  sinBase: boolean;
  tarjetas: Tarjeta[];
  dias: PuntoDia[];
  ventana: number;
  limite: number;
  rango: boolean;
  errorRango: boolean;
  pendientes: boolean;
  recientes: PuntoDia[];
  anual: { actual: number | null; anterior: number | null; fin: string };
  comparacion28: Comparacion28;
  meses: PuntoMes[];
  /** Mes elegido para desgloses y transparencia. */
  mesDesglose: string;
  mesesDisponibles: string[];
  desgloses: Res<Desgloses>;
  /** Transparencia del mes elegido; `null` si ese mes no tiene fila. */
  transparencia: Res<(Transparencia & { vistas: number }) | null>;
  avisoMes: EstadoInicio | 'pendiente';
}

const MES_RE = /^\d{4}-\d{2}$/;

/**
 * Todo `/admin/visitas` en hasta seis consultas D1: tramos vivos, resúmenes diarios (98 días),
 * resúmenes mensuales (histórico) y desgloses del mes elegido.
 */
export async function cargarPanel(
  db: D1Database | undefined,
  parametros: { ventana?: string | null; mes?: string | null; desde?: string | null; hasta?: string | null; limite?: string | null } = {},
  opciones: OpcionesPanel = {},
): Promise<DatosPanel> {
  const f = fechas(opciones);
  const hoy = diaLocal(f.ahora);
  const t = tramosTarjetas(f.ahora);
  const limite = [25, 50, 0].includes(Number(parametros.limite ?? 10)) && parametros.limite ? Number(parametros.limite) : TOP;
  const maxFilas = limite || Infinity;
  const { desde, hasta } = parametros;
  const valida = (d: string) => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && sumarDias(d, 0) === d;
  const personalizado = desde && hasta && valida(desde) && valida(hasta) && desde >= f.contadorDesde &&
    hasta <= hoy && desde <= hasta && hasta <= sumarDias(desde, 365);
  const errorRango = !!(desde || hasta) && !personalizado;
  const ventana = personalizado ? 1 + (inicioDiaTs(hasta) - inicioDiaTs(desde)) / DIA_MS :
    [7, 14, 30, 90].includes(Number(parametros.ventana)) ? Number(parametros.ventana) : 30;
  const rango = !parametros.mes && (!!personalizado || [7,14,30,90].includes(Number(parametros.ventana)) && !errorRango);
  const fin = personalizado ? hasta : hoy;
  const inicio = personalizado ? desde : [f.contadorDesde, sumarDias(fin, 1 - ventana)].sort()[1];
  const anio = Number(hoy.slice(0, 4));
  const enero = anio + '-01-01';
  const anterior = (anio - 1) + '-01-01';
  // Compara días completos, hasta ayer. El 29 de febrero no existe todos los años.
  const corte = (anio - 1) + hoy.slice(4);
  const finAnterior = valida(corte) ? corte : (anio - 1) + '-03-01';
  const consultarSerie = async (base: D1Database) => {
    const inicial = [sumarDias(hoy, -98), sumarDias(inicio, -7)].sort()[0];
    const datos = await consultarResumenes(base, 'dia', inicial, hoy);
    return datos;
  };
  const mesActual = t.mes;
  const primerMes = inicioMes(f.contadorDesde);
  const pedido = parametros.mes && MES_RE.test(parametros.mes) && valida(parametros.mes+'-01') ? `${parametros.mes}-01` : mesActual;
  const mesDesglose = pedido >= primerMes && pedido <= mesActual ? pedido : mesActual;

  const fallo = { ok: false } as const;
  const [vivas, dias, meses, desgloses, anual] = db
    ? await Promise.all([
      intentar(() => consultarTramos(db, tramosDeTarjetas(f.ahora))),
      // 90 días de gráfico + 7 de media, y los 56 de la comparación caben en 98.
      intentar(() => consultarSerie(db)),
      intentar(() => consultarResumenes(db, 'mes', primerMes, mesActual)),
      intentar(() => rango ? desgloseRango(db, inicio, fin, hoy, f.ahora, maxFilas) :
        (mesDesglose === mesActual ? desglosesVivos(db, t.mes_, maxFilas) : desglosesGuardados(db, mesDesglose, maxFilas))),
      intentar(() => consultarResumenes(db, 'dia', anterior, hoy)),
    ])
    : [fallo, fallo, fallo, fallo, fallo];

  const hoyVivo: Res<MetricasVivas> = vivas.ok ? { ok: true, valor: vivas.valor[0] } : fallo;
  const mesVivo: Res<MetricasVivas> = vivas.ok ? { ok: true, valor: vivas.valor[4] } : fallo;
  const serieMeses = serieMensual(meses, mesVivo, f);
  const elegido = serieMeses.find((m) => m.inicio === mesDesglose);
  const fuenteTransparencia = mesDesglose === mesActual ? vivas.ok : meses.ok;
  // Un mes sin fila de resumen no tiene desgloses fiables: «No disponible», no una lista vacía.
  const suma = (a: string, z: string) => {
    if (!anual.ok || a >= z) return null;
    let total = 0;
    for (let d = a; d < z; d = sumarDias(d, 1)) {
      const fila = anual.valor.get(d);
      if (!fila) return null;
      total += fila.vistas;
    }
    return total;
  };
  const recientes = serieDiaria(dias, hoyVivo, f.ahora, 31, f.contadorDesde);
  const serie = serieDiaria(dias, hoyVivo, f.ahora, ventana + (inicioDiaTs(hoy) - inicioDiaTs(fin)) / DIA_MS, f.contadorDesde).filter(d => d.dia <= fin);
  const sinFila = rango ? serie.some(d => d.vistas === null) : mesDesglose !== mesActual && meses.ok && !meses.valor.has(mesDesglose);

  return {
    ahora: f.ahora,
    hoy,
    contadorDesde: f.contadorDesde,
    avisoDesde: f.avisoDesde,
    sinBase: !db,
    tarjetas: armarTarjetas(vivas, dias, f),
    dias: serie, recientes, limite, rango, errorRango,
    pendientes: dias.ok && !dias.valor.has(t.ayer) && t.ayer >= f.contadorDesde,
    anual: { actual: suma(enero < f.contadorDesde ? f.contadorDesde : enero, hoy),
      anterior: anterior > f.contadorDesde ? suma(anterior, finAnterior) : null, fin: t.ayer },
    ventana,
    comparacion28: comparar28(dias, f.ahora, f.contadorDesde),
    meses: serieMeses,
    mesDesglose,
    mesesDisponibles: serieMeses.map((m) => m.inicio).reverse(),
    desgloses: sinFila ? fallo : desgloses,
    transparencia: fuenteTransparencia ? { ok: true, valor: elegido?.fila ?? null } : fallo,
    avisoMes: estadoAviso(mesDesglose, siguientePeriodo('mes', mesDesglose), f.avisoDesde),
  };
}
