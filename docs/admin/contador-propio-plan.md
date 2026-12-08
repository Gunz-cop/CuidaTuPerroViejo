# Contador propio de visitas: plan de ejecución (v2)

- **Fecha:** 2026-12-08.
- **Autor:** Claude Code (consultor, futuro dueño de la SDD).
- **Estado:** decisiones del propietario tomadas (§6). Pendiente de la segunda auditoría antes de escribir la SDD.
- **Historial:** la v1 obtuvo «APTO con observaciones» (`docs/admin/auditoria-contador-propio-plan.md`). La v2 incorpora las decisiones del propietario del 2026-12-08, que cambian el diseño: aviso de cookies, Cloudflare descartado y personas contadas con un identificador consentido. La §8 indica dónde queda resuelta cada observación de la primera auditoría.

Este plan no incluye implementación. Según `docs/metodologia-agentes.md`, implementan otras sesiones, Claude Code audita y es dueño de la SDD, y el propietario autoriza cada merge y cada operación en producción.

## 1. Por qué un contador propio

El escritorio actual (`/admin`, fases 1 y 2, archivos diario y mensual) lee Cloudflare Web Analytics (RUM) por GraphQL. **El propietario lo descarta** (2026-12-08): tiene datos, pero no sirven para saber cuántas personas llegan y si el sitio crece.

| Lo que pide el propietario | Lo que da Cloudflare RUM | Evidencia |
| --- | --- | --- |
| Datos reales, no estimados | En la pasada B1, 162 de 170 días tenían `sampleInterval > 1`, es decir, eran estimaciones por muestreo | `b1-pasada-seco.md` |
| Quitar bots | `bot: 0` apenas cambia el resultado. El panel dio lo mismo con y sin «Exclude Bots» | `investigacion-trafico-humano.md` §3; `TODO.md` |
| Cuántas personas | El esquema RUM no tiene visitantes únicos | `web-analytics-propuesta.md` |
| No contar sus propias visitas | Imposible con RUM | — |
| Ver hoy y ayer | «Hoy nunca entra», y el archivo diario espera al cierre del día más 48 h | `audiencia-fase-2.md`, `archivo-diario.md` |

La primera auditoría confirmó este diagnóstico (obs. 10).

## 2. Qué se quiere ver

- **Tarjetas:** Hoy (en curso), Ayer, Esta semana (lunes a domingo) y Este mes. Cada una muestra:
  - personas;
  - visitas;
  - páginas vistas;
  - comparación con el periodo equivalente anterior.
- **¿Crece el sitio?:**
  - gráfico diario de 30 o 90 días con una línea de «últimos 7 días»;
  - gráfico mensual con todo el histórico;
  - últimos 28 días frente a los 28 anteriores;
  - mes hasta hoy frente al mismo tramo del mes anterior.
- **Quién y desde dónde:**
  - personas nuevas frente a recurrentes;
  - país;
  - tipo de dispositivo (móvil, tableta, escritorio) y navegador;
  - procedencia (Google, directo, redes, otros);
  - páginas más vistas.
- **Transparencia:**
  - porcentaje de aceptación del aviso de cookies;
  - páginas vistas descartadas como bot, por motivo;
  - visitas tuyas excluidas.
- **Ajustes:** navegadores marcados como «del dueño» e IPs excluidas.

Queda fuera de este alcance, para una fase posterior: tiempo de lectura, uso de las herramientas, clics afiliados por cada 100 vistas, entorno de laboratorio y exportación a CSV.

## 3. Consentimiento y qué se cuenta

Decisión del propietario: **un aviso de cookies como el de cualquier sitio**. Quien rechaza no recibe ninguna cookie.

