import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sentenciasRecalculo } from '../src/lib/visitas/cron';
import { inicioDiaTs, sumarDias } from '../src/lib/visitas/dia';
import {
  TEXTO, aceptacion, cargarPanel, cargarTarjetas, comparar28, consultarTramos, estadoAviso, estadoContador, top10,
  tramosTarjetas, ultimos7Completos, variacion, type Tarjeta, type Valor,
} from '../src/lib/visitas/panel';
import { textoVariacion } from '../src/lib/visitas/formato';
import { crearBaseVisitas, type BaseVisitas } from './helpers/d1-sqlite';

// Datos ficticios (I-7). Hora local = UTC−6: las 12:00 locales son las 18:00 UTC.

const H = 3600_000;
const CONTADOR = '2026-12-10';
const local = (dia: string, hora = 12, minuto = 0) => inicioDiaTs(dia) + hora * H + minuto * 60_000;

function evento(b: BaseVisitas, ts: number, campos: Partial<Record<string, unknown>> = {}) {
  const dia = new Date(ts - 6 * H).toISOString().slice(0, 10);
  const f = { ruta: '/', ref_tipo: 'directo', ref_host: null, pais: 'CR', dispositivo: 'movil', navegador: 'Safari', consent: 'n', clase: 'lector', motivo: null, vid: null, visita_nueva: 0, ...campos };
  b.sqlite.prepare(`INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(ts, dia, f.ruta as string | null, f.ref_tipo as string, f.ref_host as string | null, f.pais as string,
    f.dispositivo as string, f.navegador as string, f.consent as string, f.clase as string, f.motivo as string | null, f.vid as string | null, f.visita_nueva as number);
}

function resumen(b: BaseVisitas, tipo: 'dia' | 'semana' | 'mes', inicio: string, campos: Partial<Record<string, number | string>> = {}) {
  const f = { vistas: 0, vistas_a: 0, vistas_r: 0, vistas_g: 0, vistas_n: 0, personas: 0, personas_nuevas: 0, visitas: 0, bots_ua: 0, bots_centro_datos: 0, bots_tope: 0, invalidos: 0, dueno: 0, estado: 'cerrado', ...campos };
  b.sqlite.prepare(`INSERT INTO resumenes VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(tipo, inicio, f.vistas, f.vistas_a, f.vistas_r, f.vistas_g, f.vistas_n,
    f.personas, f.personas_nuevas, f.visitas, f.bots_ua, f.bots_centro_datos, f.bots_tope, f.invalidos, f.dueno, f.estado, 0);
}

const tarjeta = (ts: Tarjeta[], id: Tarjeta['id']) => ts.find((t) => t.id === id)!;
const num = (v: Valor) => (v.tipo === 'texto' ? v.texto : v.valor);
const silencioso = async <T>(fn: () => Promise<T>): Promise<T> => {
  const error = console.error;
  console.error = () => {};
  try { return await fn(); } finally { console.error = error; }
};

// ---------------------------------------------------------------------------
// Criterio 1: comparaciones con resultado conocido
// ---------------------------------------------------------------------------

test('criterio 1: hoy hasta la hora H frente a ayer hasta H (el límite es exclusivo)', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-03-10', 12); // miércoles
  evento(b, local('2027-03-10', 0, 0)); // primer instante del día local
  evento(b, local('2027-03-10', 9));
  evento(b, local('2027-03-10', 11, 59));
  evento(b, local('2027-03-09', 8));
  evento(b, local('2027-03-09', 11, 59));
  evento(b, local('2027-03-09', 12)); // ayer a la misma hora exacta: fuera
  evento(b, local('2027-03-09', 20)); // ayer por la tarde: fuera
  evento(b, local('2027-03-09', 23, 59) + 59_000);
  const hoy = tarjeta(await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR, avisoCookiesDesde: null }), 'hoy');
  assert.equal(num(hoy.vistas), 3);
  assert.equal(textoVariacion(hoy.variacion.vistas), '+50 %'); // 3 frente a 2
  assert.equal(hoy.enCurso, true);
});

test('criterio 1: ayer frente al mismo día de la semana anterior (resúmenes diarios)', async () => {
  const b = crearBaseVisitas();
  resumen(b, 'dia', '2027-03-09', { vistas: 120 });
  resumen(b, 'dia', '2027-03-02', { vistas: 100 });
  resumen(b, 'dia', '2027-03-08', { vistas: 999 }); // otro día: no interviene
  const ayer = tarjeta(await cargarTarjetas(b.db, { ahora: local('2027-03-10'), contadorDesde: CONTADOR }), 'ayer');
  assert.equal(num(ayer.vistas), 120);
  assert.equal(textoVariacion(ayer.variacion.vistas), '+20 %');
  assert.equal(ayer.enCurso, false);
});

test('criterio 1: semana de lunes hasta ahora frente al mismo tramo de la anterior', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-03-10', 12); // miércoles; lunes 8
  for (const ts of [local('2027-03-08', 1), local('2027-03-09', 5), local('2027-03-10', 11)]) evento(b, ts);
  evento(b, local('2027-03-07', 23)); // domingo anterior: semana pasada, fuera de su tramo
  for (const ts of [local('2027-03-01', 0), local('2027-03-03', 11, 59)]) evento(b, ts);
  evento(b, local('2027-03-03', 12)); // mismo instante una semana antes: fuera
  evento(b, local('2027-03-05', 10)); // viernes anterior: fuera del tramo
  const semana = tarjeta(await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR }), 'semana');
  assert.equal(num(semana.vistas), 3);
  assert.equal(textoVariacion(semana.variacion.vistas), '+50 %');
});

