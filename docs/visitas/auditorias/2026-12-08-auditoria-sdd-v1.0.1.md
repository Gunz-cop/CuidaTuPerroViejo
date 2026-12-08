# Auditoría de la SDD del contador propio de visitas (v1.0.1)

- **Fecha:** 2026-12-08
- **Auditor:** Claude Code (auditoría independiente de la SDD 1.0.1)
- **Auditado:** `docs/visitas/SDD.md` 1.0.1 (§1–§15), `decisiones.md`, `relevos/*.md` (0b, 1, 2, 3, 4), `cambios/README.md`, `README.md`.
- **Contrastado con:** `wrangler.jsonc`, `astro.config.mjs`, `src/worker.ts`, `src/lib/admin/audience-archive.ts`, `src/lib/admin/access.ts`, `src/pages/api/affiliate-click.ts`, `src/lib/affiliate/clicks.ts`, `src/lib/contact/security.ts`, `src/lib/request-origin.ts`, `src/lib/admin/google-domains.ts`, `src/layouts/BaseLayout.astro`, `src/pages/politica-de-*.astro`, `public/_headers`, `package.json`, `migrations/`, `/home/user/linkzip.uk/src/lib/analytics.ts`, la auditoría de la v1.0 y `docs/seguridad-aplicada.md` §1, §4 y §4b.
- **Pruebas ejecutadas:** SQLite 3.53.1 local (`python3 -c "import sqlite3"`). Se extrajeron los bloques SQL de la SDD tal cual: el esquema de §5 crea las tablas sin errores, y se probaron los CHECK, el *upsert* de §7.1 y un *upsert* de resúmenes con el `WHERE` de §10.

## Veredicto

**APTO con observaciones.**

- **Relevos 0b y 3:** se pueden entregar ya.
- **Relevo 1:** se puede entregar después de corregir C1 e I1, que son dos líneas del propio relevo. Si no da tiempo, la sesión implementadora debe seguir la SDD §10 y no el criterio 7.
- **Fusionar la fase 1:** F1 y F2 deben quedar resueltos en la SDD (1.0.2) o mediante una solicitud de cambio aceptada antes de **fusionar** la fase 1, porque fijan qué filas escribe el cron.
- **SDD en `main`:** se puede fusionar.
- **Correcciones de la v1.0.1:** son correctas. No introducen errores de SQL.

## 1. Problemas de fondo

- **F1 · El cron no se recupera si deja de ejecutarse más de 3 días** (`SDD.md:329-330`). Gravedad: **media**.
  - El paso 1 solo recalcula los 3 últimos días y los periodos que los contienen.
  - El paso 2 cierra cualquier periodo cuyo fin más 3 días ya pasó.
  - Si el cron falla 4 días seguidos (despliegue roto, error de D1 o binding ausente), los días perdidos no llegan a tener fila en `resumenes`, aunque sus `eventos` sigan existiendo 395 días.
  - Una semana o un mes que contenga esos días se cerraría con datos incompletos y, por I-9, ya no se puede corregir.
  - El histórico «para siempre» (P9) queda con huecos permanentes que el panel no distingue de un día sin tráfico.
  - **Resolver:** que el cron calcule todo día o periodo que aún no tenga resumen y cuyos eventos sigan disponibles, y que no cierre un periodo sin resumen completo. También hay que decir cómo lo muestra el panel (I-4).
- **F2 · No se define la fila de un periodo sin eventos** (`SDD.md:329`, `:31`). Gravedad: **media**.
  - El `INSERT … SELECT` agregado no produce filas para un día sin eventos.
  - El panel no puede distinguir entre «0 vistas» y «no calculado», que es justo lo que I-4 pretende separar.
  - **Resolver:** fijar que el cron escribe una fila con ceros para cada día que procesa, y que la ausencia de fila se muestra como «No disponible».
- **F3 · Personas, visitas y aceptación no tienen sentido antes de la fase 2** (`SDD.md:50`, `:121`, `:174`, `:353-358`; `relevos/fase-3-panel.md:7`). Gravedad: **media**.
  - En la fase 1 solo existen `consent` igual a `n` o `g`. La aceptación de §3 vale entonces `0 / vistas_g`, es decir, **0 %**, o 0/0 si no hay GPC.
  - Personas y visitas valen siempre 0.
  - La fase 3 se fusiona tras la fase 1 y probablemente antes que la 2. Durante ese periodo, el panel mostraría «0 personas, 0 visitas, 0 % de aceptación» como datos reales, lo que contradice el espíritu de I-4 e I-6.
  - **Resolver:** definir en §11 cómo se muestran estas métricas mientras no exista el aviso (por ejemplo, «No disponible hasta activar el aviso»), qué ocurre con el denominador 0, y si `'g'` cuenta en él antes de que exista la opción de aceptar.
