# Auditoría del PR #212 · fase 2, activación propia del aviso de cookies (PR B)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| PR | [#212](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/212), rama `feature/visitas-fase-2-activacion` (`94e7cd9`), **borrador**, base `feature/visitas-fase-2` (PR #211). La rama se creó sobre `ba734d6`, el PR A **antes** de sus dos correcciones (`a2f7985` y `4af9e8c`). El PR A está ahora en `4af9e8c`, así que B **no está rebasado** sobre el último A: `git merge-tree` da un conflicto en `docs/seguridad-aplicada.md` y GitHub da `mergeable_state: dirty`. Los dos *checks* de `94e7cd9` («Criterios de aceptación» y Workers Builds) están en `success` |
| Alcance | Solo el diff propio de B: `git diff origin/feature/visitas-fase-2...origin/feature/visitas-fase-2-activacion`, 14 archivos, +79 −32 (diez de texto y cuatro capturas) |
| Marco | SDD 1.1.4 (`origin/claude/jolly-davinci-rfb2fi:docs/visitas/SDD.md`): I-1, I-7, §9.1, §9.2 (una sola categoría), §9.3, §9.4, §9.5, §11 (regla de `AVISO_COOKIES_DESDE`) y §14. `decisiones.md`: P2, P4, P10, P11, P12 y las interpretaciones ratificadas sobre P2, P3 y P11. Relevo `relevos/fase-2-aviso-personas.md`: criterios 1 a 4 del PR B y criterios 2 y 6 del PR A. Auditoría del PR A (`auditorias/2026-12-09-auditoria-pr-211-fase-2a.md`), observación I3. Investigación I1 (`docs/visitas/investigacion-adsense.md` en `origin/main`), «Si termina en rechazo». `AGENTS.md` y `docs/metodologia-agentes.md` |
| Rol | Sesión auditora independiente. No corrige: no tocó el código del PR, no hizo commit ni push, no comentó en GitHub y no envió beacons ni consentimientos a producción |
| Veredicto | **APTO con observaciones** como borrador preparado. B hace lo que piden §9.4 y §9.5, y los criterios 1 a 4 se cumplen sobre `94e7cd9`. **No puede fusionarse tal cual:** antes hay que rebasarlo sobre el último A, resolver el conflicto conservando la declaración C1 de A, corregir el registro de seguridad (C1) y fijar la fecha el día del merge |

## Qué se revisó y cómo

Entornos de esta auditoría, en un contenedor en la nube y en el *scratchpad*. Los tres *worktrees* se borraron al terminar:

- **B tal cual** (`94e7cd9`);
- **B rebasado (simulación):** `origin/feature/visitas-fase-2` (`4af9e8c`) con B fusionado en local, en una cabeza separada y sin ramas ni *push*. El conflicto se resolvió tomando el texto de B, solo para poder compilar;
- **`origin/main`** (`daa312f`) como referencia.

Los arneses son propios de la auditoría (`aud212/comparar.py` y `aud212/navegador.cjs`, fuera del repositorio). No se usaron los del PR.

| Comando | B (`94e7cd9`) | B rebasado (simulación) |
| --- | --- | --- |
| `npm ci` | Correcto | Correcto |
| `npx astro build` | Correcto. 49 páginas, 21 hashes, 15 scripts externos (**1** de terceros; en `main`, 2) | Correcto. Mismos 21 hashes |
| `npm run check` | 0 errores, 0 avisos, 77 *hints* | 0 errores, 0 avisos |
| `npm test` (con `dist/` de cada uno) | **310 de 310** pasan | **312 de 312** pasan |
| `npm run types:worker` | Correcto; `git status` limpio | Correcto; sin diferencias |
| `python3 -I aud212/comparar.py` (frente a `main`) | Ver criterio 1 | Igual que B |
| `node aud212/navegador.cjs` contra `astro preview` | **9 de 9** bloques (criterios 2 y 6) | **9 de 9** bloques |

También se leyó el cuerpo del PR (`gh api …/pulls/212`) y el registro del *job* de CI de `94e7cd9`.

