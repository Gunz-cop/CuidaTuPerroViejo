/**
 * Contador propio de visitas (SDD §6). Envía una sola página vista por carga de
 * documento, cuando la página llega a verse. Solo lee la cookie `ctpv_consent`: no
 * escribe cookies, no usa `localStorage` y no envía identificadores, solo la ruta, la
 * procedencia y el estado de consentimiento. Cualquier fallo se ignora (I-5).
 *
 * Sin importaciones: con `AVISO_MODO = null` este script no debe cargar ningún archivo más
 * que en la fase 1 (auditoría del PR #211, I1). Por eso lleva su propia copia del lector de
 * `ctpv_consent`; `tests/visitas-consentimiento.test.ts` comprueba que da lo mismo que
 * `leerEleccion` de `src/lib/visitas/consentimiento-cookie.ts` y que `VERSION` coincide con
 * `CONSENTIMIENTO_VERSION`.
 */
const ENDPOINT = '/api/visita';
export const VERSION = 1;

/** `m` de una `ctpv_consent` válida y de versión ≥ `VERSION`; `null` si falta o no vale. */
export const medicionGuardada = (cookies: string): 0 | 1 | null => {
  for (const parte of cookies.split(';')) {
    const igual = parte.indexOf('=');
    if (igual < 0 || parte.slice(0, igual).trim() !== 'ctpv_consent') continue;
    const f = /^v(\d{1,4})\.m([01])\.p[01]$/.exec(parte.slice(igual + 1).trim());
    return f && Number(f[1]) >= VERSION ? (f[2] === '1' ? 1 : 0) : null;
  }
  return null;
};

/**
 * `c` (SDD §6): con una `ctpv_consent` válida y vigente, `'a'` o `'r'`; sin ella y con
 * Global Privacy Control, `'g'`; si no, `'n'`. No depende de `AVISO_MODO`.
 */
const consentimiento = () => {
  let m: 0 | 1 | null = null;
  try {
    m = medicionGuardada(document.cookie);
  } catch {
    // Cookies inaccesibles: como si no hubiera respuesta.
  }
  if (m !== null) return m ? 'a' : 'r';
  return (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true ? 'g' : 'n';
};

const enviar = () => {
  const cuerpo = JSON.stringify({
    v: 1,
    r: location.pathname.slice(0, 200),
    ref: document.referrer.slice(0, 250),
    c: consentimiento(),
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
