import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';
import { iniciarPuente, type TcData, type TcfApi, type VentanaPuente } from '../src/scripts/puente-tcf';

// Fase 2b, criterio 2 del relevo: el puente (SDD 1.2.4 §9.6) con un `__tcfapi` y un `googlefc`
// simulados. La CMP falsa imita lo que documenta fc-api-docs: procesa `googlefc.callbackQueue`
// al cargar (funciones y `CONSENT_API_READY`), y después ejecuta al momento lo que se encole.
// Sin red ni producción. Datos ficticios (I-7).

const V = 2; // CONSENTIMIENTO_VERSION de la fase 2b
const cookie = (m: 0 | 1, p: 0 | 1) => `ctpv_consent=v${V}.m${m}.p${p}`;
const TODO = { 1: true, 2: true, 3: true, 4: true, 7: true, 8: true, 9: true, 10: true };
const ACEPTA: TcData = { publisher: { consents: { 1: true, 8: true, 9: true } }, purpose: { consents: TODO }, vendor: { consents: { 755: true } } };
const RECHAZA: TcData = { publisher: { consents: {} }, purpose: { consents: {} }, vendor: { consents: {} } };

beforeEach(() => mock.timers.enable({ apis: ['setTimeout', 'setInterval'] }));
afterEach(() => mock.timers.reset());

/** Deja correr las promesas pendientes (fetch simulado). */
const vaciar = async () => {
  for (let i = 0; i < 5; i += 1) await new Promise((r) => setImmediate(r));
};

interface Opciones { cookie?: string; gpc?: boolean; fetchFalla?: number }

