/**
 * Gráficos SVG del panel de visitas, generados en el servidor y sin dependencias (SDD §11).
 * Los colores viven en CSS (clases `serie`, `linea`, `rejilla`, `eje`…), con su versión de modo
 * oscuro; aquí solo hay geometría. Cada gráfico tiene su tabla equivalente en la página.
 */

export interface Columna {
  clave: string;
  provisional?: boolean;
  pico?: boolean;
  cambioAnio?: boolean;
  /** Inicial del día de la semana, en una segunda fila bajo el eje. */
  inicial?: string;
  finde?: boolean;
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
 * Escala «redonda» del eje: el menor tope de la lista (por potencia de diez) que cubre el máximo,
 * con divisiones que dan marcas redondas y enteras. Los topes intermedios (3, 4, 6, 8) evitan que
 * un máximo de 5 100 deje medio gráfico vacío bajo un tope de 10 000.
 */
export function escalaRedonda(max: number): { tope: number; divisiones: number } {
  if (max <= 0) return { tope: 1, divisiones: 1 };
  const p = 10 ** Math.floor(Math.log10(max));
  for (const [m, divisiones] of [[1, 5], [2, 4], [2.5, 5], [3, 3], [4, 4], [5, 5], [6, 3], [8, 4], [10, 5]] as const) {
    const tope = m * p;
    if (tope >= max && Number.isInteger(tope)) return { tope, divisiones: Math.min(divisiones, tope) };
  }
  return { tope: 10 * p, divisiones: 5 };
}

/** Ancho mínimo de columna con el que un rótulo vertical sigue siendo legible (en unidades del SVG). */
export const COLUMNA_MIN = { angosto: 10, ancho: 11 } as const;

/**
 * Ancho del SVG para que cada columna mida al menos `minimo`: con muchas columnas el gráfico
 * crece y la página lo desplaza en horizontal, en vez de encoger las cifras hasta no leerse.
 */
export function anchoParaColumnas(n: number, anchoBase: number, minimo: number): number {
  const izq = anchoBase < 500 ? 36 : 44;
  return Math.max(anchoBase, Math.ceil(izq + n * minimo));
}

/**
 * Rótulo de valor de cada columna. Horizontal si cabe en el ancho de la columna; si no,
 * vertical (de abajo arriba), con la letra ajustada al ancho. Devuelve también el espacio
 * que hay que dejar arriba para que el rótulo de la columna más alta no se salga.
 */
export function disposicionValores(columnas: Columna[], cw: number) {
  const textos = columnas.map((c) => (c.valor === null ? '' : formato(c.valor)));
  const largo = Math.max(1, ...textos.map((t) => t.length));
  const cuerpo = 11;
  const anchoTexto = (n: number, t: number) => n * t * 0.62;
  if (anchoTexto(largo, cuerpo) + 2 <= cw) return { vertical: false, cuerpo, arriba: 18 };
  const vertical = Math.max(7, Math.min(cuerpo, cw - 1));
  return { vertical: true, cuerpo: r2(vertical), arriba: Math.ceil(8 + anchoTexto(largo, vertical)) };
}

export function columnasSvg(columnas: Columna[], o: OpcionesGrafico): string {
  const izq = o.ancho < 500 ? 36 : 44;
  // La segunda fila del eje solo existe si las columnas traen la inicial del día.
  const abajo = columnas.some((c) => c.inicial) ? 40 : 24;
  const { ancho: W, alto: H } = o;
  const cw = (W - izq) / Math.max(1, columnas.length);
  // Cada columna con dato lleva su cifra; el espacio de arriba depende de cómo quepan.
  const rotulo = disposicionValores(columnas, cw);
  const arriba = rotulo.arriba;
  const valores = [...columnas.flatMap((c) => (c.valor === null ? [] : [c.valor])), ...(o.linea ?? []).flatMap((v) => (v === null ? [] : [v]))];
  const max = Math.max(0, ...valores);
  const { tope, divisiones } = escalaRedonda(max);
  const y = (v: number) => arriba + (H - arriba - abajo) * (1 - v / tope);
  const base = H - abajo;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${escapar(o.etiqueta)}"><defs><pattern id="${o.id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="superficie"/><rect width="1.6" height="6" class="serie"/></pattern></defs>`;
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
  // Con columnas anchas caben todos; si no, 5 rótulos como mucho en móvil y 10 en escritorio.
  const rotuladas = columnas.filter((c) => c.rotulo);
  const cada = cw >= 40 ? 1 : Math.max(1, Math.ceil(rotuladas.length / (W < 500 ? 5 : 10)));
  const visibles = new Set(rotuladas.filter((_, i) => i % cada === 0));
  const cifras: string[] = [];
  columnas.forEach((c, k) => {
    const x = izq + k * cw;
    const bw = Math.min(68, Math.max(2, cw * .74));
    const cx = x + cw / 2;
    if (c.cambioAnio && k > 0) s += `<line x1="${x}" x2="${x}" y1="4" y2="${base}" stroke="currentColor" stroke-dasharray="4 4"/>`;
    if (c.valor !== null && c.valor > 0) {
      const yy = y(c.valor);
      const r = Math.min(4, bw / 2, base - yy);
      s += `<path d="M${r2(cx - bw / 2)} ${base}V${r2(yy + r)}q0 -${r2(r)} ${r2(r)} -${r2(r)}h${r2(bw - 2 * r)}q${r2(r)} 0 ${r2(r)} ${r2(r)}V${base}Z" ${c.rayado ? `fill="url(#${o.id})" class="rayada"` : c.pico ? 'class="serie pico"' : c.provisional ? 'class="serie provisional"' : 'class="serie"'}/>`;
    }
    // La cifra de cada día con dato, también el 0; un día sin dato no lleva cifra (I-4).
    if (c.valor !== null) {
      let yy = y(c.valor);
      // Si la línea de la media cruzaría la cifra, la cifra sube justo por encima de la línea.
      const media = o.linea?.[k];
      if (media != null && !rotulo.vertical && y(media) <= yy + 3 && y(media) >= yy - 20) yy = y(media) - 3;
      const texto = formato(c.valor);
      // Altura de la línea en esta columna: el navegador la usa si tiene que girar la cifra.
      const dato = media != null ? ` data-media="${r2(y(media))}"` : '';
      cifras.push(rotulo.vertical
        ? `<text${dato} data-centro="${r2(cx)}" x="${r2(cx + rotulo.cuerpo * 0.35)}" y="${r2(yy - 4)}" transform="rotate(-90 ${r2(cx + rotulo.cuerpo * 0.35)} ${r2(yy - 4)})" font-size="${rotulo.cuerpo}" class="valor">${texto}</text>`
        : `<text${dato} x="${r2(cx)}" y="${r2(yy - 5)}" text-anchor="middle" font-size="${rotulo.cuerpo}" class="valor">${texto}</text>`);
    }
    if (c.inicial) s += `<text x="${r2(cx)}" y="${base + 15}" text-anchor="middle" class="eje inicial${c.finde ? ' finde' : ''}">${escapar(c.inicial)}</text>`;
    if (visibles.has(c)) s += `<text x="${r2(cx)}" y="${H - 6}" text-anchor="middle" class="eje">${escapar(c.rotulo)}</text>`;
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
    // Un punto solo donde la línea no llega a dibujarse (valor aislado) y en el último valor.
    const ultimo = o.linea.findLastIndex((v) => v !== null);
    o.linea.forEach((v, k) => {
      const aislado = o.linea![k - 1] == null && o.linea![k + 1] == null;
      if (v !== null && (aislado || k === ultimo)) s += `<circle class="media" cx="${r2(izq+(k+.5)*cw)}" cy="${r2(y(v))}" r="3"/>`;
    });
    if (d) s += `<path d="${d}" class="linea" fill="none"/>`;
  }
  // Las cifras van encima de la línea de la media, con un halo del color del fondo.
  s += cifras.join('');
  // Zonas de ayuda emergente más anchas que la marca.
  columnas.forEach((c, k) => {
    s += `<rect x="${r2(izq + k * cw)}" y="${arriba}" width="${r2(cw)}" height="${H - arriba}" fill="transparent" data-punto="${k}"><title>${escapar(c.titulo)}</title></rect>`;
  });
  return `${s}</svg>`;
}
