# Decisiones del contador de visitas

## Del propietario (2026-12-08)

Todas se aceptaron tal como se recomendaron en el plan v2.

| # | Decisión |
| --- | --- |
| P1 | Cloudflare Web Analytics (RUM) se descarta. Solo habrá un panel nuevo con datos propios. Su código, cron y secreto se retiran en la fase 4. |
| P2 | Aviso de cookies como en cualquier sitio. Quien rechaza no recibe cookies; su página vista se cuenta de forma anónima. |
| P3 | Un solo aviso para medición y AdSense, con «Aceptar» y «Rechazar» igual de visibles. Queda sujeto a la investigación I1. |
| P4 | La cookie de persona dura 13 meses. Después se vuelve a preguntar. |
| P5 | Exclusión del dueño por marca de navegador y por la IP de casa, con un contador de vistas excluidas. |
| P6 | La semana va de lunes a domingo. El gráfico muestra además los «últimos 7 días». |
| P7 | Se descartan las conexiones desde centros de datos (ASN de nubes), con un contador visible. |
| P8 | Base D1 nueva: `cuidatuperroviejo-visitas`. |
| P9 | El detalle se guarda 13 meses y los resúmenes, para siempre. |
| P10 | Global Privacy Control cuenta como rechazo. |

## Del propietario (2026-12-09)

| # | Decisión |
| --- | --- |
| P11 | Aprueba la recomendación de la investigación I1: opción A mientras dure la revisión de AdSense; arquitectura 1 si la revisión aprueba; arquitectura 2 sin cargador si rechaza. |

| P12 | Si AdSense aprueba antes de que la fase 2b esté fusionada, se aplica la recomendación del dueño de la SDD (SDD §9.1): la SDD 1.2 y la 2b se preparan antes del veredicto; el día de la aprobación se publica el mensaje europeo de Google y se actualizan las políticas; el intervalo se acepta como riesgo declarado durante un máximo de 30 días, y si se superan, el propietario vuelve a decidir. |
| P13 | Para el modo `'tcf'` (SDD 1.2), con la recomendación del dueño de la SDD: **sin muro de cookies**: el contenido siempre se lee, se acepte o se rechace. En el EEE, el Reino Unido y Suiza, quien rechaza recibe los anuncios limitados de Google, sin cookies. Fuera, quien rechaza la publicidad recibe anuncios no personalizados (`requestNonPersonalizedAds=1`), y el aviso y las políticas dicen que esos anuncios usan cookies técnicas de Google contra el fraude y para limitar la repetición. Con GPC, o mientras el lector no responde, el cargador está en el HTML con las peticiones de anuncios pausadas (no la variante estricta). |
| P14 | Si AdSense vuelve a rechazar, el propietario quiere monetizar mientras tanto con Adsterra, que el sitio ya tuvo (`docs/publicidad/2026-10-18/restauracion-adsterra.md`), y preparar más contenido antes de la siguiente solicitud. Exige su propia investigación y una versión de la SDD (consentimiento, P2 y P10, CSP y formatos), antes de implementarlo. |

### Veredictos de AdSense

