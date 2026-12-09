# Auditoría del PR #211 · fase 2, núcleo del aviso de cookies (PR A)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| PR | [#211](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/211), rama `feature/visitas-fase-2` (`ba734d6`). Base de la rama: `b0f5e4b` (PR #209). `origin/main` está en `daa312f` (con #207 y #210) |
| Marco | SDD 1.1.3 en `origin/main` (§2, §4 con la definición de «sin cambios públicos», §6, §7 paso 8, §7.1, §9.1 a §9.5, §11, §13 y §14), `decisiones.md` (P2, P3, P4, P10, P11, T7), relevo `relevos/fase-2-aviso-personas.md` (criterios 1 a 8 del PR A y su lista «No toca») y `docs/metodologia-agentes.md`. El PR se escribió contra la 1.1.2 (`86bfbaf`); la 1.1.3 solo añade P12 y ratificaciones que no afectan al PR A |
| Rol | Sesión auditora independiente. No corrige: no se tocó el código del PR, no hubo push, comentarios en GitHub, beacons ni consentimientos enviados a producción |
| Veredicto | **APTO con observaciones.** No hay bloqueantes para fusionar el PR A con `AVISO_MODO = null`. Hay una incoherencia frente a §4 que debe ratificar el dueño de la SDD o corregirse (I1), y observaciones menores para antes del PR B |

## Qué se revisó

