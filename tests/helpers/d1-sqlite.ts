import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

/**
 * D1 mínimo sobre SQLite real (`node:sqlite`) con el esquema de
 * `migrations-visitas/0001_esquema.sql`. No simula SQL: cada sentencia la ejecuta
 * SQLite tal cual, con los CHECK, índices y triggers de la migración.
 * `batch` es transaccional, como en D1: si una sentencia falla, no se aplica ninguna.
 */

export interface BaseVisitas {
  db: D1Database;
  sqlite: DatabaseSync;
  /** Todas las filas de una tabla, como objetos planos. */
  filas: <T = Record<string, unknown>>(tabla: string) => T[];
  /** Hace que las sentencias cuyo SQL contenga el texto fallen (para probar errores). */
  fallarSi: (fragmento: string | null) => void;
}

export const ESQUEMA = readFileSync(new URL('../../migrations-visitas/0001_esquema.sql', import.meta.url), 'utf8');

export function crearBaseVisitas(): BaseVisitas {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(ESQUEMA);
  let fallo: string | null = null;

  const ejecutar = (sql: string, params: unknown[]) => {
    if (fallo && sql.includes(fallo)) throw new Error(`fallo simulado: ${fallo}`);
    const sentencia = sqlite.prepare(sql);
    const filas = sentencia.all(...(params as never[])).map((fila) => ({ ...fila }));
    const { c } = sqlite.prepare('SELECT changes() AS c').get() as { c: number };
    return { results: filas, success: true, meta: { changes: /^\s*(insert|update|delete|with)/i.test(sql) ? Number(c) : 0 } };
  };

  class Sentencia {
    constructor(readonly sql: string, readonly params: unknown[] = []) {}
    bind(...params: unknown[]) { return new Sentencia(this.sql, params); }
    async first<T>(columna?: string): Promise<T | null> {
      const fila = ejecutar(this.sql, this.params).results[0] as Record<string, unknown> | undefined;
      if (!fila) return null;
      return (columna ? fila[columna] : fila) as T;
    }
    async all<T>() { return ejecutar(this.sql, this.params) as unknown as D1Result<T>; }
    async run<T>() { return ejecutar(this.sql, this.params) as unknown as D1Result<T>; }
    async raw<T>() { return ejecutar(this.sql, this.params).results.map((fila) => Object.values(fila)) as T[]; }
  }

  const db = {
    prepare: (sql: string) => new Sentencia(sql),
    async batch(sentencias: Sentencia[]) {
      sqlite.exec('BEGIN');
      try {
        const salida = sentencias.map((s) => ejecutar(s.sql, s.params));
        sqlite.exec('COMMIT');
        return salida;
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    async exec(sql: string) { sqlite.exec(sql); return { count: 1, duration: 0 }; },
  } as unknown as D1Database;

  return {
    db,
    sqlite,
    filas: <T>(tabla: string) => sqlite.prepare(`SELECT * FROM ${tabla} ORDER BY rowid`).all().map((fila) => ({ ...fila })) as T[],
    fallarSi: (fragmento) => { fallo = fragmento; },
  };
}
