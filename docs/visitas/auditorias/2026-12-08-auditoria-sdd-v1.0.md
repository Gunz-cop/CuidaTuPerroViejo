# Auditoría de la SDD del contador propio de visitas (v1.0)

- **Fecha:** 2026-12-08
- **Auditor:** Claude Code (auditoría independiente de la SDD)
- **Auditado:** `docs/visitas/SDD.md` v1.0, `decisiones.md`, `relevos/*.md`, `cambios/README.md`, `README.md`
- **Contrastado con:** `wrangler.jsonc`, `src/worker.ts`, `src/lib/admin/audience-archive.ts`, `src/lib/contact/security.ts`, `astro.config.mjs`, `package.json` y las dos auditorías del plan (`docs/admin/auditoria-contador-propio-plan*.md`).
- **Esfuerzo:** bajo. Se buscó lo que haría fallar o contradecirse a una sesión implementadora.

## Veredicto

**APTO con observaciones.** La SDD y los relevos de las fases 0b, 1 y 3 pueden entregarse. Las observaciones 1 y 2 deben corregirse en la SDD (1.0.1) **antes de que la fase 1 cree `0001_esquema.sql`**. Si no da tiempo, la sesión implementadora debe abrir una solicitud en `docs/visitas/cambios/` en cuanto llegue a ese punto, y no copiar el SQL tal cual.

## Bloqueantes

Ninguno que impida encargar el trabajo. Las observaciones 1 y 2 sí bloquean el **merge** de la fase 1 si no se resuelven.

## Observaciones

