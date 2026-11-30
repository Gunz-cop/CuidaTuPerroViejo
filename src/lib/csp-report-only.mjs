// Política de seguridad de contenido del sitio (CSP). Un solo sitio de verdad
// para el middleware, public/_headers (que lo repite a mano), la integración de
// build y las pruebas.
//
// Por qué hay dos cabeceras:
//  - Content-Security-Policy (bloquea): solo protecciones que no tocan a los
//    anuncios y que no restringen scripts ni estilos.
//  - Content-Security-Policy-Report-Only (solo informa, no bloquea nada): la
//    versión estricta que Google admite para AdSense (hashes + 'strict-dynamic').
//    Ver docs/seguridad-aplicada.md §3b.

export const CSP_REPORT_PATH = '/api/csp-report';
export const CSP_REPORT_GROUP = 'csp-endpoint';

// Cabecera que bloquea. frame-ancestors repite lo que ya hace X-Frame-Options:
// SAMEORIGIN. base-uri y object-src son los que la propia Google incluye en su
// política recomendada para AdSense. NO lleva script-src, default-src ni
// style-src: nada de lo que cargue AdSense depende de esta cabecera.
export const ENFORCED_CSP = "frame-ancestors 'self'; base-uri 'self'; object-src 'none'";

export const REPORTING_ENDPOINTS = `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"`;

/** Política Report-Only a partir de los hashes (`sha256-…` en base64) de los scripts en línea propios. */
export function buildReportOnlyPolicy(hashes) {
  const sorted = [...new Set(hashes)].sort().map((h) => `'${h}'`);
  return [
    ['script-src', ...sorted, "'strict-dynamic'", 'https:'].join(' '),
    "object-src 'none'",
    "base-uri 'self'",
    // form-action solo se mide: los marcos de anuncios que heredan la política
    // (about:blank, srcdoc) podrían enviar formularios a destinos de Google.
    "form-action 'self'",
    `report-uri ${CSP_REPORT_PATH}`,
    `report-to ${CSP_REPORT_GROUP}`,
  ].join('; ');
}

// Cloudflare ignora una línea de _headers de más de 2000 caracteres.
export const HEADERS_LINE_LIMIT = 2000;

/** Bloque de public/_headers que se añade al build: cabecera Report-Only y su destino de informes. */
export function reportOnlyHeadersBlock(hashes) {
  const policy = buildReportOnlyPolicy(hashes);
  const lines = [
    `  Content-Security-Policy-Report-Only: ${policy}`,
    `  Reporting-Endpoints: ${REPORTING_ENDPOINTS}`,
  ];
  const tooLong = lines.find((l) => l.length > HEADERS_LINE_LIMIT);
  return { block: ['/*', ...lines].join('\n') + '\n', policy, tooLong: Boolean(tooLong), length: Math.max(...lines.map((l) => l.length)) };
}
