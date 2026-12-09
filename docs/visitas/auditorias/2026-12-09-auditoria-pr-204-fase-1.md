# Auditoría del PR #204 · Fase 1 del contador propio (recolección)

| | |
| --- | --- |
| PR | [#204](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/204), rama `feature/visitas-fase-1`, commit `d1d8841` |
| Contra | SDD 1.0.2 y relevo `relevos/fase-1-recoleccion.md` |
| Auditor | Claude Code, dueño de la SDD. No implementó la fase 1 y no corrige su código |
| Fecha | 2026-12-09 |
| Veredicto | **NO APTO para merge**: un bloqueante (B1). Lo demás es apto. Tras corregir B1, F2 e I3, basta una verificación limitada a esos puntos |

## Qué se revisó

- **Código del PR.**
  - Esquema: `migrations-visitas/0001_esquema.sql`.
  - Endpoint: `src/pages/api/visita.ts`.
  - Lógica en `src/lib/visitas/`: `visita.ts`, `clasificar.ts`, `rutas.ts`, `dueno.ts`, `ajustes.ts`, `cron.ts`, `dia.ts`, `scheduled.ts`, `config.ts` y `asn-centros-datos.ts`.
  - Script del navegador: `src/scripts/visitas.ts`.
  - Endpoints y página de administración: `src/pages/api/admin/visitas/{dispositivos,ips}.ts` y `src/pages/admin/visitas/ajustes.astro`.
  - Las cinco páginas `/admin*` con `renovarMarcaAdmin`.
  - Configuración y arranque: `src/worker.ts`, `astro.config.mjs`, `wrangler.jsonc`, `package.json` y `BaseLayout.astro`.
  - Políticas de privacidad y cookies, y `docs/seguridad-aplicada.md`.
  - Las cuatro capturas de `docs/visitas/capturas-fase-1/`.
- **Ejecutado aquí** (Linux, en un *worktree* del commit `d1d8841`):
  - `npm ci`.
  - `npx astro build`: código 0.
  - `npm test`: **269 pruebas, 269 pasan y 0 fallan**.
  - Una reproducción del cron con la base vacía, en una prueba temporal que no se guardó (ver B1).
- **CI del PR:**
  - Workers Builds: correcto.
  - «Criterios de aceptación»: correcto.

## 1. Problemas de fondo

**F1. La SDD no fijaba cuándo empieza el contador.**
- El origen de B1 está en la SDD 1.0.2 §10, que es responsabilidad del dueño de la SDD; no es un error de implementación.
- La SDD pedía una fila con ceros para todo periodo sin eventos dentro de la ventana de 35 días, pero no excluía los días anteriores a la existencia del contador.
- Ni las dos auditorías de la SDD ni la verificación de la 1.0.2 lo detectaron.
- La implementación cumple la SDD al pie de la letra, por eso el fallo aparece en el código.
- **Corregido en la SDD 1.0.3:**
  - §10 añade `CONTADOR_DESDE`;
  - §11 define los rótulos del panel para esos periodos;
  - los relevos de las fases 1 y 3 incluyen criterios nuevos.

**F2. Con `c='a'` y una cookie fabricada, la fase 1 crea filas en `personas`.**
- Evidencia: `src/lib/visitas/visita.ts`, en `clasificarVisita`, paso 8: `const vid = cuerpo.c === 'a' ? leerCookie(…, COOKIE_VID) : null`.
- En la fase 1 ningún lector puede haber aceptado: el script siempre envía `n` o `g`.
- Una petición fabricada que pase los filtros (mismo origen falsificado, User-Agent de navegador, ASN residencial) crea filas en `personas` con `vid` inventados.
- El panel no las muestra mientras `AVISO_COOKIES_DESDE` sea `null`, pero quedan en la base.
- No es un bloqueante: el impacto es bajo y no se muestra nada.
- Es barato de corregir: la SDD 1.0.3 (§7, paso 8) exige ignorar `ctpv_vid` mientras `AVISO_COOKIES_DESDE` sea `null`.
- **Se corrige en la misma ronda que B1.**

**F3. Cualquier recurso estático cuenta como página válida.**
- Evidencia: `src/lib/visitas/rutas.ts`, `rutaValida`: solo exige un 200 de `ASSETS` a un HEAD. `/robots.txt`, `/favicon.svg` o `/_astro/*.js` dan 200.
- El script solo se ejecuta en páginas HTML, así que solo una petición fabricada puede contar un recurso.
- La SDD (§7, paso 5) dice exactamente eso, así que no hay desviación.
- **Sin cambio ahora.** Se anota como candidato para la SDD 1.1: rechazar rutas con extensión distinta de `.html`.

## 2. Contradicciones

**C1. La SDD afirmaba que el cuerpo «nunca supera los 512 bytes».**
- SDD 1.0.2 §6 contra lo que hace el script.
- JSON escapa cada `\` como `\\`. Un `document.referrer` de 250 caracteres con muchas barras invertidas en la consulta supera los 512 bytes y recibe 413.
- La sesión implementadora lo señaló y no abrió una solicitud de cambio. Era correcto no tocar el código, pero la SDD tenía que dejar de afirmar algo falso.
- **Corregido en la SDD 1.0.3** (§6): se admite el caso extremo y su pérdida. No cambia el código.

**C2. El informe de la sesión decía que 18 pruebas fallan igual en `main`.**
- La causa que daba era la falta de `python3` y los *fixtures* con CRLF de su entorno.
- Aquí, en Linux y con `python3`, pasan las 269.
- Su explicación es compatible con esto: era su entorno, no el código. **Sin acción.**

## 3. Incoherencias

**I1. `Referrer-Policy` distinta en `/admin/visitas/ajustes`.**
- La página usa `same-origin` en vez del `no-referrer` de `privateHeaders` (`ajustes.astro`, línea 15).
- Está justificado: con `no-referrer`, Chrome envía `Origin: null` en los POST de formulario y `isSameOrigin` los rechaza.
- `same-origin` no filtra la URL del panel a terceros.
- Está documentado en `docs/seguridad-aplicada.md`. **Aceptado.**
- El mismo fallo probable en `/admin/contact-messages` es anterior a este PR y queda fuera de su alcance. Ya figura en «Sin verificar» de `seguridad-aplicada.md`, y se propone como tarea aparte.

**I2. Las filas nuevas de `docs/seguridad-aplicada.md` dicen «pendiente de auditoría; sin desplegar».**
- Es correcto hoy.
- Tras el merge y el despliegue hay que actualizarlas a «auditado y desplegado».
- **Sin acción en este PR.**

**I3. La política de privacidad no cuenta todos los usos de la IP.**
- Dice que la IP «solo se usa en el momento, para frenar envíos abusivos y descartar tráfico automatizado».
- El endpoint también la compara con la lista `dueno_ips` (paso 4) para no contar las visitas del responsable.
- No se guarda, así que I-2 se cumple, pero la política debe nombrar ese uso.
- **Se corrige en la misma ronda que B1**, con una frase.

## 4. Bloqueantes

### B1. El primer cron calcula con ceros los días anteriores al contador y los cierra en el acto

- **Evidencia en el código:** en `src/lib/visitas/cron.ts`, `periodosPendientes` recorre desde `hoy − 35` sin límite inferior, y `RESUMEN` inserta una fila con ceros cuando no hay eventos.
- **Reproducción:**
  - base vacía, `visitasCron` con `scheduledTime` = 2026-12-10 08:00 UTC;
  - quedan **cerrados con 0 vistas**: 32 días (del 2026-11-05 al 2026-12-06), 5 semanas y el mes de noviembre;
  - quedan provisionales: 3 días, 1 semana y diciembre.
- **Por qué bloquea:**
  - I-9 hace inmutables los resúmenes cerrados; los *triggers* abortan cualquier UPDATE o DELETE;
  - tras el merge, la primera ejecución del cron, a las 08:00 UTC, dejaría para siempre un mes y medio de ceros falsos;
  - eso falsea los gráficos y las comparaciones («Este mes» frente a noviembre = 0);
  - borrarlos exigiría una migración que retire los *triggers*: una operación de producción fuera del diseño.
- **Corrección exigida (SDD 1.0.3, §10):**
  1. `CONTADOR_DESDE` en `src/lib/visitas/config.ts`, con el día local previsto del merge. Si el merge se hace otro día, se actualiza en el mismo PR antes de fusionar. Ante la duda, un día posterior.
  2. `periodosPendientes` no incluye ningún día anterior a `CONTADOR_DESDE`. La semana y el mes que lo contienen sí se calculan.
  3. Prueba nueva (relevo de la fase 1, criterio 7): con la base vacía, el primer cron no crea filas de día anteriores a `CONTADOR_DESDE` ni cierra nada anterior.

## Revisado sin hallazgos

- **Esquema:** idéntico a §5, incluidos el CHECK con `COALESCE`, el CHECK de `vid`, los cuatro índices y los dos *triggers* de I-9.
- **Endpoint:**
  - orden de filtros de §7: forma, host, límite, dueño, ruta, `isbot`, ASN y lector;
  - 403/413/400 y 204 en todo lo bien formado;
  - bytes medidos con `arrayBuffer().byteLength`;
  - `waitUntil` importado de `cloudflare:workers`;
  - clave del límite `hashIp(ip, (sal || 'visita-rate-limit') + ':visita')`, que no se guarda (I-2);
  - el error de escritura se registra sin datos.
- ***Upsert* de persona:** igual a §7.1, con `MIN(primera_ts)`; el tope de 300 usa `> 300`.
- **Etiquetas:** dispositivo, navegador y `ref_tipo` coinciden con §7.
- **Normalización:** consulta, `decodeURI`, `.html`, barra final, 200 caracteres, `/admin` y `/api/`.
- **Memoria de rutas:** 2000 entradas; las inválidas caducan a los 10 minutos.
- **Lista de ASN:** coincide con `decisiones.md`; no incluye Akamai, Cloudflare ni Fastly.
- **Marca del dueño:**
  - HMAC-SHA256 con comparación en tiempo constante (`timingSafeEqual`);
  - antigüedad máxima de 400 días;
  - atributos `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000`;
  - caché de 5 minutos;
  - IPv6 /64 e IPv4 mapeada;
  - renovación en GET en las cinco páginas `/admin*` del repositorio.
- **Endpoints de ajustes:** `guardAdmin` antes de D1 (I-8), solo POST y mismo origen.
- **Cron:**
  - `WHERE true` y `WHERE resumenes.estado = 'provisional'`;
  - desgloses protegidos para los periodos cerrados;
  - recálculo en un solo lote transaccional;
  - solo cierra lo recalculado en esa ejecución;
  - purga a los 395 días.
- **`scheduled` compuesto:** `Promise.allSettled` y la firma `(controller, env)` del archivo RUM.
- **Script del navegador:**
  - 689 bytes minificado (455 con gzip), con `<script src>` externo y nada en línea;
  - `navigator.webdriver`, prerenderizado y visibilidad;
  - GPC → `g`;
  - sin cookies ni `localStorage`.
- **Config:** `AVISO_COOKIES_DESDE = null`.
- **Capturas:** datos ficticios e IPs de documentación (RFC 5737 y RFC 3849); sin cifras de audiencia (I-7).

## Estado de observaciones anteriores

Todo lo que corrigieron las versiones 1.0.1 y 1.0.2 de la SDD está implementado y probado:

- el CHECK a prueba de NULL;
- la firma de `scheduledRum`;
- la recuperación de 35 días con cierre condicionado;
- la fila con ceros;
- `AVISO_COOKIES_DESDE`;
- el dueño antes que la ruta;
- las etiquetas;
- `MIN(primera_ts)`;
- los bytes, la sal por defecto y los recortes;
- `WHERE true`.

## No verificado

- **En Cloudflare:** el comportamiento real de `waitUntil`, el cupo de `VISITA_LIMIT` y la ejecución de `visitasCron`. La sesión los probó con workerd local.
- **Safari e iOS:** si envían `Origin` en `sendBeacon` y si la cookie `ctpv_dueno` sobrevive a ITP con `Max-Age` de 400 días. Se comprueba tras el merge en el iPhone del propietario.
- **Operaciones de producción A–C** (secreto, base D1, migración): se aceptan según el informe de la sesión; no se releyeron desde aquí.
- **Límite de consultas por invocación de D1:** el primer cron, con la corrección de B1, lanza pocas sentencias. Con la ventana completa de 35 días serían unas 350, por debajo del límite de Workers Paid según la documentación de Cloudflare; no se midió en producción.
