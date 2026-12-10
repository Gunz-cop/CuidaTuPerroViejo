import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { discoveryIntegration } from './scripts/agent-readiness/discovery.mjs';
import { projectionIntegration } from './scripts/agent-readiness/projection.mjs';
import { agentApiIntegration } from './scripts/agent-readiness/agent-api.mjs';
import { cspReportOnlyIntegration } from './scripts/csp-report-only.mjs';
import { pagefindIntegration } from './scripts/pagefind-integration.mjs';
import {
  externalLinks,
  secureExternalLinksIntegration,
} from './scripts/satteri-external-links.mjs';

import cloudflare from "@astrojs/cloudflare";

const PILLAR_PATHS = new Set([
  '/alimentacion-perros-senior',
  '/cuidados-paliativos-perros',
  '/higiene-hogar-perros-senior',
  '/movilidad-dolor-perros-mayores',
  '/salud-mental-emocional-perros',
  '/salud-perros-mayores',
]);
const PILLAR_SLUGS = new Set([...PILLAR_PATHS].map((path) => path.slice(1)));
const NON_PUBLIC_SITEMAP_PREFIXES = ['/admin/'];
// Páginas reales pero sin intención de búsqueda propia: se sirven con noindex
// y se excluyen del sitemap para que sólo contenga URLs canónicas indexables.
const NON_CANONICAL_SITEMAP_PATHS = new Set(['/gracias']);

function getSitemapMetadata(pathname) {
  const segments = pathname.split('/').filter(Boolean);

  if (pathname === '/') {
    return { changefreq: 'weekly', priority: 1.0 };
  }

  if (PILLAR_PATHS.has(pathname)) {
    return { changefreq: 'weekly', priority: 0.8 };
  }

  if (segments.length === 2 && PILLAR_SLUGS.has(segments[0])) {
    return { changefreq: 'monthly', priority: 0.6 };
  }

  return { changefreq: 'monthly', priority: 0.5 };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://cuidatuperroviejo.com',
  trailingSlash: 'never',
  build: {
    format: 'file'
  },
  integrations: [
    mdx(),
    secureExternalLinksIntegration(),
    sitemap({
      filter(page) {
        const { pathname } = new URL(page);
        // La portada privada no tiene la barra final del prefijo /admin/.
        if (pathname === '/admin' || NON_CANONICAL_SITEMAP_PATHS.has(pathname)) return false;
        return !NON_PUBLIC_SITEMAP_PREFIXES.some((prefix) => pathname.startsWith(prefix));
      },
      serialize(item) {
        const { pathname } = new URL(item.url);
        return {
          ...item,
          ...getSitemapMetadata(pathname),
        };
      },
    }),
    discoveryIntegration(),
    projectionIntegration(),
    agentApiIntegration(),
    pagefindIntegration(),
    cspReportOnlyIntegration(),
  ],
  markdown: {
    processor: satteri({ hastPlugins: [externalLinks] })
  },
  output: 'static',
  adapter: cloudflare({
    imageService: 'passthrough',
    remoteBindings: false
  }),
  vite: {
    plugins: [tailwindcss()],
    build: {
      // El contador de visitas (src/scripts/visitas.ts), el aviso de cookies
      // (src/scripts/aviso-cookies.ts) y el puente del modo 'tcf' (src/scripts/puente-tcf.ts)
      // deben salir como archivo y no en línea (docs/visitas/SDD.md §6, §9.2, §9.6 y §14): un
      // script en línea nuevo cambiaría los hashes de la CSP Report-Only. El puente se reconoce
      // por `__tcfapi`, aunque también contiene `/api/consentimiento`. Para todo lo demás,
      // `undefined` conserva el límite por defecto de 4 KB.
      assetsInlineLimit: (ruta, contenido) =>
        ruta.endsWith('.js') && ['/api/visita', '/api/consentimiento', '__tcfapi'].some((marca) => contenido.includes(marca)) ? false : undefined,
    },
  }
});
