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
| `CONTACT_LIMIT` (5 por minuto) y `FEEDBACK_LIMIT` (20 por minuto, compartido entre GET y POST), por IP y por ubicación de Cloudflare | `wrangler.jsonc` | Implementado el 2026-11-28, auditado y aprobado (2026-11-29). El propietario debe revisar el despliegue de los bindings |
| Registro de peticiones del Worker | `wrangler.jsonc` (`observability`) | Activado |
| `global_fetch_strictly_public`: el Worker no puede hacer `fetch` a direcciones privadas | `wrangler.jsonc` | Aplicado |
| Secretos fuera del repo: `CONTACT_ADMIN_USER`, `CONTACT_ADMIN_PASSWORD`, `CONTACT_IP_HASH_SALT`, `TURNSTILE_SECRET_KEY` | Worker de Cloudflare | Aplicado (nombres confirmados en el código; valores no revisables) |
| `main` despliega a producción mediante Cloudflare Workers Builds | `AGENTS.md` | Aplicado |
| CI en GitHub Actions (`ci.yml`) y línea base de IndexNow (`sdi-baseline.yml`) | `.github/workflows/` | Aplicado |
| URL `workers.dev` y vistas previas | `wrangler.jsonc` no los desactiva | **Pendiente** (ver §7) |

## 3. Cabeceras de seguridad (en el repo)

Se aplican en `src/middleware.ts` (`SECURITY_HEADERS`) a las respuestas del Worker. El archivo `public/_headers` no se aplica a esas respuestas, por eso se repiten allí; si se tocan, hay que tocar los dos sitios.

| Cabecera | Valor |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` (sin `preload`) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Geolocalización, micrófono y cámara desactivados |
| `X-Frame-Options` | `SAMEORIGIN` en `SECURITY_HEADERS` y `public/_headers`. Implementado el 2026-11-28, auditado y aprobado (2026-11-29) |
| `Content-Security-Policy` | **No definida** |
| Respuestas privadas del panel | `Cache-Control: private, no-store`, `X-Robots-Tag: noindex, nofollow` y `Referrer-Policy: no-referrer` (`privateHeaders`) |

Antes de este cambio en el repo, se comprobó con `curl -I` el 2026-11-28 en la página principal: aparecen HSTS, `nosniff`, `Referrer-Policy` y `Permissions-Policy`; no aparecen CSP ni `X-Frame-Options`.

Desde el 2026-11-28, `tests/security-headers.test.ts` comprueba las cabeceras en la respuesta del middleware y en la regla global de `public/_headers`. auditado y aprobado (2026-11-29).

## 4. Panel de administración (`/admin`, `/api/admin`)

Controles confirmados en `src/lib/admin/access.ts` y `src/lib/contact/security.ts`.

| Control | Estado |
| --- | --- |
| Autenticación HTTP Basic con usuario y contraseña guardados como secretos; sin credenciales configuradas, nadie entra | Aplicado |
| Comparación de credenciales en tiempo constante (`timingSafeEqual`) | Aplicado |
| Límite de peticiones (`ADMIN_LIMIT`) **antes** de leer D1; si falla el limitador, responde 503 | Aplicado |
| Respuestas privadas sin caché y con `noindex` | Aplicado |
| Existe `escapeHtml` para escapar texto del usuario; **no se comprobó** que todas las vistas del panel lo usen | Sin verificar |
| Sin segundo factor, sin bloqueo por intentos fallidos y sin sesión: cada petición lleva las credenciales | **Débil** (ver §7) |

Comprobado: `https://cuidatuperroviejo.com/admin` responde 401 sin credenciales.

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

1. **Sustituir el acceso Basic del panel por Cloudflare Access** (como en Vet24-cr): segundo factor, sesión y registro de accesos. Es la mejora de mayor valor en este sitio.
2. Definir una política `Content-Security-Policy` para el sitio.
3. **Revisar registros DNS heredados:** `ftp` y `mail` (CNAME al raíz), registros `_caldav` y `_carddav`, y un `ip4:91.223.82.72` en el SPF que autoriza una IP del hosting anterior. Si ya no se usan, quitarlos reduce superficie. No se tocó nada en esta ronda.
4. Decidir si se desactivan `workers_dev` y `preview_urls`.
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
- Aplicaciones y políticas de Cloudflare Access (el token no mostró ese permiso).
- Reglas del WAF a nivel de cuenta y ajustes de Bot Fight Mode.
- El uso de `escapeHtml` en cada vista del panel (los textos de contacto son entrada de usuarios no confiables).
- Las páginas del panel (`contact-messages`, `asistente`, `monetizacion`) y las rutas `/api/admin/*` línea por línea: autorización por operación y validación de entradas.
- El asistente de IA: defensa frente a inyección de instrucciones y manejo de la salida del modelo.
- La tarea programada diaria (`crons = ["0 8 * * *"]`) y el envío de correo (`send_email`).
- Si existe una URL `cuidatuperroviejo.<cuenta>.workers.dev` activa.
- Protección de la rama `main` y accesos al repositorio en GitHub.
- Escaneo completo (ASVS por requisito, pruebas de intrusión o análisis de dependencias). Está por decidir si se hace.

## Historial

| Fecha | Cambio |
| --- | --- |
| 2026-11-28 | Primera versión. TLS mínimo 1.2 y HTTPS forzado en la zona. |
| 2026-11-28 | Añadida la revisión de XML y XXE. |
| 2026-11-29 | Auditada, aprobada, integrada a `main` y verificada en producción (cabeceras y 403 por origen). |
| 2026-11-28 | Validación de origen en cuatro POST públicos, límites de contacto y feedback, y protección anti-incrustación con pruebas locales. auditado y aprobado (2026-11-29) y de verificación en producción. |
