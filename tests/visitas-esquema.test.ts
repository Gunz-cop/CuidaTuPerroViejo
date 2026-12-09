import assert from 'node:assert/strict';
import { test } from 'node:test';
import { crearBaseVisitas } from './helpers/d1-sqlite';

// SDD §5 sobre SQLite real: tablas, CHECK a prueba de NULL (criterio 9) y trigger de I-9.

const insertar = (clase: string, motivo: string | null, extra: Partial<{ vid: string | null; consent: string; ruta: string | null }> = {}) => {
  const { sqlite } = base;
  sqlite.prepare(`INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva)
    VALUES (1, '2026-12-08', ?, 'directo', NULL, 'CR', 'movil', 'Safari', ?, ?, ?, ?, 0)`)
    .run(extra.ruta === undefined ? '/' : extra.ruta, extra.consent ?? 'n', clase, motivo, extra.vid ?? null);
};
let base = crearBaseVisitas();

test('la migración crea las seis tablas, los índices y los dos triggers de la SDD §5', () => {
  base = crearBaseVisitas();
  const objetos = base.sqlite.prepare(`SELECT type, name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name`).all()
    .map((fila) => `${fila.type}:${fila.name}`);
  assert.deepEqual(objetos, [
    'index:eventos_dia_clase', 'index:eventos_ts', 'index:eventos_vid', 'index:personas_ultima',
    'table:desgloses', 'table:dueno_dispositivos', 'table:dueno_ips', 'table:eventos', 'table:personas', 'table:resumenes',
    'trigger:resumenes_cerrados_inmutables', 'trigger:resumenes_cerrados_no_borrar',
  ]);
});

test('criterio 9: los CHECK rechazan bot o invalido sin motivo y lector con motivo', () => {
  base = crearBaseVisitas();
  assert.throws(() => insertar('bot', null), /CHECK constraint failed/);
  assert.throws(() => insertar('invalido', null, { ruta: null }), /CHECK constraint failed/);
  assert.throws(() => insertar('lector', 'ua'), /CHECK constraint failed/);
  assert.throws(() => insertar('dueno', 'ruta'), /CHECK constraint failed/);
  assert.throws(() => insertar('bot', 'ruta'), /CHECK constraint failed/);
  assert.throws(() => insertar('invalido', 'ua', { ruta: null }), /CHECK constraint failed/);
  // Combinaciones válidas.
  insertar('bot', 'ua');
  insertar('bot', 'centro_datos');
  insertar('bot', 'tope_persona');
  insertar('invalido', 'ruta', { ruta: null });
  insertar('lector', null);
  insertar('dueno', null);
  assert.equal(base.filas('eventos').length, 6);
});

test('vid solo en lector con consent a', () => {
  base = crearBaseVisitas();
  assert.throws(() => insertar('lector', null, { vid: 'x', consent: 'n' }), /CHECK constraint failed/);
  assert.throws(() => insertar('dueno', null, { vid: 'x', consent: 'a' }), /CHECK constraint failed/);
  assert.throws(() => insertar('bot', 'ua', { vid: 'x', consent: 'a' }), /CHECK constraint failed/);
  insertar('lector', null, { vid: 'x', consent: 'a' });
});

test('I-9: un resumen cerrado no se actualiza ni se borra (el trigger aborta)', () => {
  base = crearBaseVisitas();
  const { sqlite } = base;
  sqlite.exec(`INSERT INTO resumenes VALUES ('dia','2026-12-01',1,0,0,0,1,0,0,0,0,0,0,0,0,'cerrado',1)`);
  assert.throws(() => sqlite.exec(`UPDATE resumenes SET vistas = 99 WHERE tipo = 'dia'`), /resumen cerrado/);
  assert.throws(() => sqlite.exec(`UPDATE resumenes SET estado = 'provisional'`), /resumen cerrado/);
  assert.throws(() => sqlite.exec(`DELETE FROM resumenes`), /resumen cerrado/);
  assert.equal(base.filas<{ vistas: number }>('resumenes')[0].vistas, 1);
});
