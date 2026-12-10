import { leerEleccion } from '../lib/visitas/consentimiento-cookie';

/**
 * Aviso de cookies propio (SDD 1.2.4 §9.2 y §9.6). Responde con `POST /api/consentimiento`:
 * solo lee `ctpv_consent`, no escribe cookies desde JavaScript y no usa `localStorage` ni
 * `sessionStorage`. Si la llamada falla, el aviso sigue visible con un mensaje y los botones
 * activos; la navegación no se bloquea (I-5).
 *
 * - Modo `'propio'` (§9.2): una categoría. Se muestra si no hay una `ctpv_consent` válida y
 *   vigente ni Global Privacy Control, y el botón «Preferencias de cookies» del pie lo vuelve
 *   a mostrar con la elección actual.
 * - Modo `'tcf'` (§9.6, `data-modo="tcf"`): dos categorías, medición y anuncios personalizados.
 *   No se muestra solo ni enlaza «Preferencias»: lo muestra el puente (`puente-tcf.ts`) con el
 *   evento `ctpv:mostrar-aviso`, y tras un 204 emite `ctpv:consentimiento` con
 *   `{medicion, publicidad}`. No importa el puente.
 */
const aviso = document.getElementById('aviso-cookies');

if (aviso) {
  const tcf = aviso.dataset.modo === 'tcf';
  const actual = aviso.querySelector<HTMLElement>('[data-aviso-actual]')!;
  const error = aviso.querySelector<HTMLElement>('[data-aviso-error]')!;
  let previo: HTMLElement | null = null;
  let enviando = false;

  const eleccion = () => {
    try {
      return leerEleccion(document.cookie);
    } catch {
      return null;
    }
  };

  const mostrar = (desde?: HTMLElement) => {
    const e = eleccion();
    actual.hidden = !e;
    actual.textContent = e ? `Tu elección actual: ${e.m ? 'aceptada' : 'rechazada'}.` : '';
    error.hidden = true;
    aviso.hidden = false;
    if (desde) {
      previo = desde;
      aviso.focus();
    }
  };

  // Recuerda dónde estaba el foco antes de entrar en el aviso, para devolverlo al responder.
  aviso.addEventListener('focusin', (ev) => {
    const antes = ev.relatedTarget;
    if (antes instanceof HTMLElement && !aviso.contains(antes)) previo = antes;
  });

  const responder = async (medicion: boolean) => {
    if (enviando) return;
    enviando = true;
    error.hidden = true;
    const control = new AbortController();
    const espera = setTimeout(() => control.abort(), 10_000);
    let guardado = false;
    try {
      const r = await fetch('/api/consentimiento', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ v: 1, medicion, publicidad: tcf && medicion }),
        credentials: 'same-origin',
        signal: control.signal,
      });
      guardado = r.status === 204;
    } catch {
      // Red caída o tiempo agotado: se informa abajo.
    }
    clearTimeout(espera);
    enviando = false;
    if (!guardado) {
      error.hidden = false;
      return;
    }
    const conFoco = aviso.contains(document.activeElement);
    aviso.hidden = true;
    if (conFoco && previo?.isConnected) previo.focus();
    previo = null;
    if (tcf) document.dispatchEvent(new CustomEvent('ctpv:consentimiento', { detail: { medicion, publicidad: medicion } }));
  };

  aviso.querySelectorAll<HTMLElement>('[data-aviso-respuesta]').forEach((boton) => {
    boton.addEventListener('click', () => responder(boton.dataset.avisoRespuesta === '1'));
  });
  if (tcf) {
    document.addEventListener('ctpv:mostrar-aviso', (ev) => {
      const desde = (ev as CustomEvent).detail;
      mostrar(desde instanceof HTMLElement ? desde : undefined);
    });
  } else {
    document.querySelectorAll<HTMLElement>('[data-preferencias-cookies]').forEach((boton) => {
      boton.addEventListener('click', () => mostrar(boton));
    });
    const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    if (!eleccion() && !gpc) mostrar();
  }
}