- **2026-12-13: rechazo** de la cuarta solicitud, por «Contenido de bajo valor». La siguiente se puede enviar desde el 2026-12-20. Se aplica la rama de rechazo de P11: PR B (modo `'propio'`, cargador retirado) y, mientras se prepara más contenido, Adsterra según P14. La fase 2b (#216) queda aparcada; P12 no llega a aplicarse.

### Interpretaciones del dueño de la SDD, ratificadas por el propietario (2026-12-09)

- **Sobre P2.** Quien rechaza recibe una única cookie, `ctpv_consent` con `m0`, que recuerda su respuesta para no volver a preguntarle. No lleva marca de tiempo ni identificador (SDD I-1 y §9.3).
- **Sobre P11.** «No hay aviso» durante la revisión se deduce de la opción A de I1. En la rama de rechazo, el cargador se retira hasta antes de la siguiente solicitud de revisión (I1, «Si termina en rechazo»); la SDD §9.7 depende de esta lectura.
- **Sobre P2, con P13.** Quien rechaza la publicidad fuera del EEE puede recibir cookies técnicas de Google con los anuncios no personalizados. Las cookies del contador siguen la regla de P2 sin cambios. No necesita ratificación aparte: lo dice el propio texto de P13 («esos anuncios usan cookies técnicas de Google»).
- **Sobre P3.** En el modo de rechazo, el aviso único pide solo la medición, porque no hay código de anuncios. Cuando el cargador vuelva, se volverá a preguntar incluyendo la publicidad (SDD §9.7).

### Interpretaciones del dueño de la SDD sobre P12 y P13, ratificadas por el propietario (2026-12-10)

Requisito 6 de la SDD §9.6. El propietario respondió «Sí» a las dos.

- **Sobre P13 y GPC.** P13 dice que con GPC las peticiones de anuncio quedan pausadas. La SDD entiende que una respuesta explícita del lector prevalece sobre GPC también para los anuncios, como ya hacía con la medición (§6, paso 1). En el EEE, una cadena TC guardada cuenta como respuesta explícita: con GPC y sin `ctpv_consent`, los anuncios se reanudan según esa cadena y no se vuelve a preguntar de forma automática. Para la medición no cuenta: esa vista se registra como `'g'` hasta que el lector pulse «Preferencias» (asimetría aceptada).
- **Sobre P12 y el retroceso.** Si la 2b se revierte, el sitio vuelve al modo `null`: fuera del EEE, quien rechazó o envía GPC vuelve a recibir anuncios personalizados. El plazo de 30 días de P12 sigue contando desde la aprobación y no se reinicia. Si ya venció, el propietario decide entre volver a intentar la 2b o retirar el cargador (PR B).

## Técnicas (dueño de la SDD)

Para cambiarlas hay que abrir una solicitud en `cambios/`. Las que afectan al coste, la privacidad o la arquitectura se consultan con el propietario.

| # | Decisión | Motivo |
| --- | --- | --- |
| T1 | Detección de bots por User-Agent con la dependencia `isbot`. | Lista mantenida por la comunidad; una lista propia envejece. |
| T2 | Escritura directa en D1 con `waitUntil` de `cloudflare:workers`, sin Queue. | Con el volumen actual, una cola solo añade piezas. El patrón Queue de Linkzip queda como plan B. |
| T3 | Las personas se cuentan con el identificador consentido `ctpv_vid`, sin sal ni huella de IP. | Elimina la observación 1 de la primera auditoría (sal en KV) y cumple la invariante I-2. |
| T4 | Las cookies del lector las emite solo `/api/consentimiento`, con `fetch`. Nunca la respuesta de un beacon. | No se depende de que el navegador procese `Set-Cookie` en `sendBeacon`. Las cookies emitidas por el servidor evitan el límite de 7 días que Safari (ITP) aplica a las cookies creadas desde JavaScript. |
| T5 | La validez de una ruta se comprueba con `env.ASSETS` (HEAD → 200), memorizada por aislamiento. | Sin inventario que mantener; refleja exactamente lo publicado. |
| T6 | La lista de ASN de centros de datos excluye a Akamai, Cloudflare y Fastly. | Por esas redes sale iCloud Private Relay; incluirlas descartaría lectores reales. |
| T7 | Las ráfagas se descartan sin escribir; solo se registran en el log. | Proteger D1 ante abusos pesa más que contarlas. |
| T8 | Una sola migración inicial con el esquema completo, propiedad de la fase 1. | Evita choques entre fases paralelas (observación 8 de la segunda auditoría). |
| T9 | Ventana de cierre de 3 días: después, los resúmenes son inmutables. | Da margen a las vistas tardías y deja un histórico estable. |
| T10 | Las personas de semana y mes se calculan al cerrar el periodo. | Mantiene el histórico mensual de personas más allá de los 13 meses de eventos (observación 2 de la segunda auditoría). |
| T11 | Al retirar el consentimiento se anonimizan los eventos y se borra la persona. | Coherente con la retirada; el coste es mínimo. |
| T12 | Solo cuenta el host `cuidatuperroviejo.com`. | `www.` redirige por regla de zona y las vistas previas están apagadas. |

## Lista inicial de ASN de centros de datos (T6)

Fuente: asignaciones públicas de cada proveedor. Esta lista es solo el punto de partida: la fase 1 debe confirmar cada número antes de usarlo, y el dueño de la SDD revisa los cambios.

AWS 16509 y 14618 · Google 15169 y 396982 · Microsoft 8075 · DigitalOcean 14061 · Hetzner 24940 · OVH 16276 · Linode 63949 · Oracle 31898 · Vultr 20473 · Contabo 51167 · Alibaba 45102 · Tencent 132203 · Scaleway 12876 · Leaseweb 60781.
