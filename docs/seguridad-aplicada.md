# Seguridad aplicada

Registro vivo de los controles de seguridad que **ya están aplicados** en `cuidatuperroviejo.com`, para no repetir la auditoría cada vez que alguien pregunte «¿qué tenemos?». Se consulta aquí primero; solo se va a Cloudflare o al código para confirmar un dato dudoso.

- **Referencia:** OWASP ASVS 5.0. Los capítulos se citan de forma orientativa; todavía no hay una matriz formal requisito por requisito.
- **Alcance:** este repo (sitio Astro y Worker `cuidatuperroviejo`) y la zona `cuidatuperroviejo.com` de Cloudflare.
- **Regla de mantenimiento:** quien cambie un control (en el repo o en la zona) actualiza la tabla y la fecha en la misma tarea. Lo no comprobado va en «Sin verificar», nunca en las tablas de arriba.
- **Última revisión completa:** 2026-11-28 (la CSP de §3b es posterior: 2026-11-30, pendiente de auditoría). Origen: lectura del código y de la API de Cloudflare ese día.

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
| `CONTACT_LIMIT` (5 por minuto) y `FEEDBACK_LIMIT` (20 por minuto, compartido entre GET y POST), por IP y por ubicación de Cloudflare | `wrangler.jsonc` | Implementado el 2026-11-28, auditado y aprobado (2026-11-29). El propietario debe revisar el despliegue de los bindings |
| Registro de peticiones del Worker | `wrangler.jsonc` (`observability`) | Activado |
| `global_fetch_strictly_public`: el Worker no puede hacer `fetch` a direcciones privadas | `wrangler.jsonc` | Aplicado |
| Secretos fuera del repo: `CONTACT_IP_HASH_SALT`, `TURNSTILE_SECRET_KEY`. `CONTACT_ADMIN_USER` y `CONTACT_ADMIN_PASSWORD` siguen en Cloudflare pero **el código ya no los lee** (2026-11-30; el dueño puede borrarlos tras verificar el panel) | Worker de Cloudflare | Aplicado (nombres confirmados en el código; valores no revisables) |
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
| `Content-Security-Policy` (cabecera) | `frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'`. Implementada el 2026-11-30 en la rama `seguridad/ctpv-csp`, **pendiente de auditoría, sin desplegar**. Va en `SECURITY_HEADERS` y en `public/_headers` |
| `Content-Security-Policy` (`<meta>` en cada HTML) | Política de scripts, estilos y orígenes, con hashes por página; ver §3b |
| Respuestas privadas del panel | `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow` y `Referrer-Policy: no-referrer` (`privateHeaders`) |

Antes de este cambio en el repo, se comprobó con `curl -I` el 2026-11-28 en la página principal: aparecen HSTS, `nosniff`, `Referrer-Policy` y `Permissions-Policy`; no aparecen CSP ni `X-Frame-Options`.

Desde el 2026-11-28, `tests/security-headers.test.ts` comprueba las cabeceras en la respuesta del middleware y en la regla global de `public/_headers`. auditado y aprobado (2026-11-29).

## 3b. Content-Security-Policy (2026-11-30, rama `seguridad/ctpv-csp`, pendiente de auditoría, sin desplegar)

**Estado:** implementada y probada en local; **no está en producción**. `script-src` ya no lleva `'unsafe-inline'` ni `'unsafe-eval'` (antes no había CSP).

**Cómo se entrega.** Las páginas son HTML estático servido por Cloudflare sin pasar por el Worker, así que una cabecera con hashes por página no es posible. Por eso hay dos piezas que se combinan (el navegador aplica ambas):

1. `<meta http-equiv="content-security-policy">` que genera Astro (`security.csp` en `astro.config.mjs`, SHA-256) en cada HTML, con los hashes de esa página.
2. Cabecera HTTP con lo que `<meta>` no admite (`frame-ancestors`) más `base-uri`, `object-src` y `form-action`. Sale del Worker (`src/middleware.ts`, también en `/api/*` y `/admin`) y de `public/_headers` para los estáticos.

