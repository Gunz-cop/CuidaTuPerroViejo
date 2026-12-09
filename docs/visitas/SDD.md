# SDD · Contador propio de visitas

| | |
| --- | --- |
| Versión | **1.1.5** (2026-12-09) |
| Dueño | Claude Code (sesión consultora y auditora del contador). Es el único que cambia este documento. |
| Base | Plan v2 `docs/admin/contador-propio-plan.md`, auditado dos veces: `docs/admin/auditoria-contador-propio-plan.md` y `docs/admin/auditoria-contador-propio-plan-v2.md` |
| Decisiones | `docs/visitas/decisiones.md` (P1–P12 del propietario y T1–T12 técnicas) |
| Investigación I1 | `docs/visitas/investigacion-adsense.md`, versión 2 (PR #207). Auditada en `auditorias/2026-12-09-auditoria-pr-207-fase-0b.md` y verificada APTO con observaciones en `auditorias/2026-12-09-verificacion-pr-207-fase-0b.md` |
| Relevos | `docs/visitas/relevos/` |
| Cambios | `docs/visitas/cambios/`. Quien implementa no modifica la SDD: propone el cambio allí y se detiene en ese punto |

Las palabras **DEBE** y **NO DEBE** son obligatorias. Una implementación que no las cumple no supera la auditoría.

## 1. Objetivo y alcance

Medir la audiencia de `cuidatuperroviejo.com` con un contador propio que sustituye a Cloudflare Web Analytics (P1). El contador:

- excluye los bots **identificables** (por User-Agent, centro de datos o tope por persona). Los que ejecutan JavaScript desde IPs residenciales y se hacen pasar por navegadores pueden colarse. El panel rotula «sin bots identificables», nunca «sin bots»;
- excluye las visitas del propietario;
- cuenta **personas** entre quienes aceptan cookies (P2);
- cuenta **páginas vistas** de todos los lectores;
- guarda el histórico para poder ver si el sitio crece.

**Fuera de alcance:** tiempo de lectura, eventos de herramientas, clics afiliados por cada 100 vistas, entorno de laboratorio y exportación a CSV. Cada uno necesitará una versión nueva de la SDD.

**Rentabilidad:** el contador responde «¿crece la audiencia?». Saber si el sitio es rentable exige además cruzar los ingresos (comisiones afiliadas, AdSense y patrocinios) con esta audiencia. Esa parte queda fuera de esta versión y está anotada en `TODO.md`. Los resúmenes diarios y mensuales de esta SDD son la base sobre la que se hará.

## 2. Invariantes

1. **I-1.** Ningún lector recibe cookies ni identificadores **del contador** sin haber aceptado la medición. La única excepción es `ctpv_consent`, que guarda la respuesta del propio lector, no lleva marca de tiempo ni identificador (§9.3: cuatro valores posibles por versión) y solo se emite cuando responde. El servidor del sitio no emite cookies de publicidad. Las de Google las escribe el código de Google y solo pueden aparecer donde el cargador de AdSense está presente; §9.4 dice, para cada modo, cuáles se aceptan.
2. **I-2.** Nunca se guarda la IP de un lector, ni en claro ni como hash. IP, User-Agent y ASN se usan solo durante la petición: para filtrar y como clave de un límite que no se almacena.
3. **I-3.** Las IPs que se guardan son solo las que el propietario añade a su propia lista de exclusión.
4. **I-4.** Un fallo, un dato ausente o una tabla inexistente se muestran como «No disponible», nunca como 0.
5. **I-5.** El lector nunca nota la medición: la navegación funciona aunque fallen el script, el endpoint o D1.
6. **I-6.** Las «personas» solo provienen de identificadores consentidos. No se extrapolan a partir de las páginas vistas anónimas.
7. **I-7.** No se publican cifras absolutas de audiencia en el repositorio, los PR, las capturas ni los documentos. Las pruebas usan datos ficticios rotulados como tales.
8. **I-8.** Todo `/admin/*` y `/api/admin/*` pasa por `guardAdmin` (Cloudflare Access) antes de leer o escribir datos.
9. **I-9.** Ningún resumen con `estado = 'cerrado'` se modifica.

## 3. Definiciones

| Término | Definición |
| --- | --- |
| **Día** | Día natural de `America/Costa_Rica` (UTC−6 fijo): de 06:00 UTC a 06:00 UTC del día siguiente. `dia = fecha UTC de (ts − 6 h)` |
| **Semana** | De lunes a domingo, en días locales. `inicio` = el lunes |
| **Mes** | Mes natural local. `inicio` = el día 1 |
| **Día de un evento** | El día del instante en que el servidor lo **recibe** |
| **Página vista** | Evento con `clase = 'lector'` |
| **Persona** | `vid` distinto entre los eventos `lector` del periodo. Solo existe con consentimiento |
| **Persona nueva** | Persona cuyo `primera_ts` cae dentro del periodo |
| **Visita** | Serie de páginas vistas de una persona sin pausas de más de 30 min. Una procedencia externa abre visita nueva aunque no haya pasado ese tiempo |
| **Aceptación** | `vistas con consent='a'` / `vistas con consent ∈ {'a','r','g'}`. Las vistas sin respuesta (`'n'`) no entran en la proporción |

## 4. Componentes y su fase dueña

| Pieza | Ruta | Fase |
| --- | --- | --- |
| Base D1 `cuidatuperroviejo-visitas`, binding `VISITAS_DB`, migraciones en `migrations-visitas/` | `wrangler.jsonc` | 1 |
| Esquema completo, incluidas las tablas que usan las fases 2 y 3 | `migrations-visitas/0001_esquema.sql` | 1 |
| Script del navegador | `src/scripts/visitas.ts`, cargado en `BaseLayout.astro` | 1, ampliado en 2 (lee `ctpv_consent`) |
| Endpoint de páginas vistas | `src/pages/api/visita.ts` + `src/lib/visitas/` | 1 |
| Clasificación: bots, ASN, dispositivo, navegador, procedencia y ruta | `src/lib/visitas/clasificar.ts`, `asn-centros-datos.ts` | 1 |
| Marca de navegador e IPs del dueño | `src/lib/visitas/dueno.ts`, `/admin/visitas/ajustes`, `/api/admin/visitas/*` | 1 |
| Cron de resúmenes y purga, y `scheduled` compuesto | `src/lib/visitas/cron.ts`, `src/worker.ts` | 1 |
| Modo del aviso: `AVISO_MODO` y `CONSENTIMIENTO_VERSION` | `src/lib/visitas/config.ts` | 2 |
| Aviso propio, su script y el enlace «Preferencias de cookies» del pie | `src/components/AvisoCookies.astro`, `src/scripts/aviso-cookies.ts`, `BaseLayout.astro` | 2 |
| Endpoint de consentimiento y retirada | `src/pages/api/consentimiento.ts` + `src/lib/visitas/` | 2 |
| `ctpv_vid` ignorada antes de `AVISO_COOKIES_DESDE` (§7, paso 8) | `src/lib/visitas/visita.ts` | 2 (PR A) |
| El propio día de `AVISO_COOKIES_DESDE`, parcial (§11) | `estadoAviso` en `src/lib/visitas/panel.ts` | 2 (PR A) |
| Cargador de AdSense según el modo (§9.4) | `BaseLayout.astro` | 2 (activación) |
| Puente TCF → `/api/consentimiento` | Se define en la SDD 1.2 (§9.6) | 2b |
| Reposición del cargador antes de la siguiente solicitud tras un rechazo | Se define en la SDD 1.2-R (§9.7) | 2-R |
| Políticas: texto de la medición anónima | `politica-de-privacidad.astro`, `politica-de-cookies.astro` | 1 |
| Políticas: consentimiento, personas y estado de AdSense | las mismas páginas | 2 (activación) |
| Consultas del panel y páginas | `src/lib/visitas/panel.ts`, `/admin/visitas`, tarjetas en `/admin` | 3 |
| Retirada de Cloudflare RUM | Procedimiento §12 | 4 |

**Regla de fases:** solo la fase 1 crea migraciones en `migrations-visitas/`. Si otra fase necesita una, abre una solicitud de cambio. La fase 3 puede desarrollarse en paralelo con datos ficticios locales, pero **se fusiona después de la fase 1** y se rebasa sobre ella.

**La fase 2 se divide en tres PR** (decisión P11 del propietario, §9.1):

| PR | Qué | Cuándo se fusiona |
| --- | --- | --- |
| **2 · núcleo** (PR A) | Todo lo común y el modo `'propio'` completo, con `AVISO_MODO = null`. Con ese valor no hay cambios públicos (definición abajo): ni aviso, ni enlace del pie, ni cookies nuevas, y el cargador sigue igual (H9). No implementa nada del modo `'tcf'` | Cuando pase la auditoría y el propietario lo autorice. Puede ser durante la revisión de AdSense |
| **2 · activación propia** (PR B) | `AVISO_MODO = 'propio'`, `AVISO_COOKIES_DESDE`, borrado de la línea del cargador y metaetiqueta, H9 y políticas | Solo si la revisión de AdSense termina en **rechazo**, y con autorización del propietario. Se prepara antes, apilado sobre el núcleo |
| **2b · TCF** | El modo `'tcf'`: mensaje de Google en el EEE, el Reino Unido y Suiza, y aviso propio en el resto | Solo tras una **aprobación**. Se redacta e implementa antes del veredicto (§9.1, P12; §9.6) |

**«Sin cambios públicos»** (PR A con `AVISO_MODO = null`), comprobable sobre `dist/` frente a una compilación de `main`:

- el mismo HTML en cada página, salvo los nombres con hash de `/_astro/` (el *chunk* de `visitas.ts` cambia al ampliarse) y el CSS global si el aviso añade clases de utilidad, que se declara como diferencia aceptada;
- ningún elemento ni atributo nuevo en el HTML; ningún script en línea nuevo y los hashes de Report-Only iguales;
- cada HTML contiene exactamente una etiqueta del cargador, idéntica a la de `main`; `git diff origin/main -- src/layouts/BaseLayout.astro` no toca `<head>` entre `<slot name="head" />` y `</head>`;
- ningún archivo de `/_astro/` que **algún HTML cargue** contiene `/api/consentimiento`. Si Astro empaqueta el script del aviso en un archivo que ningún HTML carga, se acepta y se declara;
- `AvisoCookies.astro` no lleva `<style>` propio: usa clases de utilidad, cuyo CSS es la diferencia aceptada del primer punto.

## 5. Esquema D1 (`migrations-visitas/0001_esquema.sql`)

```sql
CREATE TABLE eventos (
  id           INTEGER PRIMARY KEY,
  ts           INTEGER NOT NULL,              -- epoch ms de recepción
  dia          TEXT    NOT NULL,              -- YYYY-MM-DD local
  ruta         TEXT,                          -- normalizada; NULL si clase='invalido'
  ref_tipo     TEXT    NOT NULL CHECK (ref_tipo IN ('directo','interno','buscador','social','otro')),
  ref_host     TEXT,                          -- solo host, sin ruta ni parámetros
  pais         TEXT    NOT NULL,              -- ISO-3166 alfa-2; 'XX' desconocido; 'T1' Tor
  dispositivo  TEXT    NOT NULL CHECK (dispositivo IN ('movil','tableta','escritorio','otro')),
  navegador    TEXT    NOT NULL,
  consent      TEXT    NOT NULL CHECK (consent IN ('a','r','n','g')),
  clase        TEXT    NOT NULL CHECK (clase IN ('lector','bot','dueno','invalido')),
  motivo       TEXT    CHECK (motivo IN ('ua','centro_datos','tope_persona','ruta')),
  vid          TEXT,                          -- solo clase='lector' con consent='a'
  visita_nueva INTEGER NOT NULL DEFAULT 0 CHECK (visita_nueva IN (0,1)),
  -- COALESCE: en SQLite un CHECK que evalúa a NULL pasa; sin él, 'bot' sin motivo se aceptaría
  CHECK (CASE clase
           WHEN 'bot'      THEN COALESCE(motivo, '') IN ('ua','centro_datos','tope_persona')
           WHEN 'invalido' THEN COALESCE(motivo, '') = 'ruta'
           ELSE motivo IS NULL
         END),
  CHECK (vid IS NULL OR (clase = 'lector' AND consent = 'a'))
);
CREATE INDEX eventos_dia_clase ON eventos (dia, clase);
CREATE INDEX eventos_vid ON eventos (vid) WHERE vid IS NOT NULL;
CREATE INDEX eventos_ts ON eventos (ts);

CREATE TABLE personas (
  vid              TEXT PRIMARY KEY,
  primera_ts       INTEGER NOT NULL,
  ultima_ts        INTEGER NOT NULL,
  visita_inicio_ts INTEGER NOT NULL,
  dia_ultima       TEXT    NOT NULL,
  vistas_dia       INTEGER NOT NULL
);
CREATE INDEX personas_ultima ON personas (ultima_ts);

CREATE TABLE resumenes (
  tipo           TEXT NOT NULL CHECK (tipo IN ('dia','semana','mes')),
  inicio         TEXT NOT NULL,           -- YYYY-MM-DD local
  vistas         INTEGER NOT NULL,        -- clase='lector'
  vistas_a       INTEGER NOT NULL,        -- lector con consent='a'
  vistas_r       INTEGER NOT NULL,
  vistas_g       INTEGER NOT NULL,
  vistas_n       INTEGER NOT NULL,
  personas       INTEGER NOT NULL,
  personas_nuevas INTEGER NOT NULL,
  visitas        INTEGER NOT NULL,        -- SUM(visita_nueva) de lectores con vid
  bots_ua        INTEGER NOT NULL,
  bots_centro_datos INTEGER NOT NULL,
  bots_tope      INTEGER NOT NULL,
  invalidos      INTEGER NOT NULL,
  dueno          INTEGER NOT NULL,
  estado         TEXT NOT NULL CHECK (estado IN ('provisional','cerrado')),
  calculado_ts   INTEGER NOT NULL,
  PRIMARY KEY (tipo, inicio)
);

CREATE TABLE desgloses (
  tipo      TEXT NOT NULL CHECK (tipo IN ('dia','semana','mes')),
  inicio    TEXT NOT NULL,
  dimension TEXT NOT NULL CHECK (dimension IN ('ruta','ref_tipo','ref_host','pais','dispositivo','navegador')),
  valor     TEXT NOT NULL,                -- '(otros)' agrupa lo que queda fuera del top 50
  vistas    INTEGER NOT NULL,
  personas  INTEGER NOT NULL,
  PRIMARY KEY (tipo, inicio, dimension, valor)
);

CREATE TABLE dueno_dispositivos (
  id         TEXT PRIMARY KEY,            -- 128 bits aleatorios, base64url
  nombre     TEXT NOT NULL,               -- p. ej. «iPhone Safari»
  creado_ts  INTEGER NOT NULL,
  revocado_ts INTEGER
);

CREATE TABLE dueno_ips (
  ip        TEXT PRIMARY KEY,             -- IPv4 exacta o prefijo IPv6 /64 normalizado ('2001:db8:1:2::/64')
  nota      TEXT NOT NULL DEFAULT '',
  creado_ts INTEGER NOT NULL
);

-- I-9: los resúmenes cerrados no se modifican
CREATE TRIGGER resumenes_cerrados_inmutables BEFORE UPDATE ON resumenes
WHEN OLD.estado = 'cerrado' BEGIN SELECT RAISE(ABORT, 'resumen cerrado'); END;
CREATE TRIGGER resumenes_cerrados_no_borrar BEFORE DELETE ON resumenes
WHEN OLD.estado = 'cerrado' BEGIN SELECT RAISE(ABORT, 'resumen cerrado'); END;
```

Los desgloses de periodos cerrados también se congelan: el cron no los reescribe si su resumen está `cerrado`.

## 6. Navegador (`src/scripts/visitas.ts`)

- Lo procesa Astro (no inline) y se carga en `BaseLayout.astro`. Pesa **≤ 2 KB** minificado sin comprimir.
- No se ejecuta si `navigator.webdriver === true`.
- Si `document.prerendering` es verdadero, espera a `prerenderingchange`. Si `document.visibilityState !== 'visible'`, espera al primer `visibilitychange` a `visible`. Si la página nunca llega a verse, no envía nada.
- Envía **una sola vez** por carga de documento. Una restauración desde la bfcache (`pageshow` con `persisted`) no vuelve a enviar.
- Estado de consentimiento `c`, en este orden:
  1. Si existe la cookie `ctpv_consent` (fase 2) con un formato válido y una versión igual o mayor que `CONSENTIMIENTO_VERSION` (§9.3), `'a'` cuando `m=1` y `'r'` cuando `m=0`. Una cookie con formato inválido o de versión anterior cuenta como ausente.
  2. Si no existe y `navigator.globalPrivacyControl === true`, `'g'`.
  3. En otro caso, `'n'`.
  - En la fase 1 solo son posibles `'n'` y `'g'`.
  - El cálculo de `c` no depende de `AVISO_MODO`: con `null` nadie puede tener la cookie, salvo que la fabrique, y el endpoint ya ignora `ctpv_vid` mientras `AVISO_COOKIES_DESDE` sea `null` (§7, paso 8).
  - En el modo `'tcf'`, mientras un lector del EEE no responde al mensaje de Google no hay cookie y se envía `'n'`. `visitas.ts` **NO DEBE** leer `__tcfapi` ni `googlefc`: el puente vive en la pieza de la fase 2b.
- Envío: `navigator.sendBeacon('/api/visita', JSON.stringify(cuerpo))`, que viaja como `text/plain` y no provoca *preflight*. Si `sendBeacon` falla o no existe, `fetch` con `keepalive: true`, `credentials: 'same-origin'` y errores ignorados.
- Cuerpo, como máximo 512 bytes:

  ```json
  {"v":1,"r":"/ruta/actual","ref":"https://www.google.com/","c":"n"}
  ```

  `r` es `location.pathname`, recortado a 200 caracteres. `ref` es `document.referrer`, recortado a 250 caracteres. Con esos recortes el cuerpo cabe en 512 bytes, aunque contenga caracteres multibyte codificados, salvo en un caso extremo: un `ref` con muchas barras invertidas, que JSON escapa como `\\`. Esa vista recibe 413 y se pierde. Se acepta: no corresponde a una navegación normal y no se cambia el endpoint por ella.
- El script **NO DEBE** leer ni escribir cookies salvo leer `ctpv_consent`. **NO DEBE** usar `localStorage`. **NO DEBE** emitir `ctpv_vid`.

## 7. Endpoint `POST /api/visita`

Responde **204** a toda petición bien formada, se cuente o se descarte. Así la respuesta no revela la clasificación. La escritura en D1 se hace con `waitUntil` importado de `cloudflare:workers`, sin bloquear la respuesta. Si la escritura falla, se registra `{"event":"visita_write_failed"}` sin datos del lector.

Orden obligatorio:

1. **Forma.** Si `isSameOrigin` falla, **403**. Cuerpo de más de 512 **bytes**, **413**: se mide con `(await request.arrayBuffer()).byteLength`, no con la longitud del texto. JSON inválido, `v` distinto de 1 o `r` que no empieza por `/`, **400**.
2. **Entorno.** Si el host no es `cuidatuperroviejo.com`, **204 sin escribir nada**. `www.` redirige por regla de zona y las vistas previas están apagadas: cualquier otro host es local o de prueba.
3. **Ráfagas.** Binding `VISITA_LIMIT` (60 por 60 s) con clave `hashIp(ip, (CONTACT_IP_HASH_SALT || 'visita-rate-limit') + ':visita')`, el mismo patrón por defecto que `affiliate-click.ts`. Si se supera, **204 sin escribir**, y se registra `{"event":"visita_rate_limited"}` sin la clave. La clave no se guarda (I-2).
4. **Dueño.** Cookie `ctpv_dueno` válida y no revocada, o IP en `dueno_ips`: evento `dueno`, sin `vid`, con la ruta normalizada sin validar. Va antes que la ruta para que «Vistas tuyas excluidas» incluya también tus visitas a páginas que no existen.
5. **Ruta.** Normalización, en este orden:
   - quitar consulta y fragmento;
   - decodificar con `decodeURI` (si falla, la ruta es inválida);
   - quitar el `.html` final;
   - quitar la `/` final salvo en `/`;
   - longitud máxima de 200 caracteres;
   - rechazar `/admin`, `/admin/*` y `/api/*`.

   Después se decide si la ruta es válida:
   - Si la ruta está en `RUTAS_WORKER` (`src/lib/visitas/rutas.ts`), es válida. Esa lista recoge las páginas públicas que sirve el Worker y no `dist/`; hoy está vacía, porque todas las páginas públicas son estáticas.
   - Si no, se consulta `env.ASSETS.fetch(new Request('https://cuidatuperroviejo.com' + ruta, {method: 'HEAD'}))`. Con `format: 'file'` y `trailingSlash: 'never'`, una ruta normalizada que existe da **200**. Solo el 200 es válido. Un 3xx o un 404 es inválido, y un 3xx se registra en el log, porque indica que la normalización no está completa.
   - El resultado se memoriza por aislamiento en un Map de hasta 2000 entradas. Las rutas válidas no caducan; las inválidas caducan a los 10 minutos.
   - Si la ruta es inválida, se guarda un evento `invalido` con motivo `ruta` y `ruta = NULL`.
6. **Bot por User-Agent.** User-Agent ausente o `isbot(ua) === true` (dependencia `isbot`, T1): evento `bot` con motivo `ua`.
7. **Centro de datos.** `request.cf.asn` incluido en `src/lib/visitas/asn-centros-datos.ts`: evento `bot` con motivo `centro_datos`.
8. **Lector.**
   - Si `c = 'a'` y llega la cookie `ctpv_vid` con un formato válido, se aplica el *upsert* de §7.1.
   - Si el `vistas_dia` que devuelve el *upsert* supera 300, el evento pasa a `bot` con motivo `tope_persona` y `vid = NULL`.
   - Si `c = 'a'` pero falta `ctpv_vid`, se cuenta como lector `consent='a'` sin `vid`.
   - Con `c ∈ {'r','g','n'}`, cualquier `ctpv_vid` recibida se **ignora**.
   - Mientras `AVISO_COOKIES_DESDE` valga `null`, o el día del evento sea anterior a ella (§11), `ctpv_vid` se ignora también con `c = 'a'`: antes del aviso ningún lector ha podido aceptar, así que una petición con `c = 'a'` y una cookie es fabricada y no debe crear filas en `personas`. La comparación con el día la añade el PR A.

En todos los eventos se rellenan también:

- **`pais`:** `countryFromRequest` de `src/lib/affiliate/clicks.ts`.
- **`dispositivo`:** se deduce del User-Agent tomando como base la regla de Linkzip (`src/lib/analytics.ts`), con estas etiquetas:
  - `ipad` o Android sin `mobile` → `tableta`;
  - `mobi`, `iphone`, Android o `windows phone` → `movil`;
  - si no, un User-Agent con `Windows`, `Macintosh`, `X11`, `Linux` o `CrOS` → `escritorio`;
  - cualquier otro → `otro`.

  Un iPad que se presenta como Macintosh cuenta como `escritorio`; es una imprecisión aceptada.
- **`navegador`:** nombres propios, en este orden de detección: `Edge` (`edg/`), `Opera` (`opr/`, `opera`), `Samsung Internet` (`samsungbrowser`), `Chrome` (`chrome`, `chromium`, `crios`), `Firefox` (`firefox`, `fxios`), `Safari` (`safari`); cualquier otro → `Otro`.
- **`ref_tipo` y `ref_host`:** se toma el host de `ref`, en minúsculas y sin `www.`:
  - vacío o inválido → `directo`;
  - `cuidatuperroviejo.com` → `interno`;
  - dominio de Google (`src/lib/admin/google-domains.ts`), `bing.com`, `duckduckgo.com`, `search.yahoo.com`, `ecosia.org`, `yandex.*`, `search.brave.com` → `buscador`;
  - `facebook.com`, `l.facebook.com`, `instagram.com`, `t.co`, `x.com`, `twitter.com`, `pinterest.*`, `reddit.com`, `linkedin.com`, `tiktok.com`, `youtube.com` → `social`;
  - cualquier otro → `otro`.

### 7.1 *Upsert* de persona (una sentencia)

```sql
INSERT INTO personas (vid, primera_ts, ultima_ts, visita_inicio_ts, dia_ultima, vistas_dia)
VALUES (?1, ?2, ?2, ?2, ?3, 1)
ON CONFLICT (vid) DO UPDATE SET
  visita_inicio_ts = CASE WHEN ?2 - personas.ultima_ts > 1800000 OR ?4 = 1
                          THEN ?2 ELSE personas.visita_inicio_ts END,
  vistas_dia = CASE WHEN personas.dia_ultima = ?3 THEN personas.vistas_dia + 1 ELSE 1 END,
  dia_ultima = ?3,
  primera_ts = MIN(personas.primera_ts, ?2),
  ultima_ts  = MAX(personas.ultima_ts, ?2)
RETURNING primera_ts, visita_inicio_ts, vistas_dia;
```

Parámetros: `?1` es el vid, `?2` el ts, `?3` el día y `?4` vale 1 si `ref_tipo ∉ {'directo','interno'}`. En el `SET` de SQLite, `personas.*` es la fila antigua. El evento lleva `visita_nueva = (visita_inicio_ts = ?2)`.

Imprecisiones aceptadas:
- Dos pestañas casi simultáneas pueden discrepar en una visita.
- Un evento que llega desordenado, con el día anterior a `dia_ultima`, reinicia `vistas_dia`. Solo afecta al tope de 300.
- `primera_ts` baja con `MIN` si llega un evento anterior. Si eso ocurre después de que su periodo se haya cerrado, `personas_nuevas` de ese periodo ya no cambia (I-9).
- Una página vista con el `vid` antiguo que el servidor procesa justo después del `batch` de una retirada (§9.3) vuelve a crear la fila de `personas` y un evento con ese `vid`. Exige que el beacon salga antes de la respuesta de la retirada y llegue después. Se acepta: el navegador ya no tiene la cookie, la fila no vuelve a crecer y la purga la borra a los 395 días.
- El *upsert* y la inserción del evento son dos sentencias. Si la primera se aplica y la segunda falla, la persona existe con su `primera_ts` en el periodo, pero sin ningún evento: `personas_nuevas` puede superar a `personas` en ese periodo. Se acepta y no se agrupan en un `batch` (auditoría del PR #206, F2): el evento depende de lo que devuelve el *upsert* (`visita_nueva` y el tope de 300), el fallo exige que D1 falle entre dos sentencias seguidas, y el panel ya lo absorbe sin inventar personas (§11, recurrentes).

## 8. Exclusión del dueño

**Cookie `ctpv_dueno`:**

- Valor: `v1.<id>.<emitido_s>.<firma>`, donde `firma = base64url(HMAC-SHA256(VISITAS_OWNER_SECRET, "v1.<id>.<emitido_s>"))`.
- Se verifica en tiempo constante (`timingSafeEqual`).
- Atributos: `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000`, sin `Domain`.

**Cuándo es válida:**

- la firma coincide;
- `emitido_s` tiene menos de 400 días;
- `id` existe en `dueno_dispositivos` con `revocado_ts IS NULL`.

La lista de dispositivos activos y la de IPs se cachean en memoria por aislamiento durante **5 minutos**. Una revocación tarda como mucho 5 minutos en surtir efecto.

**IPs:** IPv4 por igualdad exacta e IPv6 por prefijo /64. La página de ajustes advierte que una IP de datos móviles se comparte con otros clientes. No se detecta automáticamente.

**Endpoints**, todos detrás de `guardAdmin` y con mutaciones solo POST de mismo origen:

| Ruta | Acción |
| --- | --- |
| `POST /api/admin/visitas/dispositivos` `{accion:'marcar', nombre}` | Crea el `id`, inserta la fila y emite la cookie |
| `POST /api/admin/visitas/dispositivos` `{accion:'revocar', id}` | Pone `revocado_ts`. Si es el navegador actual, borra su cookie |
| `POST /api/admin/visitas/ips` `{accion:'anadir'\|'quitar', ip?, nota?}` | Sin `ip`, usa `cf-connecting-ip` normalizada |

**Renovación:** cada `GET` a una página `/admin*` que reciba una `ctpv_dueno` válida la vuelve a emitir con `emitido_s` actual.

**Página `/admin/visitas/ajustes`:**

- «Este navegador: contado / no contado»;
- lista de dispositivos con su botón de revocar;
- «Tu IP actual» con botón para excluirla;
- lista de IPs excluidas;
- «Vistas tuyas excluidas hoy».

La crea la fase 1, en funcionamiento y con el estilo del panel actual.

## 9. Consentimiento (fase 2)

Base: investigación I1 (`docs/visitas/investigacion-adsense.md`) y decisión P11 del propietario (2026-12-09): mientras dure la revisión de AdSense en curso, el cargador no se toca (opción A). Después del veredicto, la arquitectura depende del resultado.

### 9.1 Modos del aviso

La constante `AVISO_MODO` de `src/lib/visitas/config.ts` fija el modo. Cambiarla exige un PR.

| Modo | Cuándo | Aviso | Cargador de AdSense (§9.4) |
| --- | --- | --- | --- |
| `null` | Hoy, y mientras dure la revisión de AdSense | Ninguno. Tampoco hay enlace en el pie | Igual que hoy, byte a byte (H9) |
| `'propio'` | Si la revisión termina en **rechazo** (arquitectura 2 sin cargador de I1) | `AvisoCookies.astro` en todo el mundo, también en el EEE, el Reino Unido y Suiza, **solo con la categoría de medición** | Retirado. Quedan la metaetiqueta y `ads.txt` |
| `'tcf'` | Si la revisión termina en **aprobación** (arquitectura 1 de I1) | Mensaje europeo de Google en el EEE, el Reino Unido y Suiza; aviso propio en el resto | Se define en la SDD 1.2 (§9.6). Hasta entonces este modo no existe en el código (§13) |

Con cualquier modo, el contador sigue contando páginas vistas anónimas: el contador no depende de AdSense.

**Intervalo entre una aprobación y la fase 2b (decisión P12 del propietario, 2026-12-09).** P11 solo autoriza el modo `null` mientras dure la revisión. Si AdSense aprueba antes de que la 2b esté fusionada, el cargador quedaría en una cuenta que ya sirve anuncios, sin aviso fuera del EEE (P2) y sin aplicar GPC a AdSense (P10). Para acotar ese intervalo:

1. La SDD 1.2 y la 2b se **redactan e implementan antes del veredicto**, con los requisitos de §9.6 separados en «para redactar» y «para fusionar».
2. El día de la aprobación, el propietario publica el mensaje europeo en «Privacidad y mensajes». Se espera que lo muestre el propio cargador y proteja al EEE; que funcione sin más código está **sin verificar** y el propietario lo comprueba al publicarlo desde una conexión del EEE. Si se publica ya con el «uso propio» (finalidades 1, 8 y 9) lo decide la SDD 1.2: con las reglas de §9.6, a quien responda en ese intervalo la 2b le volverá a preguntar, porque no tendrá `ctpv_consent`.
3. Ese mismo día, un PR de la vía exprés cambia en las políticas la frase «El sitio está en proceso de aprobación» y declara el mensaje de Google en el EEE.
4. El intervalo restante se acepta como riesgo declarado, con un **plazo máximo de 30 días**. Si se superan sin la 2b fusionada, el propietario vuelve a decidir.

El PR A no depende de P12.

### 9.2 Aviso propio (`AvisoCookies.astro` y `src/scripts/aviso-cookies.ts`)

- Se renderiza solo si `AVISO_MODO !== null`. Con `null`, ni el componente, ni su script, ni el enlace del pie llegan al HTML (§4, «sin cambios públicos»).
- El HTML del aviso va en la página con `hidden`. El script, procesado por Astro (no en línea), lo muestra si no hay una `ctpv_consent` válida y vigente (§6, paso 1) **y** no hay GPC. Sin JavaScript el aviso no aparece y no se emite nada.
- El script del contador no importa el lector de `ctpv_consent` del aviso: con `AVISO_MODO = null`, ninguna página carga más archivos `/_astro/` que en `main` (§4).
- **Con GPC** no aparece y se aplica el rechazo (`'g'`). El lector puede aceptar de forma explícita desde el enlace del pie, y esa aceptación prevalece (§6, paso 1).
- Dos botones con la **misma prominencia**: «Aceptar» y «Rechazar». Mismo tamaño, peso y contraste; ninguno preseleccionado.
- Texto breve con una sola categoría, medición de audiencia («saber cuántas personas leen el sitio»), sin mencionar publicidad, porque en el modo `'propio'` no hay cargador. Enlace a la política de cookies.
- Enlace permanente en el pie, «Preferencias de cookies», como `<button>`: vuelve a mostrar el aviso con la elección actual.
- No es modal: no bloquea el contenido ni atrapa el foco. Es una región con nombre accesible, alcanzable por teclado, con foco visible. Al responder con éxito, el foco vuelve a donde estaba.
- **NO DEBE** tapar el botón flotante del asistente ni desbordar a 390 px. Puede solaparse con contenido no fijo mientras está sin responder, porque no es modal.
- **NO DEBE** usar `localStorage` ni `sessionStorage`, ni escribir cookies desde JavaScript. Solo lee `ctpv_consent`.
- Al pulsar un botón, llama a `POST /api/consentimiento` con `fetch`.
  - Si responde 204, el aviso se oculta.
  - Si falla (red, error o tiempo de espera de 10 s), el aviso **no** se oculta: muestra dentro de sí «No se pudo guardar tu elección. Inténtalo de nuevo» y deja los botones activos. Como no es modal, la navegación sigue (I-5). Así una retirada desde el pie que falla no se pierde en silencio.
- Pesa **≤ 3 KB** minificado sin comprimir.

### 9.3 `POST /api/consentimiento`

- Con `AVISO_MODO = null` responde **404** sin cookies ni escritura.
- Comprueba el mismo origen (`isSameOrigin`; si falla, **403**). Cuerpo de hasta 256 bytes, medido como en §7 (si no, **413**). Cuerpo `{v:1, medicion:boolean, publicidad:boolean}`; cualquier otra forma, incluidas claves de más, **400**.
- En el modo `'propio'`, `publicidad` se ignora y se guarda siempre `p0`.
- Se llama con `fetch`, no con `sendBeacon`, para que se procese `Set-Cookie`.
- Responde **204** con `Cache-Control: no-store` y estas cookies:

| Cookie | Valor | Atributos | Cuándo |
| --- | --- | --- | --- |
| `ctpv_consent` | `v<CONSENTIMIENTO_VERSION>.m<0\|1>.p<0\|1>`, por ejemplo `v1.m1.p0`. **Sin marca de tiempo:** solo hay ocho valores posibles y no identifica a nadie (I-1) | `Path=/; Secure; SameSite=Lax; Max-Age=34128000` (395 días), **sin** `HttpOnly` porque los scripts la leen | Siempre |
| `ctpv_vid` | 128 bits aleatorios, base64url | `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age` igual a la de `ctpv_consent` | Si `medicion` es verdadero. Si ya existía con un formato válido, se vuelve a emitir **con el mismo valor**, para que siga siendo la misma persona y caduque con la nueva `ctpv_consent` |

- `CONSENTIMIENTO_VERSION` vale `1`. Una versión nueva del aviso que pida algo que el lector no aceptó (por ejemplo, la publicidad cuando vuelva el cargador, §9.7) la sube; entonces el aviso vuelve a aparecer para todos (§6, paso 1).
- **No se renueva sola:** solo se emite cuando el lector responde. Caduca a los 395 días y entonces el aviso vuelve a aparecer (P4).
- **No escribe en D1 al aceptar.** La persona nace con su primera página vista (§7.1).
- **Retirada** (`medicion` falso):
  - si llega **cualquier** `ctpv_vid`, válida o no: `Set-Cookie: ctpv_vid=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
  - solo si su formato es válido, y tras pasar el límite de ráfagas: con `waitUntil`, `UPDATE eventos SET vid = NULL WHERE vid = ?` y `DELETE FROM personas WHERE vid = ?`, en un `batch`.

  Los resúmenes ya cerrados no cambian (I-9). Los provisionales se recalculan solos en el siguiente cron. Si la escritura falla, se registra `{"event":"consentimiento_retirada_failed"}` sin el `vid`. La anonimización en D1 es de **mejor esfuerzo**: si falla o la frena el límite de ráfagas, la cookie ya se borró y el `vid` no vuelve a recibir vistas, y la purga de los 395 días borra lo que quede (§10).
- **Ráfagas.** Antes del `batch` de retirada se consulta `VISITA_LIMIT` con la clave `hashIp(ip, (CONTACT_IP_HASH_SALT || 'visita-rate-limit') + ':consentimiento')`. Si se supera, se responde igual (204 con las cookies), se omite la escritura y se registra `{"event":"consentimiento_rate_limited"}` sin la clave. `isSameOrigin` no protege contra peticiones fabricadas a mano (`src/lib/request-origin.ts`), y la retirada acepta cualquier `vid` con formato válido: el límite protege a D1 (T7). La clave no se guarda (I-2). Si el limitador falla, se deja pasar la escritura, igual que en `/api/visita`. Las cookies se emiten desde cualquier host que llegue al Worker, pero la anonimización en D1 solo se hace si el host es `cuidatuperroviejo.com`, con el mismo filtro que `/api/visita` (§7, paso 2). Así se declara en `docs/seguridad-aplicada.md`.

### 9.4 Cargador de AdSense según el modo

| Modo | `BaseLayout.astro` | Cookies de Google (I-1) | Condición H9 de `docs/seguridad-aplicada.md` |
| --- | --- | --- | --- |
| `null` | La etiqueta actual, idéntica byte a byte a la de `main` | El cargador puede escribir cookies de Google sin consentimiento. Se acepta durante la revisión (P11) y, tras una aprobación, como máximo 30 días con el mensaje europeo publicado (P12). Las políticas lo declaran | Sin cambios |
| `'propio'` | La línea del cargador **se borra** (no se condiciona). Se añade `<meta name="google-adsense-account" content="ca-pub-5094917394495886">` en `<head>`. `public/ads.txt` no cambia | Ninguna: no hay código de Google | El PR B cambia H9, su prueba y el registro de seguridad en el mismo PR: la prueba comprueba sobre `dist/` que ningún HTML contiene `adsbygoogle.js` y que todos llevan la metaetiqueta |
| `'tcf'` | Se define en la SDD 1.2 | Solo según el TCF y la tabla de estados de la SDD 1.2 | Se define en la SDD 1.2 |

### 9.5 Políticas

El PR que cambia de modo actualiza `politica-de-privacidad.astro` y `politica-de-cookies.astro` para que digan lo que hace el sitio en ese modo:

- las cookies `ctpv_consent` y `ctpv_vid`: finalidad, duración (395 días) y que son propias;
- cómo cambiar o retirar la elección («Preferencias de cookies») y qué se borra al retirarla;
- que con GPC se aplica el rechazo;
- el estado de AdSense: en el modo `'propio'`, que el código de anuncios está retirado y no se cargan proveedores publicitarios; en el modo `'tcf'`, lo que exige Google (I1, pregunta 7) y la CMP de Google en el EEE.

El PR A (núcleo) no toca las políticas: con `AVISO_MODO = null` y durante la revisión siguen describiendo lo que hace el sitio. Tras una aprobación, cambian el mismo día (§9.1, punto 3).

### 9.6 Modo `'tcf'` (fase 2b): esbozo, no vinculante hasta la SDD 1.2

La SDD 1.2 lo concretará a partir de este esbozo, tomado de I1 (arquitectura 1 y §2):

- La CMP de Google se carga en todo el mundo. La región la decide `__tcfapi('ping')`: el aviso propio solo aparece si `gdprApplies === false`. No se usa `request.cf.country`.
- El aviso propio fuera del EEE pide medición y publicidad.
- El puente vive en la pieza de la fase 2b, no en `visitas.ts`. Escucha `__tcfapi('addEventListener')` a través de `googlefc.callbackQueue` y **solo** llama a `POST /api/consentimiento` con `eventStatus === 'useractioncomplete'`. Con `tcloaded` nunca emite cookies.
- `medicion` = finalidades IAB 1, 8 y 9 de «uso propio» (`publisher.consents`); `publicidad` = finalidad 1 y proveedor 755.
- «Preferencias de cookies», en el EEE, llama a `googlefc.showRevocationMessage()`.
- P4 en el EEE: si llega `tcloaded` sin `ctpv_consent` vigente, se llama a `googlefc.showRevocationMessage()` a través de `googlefc.callbackQueue`.
- P10: con GPC no se carga la CMP y las peticiones de anuncio quedan pausadas.
- La etiqueta del cargador con la línea de `pauseAdRequests` y la tabla de estados de I1.
- «Maximize message coverage» desactivado en la cuenta, salvo que el propietario acepte el caso límite.
- Ruptura de serie en el panel el día en que el EEE pasa del aviso propio al mensaje de Google, si antes estuvo en el modo `'propio'`.

**Requisitos para redactar la SDD 1.2** (no necesitan el veredicto):

1. Comprobación en el navegador, sin cambiar producción, de que `pauseAdRequests=1` detiene `/pagead/ads` con anuncios automáticos (verificación V-F1). Si no los detiene, la tabla de estados se rehace.
2. Decisiones del propietario: el riesgo residual del cargador con GPC en el EEE (V-F2); la variante estricta (I1, «Comportamiento del cargador fuera del EEE»); y, con `'r'` o `publicidad = 0`, si las peticiones quedan pausadas o se reanudan con `requestNonPersonalizedAds=1`, que también usa cookies y choca con P2.
3. Lo que I1 deja «sin verificar» se escribe como condición, no como hecho: `showRevocationMessage()` automático (V-N1), `publisher.consents` y que la CMP de Google devuelva `gdprApplies: false` fuera del EEE.

**Requisitos para fusionar la 2b:**

1. Veredicto de aprobación.
2. El propietario comprueba en su cuenta, sin compartir credenciales: (a) que «Privacidad y mensajes» permite crear el mensaje europeo; (b) si «Maximize message coverage» está activo; (c) que «uso propio de datos» ofrece las finalidades 1, 8 y 9.
3. Las condiciones del requisito de redacción 3, comprobadas.
4. Una prueba desde una conexión del EEE: la hace el propietario o una sesión con salida europea.

### 9.7 Reposición del cargador tras un rechazo: esbozo, no vinculante hasta su propia versión de la SDD

P11 retira el cargador tras un rechazo «hasta antes de la siguiente solicitud». Reponerlo **no** necesita una aprobación: tiene su propia versión de la SDD (1.2-R), que se redacta cuando el propietario decida pedir la siguiente revisión. Esa versión cubre lo que pedía V-C1:

- **Arquitectura 2 con cargador y sin cuenta aprobada.** Probablemente no hay mensaje de Google sin cuenta aprobada (**sin verificar**: I1, «Lo que queda sin verificar»). El aviso propio sigue en todo el mundo y pasa a pedir medición y publicidad.
- **«Maximize message coverage».** El propietario comprueba si está activo y lo desactiva; si no puede, la versión declara el riesgo de dos avisos en el EEE (P3).
- **`CONSENTIMIENTO_VERSION` sube a 2**, para pedir la publicidad a quien solo aceptó la medición.
- **Estados del cargador** con la línea de `pauseAdRequests` (I1), condicionada a V-F1.
- **H9 y políticas**, en el mismo PR.

**Requisitos para redactarla:** la decisión del propietario de pedir otra revisión; las comprobaciones de «Maximize message coverage» y de V-F1; y las decisiones del propietario que I1 aplica igual a las arquitecturas 1 y 2: la variante estricta y, con `'r'` o `publicidad = 0`, peticiones pausadas o `requestNonPersonalizedAds=1` (§9.6, requisito de redacción 2).

## 10. Cron y retención

`src/worker.ts` exporta un `scheduled` compuesto:

```ts
import { scheduled as scheduledRum } from './lib/admin/audience-archive';
// scheduledRum recibe exactamente (controller, env). Nunca ctx: el tercer parámetro de
// runArchiveSchedule es un transport, y ctx lo rompería sin error visible.
const results = await Promise.allSettled([scheduledRum(controller, env), visitasCron(env, controller.scheduledTime)]);
```

Cada tarea registra su fallo por separado. El cron sigue siendo `0 8 * * *` (02:00 local). Después de la fase 4 solo queda `visitasCron`.

`visitasCron`, en orden:

**Fin de un periodo:** es el `inicio` del periodo siguiente a las 00:00 locales, exclusivo (06:00 UTC). Para un día, el día siguiente; para una semana, el lunes siguiente; para un mes, el día 1 del mes siguiente.

1. **Recalcular.** Se recalculan los resúmenes y desgloses de **todos los días completos** de los **últimos 35 días locales** que no tengan resumen o lo tengan `provisional`, y de cada semana y mes que los contengan, aunque esos periodos sigan en curso. Así, si el cron deja de ejecutarse unos días, la siguiente ejecución recupera los días perdidos antes de cerrar nada.
   - Un periodo sin eventos recibe igualmente su fila, con todos los contadores a 0. **Una fila con ceros significa «calculado: no hubo nada»; la ausencia de fila significa «no calculado»** y el panel la muestra como «No disponible» (I-4).
   - Sentencia: `INSERT … SELECT … WHERE true ON CONFLICT (tipo, inicio) DO UPDATE SET … WHERE resumenes.estado = 'provisional'`. El `WHERE true` es obligatorio en SQLite con `INSERT … SELECT … ON CONFLICT`: sin él hay un error de sintaxis. El `WHERE` del `DO UPDATE` también es obligatorio: sin él, el trigger de I-9 abortaría la sentencia completa al tocar un periodo cerrado.
   - Los desgloses de un periodo cerrado se omiten antes de escribir.
   - Una caída del cron de más de 35 días necesita una recuperación explícita, mediante una solicitud de cambio y un procedimiento.
   - **Nunca se calcula un día anterior a `CONTADOR_DESDE`** (`src/lib/visitas/config.ts`): el día local en que la fase 1 llega a producción. Sin esta regla, el primer cron escribiría filas con ceros para los 35 días anteriores al contador y cerraría de inmediato las de más de 3 días, que por I-9 ya no se podrían corregir. Un día anterior no tiene fila; una semana o un mes que contiene `CONTADOR_DESDE` sí se calculan, con los días que tengan, y el panel los rotula como parciales (§11). El primer día también es parcial, porque el despliegue ocurre a mitad del día.
   - La fase 1 fija `CONTADOR_DESDE` con el día local previsto del merge. Si el merge se hace otro día, se actualiza en el mismo PR antes de fusionar. Ante la duda, se elige un día **posterior**: perder unas horas de datos es reversible; un día cerrado con ceros falsos no lo es.
2. **Cerrar.** Un periodo pasa a `estado = 'cerrado'` cuando se cumplen las dos condiciones:
   - su fin más 3 días es anterior a `scheduledTime`;
   - la propia ejecución lo ha recalculado con éxito en el paso 1. Si el recálculo falla, el periodo no se cierra y queda para la ejecución siguiente.

   Las vistas que lleguen después del cierre no entran en su resumen, y esto queda documentado.
3. **Purgar** `eventos` con `ts` anterior a ahora − 395 días, y `personas` con `ultima_ts` anterior a ahora − 395 días.
4. Registrar `{"event":"visitas_cron", recalculados, cerrados, purgados}`.

**Lo que vive siempre:** los resúmenes y desgloses de día, semana y mes. Las personas de semana y mes se calculan al cerrar el periodo, mientras sus eventos aún existen. Así el histórico de personas por mes no se pierde a los 13 meses.

`personas_nuevas` vuelve a contar como nueva a quien llevaba más de 395 días inactivo (su fila se purgó) o a quien retiró el consentimiento y luego vuelve a aceptar. Es coherente con la cookie, que dura lo mismo.

**Periodos en curso** (hoy, semana actual y mes actual): el panel los calcula en vivo desde `eventos` con el índice `(dia, clase)`.

## 11. Panel (fase 3)

**Lectura:** solo lee. Consultas en `src/lib/visitas/panel.ts`, que lee los resúmenes de los periodos cerrados o provisionales y los `eventos` del periodo en curso.

**Tarjetas** (en `/admin` y en `/admin/visitas`):

| Tarjeta | Se compara con |
| --- | --- |
| **Hoy** hasta ahora | Ayer hasta la misma hora |
| **Ayer** | El mismo día de la semana anterior |
| **Esta semana** hasta ahora | La semana anterior, de lunes a la misma hora |
| **Este mes** hasta ahora | El mismo tramo del mes anterior |

Cada tarjeta muestra:

- páginas vistas, rotuladas «sin bots identificables»;
- personas, con el rótulo «Personas (aceptaron cookies)»;
- visitas;
- porcentaje de aceptación.

**Antes del aviso de cookies:** la constante `AVISO_COOKIES_DESDE` (`src/lib/visitas/config.ts`) vale `null` hasta que el PR de activación de la fase 2 la fija con el día local de su despliegue.
- Mientras vale `null`, personas, visitas, personas nuevas y aceptación se muestran como «Disponible cuando se active el aviso de cookies», nunca como 0 ni 0 %.
- Después, esas métricas solo se muestran para periodos que empiezan ese día o más tarde. Un periodo que termina antes se rotula «Antes del aviso de cookies». Un periodo que lo contiene, **incluido el propio día de `AVISO_COOKIES_DESDE`**, se rotula «parcial: aviso activo desde …», igual que con `CONTADOR_DESDE`, y en todas las vistas que lo muestren, incluida la tabla mensual de personas (auditoría del PR #206, F1). Rotular el propio día lo añade el PR A en `estadoAviso`.
- Una comparación de personas, visitas o aceptación cuya base termina antes del aviso, o lo cruza, dice «Sin base de comparación».
- La aceptación solo se calcula si `vistas_a + vistas_r + vistas_g > 0`; si no, se muestra «Sin respuestas al aviso».

La fase 1 crea la constante con `null` y el PR de activación la cambia. Se fija con la misma regla que `CONTADOR_DESDE` (§10): el día local previsto del merge y, ante la duda, un día **posterior**, porque un día anterior al aviso mostraría personas a 0 que no se pudieron contar. Como el endpoint ignora `ctpv_vid` antes de ese día (§7, paso 8), un día posterior solo pierde las personas de unas horas. El PR A **NO DEBE** cambiarla.

**Inicio del contador:** un periodo que termina antes de `CONTADOR_DESDE` (§10) se muestra como «Antes del contador», no como 0 ni como «No disponible». Un periodo que lo contiene, incluido el propio día de inicio, se rotula «parcial: contador activo desde …». Una comparación cuya base cae antes del contador, o la cruza, dice «Sin base de comparación». Los gráficos no dibujan días anteriores a `CONTADOR_DESDE`.

**Gráficos y desgloses:**

- Diario de 30 o 90 días, con una línea de «últimos 7 días».
- Mensual con todo el histórico. Los meses provisionales van rayados.
- Últimos 28 días frente a los 28 anteriores.
- Desgloses top 10 con «Otros»: páginas, procedencia (tipo y host), países, dispositivo y navegador. Se eligen por mes, con enlaces a los últimos 6 meses: los meses cerrados o provisionales salen de `desgloses` con `tipo = 'mes'` y el mes en curso se calcula en vivo (§10).
- Las personas nuevas y las recurrentes se muestran por separado. **Recurrentes = personas − personas nuevas, con un mínimo de 0.** El mínimo cubre el caso de §7.1 en que `personas_nuevas` supera a `personas`; nunca se inventan personas (I-6).
- Transparencia: bots por motivo, inválidos y vistas del dueño excluidas.

**Presentación:**

- Sin dependencias de gráficos: SVG generado en el servidor, como `AdminEvolution.astro`, con colores validados y una tabla accesible.
- Paleta crema y verde, modo oscuro y legible a 390 px.
- `Cache-Control: private, no-store` (`privateHeaders`).
- Referencia visual: `StatCard` y `BarList` de Linkzip.

**Regla de presentación:** una variación sobre una base de cero dice «Sin base de comparación», salvo que ambos valores sean cero («Sin cambio»). Un error se muestra como «No disponible» (I-4).

## 12. Retirada de Cloudflare RUM (fase 4)

Requiere un procedimiento escrito y auditado antes de ejecutarse. Pasos:

1. Quitar del panel las tarjetas y el código RUM (`audience*.ts`, `AdminAudience`, `AdminEvolution` si queda sin uso, `scripts/admin/*` de RUM).
2. Dejar `scheduled` solo con `visitasCron`.
3. Quitar `CF_ANALYTICS_ACCOUNT_ID` y `CF_ANALYTICS_SITE_TAG` de `wrangler.jsonc`.
4. Tras el merge, el propietario borra el secreto `CF_ANALYTICS_TOKEN` y, si existe, `AUDIENCE_RECOVERY_TOKEN`, con «⌄ → Save».
5. Desactivar Web Analytics (auto-instalación) en la zona.
6. Quitar la mención de Cloudflare Web Analytics de las políticas.
7. Actualizar `docs/seguridad-aplicada.md`.
8. Conservar sin uso las tablas `audience_months` y `audience_days` de `CONTACT_DB`. Su borrado, si llega, irá en una migración aparte.

## 13. Configuración

`wrangler.jsonc` (fase 1):

- `d1_databases` con `VISITAS_DB` y `migrations_dir: "migrations-visitas"`;
- `ratelimits` con `VISITA_LIMIT` (`namespace_id: "1007"`, 60 por 60 s);
- tipos del Worker regenerados.

Secreto `VISITAS_OWNER_SECRET`: el propietario lo crea con `npx wrangler secret put` o con «⌄ → Save» **antes** del merge. Sin el secreto, la marca del dueño no funciona y el endpoint sigue contando: falla a favor del lector, y el panel avisa «Exclusión de dispositivos no configurada».

Dependencia nueva `isbot`, en la fase 1. Antes de tocar `package.json` hay que leer `docs/migracion-stack/README.md`.

`src/lib/visitas/config.ts` (fase 2):

- `AVISO_MODO: null | 'propio'`, con `null` hasta el PR B (§9.1). El tipo no admite `'tcf'` hasta la SDD 1.2;
- `CONSENTIMIENTO_VERSION = 1` (§9.3).

La fase 2 no añade bindings, secretos ni migraciones.

## 14. Criterios de aceptación comunes a todas las fases

- `npx astro build`, `npm run check` (0 errores), `npm test` y `npm run types:worker` sin diferencias.
- Pruebas con SQLite o D1 local reales sobre el esquema de §5: ningún SQL se valida solo con mocks.
- Capturas a 390 px y en escritorio, en claro y oscuro, cuando haya interfaz. Solo con datos ficticios (I-7).
- `docs/seguridad-aplicada.md` actualizado en el mismo PR con los endpoints, cookies, secretos y bindings nuevos.
- Ningún script inline nuevo. Si apareciera uno, se actualizan los hashes de la política Report-Only.
- Evidencias en el PR: comandos, resultados y lo que no se pudo verificar.
- Desviación de la SDD → solicitud en `docs/visitas/cambios/` y pausa en ese punto.

Los criterios específicos de cada fase están en su relevo.

## 15. Historial

| Versión | Fecha | Cambio |
| --- | --- | --- |
| 1.0 | 2026-12-08 | Primera versión a partir del plan v2 y sus dos auditorías |
| 1.0.1 | 2026-12-08 | Auditoría independiente de la SDD (`auditorias/2026-12-08-auditoria-sdd-v1.0.md`). Cambios: CHECK de `clase`/`motivo` a prueba de NULL (obs. 1); `scheduled` compuesto con la firma real del archivo RUM (obs. 2); rutas servidas por el Worker, 3xx y caducidad de las rutas inválidas (obs. 3); eventos desordenados (obs. 4); días del cron y `WHERE` del *upsert* de resúmenes (obs. 5); `personas_nuevas` tras purga o retirada (obs. 6). En los relevos: prueba de `waitUntil` real en la fase 1 (obs. 9) y rebase con regeneración del D1 local en la fase 3 (obs. 10) |
| 1.0.2 | 2026-12-08 | Reauditoría con el formato mínimo (`auditorias/2026-12-08-auditoria-sdd-v1.0.1.md`). Problemas de fondo: recuperación del cron hasta 35 días y cierre condicionado a un recálculo correcto (F1); fila con ceros frente a ausencia de fila (F2); `AVISO_COOKIES_DESDE` para no mostrar personas a 0 antes de la fase 2 (F3); «sin bots identificables» (F4); rentabilidad fuera de alcance y anotada (F5). Contradicciones: el dueño se filtra antes que la ruta (C2); etiquetas de dispositivo y navegador propias (C3). Incoherencias: §12 (I2); fin de periodo (I3); historial (I4); `MIN(primera_ts)` (I5); bytes, sal por defecto y recortes (I6); `WHERE true` (I8). C1, I1, I7 e I9 se corrigen en los relevos y el README |
| 1.0.3 | 2026-12-09 | Auditoría del PR #204 (`auditorias/2026-12-09-auditoria-pr-204-fase-1.md`). Bloqueante B1: `CONTADOR_DESDE` para que el cron no calcule ni cierre con ceros los días anteriores al contador (§10) y rótulos del panel para esos periodos (§11). F2: `ctpv_vid` se ignora mientras `AVISO_COOKIES_DESDE` sea `null` (§7, paso 8). C1: el límite de 512 bytes admite un caso extremo de pérdida (§6) |
| 1.1 | 2026-12-09 | Investigación I1 (PR #207) y decisión P11 del propietario. §9 reescrita: modos `null`, `'propio'` y `'tcf'` (§9.1); aviso propio solo con medición en el modo `'propio'` (§9.2); 404 con el modo `null`, `CONSENTIMIENTO_VERSION` y reemisión de `ctpv_vid` con el mismo valor (§9.3); cargador por modo y vuelta tras un rechazo (§9.4, V-C1); políticas por modo (§9.5); esbozo del modo `'tcf'` y requisitos de la SDD 1.2 (§9.6, V-F1, V-F2, V-N1). I-1 referida a las cookies del contador (N4). §4: la fase 2 en tres PR. §6: versión de la cookie y `visitas.ts` sin `__tcfapi`. Incorpora lo previsto para 1.0.4: ratifica las cuatro decisiones C1 de la auditoría del PR #206 (§11) y acepta, sin `batch`, el caso F2 (§7.1); F1 pasa a regla de §11 |
| 1.1.1 | 2026-12-09 | Auditoría de la 1.1 (`auditorias/2026-12-09-auditoria-sdd-v1.1.md`, APTO con observaciones). B1/F2: el aviso no se oculta si la llamada falla (§9.2). B2/F1: intervalo entre aprobación y 2b, decisión P12 pendiente y requisitos de la SDD 1.2 separados en redactar y fusionar (§9.1, §9.6). B3/C1: reposición del cargador tras un rechazo sin necesidad de aprobación (§9.7, fila en §4). F3: `ctpv_consent` sin marca de tiempo. F4: límite de ráfagas antes de la retirada. C2: marcas «sin verificar». C3: cookies de Google por modo (I-1, §9.4). C4: P11 sin interpretaciones del dueño (`decisiones.md`). C5: «sin cambios públicos» comprobable (§4). N1: el día de `AVISO_COOKIES_DESDE` es parcial y el endpoint ignora `ctpv_vid` antes de ese día (§7, §11). N2: commits de I1 y su verificación. N4: el modo `'tcf'` solo en §9.6 y fuera del tipo (§13). N5: el PR B borra la línea del cargador. N7: requisitos de la 1.2. N8: retirada con cualquier `ctpv_vid` y carrera aceptada (§7.1). N9: V-N2 no aplica, porque la SDD no usa la premisa «una cuenta rechazada no sirve anuncios». C6 y N6 se corrigen en el relevo |
| 1.1.2 | 2026-12-09 | Verificación de la 1.1.1 (`auditorias/2026-12-09-verificacion-sdd-v1.1.1.md`, APTO con observaciones). X-N1: «sin cambios públicos» solo sobre archivos que algún HTML carga y sin `<style>` propio (§4). X-C1, X-N2, X-C2 y X-C3: P12 con sus cuatro preguntas y sin nada vinculante hasta que responda (§9.1, §9.4). X-N4: cuatro valores. X-N5: requisitos de la 1.2-R. X-N6: filas del PR A en §4. X-N7: retirada de mejor esfuerzo (§9.3). X-N3 y X-N8 en `decisiones.md` y el relevo |
| 1.1.3 | 2026-12-09 | Decisión P12 del propietario (§9.1 y §9.4) y ratificación de las interpretaciones sobre P2, P3 y P11 (`decisiones.md`). Los informes de I1 pasan a `main` con el PR #210 |
| 1.1.4 | 2026-12-09 | Auditoría del PR #211 (`auditorias/2026-12-09-auditoria-pr-211-fase-2a.md`): sin «botón flotante de opiniones», que no existe (I4); 400 con claves de más y limitador que deja pasar si falla (C2, C3); host sin filtrar, declarado (C1); ningún archivo `/_astro/` de más con el modo `null` (I1) |
| 1.1.5 | 2026-12-09 | Verificación del PR #211 (`auditorias/2026-12-09-verificacion-pr-211-fase-2a.md`): la retirada solo anonimiza en D1 desde el host de producción, como hace el código (§9.3) |