function entorno({ cookie: inicial = '', gpc = false, fetchFalla = 0 }: Opciones = {}) {
  const documento = new EventTarget() as EventTarget & Record<string, unknown>;
  let valorCookie = inicial;
  const escriturasCookie: string[] = [];
  Object.defineProperty(documento, 'cookie', { get: () => valorCookie, set: (v: string) => { escriturasCookie.push(v); } });
  const aviso = Object.assign(new EventTarget(), { hidden: true });
  const preferencias = new EventTarget();
  documento.getElementById = (id: string) => (id === 'aviso-cookies' ? aviso : null);
  documento.querySelectorAll = (sel: string) => (sel === '[data-preferencias-cookies]' ? [preferencias] : []);
  const mostrados: unknown[] = [];
  // El aviso real se muestra con este evento (aviso-cookies.ts); aquí basta con anotarlo.
  documento.addEventListener('ctpv:mostrar-aviso', (ev) => {
    mostrados.push((ev as CustomEvent).detail);
    aviso.hidden = false;
  });
  const posts: { cuerpo: unknown; ok: boolean }[] = [];
  let fallos = fetchFalla;
  const anuncios = Object.assign([] as unknown[], { pauseAdRequests: 1 }) as unknown as unknown[] & Record<string, number>;
  const w: VentanaPuente = {
    document: documento as unknown as Document,
    navigator: { globalPrivacyControl: gpc } as unknown as Navigator,
    fetch: (async (url: string, init: RequestInit) => {
      assert.equal(url, '/api/consentimiento');
      assert.equal(init.method, 'POST');
      assert.equal(init.credentials, 'same-origin');
      const ok = fallos <= 0;
      fallos -= 1;
      posts.push({ cuerpo: JSON.parse(String(init.body)), ok });
      if (!ok) throw new TypeError('red caída');
      return new Response(null, { status: 204 });
    }) as typeof fetch,
    adsbygoogle: anuncios,
  };
  iniciarPuente(w);

  type Escucha = (d: TcData, ok: boolean) => void;
  interface CmpFalsa {
    escuchas: Escucha[]; pings: number; revocaciones: number; gdpr: boolean | undefined; pingGdpr: boolean | undefined;
    alRevocar: (() => void) | undefined; api: TcfApi | undefined;
    instalar(): void; cargar(gdpr: boolean | undefined, pingGdpr?: boolean | undefined): void;
    emitir(eventStatus: string, datos?: TcData, tcString?: string, escuchas?: Escucha[]): void;
  }
  /** CMP falsa. `cargar` procesa la cola como googlefc; `instalar` pone (o sustituye) `__tcfapi`. */
  const cmp: CmpFalsa = {
    escuchas: [] as ((d: TcData, ok: boolean) => void)[],
    pings: 0,
    revocaciones: 0,
    gdpr: undefined as boolean | undefined,
    pingGdpr: undefined as boolean | undefined,
    alRevocar: undefined as (() => void) | undefined,
    api: undefined as TcfApi | undefined,
    instalar() {
      const propias: ((d: TcData, ok: boolean) => void)[] = [];
      cmp.escuchas = propias;
      cmp.api = (comando: string, version: number, cb: Escucha) => {
        assert.equal(version, 2.2);
        if (comando === 'ping') {
          cmp.pings += 1;
          cb({ gdprApplies: cmp.pingGdpr } as TcData, true);
        } else if (comando === 'addEventListener') propias.push(cb);
      };
      w.__tcfapi = cmp.api;
    },
    cargar(gdpr: boolean | undefined, pingGdpr: boolean | undefined = gdpr) {
      cmp.gdpr = gdpr;
      cmp.pingGdpr = pingGdpr;
      cmp.instalar();
      const fc = w.googlefc!;
      fc.showRevocationMessage = () => {
        cmp.revocaciones += 1;
        cmp.alRevocar?.();
      };
      const ejecutar = (item: unknown) => {
        if (typeof item === 'function') item();
        else (item as { CONSENT_API_READY?: () => void }).CONSENT_API_READY?.();
      };
      const cola = fc.callbackQueue as unknown[];
      for (const item of cola.splice(0)) ejecutar(item);
      cola.push = (...items: unknown[]) => {
        items.forEach(ejecutar);
        return 0;
      };
    },
    emitir(eventStatus: string, datos: TcData = {}, tcString = 'TC-1', escuchas = cmp.escuchas) {
      for (const cb of escuchas) cb({ ...datos, gdprApplies: cmp.gdpr, eventStatus, tcString }, true);
    },
  };

  return {
    w, aviso, preferencias, mostrados, posts, cmp, escriturasCookie, anuncios,
    ponerCookie: (v: string) => { valorCookie = v; },
    /** Estado de las peticiones de anuncio según lo que asignó el puente. */
    anunciosEstado: () => (anuncios.pauseAdRequests === 0 ? (anuncios.requestNonPersonalizedAds === 1 ? 'no-personalizados' : 'reanudadas') : 'pausadas'),
    responderAviso: (medicion: boolean, publicidad: boolean) =>
      (w.document as unknown as EventTarget).dispatchEvent(new CustomEvent('ctpv:consentimiento', { detail: { medicion, publicidad } })),
    pulsarPreferencias: () => preferencias.dispatchEvent(new Event('click')),
  };
}

// ── Arranque ────────────────────────────────────────────────────────────────

test('arranque: crea googlefc.callbackQueue y encola CONSENT_API_READY (no CONSENT_DATA_READY); no escribe cookies', () => {
  const e = entorno();
  const cola = e.w.googlefc?.callbackQueue as Record<string, unknown>[];
  assert.equal(cola.length, 1);
  assert.deepEqual(Object.keys(cola[0]), ['CONSENT_API_READY']);
  assert.equal(e.anunciosEstado(), 'pausadas');
  assert.deepEqual(e.escriturasCookie, []);
});

test('arranque: respeta un googlefc y una cola ya existentes', () => {
  const previo = { callbackQueue: ['algo'] as unknown[] };
  const w = { document: Object.assign(new EventTarget(), { cookie: '', getElementById: () => null, querySelectorAll: () => [] }), navigator: {}, fetch, googlefc: previo } as unknown as VentanaPuente;
  iniciarPuente(w);
  assert.equal(w.googlefc, previo);
  assert.equal(previo.callbackQueue.length, 2);
});

