// Scripts en línea que deben ejecutarse antes del primer pintado y por eso no
// pueden ser módulos diferidos. Su texto vive aquí, una sola vez: el layout lo
// emite tal cual y astro.config.mjs calcula su hash SHA-256 para la CSP.
// Si se cambia un carácter, el hash cambia solo en el siguiente build.

// Evita el destello blanco en modo oscuro y marca que hay JavaScript.
export const THEME_INIT_SCRIPT = `document.documentElement.classList.add('js');
if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}`;

// Sustituye al atributo onload="this.media='all'" de las hojas de fuentes
// (los atributos on*= quedan prohibidos por la CSP). Las hojas se piden con
// media="print" para no bloquear el pintado y se activan al cargar.
export const ASYNC_STYLES_SCRIPT = `document.querySelectorAll('link[data-async-css]').forEach(function (link) {
  var activate = function () { link.media = 'all'; };
  if (link.sheet) activate(); else link.addEventListener('load', activate, { once: true });
});`;

export const INLINE_SCRIPTS = [THEME_INIT_SCRIPT, ASYNC_STYLES_SCRIPT];
