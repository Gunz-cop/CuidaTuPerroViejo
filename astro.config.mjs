import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { cspCompleteHashesIntegration } from './scripts/csp-complete-hashes.mjs';
import { discoveryIntegration } from './scripts/agent-readiness/discovery.mjs';
import { projectionIntegration } from './scripts/agent-readiness/projection.mjs';
import { agentApiIntegration } from './scripts/agent-readiness/agent-api.mjs';
import { pagefindIntegration } from './scripts/pagefind-integration.mjs';
import {
  externalLinks,
  secureExternalLinksIntegration,
} from './scripts/satteri-external-links.mjs';

import cloudflare from "@astrojs/cloudflare";
import { createHash } from 'node:crypto';
import { INLINE_SCRIPTS } from './src/lib/inline-scripts.mjs';

// CSP basada en hashes (sin 'unsafe-inline' en script-src). Astro hashea los
// scripts y estilos que procesa; los scripts en línea propios (src/lib/
// inline-scripts.mjs) se añaden aquí con el mismo texto que emite el layout.
// Los estilos en línea no procesados registran su hash por página
// (src/lib/csp-inline.ts). Turnstile se añade solo en /contacto.
const sha256 = (text) => `sha256-${createHash('sha256').update(text).digest('base64')}`;
const CSP = {
  algorithm: 'SHA-256',
  scriptDirective: {
    resources: [
      "'self'",
      // Cloudflare Web Analytics: lo inyecta Cloudflare en producción.
      'https://static.cloudflareinsights.com',
      // AdSense: cargador (BaseLayout) y lo que éste pide al ejecutarse (medido en navegador).
      'https://pagead2.googlesyndication.com',
      'https://ep2.adtrafficquality.google',
      'https://fundingchoicesmessages.google.com',
    ],
    hashes: INLINE_SCRIPTS.map(sha256),
  },
  styleDirective: {
    resources: [
      { resource: "'self'", kind: 'element' },
      { resource: 'https://fonts.googleapis.com', kind: 'element' },
      // Atributos style="" (Tailwind/plantillas y valores dinámicos). No afecta a <style> ni <link>.
      { resource: "'unsafe-inline'", kind: 'attribute' },
    ],
  },
  directives: [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    "img-src 'self' data: https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google",
    "font-src 'self' https://fonts.gstatic.com",
    "connect-src 'self' https://cloudflareinsights.com https://pagead2.googlesyndication.com https://ep1.adtrafficquality.google",
    "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google https://www.google.com",
    "media-src 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
  ],
};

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
    // Antes de las que leen el HTML: reescribe la <meta> de CSP (cambia sus bytes).
    cspCompleteHashesIntegration(),
    discoveryIntegration(),
    projectionIntegration(),
    agentApiIntegration(),
    pagefindIntegration(),
  ],
  markdown: {
    processor: satteri({ hastPlugins: [externalLinks] })
  },
  output: 'static',
  security: { csp: CSP },
  adapter: cloudflare({
    imageService: 'passthrough',
    remoteBindings: false
  }),
  vite: {
    plugins: [tailwindcss()]
  }
});