---

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **I-1 en el modo `'propio'`.** Sin cargador no hay código de Google que escriba cookies. En Chromium, con todo el tráfico a terceros interceptado, el único host externo que intentan cargar las 4 rutas probadas en 8 combinaciones es `fonts.googleapis.com`: ni `googlesyndication.com`, ni `doubleclick.net`, ni `adtrafficquality.google`. El servidor solo emite `ctpv_consent` y `ctpv_vid` (comprobado con `curl` y en el navegador).
- **P2 y su interpretación ratificada.** Rechazar guarda solo `ctpv_consent = v1.m0.p0`. Aceptar guarda además `ctpv_vid`.
- **P3 y P11 (rama de rechazo).** El aviso pide solo la medición y no menciona la publicidad (§9.2). El cargador se borra y quedan la metaetiqueta y `ads.txt`, como pide I1 («Si termina en rechazo», arquitectura 2 sin cargador).
- **P4 y P10.** Las cookies duran 395 días. Con GPC no aparece el aviso y `c = 'g'`.
- **H9 (§9.4).** La línea se **borra**, no se condiciona: `src/layouts/BaseLayout.astro:429` sustituye la etiqueta por la metaetiqueta, y `grep` no encuentra `googlesyndication` ni `adsbygoogle` en `src/` fuera de las pruebas.
- **Scripts en línea y Report-Only.** Ningún script en línea nuevo, ningún hash huérfano ni desalineado (criterio 1). Los hashes se calculan sobre el HTML compilado (`scripts/csp-report-only.mjs`), y la cabecera de `_headers` es idéntica byte a byte a la de `main` en B y en B rebasado.
- **I-7.** Las cuatro capturas de `docs/visitas/capturas-fase-2-activacion/` muestran la portada con el aviso, sin cifras de audiencia (revisé la de 390 px en claro y la de escritorio en oscuro). El PR y los documentos no contienen cifras.

## 2. Contradicciones

### C1 · `docs/seguridad-aplicada.md` seguirá diciendo, tras el merge, que el sitio carga AdSense y que una prueba compara su etiqueta con `main` (corregir antes de fusionar)

- **Evidencia.** B añade una viñeta en la línea 84 y dice que «lo que sigue **en este punto**» describe la condición mientras B no se fusione. Esa salvedad solo cubre la viñeta de la línea 85. Fuera de ella, el registro sigue afirmando cosas que con B fusionado son falsas:
  - línea 71: «El sitio sirve anuncios de Google AdSense (`BaseLayout.astro`)»;
  - línea 101: «la etiqueta estática del cargador … se informará en cada página con anuncios»;
  - línea 109: «**Cargador de AdSense:** no se modifica»;
  - línea 116: la lista de lo que prueba `tests/csp-report-only.test.ts` incluye la «etiqueta de AdSense idéntica a la de `main`», una prueba que B **elimina** y sustituye.
- **Frente a qué.** §9.4 pide que el PR B cambie «H9, su prueba y el registro de seguridad en el mismo PR». `AGENTS.md` («Seguridad») pide actualizar el registro en la misma tarea en que cambia un control.
- **Qué debe resolverse.** Como B solo se fusiona tras un rechazo, el registro debe describir el estado posterior al merge. Hay dos formas:
  - redactar esas cuatro líneas en condicional («mientras el cargador esté en el sitio…» / «desde el PR B, sin cargador…»);
  - o reescribirlas para el modo `'propio'` y dejar la condición anterior como historia.

### C2 · Las políticas prometen la anonimización al retirar sin la salvedad de «mejor esfuerzo» de §9.3 (menor)

- **Evidencia.** `src/pages/politica-de-cookies.astro:28` y `src/pages/politica-de-privacidad.astro:24` dicen que, al retirar, el sitio «quita ese identificador de los registros … y borra el registro asociado a él», sin condiciones.
- **Frente a §9.3.** La SDD declara la anonimización en D1 «de **mejor esfuerzo**». Si falla el `batch` o el límite de ráfagas la frena, no se hace, y la purga de los 395 días borra lo que quede.
- **Por qué es menor.** La cookie se borra siempre, el `vid` deja de recibir vistas y la privacidad ya promete el borrado a los 395 días sin visitas.
- **Qué debe resolverse.** Añadir una salvedad breve: «si en ese momento no se puede completar, se borra igualmente a los 395 días».

## 3. Incoherencias