test('criterio 1: mes hasta hoy frente al mismo tramo del mes anterior', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-03-10', 12);
  for (const ts of [local('2027-03-01', 0), local('2027-03-05'), local('2027-03-10', 11)]) evento(b, ts);
  for (const ts of [local('2027-02-01', 0), local('2027-02-10', 11, 59), local('2027-02-03'), local('2027-02-09')]) evento(b, ts);
  evento(b, local('2027-02-10', 12)); // fuera del tramo
  evento(b, local('2027-02-20')); // fuera del tramo
  const mes = tarjeta(await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR }), 'mes');
  assert.equal(num(mes.vistas), 3);
  assert.equal(textoVariacion(mes.variacion.vistas), '−25 %'); // 3 frente a 4
});

test('criterio 1: un mes de 31 días frente a uno de 30 (y de 28): el tramo base se corta en el final del mes', () => {
  const mayo31 = tramosTarjetas(local('2027-05-31', 12));
  assert.deepEqual([mayo31.mesBase.desde, mayo31.mesBase.hasta], [inicioDiaTs('2027-04-01'), inicioDiaTs('2027-05-01')]);
  const mayo30 = tramosTarjetas(local('2027-05-30', 12));
  assert.deepEqual([mayo30.mesBase.desde, mayo30.mesBase.hasta], [inicioDiaTs('2027-04-01'), local('2027-04-30', 12)]);
  const marzo31 = tramosTarjetas(local('2027-03-31', 12));
  assert.deepEqual([marzo31.mesBase.desde, marzo31.mesBase.hasta], [inicioDiaTs('2027-02-01'), inicioDiaTs('2027-03-01')]);
});

test('criterio 1: 31 de mayo con datos: abril entero, sin el 1 de mayo', async () => {
  const b = crearBaseVisitas();
  evento(b, local('2027-04-01', 0));
  evento(b, local('2027-04-30', 23, 59));
  evento(b, local('2027-05-01', 0)); // mayo: pertenece al mes actual, no a la base
  evento(b, local('2027-05-31', 8));
  const mes = tarjeta(await cargarTarjetas(b.db, { ahora: local('2027-05-31', 12), contadorDesde: CONTADOR }), 'mes');
  assert.equal(num(mes.vistas), 2);
  assert.equal(textoVariacion(mes.variacion.vistas), '0 %');
});

test('criterio 1: el 29 de febrero (año bisiesto 2028)', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2028-02-29', 12);
  const t = tramosTarjetas(ahora);
  assert.deepEqual([t.hoy, t.ayer, t.lunes, t.mes, t.mesAnterior], ['2028-02-29', '2028-02-28', '2028-02-28', '2028-02-01', '2028-01-01']);
  assert.equal(t.mesBase.hasta, local('2028-01-29', 12));
  evento(b, local('2028-02-29', 1));
  evento(b, local('2028-02-28', 3));
  resumen(b, 'dia', '2028-02-28', { vistas: 10 });
  resumen(b, 'dia', '2028-02-21', { vistas: 5 });
  const tarjetas = await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR });
  assert.equal(num(tarjeta(tarjetas, 'hoy').vistas), 1);
  assert.equal(textoVariacion(tarjeta(tarjetas, 'ayer').variacion.vistas), '+100 %');
  // El 30 de marzo compara con febrero entero, incluido el 29.
  const marzo = tramosTarjetas(local('2028-03-30', 12));
  assert.deepEqual([marzo.mesBase.desde, marzo.mesBase.hasta], [inicioDiaTs('2028-02-01'), inicioDiaTs('2028-03-01')]);
  const b2 = crearBaseVisitas();
  evento(b2, local('2028-02-29', 22));
  evento(b2, local('2028-03-02'));
  assert.equal(textoVariacion(tarjeta(await cargarTarjetas(b2.db, { ahora: local('2028-03-30', 12), contadorDesde: CONTADOR }), 'mes').variacion.vistas), '0 %');
});

test('criterio 1: la semana que cruza el cambio de año', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-01-01', 12); // viernes; lunes 28 dic 2026
  const t = tramosTarjetas(ahora);
  assert.equal(t.lunes, '2026-12-28');
  assert.deepEqual([t.semanaBase.desde, t.semanaBase.hasta], [inicioDiaTs('2026-12-21'), local('2026-12-25', 12)]);
  for (const ts of [local('2026-12-28', 1), local('2026-12-31', 23), local('2027-01-01', 11)]) evento(b, ts);
  for (const ts of [local('2026-12-21', 1), local('2026-12-24', 5)]) evento(b, ts);
  evento(b, local('2026-12-25', 12)); // fuera
  const semana = tarjeta(await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR }), 'semana');
  assert.equal(num(semana.vistas), 3);
  assert.equal(textoVariacion(semana.variacion.vistas), '+50 %');
  // El domingo 3 de enero sigue en la misma semana.
  assert.equal(tramosTarjetas(local('2027-01-03', 23)).lunes, '2026-12-28');
});

