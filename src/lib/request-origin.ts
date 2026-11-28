/**
 * Comprueba que el envío proviene de una página del mismo origen. Los
 * navegadores añaden `Origin` a `sendBeacon` y a `fetch` con cuerpo; sin esa cabecera se
 * mira `Referer`. No es una defensa contra quien fabrique peticiones a mano
 * (para eso está la limitación por minuto), pero descarta envíos desde otras
 * webs.
 */
export const isSameOrigin = (request: Request): boolean => {
  let expected: string;
  try {
    expected = new URL(request.url).origin;
  } catch {
    return false;
  }
  const origin = request.headers.get('origin');
  if (origin) return origin === expected;
  const referer = request.headers.get('referer');
  if (!referer) return false;
  try {
    return new URL(referer).origin === expected;
  } catch {
    return false;
  }
};
