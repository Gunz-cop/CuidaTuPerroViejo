// Piezas comunes del entorno de prueba de la fase 2b (docs/visitas/SDD.md §9.6, «Entorno de prueba
// antes del merge»): qué se inserta en el HTML de producción, SOLO en el navegador de quien prueba.
// Lo usan `entorno-prueba-2b.mjs` (Playwright), `verificar-entorno-2b.mjs` (su prueba contra un servidor
// local) y `fragmentos-entorno-2b.mjs` (DevTools).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** El cargador de AdSense tal como lo sirve producción (idéntico al de `main` y al de este PR). */
export const CARGADOR = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>';
export const PAUSA = '<script>(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script>';
/** Versión de `ctpv_consent` de este PR (`CONSENTIMIENTO_VERSION`). */
export const VERSION = 2;

/** Piezas del build del PR (dist/client): aviso, botón del pie, scripts y hoja de estilos. */
export function piezasDelBuild(dist) {
  const html = readFileSync(join(dist, 'index.html'), 'utf8');
  const aviso = html.match(/<section[^>]*id="aviso-cookies"[\s\S]*?<\/section>/)?.[0];
  const boton = html.match(/<button type="button" data-preferencias-cookies[^>]*>[^<]*<\/button>/)?.[0];
  const css = html.match(/<link rel="stylesheet" href="(\/_astro\/BaseLayout\.[^"]+\.css)"/)?.[1];
  const scripts = [...html.matchAll(/<script type="module" src="\/_astro\/([^"]+)"><\/script>/g)].map((m) => m[1]);
  const leer = (n) => readFileSync(join(dist, '_astro', n), 'utf8');
  const avisoJs = scripts.find((n) => leer(n).includes('ctpv:mostrar-aviso') && !leer(n).includes('__tcfapi'));
  const puenteJs = scripts.find((n) => leer(n).includes('__tcfapi'));
  if (!aviso || !boton || !css || !avisoJs || !puenteJs) throw new Error(`dist/ no es de este PR (modo 'tcf'): ${JSON.stringify({ aviso: !!aviso, boton: !!boton, css, avisoJs, puenteJs })}`);
  if (!aviso.includes('data-modo="tcf"')) throw new Error('el aviso de dist/ no es el del modo tcf');
  const astro = new Set(readdirSync(join(dist, '_astro')));
  return { aviso, boton, css, avisoJs, puenteJs, astro };
}

/**
 * Inserta las piezas en el HTML de producción:
 * - en `<head>`, inmediatamente antes del cargador (que no se toca): la etiqueta C1-B si se pide, la
 *   línea de pausa y, delante, la hoja de estilos del PR (el aviso usa clases que producción no tiene);
 * - en el pie, el botón «Preferencias de cookies», junto al enlace «Cookies»;
 * - al final de `<body>`, el aviso y los scripts del PR (aviso antes que puente, como en `BaseLayout`).
 * El aviso y el botón van en `<body>`, no delante del cargador: un `<section>` dentro de `<head>`
 * cerraría la cabecera antes de tiempo. Lo que importa para C1 (la pausa justo antes del cargador) se
 * conserva igual que en el PR.
 * `scripts` es el HTML de los scripts: `<script type="module" src>` (Playwright) o en línea (DevTools).
 */
export function insertar(html, { piezas, estilos, scripts, etiquetaC1B = '' }) {
  if (html.split(CARGADOR).length !== 2) throw new Error('el HTML no tiene exactamente una etiqueta del cargador idéntica a la esperada: se detiene la prueba');
  if (html.includes('pauseAdRequests')) throw new Error('el HTML ya trae una línea de pausa: ¿la 2b ya está en producción?');
  let salida = html.replace(CARGADOR, `${estilos}${etiquetaC1B}${PAUSA}${CARGADOR}`);
  const cookies = salida.match(/<a href="\/politica-de-cookies"[^>]*>Cookies<\/a>/)?.[0];
  salida = cookies ? salida.replace(cookies, `${cookies}${piezas.boton}`) : salida.replace('</footer>', `${piezas.boton}</footer>`);
  return salida.replace('</body>', `${piezas.aviso}${scripts}</body>`);
}

/** ¿Es una petición a `/api/*` del sitio (también con `www.`)? Se corta siempre, sea del tipo que sea. */
export const esApiDelSitio = (u, host) => (u.hostname === host || u.hostname === `www.${host}`) && /^\/api(\/|$)/i.test(u.pathname);
export const esCloudflareInsights = (u) => /(^|\.)cloudflareinsights\.com$/i.test(u.hostname);