test('criterio 1: las métricas vivas usan las mismas definiciones que el cron', async () => {
  const b = crearBaseVisitas();
  const dia = '2027-03-09';
  evento(b, local(dia, 1), { consent: 'a', vid: 'P1', visita_nueva: 1 });
  evento(b, local(dia, 2), { consent: 'a', vid: 'P1' });
  evento(b, local(dia, 3), { consent: 'r' });
  evento(b, local(dia, 4), { consent: 'g' });
  evento(b, local(dia, 5), { clase: 'bot', motivo: 'ua' });
  evento(b, local(dia, 6), { clase: 'dueno' });
  evento(b, local(dia, 7), { clase: 'invalido', motivo: 'ruta', ruta: null });
  b.sqlite.prepare('INSERT INTO personas VALUES (?,?,?,?,?,?)').run('P1', local(dia, 1), local(dia, 2), local(dia, 1), dia, 2);
  await b.db.batch(sentenciasRecalculo(b.db, { tipo: 'dia', inicio: dia }, Date.now()));
  const guardado = b.sqlite.prepare(`SELECT * FROM resumenes WHERE tipo = 'dia' AND inicio = ?`).get(dia) as Record<string, number>;
  const [vivo] = await consultarTramos(b.db, [{ desde: inicioDiaTs(dia), hasta: inicioDiaTs(sumarDias(dia, 1)) }]);
  for (const campo of ['vistas', 'vistas_a', 'vistas_r', 'vistas_g', 'personas', 'personas_nuevas', 'visitas', 'bots_ua', 'invalidos', 'dueno'] as const) {
    assert.equal(vivo[campo], guardado[campo], campo);
  }
});

// ---------------------------------------------------------------------------
// Criterio 2: errores y ceros
// ---------------------------------------------------------------------------

test('criterio 2: base cero → «Sin base de comparación»; dos ceros → «Sin cambio»', async () => {
  assert.deepEqual(variacion(5, 0), { tipo: 'texto', texto: TEXTO.sinBase });
  assert.deepEqual(variacion(0, 0), { tipo: 'texto', texto: TEXTO.sinCambio });
  assert.deepEqual(variacion(null, 3), { tipo: 'texto', texto: TEXTO.noDisponible });
  const b = crearBaseVisitas();
  evento(b, local('2027-03-10', 9));
  resumen(b, 'dia', '2027-03-09', { vistas: 0 });
  resumen(b, 'dia', '2027-03-02', { vistas: 0 });
  const t = await cargarTarjetas(b.db, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.equal(textoVariacion(tarjeta(t, 'hoy').variacion.vistas), TEXTO.sinBase); // 1 frente a 0
  assert.equal(textoVariacion(tarjeta(t, 'ayer').variacion.vistas), TEXTO.sinCambio); // 0 frente a 0
});

test('criterio 2: error de D1 → «No disponible» solo en lo afectado, sin lanzar', async () => {
  const b = crearBaseVisitas();
  resumen(b, 'dia', '2027-03-09', { vistas: 7 });
  resumen(b, 'dia', '2027-03-02', { vistas: 7 });
  b.fallarSi('FROM eventos');
  const t = await silencioso(() => cargarTarjetas(b.db, { ahora: local('2027-03-10'), contadorDesde: CONTADOR }));
  for (const id of ['hoy', 'semana', 'mes'] as const) {
    assert.deepEqual(tarjeta(t, id).vistas, { tipo: 'texto', texto: TEXTO.noDisponible }, id);
    assert.equal(textoVariacion(tarjeta(t, id).variacion.vistas), TEXTO.noDisponible);
  }
  assert.equal(num(tarjeta(t, 'ayer').vistas), 7); // el resto sigue funcionando
  const panel = await silencioso(() => cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR }));
  assert.equal(panel.desgloses.ok, false);
  assert.equal(panel.transparencia.ok, false);
  assert.equal(panel.dias.at(-1)!.vistas, null); // hoy: sin dato, no 0
});

test('criterio 2: tabla ausente → «No disponible»', async () => {
  const b = crearBaseVisitas();
  b.sqlite.exec('DROP TRIGGER resumenes_cerrados_no_borrar; DROP TRIGGER resumenes_cerrados_inmutables; DROP TABLE resumenes');
  const p = await silencioso(() => cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR }));
  assert.deepEqual(tarjeta(p.tarjetas, 'ayer').vistas, { tipo: 'texto', texto: TEXTO.noDisponible });
  assert.deepEqual(p.comparacion28.actual, { tipo: 'texto', texto: TEXTO.noDisponible });
  assert.equal(num(tarjeta(p.tarjetas, 'hoy').vistas), 0); // eventos existe y está vacía: 0 real
  assert.ok(p.meses.filter((m) => m.estado !== 'en_curso').every((m) => m.vistas === null));
});

