import { CIERRE_TRAS_MS, CONTADOR_DESDE, DIAS_RECALCULO, RETENCION_MS } from './config';
import { diaLocal, finPeriodoTs, inicioDiaTs, inicioMes, inicioSemana, siguientePeriodo, sumarDias, type TipoPeriodo } from './dia';

/**
 * `visitasCron` (SDD §10): recalcula, cierra y purga. Se ejecuta a diario a las 08:00
 * UTC (02:00 locales) desde el `scheduled` compuesto de `src/worker.ts`.
 */

export interface Periodo { tipo: TipoPeriodo; inicio: string }

export const DIMENSIONES = ['ruta', 'ref_tipo', 'ref_host', 'pais', 'dispositivo', 'navegador'] as const;
const TOP_DESGLOSE = 50;

const CERRADO = `EXISTS (SELECT 1 FROM resumenes WHERE tipo = ?1 AND inicio = ?2 AND estado = 'cerrado')`;

/**
 * Resumen de un periodo. Un periodo sin eventos recibe igualmente su fila con ceros:
 * una agregación sin GROUP BY devuelve siempre una fila (SDD §10, F2).
 * `WHERE true` es obligatorio en SQLite con `INSERT … SELECT … ON CONFLICT`, y el
 * `WHERE` del `DO UPDATE` evita que el trigger de I-9 aborte al tocar un periodo cerrado.
 */
const RESUMEN = `INSERT INTO resumenes (tipo, inicio, vistas, vistas_a, vistas_r, vistas_g, vistas_n, personas, personas_nuevas,
  visitas, bots_ua, bots_centro_datos, bots_tope, invalidos, dueno, estado, calculado_ts)
SELECT ?1, ?2,
  COUNT(CASE WHEN clase = 'lector' THEN 1 END),
  COUNT(CASE WHEN clase = 'lector' AND consent = 'a' THEN 1 END),
  COUNT(CASE WHEN clase = 'lector' AND consent = 'r' THEN 1 END),
  COUNT(CASE WHEN clase = 'lector' AND consent = 'g' THEN 1 END),
  COUNT(CASE WHEN clase = 'lector' AND consent = 'n' THEN 1 END),
  COUNT(DISTINCT CASE WHEN clase = 'lector' THEN vid END),
  (SELECT COUNT(*) FROM personas WHERE primera_ts >= ?4 AND primera_ts < ?5),
  COUNT(CASE WHEN clase = 'lector' AND vid IS NOT NULL AND visita_nueva = 1 THEN 1 END),
  COUNT(CASE WHEN clase = 'bot' AND motivo = 'ua' THEN 1 END),
  COUNT(CASE WHEN clase = 'bot' AND motivo = 'centro_datos' THEN 1 END),
  COUNT(CASE WHEN clase = 'bot' AND motivo = 'tope_persona' THEN 1 END),
  COUNT(CASE WHEN clase = 'invalido' THEN 1 END),
  COUNT(CASE WHEN clase = 'dueno' THEN 1 END),
  'provisional', ?6
FROM eventos
WHERE true AND dia >= ?2 AND dia < ?3
ON CONFLICT (tipo, inicio) DO UPDATE SET
  vistas = excluded.vistas, vistas_a = excluded.vistas_a, vistas_r = excluded.vistas_r, vistas_g = excluded.vistas_g,
  vistas_n = excluded.vistas_n, personas = excluded.personas, personas_nuevas = excluded.personas_nuevas,
  visitas = excluded.visitas, bots_ua = excluded.bots_ua, bots_centro_datos = excluded.bots_centro_datos,
  bots_tope = excluded.bots_tope, invalidos = excluded.invalidos, dueno = excluded.dueno,
  calculado_ts = excluded.calculado_ts
WHERE resumenes.estado = 'provisional'`;

/** Los desgloses de un periodo cerrado se omiten antes de escribir (SDD §5 y §10). */
const BORRAR_DESGLOSES = `DELETE FROM desgloses WHERE tipo = ?1 AND inicio = ?2 AND NOT ${CERRADO}`;

/** Top 50 por vistas de lectores; el resto se agrupa en «(otros)». Los valores NULL no forman parte del desglose. */
const desglose = (dimension: (typeof DIMENSIONES)[number]) => `WITH base AS (
  SELECT ${dimension} AS valor, vid FROM eventos
  WHERE dia >= ?2 AND dia < ?3 AND clase = 'lector' AND ${dimension} IS NOT NULL AND NOT ${CERRADO}
), orden AS (
  SELECT valor, ROW_NUMBER() OVER (ORDER BY COUNT(*) DESC, valor) AS puesto FROM base GROUP BY valor
)
INSERT INTO desgloses (tipo, inicio, dimension, valor, vistas, personas)
SELECT ?1, ?2, '${dimension}', CASE WHEN orden.puesto <= ${TOP_DESGLOSE} THEN base.valor ELSE '(otros)' END AS agrupado,
  COUNT(*), COUNT(DISTINCT base.vid)
FROM base JOIN orden ON orden.valor = base.valor
GROUP BY agrupado`;

