# Segunda verificación del PR #216 · fase 2b, corrección de X-I1

| | |
| --- | --- |
| Fecha | 2026-12-10 |
| PR | [#216](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/216), rama `feature/visitas-fase-2b`, **borrador**, commit `cd0b542` (correcciones sobre `ad36bdd`) |
| Marco | Verificación anterior `auditorias/2026-12-10-verificacion-pr-216-fase-2b.md` (X-I1, X-N1, X-N2, X-N3). `git diff ad36bdd cd0b542` y la sección «Correcciones de la verificación (X-I1)» del cuerpo del PR |
| Rol | Verificador externo independiente. No implementó ni auditó antes. No corrige, no comentó en GitHub y no envió nada a `cuidatuperroviejo.com`. Todo se ejecutó contra servidores locales |
| Veredicto | **APTO con observaciones.** X-I1 está resuelto para todo lo que el propietario puede provocar navegando: ninguna petición directa a `/api/*` llega al servidor, sea del tipo que sea. Quedan dos observaciones menores (Y-N1 e Y-N2) que no bloquean |

## Qué se ejecutó

*Worktree* propio en `origin/feature/visitas-fase-2b` (`cd0b542`), borrado al terminar.

| Comando | Resultado |
| --- | --- |
| `npm ci` | Correcto |
| `npx astro build` | Correcto. 50 páginas; Report-Only con 23 hashes y 1399 caracteres |
| `npm run check` | 0 errores, 0 avisos, **80** *hints* (ninguno en `puente-tcf.ts`) |
| `npm test` | **367 de 367** |
| `CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts tests/visitas-script.test.ts` (paso «H9 y puente sobre dist/» del CI) | 27 de 27 |
| `npm run types:worker` + `git status --porcelain` | Correcto, sin diferencias |
| `node scripts/visitas/verificar-entorno-2b.mjs` (comprobación del PR) | `PASS` ×2, 0 llegadas, 19 cortadas |
| Prueba propia `corte.mjs` (36 casos, abajo) | 0 llegadas en todas las peticiones directas; ver Y-N1 |
| CI de `cd0b542` (`gh api …/check-runs`) | «Criterios de aceptación» y «Workers Builds: cuidatuperroviejo» en `success` |

**H9 intacto.** La línea del cargador de `BaseLayout.astro:435` es idéntica a la de `origin/main:src/layouts/BaseLayout.astro:429` (`diff` vacío). La precede la línea de pausa (`:434`). En los 50 HTML de `dist/` hay exactamente un `adsbygoogle.js` y la cadena pausa+cargador aparece una vez (`ok=50 bad=0`).

## 1. X-I1, a fondo

La corrección (`scripts/visitas/entorno-2b-comun.mjs`, `configurarEntorno`) usa **una sola** ruta de Playwright. Su primera comprobación corta todo `/api/*` del host y de `www.` (ruta sin distinguir mayúsculas) y `cloudflareinsights.com`, antes de la rama de documentos. Los documentos se piden con `maxRedirects: 0`. Un 3xx hacia `/api/*` se corta y cualquier otro se convierte en una página con `meta refresh`, que vuelve a pasar por la ruta.

**Prueba propia.** Usé la función real `configurarEntorno` del PR, sin cambios, con `host: 'localhost'` y Chrome 1.63 (`/usr/bin/google-chrome`). Le añadí una ruta previa inocua (`fallback`). El servidor local imita producción: el `dist/` de la rama sin las piezas de la 2b y con la cabecera Report-Only real de `_headers` (`report-uri /api/csp-report`). Mapeé `www.localhost`, `otro.localhost` y `*.cloudflareinsights.com` a 127.0.0.1. El servidor anota toda petición a `/api*` y toda petición con `Host` de Cloudflare Insights. Script: `scratchpad/ver/corte.mjs` (no se versiona).

| Tipo de petición | Llegadas al servidor |
| --- | --- |
| Navegación: `/api/visita`, `/API/VISITA`, `/api`, `/api?x=1`, `www.` y `WWW.LOCALHOST/Api/x` | 0 |
| Clic en `<a href="/api/geo">`, también con `target=_blank`, y `window.open('/api/visita')` | 0 |
| Formulario `POST` y `GET` a `/api/contact` (clic en el botón), `POST` a `www.`, `POST` con `target` a un `iframe` | 0 |
| El formulario real de `/contacto`: `submit()` y `requestSubmit()` sin validación | 0 |
| `sendBeacon` (host y `www.`), `fetch` `GET`, `POST`, `PUT`, `keepalive` y `no-cors` a `www.`, `XHR` `GET` y `POST` | 0 |
| Imagen, `script src`, `link` `prefetch`, `stylesheet` y `preload`, `iframe` y `EventSource` a `/api/*` | 0 |
| Informes CSP (`report-uri /api/csp-report`, tipo `other`) | 0 (cientos cortados) |
| Documento con 3xx del servidor (301, 302, 303, cadena 302→302, destino en `www.`) y formulario `POST` con 307 y 308 hacia `/api/contact` | 0 |
| `iframe` con 3xx hacia `/api/*` (mismo host y otro host) | 0 |
| Cloudflare Insights: `script`, `fetch`, `sendBeacon` (con mayúsculas en el host) y navegación | 0 |
| **Subrecurso del host con 3xx del servidor hacia `/api/*`**: imagen, `fetch` y `sendBeacon` (307) | **Llegan** (Y-N1) |
| **Documento de otro host con 3xx hacia `/api/*` del sitio** | **Llega** (Y-N1) |

El documento sigue llegando modificado: aviso insertado y línea de pausa presente.

**Mutaciones** sobre `entorno-2b-comun.mjs`, cada una comprobada con `verificar-entorno-2b.mjs` y descartada con `git checkout`. El *worktree* quedó limpio.

| Mutación | Resultado de la comprobación del PR |
| --- | --- |
| M1: el corte de `/api/*` no se aplica a los documentos (el fallo original) | **Falla**: `["GET /api/visita","GET /API/Visita"]` |
| M2: regex de `/api` sensible a mayúsculas | **Falla**: `["GET /API/Visita"]` |
| M5: sin el corte de Cloudflare Insights | **Falla**: «cloudflareinsights cortado» |
| M4: sin el corte del destino 3xx de los documentos | Pasa. Es un **mutante equivalente**: el `meta refresh` lleva a `/api/*`, que la primera comprobación corta |
| M3: sin `www.` en `esApiDelSitio` | **Pasa** (Y-N2). Con mi prueba, la misma mutación deja llegar 4 peticiones a `www.` (navegación, formulario y 3xx) |

**Estado de X-I1: resuelto.** La comprobación automática detecta que el corte se rompa en lo que causó X-I1.

## 2. X-N1, X-N2 y X-N3

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| X-N1 (cita de la SDD 1.2.3) | **Resuelto**, con una nota | `entorno-prueba-2b.md:5`, `puente-tcf.ts:4` y `:44`, `aviso-cookies.ts:4`, `AvisoCookies.astro:3` y los scripts y pruebas citan la 1.2.4. Ojo: la 1.2.4 solo está en `claude/jolly-davinci-rfb2fi`. `main` y la rama del PR tienen la 1.2.3, y la línea 5 del cuerpo del PR también cita la 1.2.3. Se arregla al fusionar la 1.2.4 |
| X-N2 (PowerShell 5.1) | **Resuelto** | `entorno-prueba-2b.md:43`: `npm.cmd`/`npx.cmd`, o `Set-ExecutionPolicy -Scope Process Bypass`, solo para esa ventana |
| X-N3 (*hint* en `puente-tcf.ts:108`) | **Resuelto** | `astro check`: 80 *hints*, ninguno en `puente-tcf.ts` |

## 3. Guía (`docs/visitas/entorno-prueba-2b.md`)

- **No enviar formularios:** está en `:10` («**no envíes ningún formulario** (contacto, valoraciones, asistente)») y se repite en el paso 7 de la vía B. **Cumple.**
- **Vía B, bloqueo en Network:** el paso 7 (`:75`) pide confirmar que `/api/visita` sale bloqueado (*blocked:devtools*) y que **cualquier** petición a `cuidatuperroviejo.com/api/*` sale bloqueada, filtrando por `api/`. También pide detener la prueba si alguna no aparece bloqueada. **Cumple.**
- La guía menciona la comprobación automática (`:45`).

## 4. Problemas nuevos

**Y-N1 · Los subrecursos que reciben un 3xx del servidor hacia `/api/*` no se cortan** (menor, teórico)
- **Dónde:** `entorno-2b-comun.mjs`, la rama `if (r.resourceType() !== 'document') return route.continue();`. Lo mismo pasa con `if (u.hostname !== host) return route.continue();` cuando un documento de **otro** host redirige a `cuidatuperroviejo.com/api/*`.
- **Evidencia:** Playwright no intercepta el salto redirigido de una petición pasada con `route.continue()`. En mi prueba llegaron al servidor una imagen y un `fetch` a `/r302-api`, un `sendBeacon` a `/r307-api` y un `goto` a `otro.localhost/ext-a-api`. Los documentos del propio host y los `iframe` sí se cortan.
- **Por qué no bloquea:** producción no tiene ninguna redirección hacia `/api/*`. Las 41 líneas de `dist/client/_redirects` apuntan a páginas, y el único `redirect()` de `src/` (`api/admin/contact-messages/[id].ts:43`) va a `/admin/…`. Para llegar desde otro host, el propietario tendría que seguir un enlace externo que redirija a `/api/*`, y la guía prohíbe pulsar anuncios. Además, el oyente `requestfinished` debería anotar `DETENER`, aunque eso no lo comprobé.
- **Qué podría cambiar:** matizar la frase «también tras una redirección» de la guía (`:39`) y del PR, que hoy vale solo para documentos. Como alternativa, pedir también los subrecursos del host con `route.fetch({ maxRedirects: 0 })` y cortar un destino `/api/*`.

**Y-N2 · La comprobación automática no detecta que falte el corte de `www.`** (menor)
- **Dónde:** `verificar-entorno-2b.mjs`, caso `fetch` a `http://www.localhost:<puerto>/api/visita` con `no-cors`.
- **Evidencia:** con la mutación M3 la comprobación sigue en `PASS`. Esa petición entre orígenes no llega al servidor ni sin el corte, y la prueba no comprueba qué host se cortó. Con mi prueba, en cambio, la navegación, el formulario y el 3xx a `www.` sí llegan con M3.
- **Qué podría cambiar:** añadir una navegación a `www.localhost/api/…` y comprobar que hay un `api-cortada` con ese host. Hoy el corte funciona: es solo la red de seguridad de la prueba.

**Fuera de alcance.** `/%61pi/visita` (con la «a» codificada) no se corta y llega al servidor. Ninguna página genera esa forma, así que solo llegaría tecleándola a propósito. No sé si el *router* de producción la trataría como `/api/visita`.

## 5. Lo que no se pudo verificar

- C1, C2, C3, C6, C7, C8, C9 y C1-B: necesitan la aprobación de AdSense y conexiones reales. No ejecuté el script del entorno contra producción.
- La vía B: no hay DevTools interactivas en este entorno. No sé si los patrones de *Network request blocking* cortan también las navegaciones y los envíos de formularios.
- Si `requestfinished` anota `DETENER` en los casos de Y-N1.
- Chrome en Windows y PowerShell en el equipo del propietario: solo revisé la sintaxis. Las pruebas se hicieron con Chrome en Linux.
- No repetí C4, C5 ni los 10 recorridos de `verificar-aviso-tcf.mjs`. Entre `ad36bdd` y `cd0b542`, `aviso-cookies.ts` solo cambia en un comentario. `puente-tcf.ts` cambia además `enviar` de `.then/.finally` a `async`/`try`/`finally` (X-N3). Es equivalente: el `clearTimeout` sigue en el `finally` y un estado distinto de 204 sigue lanzando el error. Las pruebas del plazo y del reintento (N1 y N2 en `tests/visitas-puente-tcf.test.ts`) pasan dentro de los 367.