test('criterio 2: binding ausente → todo «No disponible», sin lanzar', async () => {
  const p = await cargarPanel(undefined, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.equal(p.sinBase, true);
  for (const t of p.tarjetas) assert.deepEqual(t.vistas, { tipo: 'texto', texto: TEXTO.noDisponible });
  assert.equal(p.desgloses.ok, false);
  const t = await cargarTarjetas(undefined, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.ok(t.every((x) => x.vistas.tipo === 'texto'));
});

// ---------------------------------------------------------------------------
// Criterio 3: personas, aviso de cookies e inicio del contador
// ---------------------------------------------------------------------------

test('criterio 3: con AVISO_COOKIES_DESDE = null ninguna tarjeta muestra personas, visitas ni aceptación como 0', async () => {
  const b = crearBaseVisitas();
  evento(b, local('2027-03-10', 9));
  resumen(b, 'dia', '2027-03-09');
  resumen(b, 'dia', '2027-03-02');
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR, avisoCookiesDesde: null });
  for (const t of p.tarjetas) {
    for (const campo of ['personas', 'visitas', 'aceptacion'] as const) assert.deepEqual(t[campo], { tipo: 'texto', texto: TEXTO.avisoPendiente }, `${t.id}.${campo}`);
    assert.equal(textoVariacion(t.variacion.personas), TEXTO.avisoPendiente);
  }
  for (const m of p.meses) for (const campo of ['personas', 'nuevas', 'recurrentes', 'aceptacion'] as const) assert.equal(m[campo].tipo, 'texto');
});

test('criterio 3: con aviso activo, personas rotuladas, aceptación y periodo parcial', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-03-10', 12);
  evento(b, local('2027-03-10', 1), { consent: 'a', vid: 'P1', visita_nueva: 1 });
  evento(b, local('2027-03-10', 2), { consent: 'a', vid: 'P2', visita_nueva: 1 });
  evento(b, local('2027-03-10', 3), { consent: 'r' });
  evento(b, local('2027-03-10', 4), { consent: 'n' }); // sin respuesta: no entra en la aceptación
  evento(b, local('2027-03-09', 1), { consent: 'a', vid: 'P1', visita_nueva: 1 });
  const t = await cargarTarjetas(b.db, { ahora, contadorDesde: CONTADOR, avisoCookiesDesde: '2027-03-05' });
  const hoy = tarjeta(t, 'hoy');
  assert.equal(num(hoy.personas), 2);
  assert.equal(num(hoy.visitas), 2);
  assert.deepEqual(hoy.aceptacion, { tipo: 'porcentaje', valor: (2 / 3) * 100 });
  assert.equal(textoVariacion(hoy.variacion.personas), '+100 %');
  // La semana del lunes 8 empieza después del aviso: completa. El mes lo cruza: parcial y sin base de personas.
  assert.deepEqual(tarjeta(t, 'semana').notas, []);
  const mes = tarjeta(t, 'mes');
  assert.deepEqual(mes.notas, ['parcial: aviso activo desde 5 mar 2027']);
  assert.equal(textoVariacion(mes.variacion.personas), TEXTO.sinBase);
  assert.equal(num(mes.personas), 2);
  assert.deepEqual(aceptacion({ vistas_a: 0, vistas_r: 0, vistas_g: 0 }), { tipo: 'texto', texto: TEXTO.sinRespuestas });
});

test('criterio 3: «Antes del contador», «parcial: contador activo desde …» y «Sin base de comparación»', async () => {
  assert.equal(estadoContador('2026-12-09', '2026-12-10', CONTADOR), 'antes');
  assert.equal(estadoContador('2026-12-10', '2026-12-11', CONTADOR), 'parcial'); // el propio día de inicio
  assert.equal(estadoContador('2026-12-01', '2027-01-01', CONTADOR), 'parcial');
  assert.equal(estadoContador('2026-12-11', '2026-12-12', CONTADOR), 'completo');
  assert.equal(estadoAviso('2027-03-01', '2027-04-01', null), 'pendiente');
  assert.equal(estadoAviso('2027-03-05', '2027-03-06', '2027-03-05'), 'parcial'); // el propio día del aviso (SDD 1.1.5 §11)
  assert.equal(estadoAviso('2027-03-06', '2027-03-07', '2027-03-05'), 'completo');

  const b = crearBaseVisitas();
  evento(b, local('2026-12-11', 9));
  evento(b, local('2026-12-10', 9));
  resumen(b, 'dia', '2026-12-10', { vistas: 1, estado: 'provisional' });
  // Primer día después del contador: hoy completo, su base (el día de inicio) es parcial.
  const t = await cargarTarjetas(b.db, { ahora: local('2026-12-11', 12), contadorDesde: CONTADOR, avisoCookiesDesde: null });
  const hoy = tarjeta(t, 'hoy');
  assert.equal(num(hoy.vistas), 1);
  assert.deepEqual(hoy.notas, []);
  assert.equal(textoVariacion(hoy.variacion.vistas), TEXTO.sinBase);
  const ayer = tarjeta(t, 'ayer');
  assert.deepEqual(ayer.notas, ['parcial: contador activo desde 10 dic 2026']);
  assert.equal(textoVariacion(ayer.variacion.vistas), TEXTO.sinBase);
  assert.deepEqual(tarjeta(t, 'mes').notas, ['parcial: contador activo desde 10 dic 2026']);
  assert.deepEqual(tarjeta(t, 'semana').notas, ['parcial: contador activo desde 10 dic 2026']);

  // Antes del contador: hoy es el día anterior al inicio.
  const antes = await cargarTarjetas(b.db, { ahora: local('2026-12-09', 12), contadorDesde: CONTADOR, avisoCookiesDesde: null });
  for (const id of ['hoy', 'ayer'] as const) {
    assert.deepEqual(tarjeta(antes, id).vistas, { tipo: 'texto', texto: TEXTO.antesContador });
    assert.equal(textoVariacion(tarjeta(antes, id).variacion.vistas), TEXTO.antesContador);
  }

  // El gráfico diario no dibuja días anteriores al contador.
  const p = await cargarPanel(b.db, { ventana: '90' }, { ahora: local('2026-12-20'), contadorDesde: CONTADOR, avisoCookiesDesde: null });
  assert.equal(p.dias[0].dia, CONTADOR);
  assert.equal(p.meses[0].inicio, '2026-12-01');
  assert.equal(p.meses[0].parcial, true);
});

