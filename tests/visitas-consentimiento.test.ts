import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashIp } from '../src/lib/contact/security';
import { AVISO_MODO, CONSENTIMIENTO_VERSION, MAX_CUERPO_CONSENTIMIENTO_BYTES } from '../src/lib/visitas/config';
import { leerEleccion, valorConsentimiento } from '../src/lib/visitas/consentimiento-cookie';
import { leerCuerpoConsentimiento, manejarConsentimiento, type DependenciasConsentimiento } from '../src/lib/visitas/consentimiento';
import { crearBaseVisitas } from './helpers/d1-sqlite';
import { IP_LECTOR, PROD } from './helpers/visitas';

// Fase 2, criterio 3 del relevo: POST /api/consentimiento sobre SQLite real con el esquema
// de migrations-visitas/0001_esquema.sql. Datos ficticios (I-7).

type Fila = Record<string, unknown>;
const VID = 'VVVVVVVVVVVVVVVVVVVVVV';
const OTRO = 'OOOOOOOOOOOOOOOOOOOOOO';
const MAX_AGE = 'Max-Age=34128000';
const CONSENT = (m: 0 | 1, p: 0 | 1 = 0) => `ctpv_consent=v${CONSENTIMIENTO_VERSION}.m${m}.p${p}; Path=/; Secure; SameSite=Lax; ${MAX_AGE}`;
const VID_COOKIE = (vid: string) => `ctpv_vid=${vid}; Path=/; HttpOnly; Secure; SameSite=Lax; ${MAX_AGE}`;
const VID_BORRADA = 'ctpv_vid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';

interface Peticion { cuerpo?: unknown; texto?: string; origin?: string | null; cookie?: string; ip?: string; url?: string }

function crear(extra: Partial<DependenciasConsentimiento> = {}) {
  const base = crearBaseVisitas();
  const pendientes: Promise<unknown>[] = [];
  const limite = { permitidas: Infinity, claves: [] as string[] };
  const logs: string[] = [];
  const deps: DependenciasConsentimiento = {
    db: base.db,
    limite: { async limit({ key }: { key: string }) { limite.claves.push(key); return { success: limite.claves.length <= limite.permitidas }; } } as RateLimit,
    sal: 'sal-de-prueba',
    waitUntil: (p) => { pendientes.push(p); },
    modo: 'propio',
    ...extra,
  };
  // Persona y eventos ficticios previos: el lector VID y otro lector que no se toca.
  const evento = (vid: string | null, ts: number) => base.sqlite.prepare(`INSERT INTO eventos (ts, dia, ruta, ref_tipo, pais, dispositivo, navegador, consent, clase, vid, visita_nueva)
    VALUES (?, '2027-03-05', '/', 'directo', 'CR', 'movil', 'Safari', ?, 'lector', ?, 0)`).run(ts, vid ? 'a' : 'n', vid);
  for (const [vid, ts] of [[VID, 1], [VID, 2], [OTRO, 3], [null, 4]] as const) evento(vid, ts);
  for (const vid of [VID, OTRO]) base.sqlite.prepare(`INSERT INTO personas VALUES (?, 1, 2, 1, '2027-03-05', 2)`).run(vid);
  base.sqlite.prepare(`INSERT INTO resumenes VALUES ('dia', '2027-03-04', 5, 3, 1, 0, 1, 2, 2, 2, 0, 0, 0, 0, 0, 'cerrado', 0)`).run();

  return {
    ...base, deps, limite, logs,
    async enviar({ cuerpo = { v: 1, medicion: true, publicidad: false }, texto, origin, cookie, ip = IP_LECTOR, url = `${PROD}/api/consentimiento` }: Peticion = {}) {
      const headers: Record<string, string> = { 'content-type': 'application/json', 'cf-connecting-ip': ip };
      const origen = origin === undefined ? new URL(url).origin : origin;
      if (origen) headers.origin = origen;
      if (cookie) headers.cookie = cookie;
      const [error, warn] = [console.error, console.warn];
      // Solo los registros JSON del endpoint (no el aviso experimental de node:sqlite).
      const capturar = (l: unknown) => { if (typeof l === 'string' && l.startsWith('{')) logs.push(l); };
      console.error = capturar;
      console.warn = capturar;
      try {
        const r = await manejarConsentimiento(new Request(url, { method: 'POST', headers, body: texto ?? JSON.stringify(cuerpo) }), deps);
        await Promise.all(pendientes.splice(0));
        return r;
      } finally {
        console.error = error;
        console.warn = warn;
      }
    },
    vids: () => base.filas<Fila>('eventos').map((f) => f.vid),
  };
}