// ── Sin región ──────────────────────────────────────────────────────────────

test('sin región, antes del plazo: ningún aviso y peticiones pausadas', () => {
  const e = entorno();
  mock.timers.tick(4999);
  assert.deepEqual(e.mostrados, []);
  assert.equal(e.anunciosEstado(), 'pausadas');
});

test('sin región, plazo vencido, sin cookie ni GPC: aviso propio; la respuesta se guarda pero no reanuda nada', () => {
  const e = entorno();
  mock.timers.tick(5000);
  assert.equal(e.mostrados.length, 1);
  assert.equal(e.mostrados[0] ?? null, null, 'mostrado por el puente, sin botón de origen');
  e.responderAviso(true, true);
  assert.equal(e.anunciosEstado(), 'pausadas');
  mock.timers.tick(60_000);
  assert.equal(e.mostrados.length, 1);
});

test('sin región, plazo vencido, con cookie vigente o con GPC: ningún aviso y pausadas', () => {
  for (const opciones of [{ cookie: cookie(1, 1) }, { cookie: cookie(0, 0) }, { gpc: true }]) {
    const e = entorno(opciones);
    mock.timers.tick(5000);
    assert.deepEqual(e.mostrados, [], JSON.stringify(opciones));
    assert.equal(e.anunciosEstado(), 'pausadas');
  }
});

test('sin región: una cookie v1 (modo anterior) no cuenta como vigente', () => {
  const e = entorno({ cookie: 'ctpv_consent=v1.m1.p0' });
  mock.timers.tick(5000);
  assert.equal(e.mostrados.length, 1);
});

test('sin CMP: si __tcfapi no existe en CONSENT_API_READY, no falla y todo sigue pausado', () => {
  const e = entorno();
  const cola = e.w.googlefc!.callbackQueue as { CONSENT_API_READY: () => void }[];
  assert.doesNotThrow(() => cola[0].CONSENT_API_READY());
  assert.equal(e.anunciosEstado(), 'pausadas');
});

// ── EEE ─────────────────────────────────────────────────────────────────────

test('EEE: ping responde gdprApplies y addEventListener se registra con la versión 2.2', () => {
  const e = entorno();
  e.cmp.cargar(true);
  assert.equal(e.cmp.pings, 1);
  assert.equal(e.cmp.escuchas.length, 1);
  mock.timers.tick(5000);
  assert.deepEqual(e.mostrados, [], 'con región antes del plazo, no aparece el aviso propio');
});

test('EEE: ping con gdprApplies undefined; la región llega con el primer evento de addEventListener', () => {
  const e = entorno();
  e.cmp.cargar(true, undefined);
  e.cmp.emitir('cmpuishown');
  mock.timers.tick(5000);
  assert.deepEqual(e.mostrados, []);
});

test('EEE cmpuishown → pausadas; useractioncomplete → reanudar y un solo POST con el cuerpo de la cadena TC', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  assert.equal(e.anunciosEstado(), 'pausadas');
  assert.deepEqual(e.posts, [], 'nunca con cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.deepEqual(e.posts, [{ cuerpo: { v: 1, medicion: true, publicidad: true }, ok: true }]);
});

test('EEE: medicion exige 1, 8 y 9 en publisher.consents; publicidad, purpose 1 y vendor 755', async () => {
  const casos: [TcData, { medicion: boolean; publicidad: boolean }][] = [
    [RECHAZA, { medicion: false, publicidad: false }],
    [{ ...ACEPTA, publisher: { consents: { 1: true, 8: true } } }, { medicion: false, publicidad: true }],
    [{ ...ACEPTA, vendor: { consents: { 755: false } } }, { medicion: true, publicidad: false }],
    [{ ...ACEPTA, purpose: { consents: { 1: false } } }, { medicion: true, publicidad: false }],
    [{}, { medicion: false, publicidad: false }],
  ];
  for (const [datos, esperado] of casos) {
    const e = entorno();
    e.cmp.cargar(true);
    e.cmp.emitir('cmpuishown');
    e.cmp.emitir('useractioncomplete', datos);
    await vaciar();
    assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, ...esperado }], JSON.stringify(datos));
  }
});

