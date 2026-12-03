import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { hashIp } from '../../lib/contact/security';
import {
  ACCEPTED_TYPES,
  MAX_REPORTS_LOGGED,
  isKnownFirstPartyNoise,
  parseCspReports,
  readBodyLimited,
} from '../../lib/csp-report';

export const prerender = false;

// Sin cuerpo y sin caché en todas las respuestas, también en los rechazos.
const reply = (status: number, extra: Record<string, string> = {}) =>
  new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...extra } });

/**
 * Recibe informes de violación de la CSP Report-Only (`report-uri` y
 * `report-to`) y los REGISTRA con `console.log` (se leen en los registros del
 * Worker). No guarda nada: ni D1, ni IP, ni cookies, ni query de las URLs.
 */
export const POST: APIRoute = async ({ request }) => {
  const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!ACCEPTED_TYPES.includes(type)) return reply(415);

  try {
    if (env.CSP_REPORT_LIMIT) {
      // Clave efímera solo para limitar ráfagas; no se registra ni se guarda.
      const ip = request.headers.get('cf-connecting-ip') || 'unknown';
      const key = await hashIp(ip, `${env.CONTACT_IP_HASH_SALT || 'csp-report-limit'}:csp`);
      const outcome = await env.CSP_REPORT_LIMIT.limit({ key });
      if (!outcome.success) return reply(429, { 'Retry-After': '60' });
    }

    const text = await readBodyLimited(request);
    if (text === null) return reply(413);

    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      return reply(400);
    }
    const relevant = parseCspReports(payload).filter((violation) => !isKnownFirstPartyNoise(violation));
    for (const violation of relevant.slice(0, MAX_REPORTS_LOGGED)) console.log(JSON.stringify(violation));
  } catch {
    // Un informe perdido no es un error para el navegador.
  }
  return reply(204);
};

// Cualquier otro método: 405 con Allow, en lugar del 404 por defecto.
export const ALL: APIRoute = () => reply(405, { Allow: 'POST' });
