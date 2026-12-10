import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashIp } from '../src/lib/contact/security';
import { AVISO_COOKIES_DESDE, MAX_CUERPO_BYTES } from '../src/lib/visitas/config';
import { manejarVisita, upsertPersona } from '../src/lib/visitas/visita';
import { crearBaseVisitas } from './helpers/d1-sqlite';
import { IP_LECTOR, PROD, crearEntorno, peticionVisita } from './helpers/visitas';

type Fila = Record<string, unknown>;
const silenciar = async <T>(fn: () => Promise<T>): Promise<T> => {
  const [error, warn] = [console.error, console.warn];
  console.error = () => {};
  console.warn = () => {};
  try { return await fn(); } finally { console.error = error; console.warn = warn; }
};

test('criterio 4: forma — otro origen 403, 513 bytes 413, JSON roto o campos inválidos 400; nada se escribe', async () => {
  const e = crearEntorno();
  assert.equal((await e.enviar({ origin: 'https://otro.example' })).status, 403);
  assert.equal((await e.enviar({ origin: null })).status, 403);

  // 513 bytes medidos en bytes, no en caracteres: «ñ» ocupa dos.
  const relleno = (bytes: number) => {
    const base = JSON.stringify({ v: 1, r: '/', ref: '', c: 'n' });
    return base.replace('"ref":""', `"ref":"${'ñ'.repeat(Math.floor((bytes - base.length) / 2))}${'a'.repeat((bytes - base.length) % 2)}"`);
  };
  assert.equal(new TextEncoder().encode(relleno(513)).byteLength, 513);
  assert.equal(relleno(513).length < 513, true);
  assert.equal((await e.enviar({ texto: relleno(MAX_CUERPO_BYTES + 1) })).status, 413);
  assert.equal((await e.enviar({ texto: relleno(MAX_CUERPO_BYTES) })).status, 204);

  for (const texto of ['{', 'null', '[]', '"x"', '{"v":2,"r":"/","ref":"","c":"n"}', '{"v":1,"r":"sin-barra","ref":"","c":"n"}',
    '{"v":1,"ref":"","c":"n"}', '{"v":1,"r":"/","ref":"","c":"x"}', '{"v":1,"r":"/","ref":3,"c":"n"}']) {
    assert.equal((await e.enviar({ texto })).status, 400, texto);
  }
  assert.equal(e.filas('eventos').length, 1, 'solo la petición de 512 bytes válida');
});

test('criterio 4: un host distinto de producción responde 204 sin escribir', async () => {
  const e = crearEntorno();
  for (const url of ['http://localhost:8787/api/visita', 'https://www.cuidatuperroviejo.com/api/visita', 'https://cuidatuperroviejo.cuenta.workers.dev/api/visita']) {
    assert.equal((await e.enviar({ url })).status, 204, url);
  }
  assert.equal(e.pendientes.length, 0);
  assert.deepEqual(e.filas('eventos'), []);
});

test('criterio 4: superado el límite de ráfagas, 204 sin fila y registro sin la clave', async () => {
  const e = crearEntorno();
  e.limite.permitidas = 2;
  const avisos: string[] = [];
  const warn = console.warn;
  console.warn = (linea: string) => avisos.push(linea);
  try {
    for (let i = 0; i < 4; i += 1) assert.equal((await e.enviar({})).status, 204);
  } finally {
    console.warn = warn;
  }
  assert.equal(e.filas('eventos').length, 2);
  assert.deepEqual(avisos, Array(2).fill(JSON.stringify({ event: 'visita_rate_limited' })));
  // Clave = hashIp(ip, (CONTACT_IP_HASH_SALT || 'visita-rate-limit') + ':visita').
  assert.equal(e.limite.claves[0], await hashIp(IP_LECTOR, 'sal-de-prueba:visita'));
  const sinSal = crearEntorno({ sal: undefined });
  await sinSal.enviar({});
  assert.equal(sinSal.limite.claves[0], await hashIp(IP_LECTOR, 'visita-rate-limit:visita'));
});