test('EEE: tras un rechazo en el mensaje de Google, las peticiones se reanudan igual (anuncios limitados)', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', RECHAZA);
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas', 'Google decide con la cadena TC; el puente no pone npa en el EEE');
});

test('EEE tcloaded con cookie vigente: reanudar, sin POST ni revocación', async () => {
  const e = entorno({ cookie: cookie(1, 0) });
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded', ACEPTA);
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.deepEqual(e.posts, []);
  assert.equal(e.cmp.revocaciones, 0);
});

test('EEE tcloaded sin cookie y sin GPC: showRevocationMessage encolado, una sola vez por página, y pausadas hasta su useractioncomplete', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded', ACEPTA, 'TC-viejo');
  assert.equal(e.cmp.revocaciones, 1);
  assert.equal(e.anunciosEstado(), 'pausadas', 'no se reanuda con la cadena anterior');
  e.cmp.emitir('tcloaded', ACEPTA, 'TC-viejo');
  assert.equal(e.cmp.revocaciones, 1, 'la revocación automática, como mucho una vez');
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', RECHAZA, 'TC-nuevo');
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, medicion: false, publicidad: false }]);
});

test('EEE tcloaded sin cookie: si googlefc aún no cargó, la revocación espera en la cola', () => {
  const e = entorno();
  // La CMP da su API, pero la cola de googlefc sigue sin procesar: simulamos el orden inverso.
  e.cmp.instalar();
  e.cmp.gdpr = true;
  const cola = e.w.googlefc!.callbackQueue as { CONSENT_API_READY?: () => void }[];
  cola[0].CONSENT_API_READY!();
  e.cmp.emitir('tcloaded');
  assert.equal(cola.length, 2, 'función de revocación encolada');
  assert.equal(typeof cola[1], 'function');
});

test('EEE tcloaded sin cookie y con GPC: reanudar sin preguntar ni POST (asimetría aceptada)', async () => {
  const e = entorno({ gpc: true });
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded', ACEPTA);
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.equal(e.cmp.revocaciones, 0);
  assert.deepEqual(e.posts, []);
});

test('EEE con GPC y sin decisión guardada: el mensaje de Google aparece y una respuesta explícita reanuda y se guarda', async () => {
  const e = entorno({ gpc: true });
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  assert.equal(e.anunciosEstado(), 'pausadas');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.equal(e.posts.length, 1);
});

test('EEE useractioncomplete repetido al registrarse: con cookie vigente no hay POST; sin ella, se guarda', async () => {
  const con = entorno({ cookie: cookie(1, 1) });
  con.cmp.cargar(true);
  con.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(con.anunciosEstado(), 'reanudadas');
  assert.deepEqual(con.posts, [], 'no renueva una cookie vigente (P4)');

  const sin = entorno();
  sin.cmp.cargar(true);
  sin.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(sin.anunciosEstado(), 'reanudadas');
  assert.deepEqual(sin.posts.map((p) => p.cuerpo), [{ v: 1, medicion: true, publicidad: true }], 'la respuesta de una página cuyo POST falló se guarda en la siguiente');
});