test('criterio 3: sin fila de resumen → «No disponible»; fila con ceros → 0', async () => {
  const b = crearBaseVisitas();
  resumen(b, 'dia', '2027-03-09', { vistas: 0 });
  const t = await cargarTarjetas(b.db, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.deepEqual(tarjeta(t, 'ayer').vistas, { tipo: 'numero', valor: 0 });
  assert.equal(textoVariacion(tarjeta(t, 'ayer').variacion.vistas), TEXTO.noDisponible); // el 2 de marzo no tiene fila
  const b2 = crearBaseVisitas();
  const t2 = await cargarTarjetas(b2.db, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.deepEqual(tarjeta(t2, 'ayer').vistas, { tipo: 'texto', texto: TEXTO.noDisponible });
});

test('F1 (auditoría #206): el mes que cruza el aviso lleva su nota en la tabla de personas', async () => {
  const b = crearBaseVisitas();
  resumen(b, 'mes', '2027-02-01', { vistas: 10, vistas_a: 4, vistas_r: 2, personas: 3, personas_nuevas: 2 });
  resumen(b, 'mes', '2027-01-01', { vistas: 8 });
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: '2026-12-20', avisoCookiesDesde: '2027-02-15' });
  const mes = (inicio: string) => p.meses.find((m) => m.inicio === inicio)!;
  assert.deepEqual(mes('2027-02-01').notas, ['parcial: aviso activo desde 15 feb 2027']);
  assert.deepEqual(mes('2027-02-01').personas, { tipo: 'numero', valor: 3 });
  assert.deepEqual(mes('2027-01-01').personas, { tipo: 'texto', texto: TEXTO.antesAviso });
  assert.deepEqual(mes('2026-12-01').notas, ['parcial: contador activo desde 20 dic 2026']);
  assert.deepEqual(mes('2027-03-01').notas, []);
  // La tabla de personas pinta esas notas en la fila del mes.
  const { readFileSync } = await import('node:fs');
  const pagina = readFileSync('src/pages/admin/visitas/index.astro', 'utf8');
  const tabla = pagina.slice(pagina.indexOf('id="titulo-personas"'), pagina.indexOf('id="desgloses"'));
  assert.match(tabla, /m\.notas\.map\(\(n\) => <small class="nota-fila">\{n\}<\/small>\)/);
});

test('I2 (auditoría #206): «Últimos 7 días completos» con el día de inicio lleva la nota de parcial', async () => {
  const b = crearBaseVisitas();
  for (let k = 0; k < 9; k += 1) resumen(b, 'dia', sumarDias('2026-12-10', k), { vistas: 10 });
  // Hoy 18 dic: los 7 días completos son del 11 al 17, sin el día de inicio.
  const sin = ultimos7Completos((await cargarPanel(b.db, {}, { ahora: local('2026-12-18'), contadorDesde: CONTADOR })).dias, CONTADOR);
  assert.deepEqual(sin, { suma: 70, nota: null });
  // Hoy 17 dic: entran del 10 al 16, con el día de inicio, que es parcial.
  const con = ultimos7Completos((await cargarPanel(b.db, {}, { ahora: local('2026-12-17'), contadorDesde: CONTADOR })).dias, CONTADOR);
  assert.deepEqual(con, { suma: 70, nota: 'parcial: contador activo desde 10 dic 2026' });
  // Con menos de 7 días desde el inicio no hay suma ni nota.
  assert.deepEqual(ultimos7Completos((await cargarPanel(b.db, {}, { ahora: local('2026-12-14'), contadorDesde: CONTADOR })).dias, CONTADOR), { suma: null, nota: null });
});

// ---------------------------------------------------------------------------
// Criterio 4 y gráficos
// ---------------------------------------------------------------------------

test('criterio 4: meses provisionales y mes actual rayados; hoy «en curso»; huecos sin 0', async () => {
  const b = crearBaseVisitas();
  resumen(b, 'mes', '2026-12-01', { vistas: 50 });
  resumen(b, 'mes', '2027-02-01', { vistas: 80, estado: 'provisional' });
  resumen(b, 'dia', '2027-03-08', { vistas: 4, estado: 'provisional' });
  evento(b, local('2027-03-10', 1));
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.deepEqual(p.meses.map((m) => [m.inicio, m.estado, m.vistas]), [
    ['2026-12-01', 'cerrado', 50],
    ['2027-01-01', 'sin_dato', null], // sin fila: hueco, no 0
    ['2027-02-01', 'provisional', 80],
    ['2027-03-01', 'en_curso', 1],
  ]);
  const ultimo = p.dias.at(-1)!;
  assert.deepEqual([ultimo.dia, ultimo.estado, ultimo.vistas], ['2027-03-10', 'en_curso', 1]);
  assert.deepEqual(p.dias.at(-2), { dia: '2027-03-09', vistas: null, estado: 'sin_dato', media7: null });
  assert.equal(p.dias.length, 30);
});