- **F4 · Bots que ejecutan JavaScript desde IP residenciales** (`SDD.md:207-213`). Gravedad: **baja**.
  - Un navegador automatizado con `navigator.webdriver` falso, un User-Agent normal y un ASN residencial cuenta como lector.
  - Las vistas anónimas no tienen tope por persona: solo el límite de 60 por minuto y por IP, que además descarta sin dejar rastro en D1 (T7).
  - Es un límite aceptable del diseño, pero el objetivo «sin bots» (`SDD.md:18`) debería declararse como «sin bots identificables» en §1, junto con el contador de ráfagas solo en el log.
- **F5 · «Saber si el sitio es rentable» no se cubre** (`SDD.md:24`; `TODO.md:21`). Gravedad: **baja**.
  - Los clics afiliados por cada 100 vistas están fuera de alcance, y AdSense no sirve anuncios (`politica-de-privacidad.astro:28`).
  - El panel responde «¿crece?», pero no «¿es rentable?».
  - Es correcto declararlo fuera de alcance. Conviene dejarlo anotado en `TODO.md` para que no se pierda.

## 2. Contradicciones

- **C1 · El relevo de la fase 1 conserva `archiveRum`** (`relevos/fase-1-recoleccion.md:62` frente a `SDD.md:319-322` y `relevos/fase-1-recoleccion.md:66`). Gravedad: **media**.
  - El criterio 7 dice «el fallo de `archiveRum` no impide `visitasCron`», pero la v1.0.1 eliminó ese nombre precisamente por la obs. 2.
  - Un implementador puede crear una función `archiveRum` nueva, o buscarla y no encontrarla.
  - **Resolver:** sustituirlo por `scheduledRum` (el `scheduled` de `audience-archive.ts`).
- **C2 · Tope de `motivo` y orden de filtros frente a «Vistas tuyas excluidas hoy»** (`SDD.md:194-207`, `:281`). Gravedad: **baja**.
  - La ruta (paso 4) se evalúa antes que el dueño (paso 5). Por eso, una vista del propietario a una ruta inexistente, incluida la página 404 que carga `BaseLayout` (`src/pages/404.astro`), se guarda como `invalido` y no como `dueno`.
  - El contador «Vistas tuyas excluidas hoy» del relevo de la fase 1 (paso 2 de «Después del despliegue») cuenta menos de lo que dice.
  - **Resolver:** aceptarlo y documentarlo, o adelantar la comprobación del dueño.
- **C3 · Regla de Linkzip frente al CHECK de `dispositivo`** (`SDD.md:82`, `:219`; `/home/user/linkzip.uk/src/lib/analytics.ts:12-22`). Gravedad: **baja**.
  - `parseDeviceType` devuelve `tablet`, `mobile` o `desktop`, y nunca un valor equivalente a «otro»: todo lo que no reconoce acaba en `desktop`.
  - La SDD dice que «lo que no encaje va a `'otro'`» y además exige etiquetas en español.
  - **Resolver:** precisar la traducción y en qué caso se llega a `'otro'`. Por ejemplo, ¿un User-Agent vacío? Ese caso ya es un bot en el paso 6.

No se encontraron contradicciones con el código en estos puntos:

- `guardAdmin(request, env, options)` (`access.ts:63`);
- `privateHeaders` (`access.ts:6-10`);
- `isSameOrigin(request)` (`request-origin.ts:8`);
- `hashIp(ip, salt)` (`security.ts:1`);
- `timingSafeEqual` (`security.ts:22`);
- `countryFromRequest`, que devuelve `XX` y `T1` (`clicks.ts:72-87`);
- `googleDomains` (`google-domains.ts:2`);
- `ASSETS`, `run_worker_first` y `not_found_handling` (`wrangler.jsonc:15-20`);
- `format: 'file'` y `trailingSlash: 'never'` (`astro.config.mjs:53-55`);
- el cron `0 8 * * *` (`wrangler.jsonc:38`);
- los `namespace_id` 1001 a 1006 (`wrangler.jsonc:53-60`);
- `www` con un 301 (`seguridad-aplicada.md:28`).