| Situación del lector | Qué se guarda | Qué aporta al panel |
| --- | --- | --- |
| **Acepta** | Cookie propia `ctpv_vid` con un identificador aleatorio que no deriva de la IP ni del navegador. Dura 13 meses. | Personas (día, semana y mes), visitas, nuevas frente a recurrentes y páginas vistas |
| **Rechaza** o **no ha respondido** | Ninguna cookie ni identificador, y ninguna huella de IP o User-Agent. Solo una página vista anónima (ruta, país, tipo de dispositivo, procedencia) | Páginas vistas totales |
| **Marca Global Privacy Control** | Se trata como si hubiera rechazado | Páginas vistas totales |

Consecuencias que el panel debe explicar:

- **«Personas» solo incluye a quienes aceptaron.** Se mostrará siempre junto al porcentaje de aceptación. No se extrapola: el panel no estima personas a partir de las páginas vistas anónimas.
- **Las páginas vistas cuentan a todos** (quienes aceptan y quienes no) tras quitar bots y tus visitas.
- **No hay sal diaria ni huella de IP.** Al tener un identificador consentido, desaparece el problema de la sal en KV (primera auditoría, obs. 1).
- **Riesgo residual que el propietario asume:** la página vista anónima se envía con JavaScript aunque el lector rechace. Algunas lecturas estrictas de la normativa europea consideran que esa petición ya es un acceso al dispositivo. No contiene ningún dato que identifique a la persona, y la política lo dirá con claridad.

### Un solo aviso, también para AdSense

`BaseLayout.astro` ya carga `adsbygoogle.js` en todas las páginas, pero la política de privacidad dice que «no se sirven anuncios» y no hay aviso. El aviso nuevo cubre dos categorías: **medición** (contador propio) y **publicidad** (AdSense). Las dos opciones, «Aceptar» y «Rechazar», tienen la misma prominencia, y desde el pie de página se puede cambiar la elección.

Antes de construir el aviso hace falta la **investigación I1** (§5, fase 0b):

- si AdSense exige una CMP certificada por Google (TCF) para los visitantes del EEE, el Reino Unido y Suiza;
- si el script de AdSense puede esperar al consentimiento sin romper la verificación del sitio en AdSense;
- cómo se aplica el modo de consentimiento de Google;
- qué cookies pone AdSense hoy.

Si I1 concluye que hace falta la CMP de Google en el EEE, el principio sigue siendo **un solo aviso por visitante**. El dueño de la SDD propondrá cómo conseguirlo y lo consultará con el propietario antes de cambiar la SDD.

## 4. Arquitectura

### 4.1 Navegador

- **Medición:** un script propio pequeño (unos 2 KB), procesado por Astro y no inline, cargado en `BaseLayout.astro`. Cuando la página está visible envía `navigator.sendBeacon('/api/visita', …)`.
- **Aviso:** un componente propio con dos botones. La respuesta se envía a `/api/consentimiento`, que guarda la elección.
- **Cookies emitidas por el servidor:** la cookie de consentimiento y `ctpv_vid` las emite el Worker con `Set-Cookie`, no `document.cookie`. Safari (ITP) limita a 7 días las cookies creadas desde JavaScript; con cookies de servidor en el mismo host no debería aplicarse ese límite, pero queda por verificar en el iPhone.
- **Casos que no envían nada:** `navigator.webdriver` activo, página en *prerender* (se espera a `prerenderingchange`) o página que nunca llega a estar visible.
- **Si algo falla,** el lector no lo nota: la navegación sigue igual. Es el mismo patrón que `affiliate-click.ts` en este sitio y que el registro de clics de Linkzip.

### 4.2 Servidor (`/api/visita`)

Orden de filtros. Cada descarte suma a un contador por motivo y día.

