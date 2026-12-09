import type { APIRoute } from 'astro';
import { env, waitUntil } from 'cloudflare:workers';
import { manejarVisita } from '../../lib/visitas/visita';

export const prerender = false;

/**
 * Página vista del contador propio (SDD §7). La envía `src/scripts/visitas.ts` con
 * `sendBeacon`. Responde 204 a toda petición bien formada; la escritura en D1 va con
 * `waitUntil` y nunca bloquea al lector (I-5).
 */
export const POST: APIRoute = ({ request }) =>
  manejarVisita(request, {
    db: env.VISITAS_DB,
    assets: env.ASSETS,
    limite: env.VISITA_LIMIT,
    sal: env.CONTACT_IP_HASH_SALT,
    secreto: env.VISITAS_OWNER_SECRET,
    waitUntil,
  });
