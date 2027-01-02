# Seguridad aplicada

Registro vivo de los controles de seguridad que **ya están aplicados** en `cuidatuperroviejo.com`, para no repetir la auditoría cada vez que alguien pregunte «¿qué tenemos?». Se consulta aquí primero; solo se va a Cloudflare o al código para confirmar un dato dudoso.

- **Referencia:** OWASP ASVS 5.0. Los capítulos se citan de forma orientativa; todavía no hay una matriz formal requisito por requisito.
- **Alcance:** este repo (sitio Astro y Worker `cuidatuperroviejo`) y la zona `cuidatuperroviejo.com` de Cloudflare.
- **Regla de mantenimiento:** quien cambie un control (en el repo o en la zona) actualiza la tabla y la fecha en la misma tarea. Lo no comprobado va en «Sin verificar», nunca en las tablas de arriba.
- **Última revisión completa:** 2026-11-28. Origen: lectura del código y de la API de Cloudflare ese día.

## 1. Zona de Cloudflare (`cuidatuperroviejo.com`)

Se cambia en el panel o por la API, no en el repo. Valores leídos de la API el 2026-11-28.

| Control | Estado | ASVS (orientativo) |
| --- | --- | --- |
| Modo SSL/TLS | Full (strict) | Comunicaciones |
| Always Use HTTPS | Activado el 2026-11-28 (estaba apagado; la redirección ya la hacía el Worker con 308) | Comunicaciones |
| TLS mínimo | 1.2. Estaba en 1.0; cambiado el 2026-11-28. TLS 1.3 activo | Comunicaciones |
| Automatic HTTPS Rewrites | Activado | Comunicaciones |
| Encrypted Client Hello | Activado | Comunicaciones |
| HSTS | Lo envía el repo (`max-age=31536000; includeSubDomains`), no el ajuste de la zona | Comunicaciones |
| DNSSEC | Activo (ya lo estaba) | Configuración |
| Reglas gestionadas del WAF (conjunto gratuito) | Activas | Configuración |
| Protección DDoS de capa 7 | Activa | Disponibilidad |
| Normalización de peticiones | Activa | Validación |
| Browser Integrity Check | Activado | Configuración |
| Nivel de seguridad | Medio | Configuración |
| Dominio del Worker | `cuidatuperroviejo.com` apunta al Worker `cuidatuperroviejo` (dominio personalizado). `www` es un CNAME con proxy al raíz y redirige con 301 | Configuración |
| Correo: SPF, DKIM y DMARC | Email Routing con SPF y DKIM; DMARC `p=reject` | Configuración |
| Reglas personalizadas y de límite de peticiones en la zona | Ninguna | Disponibilidad |

## 2. Worker y despliegue (en el repo)