1. Petición del mismo origen, cuerpo pequeño y JSON válido.
2. La ruta debe estar en el inventario generado en el build. Se normalizan la barra final, `www.` y los parámetros (el contrato se fija en la SDD).
3. **Entorno:** solo `cuidatuperroviejo.com` y `www.` cuentan como producción. Las vistas previas y el entorno local quedan como «prueba».
4. **Dueño:** si el navegador tiene una marca válida y no revocada, o la IP está en la lista, se guarda como «del dueño» y no como visita.
5. **Bots por User-Agent:** se detectan con la dependencia `isbot` (decisión del dueño de la SDD). Como en Linkzip, se guardan marcados como bot en vez de borrarse, para poder mostrar cuántos hubo.
6. **Centros de datos:** si `request.cf.asn` coincide con una lista versionada de nubes (AWS, Google Cloud, Azure, DigitalOcean, Hetzner, OVH y otras), la vista se marca como bot por motivo «centro de datos». `asn` y `asOrganization` existen en todos los planes según la documentación de Cloudflare. `botManagement` no está disponible en esta zona.
7. **Ráfagas:** con el binding de límite de peticiones (periodos de 10 o 60 s, por ubicación) y un tope de páginas por persona y día.
8. Solo entonces se guarda la vista. Si hay consentimiento, también se actualiza la visita de esa persona.

**Escritura:** directa en D1 dentro de `ctx.waitUntil`, respondiendo 204 enseguida. Con el volumen actual no compensa una cola. Si el volumen lo pide, el patrón de Linkzip (Queue con un consumidor que escribe por lotes) está probado y se añadiría con un cambio de la SDD.

### 4.3 Exclusión de tus visitas

**A. Marca de navegador (principal).**

- En `/admin/visitas/ajustes`, protegida por Cloudflare Access, el botón «No contar este navegador» emite una cookie firmada con HMAC.
- La cookie lleva `Path=/`, `HttpOnly`, `Secure`, `SameSite=Lax` y un nombre de dispositivo («iPhone Safari», «Aorus Chrome»).
- Dura 400 días (el máximo que admite Chrome) y se renueva cada vez que entras al panel.
- Puedes revocar cualquier marca desde la misma página. Una marca revocada deja de servir en menos de 5 minutos, porque la lista se guarda en caché.
- Hay que marcar **cada navegador** por separado: Safari y Chrome del iPhone, y los navegadores de la laptop.

**B. IPs (respaldo).**

- La misma página muestra «Tu IP actual» con un botón para excluirla, y una lista editable con fecha y nota.
- IPv4 se compara exacta e IPv6 por prefijo /64. La lista se guarda en caché igual que las marcas.
- El panel advierte que la IP de los datos móviles se comparte con otros clientes y que no conviene excluirla.

**C. Comprobación.** El panel muestra «tus vistas excluidas hoy», de modo que puedes navegar el sitio y ver que el número sube. Tus vistas se guardan aparte para poder auditar.

### 4.4 Datos

Base D1 nueva `cuidatuperroviejo-visitas` (decisión del propietario). La SDD fija los nombres finales, las columnas y los índices.

| Tabla | Contenido | Retención |
| --- | --- | --- |
| Eventos | Una fila por página vista: instante, día local, ruta, procedencia, país, dispositivo, navegador, clase (persona / anónimo / bot y motivo / dueño) e identificador de persona si aceptó | 13 meses |
| Personas | Identificador, primera y última vista y visita en curso. Se actualiza con una sola sentencia `UPSERT … RETURNING` (primera auditoría, obs. 4) | 13 meses desde la última vista |
| Resúmenes diarios y desgloses | Personas, visitas, páginas vistas, aceptación, descartes y desgloses por ruta, procedencia, país y dispositivo | Para siempre |
| Ajustes | Marcas de navegador e IPs del dueño | Mientras estén activas |

**Definiciones:**

- **Día:** día natural de `America/Costa_Rica`, de 06:00 a 06:00 UTC.
- **Día de un evento:** el del instante en que se recibe.
- **Visita:** serie de páginas vistas de la misma persona sin pausas de más de 30 minutos, o que empieza con una procedencia externa.

