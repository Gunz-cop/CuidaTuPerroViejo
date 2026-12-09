import type { APIRoute } from 'astro';
import { env, waitUntil } from 'cloudflare:workers';
import { manejarConsentimiento } from '../../lib/visitas/consentimiento';

export const prerender = false;

/**
 * Respuesta del lector al aviso de cookies (SDD 1.1.2 §9.3). La llama
 * `src/scripts/aviso-cookies.ts` con `fetch`. Con `AVISO_MODO = null` responde 404.
 */
export const POST: APIRoute = ({ request }) =>
  manejarConsentimiento(request, {
    db: env.VISITAS_DB,
    limite: env.VISITA_LIMIT,
    sal: env.CONTACT_IP_HASH_SALT,
    waitUntil,
  });
