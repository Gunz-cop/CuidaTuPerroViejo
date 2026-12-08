/**
 * Contador propio de visitas (SDD §6). Envía una sola página vista por carga de
 * documento, cuando la página llega a verse. No lee ni escribe cookies en esta fase,
 * no usa `localStorage` y no envía identificadores: solo la ruta, la procedencia y el
 * estado de consentimiento (`'g'` con Global Privacy Control; `'n'` sin respuesta).
 * Cualquier fallo se ignora: la navegación no depende de esto (I-5).
 */
const ENDPOINT = '/api/visita';

const enviar = () => {
  const cuerpo = JSON.stringify({
    v: 1,
    r: location.pathname.slice(0, 200),
    ref: document.referrer.slice(0, 250),
    c: (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true ? 'g' : 'n',
  });
  try {
    if (navigator.sendBeacon(ENDPOINT, cuerpo)) return;
  } catch {
    // Sin sendBeacon: se intenta con fetch.
  }
  try {
    fetch(ENDPOINT, { method: 'POST', body: cuerpo, keepalive: true, credentials: 'same-origin' }).catch(() => {});
  } catch {
    // Ignorado.
  }
};

/** Espera a que la página sea visible; si nunca se ve, no envía nada. */
const cuandoVisible = () => {
  if (document.visibilityState === 'visible') return enviar();
  const alCambiar = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', alCambiar);
    enviar();
  };
  document.addEventListener('visibilitychange', alCambiar);
};

// Los navegadores automatizados no cuentan. Un módulo se ejecuta una vez por carga de
// documento, así que una restauración desde la bfcache no vuelve a enviar.
if (!navigator.webdriver) {
  if ((document as Document & { prerendering?: boolean }).prerendering) {
    document.addEventListener('prerenderingchange', cuandoVisible, { once: true });
  } else {
    cuandoVisible();
  }
}