test('criterio 4: clasificación — inválida, /admin, bot por UA, centro de datos y lector', async () => {
  const e = crearEntorno();
  const casos: Array<[string, Parameters<typeof e.enviar>[0], Fila]> = [
    ['ruta inexistente', { cuerpo: { v: 1, r: '/no-existe', ref: '', c: 'n' } }, { clase: 'invalido', motivo: 'ruta', ruta: null }],
    ['/admin', { cuerpo: { v: 1, r: '/admin', ref: '', c: 'n' } }, { clase: 'invalido', motivo: 'ruta', ruta: null }],
    ['/api', { cuerpo: { v: 1, r: '/api/visita', ref: '', c: 'n' } }, { clase: 'invalido', motivo: 'ruta', ruta: null }],
    ['bot', { ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }, { clase: 'bot', motivo: 'ua', ruta: '/' }],
    ['sin UA', { ua: null }, { clase: 'bot', motivo: 'ua', ruta: '/' }],
    ['AWS', { cf: { country: 'US', asn: 16509 } }, { clase: 'bot', motivo: 'centro_datos', pais: 'US' }],
    ['lector n', { cuerpo: { v: 1, r: '/salud-perros-mayores.html', ref: 'https://www.google.com/', c: 'n' } },
      { clase: 'lector', motivo: null, ruta: '/salud-perros-mayores', consent: 'n', vid: null, visita_nueva: 0, ref_tipo: 'buscador', ref_host: 'google.com', pais: 'CR', dispositivo: 'movil', navegador: 'Safari' }],
    ['lector g', { cuerpo: { v: 1, r: '/', ref: '', c: 'g' }, cf: { asn: 11830 } },
      { clase: 'lector', consent: 'g', vid: null, visita_nueva: 0, ref_tipo: 'directo', ref_host: null, pais: 'XX' }],
  ];
  for (const [nombre, peticion, esperado] of casos) {
    assert.equal((await e.enviar(peticion)).status, 204, nombre);
    const fila = e.filas('eventos').at(-1)!;
    for (const [clave, valor] of Object.entries(esperado)) assert.equal(fila[clave], valor, `${nombre}: ${clave}`);
  }
  // El día es el local de recepción.
  assert.ok(e.filas<{ dia: string }>('eventos').every((fila) => fila.dia === '2026-12-08'));
});

test('criterio 4: ninguna fila de ninguna tabla contiene la IP ni una huella suya', async () => {
  const e = crearEntorno();
  await e.enviar({});
  await e.enviar({ cuerpo: { v: 1, r: '/no-existe', ref: '', c: 'n' } });
  await e.enviar({ ua: 'curl/8.0' });
  await e.enviar({ cf: { asn: 16509 } });
  const huellas = [
    IP_LECTOR,
    await hashIp(IP_LECTOR, 'sal-de-prueba:visita'),
    await hashIp(IP_LECTOR, 'visita-rate-limit:visita'),
    await hashIp(IP_LECTOR, 'sal-de-prueba'),
  ];
  const tablas = e.sqlite.prepare(`SELECT name FROM sqlite_master WHERE type = 'table'`).all().map((t) => String(t.name));
  let celdas = 0;
  for (const tabla of tablas) {
    for (const fila of e.filas(tabla)) {
      for (const valor of Object.values(fila)) {
        celdas += 1;
        for (const huella of huellas) assert.ok(!String(valor).includes(huella), `${tabla} contiene la IP o su huella`);
      }
    }
  }
  assert.ok(celdas >= 4 * 14);
});

test('I-5: si D1 falla, el lector recibe 204 y el registro no lleva datos del lector', async () => {
  const e = crearEntorno();
  e.fallarSi('INSERT INTO eventos');
  const errores: string[] = [];
  const error = console.error;
  console.error = (linea: string) => errores.push(linea);
  try {
    assert.equal((await e.enviar({})).status, 204);
  } finally {
    console.error = error;
  }
  assert.deepEqual(errores, [JSON.stringify({ event: 'visita_write_failed' })]);
});

