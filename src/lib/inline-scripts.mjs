// Scripts en línea cuyo texto se define una sola vez aquí. El layout los emite
// tal cual (`set:html`) y la integración `csp-report-only` calcula después el
// hash de todo script en línea del HTML construido. Cambiar un carácter cambia
// el hash solo en el siguiente build.

// Sustituye al atributo onload="this.media='all'" de las hojas de fuentes
// (los atributos on*= no pasan una política con hashes). Las hojas se piden con
// media="print" para no bloquear el pintado y se activan al cargar.
export const ASYNC_STYLES_SCRIPT = `document.querySelectorAll('link[data-async-css]').forEach(function (link) {
  var activate = function () { link.media = 'all'; };
  if (link.sheet) activate(); else link.addEventListener('load', activate, { once: true });
});`;