test('EEE: si el POST falla, se reintenta una vez a los 3 s con el mismo cuerpo, y nada más', async () => {
  const e = entorno({ fetchFalla: 5 });
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(e.posts.length, 1);
  mock.timers.tick(2999);
  await vaciar();
  assert.equal(e.posts.length, 1);
  mock.timers.tick(1);
  await vaciar();
  assert.equal(e.posts.length, 2);
  assert.deepEqual(e.posts[0].cuerpo, e.posts[1].cuerpo);
  mock.timers.tick(60_000);
  await vaciar();
  assert.equal(e.posts.length, 2, 'un solo reintento');
  assert.deepEqual(e.mostrados, [], 'no muestra nada: el mensaje de Google ya se cerró');
});

test('EEE: un 204 no se reintenta; un error HTTP sí', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  mock.timers.tick(10_000);
  await vaciar();
  assert.equal(e.posts.length, 1);
  // Error HTTP (p. ej., 500): cuenta como fallo.
  const http = entorno();
  let llamadas = 0;
  http.w.fetch = (async () => { llamadas += 1; return new Response(null, { status: llamadas === 1 ? 500 : 204 }); }) as typeof fetch;
  http.cmp.cargar(true);
  http.cmp.emitir('cmpuishown');
  http.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  mock.timers.tick(3000);
  await vaciar();
  assert.equal(llamadas, 2);
});

// ── Fuera del EEE ───────────────────────────────────────────────────────────

test('fuera, cookie vigente p1: reanudar; p0: no personalizados (npa=1 y pausa 0 en la misma tarea)', () => {
  const p1 = entorno({ cookie: cookie(1, 1) });
  p1.cmp.cargar(false);
  assert.equal(p1.anunciosEstado(), 'reanudadas');
  assert.equal(p1.anuncios.requestNonPersonalizedAds, undefined);
  const p0 = entorno({ cookie: cookie(1, 0) });
  p0.cmp.cargar(false);
  assert.equal(p0.anunciosEstado(), 'no-personalizados');
  assert.deepEqual(p0.mostrados, []);
});

test('fuera, sin cookie y sin GPC: aviso propio; pausadas hasta la respuesta y luego según p1 o p0', () => {
  for (const [publicidad, esperado] of [[true, 'reanudadas'], [false, 'no-personalizados']] as const) {
    const e = entorno();
    e.cmp.cargar(false);
    assert.equal(e.mostrados.length, 1);
    assert.equal(e.anunciosEstado(), 'pausadas');
    e.responderAviso(publicidad, publicidad);
    assert.equal(e.anunciosEstado(), esperado);
  }
});

test('fuera, sin cookie y con GPC: ningún aviso y pausadas; una respuesta desde «Preferencias» prevalece', () => {
  const e = entorno({ gpc: true });
  e.cmp.cargar(false);
  mock.timers.tick(10_000);
  assert.deepEqual(e.mostrados, []);
  assert.equal(e.anunciosEstado(), 'pausadas');
  e.pulsarPreferencias();
  assert.equal(e.mostrados.length, 1);
  e.responderAviso(true, true);
  assert.equal(e.anunciosEstado(), 'reanudadas');
});

test('fuera: los eventos de la CMP no cambian nada (ni POST ni revocación)', async () => {
  const e = entorno({ cookie: cookie(1, 0) });
  e.cmp.cargar(false);
  e.cmp.emitir('tcloaded');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.deepEqual(e.posts, []);
  assert.equal(e.cmp.revocaciones, 0);
  assert.equal(e.anunciosEstado(), 'no-personalizados');
});

test('reanuda una sola vez por página y nunca vuelve a pausar: una retirada surte efecto en la página siguiente', () => {
  const e = entorno({ cookie: cookie(1, 1) });
  e.cmp.cargar(false);
  assert.equal(e.anunciosEstado(), 'reanudadas');
  e.responderAviso(false, false);
  assert.equal(e.anunciosEstado(), 'reanudadas', 'no pasa a no personalizados en esta página');
  assert.equal(e.anuncios.pauseAdRequests, 0);
});

// ── Plazo y región tardía ───────────────────────────────────────────────────