test('gráfico diario: la media de 7 días solo existe con los 7 días completos', async () => {
  const b = crearBaseVisitas();
  for (let k = 1; k <= 10; k += 1) resumen(b, 'dia', sumarDias('2027-03-10', -k), { vistas: k * 7 });
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  const ayer = p.dias.find((d) => d.dia === '2027-03-09')!;
  assert.equal(ayer.media7, (7 + 14 + 21 + 28 + 35 + 42 + 49) / 7);
  assert.equal(p.dias.find((d) => d.dia === '2027-03-03')!.media7, null); // le faltan días anteriores
});

test('últimos 28 días frente a los 28 anteriores', async () => {
  const b = crearBaseVisitas();
  for (let k = 1; k <= 56; k += 1) resumen(b, 'dia', sumarDias('2027-03-10', -k), { vistas: k <= 28 ? 3 : 2 });
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.deepEqual([num(p.comparacion28.actual), num(p.comparacion28.base), textoVariacion(p.comparacion28.variacion)], [84, 56, '+50 %']);
  // Un día sin fila: la suma no se presenta.
  b.sqlite.exec(`DROP TRIGGER resumenes_cerrados_no_borrar; DELETE FROM resumenes WHERE inicio = '2027-03-01'`);
  const p2 = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.deepEqual(p2.comparacion28.actual, { tipo: 'texto', texto: TEXTO.noDisponible });
  // Base que cruza el inicio del contador.
  const c = comparar28({ ok: true, valor: new Map() }, local('2027-01-20'), CONTADOR);
  assert.deepEqual(c.base, { tipo: 'texto', texto: TEXTO.sinBase });
  assert.equal(textoVariacion(c.variacion), TEXTO.noDisponible);
});

test('desgloses: top 10 con «Otros», en vivo y desde el cron', async () => {
  const filas = Array.from({ length: 13 }, (_, i) => ({ valor: `/p${i}`, vistas: 20 - i }));
  const top = top10([...filas, { valor: '(otros)', vistas: 5 }]);
  assert.equal(top.length, 11);
  assert.deepEqual(top.at(-1), { valor: 'Otros', vistas: 10 + 9 + 8 + 5 });
  assert.equal(top10(filas.slice(0, 3)).length, 3);

  const b = crearBaseVisitas();
  for (let i = 0; i < 12; i += 1) for (let k = 0; k <= i; k += 1) evento(b, local('2027-03-05', 1) + i * 1000 + k, { ruta: `/r${i}`, pais: i % 2 ? 'MX' : 'CR' });
  evento(b, local('2027-03-05', 2), { clase: 'bot', motivo: 'ua', ruta: '/bot' });
  const p = await cargarPanel(b.db, {}, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.ok(p.desgloses.ok);
  const rutas = p.desgloses.valor.ruta;
  assert.deepEqual(rutas[0], { valor: '/r11', vistas: 12 });
  assert.deepEqual(rutas.at(-1), { valor: 'Otros', vistas: 1 + 2 });
  assert.ok(!rutas.some((r) => r.valor === '/bot'));
  assert.ok(p.transparencia.ok && p.transparencia.valor?.bots_ua === 1);

  // Un mes pasado sale de `desgloses` (cron); un mes sin resumen es «No disponible».
  b.sqlite.prepare(`INSERT INTO desgloses VALUES ('mes','2027-02-01','pais','CR',9,0), ('mes','2027-02-01','pais','(otros)',2,0)`).run();
  resumen(b, 'mes', '2027-02-01', { vistas: 11, dueno: 3 });
  const feb = await cargarPanel(b.db, { mes: '2027-02' }, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.ok(feb.desgloses.ok);
  assert.deepEqual(feb.desgloses.valor.pais, [{ valor: 'CR', vistas: 9 }, { valor: 'Otros', vistas: 2 }]);
  assert.ok(feb.transparencia.ok && feb.transparencia.valor?.dueno === 3);
  const ene = await cargarPanel(b.db, { mes: '2027-01' }, { ahora: local('2027-03-10'), contadorDesde: CONTADOR });
  assert.equal(ene.desgloses.ok, false);
  // Un mes fuera de rango vuelve al actual.
  assert.equal((await cargarPanel(b.db, { mes: '2019-01' }, { ahora: local('2027-03-10'), contadorDesde: CONTADOR })).mesDesglose, '2027-03-01');
});

// ---------------------------------------------------------------------------
// Criterio 7: solo lectura, consultas y tiempo con 13 meses de datos ficticios
// ---------------------------------------------------------------------------

test('criterio 7: solo lectura, ≤ 12 consultas y < 1 s con 13 meses (395 días) de datos ficticios', async () => {
  const b = crearBaseVisitas();
  const ahora = local('2027-12-15', 12);
  const desde = sumarDias('2027-12-15', -394);
  const insertar = b.sqlite.prepare(`INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`);
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 48271) % 2147483647) / 2147483647);
  b.sqlite.exec('BEGIN');
  for (let d = desde; d <= '2027-12-15'; d = sumarDias(d, 1)) {
    const n = 150 + Math.floor(azar() * 100);
    for (let i = 0; i < n; i += 1) {
      const ts = inicioDiaTs(d) + Math.floor(azar() * 86_400_000);
      if (ts >= ahora) continue;
      insertar.run(ts, d, `/articulo-${Math.floor(azar() * 60)}`, 'buscador', 'google.com', azar() < .5 ? 'CR' : 'MX', 'movil', 'Chrome', 'n', 'lector', null, null, 0);
    }
  }
  b.sqlite.exec('COMMIT');
  // Resúmenes calculados con el propio cron (diarios y mensuales cerrados).
  const periodos: { tipo: 'dia' | 'mes'; inicio: string }[] = [];
  for (let d = desde; d < '2027-12-15'; d = sumarDias(d, 1)) periodos.push({ tipo: 'dia', inicio: d });
  for (let m = `${desde.slice(0, 8)}01`; m < '2027-12-01';) { periodos.push({ tipo: 'mes', inicio: m }); const f = new Date(`${m}T00:00:00Z`); f.setUTCMonth(f.getUTCMonth() + 1); m = f.toISOString().slice(0, 10); }
  for (const p of periodos) await b.db.batch(sentenciasRecalculo(b.db, p, ahora));
  b.sqlite.exec(`UPDATE resumenes SET estado = 'cerrado'`);

  const antes = JSON.stringify([b.filas('resumenes').length, b.filas('desgloses').length, b.filas('eventos').length, b.sqlite.prepare('SELECT total_changes() AS t').get()]);
  const sqls: string[] = [];
  const contado = new Proxy(b.db, { get: (obj, prop) => (prop === 'prepare' ? (sql: string) => { sqls.push(sql); return obj.prepare(sql); } : Reflect.get(obj, prop)) });
  const inicio = performance.now();
  const p = await cargarPanel(contado, { ventana: '90' }, { ahora, contadorDesde: desde, avisoCookiesDesde: null });
  const ms = performance.now() - inicio;
  assert.ok(sqls.length <= 12, `${sqls.length} consultas`);
  assert.ok(sqls.every((s) => /^\s*(SELECT|WITH)\b/i.test(s) && !/\b(INSERT|UPDATE|DELETE|DROP|ALTER|REPLACE)\b/i.test(s)), 'solo SELECT');
  assert.equal(JSON.stringify([b.filas('resumenes').length, b.filas('desgloses').length, b.filas('eventos').length, b.sqlite.prepare('SELECT total_changes() AS t').get()]), antes);
  assert.ok(ms < 1000, `${ms.toFixed(0)} ms`);
  assert.equal(p.meses.length, 14); // del mes de inicio al actual
  assert.ok(p.tarjetas.every((t) => t.vistas.tipo === 'numero'));
  assert.equal(p.dias.length, 90);
  console.log(`# panel con 395 días ficticios: ${sqls.length} consultas, ${ms.toFixed(0)} ms (SQLite en memoria)`);
});

