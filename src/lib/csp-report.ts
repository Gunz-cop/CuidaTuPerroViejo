// Normalización de informes de violación de la CSP (Report-Only). Solo se
// conservan campos acotados y sin datos personales: sin query ni fragmento en
// ninguna URL, sin muestra del código (`script-sample`), sin cabeceras ni IP.

export const MAX_REPORT_BYTES = 8 * 1024;
// Se examinan hasta MAX_REPORTS_SCANNED informes (el cuerpo ya está acotado a 8 KB); el ruido
// conocido se descarta ANTES de aplicar el tope de MAX_REPORTS_LOGGED al registro.
export const MAX_REPORTS_SCANNED = 50;
export const MAX_REPORTS_LOGGED = 5;
export const ACCEPTED_TYPES = ['application/csp-report', 'application/reports+json', 'application/json'];

export interface CspViolation {
  event: 'csp_violation';
  directive: string;
  blockedURI: string;
  documentURI: string;
  sourceFile: string;
  line: number;
  disposition: 'report' | 'enforce';
}

const MAX_FIELD = 200;

/** Quita query y fragmento; las URLs que no son http(s) se reducen a su esquema (`data`, `blob`, `inline`...). */
export function stripUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const text = value.trim().slice(0, 2048);
  if (!text) return '';
  if (/^https?:\/\//i.test(text)) {
    try {
      const url = new URL(text);
      return `${url.origin}${url.pathname}`.slice(0, MAX_FIELD);
    } catch {
      return '';
    }
  }
  if (text.startsWith('/')) return text.split(/[?#]/)[0].slice(0, MAX_FIELD);
  const scheme = text.match(/^([a-z][a-z0-9+.-]{0,19}):/i)?.[1];
  if (scheme) return scheme.toLowerCase();
  return /^[a-z-]{1,20}$/i.test(text) ? text.toLowerCase() : '';
}

const directiveOf = (value: unknown): string => {
  const first = typeof value === 'string' ? value.trim().split(/\s+/)[0] : '';
  return /^[a-z-]{1,40}$/.test(first) ? first : '';
};

const lineOf = (value: unknown): number => {
  const n = typeof value === 'number' ? value : Number.NaN;
  return Number.isInteger(n) && n >= 0 && n < 10_000_000 ? n : 0;
};

function fromFields(fields: Record<string, unknown>, keys: { directive: string[]; blocked: string; doc: string; source: string; line: string; disposition: string }): CspViolation | null {
  const directive = keys.directive.map((k) => directiveOf(fields[k])).find(Boolean) ?? '';
  if (!directive) return null;
  return {
    event: 'csp_violation',
    directive,
    blockedURI: stripUrl(fields[keys.blocked]),
    documentURI: stripUrl(fields[keys.doc]),
    sourceFile: stripUrl(fields[keys.source]),
    line: lineOf(fields[keys.line]),
    disposition: fields[keys.disposition] === 'enforce' ? 'enforce' : 'report',
  };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Acepta el formato `report-uri` (`{"csp-report": {...}}`) y el de la Reporting API (`[{type, body}]`). */
export function parseCspReports(payload: unknown): CspViolation[] {
  const out: CspViolation[] = [];
  const items = Array.isArray(payload) ? payload.slice(0, MAX_REPORTS_SCANNED) : [payload];
  for (const item of items) {
    if (!isRecord(item)) continue;
    let violation: CspViolation | null = null;
    if (isRecord(item['csp-report'])) {
      violation = fromFields(item['csp-report'], {
        directive: ['effective-directive', 'violated-directive'],
        blocked: 'blocked-uri', doc: 'document-uri', source: 'source-file', line: 'line-number', disposition: 'disposition',
      });
    } else if (item.type === 'csp-violation' && isRecord(item.body)) {
      violation = fromFields(item.body, {
        directive: ['effectiveDirective', 'violatedDirective'],
        blocked: 'blockedURL', doc: 'documentURL', source: 'sourceFile', line: 'lineNumber', disposition: 'disposition',
      });
    }
    if (violation) out.push(violation);
  }
  return out;
}

/**
 * Violaciones conocidas y deterministas: con 'strict-dynamic' los `<script src>` propios de
 * `/_astro/` (empaquetados por Astro), sus módulos importados y `/pagefind/` (buscador)
 * se informan en cada visita. No aportan información
 * nueva, así que no se registran (ver docs/seguridad-aplicada.md §3b).
 */
export function isKnownFirstPartyNoise(v: CspViolation): boolean {
  if (v.directive !== 'script-src-elem' && v.directive !== 'script-src') return false;
  const path = v.blockedURI.startsWith('/') ? v.blockedURI : (() => {
    try {
      const u = new URL(v.blockedURI);
      return u.origin === new URL(v.documentURI || 'https://invalid.invalid').origin ? u.pathname : '';
    } catch {
      return '';
    }
  })();
  return /^\/(?:_astro|pagefind)\/[\w.@-]+\.js$/.test(path);
}

/** Lee el cuerpo sin pasar de `max` bytes; devuelve `null` si lo supera. */
export async function readBodyLimited(request: Request, max = MAX_REPORT_BYTES): Promise<string | null> {
  const declared = Number(request.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}