| Directiva | Valor | Motivo |
| --- | --- | --- |
| `default-src` | `'self'` | Base restrictiva |
| `script-src` | `'self'`, hashes SHA-256 (de Astro y de los scripts en línea propios), `https://static.cloudflareinsights.com`, `https://pagead2.googlesyndication.com`, `https://ep2.adtrafficquality.google`, `https://fundingchoicesmessages.google.com` | Beacon de Cloudflare (decisión del dueño: permitir); cargador de AdSense y lo que éste pide al ejecutarse |
| `script-src-attr` | no definida: hereda `script-src`, así que `on*=` y `javascript:` quedan bloqueados | |
| `style-src-elem` | `'self'`, `https://fonts.googleapis.com`, hashes | Hojas de fuentes y estilos en línea hasheados |
| `style-src-attr` | `'unsafe-inline'` | **Deuda que queda:** hay ~555 atributos `style=""` en el HTML (plantillas y valores dinámicos). No afecta a `<style>` ni `<link>`. Un atributo `style` inyectado sí se aplicaría; no ejecuta código |
| `img-src` | `'self'`, `data:`, `https://pagead2.googlesyndication.com`, `https://ep1.adtrafficquality.google` | Imágenes propias, SVG en `data:` y píxel de calidad de AdSense |
| `font-src` | `'self'`, `https://fonts.gstatic.com` | Google Fonts |
| `connect-src` | `'self'`, `https://cloudflareinsights.com`, `https://pagead2.googlesyndication.com`, `https://ep1.adtrafficquality.google` (+ `https://challenges.cloudflare.com` solo en `/contacto`) | Beacon y AdSense |
| `frame-src` | `https://googleads.g.doubleclick.net`, `https://tpc.googlesyndication.com`, `https://ep2.adtrafficquality.google`, `https://www.google.com` (+ `https://challenges.cloudflare.com` solo en `/contacto`) | AdSense; Turnstile |
| `media-src`, `manifest-src`, `worker-src` | `'self'` | Vídeos y Pagefind propios |
| `object-src` / `base-uri` / `form-action` | `'none'` / `'self'` / `'self'` | Cabecera y `<meta>` |
| `frame-ancestors` | `'self'` (solo en cabecera) | Equivale a `X-Frame-Options: SAMEORIGIN` |

Sin comodines. Turnstile solo se autoriza en `/contacto` (`Astro.csp.insertScriptResource`/`insertDirective` en la propia página).

**Cambios de código para cumplirla (sin tocar contenido, SEO ni diseño):**

- Scripts en línea: el de modo oscuro y el de activación de las hojas de fuentes viven en `src/lib/inline-scripts.mjs` y su hash se calcula desde el mismo texto. Los scripts del menú móvil y del adaptador WebMCP pasaron a scripts procesados por Astro.
- `onload="this.media='all'"` de las hojas de Google Fonts (98 apariciones) → atributo `data-async-css` y un script con hash.
- `onsubmit="return false"` (2 formularios: calculadora de edad y constructor de procesionaria) → `addEventListener('submit', preventDefault)`.
- Estilos `is:inline` (tabla compacta, `<noscript>` de leishmaniosis y CSS para ocultar la imagen principal repetida) → `set:html` con hash por página (`src/lib/csp-inline.ts`).
- **Hueco de Astro que se cubre aparte:** Astro 7.2 no hashea los estilos de componentes que solo se importan desde MDX ni los `<style>` dentro de expresiones de plantilla (18 páginas, 21 estilos: el navegador los bloqueaba). `scripts/csp-complete-hashes.mjs`, integración de `astro build`, añade a la `<meta>` solo los hashes de esos `<style>`. **Los scripts no se completan a propósito**: un `<script>` en línea inesperado queda bloqueado y `tests/csp.test.ts` lo detecta. La integración va registrada antes de `discovery`, `projection`, `agent-api` y `pagefind`, porque reescribe los bytes del HTML (si fuera después, `htmlSha256` de `/agent-content/v1/index.json` dejaría de coincidir; lo detectó la auditoría).

**Pruebas (`tests/csp.test.ts`, necesita el build; en CI corre en un paso propio tras «Build» y falla si no hay build):** sin `'unsafe-inline'`/`'unsafe-eval'` en scripts (el único `'unsafe-inline'` es `style-src-attr`); sin comodines ni esquemas abiertos; orígenes externos exactos por directiva; Turnstile solo en `/contacto`; todo `<script>` y `<style>` en línea con su hash; ningún HTML con `on*=` ni `javascript:`; cabecera en middleware y `_headers`.

**Verificación en navegador (Chromium, `astro preview` con el Worker real, 2026-11-30):** 49 páginas × 1280 y 390 px (98 cargas, 1031 clics en controles, menú, tema, buscador), calculadora de edad, calidad de vida, selector de movilidad, constructor de procesionaria, asistente, formulario de contacto y 404: **0 eventos `securitypolicyviolation` y 0 errores CSP de consola**. Inyecciones de prueba bloqueadas: `<script>` en línea, `onerror`, `javascript:`, `eval`, `new Function`, script y `iframe` externos, `fetch` a origen ajeno y `<style>` inyectado. Los scripts de prueba no están en el repo.

