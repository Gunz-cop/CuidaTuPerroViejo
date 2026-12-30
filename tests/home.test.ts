import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import type { HomeReading } from '../src/data/home-readings';
import {
  DIAS_NOVEDADES, catalogo, cuentaConLasPerras, enlaceLunaYDakota, fechaLegible, indicePorTema,
  edadEnAnios, novedadesScript, resolverLecturas, type HomeEntry,
} from '../src/lib/home';

const AHORA = new Date('2026-12-30T12:00:00Z');
const articulo = (id: string, datos: Partial<HomeEntry['data']> = {}): HomeEntry => ({
  id,
  data: { title: id, pilar: 'salud-perros-mayores', status: 'Publicado', datePublished: '2026-12-01', ...datos },
});
const lectura = (id: string): HomeReading => ({ id, rotulo: id });

test('el catálogo deja solo lo publicado, por fecha descendente e identificador', () => {
  const orden = catalogo([
    articulo('b'), articulo('a'), articulo('nuevo', { datePublished: '2026-12-25' }),
    articulo('borrador', { status: 'Borrador', datePublished: '2030-01-01' }),
  ], AHORA).map(({ id }) => id);
  assert.deepEqual(orden, ['nuevo', 'a', 'b']);
});

test('una fecha inválida o futura detiene el build con el artículo y el motivo', () => {
  assert.throws(() => catalogo([articulo('x', { datePublished: '2026-02-30' })], AHORA), /«x».*inválida/);
  assert.throws(() => catalogo([articulo('x', { datePublished: 'ayer' })], AHORA), /«x».*inválida/);
  assert.throws(() => catalogo([articulo('x', { datePublished: '2027-01-15' })], AHORA), /«x».*futura/);
  assert.doesNotThrow(() => catalogo([articulo('x', { datePublished: '2026-12-31' })], AHORA));
});

test('una selección inválida detiene el build con la entrada y el motivo', () => {
  const entradas = [articulo('a'), articulo('borrador', { status: 'Borrador' }), articulo('comparativa')];
  assert.deepEqual(resolverLecturas(entradas, [lectura('a')], []).map(({ entry }) => entry.id), ['a']);
  assert.throws(() => resolverLecturas(entradas, [lectura('nada')], []), /«nada» no existe/);
  assert.throws(() => resolverLecturas(entradas, [lectura('borrador')], []), /«borrador» no está publicado/);
  assert.throws(() => resolverLecturas(entradas, [lectura('comparativa')], ['comparativa']), /«comparativa» es una comparativa comercial/);
});

test('el índice conserva seis temas, cuenta una vez cada artículo y excluye herramientas', () => {
  const { grupos, total } = indicePorTema(catalogo([
    articulo('a'), articulo('b', { pilar: 'cuidados-paliativos-perros' }), articulo('h', { pilar: 'herramientas' }),
  ], AHORA));
  assert.equal(grupos.length, 6);
  assert.equal(total, 2);
  assert.deepEqual(grupos.map(({ articulos }) => articulos.length), [1, 0, 0, 0, 0, 1]);
  const vacio = indicePorTema([]);
  assert.equal(vacio.total, 0);
  assert.equal(vacio.grupos.length, 6);
});

test('Luna y Dakota: ambas cuentan una vez y el texto se adapta al total', () => {
  const entradas = [
    articulo('dos', { perros: ['luna', 'dakota'] }), articulo('una', { perros: ['dakota'] }),
    articulo('lista-vacia', { perros: [] }), articulo('sin-campo'),
    articulo('baja', { perros: ['luna'], status: 'Retirado' }),
  ];
  assert.equal(entradas.filter(cuentaConLasPerras).length, 2);
  assert.equal(enlaceLunaYDakota(12), 'Las 12 guías que escribimos con Luna y Dakota');
  assert.equal(enlaceLunaYDakota(1), 'La guía que escribimos con Luna y Dakota');
  assert.equal(enlaceLunaYDakota(0), 'Conoce a Luna y Dakota');
});

/** Ejecuta el script de <head> con una fecha local fija y dice si marca la página. */
const vigente = (publicado: string, anio: number, mes: number, dia: number, hora = 12): boolean => {
  let marca = false;
  class Fecha extends Date { constructor() { super(anio, mes - 1, dia, hora); } }
  const documento = {
    documentElement: { toggleAttribute: (_: string, valor: boolean) => { marca = valor; } },
    addEventListener: () => undefined,
  };
  runInNewContext(novedadesScript(publicado), { document: documento, addEventListener: () => undefined, Date: Object.assign(Fecha, { UTC: Date.UTC }), Math });
  return marca;
};

test('las novedades se ven hasta el día 60 y desaparecen el 61', () => {
  assert.equal(DIAS_NOVEDADES, 60);
  assert.equal(vigente('2026-12-14', 2026, 12, 14, 0), true);
  assert.equal(vigente('2026-12-14', 2027, 2, 12, 23), true);
  assert.equal(vigente('2026-12-14', 2027, 2, 13, 0), false);
  // Publicado «mañana» para quien visita desde un huso más atrasado.
  assert.equal(vigente('2026-12-14', 2026, 12, 13, 22), true);
  assert.equal(novedadesScript(undefined), '');
});

test('la fecha se lee completa', () => {
  assert.equal(fechaLegible('2026-12-05'), '5 dic 2026');
});

test('la edad cumple años en el mes de nacimiento', () => {
  assert.equal(edadEnAnios({ anio: 2014, mes: 4 }, new Date(2027, 2, 31)), 12);
  assert.equal(edadEnAnios({ anio: 2014, mes: 4 }, new Date(2027, 3, 1)), 13);
  assert.equal(edadEnAnios({ anio: 2015, mes: 10 }, new Date(2027, 0, 15)), 11);
});