// ---------------------------------------------------------------------------
// Criterio 6 (estático; la comprobación HTTP está en scripts/visitas/verificar-panel.ts)
// ---------------------------------------------------------------------------

test('criterio 6: /admin/visitas y la portada autentican antes de leer D1 y responden privadas', async () => {
  const { readFileSync } = await import('node:fs');
  for (const [archivo, carga] of [['src/pages/admin/visitas/index.astro', 'await cargarPanel'], ['src/pages/admin/index.astro', 'await cargarTarjetas']] as const) {
    const pagina = readFileSync(archivo, 'utf8');
    assert.match(pagina, /prerender = false/);
    const guarda = pagina.indexOf('if (denied) return denied');
    assert.ok(guarda > 0 && guarda < pagina.indexOf(carga), archivo);
    assert.ok(pagina.indexOf('privateHeaders') < pagina.indexOf(carga), archivo);
    assert.doesNotMatch(pagina, /<script(?! src="\.\.\/\.\.\/\.\.\/scripts\/panel-visitas\.ts"><\/script>)/i, `${archivo}: solo el módulo externo del panel`);
  }
});

test('fase 2, criterio 5: el propio día de AVISO_COOKIES_DESDE se rotula «parcial: aviso activo desde …»', async () => {
  // Datos ficticios (I-7). El aviso se activa el viernes 5 de marzo de 2027; «hoy» es ese día.
  const AVISO = '2027-03-05';
  assert.equal(estadoAviso(AVISO, '2027-03-06', AVISO), 'parcial');
  assert.equal(estadoAviso('2027-03-04', AVISO, AVISO), 'antes');
  const b = crearBaseVisitas();
  evento(b, local(AVISO, 9), { consent: 'a', vid: 'V1' });
  const hoy = tarjeta(await cargarTarjetas(b.db, { ahora: local(AVISO, 12), contadorDesde: CONTADOR, avisoCookiesDesde: AVISO }), 'hoy');
  assert.deepEqual(hoy.notas, ['parcial: aviso activo desde 5 mar 2027']);
  assert.equal(num(hoy.personas), 1, 'parcial muestra la cifra con su rótulo, no la oculta');
  assert.equal(textoVariacion(hoy.variacion.personas), TEXTO.sinBase);
  // Al día siguiente, «hoy» es completo y «ayer» (el día del aviso) es parcial.
  const t = await cargarTarjetas(b.db, { ahora: local('2027-03-06', 12), contadorDesde: CONTADOR, avisoCookiesDesde: AVISO });
  assert.deepEqual(tarjeta(t, 'hoy').notas, []);
  assert.equal(textoVariacion(tarjeta(t, 'hoy').variacion.personas), TEXTO.sinBase, 'su base es el día parcial');
});