### I1 · La prueba de H9 sobre `dist/` no se ejecuta en CI (corregir antes de fusionar)

- **Evidencia.** El *job* «Criterios de aceptación» de `94e7cd9` ejecuta `npm test` (registro, línea 814) **antes** de `npx --no-install astro build` (línea 1395). La prueba nueva sale como omitida: «﹣ H9 (modo propio) sobre dist/ … # sin dist/client (ejecuta astro build)» (línea 1048).
- **Qué se cumple y qué no.** La prueba existe, es correcta y pasa en local con `dist/` (tanto en B como en B rebasado). §9.4 se cumple en la letra, pero la salvaguarda que sustituye a la de «idéntica a `main`» no protege ningún PR en CI. Las otras pruebas sobre `dist/` tienen el mismo problema desde antes, pero esta es la que §9.4 exige.
- **Qué debe resolverse.** Añadir a `.github/workflows/ci.yml`, **después** del paso de compilación, un paso que la ejecute: `node --import tsx --test tests/csp-report-only.test.ts`, o el mismo comando que use `npm test` para ese archivo. Con eso la prueba deja de omitirse.

### I2 · B no está rebasado sobre el último A (efectos que hay que rehacer)

Lo siguiente se debe a que la rama nació sobre `ba734d6` y no a B en sí:

- **Conflicto** en la fila de `/api/consentimiento` de `docs/seguridad-aplicada.md`, línea 194. A añadió la declaración de su C1: la retirada escribe en D1 solo con el host de producción, las cookies se emiten con cualquier host y `workers_dev` no se ha comprobado de nuevo. B reescribió la misma fila partiendo del texto antiguo. Al rebasar, **hay que conservar el texto de A** y añadir solo «Se activa con el PR B».
- **Capturas con el texto antiguo del aviso.** Las cuatro capturas de `docs/visitas/capturas-fase-2-activacion/` dicen «Con tu permiso guardamos una cookie propia…», el texto que la auditoría de A señaló en su I3. A ya lo cambió («una cookie de medición propia… Tu respuesta se guarda en otra cookie»). Tras rebasar, el aviso pasa de 234 a 282 px de alto a 390 px, y hay que regenerar las capturas.
- **Cuerpo del PR.** El tamaño del aviso «1688 bytes con sus imports» corresponde a la estructura de *chunks* anterior a la I1 de A, y cita la SDD 1.1.2 en lugar de la 1.1.4. Hay que actualizar las dos cosas.
- **Qué comprobé de antemano.** En la simulación rebasada, el script del aviso sale como archivo gracias a `4af9e8c`, no aparece ningún script en línea nuevo y los criterios 2 y 6 se cumplen igual (ver la tabla). No espero sorpresas, pero quien implementa debe repetir la evidencia sobre la rama rebasada real.

### I3 · `AVISO_COOKIES_DESDE` y la fecha de las políticas son un marcador (cumple §11 con aviso; recordatorio)

- **Evidencia.** `src/lib/visitas/config.ts:10-12` fija `'2026-12-10'`, con un comentario que obliga a actualizarlo. Las dos políticas dicen «Actualizada: 10 de diciembre de 2026» (línea 9).
- **Frente a §11.** El cuerpo del PR advierte en una sección propia («⚠️ `AVISO_COOKIES_DESDE` es provisional») que hay que cambiar la constante y las fechas el día local del merge, o a un día posterior si hay duda.
- **El riesgo si se olvida.** Si el merge llega después del 10 y nadie la cambia, la fecha queda **anterior** al aviso real. El panel mostraría personas y aceptación de días en que nadie pudo aceptar: exactamente lo que §11 quiere evitar.
- **Qué hacer.** Subir esa advertencia junto a la línea «No fusionar…» del principio, como casilla de comprobación previa al merge, que incluya las dos fechas «Actualizada».

### I4 · Citas de versión de la SDD (cosmético)

La viñeta nueva de `docs/seguridad-aplicada.md:84`, el comentario de `tests/csp-report-only.test.ts:88` y el cuerpo del PR citan la «SDD 1.1.2». La vigente es la 1.1.4, con la misma numeración de secciones. Basta con corregirlo al rebasar.

### I5 · «Sin verificar» del registro de seguridad sin entrada para B (menor)