- **Diff completo** `git diff origin/main...origin/feature/visitas-fase-2`: 23 archivos, +1185 −19. Código: `src/lib/visitas/config.ts`, `consentimiento-cookie.ts`, `consentimiento.ts`, `visita.ts`, `panel.ts`, `src/pages/api/consentimiento.ts`, `src/scripts/aviso-cookies.ts`, `src/scripts/visitas.ts`, `src/components/AvisoCookies.astro` y `src/layouts/BaseLayout.astro`. Pruebas: `tests/visitas-consentimiento.test.ts` (nuevo), `visitas-endpoint`, `visitas-panel` y `visitas-script`. Scripts: `scripts/visitas/comparar-dist.mjs`, `verificar-aviso.mjs` y `verificar-worker-fase2.mjs`. Además, `docs/seguridad-aplicada.md`, las cuatro capturas y su README.
- **Cuerpo del PR** con `gh api repos/Gunz-cop/CuidaTuPerroViejo/pulls/211 --jq .body`.
- **Conflictos:** `git merge-tree --write-tree origin/main origin/feature/visitas-fase-2` termina sin conflictos y GitHub da `mergeable_state: clean`. Desde la base de la rama, `main` solo cambió `TODO.md` y `docs/` (#207 y #210): ningún archivo de código.
- **Entornos de esta auditoría** (contenedor en la nube, 2026-12-09): cinco worktrees en el *scratchpad*, que se borraron al terminar: el PR tal cual, `origin/main` (`daa312f`), y dos copias del PR con `config.ts` modificado **solo en local** (`AVISO_MODO = 'propio'` con `AVISO_COOKIES_DESDE = '2026-12-01'` y con `'2026-12-10'`). Los arneses de navegador y Worker son propios de la auditoría (`aud/navegador.cjs`, `aud/worker.mjs` y `aud/comparar.py`, fuera del repositorio), no los del PR.

| Comando | Resultado |
| --- | --- |
| `npm ci` (PR y `main`) | Correcto |
| `npx astro build` (PR, `main` y las dos copias `'propio'`) | Correcto («Complete!») en los cuatro |
| `npm run check` | 0 errores, 0 avisos y 77 *hints* (los mismos que en las auditorías anteriores) |
| `npm test` (con `dist/` del PR) | **307 de 307 pasan**, 0 fallan |
| `npm run types:worker` | Correcto; `git status` limpio, sin diferencias |
| `node scripts/visitas/comparar-dist.mjs <main>/dist/client dist/client` (el del PR) | Sus seis PASS se reproducen |
| `python3 aud/comparar.py` (propio, independiente del del PR) | Ver criterio 1 |
| `node aud/navegador.cjs` contra `astro preview` de la copia `'propio'` | **10 de 10** comprobaciones (detalle en el criterio 2) |
| `node aud/worker.mjs` sobre el Worker compilado (workerd, D1 local, sin red) | `null`: 2 de 2; `'propio'` con aviso activo: 7 de 7; `'propio'` con el día anterior al aviso: 4 de 4 |

---

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **I-1 y P2.** Con `null` no se emite ninguna cookie (404 sin `Set-Cookie`, comprobado en pruebas y en workerd). En `'propio'`, un rechazo solo emite `ctpv_consent` (`v1.m0.p0`). Aceptar emite además `ctpv_vid`. El navegador no escribe cookies: un *setter* instrumentado de `document.cookie` registró 0 escrituras en Chromium.
- **I-2.** La clave del límite es `hashIp(ip, (sal || 'visita-rate-limit') + ':consentimiento')` y no se guarda. Ningún log lleva la clave ni el `vid`: lo comprobé en workerd tras 70 retiradas y con las pruebas de unidad del *batch* fallido.
- **I-5.** Si el endpoint falla (cancelado, 500 o colgado hasta 10 s), el aviso sigue visible con el error y la navegación continúa.
- **I-9.** Un resumen `cerrado` de prueba no cambia tras la retirada, ni en SQLite ni en D1 local.
- **T7.** El límite protege la retirada. En workerd, de 70 retiradas desde una IP se aplicaron 59 más la anterior, es decir, 60 por ventana. Se omitieron 11, con 11 líneas `consentimiento_rate_limited`.
- **Riesgo de la revisión de AdSense (P11/H9).** El cargador y `<head>` quedan idénticos (criterio 1).

## 2. Contradicciones

Ninguna encontrada frente a la SDD 1.1.3 ni al relevo. Se revisó cada DEBE/NO DEBE de §6, §7 paso 8, §9.2, §9.3, §11 y §13 contra el código y contra el comportamiento medido. Hay tres decisiones del implementador que la SDD no regula y que el PR declara. No contradicen nada, pero se anotan para el dueño de la SDD:

- **C1 · El endpoint no filtra el host** (`src/lib/visitas/consentimiento.ts:56-91`). Emite cookies y, en la retirada, escribe en D1 con cualquier host. `/api/visita` no escribe fuera de `cuidatuperroviejo.com` (§7, paso 2). Aquí la única escritura posible es anonimizar, está limitada y la protege `isSameOrigin`, así que el riesgo es bajo. Pero `docs/seguridad-aplicada.md:193` no lo dice. `workers_dev` y `preview_urls` están desactivados (línea 46), aunque la sección «Sin verificar» (líneas 263 y 269) aún no confirma que el alias `workers.dev` haya dejado de responder. **No bloqueante:** basta con declararlo en el registro de seguridad o en la SDD.
- **C2 · Cuerpo con exactamente tres claves** (`consentimiento.ts:40-46`): una clave de más da 400. Es una lectura razonable de «cualquier otra forma» (§9.3).
- **C3 · El limitador falla abierto** (`consentimiento.ts:98-104`), igual que `/api/visita` (`visita.ts:103-108`). Es coherente con el fase 1 auditado.

## 3. Incoherencias

### I1 · Un *chunk* nuevo se carga en todas las páginas con `AVISO_MODO = null`, y §4 no lo enumera entre las diferencias aceptadas (no bloqueante; ratificar o corregir)

- **Evidencia.** `dist/client/_astro/consentimiento-cookie.Dvgw73NJ.js` (372 bytes) es nuevo. Lo importa de forma estática el *chunk* de `visitas.ts` (`import{t as e}from"./consentimiento-cookie.Dvgw73NJ.js"`), sin `modulepreload` en el HTML. Por eso, en cada página vista de cada lector hay **una petición más a `/_astro/`, en cascada**, mientras el aviso está apagado. Vite lo separa porque `aviso-cookies.ts` también importa el lector, y Astro compila el script del aviso aunque ningún HTML lo renderice.
- **Frente a §4.** La definición admite «los nombres con hash de `/_astro/` (el *chunk* de `visitas.ts` cambia al ampliarse) y el CSS global». Un archivo nuevo que cargan todas las páginas no está en esa lista. No viola la comprobación del cuarto punto (no contiene `/api/consentimiento`) y el HTML es idéntico, pero es un cambio de red público. El PR lo declara y ofrece duplicar el lector.
- **Qué debe resolverse.** Una de dos:
  - el dueño de la SDD lo ratifica como diferencia aceptada (en `decisiones.md` o en la siguiente versión de la SDD);
  - o quien implementa elimina el *chunk* compartido (instrucciones en el veredicto).

  Esta auditoría recomienda lo segundo: cuesta unas 15 líneas y deja la red como en `main`.

### I2 · `config.ts` entra en el *bundle* del navegador con código muerto (menor)

`consentimiento-cookie.ts` importa `CONSENTIMIENTO_VERSION` de `config.ts`, y el *chunk* publicado arrastra `var e=864e5;395*e,3*e;`: restos de constantes del servidor que el minificador no elimina. Son 25 bytes inofensivos, pero `config.ts` pasa a ser un módulo compartido con el navegador sin que lo diga su cabecera. Si se corrige I1 duplicando el lector, conviene que la constante de versión del navegador no importe `config.ts` entero, o que una prueba verifique que coincide con la del servidor.

### I3 · El texto del aviso dice «una cookie» y «con tu permiso», pero también se guarda una al rechazar (menor; antes del PR B)

`src/components/AvisoCookies.astro:23`: «Con tu permiso guardamos una cookie propia para saber cuántas personas leen el sitio». Al aceptar se guardan dos (`ctpv_consent` y `ctpv_vid`). Al rechazar se guarda `ctpv_consent` (`v1.m0.p0`), como admite la interpretación de P2 en `decisiones.md:30`. Es la cookie de medición (`ctpv_vid`) la que exige permiso, así que el texto no es falso, pero puede leerse como «sin permiso no hay cookies». No afecta al PR A, porque con `null` no se publica. **Antes del PR B**, que las políticas (§9.5) lo expliquen. Si el propietario lo prefiere, que el aviso diga «una cookie de medición».

### I4 · La SDD y el relevo citan un «botón flotante de opiniones» que no existe (para el dueño de la SDD)

§9.2 y el criterio 6 del relevo exigen no tapar «el botón flotante de opiniones». `src/components/FeedbackWidget.astro` no tiene posición fija: va dentro del artículo. El único flotante es `.ac-toggle`. El PR lo señala con acierto. Hay que corregir la redacción en la siguiente versión de la SDD; no afecta al PR.

### I5 · Referencias de versión (cosmético)

Los comentarios de código, `docs/visitas/capturas-fase-2/README.md` y el cuerpo del PR citan «SDD 1.1.2». Tras el merge, `main` tendrá la 1.1.3 y la numeración de secciones es la misma. No hace falta cambiarlo.

### Observaciones de interfaz (no bloqueantes)

- A 390 px, el aviso sin responder ocupa 234 px de 844 (de 594 a 828) y tapa parte de los botones del *hero* de la portada y, en la calculadora de calidad de vida, la barra fija `#qol-stickybar` (`z-40` frente a `z-50`). No es modal y ninguno de los dos es un botón protegido por §9.2. Con el panel del asistente abierto, el panel queda por encima del aviso (mismo `z-50`, posterior en el DOM) y su campo de texto sigue accesible.

## 4. Bloqueantes

Ninguno encontrado para fusionar el PR A con `AVISO_MODO = null`. Para afirmarlo se revisó:

- «Sin cambios públicos» (§4) con un comparador propio, independiente del del PR (criterio 1);
- el endpoint en SQLite y en workerd con D1 local, en los tres modos;
- el navegador en el modo `'propio'` local;
- los límites de la lista «No toca» del relevo;
- los comandos de §14;
- que no haya conflictos con `origin/main`.

I1 debe quedar resuelto (ratificado o corregido) **antes de fusionar**, pero no bloquea por sí solo: el PR lo declara, no viola ninguna comprobación literal de §4 y su coste es una petición de 372 bytes, cacheable.

## Criterios del relevo (PR A)

| # | Criterio | Estado | Evidencia de esta auditoría |
| --- | --- | --- | --- |
| 1 | Sin cambios públicos con `null`; H9; 404 sin cookies | **Cumple, con I1** | Comparador propio (`dist/` del PR frente a `main` `daa312f`). Los 49 HTML son idénticos tras normalizar los hashes de `/_astro/`; sin normalizar, la portada solo difiere en dos nombres de archivo. Los scripts en línea son los mismos en las 49 páginas, y `_headers` y `_redirects` son idénticos byte a byte. Exactamente una etiqueta del cargador por HTML, idéntica a la de `main`. Siguiendo los `import` de forma transitiva, 35 archivos de `/_astro/` se cargan y ninguno contiene `/api/consentimiento`; solo lo contiene el *chunk* del aviso, que no carga nadie. Ningún HTML contiene `aviso-cookies`, «Preferencias de cookies» ni `ctpv_consent`. `AvisoCookies.astro` no tiene `<style>`. El CSS global solo **añade** seis reglas de utilidad y no quita ninguna. `git diff` de `BaseLayout.astro`: dos `import`, la línea del pie y la del cuerpo, nada en `<head>`. `tests/csp-report-only.test.ts` sin cambios y en verde. En workerd con `null`: 404 sin `Set-Cookie` al aceptar, al retirar y con otro origen, sin escritura en D1 |
| 2 | Navegador, modo `'propio'` | **Cumple** | Chromium sin la marca de automatización, terceros bloqueados. **Antes de responder:** aviso visible, `c = 'n'`, sin cookies `ctpv_*`, `localStorage` vacío, en `sessionStorage` solo `ctpv-assistant-v1-open` (lo escribe `AssistantChat`), 0 escrituras en `document.cookie`. **Aceptar:** `ctpv_consent = v1.m1.p0` sin `HttpOnly` y legible (`document.cookie === 'ctpv_consent=v1.m1.p0'`); `ctpv_vid` de 22 caracteres con `HttpOnly`, `Secure`, `Lax`, `Path=/` y 395 días; el siguiente beacon lleva `c = 'a'` y el aviso no vuelve. Reaceptar desde el pie reemite el mismo `vid`. **Retirada desde el pie con el endpoint caído** (petición cancelada y también 500): error con `role="alert"`, aviso visible, botones activos y `ctpv_vid` conservada; al reintentar, `ctpv_vid` desaparece, queda `v1.m0.p0`, el foco vuelve al botón del pie y `c = 'r'`. **Rechazar:** solo `v1.m0.p0` y `c = 'r'`. **Primera respuesta con el endpoint colgado:** error a los 10 437 ms, sin cookies, y un enlace sigue navegando. **Versión:** `v0.m1.p0`, `basura`, `v1.m1` y `v1.m1.p0.1700000000` hacen que el aviso salga con `c = 'n'`; `v2.m0.p0` (mayor) no lo muestra y da `c = 'r'`. **GPC:** sin aviso ni cookies y `c = 'g'`; tras aceptar desde el pie, `c = 'a'` |
| 3 | Endpoint (pruebas reales) | **Cumple** | `tests/visitas-consentimiento.test.ts` sobre SQLite con `0001_esquema.sql`: 404, 403 (otro origen y sin `Origin`), 413 a 257 bytes (que en caracteres cabrían), 204 a 256, 400 en nueve formas, `no-store`, atributos exactos, `p0`, reemisión del mismo `vid`, `Max-Age=0` con un `vid` mal formado sin límite ni D1, retirada en `batch` transaccional, clave `':consentimiento'` con y sin sal, límite superado → 204 sin escritura con su log, *batch* fallido → nada aplicado y log sin `vid`. Repetido en workerd: 403, 413, 400, `publicidad: true` → `p0` y `Max-Age=0` con `ctpv_vid=xx` |
| 4 | Worker de punta a punta | **Cumple** | Arnés propio sobre el Worker compilado (workerd, D1 local, salida a la red bloqueada, sin peticiones externas). **Con `AVISO_COOKIES_DESDE = '2026-12-01'`:** aceptar → 204, `no-store`, ninguna fila en `personas`; dos páginas vistas con `c = 'a'` → los dos eventos con `vid` y `personas.vistas_dia = 2`; una vista con `c = 'r'` y la cookie → `vid` NULL; la retirada borra la fila, anonimiza los eventos (se conservan los 3) y deja intactos otra persona y un resumen cerrado. **Con `'2026-12-10'` (hoy es 2026-12-09):** eventos `lector`/`a` con `vid` NULL y ninguna fila en `personas`. El límite exacto de medianoche lo cubre `tests/visitas-endpoint.test.ts` (05:59:59Z se ignora, 06:00:00Z cuenta) |
| 5 | Panel: el propio día es parcial | **Cumple** | `panel.ts:106-111` (`inicio <= avisoDesde` → `parcial`, igual que `estadoContador`). Prueba nueva: la tarjeta «Hoy» del día del aviso lleva la nota «parcial: aviso activo desde 5 mar 2027» y muestra la cifra; al día siguiente, la variación de personas dice «Sin base de comparación». Se cambió una aserción de la fase 3 que esperaba `completo` para ese día; el cambio está justificado por §11 de la 1.1.2 |
| 6 | Aviso: accesibilidad y 390 px | **Cumple** | Región con nombre «¿Nos ayudas a contar lectores?» (`section` con `aria-labelledby`), no modal: el foco no se mueve al aparecer. Orden de tabulación: «Política de cookies», «Aceptar», «Rechazar». Foco visible (`box-shadow` del anillo). Al responder con Enter, el foco vuelve al elemento anterior. A 390 px y 1280 px, en claro y en oscuro, en tres rutas (portada, calculadora y un artículo): sin desbordamiento horizontal, dentro de la ventana, sin solaparse con `.ac-toggle`, cuyo centro sigue siendo el botón. Aceptar y Rechazar tienen el mismo tamaño, peso, color, fondo y borde. Las capturas del PR (cuatro, de la portada) no tienen datos de audiencia; revisé visualmente la de escritorio en claro |
| 7 | Tamaños | **Cumple** | Minificados y sin comprimir, contando sus `import`: `visitas.ts` ocupa 821 + 372 = **1193 B** (límite 2048) y `aviso-cookies.ts` 1316 + 372 = **1688 B** (límite 3072). Ninguno contiene `localStorage`, `sessionStorage` ni asignaciones a `document.cookie`. `visitas.ts` tampoco contiene `ctpv_vid`, `__tcfapi`, `googlefc` ni `/api/consentimiento` (prueba de `visitas-script.test.ts`) |
| 8 | Ningún script en línea nuevo y §14 | **Cumple** | Scripts en línea idénticos en las 49 páginas con `null` **y también con `'propio'`** (lo comprobé para adelantar el PR B). La Report-Only no cambia. `build`, `check`, `test` y `types:worker` en verde. SQL probado en SQLite y en D1 local. `docs/seguridad-aplicada.md`: fila del endpoint «sin activar», nota en «Sin verificar» e historial |

**Límites del PR (lista «No toca»): se cumplen.** `git diff --stat` no incluye `package*.json`, `wrangler.jsonc`, `migrations-visitas/`, `src/pages/politica-*`, `<head>` ni otras páginas del panel. `AVISO_COOKIES_DESDE` sigue en `null`. El tipo es `null | 'propio'`, sin `'tcf'`. En `panel.ts` solo cambia `estadoAviso`. No hay bindings, secretos ni migraciones nuevos.

## Estado de observaciones anteriores

- **Auditoría del PR #206, F1 e I1–I3:** ya estaban en producción; el PR no las rehace, como pide el relevo.
- **SDD 1.1.1/1.1.2, N1** (el propio día es parcial y se ignora `ctpv_vid` antes de ese día): implementado (criterios 4 y 5).
- **B1/F2** (el aviso no se oculta si la llamada falla): implementado (criterio 2).
- **F3** (`ctpv_consent` sin marca de tiempo): implementado. Una cookie con marca de tiempo cuenta como inválida.
- **F4** (límite antes de la retirada): implementado.
- **N8** (retirada con cualquier `ctpv_vid`): implementado.
- **X-N1** («sin cambios públicos» sobre archivos cargados y sin `<style>`): implementado y comprobado. Abre I1.

## Veredicto

**APTO con observaciones.** Se puede fusionar con `AVISO_MODO = null` cuando el propietario lo autorice, una vez resuelto I1 de una de las dos formas.

Correcciones pedidas a quien implementa (en una sesión aparte; quien audita no corrige):

1. **I1 (antes de fusionar, salvo que el dueño de la SDD lo ratifique por escrito):**
   - Elimina el *chunk* compartido para que `visitas.ts` vuelva a ser un único archivo sin `import`: copia en `src/scripts/visitas.ts` un lector mínimo de `ctpv_consent` (la misma expresión `^v(\d{1,4})\.m([01])\.p([01])$` y la comparación con la versión) y quita de ese archivo el `import` de `consentimiento-cookie.ts`.
   - Deja `aviso-cookies.ts` importando el módulo compartido, o duplícalo también.
   - Añade a `tests/visitas-script.test.ts` dos aserciones: que el *chunk* de `visitas.ts` en `dist/` no contiene `from"./`, y que el lector duplicado acepta y rechaza los mismos valores que `leerEleccion` (la misma lista de casos de `visitas-consentimiento.test.ts`).
   - Vuelve a ejecutar `comparar-dist.mjs` y pega en el PR la lista de archivos de `/_astro/`: debe quedar sin `consentimiento-cookie.*.js` cargado por el HTML.
2. **I2 (con la corrección anterior):** que el lector del navegador no importe `config.ts` entero. Si se duplica la versión como literal, la prueba del punto 1 debe comparar ese literal con `CONSENTIMIENTO_VERSION`.
3. **C1 (en este PR):** añade a la fila de `/api/consentimiento` de `docs/seguridad-aplicada.md` que el endpoint no filtra el host y que, en la retirada, puede anonimizar en D1 desde cualquier host que sirva el Worker, con el límite de ráfagas.
4. **I3 (en el PR B, no en este):** que las políticas expliquen que rechazar guarda `ctpv_consent` (`m0`) para no volver a preguntar. Si el propietario lo prefiere, cambia «una cookie propia» por «una cookie de medición» en el aviso.

Para el dueño de la SDD (no para quien implementa): ratificar I1 o confirmar la corrección; corregir I4 («botón flotante de opiniones») en la siguiente versión; decidir si C1 y C3 pasan al texto de §9.3.

## No verificado

- Nada en Cloudflare ni en producción, por la regla de no enviar beacons ni consentimientos a `cuidatuperroviejo.com`. Tampoco el cupo real de `VISITA_LIMIT` compartido con `/api/visita` por claves distintas: en workerd local, el límite de 60 por ventana se observó solo para `':consentimiento'`.
- Navegadores distintos de Chromium. En Safari, un clic no enfoca los botones, así que la devolución del foco al pulsar con el ratón no se probó. El GPC real tampoco: se simuló definiendo `navigator.globalPrivacyControl`.
- Lectores de pantalla reales: se comprobaron el rol, el nombre, `role="alert"` y el orden de tabulación, no el anuncio.
- Chromium guardó las cookies `Secure` en `http://localhost`; los atributos se comprobaron sobre las cookies guardadas y sobre las cabeceras de workerd, no sobre HTTPS real.
- El registro `consentimiento_retirada_failed` en workerd: solo se probó en las pruebas de unidad (SQLite con fallo forzado y sin base de datos).
- `scripts/visitas/verificar-aviso.mjs` y `verificar-worker-fase2.mjs` del PR no se ejecutaron; se sustituyeron por arneses propios equivalentes. Sí se ejecutó `comparar-dist.mjs`.
- No se compiló `main` dos veces para confirmar que los nombres distintos de los fragmentos de Pagefind (`pagefind/fragment/*`) vienen de los `crypto.randomUUID()` de compilación que el PR declara. El HTML normalizado es idéntico, y Pagefind no es un archivo que cargue el HTML de forma directa.
