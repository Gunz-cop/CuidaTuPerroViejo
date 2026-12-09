# SDD · Contador propio de visitas

| | |
| --- | --- |
| Versión | **1.0.3** (2026-12-09) |
| Dueño | Claude Code (sesión consultora y auditora del contador). Es el único que cambia este documento. |
| Base | Plan v2 `docs/admin/contador-propio-plan.md`, auditado dos veces: `docs/admin/auditoria-contador-propio-plan.md` y `docs/admin/auditoria-contador-propio-plan-v2.md` |
| Decisiones | `docs/visitas/decisiones.md` (P1–P10 del propietario y T1–T12 técnicas) |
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

1. **I-1.** Ningún lector recibe cookies ni identificadores sin haber aceptado la medición.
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
| Script del navegador | `src/scripts/visitas.ts`, cargado en `BaseLayout.astro` | 1, ampliado en 2 |
| Endpoint de páginas vistas | `src/pages/api/visita.ts` + `src/lib/visitas/` | 1 |
| Clasificación: bots, ASN, dispositivo, navegador, procedencia y ruta | `src/lib/visitas/clasificar.ts`, `asn-centros-datos.ts` | 1 |
| Marca de navegador e IPs del dueño | `src/lib/visitas/dueno.ts`, `/admin/visitas/ajustes`, `/api/admin/visitas/*` | 1 |
| Cron de resúmenes y purga, y `scheduled` compuesto | `src/lib/visitas/cron.ts`, `src/worker.ts` | 1 |
| Aviso de cookies y endpoint de consentimiento | `src/components/AvisoCookies.astro`, `src/pages/api/consentimiento.ts` | 2 |
| Políticas: texto de la medición anónima | `politica-de-privacidad.astro`, `politica-de-cookies.astro` | 1 |
| Políticas: consentimiento, personas y AdSense | las mismas páginas | 2 |
| Consultas del panel y páginas | `src/lib/visitas/panel.ts`, `/admin/visitas`, tarjetas en `/admin` | 3 |
| Retirada de Cloudflare RUM | Procedimiento §12 | 4 |

**Regla de fases:** solo la fase 1 crea migraciones en `migrations-visitas/`. Si otra fase necesita una, abre una solicitud de cambio. La fase 3 puede desarrollarse en paralelo con datos ficticios locales, pero **se fusiona después de la fase 1** y se rebasa sobre ella.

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
  1. Si existe la cookie `ctpv_consent` (fase 2), `'a'` cuando `m=1` y `'r'` cuando `m=0`.
  2. Si no existe y `navigator.globalPrivacyControl === true`, `'g'`.
  3. En otro caso, `'n'`.
  - En la fase 1 solo son posibles `'n'` y `'g'`.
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
   - Mientras `AVISO_COOKIES_DESDE` valga `null` (§11), `ctpv_vid` se ignora también con `c = 'a'`: antes del aviso ningún lector ha podido aceptar, así que una petición con `c = 'a'` y una cookie es fabricada y no debe crear filas en `personas`.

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

**Aviso (`AvisoCookies.astro`):**

- Aparece si no hay `ctpv_consent` y no hay GPC. Con GPC no aparece y se aplica el rechazo, salvo que el lector acepte de forma explícita desde el enlace del pie.
- Dos botones con la **misma prominencia**: «Aceptar» y «Rechazar».
- Texto breve con dos categorías, medición y publicidad, y enlace a la política de cookies.
- Enlace permanente en el pie: «Preferencias de cookies».
- Accesible por teclado y sin bloquear el contenido.

**`POST /api/consentimiento`:**

- Cuerpo `{v:1, medicion:boolean, publicidad:boolean}`. Comprueba el mismo origen.
- Se llama con `fetch`, no con `sendBeacon`, para que se procese `Set-Cookie`.
- Responde **204** con estas cookies:

| Cookie | Valor | Atributos | Cuándo |
| --- | --- | --- | --- |
| `ctpv_consent` | `v1.m<0\|1>.p<0\|1>.<emitido_s>` | `Path=/; Secure; SameSite=Lax; Max-Age=34128000` (395 días), **sin** `HttpOnly` porque el script la lee | Siempre |
| `ctpv_vid` | 128 bits aleatorios, base64url | `Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age` igual a la de `ctpv_consent` | Solo si `medicion` es verdadero y no existía ya |

- **No se renueva:** caduca con el consentimiento, y entonces el aviso vuelve a aparecer (P4).
- **Retirada** (`medicion` pasa a falso con una `ctpv_vid` presente):
  - `Set-Cookie: ctpv_vid=; Max-Age=0`;
  - con `waitUntil`: `UPDATE eventos SET vid = NULL WHERE vid = ?` y `DELETE FROM personas WHERE vid = ?`.

  Los resúmenes ya cerrados no cambian (I-9).
- **AdSense:** el script de `adsbygoogle.js` se carga según la conclusión de la investigación I1 (`docs/visitas/relevos/fase-0b-investigacion-adsense.md`). Hasta que I1 se apruebe, la fase 2 no se encarga y AdSense queda como hoy. Ese riesgo está declarado en el plan.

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

**Antes del aviso de cookies:** la constante `AVISO_COOKIES_DESDE` (`src/lib/visitas/config.ts`) vale `null` hasta que la fase 2 la fija con el día local de su despliegue.
- Mientras vale `null`, personas, visitas, personas nuevas y aceptación se muestran como «Disponible cuando se active el aviso de cookies», nunca como 0 ni 0 %.
- Después, esas métricas solo se muestran para periodos que empiezan ese día o más tarde. Un periodo que lo cruza se rotula «parcial: aviso activo desde …».
- La aceptación solo se calcula si `vistas_a + vistas_r + vistas_g > 0`; si no, se muestra «Sin respuestas al aviso».

La fase 1 crea la constante con `null` y la fase 2 la cambia.

**Inicio del contador:** un periodo que termina antes de `CONTADOR_DESDE` (§10) se muestra como «Antes del contador», no como 0 ni como «No disponible». Un periodo que lo contiene, incluido el propio día de inicio, se rotula «parcial: contador activo desde …». Una comparación cuya base cae antes del contador, o la cruza, dice «Sin base de comparación». Los gráficos no dibujan días anteriores a `CONTADOR_DESDE`.

**Gráficos y desgloses:**

- Diario de 30 o 90 días, con una línea de «últimos 7 días».
- Mensual con todo el histórico. Los meses provisionales van rayados.
- Últimos 28 días frente a los 28 anteriores.
- Desgloses top 10 con «Otros»: páginas, procedencia (tipo y host), países, dispositivo y navegador. Las personas nuevas y las recurrentes se muestran por separado.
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