test('la respuesta no espera a D1: el trabajo va por waitUntil', async () => {
  const e = crearEntorno();
  let liberar!: () => void;
  const bloqueo = new Promise<void>((resolve) => { liberar = resolve; });
  const lento = { ...e.deps, limite: { limit: async () => { await bloqueo; return { success: true }; } } as RateLimit };
  const respuesta = await manejarVisita(peticionVisita({}), lento);
  assert.equal(respuesta.status, 204);
  assert.equal(e.pendientes.length, 1);
  assert.equal(e.filas('eventos').length, 0, 'todavía no se escribió');
  liberar();
  await Promise.all(e.pendientes);
  assert.equal(e.filas('eventos').length, 1);
});

test('F2 (SDD 1.0.3): sin aviso de cookies (AVISO_COOKIES_DESDE = null), ctpv_vid se ignora también con c = a', async () => {
  // Fase 2b: config.ts ya fija AVISO_COOKIES_DESDE; el caso null se prueba de forma explícita.
  assert.match(String(AVISO_COOKIES_DESDE), /^\d{4}-\d{2}-\d{2}$/);
  const e = crearEntorno({ avisoCookiesDesde: null });
  const cookie = 'ctpv_vid=AAAAAAAAAAAAAAAAAAAAAA';
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  assert.deepEqual(e.filas<Fila>('eventos').map((f) => [f.clase, f.consent, f.vid, f.visita_nueva]), [['lector', 'a', null, 0], ['lector', 'a', null, 0]]);
  assert.equal(e.filas('personas').length, 0);
});