**Sin CSP de scripts/estilos (documentado):** respuestas que no son HTML (JSON de `/api/*`, `llms.txt`, `/agent-*`, `/.well-known/*`, ficheros de `public/`, PDF): llevan solo la cabecera de arriba; no ejecutan scripts. Las páginas SSR del panel (`/admin/*`) son HTML de Astro con su propia `<meta>`: sin scripts ni manejadores en línea y estilos procesados; **no se pudieron renderizar en el navegador** (exigen el JWT de Access), ver «Sin verificar».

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
2. ~~Definir una política `Content-Security-Policy` para el sitio~~: implementada en la rama `seguridad/ctpv-csp` (§3b), **pendiente de auditoría, sin desplegar**. Queda la deuda de `style-src-attr 'unsafe-inline'` (atributos `style=""`) y, tras desplegar, vigilar AdSense (ver «Sin verificar»).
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

## Sin verificar

No se comprobó en esta revisión; no se debe dar por aplicado ni por ausente:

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
- Escaneo completo (ASVS por requisito, pruebas de intrusión o análisis de dependencias). Está por decidir si se hace.

- **CSP, solo comprobable en producción tras desplegar:** (a) inyecciones de Cloudflare en el HTML (el beacon de Web Analytics; cualquier otra inyección del borde, como Rocket Loader o Email Obfuscation si estuvieran activas, sería un script en línea sin hash y se bloquearía); (b) la caché de borde del HTML con la `<meta>` nueva; (c) Safari y Firefox (se probó solo Chromium); (d) que el beacon `static.cloudflareinsights.com` se cargue y envíe a `cloudflareinsights.com`; (e) **AdSense**: los orígenes de Google se midieron contra el cargador real desde esta máquina (`show_ads_impl.js` revisión `m202611110101`), pero el cargador cambia de versión y puede pedir otros orígenes o no mostrar anuncios aquí; no se vio un anuncio renderizado. Si tras el despliegue Search Console/AdSense avisan o hay violaciones, ajustar la lista (no añadir comodines sin decidirlo); (f) Turnstile en `/contacto`: local no hay `TURNSTILE_SITE_KEY`, así que no se vio el widget; el origen y el `frame-src`/`connect-src` salen de la documentación de Cloudflare, no de una prueba; (g) las páginas `/admin/*` (renderizadas por el Worker) con la `<meta>` y sus estilos, hasta que el dueño abra el panel; (h) que Pagefind funcione sin `'wasm-unsafe-eval'` en Safari y Firefox (en Chromium funciona: el WASM corre en un Worker cuya respuesta no lleva `script-src`).
- **Posición de la `<meta>`:** Astro la coloca en el `<head>` después de algunos elementos propios (script de tema, hojas de fuentes, JSON-LD, cargador de AdSense). Una `<meta>` solo restringe lo que viene después; hoy todo lo anterior es propio, pero una inyección en esa zona previa no quedaría restringida.
- **AdSense y GPT:** el cargador contiene `https://securepubads.g.doubleclick.net/tag/js/gpt.js`, que se carga solo bajo ciertas condiciones de la cuenta y **no** está en `script-src`. Si tras desplegar hay formatos que lo usan, se bloqueará. Recomendación de la auditoría: vigilar la consola tras desplegar; `fundingchoicesmessages.google.com` está permitido sin haberse visto usar.
- La directiva `report-uri`/`report-to` no está configurada: las violaciones en producción no se recogen en ningún sitio.

## Historial

| Fecha | Cambio |
| --- | --- |
| 2026-11-28 | Primera versión. TLS mínimo 1.2 y HTTPS forzado en la zona. |
| 2026-11-28 | Añadida la revisión de XML y XXE. |
| 2026-11-29 | Auditada, aprobada, integrada a `main` y verificada en producción (cabeceras y 403 por origen). |
| 2026-11-28 | Validación de origen en cuatro POST públicos, límites de contacto y feedback, y protección anti-incrustación con pruebas locales. auditado y aprobado (2026-11-29) y de verificación en producción. |
| 2026-11-30 | Panel con Cloudflare Access: guarda única `guardAdmin` con verificación del JWT (`jose`), retirada de Basic Auth del código, `workers_dev` y `preview_urls` desactivados. **auditada y aprobada; desplegada y verificada en producción el 2026-11-30** (rama `seguridad/ctpv-access`). |
| 2026-11-30 | `seguridad/ctpv-access` auditada de forma independiente (sin bloqueantes) e integrada a `main`; aplicación de Access creada en Cloudflare; alias `workers.dev` cerrado. Verificado en producción sin credenciales. Falta el inicio de sesión real del dueño. |
| 2026-11-30 | CSP sin `'unsafe-inline'` en `script-src` (hashes de Astro más integración `csp-complete-hashes`, cabecera con `frame-ancestors`, Turnstile solo en `/contacto`), reescritura de `on*=` y estilos en línea, `tests/csp.test.ts`. Rama `seguridad/ctpv-csp`: **pendiente de auditoría, sin desplegar**. |
