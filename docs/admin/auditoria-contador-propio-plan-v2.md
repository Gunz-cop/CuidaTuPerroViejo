# Auditoría del plan «Contador propio de visitas» (v2)

- **Fecha:** 2026-12-08.
- **Auditor:** Claude Code (segunda auditoría independiente).
- **Documento auditado:** `docs/admin/contador-propio-plan.md` (v2). Primera auditoría: `docs/admin/auditoria-contador-propio-plan.md`.
- **Alcance:** si el plan sirve de base para redactar la SDD. Esfuerzo bajo: solo lo que bloquea la SDD o cambia la arquitectura. No se ejecutó nada contra producción ni Cloudflare.

## Veredicto

**APTO con observaciones.** El plan puede pasar a SDD. Ninguna observación obliga a rehacerlo, pero las 1, 2 y 3 cambian piezas de arquitectura y la SDD debe fijarlas de forma explícita (no basta con «en la SDD»). Si la SDD se redacta sin resolverlas, la fase 2 (aviso y personas) no es implementable tal como está descrita.

## Bloqueantes

Ninguno para empezar la SDD. Condiciones que la SDD debe cerrar antes de encargar fases: observaciones 1 (estado del consentimiento en páginas estáticas), 2 (personas en el histórico mensual) y 3 (política de privacidad en la fase 1).

## Observaciones

