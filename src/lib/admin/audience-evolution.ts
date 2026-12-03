// Tarjeta «Evolución» del escritorio: rango de días, estados y SVG generado en el servidor.
// Diseño: docs/admin/vista-diaria-diseno.md. Solo lee D1; nunca consulta Cloudflare.
import type { AudienceEnv } from './audience';
import { dayRange, recentDays, DAY_QUERY_VERSION } from './audience-archive';

export const MAX_RANGE_DAYS = 92;
export const DEFAULT_RANGE_DAYS = 30;
const DAY_MS = 86400000;

export type DayState = 'guardado' | 'estimado' | 'pendiente' | 'sin';
export type DayRow = { day: string; visits: number; pageviews: number; sample_interval: number };
export type DayPoint = { day: string; state: DayState; visits: number | null; pageviews: number | null };
export type Range = { from: string; to: string; notes: string[] };

const validDay = (day: unknown): day is string =>
  typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().slice(0, 10) === day;
const shift = (day: string, days: number) => new Date(Date.parse(day) + days * DAY_MS).toISOString().slice(0, 10);
const span = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS) + 1;

/** Último día que el cron ya pudo archivar: el último de su ventana de reintentos. */
export function lastClosedDay(now: Date) { return recentDays(now).at(-1)!; }

/**
 * Corrige cualquier pedido al rango válido más cercano y explica el ajuste.
 * Devuelve null si todavía no hay ningún día guardado o si aún no hay días cerrados desde el primero.
 */
export function resolveRange(desde: string | null, hasta: string | null, firstDay: string | null, now: Date): Range | null {
  const max = lastClosedDay(now);
  if (!firstDay || firstDay > max) return null;
  const min = firstDay;
  const notes: string[] = [];
  const early = `el archivo diario empieza el ${shortDate(min)}`;
  const closing = `los días después del ${shortDate(max)} todavía se están cerrando`;
  // Cada fecha se valida por separado: una inválida no descarta la otra.
  const askedFrom = desde !== null && validDay(desde) ? desde : null;
  const askedTo = hasta !== null && validDay(hasta) ? hasta : null;
  if (desde !== null && askedFrom === null) notes.push('fecha «Desde» inválida');
  if (hasta !== null && askedTo === null) notes.push('fecha «Hasta» inválida');
  let from = askedFrom, to = askedTo;
  // Solo se intercambian dos fechas pedidas; una sola fecha nunca está «invertida».
  if (from !== null && to !== null && from > to) { [from, to] = [to, from]; notes.push('fechas invertidas'); }
  to ??= max;
  from ??= shift(to < max ? to : max, -(DEFAULT_RANGE_DAYS - 1));
  // Los dos extremos quedan dentro de [min, max]; el aviso sale solo si se pidió esa fecha.
  const clamp = (day: string, asked: boolean) => {
    if (day > max) { if (asked) notes.push(closing); return max; }
    if (day < min) { if (asked) notes.push(early); return min; }
    return day;
  };
  to = clamp(to, askedTo !== null);
  from = clamp(from, askedFrom !== null);
  if (from > to) from = to;
  if (span(from, to) > MAX_RANGE_DAYS) { from = shift(to, -(MAX_RANGE_DAYS - 1)); notes.push(`máximo ${MAX_RANGE_DAYS} días; para periodos más largos usá la vista Meses`); }
  return { from, to, notes: [...new Set(notes)] };
}

/** Un punto por día del rango. Un día sin fila nunca se convierte en cero. */
export function classifyDays(rows: DayRow[], from: string, to: string, now: Date): DayPoint[] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const retrying = new Set(recentDays(now));
  return dayRange(from, to).map((day) => {
    const row = byDay.get(day);
    if (row) return { day, state: row.sample_interval > 1 ? 'estimado' : 'guardado', visits: row.visits, pageviews: row.pageviews };
    return { day, state: retrying.has(day) ? 'pendiente' : 'sin', visits: null, pageviews: null };
  });
}