const cookies = (r: Response) => r.headers.getSetCookie();

test('criterio 1: con AVISO_MODO = null responde 404 sin cookies ni escritura', async () => {
  // Fase 2b: config.ts vale 'tcf'; el caso null se prueba de forma explícita.
  assert.equal(AVISO_MODO, 'tcf');
  const e = crear({ modo: null });
  const antes = e.vids();
  for (const medicion of [true, false]) {
    const r = await e.enviar({ cuerpo: { v: 1, medicion, publicidad: false }, cookie: `ctpv_vid=${VID}` });
    assert.equal(r.status, 404);
    assert.deepEqual(cookies(r), []);
  }
  assert.deepEqual(e.vids(), antes);
  assert.equal(e.filas('personas').length, 2);
  assert.deepEqual(e.limite.claves, []);
});

test('criterio 3: 403 sin mismo origen, 413 por bytes, 400 por forma; ninguno emite cookies', async () => {
  const e = crear();
  for (const origin of ['https://otro.example', null]) {
    const r = await e.enviar({ origin });
    assert.equal(r.status, 403);
    assert.deepEqual(cookies(r), []);
  }
  // 257 bytes medidos en bytes (la «ñ» ocupa dos), con JSON válido.
  // JSON válido de n bytes: espacios antes de la llave final.
  const relleno = (bytes: number) => `{"v":1,"medicion":true,"publicidad":false${' '.repeat(bytes - 42)}}`;
  const ñ = `{"v":1,"medicion":true,"publicidad":false}${' '.repeat(MAX_CUERPO_CONSENTIMIENTO_BYTES - 42 - 1)}ñ`;
  assert.equal(new TextEncoder().encode(ñ).byteLength, MAX_CUERPO_CONSENTIMIENTO_BYTES + 1);
  assert.ok(ñ.length <= MAX_CUERPO_CONSENTIMIENTO_BYTES, 'en caracteres cabría: se mide en bytes');
  assert.equal((await e.enviar({ texto: ñ })).status, 413);
  assert.equal(new TextEncoder().encode(relleno(256)).byteLength, 256);
  assert.equal((await e.enviar({ texto: relleno(256) })).status, 204);
  for (const texto of ['{', 'null', '[]', '"x"', '{"v":2,"medicion":true,"publicidad":false}', '{"v":1,"medicion":"si","publicidad":false}',
    '{"v":1,"medicion":true}', '{"v":1,"medicion":true,"publicidad":0}', '{"v":1,"medicion":true,"publicidad":false,"extra":1}']) {
    const r = await e.enviar({ texto });
    assert.equal(r.status, 400, texto);
    assert.deepEqual(cookies(r), [], texto);
  }
  assert.equal(leerCuerpoConsentimiento({ v: 1, medicion: false, publicidad: true })?.medicion, false);
});

test('criterio 3: aceptar emite ctpv_consent v2.m1.p0 y un ctpv_vid nuevo, con no-store y sin escribir en D1', async () => {
  const e = crear();
  const antes = e.filas('personas');
  const r = await e.enviar({});
  assert.equal(r.status, 204);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal(await r.text(), '');
  const [consent, vid] = cookies(r);
  assert.equal(consent, CONSENT(1));
  assert.match(vid, /^ctpv_vid=[A-Za-z0-9_-]{22}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=34128000$/);
  assert.equal(cookies(r).length, 2);
  assert.deepEqual(e.filas('personas'), antes, 'aceptar no escribe en D1');
  // Dos aceptaciones sin cookie dan identificadores distintos.
  assert.notEqual(cookies(await e.enviar({}))[1], vid);
});

test('criterio 3: en el modo propio publicidad se ignora (siempre p0) y un ctpv_vid válido se reemite con el mismo valor', async () => {
  const e = crear();
  const r = await e.enviar({ cuerpo: { v: 1, medicion: true, publicidad: true }, cookie: `otra=1; ctpv_vid=${VID}` });
  assert.deepEqual(cookies(r), [CONSENT(1), VID_COOKIE(VID)]);
  const rechazo = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: true } });
  assert.deepEqual(cookies(rechazo), [CONSENT(0)], 'rechazar sin ctpv_vid: solo ctpv_consent');
  // Un ctpv_vid mal formado no se reemite al aceptar: se sustituye por uno nuevo.
  const [, nuevo] = cookies(await e.enviar({ cookie: 'ctpv_vid=corto' }));
  assert.doesNotMatch(nuevo, /^ctpv_vid=corto;/);
  assert.match(nuevo, /^ctpv_vid=[A-Za-z0-9_-]{22};/);
});

