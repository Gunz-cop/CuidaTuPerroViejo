# Verificación del PR #212 · fase 2, activación propia del aviso de cookies (PR B)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| PR | [#212](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/212), rama `feature/visitas-fase-2-activacion`, de `94e7cd9` a `0a19d3d`, **borrador**. Su base en GitHub sigue siendo `feature/visitas-fase-2` (`38c90bb`), con `mergeable_state: clean` frente a esa base. Los dos *checks* de `0a19d3d` («Criterios de aceptación» y Workers Builds) están en `success` |
| Contexto | El PR A (#211) se fusionó en `main` por *squash* (`de38ce3`). La rama de B todavía lleva los cinco commits de A sin aplastar: `git log origin/main..0a19d3d` da 8 commits, 5 de A y 3 de B |
| Auditoría anterior | `2026-12-09-auditoria-pr-212-fase-2b-activacion.md` (APTO con observaciones: C1, C2, I1 a I5 y una observación de redacción) |
| Marco | SDD 1.1.5 (`origin/claude/jolly-davinci-rfb2fi:docs/visitas/SDD.md`): §9.1, §9.2, §9.3, §9.4, §9.5, §9.7, §11 y §14. Relevo `relevos/fase-2-aviso-personas.md`, criterios 1 a 4 del PR B. `AGENTS.md` y `docs/metodologia-agentes.md` |
| Rol | Sesión auditora independiente. No implementó el PR, no lo corrige, no hizo commit ni push, no comentó en GitHub y no envió beacons ni consentimientos a producción |
| Veredicto | **APTO con observaciones** como borrador preparado. Las observaciones de la auditoría anterior están resueltas. Queda una pendiente nueva: rebasar sobre `main` con `--onto` (O1) |

## Qué se revisó y cómo

Tres *worktrees* en el *scratchpad*, cada uno con `npm ci`, borrados al terminar:

- **B tal cual** (`0a19d3d`);
- **B rebasado sobre `main`** (simulación): `git rebase --onto origin/main 38c90bb` en una cabeza separada, sin ramas ni *push*;
- **`origin/main`** (`de38ce3`, A fusionado, `AVISO_MODO = null`), como referencia y para la configuración «A con `null`».

Los arneses son propios de la auditoría (`comparar.py` y `navegador.cjs`, fuera del repositorio). No se usaron los del PR.

| Comando | B (`0a19d3d`) | B rebasado sobre `main` |
| --- | --- | --- |
| `npm ci` | Correcto | Correcto |
| `npx astro build` | Correcto, 49 páginas | Correcto, 49 páginas. El primer intento falló por `EADDRINUSE 127.0.0.1:9230`: el puerto del inspector chocó al compilar tres *worktrees* en paralelo, un fallo del entorno. Repetido en solitario: correcto |
| `npm run check` | 0 errores, 0 avisos, 77 *hints* | 0 errores, 0 avisos, 77 *hints* |
| `npm test` (con `dist/`) | **313 de 313** pasan, 0 omitidas | **313 de 313** pasan, 0 omitidas |
| `npm run types:worker` | Correcto; `git status` limpio | Correcto; `git status` limpio |
| Paso «H9 sobre dist/» del CI (`CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts`) | Sin `dist/`: **falla** (exit 1; 17 pasan, 1 falla, 1 omitida). Con `dist/`: **19 de 19** | 19 de 19 |
| `python3 -I comparar.py` frente a `main` | Ver criterio 1 | Igual que B |
| `node navegador.cjs` contra `astro preview`, 390 px, claro y oscuro | **16 de 16** | **16 de 16** |

También se leyeron el cuerpo del PR (`gh api …/pulls/212`), los *check-runs* de `0a19d3d` y el registro completo del *job* «Criterios de aceptación» (148348746670).

---

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **I-1 en el modo `'propio'`.** En Chromium, con todo el tráfico a terceros interceptado, el único host externo que intentan cargar las páginas probadas es `fonts.googleapis.com`. No aparecen `googlesyndication.com`, `doubleclick.net` ni `adtrafficquality.google`. En `dist/`, el único script de terceros es Turnstile (`/contacto`).
- **§9.4.** La línea del cargador se **borra** de `BaseLayout.astro`, no se condiciona, y queda la metaetiqueta en `<head>`. `public/ads.txt` es idéntico al de `main`.
- **Scripts en línea y Report-Only.** Hay 21 hashes en línea, los mismos que en `main` página por página, y la línea Report-Only de `_headers` es idéntica byte a byte. El único `/_astro/` nuevo en las 49 páginas es el del aviso (`AvisoCookies…Fvpqafkf.js`, 1543 bytes, sin imports), y el modo `'propio'` lo exige.
- **I-7.** Las capturas de `docs/visitas/capturas-fase-2-activacion/` no tienen cifras de audiencia (revisé la de 390 px en claro y la de escritorio en oscuro).

## 2. Contradicciones

Ninguna nueva. Se revisó el registro de seguridad con B fusionado (ver C1 en la tabla de estado), las dos políticas frente a §9.3, §9.5 y lo medido en el navegador, y el cuerpo del PR frente al código y a los resultados.

## 3. Incoherencias

### O1 · B no está rebasado sobre `main` y su base en GitHub sigue siendo la rama de A (corregir antes de fusionar)

- **Evidencia.**
  - `git merge-base origin/main 0a19d3d` es `b0f5e4b`, anterior a A.
  - Fusionar `0a19d3d` directamente en `main` da conflictos (`git merge-tree --write-tree origin/main origin/feature/visitas-fase-2-activacion`): `docs/seguridad-aplicada.md` (contenido) y `tests/visitas-consentimiento.test.ts` (add/add).
  - Un `git rebase origin/main` sin `--onto` vuelve a aplicar los cinco commits de A y choca con el *squash*. Hay conflictos en `docs/seguridad-aplicada.md`, `AvisoCookies.astro`, `scripts/visitas/comparar-dist.mjs` y las capturas de `docs/visitas/capturas-fase-2/`, entre otros.
  - Si se cambia la base del PR a `main` sin rebasar, GitHub mostraría 34 archivos (el diff de tres puntos incluye A) y el PR quedaría en estado `dirty`.
  - El cuerpo del PR dice «apilado sobre el PR A (#211, rama `feature/visitas-fase-2`)» y «Cuando A esté fusionado, esta rama se rebasa sobre `main`». A ya está fusionado.
- **Lo que sí funciona.**
  - `git rebase --onto origin/main 38c90bb` no da **ningún conflicto**.
  - El diff resultante frente a `origin/main` es **idéntico byte a byte** al diff propio de B (`git diff 38c90bb 0a19d3d`): 15 archivos, +118 −34. Es exactamente la activación.
  - El motivo es que `de38ce3` y `38c90bb` solo difieren en documentación de `docs/visitas/`, que B no toca.
  - Sobre esa simulación se repitió toda la evidencia de la tabla, con el mismo resultado.
- **Qué debe resolverse.** Quien implementa debe:
  1. rebasar con `git rebase --onto origin/main 38c90bb feature/visitas-fase-2-activacion`;
  2. cambiar la base del PR a `main`;
  3. actualizar en el cuerpo las frases sobre el apilado;
  4. comprobar que el CI pasa sobre la rama rebasada.

  El CI de `0a19d3d` se ejecutó sobre `Merge 0a19d3d into 38c90bb` (registro del *job*, línea 354), no sobre `main`.

### O2 · El registro de seguridad sigue dando A por «pendiente de auditoría; sin desplegar» (menor)

- **Evidencia.**
  - En `main`, la fila de `/api/consentimiento` (línea 193) y la fila del núcleo en el historial dicen que el núcleo está «pendiente de auditoría; sin desplegar», aunque #211 está fusionado y desplegado.
  - B reescribe esa fila (línea 194 de B) y conserva «Implementado el 2026-12-09 (rama `feature/visitas-fase-2`); **pendiente de auditoría; sin desplegar**».
- **De quién es.** No nace en B: es el estado de `main` tras el *squash*, y el registro suele ponerse al día en un PR de documentación posterior al merge, como hizo #209.
- **Qué debe resolverse.** Al rebasar B sobre `main`, la fila debe decir que el núcleo está auditado y desplegado (PR #211) y que la activación depende del PR B. Si `main` lo corrige antes, B debe conservar ese texto.

### Observación de redacción (no bloqueante)

En `docs/seguridad-aplicada.md:85` de B, el párrafo encabezado «Antes del modo `'propio'` (condición H9 anterior…)» mantiene el presente: la etiqueta «sigue **idéntica byte a byte**». Sería más claro en pasado («seguía»), igual que «Una prueba comparaba…» en la misma viñeta. No induce a error, porque la viñeta anterior declara la condición vigente.

## 4. Bloqueantes

**Para mantener el PR como borrador preparado:** ninguno. Para afirmarlo se revisaron:

- los comandos de §14 en B y en B rebasado;
- H9 sobre `dist/` en tres compilaciones y con mutaciones;
- los scripts en línea y la Report-Only;
- el navegador en dos compilaciones;
- las políticas frente a §9.3 y §9.5;
- `ads.txt`;
- los límites del diff;
- el YAML y el registro del CI;
- el cuerpo del PR.

**Para fusionar** (además de las condiciones de origen: rechazo de AdSense y autorización del propietario):

1. **O1:** rebasar con `--onto` sobre `main`, cambiar la base del PR a `main` y comprobar que el CI pasa.
2. **I3 (casilla del cuerpo):** `AVISO_COOKIES_DESDE` y las dos fechas «Actualizada» con el día local del merge.
3. **O2:** el estado del núcleo en el registro de seguridad.

## Criterios del relevo (PR B) sobre `0a19d3d` y sobre la simulación rebasada

| # | Criterio | Estado | Evidencia |
| --- | --- | --- | --- |
| 1 | Ningún HTML de `dist/` contiene `adsbygoogle.js`; todos llevan la metaetiqueta; `ads.txt` idéntico | **Cumple** | Resultados del comparador propio en las 49 páginas, en B y en B rebasado: **0** con `adsbygoogle.js` y 0 con `googlesyndication`; las 49 con `<meta name="google-adsense-account" content="ca-pub-5094917394495886">` exactamente una vez y dentro de `<head>`. En `main`, las 49 llevan el cargador y ninguna la metaetiqueta. `dist/client/ads.txt` y `public/ads.txt` son idénticos al `public/ads.txt` de `main` (`filecmp` y `cmp`). Hashes en línea y Report-Only, idénticos a `main` (sección 1). La prueba del PR también se probó con mutaciones locales, sin subirlas: un cargador inyectado en `politica-de-cookies.html` la hace fallar; un `ads.txt` alterado en `dist/` la hace fallar |
| 2 | Criterios 2 y 6 del PR A contra la compilación del PR, sin copia local (aceptar, rechazar, retirada y GPC a 390 px) | **Cumple** en B y en B rebasado (16 de 16 en cada uno) | Arnés propio en Chromium contra `astro preview` (`AVISO_MODO = 'propio'` del código), a 390 px en claro y oscuro, con terceros bloqueados. **Antes de responder:** aviso visible, `c = 'n'`, sin cookies `ctpv_*` y `localStorage` vacío. **Geometría:** dentro de la ventana, sin desbordamiento horizontal, sin solaparse con `.ac-toggle`, 282 px de alto y botones con las mismas clases y tamaño. **Texto nuevo** del aviso («cookie de medición propia… otra cookie»). **Aceptar:** `ctpv_consent = v1.m1.p0`, que JavaScript lee (`document.cookie === 'ctpv_consent=v1.m1.p0'`); `ctpv_vid` de 22 caracteres, `HttpOnly`, `Secure`, `SameSite=Lax` y 395,00 días; el siguiente beacon lleva `c = 'a'` y el aviso no vuelve. **Retirada desde el pie:** con el teclado, muestra «Tu elección actual: aceptada.»; al rechazar, desaparece `ctpv_vid`, queda `v1.m0.p0`, el foco vuelve al botón del pie y el siguiente beacon lleva `c = 'r'`. **Rechazar:** solo `ctpv_consent = v1.m0.p0`, `c = 'r'`, y el aviso no vuelve. **GPC:** sin aviso ni cookies y `c = 'g'`; tras aceptar desde el pie, `c = 'a'` y las dos cookies. No se repitieron aquí los casos de endpoint caído, tiempo de espera ni versiones (ver «No verificado») |
| 3 | Las políticas dicen lo que hace el sitio en este modo (§9.5) y no prometen anuncios | **Cumple** | `politica-de-cookies.astro:13`, `:22-28` y `:32-33`, y `politica-de-privacidad.astro:22-24` y `:32-33`. Describen las dos cookies, la retirada y lo que borra, con la salvedad de mejor esfuerzo (C2), GPC y AdSense retirado. `grep` sobre `src/`, `public/` y `dist/` no encuentra «proceso de aprobación», «Cuando se muestren anuncios» ni «pedirá su consentimiento». Las únicas menciones de AdSense en `dist/` son la metaetiqueta y la frase de las políticas que la explica |
| 4 | Borrador, con «No fusionar…» al principio | **Cumple** | `draft: true`. La primera línea del cuerpo es «⚠️ **No fusionar salvo rechazo de AdSense y autorización del propietario.**», seguida de la casilla de fechas (I3) |

**Límites del diff:** se cumplen. Los 15 archivos son:

- `ci.yml` (un paso);
- `docs/seguridad-aplicada.md`;
- el README y las cuatro capturas;
- una línea de `BaseLayout.astro`;
- las dos constantes de `config.ts`;
- las dos políticas;
- cuatro archivos de pruebas.

No toca `package*.json`, `wrangler.jsonc`, `migrations-visitas/`, `public/ads.txt`, `astro.config.mjs` ni el aviso.

## Estado de las observaciones anteriores

| Observación (auditoría de `94e7cd9`) | Estado | Evidencia |
| --- | --- | --- |
| **I2** · rebasar sobre el último A, conservar C1 de A, capturas y cuerpo al día | **Resuelta** respecto a `38c90bb`. **Sustituida por O1** (rebasar sobre `main` tras el *squash*) | `38c90bb` es ancestro de `0a19d3d`. La fila de `/api/consentimiento` (`docs/seguridad-aplicada.md:194`) conserva la declaración C1 de A: anonimiza en D1 solo con el host de producción, emite cookies con cualquier host y `workers_dev` no se ha comprobado de nuevo. Solo cambia el estado («Se activa con el PR B»). También se conserva la declaración V-I3 de A sobre las excepciones de `astro.config.mjs` (línea 87). Las cuatro capturas muestran el texto nuevo del aviso. El cuerpo cita 1543 B, que coincide con el archivo compilado, y la SDD 1.1.5 |
| **C1** · el registro de seguridad no debe decir, con B fusionado, que el sitio sirve AdSense ni describir la prueba de «etiqueta idéntica a `main`» | **Resuelta** | Línea 71: el apartado empieza con «Modo `'propio'`: el cargador está **retirado**». Línea 84: la condición H9 vigente es la del modo `'propio'`; la anterior queda como histórica (85). Línea 101: «no se espera ninguna violación de Google». Línea 109: «Cargador de AdSense: retirado». Línea 116: la prueba descrita es la nueva, y la de «idéntica a `main`» queda como «antes». Solo queda la observación de redacción de la sección 3 |
| **C2** · salvedad de mejor esfuerzo en la retirada | **Resuelta** | `politica-de-cookies.astro:28` y `politica-de-privacidad.astro:24`: «Si en ese momento no se puede completar ese borrado…, la cookie se borra igualmente, el identificador deja de recibir vistas y lo que quede se elimina a los 395 días». Coincide con §9.3 |
| **I1** · la prueba de H9 sobre `dist/` en CI | **Resuelta** | `.github/workflows/ci.yml`: el paso «H9 sobre dist/» va justo después de «Build», con `CTPV_REQUIERE_DIST: '1'`. En el registro del *job* de `0a19d3d`, `npm test` la omite antes de compilar (línea 1055, «# sin dist/client») y el paso posterior a `astro build` (líneas 1405 y 1493) da «✔ H9 sobre dist/…», con 19 pasan y 0 omitidas. En local, sin `dist/` el paso **falla** («CTPV_REQUIERE_DIST=1 y no hay dist/client»). Con `dist/` de B pasa (19 de 19). Con el archivo de pruebas de B sobre la compilación de `main` (A, `AVISO_MODO = null`), también pasa (19 de 19), y una metaetiqueta inyectada en `index.html` la hace fallar |
| **I3** · fechas como casilla junto a «No fusionar…» | **Resuelta** | La segunda línea del cuerpo es la casilla «El día del merge: `AVISO_COOKIES_DESDE`… y las dos fechas “Actualizada: …”… con el día local (America/Costa_Rica) del merge, o uno posterior… Hoy son el marcador `2026-12-10`». El código coincide: `config.ts:12` y la línea 9 de las dos políticas |
| **I4** · citar la SDD 1.1.5 | **Resuelta** | Las cuatro citas que añade el diff dicen «SDD 1.1.5», y el cuerpo también. Solo queda «SDD 1.1.3» en el historial del cuerpo, como registro de una ronda anterior |
| **I5** · «Sin verificar» con la metaetiqueta sin cargador | **Resuelta** | `docs/seguridad-aplicada.md:273` incluye la reacción de AdSense a la metaetiqueta y `ads.txt` sin cargador, y el aviso en el borde real de Cloudflare |
| **Redacción** · Configuración de anuncios | **Resuelta** | `politica-de-cookies.astro:33`: «Puedes borrarlos desde tu navegador y gestionar la personalización de anuncios en la Configuración de anuncios de Google». La privacidad (línea 33) dice lo mismo. Ya no atribuye a esa página la revisión de cookies |

## Veredicto

**APTO con observaciones.** El PR puede seguir como borrador preparado para el caso de rechazo. Antes de fusionarlo, quien implementa, en otra sesión (quien audita no corrige), debe:

1. **O1:** rebasar con `git rebase --onto origin/main 38c90bb`. Sin `--onto` hay conflictos. Después, cambiar la base del PR a `main`, actualizar en el cuerpo las frases sobre el apilado y comprobar que el CI pasa sobre la rama rebasada, incluido el paso «H9 sobre dist/». Esta verificación comprobó en una simulación local que ese rebase no tiene conflictos y deja exactamente el diff de la activación.
2. **O2:** en `docs/seguridad-aplicada.md`, dejar la fila de `/api/consentimiento` y el historial con el núcleo como auditado y desplegado (PR #211).
3. Marcar la casilla de las fechas el día del merge.

La observación de redacción de la línea 85 es opcional.

## No verificado

- Nada en Cloudflare ni en producción. Tampoco lo que el *check* «Workers Builds» hace con la rama; se supone que no despliega, porque no es `main`.
- Cómo responde AdSense a la metaetiqueta y `ads.txt` sin cargador (I1 lo marca «sin verificar»).
- La rama **rebasada de verdad** y su CI: se probó una simulación local (`--onto`), no la rama que quede tras el rebase.
- Del criterio 2 se repitieron aceptar, rechazar, retirada y GPC a 390 px. No se repitieron:
  - la retirada con el endpoint caído;
  - el tiempo de espera de 10 s;
  - los valores de versión de `ctpv_consent`;
  - el escritorio a 1280 px;
  - las otras rutas de la auditoría anterior.

  El código del aviso no cambió desde la auditoría anterior, que los probó en una simulación equivalente.
- Solo Chromium. GPC simulado con `navigator.globalPrivacyControl` y sin lector de pantalla. Las cookies `Secure` se guardaron en `http://localhost`, no sobre HTTPS real.
- La retirada en D1 (anonimización y borrado de `personas`): es código de A, sin cambios en B.
- El arnés del PR (`verificar-aviso.mjs`) y el de workerd (`verificar-worker-fase2.mjs`) no se ejecutaron.
- La guía de voz y tono (`tono.py`) no se pasó a las políticas.
