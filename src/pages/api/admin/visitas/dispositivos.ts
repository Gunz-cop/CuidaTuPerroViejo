import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { guardAdmin, privateHeaders } from '../../../../lib/admin/access';
import { accionDispositivos } from '../../../../lib/visitas/ajustes';

export const prerender = false;

/** Exclusión del dueño (SDD §8). Solo POST de mismo origen, detrás de `guardAdmin` (I-8). */
export const POST: APIRoute = async ({ request }) => {
  const denied = await guardAdmin(request, env);
  if (denied) return denied;
  if (!env.VISITAS_DB) return new Response('No disponible', { status: 503, headers: privateHeaders });
  return accionDispositivos(request, { db: env.VISITAS_DB, secreto: env.VISITAS_OWNER_SECRET });
};