export async function firstArchivedDay(env: AudienceEnv): Promise<string | null> {
  if (!env.CONTACT_DB) throw Error('No configurado: falta CONTACT_DB.');
  const row = await env.CONTACT_DB.prepare('SELECT MIN(day) AS day FROM audience_days WHERE query_version = ?').bind(DAY_QUERY_VERSION).first<{ day: string | null }>();
  return row?.day ?? null;
}

export async function dayHistory(env: AudienceEnv, from: string, to: string): Promise<DayRow[]> {
  if (!env.CONTACT_DB) throw Error('No configurado: falta CONTACT_DB.');
  if (span(from, to) > MAX_RANGE_DAYS) throw Error('Rango superior al máximo.');
  const rows = await env.CONTACT_DB.prepare('SELECT day, visits, pageviews, sample_interval FROM audience_days WHERE query_version = ? AND day >= ? AND day <= ? ORDER BY day')
    .bind(DAY_QUERY_VERSION, from, to).all<DayRow>();
  return rows.results;
}

export function shortDate(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('es-CR', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

/** `hatched` = rayado (estimado, parcial o provisional); `approx` = el valor es estimado y lleva «≈». */
export type Column = { key: string; tick: string; value: number | null; hatched: boolean; approx: boolean; title: string };

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const fmt = (n: number) => n.toLocaleString('es');

/** Escala con tres líneas guía en valores redondos. */
export function niceTop(max: number) {
  const step = max > 1500 ? 500 : max > 150 ? 50 : 10;
  return Math.max(3 * step, Math.ceil(max / (3 * step)) * 3 * step);
}

/**
 * Columnas SVG con una sola serie y un solo eje. Los estimados van rayados,
 * los tramos sin valor llevan una marca punteada en la base y cada franja tiene <title>.
 */
export function columnsSvg(columns: Column[], o: { width: number; height: number; id: string; label: string }) {
  const L = o.width < 500 ? 34 : 40, B = 24, T = 16, W = o.width, H = o.height;
  const values = columns.flatMap((c) => (c.value === null ? [] : [c.value]));
  const max = Math.max(0, ...values), top = niceTop(max);
  const cw = (W - L) / Math.max(1, columns.length);
  const y = (v: number) => T + (H - T - B) * (1 - v / top);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const firstMax = columns.find((c) => c.value === max && max > 0);
  const last = [...columns].reverse().find((c) => c.value !== null);
  // Solo las columnas con rótulo (lunes o meses); se raleán para que no se pisen.
  const ticked = columns.filter((c) => c.tick);
  const every = Math.max(1, Math.ceil(ticked.length / (W < 500 ? 5 : 10)));
  const showTick = new Set(ticked.filter((_, i) => i % every === 0));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(o.label)}"><defs><pattern id="${o.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="surface"/><rect width="2.5" height="6" class="serie"/></pattern></defs>`;
  for (let g = 0; g <= 3; g++) {
    const v = (top * g) / 3, yy = r2(y(v));
    s += `<line x1="${L}" x2="${W}" y1="${yy}" y2="${yy}" class="grid"/><text x="${L - 6}" y="${r2(yy + 4)}" text-anchor="end" class="axis">${fmt(Math.round(v))}</text>`;
  }
  for (let i = 0; i < columns.length;) {
    if (columns[i].value !== null) { i++; continue; }
    let j = i;
    while (j + 1 < columns.length && columns[j + 1].value === null) j++;
    s += `<line x1="${r2(L + i * cw + 2)}" x2="${r2(L + (j + 1) * cw - 2)}" y1="${H - B - 2}" y2="${H - B - 2}" class="gap"/>`;
    i = j + 1;
  }
  columns.forEach((c, k) => {
    const x = L + k * cw, bw = Math.max(2, cw - 2);
    if (c.value !== null && c.value > 0) {
      const yy = y(c.value), r = Math.min(4, bw / 2, H - B - yy);
      s += `<path d="M${r2(x + 1)} ${H - B}V${r2(yy + r)}q0 -${r2(r)} ${r2(r)} -${r2(r)}h${r2(bw - 2 * r)}q${r2(r)} 0 ${r2(r)} ${r2(r)}V${H - B}Z" ${c.hatched ? `fill="url(#${o.id})" class="hatched"` : 'class="serie"'}/>`;
      if (c === firstMax || c === last) s += `<text x="${r2(x + cw / 2)}" y="${r2(yy - 5)}" text-anchor="middle" class="value">${c.approx ? '≈' : ''}${fmt(c.value)}</text>`;
    }
    s += `<rect x="${r2(x)}" y="${T}" width="${r2(cw)}" height="${H - T}" fill="transparent"><title>${escape(c.title)}</title></rect>`;
    if (showTick.has(c)) s += `<text x="${r2(x + cw / 2)}" y="${H - 6}" text-anchor="middle" class="axis">${escape(c.tick)}</text>`;
  });
  return s + '</svg>';
}

export const STATE_LABEL: Record<DayState, string> = {
  guardado: 'Guardado',
  estimado: 'Guardado, estimado (≈)',
  pendiente: 'Pendiente: el cron lo reintenta',
  sin: 'Sin dato',
};

export function dayColumns(points: DayPoint[], serie: 'visits' | 'pageviews'): Column[] {
  const name = serie === 'visits' ? 'visitas' : 'páginas vistas';
  // El eje marca los lunes; un rango sin lunes rotula su primer día.
  const monday = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay() === 1;
  const anyMonday = points.some((p) => monday(p.day));
  return points.map((p, k) => {
    const value = p[serie];
    return {
      key: p.day, tick: monday(p.day) || (!anyMonday && k === 0) ? shortDate(p.day) : '', value,
      hatched: p.state === 'estimado', approx: p.state === 'estimado',
      title: `${shortDate(p.day)} · ${value === null ? '—' : `${p.state === 'estimado' ? '≈ ' : ''}${fmt(value)} ${name}`} · ${STATE_LABEL[p.state]}`,
    };
  });
}

/** Resumen del rango. La suma nunca se presenta como total si faltan días. */
export function daySummary(points: DayPoint[], serie: 'visits' | 'pageviews') {
  const saved = points.filter((p) => p[serie] !== null);
  const count = (state: DayState) => points.filter((p) => p.state === state).length;
  const parts = [`${saved.length} de ${points.length} ${points.length === 1 ? 'día guardado' : 'días guardados'}`];
  if (count('sin')) parts.push(`${count('sin')} sin dato`);
  if (count('pendiente')) parts.push(`${count('pendiente')} ${count('pendiente') === 1 ? 'pendiente' : 'pendientes'}`);
  const name = serie === 'visits' ? 'visitas' : 'páginas vistas';
  const total = saved.reduce((sum, p) => sum + p[serie]!, 0);
  const sum = saved.length
    ? `${count('estimado') ? '≈ ' : ''}${fmt(total)} ${name}, ${saved.length === 1 ? 'suma del día guardado' : `suma de los ${saved.length} días guardados`}${saved.length < points.length ? ' (no es el total del periodo: faltan días)' : ''}`
    : 'Sin días guardados en este rango.';
  return { line: parts.join(' · '), sum };
}

export type View = { vista: 'dias' | 'meses'; serie: 'visits' | 'pageviews'; desde: string | null; hasta: string | null };
export function readView(url: URL): View {
  const p = url.searchParams;
  return {
    vista: p.get('vista') === 'meses' ? 'meses' : 'dias',
    serie: p.get('serie') === 'paginas' ? 'pageviews' : 'visits',
    desde: p.get('desde') || null,
    hasta: p.get('hasta') || null,
  };
}
/** Enlace del escritorio que conserva la vista, la serie y el rango. */
export function viewHref(view: View, change: Partial<View>) {
  const v = { ...view, ...change }, p = new URLSearchParams();
  if (v.vista === 'meses') p.set('vista', 'meses');
  if (v.serie === 'pageviews') p.set('serie', 'paginas');
  if (v.desde) p.set('desde', v.desde);
  if (v.hasta) p.set('hasta', v.hasta);
  const q = p.toString();
  return `/admin${q ? `?${q}` : ''}#evolucion`;
}
export { shift as shiftDay };