1. **Los CHECK de `clase`/`motivo` no hacen lo que pretenden con `motivo` NULL** (`SDD.md:89-90`). En SQLite, `NULL IN (...)` da NULL, `x = NULL` da NULL y un CHECK que vale NULL **pasa** (https://www.sqlite.org/lang_createtable.html#ckconst: «the constraint passes if the expression evaluates to NULL or non-zero»). Por eso se aceptan `clase='bot'` con `motivo` NULL y `clase='invalido'` con `motivo` NULL. Sí se rechazan `lector`+`ruta` y `invalido`+`ua`. **Resolver:** expresar las reglas sin que el NULL pase. Por ejemplo, con `IS` en ambos lados: `(clase = 'bot') IS (motivo IS NOT NULL AND motivo IN (...))`. También se puede usar un único `CHECK` con una tabla de pares válidos, incluida la regla `motivo IS NULL` para `lector` y `dueno`. Añadir a la fase 1 una prueba que demuestre que esas filas inválidas se rechazan.

2. **`scheduled` compuesto: el nombre `archiveRum` no existe y la firma tiene una trampa** (`SDD.md:307`). Hoy existe `scheduled(controller, env)`, que delega en `runArchiveSchedule(controller, env, transport = fetch)` (`audience-archive.ts:30-34`). El propio código avisa de que el tercer argumento nunca es `ExecutionContext` (`:29`). Si alguien lee `archiveRum(controller, env, ctx)` como `runArchiveSchedule`, pasa `ctx` como `transport` y rompe el archivo de RUM sin que se vea, porque `runArchiveSchedule` se traga sus errores (`:35-38`). En ese caso `allSettled` tampoco registraría nada. **Resolver:** nombrar la función real (`scheduled` de `audience-archive.ts`, importada con otro nombre) y llamarla con dos argumentos.

3. **La validación de ruta con `env.ASSETS.fetch` es viable, pero falta fijar los casos** (`SDD.md:198`). `ASSETS` es el binding declarado (`wrangler.jsonc:16`). Con `build.format: 'file'` y `trailingSlash: 'never'` (`astro.config.mjs:53-55`), `/ruta` se sirve como `/ruta.html`, con 200 y sin redirección, así que la normalización de §7 encaja. Con `not_found_handling: "404-page"`, lo inexistente devuelve 404 (https://developers.cloudflare.com/workers/static-assets/routing/). Huecos: (a) las rutas que solo sirve el Worker (páginas SSR fuera de `/admin` y `/api`, si las hay, o las del `agent-content` de `src/worker.ts:7`) darían 404 en `ASSETS` y contarían como `invalido`. La fase 1 debe listarlas o confirmar que no existen. (b) Un 3xx de `html_handling` debe tratarse como inválido o seguirse: la SDD dice «solo 200», y basta con que la prueba lo cubra. (c) La memoización sin caducidad conserva un 404 hasta que se recicla el aislamiento: en la práctica es aceptable, porque cada despliegue crea aislamientos nuevos, pero conviene dejarlo escrito.

4. **El *upsert* de §7.1 es válido y la derivación de `visita_nueva` funciona** (`SDD.md:221-232`). `INSERT … VALUES … ON CONFLICT DO UPDATE … RETURNING` y los parámetros `?NNN` son SQLite estándar (https://www.sqlite.org/lang_upsert.html, https://www.sqlite.org/lang_returning.html), y D1 los admite. En el `SET`, toda referencia a `personas.*` lee la fila **antigua**, así que la condición de 30 min y `MAX(personas.ultima_ts, ?2)` usan el valor anterior, como se pretende. `visita_nueva = (visita_inicio_ts = ?2)` da 1 en la inserción y en una visita nueva. Hay un falso positivo si dos eventos de la misma persona llegan en el mismo milisegundo; es despreciable. Matiz: con un evento desordenado (`?2 < ultima_ts`), `dia_ultima` retrocede y reinicia `vistas_dia`. Es aceptable, pero debe figurar junto a la imprecisión ya aceptada. Sin cambio obligatorio.

5. **Redacción ambigua del cron** (`SDD.md:314-315`). «Los 3 últimos días **cerrados**» puede leerse como `estado='cerrado'`, que son justo los que no se recalculan. La intención parece ser «los 3 últimos días ya terminados». Con esa lectura, el ciclo es coherente: un día o una semana se recalculan por última vez en la ejecución anterior a su cierre (fin + 3 días). **Resolver:** cambiar la palabra y precisar que, para semanas y meses, el «fin» es el último día local del periodo. Además, el paso 1 debe usar `ON CONFLICT … DO UPDATE … WHERE resumenes.estado = 'provisional'`; si no, el trigger de I-9 aborta la sentencia, y quizá el lote entero.

6. **Personas semanales/mensuales y purga: coherente.** Se cierran a los 3 días de terminar el periodo y los eventos duran 395 días, así que el cálculo al cierre siempre tiene datos (`SDD.md:316-318`). Esto resuelve la obs. 2 de la auditoría v2. Efecto colateral que conviene documentar: `personas_nuevas` depende de `personas.primera_ts`. Una persona inactiva más de 395 días, o que retiró el consentimiento, vuelve a contar como nueva.

7. **Privacidad: sin contradicciones.** En la fase 1 solo el dueño recibe una cookie (`ctpv_dueno`), y el relevo prohíbe `ctpv_vid` y el aviso (`fase-1-recoleccion.md`, «No hacer»). I-2 admite de forma explícita `hashIp` como clave efímera del límite (`SDD.md:29,189`). Ese es el mismo patrón que `affiliate-click.ts`. `ctpv_consent` es legible por JS y `ctpv_vid` es `HttpOnly`: resuelve la obs. 1 v2. La retirada borra `ctpv_vid`, anula `vid` en `eventos` y borra la fila de `personas`. GPC no muestra el aviso y aplica el rechazo. Las cookies sin `Domain` son correctas porque `www` redirige.

8. **Configuración nueva: viable.** `migrations_dir` es un ajuste de cada entrada de `d1_databases`, así que una segunda base con su propio directorio es válida (https://developers.cloudflare.com/d1/reference/migrations/). El `namespace_id` `1007` no choca con los existentes, del `1001` al `1006` (`wrangler.jsonc:53-60`). El periodo de 60 s está entre los admitidos. `isbot` no está en `package.json`. La SDD lo asigna a la fase 1 (T1), y el relevo exige leer antes `docs/migracion-stack/README.md`. Es correcto.

9. **No se verificó en ejecución que `waitUntil` de `cloudflare:workers` funcione en un endpoint de Astro 7.** La SDD lo fija, pero ninguna prueba del relevo de la fase 1 lo comprueba. **Resolver:** añadir al criterio 4 del relevo de la fase 1 que la fila aparece en D1 local después de responder el 204, con `wrangler dev`, no solo con mocks. Lo mismo vale para `Set-Cookie` desde endpoints de Astro: la fase 1 ya lo cubre con `ctpv_dueno` (criterio 6, Playwright).

10. **Relevos.** Los de las fases 0b, 1 y 3 se pueden ejecutar sin contexto previo. Tienen rama, alcance por sección, criterios verificables y un encargo para pegar. Exigen una solicitud de cambio en vez de improvisar. Los prerrequisitos del propietario (crear la base, aplicar las migraciones en remoto, guardar el secreto con «⌄ → Save») están antes del merge. La fase 3 queda en paralelo, con datos ficticios, y se fusiona después de la fase 1. La fase 2 queda bloqueada por I1. Hueco menor: el relevo de la fase 3 no dice qué hacer si la SDD 1.0.1 cambia el esquema mientras se trabaja en paralelo. Debe rebasarse y regenerar el D1 local desde `migrations-visitas/` de la fase 1, no desde una copia de §5.

## Estado de las observaciones de las auditorías del plan

| Auditoría | Obs. | Estado en la SDD v1.0 |
| --- | --- | --- |
| v1 | 1 sal diaria en KV | Resuelta: se eliminan la sal y los únicos anónimos (I-6). |
| v1 | 2 consentimiento ≠ monetización | Resuelta: §9 y I1. |
| v1 | 3 cookie del dueño | Resuelta: formato, HMAC, atributos, revocación y renovación (§8). |
| v1 | 4 visita y concurrencia | Resuelta: *upsert* de una sentencia, imprecisión aceptada (§7.1). |
| v1 | 5 idempotencia | Resuelta en lo esencial; falta el `WHERE` del `DO UPDATE` (obs. 5). |
| v1 | 6 convivencia con el cron de RUM | Parcial: hay `scheduled` compuesto, pero el nombre y la firma son erróneos (obs. 2). |
| v1 | 7 límite de ráfagas | Resuelta: binding de 60 s con clave efímera. |
| v1 | 8 orden de filtros | Resuelta: §7 fija el orden completo. |
| v1 | 9 ruta existente | Resuelta con `ASSETS` HEAD; casos abiertos en la obs. 3. |
| v1 | 12 CSP `connect-src` | Sin efecto: el endpoint es del mismo origen; no se comprobó si el CSP en modo report-only lo marcaría. |
| v1 | 14 contratos | Resuelta: JSON, tamaños, códigos y esquema. |
| v2 | 1 cookie legible | Resuelta (obs. 7). |
| v2 | 2 histórico de personas | Resuelta (obs. 6). |
| v2 | 3 políticas en la fase 1 | Resuelta (§4 y relevo de la fase 1). |
| v2 | 4 AdSense sin consentimiento | Declarada; I1 pregunta 7. |
| v2 | 5 huecos de I1 | Resuelta: preguntas 2 y 3 y un entregable fijo. |
| v2 | 6 datos efímeros | Resuelta: I-2. |
| v2 | 7 `waitUntil` | Fijado, pero sin prueba (obs. 9). |
| v2 | 8 paralelismo y migraciones | Resuelta: solo la fase 1 migra; la fase 1 hace los ajustes y el `scheduled`. |
| v2 | 9 retirada de Cloudflare | Resuelta: §12 y relevo de la fase 4 (no auditado a fondo). |
| v2 | 10 `isbot` | Resuelta (obs. 8). |
| v2 | 11 entorno de prueba | Resuelta: §7, paso 2. |
| v2 | 12 cifras absolutas y `seguridad-aplicada` | Resuelta: I-7 y §14. |

## No verificado

- El comportamiento real de `env.ASSETS.fetch` con `HEAD` en este despliegue, incluido si hay rutas servidas solo por el Worker fuera de `/api` y `/admin`.
- `waitUntil` de `cloudflare:workers` dentro de un endpoint de Astro 7 (sin ejecutar).
- Las secciones §6, §11 y §12 y los relevos de las fases 2 y 4 solo se revisaron por encima.
- Si el CSP en modo report-only informaría de la petición a `/api/visita`.
- No se ejecutó nada contra producción ni contra Cloudflare.