test('criterio 3: retirada con un ctpv_vid mal formado → Max-Age=0 sin escribir en D1 ni consultar el límite', async () => {
  const e = crear();
  const antes = [e.vids(), e.filas('personas')];
  const r = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: 'ctpv_vid=no-vale' });
  assert.equal(r.status, 204);
  assert.deepEqual(cookies(r), [CONSENT(0), VID_BORRADA]);
  assert.deepEqual([e.vids(), e.filas('personas')], antes);
  assert.deepEqual(e.limite.claves, []);
});

test('criterio 3: retirada válida → borra la cookie y, en un batch, anonimiza sus eventos y borra su persona; el resumen cerrado no cambia', async () => {
  const e = crear();
  const cerrado = e.filas('resumenes');
  const r = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` });
  assert.equal(r.status, 204);
  assert.deepEqual(cookies(r), [CONSENT(0), VID_BORRADA]);
  assert.deepEqual(e.vids(), [null, null, OTRO, null]);
  assert.deepEqual(e.filas<Fila>('personas').map((f) => f.vid), [OTRO]);
  assert.equal(e.filas('eventos').length, 4, 'los eventos se conservan como vistas anónimas');
  assert.deepEqual(e.filas('resumenes'), cerrado);
  assert.deepEqual(e.logs, []);
  // Clave del límite: hashIp(ip, (sal || 'visita-rate-limit') + ':consentimiento').
  assert.deepEqual(e.limite.claves, [await hashIp(IP_LECTOR, 'sal-de-prueba:consentimiento')]);
  const sinSal = crear({ sal: undefined });
  await sinSal.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` });
  assert.deepEqual(sinSal.limite.claves, [await hashIp(IP_LECTOR, 'visita-rate-limit:consentimiento')]);
});

