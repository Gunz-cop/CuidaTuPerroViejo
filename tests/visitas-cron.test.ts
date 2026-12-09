import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTADOR_DESDE, DIA_MS } from '../src/lib/visitas/config';
import { periodosPendientes, visitasCron } from '../src/lib/visitas/cron';
import { finPeriodoTs, inicioDiaTs, inicioMes, inicioSemana, sumarDias, type TipoPeriodo } from '../src/lib/visitas/dia';
import { crearScheduled } from '../src/lib/visitas/scheduled';
import { crearBaseVisitas, type BaseVisitas } from './helpers/d1-sqlite';

// Datos ficticios (I-7). Los instantes se expresan en UTC; el día local empieza a las 06:00 UTC.

type Resumen = Record<string, number | string>;
const H = 3600_000;

const silencioso = async <T>(fn: () => Promise<T>): Promise<{ valor?: T; error?: unknown; registros: string[] }> => {
  const registros: string[] = [];
  const [log, error] = [console.log, console.error];
  console.log = (linea: string) => registros.push(linea);
  console.error = (linea: string) => registros.push(linea);
  try { return { valor: await fn(), registros }; } catch (e) { return { error: e, registros }; } finally { console.log = log; console.error = error; }
};

function evento(b: BaseVisitas, ts: number, dia: string, campos: Partial<Record<string, unknown>> = {}) {
  const f = { ruta: '/', ref_tipo: 'directo', ref_host: null, pais: 'CR', dispositivo: 'movil', navegador: 'Safari', consent: 'n', clase: 'lector', motivo: null, vid: null, visita_nueva: 0, ...campos };
  b.sqlite.prepare(`INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(ts, dia, f.ruta as string, f.ref_tipo as string, f.ref_host as string | null, f.pais as string,
    f.dispositivo as string, f.navegador as string, f.consent as string, f.clase as string, f.motivo as string | null, f.vid as string | null, f.visita_nueva as number);
}

const resumen = (b: BaseVisitas, tipo: string, inicio: string) =>
  b.sqlite.prepare('SELECT * FROM resumenes WHERE tipo = ? AND inicio = ?').get(tipo, inicio) as Resumen | undefined;
// Los escenarios de ventana y cierre usan fechas fijas: corren sin el suelo de CONTADOR_DESDE,
// que tiene su propia prueba más abajo.
const SIN_SUELO = '0000-01-01';
const correr = (b: BaseVisitas, ts: number, desde = SIN_SUELO) => silencioso(() => visitasCron({ VISITAS_DB: b.db }, ts, desde));

/** Escenario: martes 2026-12-01 a miércoles 2026-12-09, con eventos en el lunes 7 y el martes 8. */
function escenario() {
  const b = crearBaseVisitas();
  // Lunes 7 local: de 2026-12-07T06:00Z a 2026-12-08T06:00Z.
  const lunes = inicioDiaTs('2026-12-07');
  evento(b, lunes + 1 * H, '2026-12-07', { ruta: '/a', ref_tipo: 'buscador', ref_host: 'google.com' });
  evento(b, lunes + 2 * H, '2026-12-07', { ruta: '/a', consent: 'g', navegador: 'Chrome', dispositivo: 'escritorio' });
  evento(b, lunes + 3 * H, '2026-12-07', { ruta: '/b', consent: 'a', vid: 'P1', visita_nueva: 1, ref_tipo: 'social', ref_host: 't.co' });
  evento(b, lunes + 4 * H, '2026-12-07', { ruta: '/b', consent: 'a', vid: 'P1', visita_nueva: 0 });
  evento(b, lunes + 5 * H, '2026-12-07', { ruta: '/a', consent: 'r' });
  evento(b, lunes + 6 * H, '2026-12-07', { clase: 'bot', motivo: 'ua' });
  evento(b, lunes + 7 * H, '2026-12-07', { clase: 'bot', motivo: 'centro_datos' });
  evento(b, lunes + 8 * H, '2026-12-07', { clase: 'bot', motivo: 'tope_persona' });
  evento(b, lunes + 9 * H, '2026-12-07', { clase: 'invalido', motivo: 'ruta', ruta: null });
  evento(b, lunes + 10 * H, '2026-12-07', { clase: 'dueno' });
  // Un evento a las 05:59Z del 8 todavía pertenece al lunes 7 local.
  evento(b, Date.parse('2026-12-08T05:59:00Z'), '2026-12-07', { ruta: '/a' });
  // Martes 8.
  evento(b, Date.parse('2026-12-08T06:00:00Z'), '2026-12-08', { ruta: '/a', consent: 'a', vid: 'P2', visita_nueva: 1 });
  // Domingo 6 (semana anterior).
  evento(b, inicioDiaTs('2026-12-06') + H, '2026-12-06', { ruta: '/c' });
  b.sqlite.prepare('INSERT INTO personas VALUES (?,?,?,?,?,?)').run('P1', lunes + 3 * H, lunes + 4 * H, lunes + 3 * H, '2026-12-07', 2);
  b.sqlite.prepare('INSERT INTO personas VALUES (?,?,?,?,?,?)').run('P2', Date.parse('2026-12-08T06:00:00Z'), Date.parse('2026-12-08T06:00:00Z'), Date.parse('2026-12-08T06:00:00Z'), '2026-12-08', 1);
  return b;
}

test('criterio 7: resúmenes de día, semana (desde el lunes) y mes sobre datos ficticios', async () => {
  const b = escenario();
  const { valor, registros } = await correr(b, Date.parse('2026-12-09T08:00:00Z')); // cron del miércoles 9
  assert.ok(valor);
  const dia = resumen(b, 'dia', '2026-12-07')!;
  assert.deepEqual(
    [dia.vistas, dia.vistas_a, dia.vistas_r, dia.vistas_g, dia.vistas_n, dia.personas, dia.personas_nuevas, dia.visitas, dia.bots_ua, dia.bots_centro_datos, dia.bots_tope, dia.invalidos, dia.dueno, dia.estado],
    [6, 2, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 'provisional'],
  );
  const martes = resumen(b, 'dia', '2026-12-08')!;
  assert.deepEqual([martes.vistas, martes.personas, martes.personas_nuevas, martes.visitas], [1, 1, 1, 1]);
  // La semana del lunes 7 incluye el 7 y el 8, no el domingo 6.
  const semana = resumen(b, 'semana', '2026-12-07')!;
  assert.deepEqual([semana.vistas, semana.personas, semana.personas_nuevas, semana.visitas, semana.dueno], [7, 2, 2, 2, 1]);
  assert.equal(resumen(b, 'semana', '2026-11-30')!.vistas, 1); // el domingo 6 cierra la semana del lunes 30
  const mes = resumen(b, 'mes', '2026-12-01')!;
  assert.deepEqual([mes.vistas, mes.personas], [8, 2]);
  // El día en curso (miércoles 9) no se calcula.
  assert.equal(resumen(b, 'dia', '2026-12-09'), undefined);

  const desgloses = b.sqlite.prepare(`SELECT dimension, valor, vistas, personas FROM desgloses WHERE tipo = 'dia' AND inicio = '2026-12-07' ORDER BY dimension, valor`).all()
    .map((f) => `${f.dimension}:${f.valor}:${f.vistas}:${f.personas}`);
  assert.deepEqual(desgloses, [
    'dispositivo:escritorio:1:0', 'dispositivo:movil:5:1',
    'navegador:Chrome:1:0', 'navegador:Safari:5:1',
    'pais:CR:6:1',
    'ref_host:google.com:1:0', 'ref_host:t.co:1:1',
    'ref_tipo:buscador:1:0', 'ref_tipo:directo:4:1', 'ref_tipo:social:1:1',
    'ruta:/a:4:0', 'ruta:/b:2:1',
  ]);
  assert.ok(registros.some((r) => r.startsWith('{"event":"visitas_cron","recalculados":')));
});

test('criterio 7: un día sin eventos recibe su fila con todos los contadores a 0', async () => {
  const b = escenario();
  await correr(b, Date.parse('2026-12-09T08:00:00Z'));
  const vacio = resumen(b, 'dia', '2026-12-02')!;
  const contadores = Object.entries(vacio).filter(([k]) => !['tipo', 'inicio', 'estado', 'calculado_ts'].includes(k));
  assert.equal(contadores.length, 15 - 2);
  assert.ok(contadores.every(([, v]) => v === 0), JSON.stringify(vacio));
  // 35 días completos: del 4 de noviembre al 8 de diciembre.
  const dias = b.sqlite.prepare(`SELECT MIN(inicio) AS desde, MAX(inicio) AS hasta, COUNT(*) AS n FROM resumenes WHERE tipo = 'dia'`).get();
  assert.deepEqual({ ...dias }, { desde: '2026-11-04', hasta: '2026-12-08', n: 35 });
});

test('criterio 7: repetir el cron no cambia el resultado', async () => {
  const b = escenario();
  const t = Date.parse('2026-12-09T08:00:00Z');
  await correr(b, t);
  const sinTs = () => b.sqlite.prepare('SELECT * FROM resumenes ORDER BY tipo, inicio').all().map(({ calculado_ts: _, ...r }) => r);
  const desgloses = () => b.sqlite.prepare('SELECT * FROM desgloses ORDER BY tipo, inicio, dimension, valor').all();
  const [r1, d1] = [sinTs(), desgloses()];
  await correr(b, t);
  await correr(b, t + 60_000);
  assert.deepEqual(sinTs(), r1);
  assert.deepEqual(desgloses(), d1);
});

test('criterio 7: cierre a los 3 días del fin; un cerrado no cambia y el trigger aborta', async () => {
  const b = escenario();
  // Fin del lunes 7 = martes 8 a las 06:00Z; + 3 días = viernes 11 a las 06:00Z.
  await correr(b, Date.parse('2026-12-11T05:00:00Z'));
  assert.equal(resumen(b, 'dia', '2026-12-07')!.estado, 'provisional');
  await correr(b, Date.parse('2026-12-11T08:00:00Z'));
  assert.equal(resumen(b, 'dia', '2026-12-07')!.estado, 'cerrado');
  assert.equal(resumen(b, 'dia', '2026-12-08')!.estado, 'provisional');
  assert.equal(resumen(b, 'semana', '2026-11-30')!.estado, 'cerrado'); // fin lunes 7 06:00Z + 3 días
  assert.equal(resumen(b, 'semana', '2026-12-07')!.estado, 'provisional'); // en curso
  assert.equal(resumen(b, 'mes', '2026-11-01')!.estado, 'cerrado');
  assert.equal(resumen(b, 'mes', '2026-12-01')!.estado, 'provisional');

  // Una vista tardía del lunes 7 no entra en su resumen cerrado ni en sus desgloses.
  const antes = resumen(b, 'dia', '2026-12-07')!;
  const desglosesAntes = b.sqlite.prepare(`SELECT * FROM desgloses WHERE tipo = 'dia' AND inicio = '2026-12-07'`).all();
  evento(b, inicioDiaTs('2026-12-07') + 12 * H, '2026-12-07', { ruta: '/tardia' });
  await correr(b, Date.parse('2026-12-12T08:00:00Z'));
  assert.deepEqual(resumen(b, 'dia', '2026-12-07'), antes);
  assert.deepEqual(b.sqlite.prepare(`SELECT * FROM desgloses WHERE tipo = 'dia' AND inicio = '2026-12-07'`).all(), desglosesAntes);
  // La semana del 7 sigue provisional y sí la recoge.
  assert.equal(resumen(b, 'semana', '2026-12-07')!.vistas, 8);
  assert.throws(() => b.sqlite.exec(`UPDATE resumenes SET vistas = 0 WHERE tipo = 'dia' AND inicio = '2026-12-07'`), /resumen cerrado/);
});

test('criterio 7: si el cron se salta 5 días, la ejecución siguiente los recupera y solo cierra lo recalculado', async () => {
  const b = escenario();
  await correr(b, Date.parse('2026-12-09T08:00:00Z'));
  // Sin cron del 10 al 14. Eventos en esos días.
  for (const dia of ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']) evento(b, inicioDiaTs(dia) + H, dia, { ruta: '/a' });
  const t = Date.parse('2026-12-15T08:00:00Z');
  const { valor } = await correr(b, t);
  for (const dia of ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14']) assert.ok(resumen(b, 'dia', dia), dia);
  assert.equal(resumen(b, 'dia', '2026-12-13')!.vistas, 1);
  assert.equal(resumen(b, 'semana', '2026-12-07')!.vistas, 12);
  // Cerrados: los días cuyo fin + 3 días < t (hasta el 11 inclusive) y la semana del 30.
  const estados = Object.fromEntries(b.sqlite.prepare(`SELECT inicio, estado FROM resumenes WHERE tipo = 'dia' AND inicio >= '2026-12-07'`).all().map((f) => [f.inicio, f.estado]));
  assert.deepEqual(estados, {
    '2026-12-07': 'cerrado', '2026-12-08': 'cerrado', '2026-12-09': 'cerrado', '2026-12-10': 'cerrado', '2026-12-11': 'cerrado',
    '2026-12-12': 'provisional', '2026-12-13': 'provisional', '2026-12-14': 'provisional',
  });
  assert.ok(valor!.cerrados > 0);

  // Si el recálculo falla, no se cierra nada y queda para la ejecución siguiente.
  const c = escenario();
  c.fallarSi('INSERT INTO desgloses');
  const fallida = await correr(c, Date.parse('2026-12-15T08:00:00Z'));
  assert.ok(fallida.error);
  assert.equal(c.sqlite.prepare(`SELECT COUNT(*) AS n FROM resumenes`).get()!.n, 0, 'el lote es atómico');
  assert.ok(fallida.registros.some((r) => r.includes('"cerrados":0') && r.includes('recalcular')));
  c.fallarSi(null);
  await correr(c, Date.parse('2026-12-16T08:00:00Z'));
  assert.equal(resumen(c, 'dia', '2026-12-07')!.estado, 'cerrado');
});

test('criterio 7: la purga respeta los 395 días y los resúmenes viven siempre', async () => {
  const b = crearBaseVisitas();
  const t = Date.parse('2026-12-09T08:00:00Z');
  const limite = t - 395 * DIA_MS;
  evento(b, limite - 1, '2025-11-09');
  evento(b, limite, '2025-11-09');
  evento(b, limite + 1, '2025-11-09');
  b.sqlite.prepare('INSERT INTO personas VALUES (?,?,?,?,?,?)').run('vieja', 1, limite - 1, 1, '2025-11-09', 1);
  b.sqlite.prepare('INSERT INTO personas VALUES (?,?,?,?,?,?)').run('reciente', 1, limite, 1, '2025-11-09', 1);
  b.sqlite.exec(`INSERT INTO resumenes VALUES ('mes','2024-01-01',5,0,0,0,5,0,0,0,0,0,0,0,0,'cerrado',1)`);
  const { valor } = await correr(b, t);
  assert.deepEqual(valor!.purgados, { eventos: 1, personas: 1 });
  assert.deepEqual(b.filas<{ ts: number }>('eventos').map((f) => f.ts), [limite, limite + 1]);
  assert.deepEqual(b.filas<{ vid: string }>('personas').map((f) => f.vid), ['reciente']);
  assert.ok(resumen(b, 'mes', '2024-01-01'));
});

test('periodos pendientes: días completos de los últimos 35 sin cerrar, con sus semanas y meses', async () => {
  const b = crearBaseVisitas();
  const t = Date.parse('2026-12-09T08:00:00Z');
  const todos = await periodosPendientes(b.db, t, SIN_SUELO);
  assert.equal(todos.filter((p) => p.tipo === 'dia').length, 35);
  assert.deepEqual(todos.filter((p) => p.tipo === 'mes').map((p) => p.inicio), ['2026-11-01', '2026-12-01']);
  b.sqlite.exec(`INSERT INTO resumenes VALUES ('dia','2026-12-01',0,0,0,0,0,0,0,0,0,0,0,0,0,'cerrado',1)`);
  b.sqlite.exec(`INSERT INTO resumenes VALUES ('dia','2026-12-02',0,0,0,0,0,0,0,0,0,0,0,0,0,'provisional',1)`);
  const dias = (await periodosPendientes(b.db, t, SIN_SUELO)).filter((p) => p.tipo === 'dia').map((p) => p.inicio);
  assert.ok(!dias.includes('2026-12-01'));
  assert.ok(dias.includes('2026-12-02'));
  assert.equal(dias.length, 34);
});

test('criterio 7 (SDD 1.0.3): con la base vacía, el primer cron no crea días anteriores a CONTADOR_DESDE ni cierra nada anterior', async () => {
  assert.match(CONTADOR_DESDE, /^\d{4}-\d{2}-\d{2}$/);
  // Sin tercer argumento: el valor real de config.ts, el mismo que usa el Worker.
  const cronReal = (b: BaseVisitas, ts: number) => silencioso(() => visitasCron({ VISITAS_DB: b.db }, ts));
  const antes = (b: BaseVisitas) => b.filas<{ tipo: string; inicio: string; estado: string }>('resumenes').filter((f) => f.tipo === 'dia' && f.inicio < CONTADOR_DESDE);

  // El mismo día del merge (cron de las 02:00 locales): nada que calcular todavía.
  const mismoDia = crearBaseVisitas();
  const r0 = await cronReal(mismoDia, inicioDiaTs(CONTADOR_DESDE) + 2 * H);
  assert.equal(r0.error, undefined);
  assert.deepEqual(mismoDia.filas('resumenes'), []);

  // Primer cron tras el primer día: solo ese día, su semana y su mes, todos provisionales.
  const primero = crearBaseVisitas();
  const r1 = await cronReal(primero, inicioDiaTs(sumarDias(CONTADOR_DESDE, 1)) + 2 * H);
  assert.equal(r1.error, undefined);
  assert.deepEqual(antes(primero), []);
  const filas = primero.filas<{ tipo: string; inicio: string; estado: string }>('resumenes').map((f) => [f.tipo, f.inicio, f.estado]);
  assert.deepEqual(filas.sort(), [
    ['dia', CONTADOR_DESDE, 'provisional'],
    ['mes', inicioMes(CONTADOR_DESDE), 'provisional'],
    ['semana', inicioSemana(CONTADOR_DESDE), 'provisional'],
  ].sort());
  assert.deepEqual(primero.filas('desgloses'), []);

  // Diez días después: ningún día anterior a CONTADOR_DESDE. Lo cerrado es posterior o, si es la
  // semana o el mes que lo contiene, un periodo parcial que termina después de CONTADOR_DESDE.
  const despues = crearBaseVisitas();
  await cronReal(despues, inicioDiaTs(sumarDias(CONTADOR_DESDE, 10)) + 2 * H);
  await cronReal(despues, inicioDiaTs(sumarDias(CONTADOR_DESDE, 11)) + 2 * H);
  assert.deepEqual(antes(despues), []);
  const dias = despues.filas<{ tipo: string; inicio: string; estado: string }>('resumenes').filter((f) => f.tipo === 'dia');
  assert.equal(dias.length, 11);
  assert.ok(dias.filter((f) => f.estado === 'cerrado').length > 0);
  for (const f of despues.filas<{ tipo: TipoPeriodo; inicio: string; estado: string }>('resumenes').filter((f) => f.estado === 'cerrado')) {
    assert.ok(finPeriodoTs(f.tipo, f.inicio) > inicioDiaTs(CONTADOR_DESDE), `${f.tipo} ${f.inicio} cerrado antes del contador`);
    if (f.tipo === 'dia') assert.ok(f.inicio >= CONTADOR_DESDE);
  }

  // periodosPendientes respeta el suelo aunque la ventana de 35 días llegue más atrás.
  const pend = await periodosPendientes(crearBaseVisitas().db, inicioDiaTs(sumarDias(CONTADOR_DESDE, 3)) + 2 * H);
  assert.deepEqual(pend.filter((p) => p.tipo === 'dia').map((p) => p.inicio), [0, 1, 2].map((n) => sumarDias(CONTADOR_DESDE, n)));
});

test('criterio 7 y 11: scheduled compuesto — scheduledRum recibe exactamente (controller, env) y ningún fallo detiene al otro', async () => {
  const controller = { scheduledTime: Date.parse('2026-12-09T08:00:00Z'), cron: '0 8 * * *', noRetry() {} };
  const env = { marca: 'env' };
  const llamadas: { rum: unknown[][]; visitas: unknown[][] } = { rum: [], visitas: [] };

  const casos: Array<[string, boolean, boolean]> = [['ambos bien', false, false], ['falla RUM', true, false], ['falla visitas', false, true], ['fallan los dos', true, true]];
  for (const [nombre, fallaRum, fallaVisitas] of casos) {
    llamadas.rum = [];
    llamadas.visitas = [];
    const scheduled = crearScheduled<typeof env>({
      rum: async (...args: unknown[]) => { llamadas.rum.push(args); if (fallaRum) throw new Error('rum caído'); },
      visitas: async (...args: unknown[]) => { llamadas.visitas.push(args); if (fallaVisitas) throw new Error('visitas caído'); },
    } as never);
    const { error, registros } = await silencioso(() => (scheduled as (...a: unknown[]) => Promise<void>)(controller, env, { waitUntil() {} }));
    assert.equal(error, undefined, nombre);
    assert.equal(llamadas.rum.length, 1, nombre);
    assert.equal(llamadas.rum[0].length, 2, `${nombre}: RUM recibe exactamente dos argumentos`);
    assert.equal(llamadas.rum[0][0], controller);
    assert.equal(llamadas.rum[0][1], env);
    assert.deepEqual(llamadas.visitas, [[env, controller.scheduledTime]], nombre);
    assert.equal(registros.filter((r) => r.includes('"task":"audience_archive"')).length, fallaRum ? 1 : 0, nombre);
    assert.equal(registros.filter((r) => r.includes('"task":"visitas_cron"')).length, fallaVisitas ? 1 : 0, nombre);
  }
});

test('worker.ts compone scheduled con scheduledRum y visitasCron sin pasar ctx', async () => {
  const { readFileSync } = await import('node:fs');
  const codigo = readFileSync('src/worker.ts', 'utf8');
  assert.match(codigo, /import \{ scheduled as scheduledRum \} from '\.\/lib\/admin\/audience-archive';/);
  assert.match(codigo, /crearScheduled<Env>\(\{ rum: scheduledRum, visitas: visitasCron \}\)/);
  assert.match(codigo, /export default \{ fetch, scheduled \};/);
  const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
  assert.deepEqual(config.triggers.crons, ['0 8 * * *']);
});