test('fase 2 (aviso activo): un ctpv_vid recibido con c ≠ a se ignora; con c = a se aplica el upsert', async () => {
  const e = crearEntorno({ avisoCookiesDesde: '2026-12-01' });
  const cookie = 'ctpv_vid=AAAAAAAAAAAAAAAAAAAAAA';
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'n' } });
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'g' } });
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'r' } });
  assert.ok(e.filas<{ vid: unknown }>('eventos').every((fila) => fila.vid === null));
  assert.equal(e.filas('personas').length, 0);
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  assert.deepEqual(e.filas<Fila>('eventos').at(-1), { ...e.filas<Fila>('eventos').at(-1), consent: 'a', vid: 'AAAAAAAAAAAAAAAAAAAAAA', visita_nueva: 1 });
  // c = a sin cookie o con un formato inválido: lector sin vid.
  await e.enviar({ cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  await e.enviar({ cookie: 'ctpv_vid=corto', cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  assert.deepEqual(e.filas<Fila>('eventos').slice(-2).map((f) => [f.clase, f.consent, f.vid]), [['lector', 'a', null], ['lector', 'a', null]]);
});

test('fase 2 (SDD 1.1.5 §7, paso 8): ctpv_vid se ignora si el día del evento es anterior a AVISO_COOKIES_DESDE', async () => {
  // Reloj de prueba: 2026-12-08 09:00 local. El aviso empieza el día siguiente.
  const e = crearEntorno({ avisoCookiesDesde: '2026-12-09' });
  const cookie = 'ctpv_vid=DDDDDDDDDDDDDDDDDDDDDD';
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  assert.deepEqual(e.filas<Fila>('eventos').map((f) => [f.dia, f.clase, f.consent, f.vid]), [['2026-12-08', 'lector', 'a', null]]);
  assert.equal(e.filas('personas').length, 0);
  // Las 23:59 locales del día anterior siguen ignorándolo; las 00:00 del día del aviso ya no.
  e.reloj.ahora = Date.parse('2026-12-09T05:59:59Z');
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  e.reloj.ahora = Date.parse('2026-12-09T06:00:00Z');
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  assert.deepEqual(e.filas<Fila>('eventos').slice(1).map((f) => [f.dia, f.vid]), [['2026-12-08', null], ['2026-12-09', 'DDDDDDDDDDDDDDDDDDDDDD']]);
  assert.equal(e.filas('personas').length, 1);
});

test('criterio 8: upsert de persona — primera vista, misma visita, pausa, procedencia externa, cambio de día', async () => {
  const { db, filas } = crearBaseVisitas();
  const vid = 'BBBBBBBBBBBBBBBBBBBBBB';
  const t0 = Date.parse('2026-12-08T15:00:00Z');
  const min = 60_000;
  assert.deepEqual(await upsertPersona(db, vid, t0, '2026-12-08', false), { primera_ts: t0, visita_inicio_ts: t0, vistas_dia: 1 });
  assert.deepEqual(await upsertPersona(db, vid, t0 + 10 * min, '2026-12-08', false), { primera_ts: t0, visita_inicio_ts: t0, vistas_dia: 2 }); // misma visita
  assert.deepEqual(await upsertPersona(db, vid, t0 + 40 * min, '2026-12-08', false), { primera_ts: t0, visita_inicio_ts: t0, vistas_dia: 3 }); // 30 min justos: sigue
  assert.deepEqual(await upsertPersona(db, vid, t0 + 71 * min, '2026-12-08', false), { primera_ts: t0, visita_inicio_ts: t0 + 71 * min, vistas_dia: 4 }); // más de 30 min: visita nueva
  assert.deepEqual(await upsertPersona(db, vid, t0 + 75 * min, '2026-12-08', true), { primera_ts: t0, visita_inicio_ts: t0 + 75 * min, vistas_dia: 5 }); // procedencia externa
  assert.deepEqual(await upsertPersona(db, vid, t0 + 80 * min, '2026-12-08', false), { primera_ts: t0, visita_inicio_ts: t0 + 75 * min, vistas_dia: 6 });
  const manana = t0 + 24 * 60 * min;
  assert.deepEqual(await upsertPersona(db, vid, manana, '2026-12-09', false), { primera_ts: t0, visita_inicio_ts: manana, vistas_dia: 1 }); // cambio de día
  // Un evento desordenado anterior baja primera_ts con MIN y no mueve ultima_ts.
  await upsertPersona(db, vid, t0 - 5 * min, '2026-12-08', false);
  const [fila] = filas<{ primera_ts: number; ultima_ts: number }>('personas');
  assert.equal(fila.primera_ts, t0 - 5 * min);
  assert.equal(fila.ultima_ts, manana);
});

test('criterio 8: a partir de 300 vistas en el día, bot/tope_persona sin vid', async () => {
  const e = crearEntorno({ avisoCookiesDesde: '2026-12-01' });
  const cookie = 'ctpv_vid=CCCCCCCCCCCCCCCCCCCCCC';
  for (let i = 0; i < 301; i += 1) {
    e.reloj.ahora += 1000;
    await e.enviar({ cookie, cuerpo: { v: 1, r: '/', ref: '', c: 'a' } });
  }
  const eventos = e.filas<Fila>('eventos');
  assert.equal(eventos.filter((f) => f.clase === 'lector' && f.vid).length, 300);
  assert.deepEqual([eventos[300].clase, eventos[300].motivo, eventos[300].vid, eventos[300].visita_nueva], ['bot', 'tope_persona', null, 0]);
  assert.equal(eventos.filter((f) => f.visita_nueva === 1).length, 1, 'una sola visita sin pausas');
});

test('el endpoint no emite cookies ni cabeceras con datos', async () => {
  const e = crearEntorno();
  const respuesta = await silenciar(() => e.enviar({}));
  assert.equal(respuesta.headers.get('set-cookie'), null);
  assert.equal(respuesta.headers.get('cache-control'), 'no-store');
  assert.equal(await respuesta.text(), '');
  assert.equal(new URL(`${PROD}/api/visita`).hostname, 'cuidatuperroviejo.com');
});
