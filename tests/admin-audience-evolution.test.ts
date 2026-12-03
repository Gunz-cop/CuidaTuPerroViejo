import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  classifyDays, columnsSvg, dayColumns, daySummary, lastClosedDay, niceTop, readView, resolveRange, viewHref,
  MAX_RANGE_DAYS, type DayRow,
} from '../src/lib/admin/audience-evolution';

// 2 dic 2026, 03:00 en Costa Rica: el cron de hoy ya corrió.
const now = new Date('2026-12-02T09:00:00Z');
const FIRST = '2026-11-17';

test('último día cerrado: el último de la ventana del cron (margen de 48 h)', () => {
  assert.equal(lastClosedDay(now), '2026-11-29');
  assert.equal(lastClosedDay(new Date('2026-12-03T09:00:00Z')), '2026-11-30');
});

test('rango por defecto: últimos 30 días, recortado sin aviso al primer día guardado', () => {
  assert.deepEqual(resolveRange(null, null, FIRST, now), { from: FIRST, to: '2026-11-29', notes: [] });
  const later = new Date('2027-02-01T09:00:00Z');
  const r = resolveRange(null, null, FIRST, later)!;
  assert.equal(r.to, lastClosedDay(later));
  assert.equal((Date.parse(r.to) - Date.parse(r.from)) / 86400000 + 1, 30);
});

test('sin días guardados, o el primero todavía en cierre: no hay rango', () => {
  assert.equal(resolveRange(null, null, null, now), null);
  assert.equal(resolveRange(null, null, '2026-11-30', now), null);
});

test('rangos pedidos: válidos, invertidos, fuera de límites, inválidos y demasiado largos', () => {
  assert.deepEqual(resolveRange('2026-11-20', '2026-11-25', FIRST, now), { from: '2026-11-20', to: '2026-11-25', notes: [] });
  assert.deepEqual(resolveRange('2026-11-25', '2026-11-20', FIRST, now)!.notes, ['fechas invertidas']);
  const early = resolveRange('2026-10-01', '2026-11-20', FIRST, now)!;
  assert.equal(early.from, FIRST);assert.match(early.notes[0], /empieza el 17 nov/);
  const late = resolveRange('2026-11-20', '2026-12-25', FIRST, now)!;
  assert.equal(late.to, '2026-11-29');assert.match(late.notes[0], /todavía se están cerrando/);
  const before = resolveRange('2026-09-01', '2026-09-10', FIRST, now)!;
  assert.deepEqual([before.from, before.to], [FIRST, FIRST]);
  for (const [bad, expected, note] of [
    [['x', '2026-11-20'], [FIRST, '2026-11-20'], 'fecha «Desde» inválida'],
    [['2026-02-30', '2026-11-20'], [FIRST, '2026-11-20'], 'fecha «Desde» inválida'],
    [['2026-11-20', '<script>'], ['2026-11-20', '2026-11-29'], 'fecha «Hasta» inválida'],
  ] as const) {
    const r = resolveRange(bad[0], bad[1], FIRST, now)!;
    assert.deepEqual([r.from, r.to], expected);assert.deepEqual(r.notes, [note]);
  }
  const far = new Date('2027-06-01T09:00:00Z');
  const long = resolveRange(FIRST, '2027-05-01', FIRST, far)!;
  assert.equal((Date.parse(long.to) - Date.parse(long.from)) / 86400000 + 1, MAX_RANGE_DAYS);
  assert.match(long.notes.at(-1)!, /vista Meses/);
});

test('auditoría #197: nunca from > to, y cada aviso corresponde a lo pedido', () => {
  const cases: [string | null, string | null][] = [
    ['2027-01-01', '2027-02-01'], ['2027-01-01', null], [null, '2026-01-01'], ['2026-01-01', '2026-02-01'],
    ['2026-11-25', '2026-11-20'], ['x', 'y'], ['2026-12-25', '2026-10-01'], [null, null], ['2026-11-29', null],
  ];
  for (const [d, h] of cases) {
    const r = resolveRange(d, h, FIRST, now)!;
    assert.ok(r.from <= r.to, `${d}..${h}: ${r.from} > ${r.to}`);
    assert.ok(r.from >= FIRST && r.to <= '2026-11-29', `${d}..${h} fuera de límites`);
  }
  const future = resolveRange('2027-01-01', '2027-02-01', FIRST, now)!;
  assert.deepEqual([future.from, future.to], ['2026-11-29', '2026-11-29']);
  assert.ok(!future.notes.includes('fechas invertidas'));
  assert.deepEqual(resolveRange('2027-01-01', null, FIRST, now)!.notes, ['los días después del 29 nov todavía se están cerrando']);
  assert.deepEqual(resolveRange(null, '2026-01-01', FIRST, now)!.notes, ['el archivo diario empieza el 17 nov']);
  assert.deepEqual(resolveRange('2026-02-30', '2026-11-25', FIRST, now), { from: FIRST, to: '2026-11-25', notes: ['fecha «Desde» inválida'] });
  const oneBad = resolveRange('2026-11-20', 'nope', FIRST, now)!;
  assert.deepEqual([oneBad.from, oneBad.to], ['2026-11-20', '2026-11-29']);
});