`docs/seguridad-aplicada.md` (líneas 265-279) no añade lo que el propio PR declara no verificado:

- cómo responde AdSense a una cuenta con metaetiqueta y `ads.txt` pero sin cargador (I1 lo marca «sin verificar»);
- el aviso y las cookies en el borde real de Cloudflare.

`AGENTS.md` pide que lo no comprobado vaya a «Sin verificar».

### Observación de redacción (no bloqueante)

`politica-de-cookies.astro:33` dice que las cookies que Google dejó «se pueden revisar» en la Configuración de anuncios de Google. Esa página gestiona la personalización, no lista cookies. Es más exacto decir «gestionar la personalización en … o borrarlas desde tu navegador», como ya dice la privacidad (línea 33).

## 4. Bloqueantes

**Para mantener el PR como borrador preparado:** ninguno. Para afirmarlo se revisó todo lo de las secciones 1 a 3 y la tabla de criterios: comandos de §14, H9 sobre tres compilaciones, scripts en línea y Report-Only, navegador en dos compilaciones, texto de las políticas frente a §9.5 y al comportamiento medido, `ads.txt`, límites del diff y cuerpo del PR.

**Para fusionar** (además de las condiciones de origen, rechazo de AdSense y autorización del propietario), en este orden:

1. **Rebasar sobre el último A** y resolver el conflicto de `docs/seguridad-aplicada.md` conservando la declaración C1 de A (I2). Hoy GitHub no puede fusionarlo (`dirty`).
2. **C1:** el registro de seguridad debe describir el sitio sin cargador.
3. **I1:** la prueba de H9 sobre `dist/` debe ejecutarse en CI.
4. **I3:** `AVISO_COOKIES_DESDE` y las dos fechas «Actualizada» con el día local del merge.

## Criterios del relevo (PR B)