| Control | Dónde | Estado |
| --- | --- | --- |
| `run_worker_first` solo para `/api/*` y `/admin*`; el resto sale de `dist/` | `wrangler.jsonc` | Aplicado |
| Límites de peticiones por binding: `ASK_LIMIT` (10 por minuto), `ADMIN_LIMIT` (20 por minuto) y `CLICK_LIMIT` (20 por minuto) | `wrangler.jsonc` | Aplicado |
| `VISITA_LIMIT` (60 por minuto, namespace 1007) para `POST /api/visita`, con clave derivada de la IP con sal; superado el cupo responde 204 sin escribir | `wrangler.jsonc` | Implementado el 2026-12-08 (fase 1 del contador propio); **auditado y desplegado el 2026-12-09** (PR #204) |
| `CONTACT_LIMIT` (5 por minuto) y `FEEDBACK_LIMIT` (20 por minuto, compartido entre GET y POST), por IP y por ubicación de Cloudflare | `wrangler.jsonc` | Implementado el 2026-11-28, auditado y aprobado (2026-11-29). El propietario debe revisar el despliegue de los bindings |
| Registro de peticiones del Worker | `wrangler.jsonc` (`observability`) | Activado |
| `global_fetch_strictly_public`: el Worker no puede hacer `fetch` a direcciones privadas | `wrangler.jsonc` | Aplicado |
| Secretos fuera del repo: `CONTACT_IP_HASH_SALT`, `TURNSTILE_SECRET_KEY`. `CONTACT_ADMIN_USER` y `CONTACT_ADMIN_PASSWORD` siguen en Cloudflare pero **el código ya no los lee** (2026-11-30; el dueño puede borrarlos tras verificar el panel) | Worker de Cloudflare | Aplicado (nombres confirmados en el código; valores no revisables) |
| Secreto `VISITAS_OWNER_SECRET` (HMAC-SHA256 de la marca `ctpv_dueno`), creado el 2026-12-08 con `wrangler secret put`; sin él, el contador sigue y la exclusión por navegador se desactiva con aviso en `/admin/visitas/ajustes`. Base D1 `cuidatuperroviejo-visitas` (`VISITAS_DB`), separada de `CONTACT_DB` | Worker de Cloudflare | Secreto y base creados el 2026-12-08; el código que los usa está **auditado y desplegado desde el 2026-12-09** (PR #204) |
| `main` despliega a producción mediante Cloudflare Workers Builds | `AGENTS.md` | Aplicado |
| CI en GitHub Actions (`ci.yml`) y línea base de IndexNow (`sdi-baseline.yml`) | `.github/workflows/` | Aplicado |
| URL `workers.dev` y vistas previas: `"workers_dev": false` y `"preview_urls": false` | `wrangler.jsonc` | Implementado el 2026-11-30, **auditada y aprobada; desplegada y verificada en producción el 2026-11-30** (ver §4b). El alias `cuidatuperroviejo.g1721m.workers.dev` pasó de 401 a **404** en todas las rutas del panel y en `/` |

## 3. Cabeceras de seguridad (en el repo)

Se aplican en `src/middleware.ts` (`SECURITY_HEADERS`) a las respuestas del Worker. El archivo `public/_headers` no se aplica a esas respuestas, por eso se repiten allí; si se tocan, hay que tocar los dos sitios.

| Cabecera | Valor |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (sin `preload`) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Geolocalización, micrófono y cámara desactivados |
| `X-Frame-Options` | `SAMEORIGIN` en `SECURITY_HEADERS` y `public/_headers`. Implementado el 2026-11-28, auditado y aprobado (2026-11-29) |
| `Content-Security-Policy` | `frame-ancestors 'self'; base-uri 'self'; object-src 'none'` (bloquea; **sin** `script-src`, `default-src` ni estilos). **Pendiente de auditoría, sin desplegar** (§3b) |
| `Content-Security-Policy-Report-Only` | Política estricta de scripts (hashes + `'strict-dynamic'`); **solo informa, no bloquea**. La genera el build en `dist/client/_headers`. **Pendiente de auditoría, sin desplegar** (§3b) |
| Respuestas privadas del panel | `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow` y `Referrer-Policy: no-referrer` (`privateHeaders`) |

Antes de este cambio en el repo, se comprobó con `curl -I` el 2026-11-28 en la página principal: aparecen HSTS, `nosniff`, `Referrer-Policy` y `Permissions-Policy`; no aparecen CSP ni `X-Frame-Options`.

Desde el 2026-11-28, `tests/security-headers.test.ts` comprueba las cabeceras en la respuesta del middleware y en la regla global de `public/_headers`. auditado y aprobado (2026-11-29).

### Reproductor de YouTube en la calculadora de edad (PR #255, auditado y publicado el 2027-01-02)

`/herramientas/calculadora-edad-perro` puede cargar un `<iframe>` de `www.youtube-nocookie.com`, el modo de privacidad mejorada. Lo crea `src/components/VideoYoutube.astro` **solo cuando la persona pulsa la portada**, que es una imagen del sitio. Elección del propietario del 2027-01-02.

- **Cabeceras:** sin cambios. La CSP que bloquea no tiene `frame-src` ni `default-src`, y `X-Frame-Options` solo limita quién incrusta este sitio. Si algún día se añade `frame-src` o `default-src`, hay que permitir `https://www.youtube-nocookie.com`.
- **`Referrer-Policy`:** el iframe usa `strict-origin-when-cross-origin`, igual que el sitio. Con `no-referrer`, YouTube puede rechazar el reproductor.
- **Permisos del iframe:** reproducción automática, contenido cifrado, pantalla completa e imagen en imagen. Ninguno de geolocalización, micrófono ni cámara.
- **Control:** `tests/video-schema.test.ts` falla si algún HTML construido trae ya un iframe de YouTube.
- **Textos:** las políticas de cookies y de privacidad lo describen. El aviso de cookies no cambia, porque solo pregunta por la medición propia.

## 3b. CSP en modo Report-Only (rama `seguridad/ctpv-csp-reportonly`; pendiente de auditoría, sin desplegar)

### Por qué Report-Only y no bloqueo

**Modo `'propio'` (PR B de la fase 2 del contador):** el cargador de AdSense está **retirado** y el sitio no sirve anuncios; solo quedan la metaetiqueta de la cuenta y `ads.txt`. Lo que este apartado dice de AdSense explica por qué la política es Report-Only y vale de nuevo si el cargador se repone tras otra solicitud (SDD 1.1.5 §9.7), que trae su propia condición H9. Cuando se escribió, el sitio cargaba AdSense en `BaseLayout.astro`. La página oficial de Google ([support.google.com/adsense/answer/16283098](https://support.google.com/adsense/answer/16283098)) dice que AdSense **solo** admite una CSP estricta, que **no** admite listas de dominios porque los dominios del código de AdSense cambian con el tiempo, que no seguirla «puede interrumpir la publicación de anuncios», y recomienda probar con `Content-Security-Policy-Report-Only`. **Matiz (auditoría):** el ejemplo literal de Google usa un **nonce** por petición (con `'unsafe-inline'`, `'unsafe-eval'` y `base-uri 'none'`), que el HTML estático de este sitio no puede dar. La política de este repo usa **hashes** en lugar de nonce, sin `'unsafe-eval'` y con `base-uri 'self'`: es una variante pensada para medir, **no** la política literal de Google. La rama anterior `seguridad/ctpv-csp` (commit `d30cb4b`, lista de dominios de Google en bloqueo) queda **descartada para aplicarse**. Decisión del dueño: publicar la política en Report-Only, medir con tráfico real y decidir después. Nota del 2026-12-01: el sitio **no sirve anuncios por ahora**, así que la urgencia de la política estricta es baja; la parte que bloquea no depende de AdSense.

### Qué se envía

| Cabecera | Valor | Dónde |
| --- | --- | --- |
| `Content-Security-Policy` (bloquea) | `frame-ancestors 'self'; base-uri 'self'; object-src 'none'` | `src/middleware.ts` y `public/_headers` (se repiten) |
| `Content-Security-Policy-Report-Only` (solo informa) | `script-src 'sha256-…' … 'strict-dynamic' https:; object-src 'none'; base-uri 'self'; form-action 'self'; report-uri /api/csp-report` | Se **añade en el build** a `dist/client/_headers` (`scripts/csp-report-only.mjs`); no está en `public/_headers` porque los hashes salen del HTML construido |

Por qué la parte que bloquea no afecta a AdSense: `frame-ancestors 'self'` hace lo mismo que el `X-Frame-Options: SAMEORIGIN` que ya se envía y solo limita quién incrusta **este** sitio (los anuncios no lo incrustan); `base-uri 'self'` y `object-src 'none'` son los que la propia política recomendada por Google incluye. No hay `default-src`, `script-src`, `style-src`, `img-src`, `connect-src` ni `frame-src`. `form-action` se deja **solo** en Report-Only por duda (marcos de anuncios que heredan la política, como `about:blank`). No se hizo ninguna comprobación contra los servidores de Google (el entorno no los alcanza): la justificación es de diseño, no de medición. Se descartó una CSP de estilos (AdSense inyecta estilos; no aporta nada contra scripts).

### Cambios en el sitio para que la política sea limpia

- **H9 en el modo `'propio'` (vigente desde el PR B de la fase 2 del contador, fusionado y desplegado el 2026-12-13 tras el rechazo de AdSense, `5664bbe`):** la línea del cargador **se borra** de `BaseLayout.astro` (no se condiciona) y en `<head>` queda `<meta name="google-adsense-account" content="ca-pub-5094917394495886">`; `public/ads.txt` no cambia. La prueba de H9 pasa a comprobar sobre `dist/` que ningún HTML contiene `adsbygoogle.js`, que todos llevan la metaetiqueta una vez y que `ads.txt` es idéntico al de `main` (`tests/csp-report-only.test.ts`). La prueba corre en el CI después de la compilación (`.github/workflows/ci.yml`, paso «H9 sobre dist/»), y falla si no hay `dist/` (SDD 1.1.5 §9.4).
- **Antes del modo `'propio'` (condición H9 anterior, con `AVISO_MODO = null`): el cargador de AdSense no se tocaba.** La etiqueta `<script is:inline async src=…adsbygoogle.js?client=ca-pub-5094917394495886 crossorigin="anonymous">` de `BaseLayout.astro` seguía **idéntica byte a byte** a la de `main` (condición de la segunda auditoría, H9: en Report-Only no hacía falta cambiarla, y un `<script>` creado por JavaScript podía no ser reconocido por el verificador de código de AdSense ni por el escáner de precarga). Una prueba comparaba la línea con `origin/main`; el PR B la sustituye por la de arriba. Consecuencia que se esperaba entonces: con `'strict-dynamic'` esa etiqueta, y todo lo que AdSense cargue desde ella, **se informará como violación** (ver abajo). Es ruido esperado, no un fallo.
- Sin atributos `on*=`: el `onload` de las hojas de fuentes pasó a un script en línea (`ASYNC_STYLES_SCRIPT`, con `data-async-css`) y los `onsubmit="return false"` de `DogAgeTool` y `ProcesionariaRecursos` a `addEventListener('submit', …)`.
- Se probó subir `vite.build.assetsInlineLimit` para dejar más scripts en línea, pero **se descartó** (auditoría H1): metía todo el CSS dentro de cada HTML (portada de 127 KB a 310 KB, sin caché de CSS). Astro sigue con su valor por defecto (4 KB) y los scripts de página con importaciones quedan como archivos `/_astro/*.js`, con dos excepciones en `astro.config.mjs`: los JS que contienen `/api/visita` (contador, fase 1) o `/api/consentimiento` (aviso de cookies, fase 2) salen **siempre** como archivo, aunque pesen menos de 4 KB y no importen nada, para no añadir scripts en línea ni hashes a la Report-Only. Solo excluyen esos archivos del *inlining*; no suben el límite que H1 descartó.

### Cómo leer los informes

1. Cloudflare → Workers y Pages → `cuidatuperroviejo` → **Observability** (Registros). `observability.enabled` está en `true` en `wrangler.jsonc`.
2. Filtrar por el texto `csp_violation`. Cada línea es un JSON: `event`, `directive`, `blockedURI`, `documentURI`, `sourceFile`, `line`, `disposition` (siempre sin query ni fragmento; no se guarda IP, cookies, muestra de código ni cabeceras).
3. Agrupar por `directive` + `blockedURI`. `blockedURI: "inline"` es un script en línea sin hash; un host de Google es el cargador o algo que AdSense pidió.

No se escribe en D1: los registros viven lo que dure la retención de los registros del Worker.

### Qué se espera ver (y por qué)

- **Scripts propios `/_astro/*.js` y `/pagefind/*.js`** (SiteSearch, AssistantChat, el buscador y los de cada herramienta, con sus módulos importados): con `'strict-dynamic'` un `<script src>` escrito en el HTML se informa aunque sea del propio sitio, porque `'self'` y los hosts se ignoran. Es **determinista** y no aporta información (la auditoría lo confirma: con HTML estático la política estricta en bloqueo probablemente no sea viable sin rediseñar cómo se cargan esos scripts); el endpoint **no los registra** (`isKnownFirstPartyNoise`; solo rutas `/_astro/` y `/pagefind/` con extensión `.js`), aunque el navegador los envíe. **Hallazgo:** una política realmente estricta en modo bloqueo exigiría que esos scripts también fueran en línea (con hash) o llevaran nonce por petición (que el HTML estático no puede dar). Es trabajo de una fase posterior, no de esta.
- **Turnstile** (`challenges.cloudflare.com`, solo `/contacto`) y el **script de analítica de Cloudflare** (`static.cloudflareinsights.com`, lo inyecta el borde si está activado): se informarán mientras no se carguen desde un script con hash.
- **AdSense:** en el modo `'propio'` no hay cargador, así que no se espera ninguna violación de Google. Si el cargador se repone (§9.7), la etiqueta estática y lo que Google cargue después se informarán en cada página con anuncios; el endpoint **no** lo filtra para no ocultar qué cargaría el bloqueo. Con la etiqueta estática no se puede medir si el cargador sería confiable bajo la política estricta: eso exige decidir **aparte** cómo cargar AdSense con una CSP estricta (p. ej. un cargador en línea con hash, como se probó y se descartó en esta rama) y probarlo con ingresos reales.

### Criterio para pasar a bloqueo (propuesta, a decidir con el dueño)

Todas a la vez: (1) al menos **14 días** seguidos de tráfico real con **cero violaciones nuevas de origen legítimo** en los registros (`blockedURI: inline` o cualquier host de Google, Cloudflare o propio fuera del ruido conocido); (2) los scripts propios de `/_astro/` y Turnstile resueltos (en línea con hash, o carga desde un script confiable); (3) decidida y probada **aparte** la forma de cargar AdSense con CSP estricta (comparando ingresos e impresiones antes y después); (4) auditoría independiente y autorización explícita del dueño. Si Google cambia su código y aparecen violaciones nuevas, el modo bloqueo no debe activarse hasta revisarlas.

### Riesgos

- **Cargador de AdSense:** retirado en el modo `'propio'`, así que la Report-Only no puede afectar a anuncios. Mientras estuvo (y si se repone, §9.7), el riesgo para los ingresos se limitaba a que la cabecera Report-Only existe; al no bloquear, no debía afectar a los anuncios. Ante cualquier anomalía en anuncios, quitar la cabecera en `scripts/csp-report-only.mjs`.
- **Abuso del endpoint `/api/csp-report`:** es público y sin autenticación (los navegadores no pueden autenticarse). Mitigaciones: solo POST; tipos `application/csp-report`, `application/reports+json` o `application/json` (415); cuerpo máximo de 8 KB (413) incluso con `Content-Length` falso; se examinan hasta 50 informes por petición, se descarta el ruido conocido y se registran como máximo 5; límite `CSP_REPORT_LIMIT` (**60** por minuto por huella de IP; 429; se subió desde 30 porque cada carga de página emite varios POST de ruido); campos acotados y sin query; respuesta 204 sin cuerpo y `Cache-Control: no-store`. **Matiz de métodos y tipos:** la comprobación de origen que Astro aplica antes de llegar a la ruta responde **403** (no 405/415) a un `PUT` o a un `POST` con `text/plain` o formulario sin cabecera de contenido adecuada; los 405/415 propios de la ruta solo se ven cuando esa comprobación no interviene. **Riesgo residual:** alguien con muchas IPs puede llenar los registros con informes falsos (el contenido no es fiable: no usarlo para decisiones de seguridad, solo para medir); un informe falsificado con la ruta `/_astro/` o `/pagefind/` del propio `documentURI` se descarta sin registrar (solo se oculta a sí mismo; los informes de hosts ajenos sí se registran); y cada petición cuenta como invocación del Worker (`/api/*` se ejecuta primero en el Worker). **Cada visita a una página puede enviar varios informes** (ruido conocido de arriba, que el endpoint descarta pero igualmente invoca el Worker). El plan del Worker es de pago y el tráfico actual es casi solo del dueño, así que no se espera problema; aun así, vigilar el consumo la primera semana y, si es alto, quitar la cabecera Report-Only en `scripts/csp-report-only.mjs`.
- La cabecera Report-Only cabe en **una línea de `_headers`** (límite de 2000 caracteres de Cloudflare); crece con cada script en línea distinto. Si se supera, el build **omite** la cabecera con un aviso en lugar de romper el despliegue; `tests/csp-report-only.test.ts` lo comprueba sobre `dist/client`.
- Las cabeceras del Report-Only no se aplican a las respuestas del Worker (panel de administración), solo a las páginas estáticas.

### Pruebas y verificación (2026-11-30, implementador)

`tests/csp-report-only.test.ts`: política (Report-Only, sin comodines ni `unsafe-*` en `script-src`, hashes sin duplicar), la cabecera que bloquea sin scripts, `_headers` y middleware, H9 (desde el PR B de la fase 2 del contador: sin cargador, con la metaetiqueta una vez en `<head>`, `ads.txt` igual que en `main`, y lo mismo sobre `dist/`; antes, etiqueta de AdSense idéntica a la de `main`), build (cada script en línea tiene su hash y no queda ningún `on*=`) y el endpoint (método, tipo, tamaño, 204, registro acotado sin query ni PII, límite de ritmo, sin D1/KV/cookies). 
Verificación en navegador (Chromium con Playwright, build servido con `wrangler dev` y Worker real de workerd; Google simulado con un stub):

- **47 páginas × 2 anchos (1280 y 390 px), 94 cargas** con clics (menú móvil, buscador, botón principal): **0 peticiones propias bloqueadas, 0 errores de página**. Ninguna violación de scripts en línea del propio sitio (`blockedURI: inline`). Esta medición se hizo con un cargador de AdSense alternativo que luego se descartó; con la etiqueta original, la etiqueta de AdSense añade una violación esperada por página.
- **Confianza de `'strict-dynamic'` (medición con el cargador alternativo descartado):** el script en línea con hash que cargaba el stub de AdSense creaba a su vez otro script de `pagead2.googlesyndication.com` **sin violación**. Con la etiqueta estática original esa confianza no existe, por eso se informará.
- **Violaciones observadas** (todas modo `report`, nada se bloquea): los scripts propios `/_astro/*.js` y sus módulos, `/pagefind/pagefind.js` (48 páginas) y Turnstile en `/contacto`; es el ruido esperado de arriba.
- **Violación provocada** en `/contacto` (un `<script>` en línea sin hash y un `<script src="https://evil.example.com/x.js?secret=1">`, ambos insertados por el analizador): se ejecutan igual (Report-Only no bloquea) y el navegador envió informes reales por `report-uri` (`application/csp-report`) a `POST /api/csp-report` (204). Registro resultante, p. ej. `{"event":"csp_violation","directive":"script-src-elem","blockedURI":"https://evil.example.com/x.js","documentURI":"http://localhost:4322/contacto","sourceFile":"","line":0,"disposition":"report"}`, **sin** `?secret=1`; los `/_astro/` no se registraron.

**No verificado:** anuncios reales de AdSense (sin red a Google en el entorno de pruebas; además el sitio no sirve anuncios por ahora); la cabecera en el borde real de Cloudflare (se probó con `wrangler dev`, que interpreta `_headers`); Firefox y Safari; el efecto de Rocket Loader u otros minificadores del borde sobre los hashes; y la inyección del script de analítica de Cloudflare. **Entrega de informes:** se envía solo `report-uri` (se retiró `report-to` y `Reporting-Endpoints`, auditoría H4: con ambos Chrome usa `report-to`, que en las pruebas no entregó nada). La entrega por `report-uri` se probó con un navegador real contra el Worker de workerd; **en producción (HTTPS) hay que confirmar que llegan informes** en los primeros días.

## 4. Panel de administración (`/admin`, `/api/admin`)

Estado **desplegado** (hasta que se integre la rama `seguridad/ctpv-access`; ver §4b). Controles confirmados en `src/lib/admin/access.ts` y `src/lib/contact/security.ts`.

| Control | Estado |
| --- | --- |
| Autenticación HTTP Basic con usuario y contraseña guardados como secretos; sin credenciales configuradas, nadie entra | Aplicado en producción hoy; **retirada en la rama** (§4b) |
| Comparación de credenciales en tiempo constante (`timingSafeEqual`) | Aplicado (solo para Basic; `timingSafeEqual` sigue usándose en el secreto de recuperación) |
| Límite de peticiones (`ADMIN_LIMIT`) **antes** de leer D1; si falla el limitador, responde 503 | Aplicado |
| Respuestas privadas sin caché y con `noindex` | Aplicado |
| Existe `escapeHtml` para escapar texto del usuario; **no se comprobó** que todas las vistas del panel lo usen | Sin verificar |
| Sin segundo factor, sin bloqueo por intentos fallidos y sin sesión: cada petición lleva las credenciales | **Débil** hoy; lo resuelve §4b al desplegar |

Comprobado: `https://cuidatuperroviejo.com/admin` responde 401 sin credenciales.

## 4b. Panel con Cloudflare Access (2026-11-30, desplegado y verificado)

Implementado en la rama `seguridad/ctpv-access`; **auditada y aprobada; desplegada y verificada en producción el 2026-11-30** (ver «Auditoría y verificación» al final de esta sección). La aplicación de Access en Cloudflare la creó el revisor el 2026-11-30 a petición del dueño.

**Flujo (dos capas):**

1. **Borde:** una aplicación de Cloudflare Access (autoalojada, sesión de 24 h) cubre `cuidatuperroviejo.com/admin`, `/admin/*` y `/api/admin/*`. La política admite un solo correo del dueño, con código de un solo uso por correo. Access añade a cada petición que deja pasar la cabecera `Cf-Access-Jwt-Assertion`.
2. **Worker:** una única guarda, `guardAdmin` (`src/lib/admin/access.ts`), verifica ese JWT con `jose`. Sustituye a `requireAdmin` y a todas las llamadas directas a `hasValidBasicAuth`. La usan `index`, `asistente`, `contact-messages` y `monetizacion` (páginas), `api/admin/contact-messages/[id]` y `audience-recovery`.

**Por qué las dos capas:** el alias `cuidatuperroviejo.g1721m.workers.dev` no pasa por Access. Con la verificación en el Worker, aunque alguien llegue por otro host, sin JWT firmado por Access no entra. El alias además se desactiva (`workers_dev: false`, `preview_urls: false`).

| Control | Detalle |
| --- | --- |
| Orden | `ADMIN_LIMIT` (429; si el limitador falla, 503) → configuración (503) → origen en mutaciones (403) → JWT (403) |
| Verificación | `jwtVerify` con solo `RS256`, `issuer` = `ACCESS_TEAM_DOMAIN`, `audience` = `ACCESS_AUD`, claims exigidos `exp`, `nbf`, `sub` e `iss`, `sub` no vacío, tolerancia de reloj de 5 s |
| Claves | `createRemoteJWKSet` sobre `{ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`, con tiempo de espera de 3 s, enfriamiento de 30 s y caché de 10 min |
| Falla cerrado | `ACCESS_TEAM_DOMAIN` ausente, sin `https://` o con ruta/credenciales, o `ACCESS_AUD` vacío → 503 sin detalle |
| Rechazo | 403 `Forbidden` sin detalles, con `private, no-store`, `noindex, nofollow` y `no-referrer`. Se registra solo el código de error de `jose`, nunca el token |
| `Cf-Access-Authenticated-User-Email` | **No se usa**: una cabecera suelta no autentica |
| Mutaciones (POST, etc.) | Rechaza `Sec-Fetch-Site` distinto de `same-origin` y `Origin` ajeno. Sin esas cabeceras decide el JWT |
| Sin puertas traseras | No hay modo «sin autenticación» por variable de entorno ni por `import.meta.env.DEV`. Las pruebas inyectan las claves con `createLocalJWKSet` (parámetro opcional `keys`) |
| Basic retirado | Se eliminaron `hasValidBasicAuth`, `unauthorizedResponse`, `requireAdmin` y el uso de `CONTACT_ADMIN_USER` y `CONTACT_ADMIN_PASSWORD`. Los secretos **siguen en Cloudflare**; el dueño puede borrarlos tras comprobar que el panel funciona |
| Datos públicos en `vars` | `ACCESS_TEAM_DOMAIN` y `ACCESS_AUD` (no son secretos) |

Pruebas: `tests/admin-access.test.ts` (par RSA generado en la prueba: JWT válido; firma ajena; `aud` e `iss` distintos; caducado; `nbf` futuro; sin `sub`, `sub` vacío y sin `nbf`; `alg: none`; HS256 firmado con la clave pública; cabecera ausente; token mal formado; solo el correo de Access; configuración ausente o inválida; límite antes que todo; origen en mutaciones) y una comprobación de que ninguna página ni endpoint de `admin` conserva autenticación propia ni referencias a Basic.

**Orden de despliegue:** la aplicación de Access ya existe, así que basta integrar la rama. Tras desplegar, el dueño debe:

1. Abrir `https://cuidatuperroviejo.com/admin` en un navegador, iniciar sesión por correo y comprobar que el panel abre (también `/admin/monetizacion`, `/admin/asistente` y `/admin/contact-messages`, y cambiar el estado de un mensaje).
2. Comprobar que `cuidatuperroviejo.g1721m.workers.dev` deja de responder.
3. Solo entonces, opcionalmente, borrar los secretos `CONTACT_ADMIN_USER` y `CONTACT_ADMIN_PASSWORD`.

**Riesgo y reversión:** si la verificación del JWT fallara (por ejemplo un `ACCESS_AUD` equivocado o las claves de Access inaccesibles), el panel queda **inaccesible** (falla cerrado: 403 o 503), nunca abierto. Reversión: revertir el commit de integración (vuelve Basic Auth; los secretos siguen en Cloudflare) y, si hace falta, reactivar `workers_dev`. Mientras tanto, la aplicación de Access del borde se puede dejar o pausar sin afectar al código antiguo.

**Efecto en herramientas:** `scripts/admin/verify-preview.py` y los procedimientos de `docs/admin/` que describen Basic (por ejemplo la recuperación diaria) quedan **obsoletos** hasta que se actualicen: las llamadas desde un script necesitarían un JWT de Access (p. ej. un token de servicio, que la guarda actual **no** admite porque exige `sub` no vacío). No se tocaron en esta tarea.


**Auditoría y verificación (2026-11-30).** Revisó un auditor distinto de quien implementó. Se ejecutaron `npm test` (195 de 195), `npm run check` (0 errores), `npm run types:worker` (sin diferencias) y `astro build` (genera `workers_dev: false`, `preview_urls: false`, las variables de Access y los cinco límites intactos). Se escribieron 8 baterías de ataque propias contra `guardAdmin` con claves generadas en la prueba: algoritmo `none`, HS256 firmado con la clave pública como secreto (PEM y JWK), ES256, otra clave con el mismo `kid`, payload manipulado, emisor con barra o distinto, audiencia distinta o en array, `exp` y `nbf`, falta de `sub` o de `nbf`, cabecera ausente o con prefijo `Bearer`, solo el correo, Basic Auth antiguo, solo la cookie, configuración inválida (503 incluso con JWT válido), mutaciones de origen cruzado y límite evaluado primero: todas pasan. Con el Worker real construido, sin cabecera, con basura, con solo el correo o con Basic Auth da 403 en las rutas del panel, y un JWT con todos los claims correctos firmado con una clave ajena da 403 con `ERR_JWKS_NO_MATCHING_KEY`. Las seis rutas del panel pasan por la guarda (la API de días a través de `handleRecovery`) y no queda rastro del Basic Auth.

Comprobado en producción tras desplegar (sin credenciales): las seis rutas del panel redirigen al login de Access; el alias `workers.dev` responde 404 en `/`, `/admin`, `/admin/contact-messages` y `/api/admin/contact-messages/1`; el sitio público, `/api/feedback`, `/llms.txt` y el filtro de origen de `/api/contact` (403) siguen igual.

**Decisión del dueño (2026-11-30):** no usa la recuperación diaria ni los scripts contra el panel (`recover-days`, `scripts/admin/*`), y abre el panel como mucho una vez por semana. Por eso no se creó un *service token* de Access. **`docs/admin/` y `scripts/admin/verify-preview.py` siguen describiendo Basic Auth y están obsoletos**; si algún día se necesitaran, haría falta un service token con su política y adaptar la guarda (los tokens de servicio no traen `sub`).

## 5. Endpoints públicos

| Endpoint | Control |
| --- | --- |
| `/api/contact` (POST) | Campo trampa (honeypot) que guarda el envío como sospechoso; validación técnica; Turnstile verificado en el servidor; puntuación de spam; IP guardada como hash con sal (`CONTACT_IP_HASH_SALT`); conserva `jsonOk` en los rechazos de spam y Turnstile. Mismo origen (403) y `CONTACT_LIMIT` (429) implementados el 2026-11-28, auditado y aprobado (2026-11-29) |
| `/api/ask` (asistente con IA) | Límite de tamaño de la petición (413); JSON obligatorio; `ASK_LIMIT` por IP; tope diario (200 por defecto, ajustable con `ASSISTANT_DAILY_LIMIT`); métricas con hash diario del visitante. Mismo origen (403) implementado el 2026-11-28, auditado y aprobado (2026-11-29) |
| `/api/feedback` | Valida `slug` y `type` (400); un voto por visitante y página (hash de IP con sal); consultas con parámetros. Mismo origen en POST (403) y `FEEDBACK_LIMIT` en GET y POST (429) implementados el 2026-11-28, auditado y aprobado (2026-11-29) |
| `/api/assistant-event` (POST) | Mismo origen (403) implementado el 2026-11-28, auditado y aprobado (2026-11-29) |
| `/api/affiliate-click` | Mismo origen obligatorio (403); cuerpo máximo de 256 bytes (413); `CLICK_LIMIT` (429); valida el cuerpo (400) |
| `/api/visita` (POST, contador propio, fase 1) | Mismo origen (403); cuerpo máximo de 512 bytes (413); JSON validado (400); solo escribe con el host de producción; `VISITA_LIMIT` (204 sin fila, sin cuerpo de error); la IP no se guarda ni en claro ni como hash; responde 204 antes de escribir (`waitUntil`) y sin cookies. Implementado el 2026-12-08; **auditado y desplegado el 2026-12-09** (PR #204) |
| `/api/consentimiento` (POST, contador propio, fase 2) | **Se activa con el PR B** (`AVISO_MODO = 'propio'` y `AVISO_COOKIES_DESDE = '2026-12-14'`, tras el rechazo de AdSense del 2026-12-13; **activo en producción desde el 2026-12-13**, `5664bbe`). Con `AVISO_MODO = null` (`src/lib/visitas/config.ts`) responde 404 sin cookies ni escritura, y ningún HTML carga el aviso ni el endpoint. En el modo `'propio'`: mismo origen (403); cuerpo máximo de 256 bytes medidos en bytes (413); cuerpo exacto `{v:1, medicion, publicidad}` (400); `Cache-Control: no-store`. Cookies propias, sin `Domain`: `ctpv_consent` (`v1.m<0\|1>.p0`, sin marca de tiempo ni identificador; `Path=/; Secure; SameSite=Lax; Max-Age=34128000`, sin `HttpOnly` porque la leen los scripts) y, solo si se acepta la medición, `ctpv_vid` (128 bits aleatorios; `HttpOnly; Secure; SameSite=Lax`, misma duración; se reemite con el mismo valor si ya existía). Aceptar no escribe en D1. Retirar borra `ctpv_vid` (`Max-Age=0`) en cualquier host y, solo con el host de producción (mismo filtro que `/api/visita`), si su formato es válido y pasa `VISITA_LIMIT` con la clave `…:consentimiento` (hash de IP con sal, no se guarda), anonimiza sus eventos y borra su fila de `personas` en un `batch` con `waitUntil`; los registros de fallo y de límite no llevan el `vid`. Las cookies se emiten con cualquier host que llegue al Worker (solo afectan al navegador que llama); `workers_dev` está desactivado, pero no se ha comprobado de nuevo que ese alias deje de responder. Núcleo (con `AVISO_MODO = null`): **auditado, verificado y desplegado el 2026-12-09** ([PR #211](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/211), `de38ce3`). Activación propia (PR B): **pendiente de auditoría; sin desplegar** |
| `/api/admin/visitas/dispositivos`, `/api/admin/visitas/ips` (POST) | Detrás de `guardAdmin` antes de tocar D1; mismo origen; la marca `ctpv_dueno` es `HttpOnly; Secure; SameSite=Lax; Path=/`, firmada con HMAC y comparada en tiempo constante, revocable desde el panel (efecto en 5 minutos o menos). La página `/admin/visitas/ajustes` usa `Referrer-Policy: same-origin` en lugar de `no-referrer`: con `no-referrer`, Chrome envía `Origin: null` en los POST de formulario y Astro los rechaza. Implementado el 2026-12-08; **auditado y desplegado el 2026-12-09** (PR #204) |
| `/admin/visitas` (GET) y tarjetas de visitas en `/admin` (contador propio, fase 3) | `guardAdmin` antes de cualquier lectura de `VISITAS_DB` (403 sin JWT); `Cache-Control: private, no-store` y el resto de `privateHeaders`; **solo lectura** (`src/lib/visitas/panel.ts` solo emite `SELECT`, comprobado en `tests/visitas-panel.test.ts`); los parámetros `dias` y `mes` se validan con lista cerrada y expresión regular y solo llegan al SQL como parámetros enlazados; sin JavaScript ni scripts en línea nuevos. Sin endpoints, cookies, secretos ni bindings nuevos. Implementado el 2026-12-09; **auditado y desplegado el 2026-12-09** (PR #206) |
| `/agent-api/*`, `/agent-content/*`, `/.well-known/*` | Datos públicos de solo lectura, CORS abierto |

Los POST de mismo origen usan `Origin` y recurren a `Referer` si falta. Los dos bindings nuevos se comprueban antes de procesar el cuerpo o consultar D1. Si falta el binding se conserva el flujo del endpoint. Si deniega el cupo se responde 429 con `Retry-After: 60`.

## 6. Cambios de esta revisión (2026-11-28)

- TLS mínimo de 1.0 a 1.2.
- Always Use HTTPS activado.
- Comprobado antes y después: `http://` redirige con 308, `www` redirige con 301, el sitio responde 200, `/admin` responde 401 y `/api/contact` por GET responde 404.
- Sin cambios en SSL (ya era strict) ni en DNSSEC (ya estaba activo).

## 6b. Auditoría y verificación en producción (2026-11-29)

Revisó un auditor independiente de quien implementó (implementó Codex; audita otra sesión). Se ejecutaron `npm test` (185 de 185), `npm run check` (0 errores) y `astro build` en una copia aparte, y se leyó el diff completo. Integrado a `main` el 2026-11-29 y comprobado en producción:

| Qué | Resultado |
| --- | --- |
| `X-Frame-Options: SAMEORIGIN` y las otras cuatro cabeceras en `/`, `/admin` y una ruta de la API | Presentes |
| `POST` con `Origin` ajeno a `/api/contact`, `/api/ask`, `/api/feedback` y `/api/assistant-event` | 403 en los cuatro |
| `/`, `GET /api/feedback` legítimo | 200 |
| `/admin` sin credenciales | 401 (sin cambios) |

**No verificado en producción:** que `CONTACT_LIMIT` y `FEEDBACK_LIMIT` devuelvan 429 con los cupos elegidos (no se provocó para no afectar al sitio) y que el formulario de contacto real funcione de extremo a extremo con el nuevo filtro de origen. Conviene enviar un mensaje de prueba desde `/contacto` y votar en un artículo.

## 7. Pendientes

Ordenados por valor frente a esfuerzo. Al resolver uno, se mueve a la tabla que corresponda con su fecha.

1. ~~Sustituir el acceso Basic del panel por Cloudflare Access~~: implementado el 2026-11-30 en la rama `seguridad/ctpv-access`, **auditada y aprobada; desplegada y verificada en producción el 2026-11-30** (§4b).
2. ~~Definir una política `Content-Security-Policy` para el sitio~~: **en modo solo-informe** (Report-Only), pendiente de auditoría y de despliegue (§3b). Pasar a bloqueo es una decisión posterior, con el criterio de §3b.
3. **Revisar registros DNS heredados:** `ftp` y `mail` (CNAME al raíz), registros `_caldav` y `_carddav`, y un `ip4:91.223.82.72` en el SPF que autoriza una IP del hosting anterior. Si ya no se usan, quitarlos reduce superficie. No se tocó nada en esta ronda.
4. ~~Desactivar `workers_dev` y `preview_urls`~~: hecho en la misma rama (§4b): **auditada y aprobada; desplegada y verificada en producción el 2026-11-30**.
5. Añadir Dependabot y un paso de revisión de dependencias al CI (`audit:*` en `package.json` son auditorías de contenido, no de dependencias).
6. Reglas personalizadas en la zona (límite de peticiones sobre `/api/*` y `/admin`). Hoy no hay ninguna.

## XML y XXE (revisado 2026-11-28)

**Conclusión: no hay superficie de XXE en producción.** Ningún endpoint del Worker lee XML: `/api/contact`, `/api/ask`, `/api/feedback`, `/api/affiliate-click` y `/api/assistant-event` reciben JSON, formularios o texto.

| Dónde | Qué hace | Riesgo |
| --- | --- | --- |
| `scripts/agent-readiness/inventory.mjs` | Lee los sitemaps del propio build con `fast-xml-parser` 5.11 (dependencia de desarrollo) y **`processEntities: false`** | Ninguno: entidades desactivadas y entrada propia |
| `src/utils/reader-atomic.ts` | `parse5` (HTML) sobre contenido propio | Ninguno |
| Sitemaps | Los genera la integración de Astro | Ninguno |

**Cloudflare:** no hay un ajuste gratuito que configure parsers de XML. XXE se evita en el parser. En este repo no hace falta una regla de zona, porque ningún endpoint acepta XML.

## Regla: HSTS con `includeSubDomains` y subdominios nuevos

Este sitio envía `Strict-Transport-Security` con `includeSubDomains` en el repo (`src/middleware.ts` y `public/_headers`). Los navegadores que lo han visto **obligan a usar HTTPS en el dominio y en todos sus subdominios** durante la duración de `max-age`, y sin opción de «continuar de todos modos» si el certificado falla. No se puede retirar a los visitantes que ya lo guardaron: solo caduca (o se renueva con `max-age=0` cuando vuelven a visitar el sitio por HTTPS).

**Antes de crear cualquier subdominio** (por ejemplo `dev.`, `panel.`, `staging.`): comprobar que sirve HTTPS con un certificado válido. En Cloudflare, el certificado gratuito cubre el dominio y **un solo nivel** de subdominio (`panel.dominio.com` sí; `a.panel.dominio.com` no, saldría con error de certificado y quedaría inaccesible). Un servidor propio solo con HTTP, un panel de una máquina local o un host de un tercero sin HTTPS dejarían de abrirse en los navegadores que ya visitaron el sitio. No añadir `preload` sin una decisión expresa del dueño.

## Regla: los cambios de seguridad que tocan el build van por pull request

El CI (`.github/workflows/ci.yml`) solo corre en `pull_request`. La CSP Report-Only (commit `e082dbd`) se integró en la rama sin pasar por un PR y rompió en silencio el paso «Verificar descubrimiento agent-readiness» de **todos** los PR posteriores: el build añade un bloque a `dist/client/_headers` y `discovery.mjs check` exigía igualdad exacta con `public/_headers`. Cualquier cambio de seguridad que modifique el build (integraciones de Astro, cabeceras generadas, `_headers`, `wrangler.jsonc`) debe ir por PR para que el CI corra **antes** de llegar a `main`. Si cambia lo que el build escribe, la comprobación del CI se actualiza en el mismo PR.

Contrato actual del `_headers` construido: **reglas de `public/_headers` + exactamente el bloque `/*` con una única línea `Content-Security-Policy-Report-Only`** que produce `composeBuiltHeaders` (`scripts/csp-report-only.mjs`, con los hashes del HTML construido). `discovery.mjs check` reconstruye ese texto con la misma función y exige igualdad byte a byte; una línea extra, un bloque duplicado o movido, un hash que no corresponda al HTML o una `Content-Security-Policy` distinta fallan (`tests/agent-readiness/discovery.test.mjs`).

## Sin verificar

No se comprobó en esta revisión; no se debe dar por aplicado ni por ausente:

- La reproducción del Short dentro de la página en producción: las pruebas cubren la portada y que el reproductor no se cargue antes de pulsar, no lo que responde YouTube (PR #255).
- En producción, la cabecera `X-Frame-Options` en assets y respuestas del Worker, el rechazo por origen en los cuatro POST nuevos y el funcionamiento de `CONTACT_LIMIT` y `FEEDBACK_LIMIT` con los cupos configurados. Las pruebas locales de los endpoints usan bindings simulados.
- La **política** de Access del panel (qué correo admite) no se imprime ni se escribe en el repo; se copió de la de Vet24-cr. Su cobertura de rutas sí se verificó (ver §4b).
- Entrar al panel **con una persona**: se comprobó que el Worker descarga las claves reales de Access y rechaza un JWT forjado con todos los claims correctos (`ERR_JWKS_NO_MATCHING_KEY`), pero **no se hizo un inicio de sesión real** (código por correo). Lo comprobará el dueño abriendo `/admin` en un navegador.
- Que `jose` y `createRemoteJWKSet` funcionen con un JWT **válido** en el runtime de producción: en `wrangler dev` con las claves reales se comprobó el camino de rechazo, no el de aceptación.
- Que el alias `workers.dev` deje de responder tras desplegar `workers_dev: false`.
- Reglas del WAF a nivel de cuenta y ajustes de Bot Fight Mode.
- El uso de `escapeHtml` en cada vista del panel (los textos de contacto son entrada de usuarios no confiables).
- Las páginas del panel (`contact-messages`, `asistente`, `monetizacion`) y las rutas `/api/admin/*` línea por línea: autorización por operación y validación de entradas.
- El asistente de IA: defensa frente a inyección de instrucciones y manejo de la salida del modelo.
- La tarea programada diaria (`crons = ["0 8 * * *"]`) y el envío de correo (`send_email`).
- Si existe una URL `cuidatuperroviejo.<cuenta>.workers.dev` activa (el encargo del 2026-11-30 la da por activa; sin comprobar desde aquí, por la regla de no hacer peticiones a producción).
- Protección de la rama `main` y accesos al repositorio en GitHub.
- Contador propio (fase 1): el límite `VISITA_LIMIT` con el cupo real, el `waitUntil` y el cron `visitasCron` en producción. En local se verificaron con `wrangler dev` y workerd sobre el Worker compilado (`scripts/visitas/verificar-worker.mjs`), no en Cloudflare.
- Contador propio (fase 2 · activación propia): cómo responde AdSense a una cuenta con la metaetiqueta y `ads.txt` pero sin cargador (la investigación I1 lo marca «sin verificar»); y el aviso y sus cookies servidos desde el borde real de Cloudflare.
- Contador propio (fase 2 · núcleo): `/api/consentimiento` y sus cookies solo se probaron en local (pruebas sobre SQLite, workerd con D1 local y Chromium contra el build en modo `'propio'` con una copia de `config.ts` que no se sube). Nada se ha probado en Cloudflare, ni el cupo real de `VISITA_LIMIT` compartido con `/api/visita` por claves distintas.
- Formularios POST de `/admin/contact-messages`: la página responde con `Referrer-Policy: no-referrer`, así que Chrome enviaría `Origin: null` y Astro los rechazaría con 403 (comprobado en `/admin/visitas/ajustes` antes de su ajuste). No se probó en esa página ni en producción.
- Escaneo completo (ASVS por requisito, pruebas de intrusión o análisis de dependencias). Está por decidir si se hace.

## Historial

| Fecha | Cambio |
| --- | --- |
| 2026-11-28 | Primera versión. TLS mínimo 1.2 y HTTPS forzado en la zona. |
| 2026-11-28 | Añadida la revisión de XML y XXE. |
| 2026-11-29 | Auditada, aprobada, integrada a `main` y verificada en producción (cabeceras y 403 por origen). |
| 2026-11-28 | Validación de origen en cuatro POST públicos, límites de contacto y feedback, y protección anti-incrustación con pruebas locales. auditado y aprobado (2026-11-29) y de verificación en producción. |
| 2026-11-30 | Panel con Cloudflare Access: guarda única `guardAdmin` con verificación del JWT (`jose`), retirada de Basic Auth del código, `workers_dev` y `preview_urls` desactivados. **auditada y aprobada; desplegada y verificada en producción el 2026-11-30** (rama `seguridad/ctpv-access`). |
| 2026-11-30 | `seguridad/ctpv-access` auditada de forma independiente (sin bloqueantes) e integrada a `main`; aplicación de Access creada en Cloudflare; alias `workers.dev` cerrado. Verificado en producción sin credenciales. Falta el inicio de sesión real del dueño. |
| 2026-12-01 | CSP en modo Report-Only (hashes + `'strict-dynamic'`) y cabecera mínima que sí bloquea (`frame-ancestors`, `base-uri`, `object-src`) y endpoint `/api/csp-report` con `CSP_REPORT_LIMIT` (rama `seguridad/ctpv-csp-reportonly`). La etiqueta de AdSense **no se modifica**. Auditoría independiente: aprobada con reservas (`docs/auditoria-csp-reportonly.md`); reservas H1–H8 corregidas. **Pendiente de despliegue; sin desplegar.** Sustituye a `seguridad/ctpv-csp`. |
| 2026-12-01 | Segunda auditoría independiente (2026-12-01): aprobada con la condición del cargador de AdSense (revertido a la etiqueta original de `main`). |
| 2026-12-02 | Arreglo del CI: `discovery.mjs check` acepta exactamente el bloque Report-Only generado por el build (igualdad exacta contra fuente + bloque) y se documenta que los cambios de seguridad que tocan el build van por PR (rama `fix/ci-headers-report-only`). **Pendiente de auditoría; sin desplegar.** |
| 2026-12-08 | Contador propio de visitas, fase 1 (rama `feature/visitas-fase-1`): endpoint `/api/visita`, `VISITA_LIMIT`, base D1 `cuidatuperroviejo-visitas`, secreto `VISITAS_OWNER_SECRET`, marca `ctpv_dueno` y rutas `/admin/visitas/ajustes` y `/api/admin/visitas/*` tras `guardAdmin`. Secreto y base creados en Cloudflare con autorización del dueño; código **pendiente de auditoría; sin desplegar**. |
| 2026-12-09 | Contador propio de visitas, fase 3 (rama `feature/visitas-fase-3`): página `/admin/visitas` y tarjetas en `/admin`, de solo lectura, tras `guardAdmin`. Sin endpoints, cookies, secretos ni bindings nuevos. Auditado y desplegado el 2026-12-09 (PR #206). |
| 2026-12-09 | Fases 1 y 3 del contador propio auditadas y desplegadas: PR #204 (`3278607`) y PR #206 (`c29a5dc`). Comprobado en producción sin credenciales: `/` 200; `/admin`, `/admin/visitas` y `/admin/visitas/ajustes` 302 (Access); `POST /api/visita` sin `Origin` 403. |
| 2026-12-09 | Contador propio de visitas, fase 2 · núcleo (rama `feature/visitas-fase-2`): endpoint `/api/consentimiento` y cookies `ctpv_consent` y `ctpv_vid`, **sin activar** (`AVISO_MODO = null`: 404 y nada en el HTML). El cargador de AdSense y `<head>` no cambian (H9). Sin secretos, bindings ni migraciones nuevos. **Auditado, verificado y desplegado el 2026-12-09** ([PR #211](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/211), `de38ce3`). En producción: portada 200 con el cargador igual y sin aviso; `POST /api/consentimiento` 404 sin `Set-Cookie`; `/admin/visitas` 302. |
| 2026-12-09 | Contador propio de visitas, fase 2 · activación propia (rama `feature/visitas-fase-2-activacion`, PR en **borrador**): `AVISO_MODO = 'propio'` activa el aviso, `/api/consentimiento` y las cookies `ctpv_consent` y `ctpv_vid`; se **borra** el cargador de AdSense y queda la metaetiqueta de la cuenta (H9 nueva, con su prueba sobre `dist/`). Solo se fusiona tras un rechazo de AdSense y con autorización del propietario. **Pendiente de auditoría; sin desplegar.** |
| 2026-12-13 | Contador propio de visitas, fase 2 · activación propia: AdSense rechaza el sitio el 2026-12-13, el caso previsto para el PR B (#212). Se fusiona `main` en la rama y se fija `AVISO_COOKIES_DESDE = '2026-12-14'`. Verificado (APTO con observaciones), fusionado con autorización del propietario y **desplegado el 2026-12-13** ([PR #212](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/212), `5664bbe`). En producción, solo con lecturas: portada, política de cookies y un artículo responden 200, sin `adsbygoogle.js`, con la metaetiqueta una vez, el aviso y «Preferencias de cookies»; `ads.txt` 200; `/admin/visitas` 302. El flujo de aceptar y rechazar no se probó en producción para no enviar consentimientos reales. |
| 2027-01-02 | Reproductor de YouTube en la calculadora de edad, solo al pulsar la portada (PR #255). Auditado de forma independiente (PASA) y fusionado con autorización del propietario el 2027-01-02. Cabeceras sin cambios; textos de cookies y privacidad actualizados. |