## 3. Incoherencias

- **I1 · Versión equivocada en los relevos.** Gravedad: **baja**.
  - `relevos/fase-1-recoleccion.md:6` dice que la fase 1 se audita «contra `docs/visitas/SDD.md` v1.0».
  - `relevos/fase-3-panel.md:7` dice «en cuanto la SDD v1.0 esté publicada».
  - `relevos/fase-2-aviso-personas.md:18` dice «Alcance estable (SDD v1.0)».
  - La versión vigente es la 1.0.1.
  - **Resolver:** citar 1.0.1, o «la versión vigente».
- **I2 · Referencia rota a una sección.** `SDD.md:67` remite la retirada de RUM a «Procedimiento §11», pero esa retirada está en la §12 (`SDD.md:377`), y la §11 es el panel. Gravedad: **baja**.
- **I3 · El «fin» del periodo sigue sin definirse** (`SDD.md:330`). La obs. 5 de la v1.0 pedía precisar que el «fin» de una semana o un mes es su último día local. La v1.0.1 corrigió los días que se recalculan, pero no esta definición. Gravedad: **baja**.
  - Con la lectura «fin = 00:00 del día siguiente», una semana se cierra el jueves.
  - Con la lectura «fin = 00:00 del domingo», se cierra el miércoles.
  - Las dos lecturas son seguras, porque la última vez que se recalcula ya incluye el domingo. Aun así, las pruebas de la fase 1 necesitan una respuesta única.
- **I4 · El historial no registra las obs. 9 y 10** (`SDD.md:419`). Gravedad: **baja**.
  - El historial solo enumera las obs. 1 a 6.
  - Las obs. 9 y 10 se resolvieron en los relevos: el criterio 10 de la fase 1 y el párrafo de paralelismo de la fase 3.
  - `README.md:17` dice «observaciones ya incorporadas» sin precisarlo.
  - **Resolver:** anotarlo, para que la trazabilidad no dependa de comparar archivos.
- **I5 · `primera_ts` no baja con un evento desordenado** (`SDD.md:231-238`, prueba local). Gravedad: **baja**.
  - Con `?2` menor que `primera_ts`, el `SET` no modifica `primera_ts`. La prueba con ts=100 después de ts=1000 devolvió `primera_ts=1000`.
  - Además, `vistas_dia` se reinicia y `dia_ultima` retrocede.
  - La §7.1 solo declara el efecto sobre el tope de 300. Debe declarar también el efecto sobre `primera_ts`, y por tanto sobre `personas_nuevas`, o usar `MIN`.
- **I6 · Bytes frente a caracteres, y sal ausente** (`SDD.md:176`, `:193`). Gravedad: **baja**.
  - La referencia `affiliate-click.ts:29` mide `text.length` (caracteres), mientras que la SDD habla de 512 **bytes**.
  - Si `CONTACT_IP_HASH_SALT` falta, la clave pasa a ser `"undefined:visita"`. La referencia usa un valor por defecto en ese caso (`affiliate-click.ts:44`).
  - La SDD debe fijar ambos puntos.
  - Además, `r` no se recorta en el navegador (`SDD.md:182`): una ruta muy larga da 413 en lugar de `invalido`.
- **I7 · «13 meses» frente a días** (`decisiones.md` P4 y P9, `SDD.md:303` y `:331`, `relevos/fase-3-panel.md:52`). Gravedad: **baja**.
  - 395 días y 400 días aparecen como equivalentes de «13 meses».
  - Las cifras son correctas: 395 × 86 400 = 34 128 000 y 400 × 86 400 = 34 560 000, el máximo de Chrome.
  - Sin embargo, el relevo de la fase 3 usa ≈ 400 días como volumen de prueba, cuando los eventos duran 395. Es inocuo, pero conviene alinearlo.
- **I8 · El `INSERT … SELECT … ON CONFLICT` necesita un `WHERE`** (`SDD.md:329`). Gravedad: **baja**.
  - En SQLite, un `INSERT … SELECT` sin `WHERE` seguido de `ON CONFLICT` da `near "DO": syntax error`. Se reprodujo en local; el problema está documentado en https://www.sqlite.org/lang_upsert.html, en el apartado «Parsing Ambiguity».
  - La SDD no lo menciona. Es fácil de resolver con `WHERE true`, pero conviene que figure, como el resto de las trampas que la §10 ya avisa.