test('región tardía false: el aviso propio visible sigue siendo el que toca; respondido, se aplica su fila', () => {
  const visible = entorno();
  mock.timers.tick(5000);
  assert.equal(visible.aviso.hidden, false);
  visible.cmp.cargar(false);
  assert.equal(visible.aviso.hidden, false);
  visible.responderAviso(false, false);
  assert.equal(visible.anunciosEstado(), 'no-personalizados');

  const respondido = entorno();
  mock.timers.tick(5000);
  respondido.responderAviso(true, true);
  respondido.ponerCookie(cookie(1, 1)); // la que habría emitido el endpoint
  assert.equal(respondido.anunciosEstado(), 'pausadas', 'sin región la respuesta no reanuda');
  respondido.cmp.cargar(false);
  assert.equal(respondido.anunciosEstado(), 'reanudadas');
});

test('región tardía true: el aviso propio sin responder se oculta; ya respondido, se deja (caso límite de dos avisos)', () => {
  const sinResponder = entorno();
  mock.timers.tick(5000);
  assert.equal(sinResponder.aviso.hidden, false);
  sinResponder.cmp.cargar(true);
  assert.equal(sinResponder.aviso.hidden, true);
  assert.equal(sinResponder.anunciosEstado(), 'pausadas');

  const respondido = entorno();
  mock.timers.tick(5000);
  respondido.responderAviso(true, true);
  respondido.cmp.cargar(true);
  assert.equal(respondido.aviso.hidden, false, 'el puente no toca un aviso ya respondido');
});

test('la región es el primer valor booleano y no cambia después', () => {
  const e = entorno();
  e.cmp.cargar(false);
  assert.equal(e.mostrados.length, 1);
  e.cmp.gdpr = true;
  e.cmp.emitir('tcloaded');
  assert.equal(e.cmp.revocaciones, 0);
  assert.equal(e.aviso.hidden, false);
});

// ── «Preferencias de cookies» y la nueva escucha (C9) ───────────────────────

test('«Preferencias» sin región o fuera: pide el aviso propio con el botón de origen', () => {
  const sinRegion = entorno({ cookie: cookie(1, 0) });
  sinRegion.pulsarPreferencias();
  assert.deepEqual(sinRegion.mostrados, [sinRegion.preferencias]);
  const fuera = entorno({ cookie: cookie(1, 0) });
  fuera.cmp.cargar(false);
  fuera.pulsarPreferencias();
  assert.deepEqual(fuera.mostrados, [fuera.preferencias]);
  assert.equal(fuera.cmp.revocaciones, 0);
});

test('«Preferencias» en el EEE con cookie vigente m1: showRevocationMessage y el siguiente useractioncomplete se guarda aunque haya cookie', async () => {
  const e = entorno({ cookie: cookie(1, 1) });
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded', ACEPTA);
  assert.equal(e.anunciosEstado(), 'reanudadas');
  e.pulsarPreferencias();
  e.pulsarPreferencias();
  assert.equal(e.cmp.revocaciones, 2, 'las manuales no cuentan para el límite de la automática');
  assert.deepEqual(e.mostrados, []);
  e.cmp.emitir('useractioncomplete', { ...ACEPTA, publisher: { consents: {} } }, 'TC-retirada');
  await vaciar();
  assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, medicion: false, publicidad: true }]);
});

test('C9: si __tcfapi cambia tras showRevocationMessage (recarga), se registra una escucha nueva; un mismo tcString da un solo POST', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  const viejas = e.cmp.escuchas;
  e.cmp.alRevocar = () => setTimeout(() => e.cmp.instalar(), 600); // Google recarga su script
  e.cmp.emitir('tcloaded');
  assert.equal(e.cmp.revocaciones, 1);
  mock.timers.tick(500);
  assert.equal(e.cmp.escuchas, viejas, 'todavía no hay API nueva');
  mock.timers.tick(250);
  assert.notEqual(e.cmp.escuchas, viejas);
  assert.equal(e.cmp.escuchas.length, 1, 'escucha nueva registrada en el sondeo de 250 ms');
  // La respuesta llega por las dos escuchas: la anterior sigue viva.
  e.cmp.emitir('cmpuishown', {}, 'TC-1', viejas);
  e.cmp.emitir('useractioncomplete', ACEPTA, 'TC-nuevo', viejas);
  e.cmp.emitir('useractioncomplete', ACEPTA, 'TC-nuevo');
  await vaciar();
  assert.equal(e.posts.length, 1);
  assert.equal(e.anunciosEstado(), 'reanudadas');
});

