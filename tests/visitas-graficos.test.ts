import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escalaRedonda, anchoParaColumnas, columnasSvg, COLUMNA_MIN, disposicionValores, type Columna } from '../src/lib/visitas/graficos';

const dias = (valores: (number | null)[]): Columna[] =>
  valores.map((valor, k) => ({ clave: `d${k}`, rotulo: '', valor, rayado: false, titulo: `día ${k}` }));
const cifras = (svg: string) => [...svg.matchAll(/class="valor">([^<]*)</g)].map((m) => m[1]);

test('cada día con dato lleva su cifra, incluido el 0; un día sin dato no lleva ninguna', () => {
  const valores = [29, 20, 31, 22, 0, null, 39, 26, 38, 49, 18, 22, 25];
  const svg = columnasSvg(dias(valores), { ancho: 820, alto: 240, id: 'p', etiqueta: 'x' });
  assert.deepEqual(cifras(svg), ['29', '20', '31', '22', '0', '39', '26', '38', '49', '18', '22', '25']);
});

test('30 días: horizontales en escritorio, verticales en móvil sin desplazar', () => {
  const treinta = dias(Array.from({ length: 30 }, (_, k) => 20 + k));
  const ancho = anchoParaColumnas(30, 820, COLUMNA_MIN.ancho);
  const movil = anchoParaColumnas(30, 340, COLUMNA_MIN.angosto);
  assert.equal(ancho, 820);
  assert.equal(movil, 340);
  assert.equal(disposicionValores(treinta, (ancho - 44) / 30).vertical, false);
  const m = disposicionValores(treinta, (movil - 36) / 30);
  assert.equal(m.vertical, true);
  assert.ok(m.cuerpo >= 9, `letra ${m.cuerpo}`);
  assert.equal(cifras(columnasSvg(treinta, { ancho: movil, alto: 220, id: 'p', etiqueta: 'x' })).length, 30);
});

test('90 días: el gráfico crece para que la letra no baje de 9', () => {
  const noventa = dias(Array.from({ length: 90 }, () => 120));
  for (const [base, min, izq] of [[820, COLUMNA_MIN.ancho, 44], [340, COLUMNA_MIN.angosto, 36]] as const) {
    const ancho = anchoParaColumnas(90, base, min);
    assert.ok(ancho > base);
    const d = disposicionValores(noventa, (ancho - izq) / 90);
    assert.ok(d.cuerpo >= 9, `letra ${d.cuerpo}`);
    assert.equal(cifras(columnasSvg(noventa, { ancho, alto: 220, id: 'p', etiqueta: 'x' })).length, 90);
  }
});

test('el espacio de arriba deja sitio a la cifra vertical de la columna más alta', () => {
  const d = disposicionValores(dias([1000, 50]), 10);
  assert.equal(d.vertical, true);
  assert.ok(d.arriba >= 8 + 5 * d.cuerpo * 0.6);
});

test('31 días entre diciembre y enero: 31 zonas, fecha de corte y media sin interpolar huecos', () => {
  const columnas = dias(Array.from({ length: 31 }, (_,i)=>i===15?null:i));
  columnas[16].cambioAnio=true;
  columnas[30].rayado=true;
  const svg=columnasSvg(columnas,{ ancho:1408,alto:292,id:'fin-anio',etiqueta:'Diciembre y enero',
    linea:columnas.map(c=>c.valor) });
  assert.equal(svg.match(/data-punto=/g)?.length,31);
  assert.equal(cifras(svg).length,30);
  assert.match(svg,/stroke-dasharray="4 4"/);
  assert.match(svg,/class="rayada"/);
  assert.match(svg,/<path d="M[^"]+M[^"]+" class="linea"/);
});

test('la escala no deja medio gráfico vacío y sus marcas son enteras y distintas', () => {
  assert.deepEqual(escalaRedonda(5099), { tope: 6000, divisiones: 3 });
  for (let max = 1; max <= 12000; max += max < 200 ? 1 : 97) {
    const { tope, divisiones } = escalaRedonda(max);
    assert.ok(tope >= max, `${max}: ${tope}`);
    assert.ok(max / tope >= 0.5, `${max} ocupa menos de la mitad de ${tope}`);
    assert.equal(tope % divisiones, 0, `${max}: marcas de ${tope / divisiones}`);
  }
});

test('la cifra sube por encima de la línea de la media solo cuando la línea la cruzaría', () => {
  const o = { ancho: 616, alto: 292, id: 'm', etiqueta: 'x' };
  const columnas = dias([200, 200, 200]);
  const alturas = (linea?: (number | null)[]) =>
    [...columnasSvg(columnas, { ...o, linea }).matchAll(/ y="([\d.]+)"[^>]*class="valor"/g)].map((m) => Number(m[1]));
  const [libre] = alturas();
  const [cruzada, porDebajo, sinMedia] = alturas([195, 100, null]);
  assert.ok(cruzada <= libre);
  assert.equal(porDebajo, libre);
  assert.equal(sinMedia, libre);
  const bajas = columnasSvg(dias([170, 250]), { ...o, linea: [180, 180] });
  const y = Number(bajas.match(/ y="([\d.]+)"[^>]*class="valor">170</)![1]);
  const linea = Number(bajas.match(/<path d="M[\d.]+ ([\d.]+)/)![1]);
  assert.ok(y < linea, 'la cifra queda sobre la línea');
});

test('la inicial del día va bajo cada columna y la fecha en su propia fila', () => {
  const columnas = dias([1, 2]).map((c, k) => ({ ...c, inicial: 'LM'[k], rotulo: k ? '' : '14 dic' }));
  const svg = columnasSvg(columnas, { ancho: 200, alto: 292, id: 'i', etiqueta: 'x' });
  assert.equal(svg.match(/class="eje inicial"/g)?.length, 2);
  assert.match(svg, /y="267"[^>]*>L</);
  assert.match(svg, /y="286"[^>]*>14 dic</);
});