**Cron:** el `0 8 * * *` existente. Recalcula el resumen del día anterior desde la tabla de eventos (idempotente, con reemplazo) y después purga lo que supere la retención. Las vistas que llegan tarde vuelven a entrar en la siguiente ejecución, porque el cron recalcula los últimos 3 días.

**Coste:** con Workers Paid, el volumen actual queda muy por debajo de lo incluido en el plan. Esto se verificará en la fase 1.

### 4.5 Panel

`/admin/visitas` pasa a ser el panel de audiencia. La portada `/admin` muestra arriba las cuatro tarjetas y enlaza al detalle. El estilo es el del panel actual: crema y verde, modo oscuro, gráficos SVG generados en el servidor y ninguna librería nueva de gráficos. Se toman como referencia `StatCard`, `BarList` y la serie diaria de Linkzip (`src/components/dashboard/`, `src/lib/dashboardStats.ts`).

**Histórico:** la serie propia empieza el día de la activación. No se mezcla con la de Cloudflare.

## 5. Fases y relevos

Cada fase sigue la vía normal: rama propia, PR con evidencias, auditoría independiente contra la SDD y autorización del merge. Las migraciones, la base nueva y los secretos se preparan **antes** del merge. Cada fase tendrá su relevo en `docs/visitas/relevos/`.

| Fase | Contenido | Depende de | Puede ir en paralelo con |
| --- | --- | --- | --- |
| **0a. SDD** | Claude Code escribe la SDD a partir de este plan, una vez aprobado por la segunda auditoría | Segunda auditoría | 0b |
| **0b. Investigación I1** | AdSense y consentimiento (§3). Solo lectura y documentación | — | 0a |
| **1. Recolección anónima y dueño** | Base nueva, `/api/visita`, script, filtros de bots, marca del dueño, IPs, inventario de rutas y contador mínimo «Hoy». Sin cookies para lectores: todo se cuenta como anónimo hasta la fase 2 | SDD | 3 (con datos de prueba) |
| **2. Aviso y personas** | Aviso de cookies, `/api/consentimiento`, `ctpv_vid`, personas y visitas, políticas de privacidad y cookies, AdSense según I1 | SDD, I1, fase 1 | 3 |
| **3. Panel** | `/admin/visitas`, tarjetas, gráficos, desgloses, ajustes y cron de resúmenes | SDD (esquema) | 1 y 2 |
| **4. Retirada de Cloudflare** | Cuando el panel nuevo funcione: quitar tarjetas, código RUM, su cron y el secreto `CF_ANALYTICS_TOKEN` (procedimiento escrito). Las tablas 0005 y 0006 quedan sin uso por un tiempo | Fases 1 a 3 en producción | — |
| **5. Más adelante** | Tiempo de lectura, herramientas, clics por cada 100 vistas, laboratorio, CSV | — | — |

**Validación** tras las fases 1 y 2: comparar la **tendencia** de páginas vistas con los clics de Search Console. No hay que buscar cifras iguales, sino curvas que suban y bajen juntas. Hay que revisar también los descartes por motivo, por ejemplo por si «centro de datos» se está llevando a usuarios de VPN o de iCloud Private Relay.

**Prerrequisitos del propietario** (en el orden de cada fase):

1. Crear la base D1.
2. Aplicar las migraciones en remoto.
3. Guardar el secreto HMAC con «⌄ → Save», nunca con «Add variable and deploy».
4. Después del despliegue, marcar sus navegadores y la IP de casa.

## 6. Decisiones del propietario (2026-12-08)

Todas aceptadas tal como se recomendaron.