/** Sentencias que recalculan un periodo: resumen y desgloses. */
export function sentenciasRecalculo(db: D1Database, { tipo, inicio }: Periodo, ahora: number): D1PreparedStatement[] {
  const fin = siguientePeriodo(tipo, inicio);
  return [
    db.prepare(RESUMEN).bind(tipo, inicio, fin, inicioDiaTs(inicio), inicioDiaTs(fin), ahora),
    db.prepare(BORRAR_DESGLOSES).bind(tipo, inicio),
    ...DIMENSIONES.map((dimension) => db.prepare(desglose(dimension)).bind(tipo, inicio, fin)),
  ];
}

/**
 * Días completos de los últimos 35 días locales sin resumen o con resumen provisional,
 * y cada semana y mes que los contengan, aunque sigan en curso.
 */
/**
 * Días completos de los últimos 35 sin cerrar, con sus semanas y meses. Nunca un día anterior
 * a `contadorDesde` (SDD §10); la semana y el mes que lo contienen sí entran.
 */
export async function periodosPendientes(db: D1Database, ahora: number, contadorDesde: string = CONTADOR_DESDE): Promise<Periodo[]> {
  const hoy = diaLocal(ahora);
  const ventana = sumarDias(hoy, -DIAS_RECALCULO);
  const desde = ventana > contadorDesde ? ventana : contadorDesde;
  const { results } = await db
    .prepare(`SELECT inicio FROM resumenes WHERE tipo = 'dia' AND estado = 'cerrado' AND inicio >= ?1 AND inicio < ?2`)
    .bind(desde, hoy)
    .all<{ inicio: string }>();
  const cerrados = new Set(results.map((fila) => fila.inicio));
  const periodos = new Map<string, Periodo>();
  const anadir = (tipo: TipoPeriodo, inicio: string) => periodos.set(`${tipo}:${inicio}`, { tipo, inicio });
  for (let dia = desde; dia < hoy; dia = sumarDias(dia, 1)) {
    if (cerrados.has(dia)) continue;
    anadir('dia', dia);
    anadir('semana', inicioSemana(dia));
    anadir('mes', inicioMes(dia));
  }
  return [...periodos.values()];
}

export interface ResultadoCron {
  recalculados: number;
  cerrados: number;
  purgados: { eventos: number; personas: number };
  errores: string[];
}

const mensaje = (error: unknown) => (error instanceof Error ? error.message : String(error)).slice(0, 200);

export async function visitasCron(
  env: { VISITAS_DB?: D1Database },
  scheduledTime: number,
  contadorDesde: string = CONTADOR_DESDE,
): Promise<ResultadoCron> {
  const db = env.VISITAS_DB;
  if (!db) throw new Error('VISITAS_DB no disponible');
  const resultado: ResultadoCron = { recalculados: 0, cerrados: 0, purgados: { eventos: 0, personas: 0 }, errores: [] };

  // 1. Recalcular. Todo en un solo lote de D1, que es transaccional: o se recalculan
  // todos los periodos pendientes o ninguno. Así un día no puede cerrarse en una
  // ejecución en la que su semana o su mes no se recalcularon.
  let recalculados: Periodo[] = [];
  try {
    const pendientes = await periodosPendientes(db, scheduledTime, contadorDesde);
    if (pendientes.length) await db.batch(pendientes.flatMap((periodo) => sentenciasRecalculo(db, periodo, scheduledTime)));
    recalculados = pendientes;
    resultado.recalculados = pendientes.length;
  } catch (error) {
    resultado.errores.push(`recalcular: ${mensaje(error)}`);
  }

  // 2. Cerrar solo lo recalculado con éxito en esta ejecución y cuyo fin + 3 días ya pasó.
  const cerrables = recalculados.filter((p) => finPeriodoTs(p.tipo, p.inicio) + CIERRE_TRAS_MS < scheduledTime);
  if (cerrables.length) {
    try {
      const salidas = await db.batch(cerrables.map((p) => db
        .prepare(`UPDATE resumenes SET estado = 'cerrado' WHERE tipo = ?1 AND inicio = ?2 AND estado = 'provisional'`)
        .bind(p.tipo, p.inicio)));
      resultado.cerrados = salidas.reduce((total, salida) => total + (salida.meta?.changes ?? 0), 0);
    } catch (error) {
      resultado.errores.push(`cerrar: ${mensaje(error)}`);
    }
  }

  // 3. Purgar el detalle de más de 395 días. Los resúmenes viven siempre.
  try {
    const limite = scheduledTime - RETENCION_MS;
    const [eventos, personas] = await db.batch([
      db.prepare('DELETE FROM eventos WHERE ts < ?1').bind(limite),
      db.prepare('DELETE FROM personas WHERE ultima_ts < ?1').bind(limite),
    ]);
    resultado.purgados = { eventos: eventos.meta?.changes ?? 0, personas: personas.meta?.changes ?? 0 };
  } catch (error) {
    resultado.errores.push(`purgar: ${mensaje(error)}`);
  }

  // 4. Registro.
  const { recalculados: r, cerrados: c, purgados: p, errores } = resultado;
  console.log(JSON.stringify({ event: 'visitas_cron', recalculados: r, cerrados: c, purgados: p, ...(errores.length ? { errores } : {}) }));
  if (errores.length) throw new Error(`visitasCron con errores: ${errores.join('; ')}`);
  return resultado;
}