test('C9: con la escucha anterior muerta, la nueva basta para guardar la respuesta', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.alRevocar = () => setTimeout(() => e.cmp.instalar(), 1000);
  e.cmp.emitir('tcloaded');
  mock.timers.tick(1250);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', RECHAZA, 'TC-2');
  await vaciar();
  assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, medicion: false, publicidad: false }]);
});

test('C9: el sondeo para a los 10 s si __tcfapi no cambia', () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded');
  mock.timers.tick(10_000);
  e.cmp.instalar(); // una API nueva que llega tarde
  mock.timers.tick(1000);
  assert.equal(e.cmp.escuchas.length, 0, 'tras 10 s ya no se registra ninguna escucha');
});

test('dos respuestas distintas en la misma página (tcString distinto) generan dos POST', async () => {
  const e = entorno();
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA, 'TC-a');
  e.pulsarPreferencias();
  e.cmp.emitir('useractioncomplete', RECHAZA, 'TC-b');
  await vaciar();
  assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, medicion: true, publicidad: true }, { v: 1, medicion: false, publicidad: false }]);
});

// ── Eventos del DOM y reglas generales ──────────────────────────────────────

test('eventos del DOM: ctpv:mostrar-aviso lo emite el puente; ctpv:consentimiento lo escucha y aplica la fila', () => {
  const e = entorno();
  e.cmp.cargar(false);
  assert.equal(e.mostrados.length, 1);
  e.responderAviso(true, false);
  assert.equal(e.anunciosEstado(), 'no-personalizados', 'medición aceptada no implica publicidad');
});

test('el puente no escribe cookies en ningún recorrido', async () => {
  const e = entorno({ cookie: cookie(1, 1) });
  e.cmp.cargar(true);
  e.cmp.emitir('tcloaded');
  e.pulsarPreferencias();
  e.cmp.emitir('useractioncomplete', ACEPTA, 'TC-x');
  await vaciar();
  mock.timers.tick(20_000);
  assert.deepEqual(e.escriturasCookie, []);
});

test('el código del puente no usa almacenamiento ni escribe cookies, y visitas.ts no lee __tcfapi ni googlefc', async () => {
  const { readFileSync } = await import('node:fs');
  const sinComentarios = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const puente = sinComentarios(readFileSync(new URL('../src/scripts/puente-tcf.ts', import.meta.url), 'utf8'));
  assert.doesNotMatch(puente, /localStorage|sessionStorage|indexedDB|document\.cookie\s*=[^=]|\.cookie\s*=[^=]/);
  assert.doesNotMatch(puente, /CONSENT_DATA_READY/);
  const visitas = sinComentarios(readFileSync(new URL('../src/scripts/visitas.ts', import.meta.url), 'utf8'));
  assert.doesNotMatch(visitas, /__tcfapi|googlefc/);
});

// ── Correcciones de la auditoría del PR #216 ────────────────────────────────

test('I1: EEE con cookie vigente, cmpuishown y useractioncomplete con un tcString nuevo → un POST (Google volvió a preguntar)', async () => {
  const e = entorno({ cookie: cookie(1, 1) });
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown', {}, 'TC-viejo');
  e.cmp.emitir('useractioncomplete', RECHAZA, 'TC-nuevo');
  await vaciar();
  assert.equal(e.anunciosEstado(), 'reanudadas');
  assert.deepEqual(e.posts.map((p) => p.cuerpo), [{ v: 1, medicion: false, publicidad: false }]);
});

