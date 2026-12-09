/**
 * Gráficos SVG del panel de visitas, generados en el servidor y sin dependencias (SDD §11).
 * Los colores viven en CSS (clases `serie`, `linea`, `rejilla`, `eje`…), con su versión de modo
 * oscuro; aquí solo hay geometría. Cada gráfico tiene su tabla equivalente en la página.
 */

export interface Columna {
  clave: string;
  /** Rótulo del eje X; vacío para no rotular. */
  rotulo: string;
  valor: number | null;
  /** Rayado: mes provisional o en curso, día en curso. */
  rayado: boolean;
  /** Texto de la ayuda emergente nativa (`<title>`). */
  titulo: string;
}

export interface OpcionesGrafico {
  ancho: number;
  alto: number;
  /** Id único del patrón de rayado dentro de la página. */
  id: string;
  etiqueta: string;
  /** Línea opcional sobre las columnas («últimos 7 días»), un valor por columna. */
  linea?: (number | null)[];
}

const escapar = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const r2 = (n: number) => Math.round(n * 100) / 100;
export const formato = (n: number) => Math.round(n).toLocaleString('es-CR');

/**
 * Escala «redonda» del eje: tope 1, 2, 2,5 o 5 por potencia de diez, con divisiones que dan
 * marcas redondas (0,2 · 0,5 · 0,5 · 1 por potencia).
 */
export function escalaRedonda(max: number): { tope: number; divisiones: number } {
  if (max <= 0) return { tope: 1, divisiones: 1 };
  const p = 10 ** Math.floor(Math.log10(max));
  for (const [m, divisiones] of [[1, 5], [2, 4], [2.5, 5], [5, 5], [10, 5]] as const) if (m * p >= max) return { tope: m * p, divisiones };
  return { tope: 10 * p, divisiones: 5 };
}

export function columnasSvg(columnas: Columna[], o: OpcionesGrafico): string {
  const izq = o.ancho < 500 ? 36 : 44;
  const abajo = 24;
  const arriba = 18;
  const { ancho: W, alto: H } = o;
  const valores = [...columnas.flatMap((c) => (c.valor === null ? [] : [c.valor])), ...(o.linea ?? []).flatMap((v) => (v === null ? [] : [v]))];
  const max = Math.max(0, ...valores);
  const { tope, divisiones } = escalaRedonda(max);
  const cw = (W - izq) / Math.max(1, columnas.length);
  const y = (v: number) => arriba + (H - arriba - abajo) * (1 - v / tope);
  const base = H - abajo;
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapar(o.etiqueta)}"><defs><pattern id="${o.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="superficie"/><rect width="2.5" height="6" class="serie"/></pattern></defs>`;
  // Rejilla recesiva con marcas redondas.
  for (let g = 0; g <= divisiones; g += 1) {
    const v = (tope * g) / divisiones;
    const yy = r2(y(v));
    s += `<line x1="${izq}" x2="${W}" y1="${yy}" y2="${yy}" class="rejilla"/><text x="${izq - 6}" y="${r2(yy + 4)}" text-anchor="end" class="eje">${formato(v)}</text>`;
  }
  // Huecos: una raya discontinua en la base donde no hay dato (nunca una barra a 0).
  for (let i = 0; i < columnas.length;) {
    if (columnas[i].valor !== null) { i += 1; continue; }
    let j = i;
    while (j + 1 < columnas.length && columnas[j + 1].valor === null) j += 1;
    s += `<line x1="${r2(izq + i * cw + 2)}" x2="${r2(izq + (j + 1) * cw - 2)}" y1="${base - 2}" y2="${base - 2}" class="hueco"/>`;
    i = j + 1;
  }
  const ultimo = [...columnas].reverse().find((c) => c.valor !== null);
  const mayor = columnas.find((c) => c.valor === max && max > 0);
  // Cada 5 rótulos como mucho en móvil y 10 en escritorio, para que no se pisen.
  const rotuladas = columnas.filter((c) => c.rotulo);
  const cada = Math.max(1, Math.ceil(rotuladas.length / (W < 500 ? 5 : 10)));
  const visibles = new Set(rotuladas.filter((_, i) => i % cada === 0));
  columnas.forEach((c, k) => {
    const x = izq + k * cw;
    const bw = Math.max(2, cw - 2); // 2 px de separación entre columnas
    if (c.valor !== null && c.valor > 0) {
      const yy = y(c.valor);
      const r = Math.min(4, bw / 2, base - yy);
      s += `<path d="M${r2(x + 1)} ${base}V${r2(yy + r)}q0 -${r2(r)} ${r2(r)} -${r2(r)}h${r2(bw - 2 * r)}q${r2(r)} 0 ${r2(r)} ${r2(r)}V${base}Z" ${c.rayado ? `fill="url(#${o.id})" class="rayada"` : 'class="serie"'}/>`;
      if (c === mayor || c === ultimo) s += `<text x="${r2(x + cw / 2)}" y="${r2(yy - 5)}" text-anchor="middle" class="valor">${formato(c.valor)}</text>`;
    }
    if (visibles.has(c)) s += `<text x="${r2(x + cw / 2)}" y="${H - 6}" text-anchor="middle" class="eje">${escapar(c.rotulo)}</text>`;
  });
  if (o.linea) {
    // Tramos continuos de la línea; se corta donde falta un valor.
    let d = '';
    let abierto = false;
    o.linea.forEach((v, k) => {
      if (v === null) { abierto = false; return; }
      d += `${abierto ? 'L' : 'M'}${r2(izq + k * cw + cw / 2)} ${r2(y(v))}`;
      abierto = true;
    });
    if (d) s += `<path d="${d}" class="linea" fill="none"/>`;
  }
  // Zonas de ayuda emergente más anchas que la marca.
  columnas.forEach((c, k) => {
    s += `<rect x="${r2(izq + k * cw)}" y="${arriba}" width="${r2(cw)}" height="${H - arriba}" fill="transparent"><title>${escapar(c.titulo)}</title></rect>`;
  });
  return `${s}</svg>`;
}