/**
 * Configura el contexto de Playwright de la vía A con UNA sola ruta. Su primera comprobación corta
 * toda petición a `/api/*` del sitio (navegación, formulario, `sendBeacon`, `fetch`…) y a
 * Cloudflare Insights, antes que cualquier otra cosa. Así ninguna rama posterior (`route.fetch()`
 * de los documentos) puede llegar a producción (verificación del PR #216, X-I1).
 */
export async function configurarEntorno(context, { host, dist, piezas, etiquetaC1B = '', anotar }) {
  await context.route(() => true, async (route) => {
    const r = route.request();
    const u = new URL(r.url());
    if (esApiDelSitio(u, host)) {
      if (/^\/api\/consentimiento$/i.test(u.pathname) && r.method() === 'POST') {
        let cuerpo = null;
        try { cuerpo = JSON.parse(r.postData() ?? 'null'); } catch {}
        anotar('consentimiento-cortado', { cuerpo });
        if (cuerpo && typeof cuerpo.medicion === 'boolean' && typeof cuerpo.publicidad === 'boolean') {
          const valor = `v${VERSION}.m${cuerpo.medicion ? 1 : 0}.p${cuerpo.publicidad ? 1 : 0}`;
          await context.addCookies([{ name: 'ctpv_consent', value: valor, domain: host, path: '/', secure: true, sameSite: 'Lax', expires: Math.floor(Date.now() / 1000) + 34128000 }]);
          anotar('cookie-creada-a-mano', { valor });
        }
      } else anotar('api-cortada', { ruta: u.pathname, metodo: r.method(), recurso: r.resourceType() });
      return route.abort('blockedbyclient');
    }
    if (esCloudflareInsights(u)) {
      anotar('cloudflareinsights-cortado');
      return route.abort('blockedbyclient');
    }
    if (u.hostname !== host) return route.continue();

    // /_astro/ del PR desde dist/.
    const nombre = u.pathname.startsWith('/_astro/') ? u.pathname.slice('/_astro/'.length) : null;
    if (nombre && piezas.astro.has(nombre)) {
      const tipo = nombre.endsWith('.css') ? 'text/css' : 'text/javascript';
      return route.fulfill({ status: 200, contentType: tipo, body: readFileSync(join(dist, '_astro', nombre)) });
    }
    if (r.resourceType() !== 'document') return route.continue();

    // Documentos HTML con las piezas insertadas.
    let respuesta;
    try {
      // Sin seguir redirecciones: si el documento redirige, el navegador pide el destino y vuelve a
      // pasar por esta ruta (y por el corte de /api/*).
      respuesta = await route.fetch({ maxRedirects: 0 });
    } catch (error) {
      anotar('documento-error', { pagina: u.pathname, error: String(error.message).slice(0, 200) });
      return route.abort();
    }
    const tipo = respuesta.headers()['content-type'] ?? '';
    if (respuesta.status() >= 300 && respuesta.status() < 400) {
      // Playwright no intercepta la petición a la que lleva un 3xx servido con route.fulfill(): el
      // navegador la haría directamente. Por eso no se sirve la redirección: si el destino es /api/*,
      // se corta; si no, una página mínima navega al destino, y esa navegación nueva vuelve a pasar
      // por esta ruta.
      const destino = new URL(respuesta.headers().location ?? '/', u);
      if (esApiDelSitio(destino, host)) {
        anotar('api-cortada', { ruta: destino.pathname, metodo: 'GET', recurso: 'redireccion' });
        return route.abort('blockedbyclient');
      }
      anotar('redireccion', { desde: u.pathname, hacia: destino.host === u.host ? destino.pathname : destino.host });
      const segura = destino.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: `<!doctype html><meta http-equiv="refresh" content="0;url=${segura}"><a href="${segura}">${segura}</a>` });
    }
    if (!tipo.includes('text/html')) {
      anotar('documento-sin-html', { pagina: u.pathname, estado: respuesta.status() });
      return route.fulfill({ response: respuesta });
    }
    const original = await respuesta.text();
    let html;
    try {
      html = insertar(original, {
        piezas,
        estilos: `<link rel="stylesheet" href="${piezas.css}">`,
        scripts: `<script type="module" src="/_astro/${piezas.avisoJs}"></script><script type="module" src="/_astro/${piezas.puenteJs}"></script>`,
        etiquetaC1B,
      });
    } catch (error) {
      anotar('DETENER', { motivo: String(error.message), pagina: u.pathname });
      console.error('\nDETENER LA PRUEBA:', error.message);
      return route.fulfill({ response: respuesta, body: original });
    }
    anotar('documento-modificado', { pagina: u.pathname });
    return route.fulfill({ response: respuesta, body: html });
  });
}