| # | Criterio | Estado | Evidencia de esta auditoría |
| --- | --- | --- | --- |
| 1 | Ningún HTML de `dist/` contiene `adsbygoogle.js`; todos llevan la metaetiqueta; `ads.txt` idéntico | **Cumple** (en CI la prueba se omite: I1) | Comparador propio sobre las 49 páginas de B y de B rebasado: 0 con `adsbygoogle.js` y 0 con `googlesyndication`. Las 49 llevan `<meta name="google-adsense-account" content="ca-pub-5094917394495886">` exactamente una vez y dentro de `<head>`. En `main`, las 49 llevan el cargador y ninguna la metaetiqueta. `cmp`: `dist/client/ads.txt` y `public/ads.txt` son idénticos al `public/ads.txt` de `main` en las dos compilaciones. Scripts en línea: los mismos 21 hashes que `main`, página por página; la Report-Only de `_headers` es idéntica byte a byte. La prueba nueva (`tests/csp-report-only.test.ts:298-309`) recorre `dist/` y pasó en local en ambas compilaciones |
| 2 | Criterios 2 y 6 del PR A contra la compilación del PR, sin copia local | **Cumple** sobre `94e7cd9`. **Repetir tras rebasar** (I2) | Arnés propio en Chromium contra `astro preview` (`AVISO_MODO = 'propio'` del código, sin copia), con terceros bloqueados. **Antes de responder:** aviso visible, `c = 'n'`, sin cookies `ctpv_*`, `localStorage` vacío, en `sessionStorage` solo `ctpv-assistant-v1-open` y 0 escrituras de JavaScript en `document.cookie`. **Aceptar:** `ctpv_consent = v1.m1.p0`, legible por JavaScript (`document.cookie === 'ctpv_consent=v1.m1.p0'`); `ctpv_vid` de 22 caracteres, `HttpOnly`, `Secure`, `Lax` y 395,00 días; el siguiente beacon lleva `c = 'a'` y el aviso no vuelve; reaceptar desde el pie reemite el mismo `vid`. **Retirada desde el pie con el endpoint caído:** error con `role="alert"`, aviso visible, botones activos y `ctpv_vid` conservada; al reintentar, `ctpv_vid` desaparece, queda `v1.m0.p0`, `c = 'r'` y el foco vuelve al botón del pie. **Rechazar:** solo `v1.m0.p0` y `c = 'r'`. **Primera respuesta con el endpoint colgado:** error a los 10 437 ms, sin cookies, y la navegación sigue. **Versión:** `v0.m1.p0`, `basura`, `v1.m1` y `v1.m1.p0.<ts>` muestran el aviso con `c = 'n'`. **GPC:** sin aviso ni cookies y `c = 'g'`; tras aceptar desde el pie, `c = 'a'`. **Criterio 6:** región con nombre «¿Nos ayudas a contar lectores?», no modal (el foco no se mueve al aparecer); tras el enlace, Tab va a «Aceptar» y luego a «Rechazar», con anillo de foco visible; botones con las mismas clases, tamaño, peso y colores; el foco vuelve al elemento anterior al responder con Enter. A 390 y 1280 px, en claro y oscuro, en la portada, la calculadora de calidad de vida, un artículo y la política de cookies: sin desbordamiento horizontal, dentro de la ventana, sin solaparse con `.ac-toggle` y con su centro accesible. **Lo mismo en B rebasado:** 9 de 9, con el aviso más alto (282 px a 390) |
| 3 | Las políticas dicen lo que hace el sitio en este modo (§9.5) y no prometen anuncios | **Cumple, con C2** | **Cookies:** `ctpv_consent` (la respuesta, sin fecha ni identificador, legible por los scripts, se guarda al aceptar y al rechazar, 395 días) y `ctpv_vid` (aleatorio, solo si se acepta, no accesible desde los scripts, 395 días), ambas propias y solo en el dominio del sitio (`politica-de-cookies.astro:22-26`). La I3 de A queda resuelta del lado de las políticas: «Si la rechazas, guarda solo una, con tu respuesta» (línea 13). **Cambiar o retirar:** «Preferencias de cookies» en el pie; se borran la cookie, el identificador de los registros y la fila de la persona, y los totales cerrados no cambian (cookies, línea 28; privacidad, línea 24). El botón está en las 49 páginas. **GPC:** rechazo sin aviso y aceptación posible desde el pie (cookies, línea 27; privacidad, línea 24). **AdSense:** retirado, sin proveedores publicitarios ni cookies publicitarias; quedan la metaetiqueta y `ads.txt` (cookies, línea 32; privacidad, línea 32). Desaparecen «en proceso de aprobación», «Cuando se muestren anuncios…» y «el sitio les pedirá su consentimiento», y no hay ninguna promesa de anuncios: `grep` sobre `src/` y `dist/` no encuentra esas frases. La privacidad describe lo que guarda `personas` (primera y última vista, inicio de visita y vistas del día: coincide con §5) y la base de consentimiento. Cloudflare Web Analytics sigue descrito, como corresponde hasta la fase 4. Nada de lo dicho contradice lo medido en el criterio 2, salvo la salvedad de C2 |
| 4 | Borrador, con «No fusionar salvo rechazo de AdSense y autorización del propietario» al principio del cuerpo | **Cumple** | `gh api`: `draft: true`. La primera línea del cuerpo es «> ⚠️ **No fusionar salvo rechazo de AdSense y autorización del propietario.**». El cuerpo advierte en una sección propia que `AVISO_COOKIES_DESDE` es provisional y que hay que actualizarla, con las fechas de las políticas, el día del merge (I3) |

**Límites del diff:** se cumplen. B solo toca `config.ts` (las dos constantes), una línea de `<head>` en `BaseLayout.astro`, las dos políticas, `docs/seguridad-aplicada.md`, las pruebas y las capturas. No toca `package*.json`, `wrangler.jsonc`, `migrations-visitas/`, `public/ads.txt` ni el aviso. Las pruebas que antes leían `null` del `config.ts` real ahora pasan `null` de forma explícita (`tests/visitas-consentimiento.test.ts:71`, `visitas-endpoint.test.ts:147`, `visitas-panel.test.ts:281-300`), y una prueba nueva fija que el `config.ts` real está en `'propio'`. Ninguna pierde cobertura del caso `null`.

**`AVISO_COOKIES_DESDE` (§11):** cumple la regla con la advertencia exigida (ver I3).

## Estado de observaciones anteriores