test('criterio 3: superado el límite de ráfagas, 204 con las cookies, sin escritura y con su log sin la clave', async () => {
  const e = crear();
  e.limite.permitidas = 0;
  const antes = [e.vids(), e.filas('personas')];
  const r = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` });
  assert.equal(r.status, 204);
  assert.deepEqual(cookies(r), [CONSENT(0), VID_BORRADA]);
  assert.deepEqual([e.vids(), e.filas('personas')], antes);
  assert.deepEqual(e.logs, [JSON.stringify({ event: 'consentimiento_rate_limited' })]);
  assert.ok(!e.logs.join('').includes(e.limite.claves[0]));
});

test('criterio 3: si el batch falla, nada se aplica (transacción), 204 igual y un log sin el vid', async () => {
  const e = crear();
  e.fallarSi('DELETE FROM personas');
  const antes = [e.vids(), e.filas('personas')];
  const r = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` });
  assert.equal(r.status, 204);
  assert.deepEqual(cookies(r), [CONSENT(0), VID_BORRADA]);
  assert.deepEqual([e.vids(), e.filas('personas')], antes, 'el UPDATE se deshace con el batch');
  assert.deepEqual(e.logs, [JSON.stringify({ event: 'consentimiento_retirada_failed' })]);
  assert.ok(!e.logs.join('').includes(VID));
  // Sin base de datos: mismo log, misma respuesta.
  const sinDb = crear({ db: undefined });
  assert.equal((await sinDb.enviar({ cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` })).status, 204);
  assert.deepEqual(sinDb.logs, [JSON.stringify({ event: 'consentimiento_retirada_failed' })]);
});

test('ctpv_consent: formato, versión y lectura entre otras cookies', () => {
  // Fase 2b (SDD §9.6, «Versión y fecha»): 2 viniendo del modo null. Ninguna cookie v1 cuenta.
  assert.equal(CONSENTIMIENTO_VERSION, 2);
  assert.equal(valorConsentimiento({ m: 1, p: 0 }), 'v2.m1.p0');
  assert.deepEqual(leerEleccion('a=1; ctpv_consent=v2.m1.p0; b=2'), { m: 1, p: 0 });
  assert.deepEqual(leerEleccion('ctpv_consent=v2.m0.p0'), { m: 0, p: 0 });
  assert.deepEqual(leerEleccion('ctpv_consent=v3.m1.p1'), { m: 1, p: 1 }, 'una versión mayor vale');
  for (const mala of ['ctpv_consent=v1.m1.p0', 'ctpv_consent=v1.m1.p1', 'ctpv_consent=v0.m1.p0', 'ctpv_consent=v2.m2.p0', 'ctpv_consent=v2.m1', 'ctpv_consent=2.m1.p0', 'ctpv_consent=v2.m1.p0.123', 'ctpv_consent=', 'xctpv_consent=v2.m1.p0', '', null]) {
    assert.equal(leerEleccion(mala), null, String(mala));
  }
});

test('I1 (auditoría del PR #211): la copia del lector en visitas.ts da lo mismo que leerEleccion', async () => {
  // visitas.ts no se ejecuta con navigator.webdriver = true: así se puede importar en Node.
  Object.defineProperty(globalThis.navigator, 'webdriver', { value: true, configurable: true });
  const { medicionGuardada, VERSION } = await import('../src/scripts/visitas');
  assert.equal(VERSION, CONSENTIMIENTO_VERSION);
  const casos = [
    'ctpv_consent=v1.m1.p0', 'ctpv_consent=v1.m0.p0', 'a=1; ctpv_consent=v1.m1.p1; b=2', ' ctpv_consent = v2.m0.p0 ',
    'ctpv_consent=v2.m1.p0', 'a=1; ctpv_consent=v2.m1.p1; b=2', 'ctpv_consent=v3.m0.p1',
    'ctpv_consent=v0.m1.p0', 'ctpv_consent=v1.m2.p0', 'ctpv_consent=v1.m1', 'ctpv_consent=basura', 'ctpv_consent=',
    'ctpv_consent=v1.m1.p0.9', 'xctpv_consent=v1.m1.p0', 'ctpv_vid=AAAAAAAAAAAAAAAAAAAAAA', 'sin-igual', '',
  ];
  for (const cookies of casos) assert.equal(medicionGuardada(cookies), leerEleccion(cookies)?.m ?? null, JSON.stringify(cookies));
});

test('C1 (auditoría del PR #211): con otro host, la retirada borra la cookie pero no escribe en D1', async () => {
  for (const url of ['http://localhost:4321/api/consentimiento', 'https://www.cuidatuperroviejo.com/api/consentimiento', 'https://cuidatuperroviejo.cuenta.workers.dev/api/consentimiento']) {
    const e = crear();
    const antes = [e.vids(), e.filas('personas')];
    const r = await e.enviar({ url, cuerpo: { v: 1, medicion: false, publicidad: false }, cookie: `ctpv_vid=${VID}` });
    assert.equal(r.status, 204, url);
    assert.deepEqual(cookies(r), [CONSENT(0), VID_BORRADA], url);
    assert.deepEqual([e.vids(), e.filas('personas')], antes, url);
    assert.deepEqual(e.limite.claves, [], url);
  }
});

test('fase 2b: en el modo tcf, publicidad se guarda tal como llega (p0 o p1), con la versión 2', async () => {
  const e = crear({ modo: 'tcf' });
  for (const [medicion, publicidad] of [[true, true], [true, false], [false, true], [false, false]] as const) {
    const r = await e.enviar({ cuerpo: { v: 1, medicion, publicidad } });
    assert.equal(r.status, 204);
    assert.equal(cookies(r)[0], CONSENT(medicion ? 1 : 0, publicidad ? 1 : 0), `${medicion}/${publicidad}`);
    assert.match(cookies(r)[0], /^ctpv_consent=v2\./);
    assert.equal(cookies(r).length, medicion ? 2 : 1);
  }
  // Lo demás sigue §9.3: retirada con ctpv_vid válida, batch y forma del cuerpo.
  const r = await e.enviar({ cuerpo: { v: 1, medicion: false, publicidad: true }, cookie: `ctpv_vid=${VID}` });
  assert.deepEqual(cookies(r), [CONSENT(0, 1), VID_BORRADA]);
  assert.deepEqual(e.filas<Fila>('personas').map((f) => f.vid), [OTRO]);
  assert.equal((await e.enviar({ texto: '{"v":1,"medicion":true,"publicidad":1}' })).status, 400);
});

test('fase 2b: el endpoint real (config.ts) está en el modo tcf y guarda p1', async () => {
  const e = crear({ modo: undefined });
  const r = await e.enviar({ cuerpo: { v: 1, medicion: true, publicidad: true } });
  assert.equal(cookies(r)[0], CONSENT(1, 1));
});