- **I9 · `README.md:27` dice que `auditorias/` «se crea con el primero» (PR)**, pero ya existe y contiene auditorías de la SDD, no de PR. Gravedad: **baja**.

## 4. Bloqueantes

- **B1 · Merge de la fase 1:** F1 y F2. El comportamiento del cron ante días perdidos y periodos vacíos tiene que quedar fijado antes de que se escriban resúmenes que I-9 hace inmutables. Si la fase 1 llega antes que la SDD 1.0.2, debe abrir una solicitud en `cambios/`.
- **B2 · Entrega del relevo 1:** C1 e I1. Son correcciones de una línea. El relevo no debe entregarse con un nombre de función que la SDD retiró a propósito.
- **B3 · Merge de la fase 3:** F3. Se necesita una regla de presentación de personas, visitas y aceptación sin datos de consentimiento. No bloquea la **entrega** del relevo 3, porque la sesión puede abrir una solicitud de cambio.
- **Relevo 0b:** ningún bloqueante. Se revisaron las preguntas, las fuentes de partida, el entregable, la rama, el hecho de que sea de solo lectura y la coherencia con §9 y P3.

## Estado de las observaciones de la auditoría de la v1.0

| Obs. | Estado en la v1.0.1 |
| --- | --- |
| 1 CHECK NULL | **Resuelta.** El `CASE` con `COALESCE` es SQL válido. En SQLite local se rechazan `bot` sin motivo, `invalido` sin motivo, `lector`+`ruta`, `bot`+`ruta` y `dueno`+`ua`. Se aceptan `bot`+`ua`, `invalido`+`ruta`, `lector` y `dueno` sin motivo. El segundo CHECK rechaza un `vid` con `consent` distinto de `'a'` o con una clase distinta de `lector`. El relevo de la fase 1 añade la prueba (criterio 9). |
| 2 `scheduled` | **Resuelta en la SDD.** `scheduled(controller, env)` coincide con `audience-archive.ts:30-32`, y el aviso sobre `ctx` coincide con `:29`. El relevo de la fase 1 añade el criterio 11. Queda C1 en el criterio 7. |
| 3 rutas | **Resuelta.** Se añadieron `RUTAS_WORKER` (vacía), el tratamiento del 3xx y la caducidad de 10 minutos. `agent-content` excluye `/api` y `/admin` y solo negocia `Accept`, sobre rutas que ya existen (`src/lib/agent-content/runtime.ts:490-502`). |
| 4 desorden | **Resuelta** para `vistas_dia`. Queda I5 (`primera_ts`). |
| 5 cron | **Resuelta en parte.** Se corrigieron los días y el `WHERE`. La prueba confirmó que, con el `WHERE`, el resumen cerrado queda intacto y el provisional se actualiza, y que sin el `WHERE` se produce `resumen cerrado` (ABORT). El cierre `provisional → cerrado` se permite. Falta precisar el «fin» (I3). |
| 6 `personas_nuevas` | **Resuelta** (`SDD.md:336`). |
| 9 `waitUntil` | **Resuelta en el relevo** (fase 1, criterio 10). No figura en el historial (I4). |
| 10 relevo de la fase 3 | **Resuelta** (`fase-3-panel.md:7`). No figura en el historial (I4). |
| 7, 8 | Eran observaciones sin cambio obligatorio. Siguen válidas. |

## No verificado

- El comportamiento real de `env.ASSETS.fetch` con `HEAD` en producción y en `wrangler dev` (si devuelve 200 sin cuerpo y si `html_handling` redirige `/index`).
- `waitUntil` de `cloudflare:workers` dentro de un endpoint de Astro 7 (sin ejecutar).
- La `ON CONFLICT … DO UPDATE … WHERE` y el trigger con `RAISE(ABORT)` en **D1**: solo se probaron en SQLite 3.53.1 local.
- Si `sendBeacon` envía `Origin` en todos los navegadores objetivo (Safari de iOS incluido); depende de eso `isSameOrigin` (`request-origin.ts:15-18`).
- Los números de ASN de `decisiones.md` y si el CSP en modo Report-Only informa de `/api/visita`.
- Los relevos de las fases 2 y 4 y la §12 se revisaron solo en cuanto a coherencia. No se verificaron contra Cloudflare.
- No se ejecutó nada contra producción ni contra Cloudflare.