test('Año nuevo local: medianoche, semana compartida, diciembre parcial y primer resumen', async () => {
  const b = crearBaseVisitas();
  const cambio = Date.parse('2027-01-01T06:00:00Z');
  const opciones = { contadorDesde: '2026-12-09', avisoCookiesDesde: '2026-12-14' };
  assert.equal(tramosTarjetas(cambio-1).hoy,'2026-12-31');
  assert.equal(tramosTarjetas(cambio).hoy,'2027-01-01');
  assert.equal(tramosTarjetas(cambio).lunes,'2026-12-28');
  assert.equal(tramosTarjetas(local('2027-01-04',0)).lunes,'2027-01-04');
  assert.equal(tramosTarjetas(cambio).mesAnterior,'2026-12-01');
  evento(b,cambio-1);
  evento(b,cambio);
  const pendiente = await cargarPanel(b.db,{}, {...opciones, ahora:cambio+1});
  assert.equal(pendiente.pendientes,true);
  assert.equal(num(tarjeta(pendiente.tarjetas,'ayer').vistas),TEXTO.noDisponible);
  assert.equal(pendiente.anual.actual,null);
  for(const periodo of [{tipo:'dia',inicio:'2026-12-31'},{tipo:'mes',inicio:'2026-12-01'}] as const)
    await b.db.batch(sentenciasRecalculo(b.db,periodo,cambio+2*H));
  const enero=await cargarPanel(b.db,{desde:'2026-12-31',hasta:'2027-01-01'}, {...opciones,ahora:cambio+2*H});
  assert.deepEqual(enero.dias.map(d=>d.vistas),[1,1]);
  assert.equal(enero.pendientes,false);
  assert.deepEqual(enero.meses.map(m=>[m.inicio,m.vistas]),[['2026-12-01',1],['2027-01-01',1]]);
  assert.deepEqual(enero.tarjetas.map(t=>num(t.vistas)),[1,1,2,1]);
  assert.equal(textoVariacion(tarjeta(enero.tarjetas,'mes').variacion.vistas),TEXTO.sinBase);
  assert.ok(enero.desgloses.ok);
  assert.equal(enero.desgloses.valor.ruta[0].vistas,2);
  const dic=await cargarPanel(b.db,{mes:'2026-12'}, {...opciones,ahora:cambio+2*H});
  assert.ok(dic.desgloses.ok);
  assert.equal(dic.desgloses.valor.ruta[0].vistas,1);
  assert.equal(dic.meses[0].parcial,true);
  const febrero=await cargarPanel(b.db,{}, {...opciones,ahora:local('2027-02-01')});
  assert.equal(tarjeta(febrero.tarjetas,'mes').diferencia,-1);
});

test('Acumulado interanual compara días completos. Cero, huecos y fechas inválidas',async()=>{
  const b=crearBaseVisitas();
  const f={contadorDesde:'2025-12-01',ahora:local('2027-01-03')};
  resumen(b,'dia','2026-01-01',{vistas:5});
  resumen(b,'dia','2026-01-02',{vistas:4});
  resumen(b,'dia','2027-01-01',{vistas:0});
  const hueco=await cargarPanel(b.db,{ventana:'7'},f);
  assert.equal(hueco.desgloses.ok,false);
  assert.equal(hueco.anual.actual,null);
  resumen(b,'dia','2027-01-02',{vistas:2});
  const p=await cargarPanel(b.db,{desde:'2027-01-01',hasta:'2027-01-02'},f);
  assert.deepEqual(p.anual,{actual:2,anterior:9,fin:'2027-01-02'});
  assert.deepEqual(p.dias.map(d=>d.vistas),[0,2]);
  for (const [desde,hasta] of [['2026-02-29','2026-03-01'],['2026-12-31','2026-12-01'],['2026-01-01','2027-01-03'],['2027-01-02','2027-01-04']])
    assert.equal((await cargarPanel(b.db,{desde,hasta},f)).errorRango,true);
});

test('Tamaños del ranking, filtros rápidos y total conservado',async()=>{
  const b=crearBaseVisitas();
  for(let i=0;i<53;i++)evento(b,local('2027-02-01',3),{ruta:'/pagina-'+i});
  for(const limite of [10,25,50,0]){
    const p=await cargarPanel(b.db,{limite:String(limite)}, {ahora:local('2027-02-01')});
    assert.ok(p.desgloses.ok);
    assert.equal(p.desgloses.valor.ruta.length,limite?limite+1:53);
    assert.equal(p.desgloses.valor.ruta.reduce((n,r)=>n+r.vistas,0),53);
  }
  for(const n of [7,14,30,90])assert.equal((await cargarPanel(b.db,{ventana:String(n)}, {ahora:local('2027-06-01')})).dias.length,n);
});

test('Los desgloses mensuales no alteran el rango del gráfico al cruzar de año', async () => {
  const b = crearBaseVisitas();
  const opciones = { ahora: local('2027-02-01'), contadorDesde: '2026-09-01' };
  const intervalos = [
    { ventana: '90' },
    { desde: '2026-12-16', hasta: '2027-01-15' },
  ];
  for (const intervalo of intervalos) {
    const inicial = await cargarPanel(b.db, intervalo, opciones);
    for (const mes of ['2026-12', '2027-01', '2027-02']) {
      const panel = await cargarPanel(b.db, { ...intervalo, mes }, opciones);
      assert.equal(panel.mesDesglose, mes + '-01');
      assert.equal(panel.rango, false);
      assert.deepEqual(panel.dias, inicial.dias);
    }
  }
});