- **Auditoría del PR A, I3** (el aviso dice «una cookie»; al aceptar se guardan dos y al rechazar una). **Resuelta del lado de B:** las políticas lo explican (criterio 3). El texto del aviso lo corrigió A en `a2f7985`. B no lo tiene hasta que se rebase (I2).
- **Auditoría del PR A, C1** (la retirada escribe en D1 con cualquier host). Corregida en A. B la **pisaría** en el registro de seguridad si el conflicto se resuelve mal (I2).
- **Auditoría del PR A, I1 e I2** (*chunk* compartido). Corregidas en A. En B rebasado, el script del aviso sale como archivo y no hay scripts en línea nuevos (comprobado).

## Veredicto

**APTO con observaciones.** El PR puede quedar como borrador preparado para el caso de rechazo. Antes de fusionarlo, quien implementa, en otra sesión (quien audita no corrige), debe:

1. **Rebasar sobre `feature/visitas-fase-2` (o sobre `main` si A ya está fusionado).** En el conflicto de `docs/seguridad-aplicada.md`, fila `/api/consentimiento`, partir del texto de A (host de producción para la escritura, cookies con cualquier host, `workers_dev` sin comprobar de nuevo) y cambiar solo el estado: «Se activa con el PR B…».
2. **Repetir la evidencia** de los criterios 1 y 2 sobre la rama rebasada: compilación, `npm test` con `dist/`, `verificar-aviso.mjs`. Regenerar las cuatro capturas de `docs/visitas/capturas-fase-2-activacion/` con el texto nuevo del aviso, sin datos de audiencia. Actualizar en el cuerpo del PR el tamaño del aviso y la versión de la SDD (1.1.4).
3. **C1:** en `docs/seguridad-aplicada.md`, ajustar las líneas 71, 101, 109 y 116 para que, con B fusionado, no digan que el sitio sirve AdSense, que el cargador no se modifica ni que una prueba compara su etiqueta con `main`. Escribir en su lugar la condición H9 del modo `'propio'` y la prueba nueva.
4. **I1:** añadir a `.github/workflows/ci.yml`, después de `npx --no-install astro build`, un paso que ejecute `tests/csp-report-only.test.ts` con `dist/` presente. Comprobar en el registro del *job* que la prueba «H9 (modo propio) sobre dist/» sale como superada y no como omitida.
5. **C2:** en `politica-de-cookies.astro:28` y `politica-de-privacidad.astro:24`, añadir la salvedad de que, si la anonimización no puede completarse en ese momento, el identificador y su registro se borran igualmente a los 395 días.
6. **I3:** subir al principio del cuerpo, junto al aviso «No fusionar…», una casilla «El día del merge: `AVISO_COOKIES_DESDE` y las dos fechas “Actualizada” con el día local (America/Costa_Rica) del merge, o uno posterior».
7. **I4 e I5 (menores):** citar la SDD 1.1.4. Añadir a «Sin verificar» la reacción de AdSense a la metaetiqueta sin cargador y el aviso en el borde real de Cloudflare.

## No verificado

- Nada en Cloudflare ni en producción, por la regla de no enviar beacons ni consentimientos a `cuidatuperroviejo.com`. Tampoco lo que el *check* «Workers Builds» haga con la rama: si sube una versión sin desplegarla. Se supone que no despliega, porque no es `main` y `preview_urls` está desactivado.
- Cómo responde AdSense a la metaetiqueta y `ads.txt` sin cargador (I1 lo marca «sin verificar»).
- La rama B **rebasada de verdad**: se probó una fusión local equivalente (`4af9e8c` + `94e7cd9`, con el conflicto resuelto a favor de B), no la rama que quede tras el rebase.
- Solo Chromium; GPC simulado con `navigator.globalPrivacyControl`; sin lector de pantalla real. La devolución del foco se probó con el teclado, no con el ratón en Safari.
- Las cookies `Secure` se guardaron en `http://localhost`; no se probó sobre HTTPS real.
- La retirada en D1 (anonimización y borrado de `personas`) no se repitió: es código de A, sin cambios en B, y `/api/visita` no escribe fuera del host de producción. Se cubre con las pruebas sobre SQLite, que pasan.
- El arnés de workerd del PR (`verificar-worker-fase2.mjs`) y su `verificar-aviso.mjs` no se ejecutaron; se sustituyeron por arneses propios para el navegador.
- La guía de voz y tono (`tono.py`) no se pasó a las políticas: está pensada para artículos.
