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

// Cargador de AdSense. Es el mismo script de siempre (misma URL con el mismo
// client, async y crossorigin="anonymous"), pero creado por un script en línea
// con hash, que es lo que la política estricta de Google (hash/nonce +
// 'strict-dynamic') necesita para confiar en él y en lo que él cargue. Se inserta
// justo donde estaba la etiqueta estática.
// Para volver al comportamiento anterior: en BaseLayout.astro, sustituir la
// línea de este cargador por la etiqueta <script async src=... crossorigin>.
export const ADSENSE_CLIENT = 'ca-pub-5094917394495886';
export const ADSENSE_LOADER_SCRIPT = `(function () {
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}';
  s.crossOrigin = 'anonymous';
  var self = document.currentScript;
  if (self && self.parentNode) self.parentNode.insertBefore(s, self); else document.head.appendChild(s);
})();`;
