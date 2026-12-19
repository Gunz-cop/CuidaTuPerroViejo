import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { QUESTION_RETENTION_DAYS, purgeOldQuestions } from '../src/lib/assistant/metrics';

test('purgeOldQuestions borra el texto de las consultas de más de 180 días', async () => {
  const llamadas: { sql: string; params: unknown[] }[] = [];
  const db = {
    prepare: (sql: string) => ({
      bind: (...params: unknown[]) => ({
        run: async () => { llamadas.push({ sql, params }); return { meta: { changes: 3 } }; },
      }),
    }),
  } as unknown as D1Database;

  assert.equal(await purgeOldQuestions(db), 3);
  assert.equal(llamadas.length, 1);
  assert.match(llamadas[0].sql, /SET question = NULL/);
  assert.deepEqual(llamadas[0].params, [`-${QUESTION_RETENTION_DAYS} days`]);
  assert.equal(QUESTION_RETENTION_DAYS, 180);
});

test('sin base de datos no hace nada', async () => {
  assert.equal(await purgeOldQuestions(undefined), 0);
});

test('el borrado ya no depende del azar y corre en el cron de worker.ts', () => {
  assert.doesNotMatch(readFileSync('src/lib/assistant/metrics.ts', 'utf8'), /Math\.random/);
  assert.match(readFileSync('src/worker.ts', 'utf8'), /purgeOldQuestions\(env\.CONTACT_DB\)/);
});
