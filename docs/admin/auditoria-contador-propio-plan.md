# Auditoría del plan «Contador propio de visitas»

Fecha: 2026-12-08. Auditor: Claude Code (sesión de auditoría independiente).
Documento auditado: `docs/admin/contador-propio-plan.md` (versión del 2026-12-08, sin implementación).
Alcance: diagnóstico, viabilidad técnica, privacidad, coherencia con la metodología y huecos.
Esfuerzo bajo: se priorizó lo que bloquea o cambia el diseño. No se ejecutó nada contra producción ni contra Cloudflare.

## Veredicto

**APTO con observaciones.** El diagnóstico se sostiene con la evidencia citada y la arquitectura es viable.
No hay bloqueantes para la **fase 0** (decisiones). Antes de encargar la **fase 1** deben resolverse
las observaciones 1, 2 y 3, porque cambian el diseño de la sal, el criterio de consentimiento y el
contrato de la cookie. Si se encarga la fase 1 sin resolverlas, el veredicto pasa a NO APTO para esa fase.

## Bloqueantes

Ninguno para la fase 0. Condiciones previas a la fase 1: observaciones 1, 2 y 3.

## Observaciones

1. **Sal diaria en KV: dos sales el mismo día rompen los únicos.** El plan guarda la sal en KV
   (`contador-propio-plan.md:46,125`) sin decir quién la crea. KV es de consistencia eventual: dos
   aislamientos en regiones distintas pueden leer «no existe» y escribir sales distintas en el primer
   minuto del día, y una lectura en caché puede devolver la sal vieja hasta ~60 s
   (https://developers.cloudflare.com/kv/concepts/how-kv-works/). Resultado: el mismo lector con dos huellas.
   Debe fijarse un mecanismo determinista: crear la sal del día siguiente por adelantado en el cron, o
   derivarla (HMAC de un secreto con la fecha, con rotación o borrado del secreto si se quiere irreversibilidad),
   o guardarla en D1 con `INSERT … ON CONFLICT DO NOTHING` y releer. Además, el cron corre a las 08:00 UTC y
   el día empieza a las 06:00 UTC (`:40-41`, `wrangler.jsonc:38`): crearla en ese cron llega dos horas tarde.

2. **El criterio de consentimiento no es «el mismo» que en monetización.** El plan lo afirma (`:201-203`),
   pero el criterio aplicado a los clics afiliados se apoya en que «no guarda IP ni identificadores» y solo
   produce totales, y además el aviso se envía solo cuando el lector pulsa (`docs/seo/panel-monetizacion.md:38`).
   Aquí el envío es en cada carga, y `visitas_eventos` guarda una huella seudónima por lector durante 35 días
   (`:119`), derivada de IP+UA. Es un tratamiento distinto y de mayor alcance. Debe decidirse explícitamente
   (por el propietario) si se asume sin banner, con qué base jurídica y texto de política, y si la huella se
   puede eliminar de `visitas_eventos` al cerrar el día (guardando solo el n.º de visita) para acercarse al
   criterio actual. GPC (D3) es coherente, pero no sustituye esta decisión.

3. **Contrato de la cookie del dueño incompleto.** `:95-98` no fija `Path`, dominio ni formato. Al emitirse
   desde `/admin/visitas/ajustes`, sin `Path=/` explícito el navegador la limita a `/admin/visitas` y nunca
   llegaría a `/api/visita`. Tampoco se dice si se emite sin `Domain` (solo `cuidatuperroviejo.com`, no `www.`).
   Debe especificarse: nombre, `Path=/`, sin `Domain` o con él según se quiera cubrir `www`, `Max-Age=34560000`
   (límite de 400 días de Chrome: https://developer.chrome.com/blog/cookie-max-age-expires), formato firmado
   (id de dispositivo + emisión + HMAC) y que la revocación exige consultar `visitas_dispositivos` (lectura D1
   o caché) en cada vista. `sendBeacon` a mismo origen sí envía cookies `SameSite=Lax`. En Safari, ITP limita
   a 7 días las cookies de servidor solo cuando la IP del servidor no coincide con la del documento
   (https://webkit.org/blog/14301/webkit-features-in-safari-16-4/); con mismo host no debería aplicar, pero
   la renovación al entrar al panel (`:98`) cubre el caso. Dejar «Sin verificar» hasta probarlo en el iPhone.

4. **Definición de visita: coste y concurrencia.** «Pausa > 30 min o referido externo» (`:47`) exige leer y
   actualizar `visitas_visitante_dia` en cada vista (lectura + escritura, más el evento: tres operaciones, no
   «dos o tres escrituras», `:134`). Dos beacons casi simultáneos (pestañas) pueden competir. Conviene fijar
   una única sentencia `INSERT … ON CONFLICT DO UPDATE … RETURNING` y aceptar la imprecisión. El volumen es
   bajo; no bloquea.

5. **Idempotencia mal descrita.** `:128-129` habla de `ON CONFLICT DO NOTHING`, pero el resumen se
   construye borrando `visitas_visitante_dia` y la sal. Si el cron falla entre el resumen y el borrado, o si
   el resumen se escribe antes de que lleguen beacons tardíos del día (pestañas abiertas pasada la medianoche),
   el resultado difiere. Debe fijarse: el día de un evento es el del instante de recepción; el resumen se
   recalcula desde `visitas_eventos` (no desde visitante-día) y se borra solo tras confirmar la escritura.

6. **Convivencia con el cron RUM.** `src/worker.ts:1,9` exporta directamente `scheduled` de
   `audience-archive.ts:30`. El plan pide «fallos aislados» (`:168`) pero no el contrato: hace falta un
   `scheduled` compuesto con dos tareas independientes (p. ej. `Promise.allSettled`) y pruebas de que el fallo
   de una no impide la otra. Toca `src/worker.ts`: vía normal.

7. **Límite de ráfagas «60/min por huella».** El binding de ratelimit solo admite periodos de 10 o 60 s
   (https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/) y es por ubicación, no
   global; los actuales están en `wrangler.jsonc:53-60`. Viable, pero la clave «huella» requiere la sal antes
   del límite (orden de §4.2 distinto del indicado) y el binding nuevo cambia `wrangler.jsonc` (leer
   `docs/migracion-stack/README.md`).

8. **Orden de filtros y dueño por IP.** El paso 3 (dueño) antes que bots (`:75-77`) está bien para
   auditar, pero la lista de IPs exige lectura D1 por vista; debe definirse caché y la regla IPv6 /64 (`:106`)
   también para IPv4 (exacta). CGNAT y la advertencia de IP móvil son correctos; el plan no dice cómo detecta
   «parece móvil» (¿ASN del operador?). Precisar o retirar.

9. **Validación de «ruta que existe en el sitio»** (`:74`) no tiene contrato: ¿lista generada en build,
   normalización de barra final, `www`, parámetros, 404? Sin esto el top de páginas acepta rutas basura.

10. **Diagnóstico (§1): coincide.** 162/170 con `sampleInterval > 1` (`b1-pasada-seco.md:8-10`); `bot: 0`
    y «Exclude Bots» (`investigacion-trafico-humano.md:17-21`); sin únicos (`web-analytics-propuesta.md:19,34`);
    «Hoy nunca entra» (`audiencia-fase-2.md:14`) y cierre +48 h (`archivo-diario.md:40-41`). La cifra «~1 %»
    y la retención de 184 días no se contrastaron línea a línea.

11. **`request.cf.asn`/`asOrganization` y ausencia de `botManagement`.** Coherente con la documentación
    (https://developers.cloudflare.com/workers/runtime-apis/request/#incomingrequestcfproperties). La
    lista de ASN de nubes necesita dueño, ubicación (`src/lib/`) y prueba; VPN/iCloud Private Relay
    (que sale por ASN de Akamai/Cloudflare/Fastly) puede caer como «centro de datos»: incluirlo en D6.

12. **CSP.** Ni `public/_headers` ni `scripts/csp-report-only.mjs` fijan `connect-src`; un script propio
    procesado por Astro y un beacon a mismo origen no se ven afectados. Si un script inline acabara en el HTML,
    habría que actualizar los hashes de la política Report-Only. Criterio de aceptación sugerido.

13. **Metodología.** Roles, vía normal, migraciones y secretos antes del merge y «⌄ → Save» están
    (`:149-150,162-163`; `docs/metodologia-agentes.md:50-51`). Falta: actualizar `docs/seguridad-aplicada.md`
    en la misma tarea (endpoint público nuevo, secreto, cookie), como exige `AGENTS.md`; y declarar que la
    base D1 nueva y el binding KV/ratelimit cambian `wrangler.jsonc`. «Nunca cifras reales en el repo»
    (`:169`) está bien.

14. **Huecos para implementar sin ambigüedad.** Faltan: contrato JSON de `/api/visita` (campos, tamaño
    máximo, códigos de respuesta), esquema SQL con índices, criterios de aceptación numéricos de la fase 1,
    qué se hace con beacons de `www.` frente al dominio raíz, y la regla de «tipo de dispositivo» (¿UA?).
    Las decisiones D1–D9 están bien planteadas; añadir las de las observaciones 1 y 2.

## No verificado

- Comportamiento real de ITP con la cookie emitida por el Worker en el iPhone del dueño.
- Que Bot Score/Bot Management fuera denegado en esta zona (se tomó del plan).
- Disponibilidad efectiva de `asn`/`asOrganization` en esta zona en producción.
- Cifras de coste y límites incluidos de Workers Paid/D1 para el volumen actual.
- Que `prerenderingchange` y `document.prerendering` cubran todos los navegadores objetivo.