test('N1 (SDD 1.2.4): un POST sin respuesta en 10 s cuenta como fallo y activa el único reintento a los 3 s', async () => {
  const e = entorno();
  const senales: AbortSignal[] = [];
  e.w.fetch = ((_url: string, init: RequestInit) => {
    senales.push(init.signal!);
    e.posts.push({ cuerpo: JSON.parse(String(init.body)), ok: false });
    // Nunca responde: solo termina si se aborta.
    return new Promise((_ok, falla) => init.signal!.addEventListener('abort', () => falla(new DOMException('abortado', 'AbortError'))));
  }) as typeof fetch;
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  assert.equal(e.posts.length, 1);
  mock.timers.tick(9999);
  await vaciar();
  assert.equal(senales[0].aborted, false);
  assert.equal(e.posts.length, 1);
  mock.timers.tick(1);
  await vaciar();
  assert.equal(senales[0].aborted, true, 'abortado a los 10 s');
  mock.timers.tick(3000);
  await vaciar();
  assert.equal(e.posts.length, 2, 'reintento a los 3 s del fallo');
  assert.deepEqual(e.posts[0].cuerpo, e.posts[1].cuerpo);
  mock.timers.tick(10_000);
  await vaciar();
  mock.timers.tick(60_000);
  await vaciar();
  assert.equal(e.posts.length, 2, 'un solo reintento, también tras otro plazo agotado');
});

test('N1: un 204 a tiempo cancela el plazo (no aborta después)', async () => {
  const e = entorno();
  const senales: AbortSignal[] = [];
  e.w.fetch = (async (_url: string, init: RequestInit) => { senales.push(init.signal!); return new Response(null, { status: 204 }); }) as typeof fetch;
  e.cmp.cargar(true);
  e.cmp.emitir('cmpuishown');
  e.cmp.emitir('useractioncomplete', ACEPTA);
  await vaciar();
  mock.timers.tick(20_000);
  await vaciar();
  assert.equal(senales.length, 1);
  assert.equal(senales[0].aborted, false);
});

test('N2: si __tcfapi("ping") lanza, addEventListener se registra igual (y al revés)', () => {
  const sinPing = entorno();
  sinPing.cmp.cargar(true);
  // Sustituimos la API por una cuyo ping lanza; se vuelve a ejecutar CONSENT_API_READY a mano.
  const escuchas: ((d: TcData, ok: boolean) => void)[] = [];
  const conFallo = (lanza: string) => ((cmd: string, _v: number, cb: (d: TcData, ok: boolean) => void) => {
    if (cmd === lanza) throw new Error('CMP rota');
    if (cmd === 'ping') cb({ gdprApplies: false } as TcData, true);
    if (cmd === 'addEventListener') escuchas.push(cb);
  }) as TcfApi;

  const a = entorno();
  a.w.__tcfapi = conFallo('ping');
  const colaA = a.w.googlefc!.callbackQueue as { CONSENT_API_READY: () => void }[];
  assert.doesNotThrow(() => colaA[0].CONSENT_API_READY());
  assert.equal(escuchas.length, 1, 'la escucha se registró aunque ping falló');
  escuchas[0]({ gdprApplies: true, eventStatus: 'tcloaded' }, true);
  mock.timers.tick(5000);
  assert.deepEqual(a.mostrados, [], 'la región llegó por addEventListener');

  const b = entorno();
  b.w.__tcfapi = conFallo('addEventListener');
  const colaB = b.w.googlefc!.callbackQueue as { CONSENT_API_READY: () => void }[];
  assert.doesNotThrow(() => colaB[0].CONSENT_API_READY());
  assert.equal(b.mostrados.length, 1, 'la región llegó por ping (fuera): aviso propio');
  assert.equal(sinPing.cmp.escuchas.length, 1);
});