1. **Estado del consentimiento en páginas estáticas.** `run_worker_first` solo cubre `/api/*`, `/admin` y `/admin/*` (`wrangler.jsonc:19`); los artículos son activos estáticos y el Worker no puede decidir en ellos si mostrar el aviso ni si cargar AdSense. Que las cookies se emitan con `Set-Cookie` desde `/api/consentimiento` es viable (respuesta de mismo origen; `plan:86`), pero el script de la página necesita **leer** la elección para no volver a mostrar el aviso y para condicionar `adsbygoogle.js`. Por tanto la cookie de consentimiento no puede ser `HttpOnly` (o hace falta una copia legible, o `localStorage`, que a su vez ITP limita a 7 días sin interacción). `ctpv_vid` sí puede ser `HttpOnly`, porque solo la lee `/api/visita`. La SDD debe fijar: nombre, atributos y legibilidad de cada cookie, quién emite `ctpv_vid` (`/api/consentimiento` al aceptar), si se renueva en cada visita (lo que contradiría P4 «luego se vuelve a preguntar», `plan:182`) y cómo se borra `ctpv_vid` al pasar de aceptar a rechazar desde el pie.
2. **Personas en el histórico mensual.** El panel pide «gráfico mensual con todo el histórico» y tarjetas de semana y mes con personas (`plan:26-33`), pero solo los resúmenes **diarios** se guardan para siempre y los eventos duran 13 meses (`plan:129-131`). Las personas únicas no se suman entre días: pasado el año no se podrán calcular personas mensuales. La SDD debe añadir resúmenes semanales y mensuales cerrados (o declarar que el histórico mensual largo solo muestra páginas vistas y visitas).
3. **Fase 1 recoge datos sin actualizar las políticas.** La fase 1 instala `/api/visita` en todas las páginas (`plan:158`), pero las políticas solo se cambian en la fase 2 (`plan:159`). Hoy dicen que la medición es Cloudflare RUM y que el único recuento propio son los clics afiliados (`src/pages/politica-de-cookies.astro:17,19`; `src/pages/politica-de-privacidad.astro:22-23`). La SDD debe mover a la fase 1 el texto que describe la página vista anónima.
4. **AdSense ya carga sin consentimiento.** `adsbygoogle.js` está en `src/layouts/BaseLayout.astro:427` y la política dice que no se sirven anuncios (`politica-de-privacidad.astro:28`; `politica-de-cookies.astro:14`). Este estado durará durante la fase 1 y hasta que se cierre I1, y no figura en el riesgo residual (`plan:65,195`). Debe declararse, y I1 debe responder también qué hacer **mientras tanto** (mantener, condicionar o retirar el script).
5. **I1 bien acotada, con dos huecos.** Cubre CMP certificada, espera del script, verificación del sitio, Consent Mode y cookies (`plan:71-76`). Google exige una CMP certificada (TCF) para servir anuncios en el EEE, el Reino Unido y Suiza (https://support.google.com/adsense/answer/13554116), así que el escenario «CMP de Google» es probable y no excepcional. Faltan: (a) si la CMP de Google (Privacidad y mensajes) puede incluir la categoría propia de medición, para mantener «un solo aviso»; (b) qué se muestra fuera del EEE/UK/CH (el plan aplica el aviso a todos los lectores; conviene confirmarlo como decisión). El entregable de I1 debe tener un archivo y un formato fijos.
6. **Datos usados al procesar la vista anónima.** La tabla promete «ninguna huella de IP o User-Agent» para quien rechaza (`plan:57`), pero los filtros usan UA (`isbot`), IP (dueño), ASN y una clave de límite (`plan:97-100`), y la tabla de eventos guarda navegador (`plan:129`). Es compatible si el tratamiento es efímero, como en `affiliate-click.ts:41-46` (huella de IP con sal solo para el límite, no se guarda). La SDD debe decirlo así y la política, también. El «tope de páginas por persona y día» solo aplica a quien aceptó: el anónimo queda limitado solo por el binding.
7. **`ctx.waitUntil` en un endpoint Astro.** El patrón existente escribe con `await` y responde después (`affiliate-click.ts:48-54`), y usa `env` de `cloudflare:workers` (`:2`). El plan cambia a `waitUntil` (`plan:103`) sin decir cómo se obtiene en Astro 7 (`waitUntil` de `cloudflare:workers` o el contexto de `locals`). No verificado; la SDD debe fijarlo con una prueba. `UPSERT … RETURNING` es SQLite estándar y viable en D1.
8. **Paralelismo de las fases 1 y 3.** Ambas tocan esquema (la 1 crea la base y el contador «Hoy»; la 3 crea resúmenes, ajustes y cron, `plan:158,160`), y ambas tocan `src/worker.ts`, que hoy exporta directamente el `scheduled` de RUM (`src/worker.ts:1,9`). La SDD debe asignar cada migración numerada a una sola fase, y dar el `scheduled` compuesto (obs. 6 previa) a la fase 3, que es la que añade tareas. La marca del dueño y las IPs están en la fase 1, pero su página `/admin/visitas/ajustes` está en la 3: la SDD debe decidir en qué fase se crea esa página.
9. **Retirada de Cloudflare (fase 4).** El «procedimiento escrito» (`plan:161`) no dice dónde se escribe ni qué cubre. Debe incluir: desactivar Web Analytics en la zona (el script lo inyecta Cloudflare, no el repo), quitar `CF_ANALYTICS_*` de `wrangler.jsonc:40-41`, borrar el secreto con «⌄ → Save», actualizar las dos políticas y `docs/seguridad-aplicada.md`, y decidir el destino de las tablas 0005 y 0006.
10. **Dependencia nueva `isbot`.** No está en `package.json`. Añadirla toca `package.json`, así que hay que leer antes `docs/migracion-stack/README.md` (`AGENTS.md`). Debe figurar en la SDD.
11. **Entorno «prueba».** Con `preview_urls: false` y `workers_dev: false` (`wrangler.jsonc:9-10`) no hay vistas previas públicas; el entorno de prueba es el local. Sin efecto en el diseño: basta precisarlo en la SDD.
12. **Metodología.** Roles, vía normal, migraciones, base y secretos antes del merge, «⌄ → Save» y relevos están (`plan:152,166-171`; `docs/metodologia-agentes.md:51,54`). La prohibición de cifras absolutas de audiencia en el repo (`metodologia-agentes.md:54`) desapareció de la v2: debe volver a los criterios de la SDD y de los relevos, en especial para la validación contra Search Console (`plan:164`). La actualización de `seguridad-aplicada.md` (§5, endpoints públicos `/api/visita` y `/api/consentimiento`; cookies; secreto HMAC) solo figura en la §8; debe ser un criterio de aceptación de cada fase.

## Estado de las observaciones de la primera auditoría

| Obs. | Estado |
| --- | --- |
| 1 Sal en KV | Resuelta: no hay sal (`plan:64`) |
| 2 Consentimiento | Resuelta por P2/P10, con riesgo residual declarado. Falta el estado de AdSense hasta I1 (obs. 4) |
| 3 Cookie del dueño | Resuelta en lo que bloqueaba (`Path=/`, atributos, 400 días, revocación); `Domain` y formato asignados a la SDD |
| 4 Concurrencia de visita | Resuelta (`UPSERT … RETURNING`); sentencia asignada a la SDD |
| 5 Idempotencia | Resuelta (recálculo desde eventos, día de recepción, 3 días) |
| 6 `scheduled` compuesto | Asignada a la SDD; falta decir qué fase lo hace (obs. 8) |
| 7 Ráfagas | Asignada a la SDD (clave y binding) |
| 8 IPs del dueño | Resuelta (IPv4 exacta, IPv6 /64, caché, sin detección de IP móvil) |
| 9 Ruta válida | Asignada a la SDD (contrato de normalización) |
| 10 Diagnóstico | Resuelta (confirmada; citada en `plan:22`) |
| 11 Lista de ASN | Asignada a la SDD (`src/lib/`, pruebas, riesgo VPN/Private Relay) |
| 12 CSP | Asignada a la SDD (criterio de aceptación) |
| 13 Metodología | Asignada en parte; falta la regla de cifras absolutas (obs. 12) |
| 14 Contratos | Asignada a la SDD (es su contenido) |

Ninguna queda pendiente sin dueño. Las asignadas a la SDD son verificables solo cuando la SDD exista: su auditoría debe repasar esta tabla.

## No verificado

- Cómo obtener `waitUntil` desde un endpoint de Astro 7 con el adaptador de Cloudflare.
- Que Safari no limite a 7 días una cookie emitida por el Worker en el mismo host (iPhone del dueño).
- Que el navegador guarde el `Set-Cookie` de la respuesta a un `sendBeacon` (solo afecta si la SDD decide emitir `ctpv_vid` desde `/api/visita`).
- Requisitos actuales de AdSense sobre verificación del sitio con el script condicionado (es la materia de I1).
- Disponibilidad efectiva de `asn`/`asOrganization` en producción, cifras de coste de D1 y el comportamiento de `www.` (redirige o sirve).
- `src/lib/admin/access.ts` y la referencia de Linkzip no se contrastaron línea a línea: el plan solo las cita como lecturas.
