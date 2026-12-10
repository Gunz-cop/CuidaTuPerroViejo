import assert from 'node:assert/strict';
import { test } from 'node:test';

// Auditoría del PR #216, N7: el comportamiento de `src/scripts/aviso-cookies.ts` en el modo 'tcf'
// (SDD §9.6, «Aviso propio en el modo 'tcf'»), dentro de `npm test`. El script se ejecuta al
// importarse, así que cada caso lo importa de nuevo sobre un DOM mínimo simulado. Sin red.

class El extends EventTarget {
  hidden = true;
  textContent = '';
  isConnected = true;
  dataset: Record<string, string> = {};
  hijos: El[] = [];
  constructor(public selectores: string[] = []) { super(); }
  focus() { dom.activo = this; }
  contains(x: unknown): boolean { return x === this || this.hijos.some((h) => h.contains(x)); }
  querySelector(sel: string) { return this.querySelectorAll(sel)[0] ?? null; }
  querySelectorAll(sel: string): El[] { return this.hijos.flatMap((h) => [...(h.selectores.includes(sel) ? [h] : []), ...h.querySelectorAll(sel)]); }
}

const dom: { activo: unknown } = { activo: null };

interface Caso { modo: 'tcf' | 'propio'; cookie?: string; estado?: number }

async function cargar({ modo, cookie = '', estado = 204 }: Caso) {
  const aceptar = Object.assign(new El(['[data-aviso-respuesta]']), { dataset: { avisoRespuesta: '1' } });
  const rechazar = Object.assign(new El(['[data-aviso-respuesta]']), { dataset: { avisoRespuesta: '0' } });
  const actual = new El(['[data-aviso-actual]']);
  const error = new El(['[data-aviso-error]']);
  const aviso = new El();
  aviso.hijos = [actual, error, aceptar, rechazar];
  if (modo === 'tcf') aviso.dataset.modo = 'tcf';
  const preferencias = new El(['[data-preferencias-cookies]']);
  const documento = Object.assign(new EventTarget(), {
    cookie,
    getElementById: (id: string) => (id === 'aviso-cookies' ? aviso : null),
    querySelectorAll: (sel: string) => (sel === '[data-preferencias-cookies]' ? [preferencias] : []),
    get activeElement() { return dom.activo; },
  });
  const eventos: unknown[] = [];
  documento.addEventListener('ctpv:consentimiento', (ev) => eventos.push((ev as CustomEvent).detail));
  const posts: unknown[] = [];
  Object.assign(globalThis, {
    document: documento,
    HTMLElement: El,
    fetch: async (_url: string, init: RequestInit) => { posts.push(JSON.parse(String(init.body))); return new Response(null, { status: estado }); },
  });
  await import(`../src/scripts/aviso-cookies.ts?caso=${Math.random()}`);
  const pulsar = async (boton: El) => {
    boton.dispatchEvent(new Event('click'));
    for (let i = 0; i < 5; i += 1) await new Promise((r) => setImmediate(r));
  };
  return { aviso, aceptar, rechazar, error, actual, preferencias, documento, eventos, posts, pulsar };
}

test('N7 · tcf: no se muestra solo, aunque no haya cookie ni GPC', async () => {
  const a = await cargar({ modo: 'tcf' });
  assert.equal(a.aviso.hidden, true);
});

test('N7 · tcf: no enlaza «Preferencias de cookies» (lo atiende el puente)', async () => {
  const a = await cargar({ modo: 'tcf', cookie: 'ctpv_consent=v2.m1.p1' });
  await a.pulsar(a.preferencias);
  assert.equal(a.aviso.hidden, true);
  assert.deepEqual(a.posts, []);
});

test('N7 · tcf: ctpv:mostrar-aviso lo muestra con la elección actual y lleva el foco si viene de un botón', async () => {
  const a = await cargar({ modo: 'tcf', cookie: 'ctpv_consent=v2.m0.p0' });
  a.documento.dispatchEvent(new CustomEvent('ctpv:mostrar-aviso', { detail: a.preferencias }));
  assert.equal(a.aviso.hidden, false);
  assert.equal(a.actual.textContent, 'Tu elección actual: rechazada.');
  assert.equal(dom.activo, a.aviso);
});

test('N7 · tcf: «Aceptar» envía publicidad = medicion = true y, tras un 204, se oculta y emite ctpv:consentimiento', async () => {
  const a = await cargar({ modo: 'tcf' });
  a.documento.dispatchEvent(new CustomEvent('ctpv:mostrar-aviso'));
  await a.pulsar(a.aceptar);
  assert.deepEqual(a.posts, [{ v: 1, medicion: true, publicidad: true }]);
  assert.equal(a.aviso.hidden, true);
  assert.deepEqual(a.eventos, [{ medicion: true, publicidad: true }]);
});

test('N7 · tcf: «Rechazar» envía publicidad = medicion = false', async () => {
  const a = await cargar({ modo: 'tcf' });
  a.documento.dispatchEvent(new CustomEvent('ctpv:mostrar-aviso'));
  await a.pulsar(a.rechazar);
  assert.deepEqual(a.posts, [{ v: 1, medicion: false, publicidad: false }]);
  assert.deepEqual(a.eventos, [{ medicion: false, publicidad: false }]);
});

test('N7 · tcf: sin 204 no emite ctpv:consentimiento; el aviso sigue con el error visible', async () => {
  const a = await cargar({ modo: 'tcf', estado: 500 });
  a.documento.dispatchEvent(new CustomEvent('ctpv:mostrar-aviso'));
  await a.pulsar(a.aceptar);
  assert.equal(a.posts.length, 1);
  assert.deepEqual(a.eventos, []);
  assert.equal(a.aviso.hidden, false);
  assert.equal(a.error.hidden, false);
});

test('N7 · propio (control): se muestra solo, enlaza «Preferencias», publicidad siempre false y sin ctpv:consentimiento', async () => {
  const a = await cargar({ modo: 'propio' });
  assert.equal(a.aviso.hidden, false);
  await a.pulsar(a.aceptar);
  assert.deepEqual(a.posts, [{ v: 1, medicion: true, publicidad: false }]);
  assert.deepEqual(a.eventos, []);
  await a.pulsar(a.preferencias);
  assert.equal(a.aviso.hidden, false);
});