| # | Decisión |
| --- | --- |
| P1 | Cloudflare RUM se descarta. Solo panel nuevo. Su código, cron y secreto se retiran en la fase 4 |
| P2 | Aviso de cookies. Quien rechaza no recibe cookies; su página vista se cuenta anónima |
| P3 | Un solo aviso para la medición y AdSense, con «Aceptar» y «Rechazar» igual de visibles, sujeto a I1 |
| P4 | Cookie de persona de 13 meses; luego se vuelve a preguntar |
| P5 | Exclusión del dueño por marca de navegador, IP de casa y contador de excluidas |
| P6 | Semana de lunes a domingo; «últimos 7 días» en el gráfico |
| P7 | Descartar centros de datos (ASN de nubes), con contador visible |
| P8 | Base D1 nueva `cuidatuperroviejo-visitas` |
| P9 | Detalle 13 meses; resúmenes diarios para siempre |
| P10 | Global Privacy Control cuenta como rechazo |

## 7. Riesgos

- **Bloqueadores de anuncios:** pueden bloquear el script, así que el contador quedará algo por debajo del tráfico real. No se disfraza el endpoint.
- **Bots que ejecutan JavaScript desde IPs residenciales:** algunos pasarán el filtro. Por eso se muestran los descartes y se aplica el tope diario por persona.
- **Personas solo de quienes aceptan:** el número absoluto subestima. La tendencia y el porcentaje de aceptación son lo que se interpreta.
- **Riesgo legal residual** de la vista anónima de quien rechaza (§3) y el pendiente de AdSense (I1).
- **Fallos de escritura en D1:** se registran y la respuesta sigue siendo 204. El lector no se entera.
- **Tus visitas sin marca** (modo privado, navegadores dentro de apps): la IP de casa sirve de respaldo, y el contador de excluidas permite detectarlo.

## 8. Observaciones de la primera auditoría: dónde quedan

| Obs. | Estado |
| --- | --- |
| 1 Sal en KV | **Desaparece**: no hay sal. Las personas se cuentan por el identificador consentido (§3) |
| 2 Consentimiento | **Resuelta** por la decisión P2, con aviso, y el riesgo residual declarado (§3) |
| 3 Cookie del dueño | `Path=/`, atributos, duración y revocación fijados (§4.3). Formato exacto y `Domain`: en la SDD |
| 4 Concurrencia de visita | `UPSERT … RETURNING` (§4.4). Sentencia exacta: en la SDD |
| 5 Idempotencia | Recalcular desde eventos, día de recepción y repaso de 3 días (§4.4) |
| 6 `scheduled` compuesto | En la SDD: tareas aisladas con `Promise.allSettled` y pruebas. Desaparece al retirar RUM en la fase 4 |
| 7 Límite de ráfagas | Periodos de 10 o 60 s y por ubicación (§4.2). Clave y binding: en la SDD; cambia `wrangler.jsonc` |
| 8 IPs del dueño | IPv4 exacta, IPv6 /64 y caché de 5 minutos (§4.3). Se retira la detección automática de «IP móvil»: solo se advierte |
| 9 Ruta válida | Inventario del build y normalización (§4.2). Contrato: en la SDD |
| 11 Lista de ASN | Versionada en `src/lib/`, con dueño (la SDD) y pruebas; riesgo de VPN y Private Relay declarado (§5) |
| 12 CSP | Script propio no inline. Criterio de aceptación en la SDD |
| 13 Metodología | Cada fase actualiza `docs/seguridad-aplicada.md`. La base y los bindings nuevos cambian `wrangler.jsonc` |
| 14 Contratos | Son el contenido de la SDD: JSON de los endpoints, SQL, criterios de aceptación, `www` y regla de dispositivo |

## 9. Lecturas para quien implemente

- **Proyecto:** `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/seguridad-aplicada.md` (§4b), la SDD y el relevo de su fase.
- **Código de este sitio:** `src/pages/api/affiliate-click.ts`, `src/lib/admin/access.ts`, `src/worker.ts` y `src/components/AdminEvolution.astro`.
- **Configuración:** `wrangler.jsonc` y `docs/migracion-stack/README.md`.
- **Referencia en Linkzip** (`Gunz-cop/linkzip.uk`): `src/lib/analytics.ts`, `src/lib/dashboardStats.ts`, `src/components/dashboard/` y `clicks-consumer/index.ts`.
