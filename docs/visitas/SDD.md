# SDD · Contador propio de visitas

| | |
| --- | --- |
| Versión | **1.2.5** (2026-12-19) |
| Dueño | Claude Code (sesión consultora y auditora del contador). Es el único que cambia este documento. |
| Base | Plan v2 `docs/admin/contador-propio-plan.md`, auditado dos veces: `docs/admin/auditoria-contador-propio-plan.md` y `docs/admin/auditoria-contador-propio-plan-v2.md` |
| Decisiones | `docs/visitas/decisiones.md` (P1–P14 del propietario y T1–T12 técnicas) |
| Investigación I1 | `docs/visitas/investigacion-adsense.md`, versión 2 (PR #207). Auditada en `auditorias/2026-12-09-auditoria-pr-207-fase-0b.md` y verificada APTO con observaciones en `auditorias/2026-12-09-verificacion-pr-207-fase-0b.md` |
| Verificación V-F1 | `docs/visitas/investigacion-adsense-vf1.md`: la pausa de las peticiones con anuncios automáticos, en el navegador |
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
| Modo `'tcf'`: línea de pausa, puente `src/scripts/puente-tcf.ts`, aviso con dos categorías y `publicidad` en el endpoint (§9.6) | `BaseLayout.astro`, `src/scripts/`, `AvisoCookies.astro`, `src/pages/api/consentimiento.ts` | 2b |
| Reposición del cargador antes de la siguiente solicitud tras un rechazo | Se define en la SDD 1.2-R (§9.7) | 2-R |
| Políticas: texto de la medición anónima | `politica-de-privacidad.astro`, `politica-de-cookies.astro` | 1 |
| Políticas: consentimiento, personas y estado de AdSense | las mismas páginas | 2 (activación propia, PR B) o 2b |
| Consultas del panel y páginas | `src/lib/visitas/panel.ts`, `/admin/visitas`, tarjetas en `/admin` | 3 |
| Retirada de Cloudflare RUM | Procedimiento §12 | 4 |

**Regla de fases:** solo la fase 1 crea migraciones en `migrations-visitas/`. Si otra fase necesita una, abre una solicitud de cambio. La fase 3 puede desarrollarse en paralelo con datos ficticios locales, pero **se fusiona después de la fase 1** y se rebasa sobre ella.

**La fase 2 se divide en tres PR** (decisión P11 del propietario, §9.1):

| PR | Qué | Cuándo se fusiona |
| --- | --- | --- |
| **2 · núcleo** (PR A) | Todo lo común y el modo `'propio'` completo, con `AVISO_MODO = null`. Con ese valor no hay cambios públicos (definición abajo): ni aviso, ni enlace del pie, ni cookies nuevas, y el cargador sigue igual (H9). No implementa nada del modo `'tcf'` | Cuando pase la auditoría y el propietario lo autorice. Puede ser durante la revisión de AdSense |
| **2 · activación propia** (PR B) | `AVISO_MODO = 'propio'`, `AVISO_COOKIES_DESDE`, borrado de la línea del cargador y metaetiqueta, H9 y políticas | Solo si la revisión de AdSense termina en **rechazo**, y con autorización del propietario. Se prepara antes, apilado sobre el núcleo |
| **2b · TCF** | El modo `'tcf'`: mensaje de Google en el EEE, el Reino Unido y Suiza, y aviso propio en el resto | Solo tras una **aprobación** y con los requisitos de §9.6. Se implementa antes del veredicto (§9.1, P12), apilada sobre `main` |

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
| `'tcf'` | Si la revisión termina en **aprobación** (arquitectura 1 de I1) | Mensaje europeo de Google en el EEE, el Reino Unido y Suiza; aviso propio en el resto | En el HTML, precedido por la línea de pausa (§9.6) |

Con cualquier modo, el contador sigue contando páginas vistas anónimas: el contador no depende de AdSense.

**Intervalo entre una aprobación y la fase 2b (decisión P12 del propietario, 2026-12-09).** P11 solo autoriza el modo `null` mientras dure la revisión. Si AdSense aprueba antes de que la 2b esté fusionada, el cargador quedaría en una cuenta que ya sirve anuncios, sin aviso fuera del EEE (P2) y sin aplicar GPC a AdSense (P10). Para acotar ese intervalo:

1. La SDD 1.2 y la 2b se **redactan e implementan antes del veredicto**. La 2b se fusiona solo con los requisitos de §9.6.
2. El día de la aprobación, el propietario publica el mensaje europeo en «Privacidad y mensajes». Se espera que lo muestre el propio cargador y proteja al EEE; que funcione sin más código está **sin verificar** y el propietario lo comprueba al publicarlo desde una conexión del EEE. Se publica ya con las cuatro opciones de «Configuración de la cuenta» de §9.6, sin resumirlas aquí. A quien responda en ese intervalo, la 2b le volverá a preguntar una vez, porque no tendrá `ctpv_consent` (§9.6, `tcloaded` sin cookie vigente). Con GPC no se le vuelve a preguntar: se reanuda según su respuesta (§9.6).
3. Ese mismo día, un PR de la vía exprés cambia en las políticas la frase «El sitio está en proceso de aprobación» y declara el mensaje de Google en el EEE.
4. El intervalo restante se acepta como riesgo declarado, con un **plazo máximo de 30 días**. Si se superan sin la 2b fusionada, el propietario vuelve a decidir.

El PR A no depende de P12.

### 9.2 Aviso propio (`AvisoCookies.astro` y `src/scripts/aviso-cookies.ts`)

Esta sección describe el modo `'propio'`. El modo `'tcf'` usa las mismas reglas con las diferencias de §9.6.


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
- En el modo `'propio'`, `publicidad` se ignora y se guarda siempre `p0`. En el modo `'tcf'` se guarda tal como llega (§9.6).
- Se llama con `fetch`, no con `sendBeacon`, para que se procese `Set-Cookie`.
- Responde **204** con `Cache-Control: no-store` y estas cookies:

| Cookie | Valor | Atributos | Cuándo |
| --- | --- | --- | --- |
| `ctpv_consent` | `v<CONSENTIMIENTO_VERSION>.m<0\|1>.p<0\|1>`, por ejemplo `v1.m1.p0`. **Sin marca de tiempo:** solo hay cuatro valores posibles por versión y no identifica a nadie (I-1) | `Path=/; Secure; SameSite=Lax; Max-Age=34128000` (395 días), **sin** `HttpOnly` porque los scripts la leen | Siempre |
| `ctpv_vid` | 128 bits aleatorios, base64url | `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age` igual a la de `ctpv_consent` | Si `medicion` es verdadero. Si ya existía con un formato válido, se vuelve a emitir **con el mismo valor**, para que siga siendo la misma persona y caduque con la nueva `ctpv_consent` |

- `CONSENTIMIENTO_VERSION` vale `1` con los modos `null` y `'propio'`, y `2` con el modo `'tcf'` viniendo de `null` (§9.6, «Versión y fecha»). Una versión nueva del aviso que pida algo que el lector no aceptó (por ejemplo, la publicidad cuando vuelva el cargador, §9.7) la sube; entonces el aviso vuelve a aparecer para todos (§6, paso 1).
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
| `'tcf'` | La etiqueta actual, idéntica byte a byte, precedida por la línea de pausa (§9.6) | Las de la tabla «Cookies de Google» de §9.6 | La 2b cambia H9, su prueba y el registro de seguridad en el mismo PR (§9.6) |

### 9.5 Políticas

El PR que cambia de modo actualiza `politica-de-privacidad.astro` y `politica-de-cookies.astro` para que digan lo que hace el sitio en ese modo:

- las cookies `ctpv_consent` y `ctpv_vid`: finalidad, duración (395 días) y que son propias;
- cómo cambiar o retirar la elección («Preferencias de cookies») y qué se borra al retirarla;
- que con GPC se aplica el rechazo;
- el estado de AdSense: en el modo `'propio'`, que el código de anuncios está retirado y no se cargan proveedores publicitarios; en el modo `'tcf'`, lo que exige Google (I1, pregunta 7) y, además:
  - el mensaje de Google en el EEE, el Reino Unido y Suiza, que guarda su propia decisión en el navegador, y los anuncios limitados para quien la rechaza;
  - fuera, el aviso propio con dos categorías y los anuncios no personalizados para quien rechaza, con sus cookies técnicas de Google (P13);
  - que el código de anuncios se descarga en cada página aunque no se responda, con las peticiones de anuncio pausadas, y que esa descarga envía a Google la IP y el agente de usuario (V-F1);
  - que retirar la publicidad no borra las cookies que Google ya escribió, y cómo borrarlas desde el navegador;
  - el caso límite de los dos avisos (§9.6, «La región manda aunque llegue tarde»);
  - y quita la frase «El sitio está en proceso de aprobación».

El PR A (núcleo) no toca las políticas: con `AVISO_MODO = null` y durante la revisión siguen describiendo lo que hace el sitio. Tras una aprobación, cambian el mismo día (§9.1, punto 3).

### 9.6 Modo `'tcf'` (fase 2b)

Vinculante desde la SDD 1.2. Aplica la decisión P13 del propietario y la verificación V-F1 (`investigacion-adsense-vf1.md`). Lo que lleva la marca **condición Cn** está sin verificar y se comprueba antes de fusionar (requisitos al final de esta sección). Si una condición falla, la 2b no se fusiona y se abre una versión nueva de la SDD, salvo C1, que ya tiene preparada su variante (C1-B).

**Principio (P13).** El contenido siempre se lee, se acepte o se rechace: no hay muro de cookies.

- En el EEE, el Reino Unido y Suiza responde el mensaje europeo de Google. Quien lo rechaza recibe los anuncios limitados que Google sirve sin consentimiento, si Google los sirve: los condiciona a la transparencia de los fines especiales y de Google como proveedor, y quien además se opone al interés legítimo puede no recibir ninguno (<https://support.google.com/admanager/answer/9882911>).
- En el resto, responde el aviso propio. Quien lo rechaza recibe anuncios no personalizados (`requestNonPersonalizedAds=1`).
- Con GPC, o mientras el lector no responde, el cargador está en el HTML con las peticiones de anuncio pausadas. Una respuesta explícita prevalece sobre GPC, también para los anuncios (§6, paso 1; interpretación de P13 ratificada el 2026-12-10, `decisiones.md`).

**Piezas.**

| Pieza | Ruta | Con `AVISO_MODO` distinto de `'tcf'` |
| --- | --- | --- |
| Línea de pausa delante del cargador | `BaseLayout.astro` | No está en el HTML |
| Puente entre la CMP de Google, el aviso propio, el cargador y el endpoint | `src/scripts/puente-tcf.ts`, procesado por Astro y servido como archivo, nunca en línea. La excepción de `assetsInlineLimit` de `astro.config.mjs` se amplía para él (antes, leer `docs/migracion-stack/README.md`) y una prueba comprueba que no quedó en línea | No llega a ningún HTML |
| Aviso propio con las dos categorías | `AvisoCookies.astro` y `src/scripts/aviso-cookies.ts` | Sigue §9.2 |
| `publicidad` guardada tal cual | `src/pages/api/consentimiento.ts` y `src/lib/visitas/` | Sigue §9.3 |

**Cargador.** Con `'tcf'`, `BaseLayout.astro` lleva esta línea, y solo esta, **inmediatamente antes** de la etiqueta del cargador:

```html
<script is:inline>(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script>
```

- La etiqueta del cargador sigue idéntica byte a byte a la de `main`.
- La CMP la carga el propio cargador cuando el mensaje europeo está publicado (**condición C1**). **Riesgo:** en V-F1 el script de `fundingchoicesmessages.google.com` salió en 2 de 16 corridas sin pausa y en ninguna de 16 con pausa (EE. UU., sin mensaje publicado). Es poca muestra, pero apunta en contra de C1. Por eso la 2b trae preparada la variante C1-B.
- **Variante C1-B.** La constante `CMP_ETIQUETA_PROPIA` de `src/lib/visitas/config.ts`, `false` por defecto. Con `true`, `BaseLayout.astro` añade, antes de la línea de pausa, la etiqueta que Google llama de **recuperación de bloqueo de anuncios** («Ad blocking recovery → Tagging»), copiada sin cambios de la cuenta. La SDD no fija su URL: vale la que entregue la cuenta.
  - Google la documenta para el mensaje de bloqueo de anuncios (<https://support.google.com/adsense/answer/14660912>, fc-api-docs). Que cargue el mensaje europeo con el cargador pausado es **condición C1-B**.
  - **Efecto declarado:** con la etiqueta puesta, Google detecta bloqueadores de anuncios en cuanto hay un mensaje europeo publicado (<https://support.google.com/admanager/answer/10711849>). Usar la etiqueta no es publicar el mensaje de bloqueo de anuncios, que sigue prohibido («Configuración de la cuenta»).
  - Con `true`, las políticas (§9.5) y la tabla «Cookies de Google» declaran esa segunda petición a Google en todas las páginas y regiones, y la detección de bloqueadores.
  - Si el propietario no tiene la etiqueta al implementar, la 2b deja la constante, sus pruebas y un marcador que hace fallar el build si vale `true` sin etiqueta. Las pruebas de H9 y de la Report-Only cubren los dos valores. Activarla es un PR pequeño, con auditoría, que incluye los cambios de políticas.
- La pausa detiene `/pagead/ads` con anuncios automáticos. Está verificado desde EE. UU. con la cuenta sin aprobar (V-F1, conclusiones 1 y 4). Google solo lo documenta para los bloques con `adsbygoogle.push`, así que se vuelve a comprobar antes de fusionar (**condición C5**).

**Región.** La decide la CMP de Google, no el sitio. No se usa `request.cf.country`.

- El puente crea `window.googlefc` y `googlefc.callbackQueue` si no existen y encola su función con la clave **`CONSENT_API_READY`**, que se ejecuta cuando `__tcfapi` está definido (<https://developers.google.com/funding-choices/fc-api-docs>). **No** usa `CONSENT_DATA_READY` para la región: esa clave espera a que se conozca el consentimiento y no llega en la primera visita.
- Al ejecutarse, llama a `__tcfapi('ping', …)` y a `__tcfapi('addEventListener', …)`, con el parámetro de versión `2.2`, el de los ejemplos de `CONSENT_API_READY` de fc-api-docs. `ping` sale de la CMP API v2 de la IAB y responde de inmediato, con `gdprApplies` quizá `undefined`. La región es el primer valor booleano de `gdprApplies` que devuelva cualquiera de las dos.
- Fuera del EEE se espera que la CMP de Google cargue y responda `gdprApplies: false` (**condición C2**). En el EEE, el Reino Unido y Suiza, `true` (**condición C7**).
- **Plazo de 5 s** desde que arranca el puente. Si no hay región, la página sigue «sin región» y se muestra el aviso propio (tabla). Es el caso de un bloqueador que corta `fundingchoicesmessages.google.com`.
- **La región manda aunque llegue tarde.** Si llega después del plazo, el puente aplica su fila como si hubiera llegado a tiempo:
  - con `false`, el aviso propio, visible o ya respondido, es el que toca;
  - con `true` y el aviso propio sin responder, lo oculta. Puede hacerlo directamente sobre `#aviso-cookies` (atributo `hidden`), fuera de los dos eventos del DOM, porque ocultar no cambia ninguna elección;
  - con `true` y el aviso propio ya respondido, el lector puede ver también el mensaje de Google. Es un caso límite, aceptado y declarado en las políticas.

**Estados.** «Cookie vigente» es una `ctpv_consent` válida con la versión actual (§6, paso 1). «Reanudar» es asignar `pauseAdRequests=0`. «No personalizados» es asignar `requestNonPersonalizedAds=1` y, en la misma tarea, `pauseAdRequests=0` (**condición C4**).

| Región | Situación | Aviso | Peticiones de anuncio |
| --- | --- | --- | --- |
| Sin región | Antes del plazo | Ninguno | Pausadas |
| Sin región | Plazo vencido, sin cookie vigente y sin GPC | Aviso propio | Pausadas hasta que llegue una región. Una respuesta se guarda, pero no reanuda nada |
| Sin región | Plazo vencido, con cookie vigente o con GPC | Ninguno | Pausadas hasta que llegue una región |
| EEE (`gdprApplies: true`) | `cmpuishown`: el mensaje de Google está a la vista | El de Google | Pausadas |
| EEE | `useractioncomplete` | — | Reanudar. Google sirve anuncios personalizados, no personalizados o limitados según la cadena TC |
| EEE | `tcloaded` con cookie vigente | Ninguno | Reanudar |
| EEE | `tcloaded` sin cookie vigente y sin GPC | `googlefc.showRevocationMessage()`, encolado en `googlefc.callbackQueue` (P4, **condición C3**). Borra la decisión guardada y vuelve a preguntar | **Pausadas** hasta el `useractioncomplete` que provoca. No se reanuda con la cadena anterior |
| EEE | `tcloaded` sin cookie vigente y con GPC | Ninguno automático | Reanudar: la cadena TC guardada es una respuesta explícita anterior. **Asimetría aceptada:** para la medición no cuenta, porque no hubo `POST`. La vista cuenta como `'g'` y no se vuelve a preguntar hasta que el lector pulse «Preferencias» |
| Fuera (`gdprApplies: false`) | Cookie vigente con `p1` | Ninguno | Reanudar |
| Fuera | Cookie vigente con `p0` | Ninguno | No personalizados |
| Fuera | Sin cookie vigente y sin GPC | Aviso propio | Pausadas hasta la respuesta; luego, según la fila de `p1` o `p0` |
| Fuera | Sin cookie vigente y con GPC (`'g'`) | Ninguno | Pausadas |

**Cuándo se llama a `POST /api/consentimiento`.**

- **Aviso propio:** al pulsar un botón, como en §9.2.
- **EEE:** con un `useractioncomplete`, solo si en esa página el puente vio antes un `cmpuishown`, si llamó a `showRevocationMessage()` o si no hay cookie vigente. Así, un `useractioncomplete` que la CMP repita al registrarse no renueva una cookie vigente (P4, «No se renueva sola»). En cambio, la respuesta dada en una página cuyo `POST` falló se guarda en la siguiente.
- **Tras `showRevocationMessage()`** (automático o desde «Preferencias»), Google recarga su script (fc-api-docs). No consta que la escucha anterior sobreviva. Encolar con `CONSENT_API_READY` no basta, porque con la API ya lista la función se ejecuta al momento, antes de la recarga. Por eso:
  - el puente guarda la función `window.__tcfapi` vigente al llamar;
  - comprueba cada 250 ms, durante 10 s como máximo, si `window.__tcfapi` es otra función, y entonces registra un `addEventListener` nuevo;
  - mientras tanto conserva la escucha anterior: si sigue viva, sus eventos valen igual;
  - una misma respuesta solo produce un `POST` por página, aunque llegue por las dos escuchas: no repite el `POST` si el `tcString` coincide con el del último `POST` de esa página;
  - el siguiente `useractioncomplete` se guarda aunque haya cookie vigente, para que una retirada desde «Preferencias» llegue al endpoint (P2, §9.2);
  - la llamada **automática** a `showRevocationMessage()` se hace como mucho una vez por página.

  Todo ello es **condición C9**.
- **Nunca** con `tcloaded` ni con `cmpuishown`.
- **Cuerpo en el EEE:** `{v:1, medicion, publicidad}`, con:
  - `medicion` = consentimiento a las finalidades 1, 8 y 9 en `publisher.consents` («uso propio de datos», con la base jurídica «consentimiento», **condición C3**);
  - `publicidad` = `purpose.consents[1]` y `vendor.consents[755]` (Google).
- **Si el `POST` falla en el EEE** (red, error o tiempo de espera de 10 s, como en §9.2), el puente lo reintenta una vez a los 3 s. Si vuelve a fallar, no muestra nada: el mensaje de Google ya se cerró. En la página siguiente, la CMP repite `useractioncomplete` (y se guarda, por la regla de arriba) o da `tcloaded` sin cookie (y se vuelve a preguntar, o se reanuda con GPC). Las dos salidas se aceptan.

**Otras reglas.**

- **El puente reanuda una sola vez por página** y nunca vuelve a pausar: una retirada surte efecto en la página siguiente. Se acepta.
- **«Preferencias de cookies»** (pie). Con `'tcf'`, el clic lo atiende **solo el puente**; `aviso-cookies.ts` no enlaza el botón.
  - En el EEE, el puente encola `googlefc.showRevocationMessage` en `googlefc.callbackQueue`.
  - Fuera del EEE y sin región, pide al aviso propio que se muestre con la elección actual.
- **Interfaz entre el aviso y el puente:** dos eventos del DOM en `document`.
  - `ctpv:mostrar-aviso`: lo emite el puente y el aviso se muestra.
  - `ctpv:consentimiento`: lo emite el aviso tras un 204, con `detail` `{medicion, publicidad}`, y el puente aplica la fila que corresponda.

  Ninguno de los dos importa al otro.
- **GPC en el EEE.** La CMP la carga el cargador y Google no lee GPC (I1, «GPC y Google»), así que el mensaje de Google puede aparecer también a quien envía GPC. El sitio no lo evita, porque P13 descarta la variante estricta. Lo que sí cumple: sin una respuesta explícita, las peticiones siguen pausadas. Es el riesgo residual que P13 acepta.

**Aviso propio en el modo `'tcf'`.** Mismas reglas que §9.2 (botones de igual prominencia, no modal, sin almacenamiento, error visible, ≤ 3 KB), con estas diferencias:

- No se muestra solo: lo muestra el puente con `ctpv:mostrar-aviso`.
- Una pregunta con dos categorías: medición de audiencia y anuncios personalizados de Google. «Aceptar» envía `{v:1, medicion:true, publicidad:true}` y «Rechazar», `{v:1, medicion:false, publicidad:false}`.
- El texto dice, en pocas palabras:
  - que el contenido se lee igual se acepte o no;
  - que al rechazar se muestran anuncios no personalizados, que usan cookies de Google para limitar repeticiones y evitar fraudes;
  - y enlaza a la política de cookies.
- En «sin región» el texto es el mismo, aunque en ese estado no se muestra ningún anuncio. Se acepta: es una sola pieza de texto.
- Va por encima de cualquier otro elemento fijo, con el `z-index` más alto que admita el navegador. Un anuncio ancla de los anuncios automáticos también puede usarlo y taparlo: **riesgo declarado**. El entorno de prueba de abajo sirve anuncios reales tras la aprobación: allí se intenta una captura de «Preferencias» con un anuncio ancla. Si no se consigue, el propietario acepta el riesgo por escrito antes del merge.

**Puente (`src/scripts/puente-tcf.ts`).**

- Pesa ≤ 3 KB minificado sin comprimir.
- No escribe cookies, no usa `localStorage` ni `sessionStorage`. Solo lee `ctpv_consent` y `navigator.globalPrivacyControl`.
- `visitas.ts` sigue sin leer `__tcfapi` ni `googlefc` (§6).
- Si `__tcfapi`, `googlefc` o el cargador fallan o no existen, la navegación sigue (I-5) y las peticiones de anuncio quedan pausadas.
- Pruebas con un `__tcfapi` y un `googlefc` simulados: la tabla de estados completa, el plazo de 5 s, la región tardía con los dos valores, las reglas del `POST` (incluido el `useractioncomplete` repetido al registrarse) y los eventos del DOM.

**Cookies de Google (I-1).**

| Situación | Cookies y almacenamiento de Google |
| --- | --- |
| EEE | Las que Google escriba según la cadena TC, y las de la propia CMP para guardar la decisión. Sin consentimiento a la finalidad 1, los anuncios limitados no usan cookies (documentado por Google; **sin verificar** en este sitio) |
| Fuera, con las peticiones pausadas | Del cargador, ninguna en V-F1 (EE. UU., cuenta sin aprobar). Salen tres peticiones a `pagead2.googlesyndication.com`, que llevan la IP y el agente de usuario. Lo que escriba la CMP fuera del EEE está **sin verificar**: se registra en C2 |
| Fuera, con `p1` | Las de los anuncios personalizados |
| Fuera, con `p0` | Las técnicas de los anuncios no personalizados: frecuencia, fraude e informes agregados (P13) |
| Con `CMP_ETIQUETA_PROPIA = true`, en todas las regiones | Además, la petición de la etiqueta de recuperación de bloqueo de anuncios y lo que escriba para detectar bloqueadores (**sin verificar**; se registra al repetir C2 y C7) |

**Coste declarado (P13).** Fuera del EEE no ven anuncios ni quien no responde, ni quien envía GPC sin responder, ni quien bloquea solo la CMP (sin región). El panel ya da la proporción de vistas `'n'` y `'g'` por país, pero no la cruza con la región ni con los ingresos. Medir ese coste queda para la parte de rentabilidad (§1, fuera de alcance).

**Configuración de la cuenta (la hace el propietario, sin compartir credenciales).** Mensaje europeo con:

1. «uso propio de datos» con las finalidades 1, 8 y 9 y la base jurídica **consentimiento**, no interés legítimo;
2. el botón «No consentir» visible en todos los países;
3. «Optimize consent message» desactivado;
4. «Maximize message coverage» desactivado, salvo que el propietario acepte por escrito el caso límite del respaldo (I1, «Hallazgo adicional»).

No se publica ningún otro tipo de mensaje (estados de EE. UU., IDFA ni bloqueo de anuncios). Hacerlo exigiría una versión nueva de la SDD.

**Endpoint.** Con `'tcf'`, `POST /api/consentimiento` guarda `publicidad` tal como llega (`p0` o `p1`). Todo lo demás sigue §9.3.

**Versión y fecha.**

- Cada cambio de modo que cambie lo que se pregunta fija `CONSENTIMIENTO_VERSION` en el **siguiente número no usado**, nunca en uno que ya haya usado otro modo. Así ninguna cookie de un modo anterior cuenta como vigente, porque la comprobación es `>=` (§6, paso 1).
- En el primer intento, viniendo del modo `null`, la 2b fija `2` y actualiza la copia de la versión que lleva `visitas.ts` (§6). Si la 2b se revierte y se vuelve a intentar, prevalece la regla general: `3`, porque quedan cookies `v2` en los navegadores.
- Si `AVISO_COOKIES_DESDE` vale `null`, la 2b la fija con la regla de §11.

**Venir del modo `'propio'`.** Si al fusionar la 2b el sitio está o estuvo en el modo `'propio'`, en el EEE las personas pasarían del aviso propio al mensaje de Google, y la serie de aceptación se rompería (I1, «P2 y el panel»). En ese caso la 2b no se fusiona sin una versión de la SDD que defina cómo marca el panel esa ruptura y qué número de versión toca. Viniendo del modo `null`, no hay ruptura.

**H9.** La 2b cambia H9, su prueba y el registro de seguridad en el mismo PR. La prueba, sobre `dist/`, comprueba:

- que cada HTML contiene exactamente una etiqueta del cargador, idéntica a la de `main`, precedida exactamente por la línea de pausa;
- con `CMP_ETIQUETA_PROPIA`, la etiqueta de recuperación de bloqueo de anuncios en su sitio;
- que la cabecera Report-Only **está** en el build (si se omite por superar los 2000 caracteres, la prueba falla) y lleva el hash de la línea de pausa.

**Retroceso.** Si tras el despliegue falla el mensaje en el EEE o desaparecen los anuncios fuera, se revierte el PR de la 2b con autorización del propietario, y se vuelve al modo `null`. Efectos:

- **Fuera del EEE**, quien rechazó o envía GPC vuelve a recibir anuncios personalizados. Es la situación de P12.
- **El plazo de 30 días de P12** sigue contando desde el día de la aprobación; el retroceso no lo reinicia.
- Si al revertir ya han pasado los 30 días, se revierte igual, pero el propietario decide en ese momento entre volver a intentar la 2b o retirar el cargador (PR B, modo `'propio'`).
- `AVISO_COOKIES_DESDE` vuelve a `null`: el panel oculta las personas medidas durante la 2b. Un segundo intento fija una fecha nueva, así que esas personas siguen ocultas en el panel; se acepta.
- «Preferencias» y el endpoint desaparecen (404). Quien tenga `ctpv_vid` no puede retirarla desde el sitio, pero el endpoint de visitas la ignora (§7, paso 8) y caduca sola. El PR de retroceso, además de revertir la 2b, añade una frase a las políticas que lo declara. El modo sigue siendo `null`.

Estas reglas aplican la interpretación de P12 ratificada por el propietario el 2026-12-10 (`decisiones.md`).

**Entorno de prueba antes del merge.** La 2b sin fusionar no está publicada en ningún dominio, y el mensaje de Google se configura por sitio. Por eso las condiciones que necesitan la CMP se prueban sobre **producción, modificada solo en el navegador de quien prueba**. Es una variante de la técnica de V-F1, que se hizo sobre `localhost`:

- se intercepta el documento HTML de `cuidatuperroviejo.com` y se inserta la línea de pausa **justo antes** de la etiqueta del cargador. El HTML del aviso, el botón «Preferencias de cookies» y la hoja de estilos del PR van donde los pone la compilación del PR (el aviso y el botón, en `<body>`), con los scripts compilados del PR (puente y aviso). Para C1-B, también la etiqueta de la cuenta;
- los archivos `/_astro/` del PR no existen en producción (404). Por eso:
  - Playwright los sirve desde el `dist/` del PR con `route.fulfill`;
  - con las DevTools, su contenido compilado se pega **en línea** en el HTML sustituido. La Report-Only no bloquea; solo informa, y esos informes también se cortan;
- no se despliega nada;
- se bloquean **todas** las peticiones que encajan con `cuidatuperroviejo.com/api/*` (contador, consentimiento, informes CSP y asistente) y con `*cloudflareinsights.com*`. En las DevTools de Chrome, con «Network request blocking» y esos dos patrones. La lista de comprobación pide confirmar en el panel «Network» que `/api/visita`, enviado con `sendBeacon`, aparece como bloqueado. Si no lo está, se detiene la prueba;
- cuando el puente o el aviso intentan `POST /api/consentimiento`, quien prueba anota el cuerpo bloqueado y crea a mano la cookie que habría emitido el endpoint: `ctpv_consent=v<CONSENTIMIENTO_VERSION del PR>.m<0|1>.p<0|1>`, con los atributos de §9.3. Es posible porque no es `HttpOnly`. Así C8 y las filas con cookie vigente se pueden comprobar sin escribir en producción.

La sesión implementadora entrega en el PR:

- el script de Playwright, que hace todo lo anterior solo, y su lista de comprobación;
- una alternativa sin instalar nada: las «Local overrides» y el «Network request blocking» de las DevTools de Chrome, paso a paso.

Quién y cómo:

- El propietario la ejecuta sin pulsar anuncios. Requiere el mensaje publicado, es decir, la aprobación y el punto 2 de los requisitos.
- La vista previa de Google (`?fc=alwaysshow&fctype=gdpr`, <https://support.google.com/adsense/answer/10924669>) muestra el mensaje sin tener en cuenta la región. Sirve **solo para ensayar** la lista y revisar el diseño del mensaje, nunca para dar por cumplida una condición: podría aprobar C1 en falso.
- C1, C3, C6, C7, C8 y C9 necesitan una conexión real del EEE, y C7 también del Reino Unido y de Suiza (VPN).

**Requisitos para fusionar la 2b:**

1. Veredicto de aprobación de AdSense.
2. Las cuatro opciones de «Configuración de la cuenta», hechas por el propietario, y la comprobación de que «Privacidad y mensajes» permite crear el mensaje europeo.
3. Condiciones con conexión del EEE (y del Reino Unido y Suiza para C7), sobre el entorno de prueba de arriba:
   - **C1:** con la línea de pausa, el mensaje europeo aparece. Si falla, se activa C1-B (**condición C1-B:** la etiqueta de la cuenta carga el mensaje con el cargador pausado) y se repiten con ella **todas** las condiciones que necesitan la CMP: C1, C2, C3, C6, C7, C8 y C9;
   - **C3:** `showRevocationMessage()` se abre encolado tras `tcloaded`, y `useractioncomplete` trae `publisher.consents` con 1, 8 y 9 cuando se acepta;
   - **C6:** con el puente insertado, tras un rechazo en el mensaje de Google, las peticiones se reanudan y `/pagead/ads` lleva `gdpr=1` y `gdpr_consent`;
   - **C7:** `gdprApplies: true` en el EEE, el Reino Unido y Suiza;
   - **C8:** el recorrido completo. Primera visita → mensaje → respuesta → un solo `POST` por respuesta (en el entorno de prueba, el endpoint está bloqueado: se ven el intento y su reintento a los 3 s, con el mismo cuerpo) → la página siguiente da `tcloaded`, sin `POST` y sin volver a preguntar. Se anota qué `eventStatus` trae la primera llamada de `addEventListener` en cada página. Si alguna vez es `useractioncomplete` sin cookie vigente, el puente renovaría una cookie caducada sin preguntar (P4): se informa al dueño de la SDD antes del merge;
   - **C9:** los dos recorridos de `showRevocationMessage()`. (a) Automático: con `tcloaded` sin cookie, el mensaje vuelve una sola vez, se responde y sale un `POST`, también tras la recarga del script de Google. (b) «Preferencias» con cookie vigente `m1`: se retira la medición y sale un `POST` con `medicion:false`.
4. Condiciones fuera del EEE:
   - **C2:** la CMP carga con la línea de pausa y responde `gdprApplies: false` antes del plazo. Se registran sus cookies y su almacenamiento. Necesita el mensaje publicado: la hace el propietario con su conexión de Costa Rica sobre el mismo entorno de prueba, o una sesión con navegador;
   - **C4:** `requestNonPersonalizedAds=1` y `pauseAdRequests=0`, asignados después de que cargue el cargador, producen una sola `/pagead/ads` con `npa=1`. La sesión implementadora, sobre una compilación local, como en V-F1;
   - **C5:** la pausa sigue deteniendo `/pagead/ads` con la versión del cargador del día (V-F1, escenario 1). Igual que C4.
5. Las políticas de §9.5 en el mismo PR.
6. Las interpretaciones de P12 y P13 ratificadas por el propietario (`decisiones.md`). Hecho el 2026-12-10.
7. Auditoría independiente del PR y autorización del propietario.

Si el plazo de 30 días de P12 vence antes de cumplirlos, el propietario vuelve a decidir (§9.1).

### 9.7 Reposición del cargador tras un rechazo: esbozo, no vinculante hasta su propia versión de la SDD

P11 retira el cargador tras un rechazo «hasta antes de la siguiente solicitud». Reponerlo **no** necesita una aprobación: tiene su propia versión de la SDD (1.2-R), que se redacta cuando el propietario decida pedir la siguiente revisión. Esa versión cubre lo que pedía V-C1:

- **Arquitectura 2 con cargador y sin cuenta aprobada.** Probablemente no hay mensaje de Google sin cuenta aprobada (**sin verificar**: I1, «Lo que queda sin verificar»). El aviso propio sigue en todo el mundo y pasa a pedir medición y publicidad.
- **«Maximize message coverage».** El propietario comprueba si está activo y lo desactiva; si no puede, la versión declara el riesgo de dos avisos en el EEE (P3).
- **`CONSENTIMIENTO_VERSION` sube al siguiente número no usado** (§9.6, «Versión y fecha»), para pedir la publicidad a quien solo aceptó la medición.
- **Estados del cargador** con la línea de `pauseAdRequests` (I1), que V-F1 verificó desde EE. UU.
- **H9 y políticas**, en el mismo PR.

**Requisitos para redactarla:** la decisión del propietario de pedir otra revisión; las comprobaciones de «Maximize message coverage» y de V-F1; y cómo se aplica P13 sin CMP de Google en el EEE: P13 resuelve la variante estricta y los no personalizados fuera del EEE, pero en el EEE cuenta con el mensaje de Google. Si el propietario elige Adsterra antes (P14), esa versión se redacta para Adsterra.

## 10. Cron y retención

`src/worker.ts` exporta un `scheduled` compuesto:

```ts
import { scheduled as scheduledRum } from './lib/admin/audience-archive';
// scheduledRum recibe exactamente (controller, env). Nunca ctx: el tercer parámetro de
// runArchiveSchedule es un transport, y ctx lo rompería sin error visible.
const results = await Promise.allSettled([scheduledRum(controller, env), visitasCron(env, controller.scheduledTime)]);
```

Cada tarea registra su fallo por separado. El cron sigue siendo `0 8 * * *` (02:00 local). Después de la fase 4 solo queda `visitasCron`.

Desde la 1.2.5 (solicitud `cambios/0001`), `src/worker.ts` envuelve ese `scheduled` y ejecuta en paralelo, con `Promise.allSettled`, `purgeOldQuestions(env.CONTACT_DB)` (`src/lib/assistant/metrics.ts`): borra el texto de las consultas del asistente con más de 180 días. No toca `VISITAS_DB` ni comparte estado con `visitasCron`; su fallo se registra como `scheduled_task_failed` con `task: assistant_questions_purge`. Tras la fase 4 esta tarea sigue en el `scheduled`.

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

- `AVISO_MODO: null | 'propio' | 'tcf'`, con `null` hasta el PR B o la 2b (§9.1). El tipo admite `'tcf'` desde la SDD 1.2; lo añade la 2b;
- `CONSENTIMIENTO_VERSION`: `1`, y `2` con el modo `'tcf'` viniendo de `null` (§9.3, §9.6);
- `CMP_ETIQUETA_PROPIA = false`: la variante C1-B, que añade la 2b (§9.6).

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
| 1.2 | 2026-12-09 | Decisión P13 del propietario (sin muro de cookies, anuncios limitados en el EEE, no personalizados fuera para quien rechaza, cargador pausado con GPC o sin respuesta) y verificación V-F1 (`investigacion-adsense-vf1.md`). §9.6 pasa a ser vinculante: línea de pausa, región por `gdprApplies` con plazo de 5 s, tabla de estados, puente `puente-tcf.ts`, aviso con dos categorías, cookies de Google por situación, configuración de la cuenta, `CONSENTIMIENTO_VERSION = 2`, H9, retroceso y requisitos de fusión con las condiciones C1–C5. §9.1 (P12: mensaje publicado ya con la configuración definitiva), §9.3, §9.4, §9.5, §9.7, §4 y §13 ajustados |
| 1.2.1 | 2026-12-09 | Auditoría de la 1.2 (`auditorias/2026-12-09-auditoria-sdd-v1.2.md`, NO APTO con tres bloqueantes acotados). B1: región con `CONSENT_API_READY`, `ping` y `addEventListener`, no con `CONSENT_DATA_READY`. B2/C1: con `tcloaded` sin cookie y sin GPC, pausa hasta el `useractioncomplete` que provoca `showRevocationMessage()`. B3: entorno de prueba sobre producción modificada solo en el navegador, con conexión del EEE. F1: región tardía, reglas del `POST` y reintento. F2: retroceso y plazo de P12. F3: variante C1-B (`CMP_ETIQUETA_PROPIA`). F4: coste, cookies de la CMP y anuncio ancla, declarados. C2 y F2 como interpretaciones de P13 y P12 pendientes de ratificar. I1: base jurídica «consentimiento» y cuatro opciones de la cuenta. I2: condiciones C6–C8. I3: el puente atiende «Preferencias» y eventos del DOM. I4: siguiente número de versión no usado. I5: cuatro valores por versión. N1, N2, N3, N4 y N8 |
| 1.2.2 | 2026-12-09 | Verificación de la 1.2.1 (`auditorias/2026-12-09-verificacion-sdd-v1.2.1.md`, APTO con observaciones y un bloqueante para la fusión). X-B1, X-C1, X-I3 y X-I4: entorno de prueba con todo `/api/*` y `cloudflareinsights.com` bloqueados, cookie creada a mano y puente en C6. X-F1: nueva escucha tras `showRevocationMessage()` y condición C9. X-F2 y X-N7: C1-B es la etiqueta de recuperación de bloqueo de anuncios, con su efecto declarado y sin URL fija. X-C2: con C1-B se repiten todas las condiciones de la CMP. X-C3: §9.1 remite a las cuatro opciones. X-C4: `3` en un segundo intento. X-I2: asimetría con GPC declarada. X-N1: versión `2.2`. X-N2: vista previa `?fc=alwaysshow`. X-N3, X-N4, X-N5 y X-N6 |
| 1.2.3 | 2026-12-10 | Interpretaciones de P12 y P13 ratificadas por el propietario. Verificación de la 1.2.2 (`auditorias/2026-12-10-verificacion-sdd-v1.2.2.md`, APTO con observaciones). Y-F1: nueva escucha cuando cambia `window.__tcfapi`, sin `POST` repetido por `tcString` y una sola revocación automática por página. Y-F2: la vista previa `?fc=alwaysshow` solo para ensayar. Y-C1: el entorno inserta «Preferencias» y sirve los scripts compilados. Y-C2: reintento visible en C8. Y-C3: frase de las políticas en el PR de retroceso. Y-N1 a Y-N5 |
| 1.2.4 | 2026-12-10 | Auditoría del PR #216 (`auditorias/2026-12-10-auditoria-pr-216-fase-2b.md`, APTO con observaciones). I2: con la región tardía `true`, el puente puede ocultar `#aviso-cookies` directamente. I3: en el entorno de prueba, solo la línea de pausa va justo antes del cargador; el aviso y el botón, donde los pone la compilación. N1: el `POST` del puente tiene el mismo plazo de 10 s que el aviso |
| 1.2.5 | 2026-12-19 | Solicitud `cambios/0001`, aprobada por el propietario el 2026-12-19: el `scheduled` de `src/worker.ts` suma, aparte y en paralelo, el borrado diario del texto de las consultas del asistente a los 180 días (§10). `crearScheduled` y `visitasCron` no cambian |