test('eje X: lunes en días, «≈» solo en valores estimados', () => {
  const rows: DayRow[] = [{ day: '2026-11-24', visits: 40, pageviews: 50, sample_interval: 1 }];
  const cols = dayColumns(classifyDays(rows, FIRST, '2026-11-29', now), 'visits');
  assert.deepEqual(cols.filter((c) => c.tick).map((c) => c.key), ['2026-11-23']); // único lunes
  assert.deepEqual(dayColumns(classifyDays([], '2026-11-25', '2026-11-27', now), 'visits').filter((c) => c.tick).map((c) => c.key), ['2026-11-25']);
  const partial = columnsSvg([{ key: '2026-06', tick: '06/26', value: 100, hatched: true, approx: false, title: 't' }], { width: 800, height: 220, id: 'm', label: 'x' });
  assert.match(partial, />100</);assert.doesNotMatch(partial, /≈/);
});

test('estados: guardado, estimado, pendiente dentro de la ventana y sin dato fuera de ella; nunca cero', () => {
  const rows: DayRow[] = [
    { day: '2026-11-17', visits: 50, pageviews: 70, sample_interval: 10 },
    { day: '2026-11-19', visits: 39, pageviews: 43, sample_interval: 1 },
    { day: '2026-11-28', visits: 20, pageviews: 25, sample_interval: 1 },
  ];
  const points = classifyDays(rows, FIRST, '2026-11-29', now);
  const state = (day: string) => points.find((p) => p.day === day)!.state;
  assert.equal(points.length, 13);
  assert.equal(state('2026-11-17'), 'estimado');
  assert.equal(state('2026-11-19'), 'guardado');
  assert.equal(state('2026-11-20'), 'sin'); // ya salió de la ventana del cron
  assert.equal(state('2026-11-22'), 'sin');
  assert.equal(state('2026-11-23'), 'pendiente'); // primer día de la ventana
  assert.equal(state('2026-11-29'), 'pendiente'); // último día cerrado
  assert.ok(points.filter((p) => p.state === 'sin' || p.state === 'pendiente').every((p) => p.visits === null && p.pageviews === null));
});

test('resumen: la suma dice cuántos días suma y avisa si faltan', () => {
  const rows: DayRow[] = [
    { day: '2026-11-17', visits: 50, pageviews: 70, sample_interval: 10 },
    { day: '2026-11-18', visits: 120, pageviews: 130, sample_interval: 1 },
  ];
  const s = daySummary(classifyDays(rows, FIRST, '2026-11-19', now), 'visits');
  assert.equal(s.line, '2 de 3 días guardados · 1 sin dato');
  assert.equal(s.sum, '≈ 170 visitas, suma de los 2 días guardados (no es el total del periodo: faltan días)');
  const full = daySummary(classifyDays(rows.slice(1), '2026-11-18', '2026-11-18', now), 'pageviews');
  assert.equal(full.line, '1 de 1 día guardado');
  assert.equal(full.sum, '130 páginas vistas, suma del día guardado');
  assert.equal(daySummary(classifyDays([], '2026-11-20', '2026-11-21', now), 'visits').sum, 'Sin días guardados en este rango.');
});

test('SVG: estimados rayados, huecos con una marca por tramo, títulos escapados y escala redonda', () => {
  const rows: DayRow[] = [
    { day: '2026-11-17', visits: 50, pageviews: 70, sample_interval: 10 },
    { day: '2026-11-18', visits: 120, pageviews: 130, sample_interval: 1 },
  ];
  const points = classifyDays(rows, FIRST, '2026-11-22', now);
  const svg = columnsSvg(dayColumns(points, 'visits'), { width: 800, height: 220, id: 'r', label: 'A & <B>' });
  assert.match(svg, /aria-label="A &amp; &lt;B&gt;"/);
  assert.equal((svg.match(/fill="url\(#r\)"/g) ?? []).length, 1);
  assert.equal((svg.match(/class="gap"/g) ?? []).length, 1); // 19 al 22 nov: un solo tramo
  assert.equal((svg.match(/<title>/g) ?? []).length, 6);
  assert.match(svg, /<title>19 nov\. · — · Sin dato<\/title>|<title>19 nov · — · Sin dato<\/title>/);
  assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
  assert.equal(niceTop(120), 120);assert.equal(niceTop(121), 150);assert.equal(niceTop(3010), 4500);assert.equal(niceTop(0), 30);
  const empty = columnsSvg(dayColumns(classifyDays([], '2026-11-20', '2026-11-21', now), 'visits'), { width: 340, height: 240, id: 'e', label: 'x' });
  assert.doesNotMatch(empty, /NaN|undefined|Infinity/);
  const ninety = classifyDays([], '2026-09-01', '2026-11-29', now);
  assert.doesNotMatch(columnsSvg(dayColumns(ninety, 'visits'), { width: 340, height: 240, id: 'n', label: 'x' }), /NaN|undefined/);
});

test('URL: lee la vista y los enlaces conservan serie y rango', () => {
  const view = readView(new URL('https://x/admin?serie=paginas&desde=2026-11-17&hasta=2026-11-29'));
  assert.deepEqual(view, { vista: 'dias', serie: 'pageviews', desde: '2026-11-17', hasta: '2026-11-29' });
  assert.equal(viewHref(view, { vista: 'meses' }), '/admin?vista=meses&serie=paginas&desde=2026-11-17&hasta=2026-11-29#evolucion');
  assert.equal(viewHref(readView(new URL('https://x/admin?vista=raro')), {}), '/admin#evolucion');
});
