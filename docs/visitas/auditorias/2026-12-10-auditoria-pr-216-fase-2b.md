# Auditoría del PR #216 · fase 2b del contador de visitas, modo `'tcf'`

| | |
| --- | --- |
| Fecha | 2026-12-10 |
| PR | [#216](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/216), rama `feature/visitas-fase-2b` (`80f7fe9`), **borrador**, base `main` (`60c93b7`), `mergeable_state: clean`. Los *checks* de `80f7fe9` («Criterios de aceptación», con el paso nuevo «H9 y puente sobre dist/», y Workers Builds) están en `success` |
| Alcance | `git diff origin/main...origin/feature/visitas-fase-2b`: 33 archivos, +2108 −77 |
| Marco | SDD 1.2.3 (§9.6 vinculante; §4, §6, §9.2, §9.3, §9.5, §11, §13, §14). `decisiones.md` (P2, P3, P4, P10, P12, P13 e interpretaciones ratificadas del 2026-12-09 y 2026-12-10). Relevo `relevos/fase-2b-tcf.md`. `investigacion-adsense-vf1.md`. `docs/seguridad-aplicada.md` (H9, §3b). `AGENTS.md`, `docs/metodologia-agentes.md`. Auditorías de referencia de los PR #211 y #212 |
| Rol | Sesión auditora independiente. No corrige: no tocó el código del PR, no hizo commit ni push, no comentó en GitHub y no envió ninguna petición a `cuidatuperroviejo.com` |
| Veredicto | **APTO con observaciones**, como borrador preparado para la prueba del propietario. El puente implementa todas las filas y reglas de §9.6 y las pruebas detectan 23 de 24 mutaciones. H9 se cumple byte a byte en los 50 HTML de `dist/`. **No puede fusionarse** hasta cumplir los requisitos 1 a 4 y 7 de §9.6 y actualizar las fechas (B1, B2). Antes de que el propietario ejecute la prueba, hay que corregir la guía de C2 (C1) |

## Qué se revisó y cómo

Dos *worktrees* propios en el *scratchpad*, borrados al terminar: la rama del PR (`80f7fe9`) y `origin/main` (`60c93b7`), compilado como referencia.

| Comando (en la rama del PR) | Resultado |
| --- | --- |
| `npm ci` | Correcto |
| `npx astro build` | Correcto. 50 páginas, Report-Only con **23 hashes** y 1399 caracteres (en `main`: 22 y 1345) |
| `npm run check` | 0 errores, 0 avisos, 80 *hints* |
| `npm test` (con `dist/` presente) | **356 de 356** pasan |
| `CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts tests/visitas-script.test.ts` | **27 de 27** pasan |
| `npm run types:worker` + `git status --porcelain` | Correcto; sin diferencias |
| `node scripts/visitas/fragmentos-entorno-2b.mjs --carpeta <scratch>` | Correcto, sin red: `cabeza.html` (187 KB, casi todo CSS), `pie.html` y `cuerpo.html` con el puente en línea |

Comprobaciones propias sobre `dist/` (fuera de los arneses del PR):

- **Cargador:** en los 50 HTML hay exactamente una etiqueta `adsbygoogle.js`, y la cadena `<script>(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script><script async src="…adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>` aparece exactamente una vez (bucle con `grep -cF`: `ok=50 bad=0`). La etiqueta compilada es idéntica a la del build de `main` (`[ "$T1" = "$T2" ]`).
- **`<head>`** de la portada frente a `main` (nombres `/_astro/` normalizados): la única diferencia es la línea de pausa.
- **Report-Only:** `comm` entre los hashes de `main` y los del PR: el único hash nuevo es `sha256-zULcjoOBmPwwtHaAfF5QieqU+sapSW6WpWEOLhjoyf8=`, que coincide con `openssl dgst -sha256` de la línea de pausa. Ninguno desaparece.
- **Puente y aviso como archivo:** `PuenteTcf…DBzGZhBP.js` (1976 B) y `AvisoCookies…ktN5dByc.js` (1560 B), cada uno con el *chunk* compartido `consentimiento-cookie…js` (345 B): **2321 B** y **1905 B** minificados sin comprimir (≤ 3 KB). Ningún HTML contiene `__tcfapi` en línea. El contador (`BaseLayout…DgvgBRTC.js`) pesa 999 B y no tiene importaciones.
- **Sin escrituras:** ningún JS de `/_astro/` contiene `.cookie=`, y ni el puente, ni el aviso, ni el contador usan `localStorage` ni `sessionStorage`.

**Mutaciones** (cada una sobre `src/scripts/puente-tcf.ts`, con `node --import tsx --test tests/visitas-puente-tcf.test.ts` y revertida con `git checkout` después):

| # | Regla rota | Pruebas que fallan |
| --- | --- | --- |
| M1 | Revocación automática sin límite por página | 1 |
| M2 | Sin deduplicación por `tcString` | 1 |
| M3 | `POST` con cualquier `useractioncomplete` | 1 |
| M4 | «Preferencias» sin región → `showRevocationMessage` | 1 |
| M5 | Región tardía `true` no oculta el aviso | 1 |
| M6 | Fuera del EEE se ignora GPC | 1 |
| M7 | Dos reintentos en lugar de uno | 1 |
| M8 | `tcloaded` con GPC y sin cookie no reanuda | 1 |
| M9 | Sin escucha nueva tras la recarga de `__tcfapi` | 2 |
| M10 | `npa` en el EEE | 6 |
| M11 | Plazo de 6 s | 4 |
| M12 | La región puede cambiar | 1 |
| M13 | Una respuesta sin región reanuda | 2 |
| M14 | Vuelve a pedir no personalizados tras una retirada | 1 |
| M15 | Sin `revoco` en la condición del `POST` | 1 |
| M16 | `medicion` solo con la finalidad 1 | 1 |
| M17 | `p` invertido fuera del EEE | 4 |
| M18 | `tcloaded` sin cookie reanuda | 1 |
| **M19** | **Sin `vioMensaje` en la condición del `POST`** | **0** (I1) |
| M21 | El sondeo no compara con la `__tcfapi` previa | 2 |
| M22 | `showRevocationMessage` sin encolar | 1 |
| M23 | `ping` ignorado | 9 |
| M24 | `addEventListener` con versión `2` | 29 |
| M25 | El reintento no comprueba el 204 | 1 |

Dos mutaciones de H9 sobre `BaseLayout.astro` (un espacio en la etiqueta del cargador y una `<meta>` entre la pausa y el cargador) hacen fallar `tests/csp-report-only.test.ts` (1 fallo cada una).

También se leyeron el cuerpo del PR, el registro del *job* de CI (`gh run view 48460467732 --log`: el paso «H9 y puente sobre dist/» se ejecuta con `CTPV_REQUIERE_DIST: 1` y pasa) y las cuatro capturas.

---

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **Tabla de estados de §9.6, fila por fila**, contra `puente-tcf.ts`:
  - sin región antes y después del plazo (`:169-171`);
  - EEE `cmpuishown`, `useractioncomplete`, `tcloaded` con cookie, sin cookie y sin GPC, y sin cookie con GPC (`:114-132`);
  - fuera del EEE con `p1`, con `p0`, sin cookie y sin GPC, y sin cookie con GPC (`:80-84`, `:173-176`).
- **«Cuándo se llama a `POST`»** (`:123`, `:96-112`): nunca con `tcloaded` ni con `cmpuishown`; cuerpo con `publisher.consents` 1, 8 y 9, `purpose.consents[1]` y `vendor.consents[755]`; reintento único a los 3 s.
- **Región:** `CONSENT_API_READY`, `ping` y `addEventListener` con la versión `2.2` (`:160-167`); el primer booleano manda y es fijo; la región tardía se aplica con los dos valores (`:86-93`).
- **Nueva escucha tras `showRevocationMessage()`** (`:138-153`): guarda la `__tcfapi` vigente al llamar, sondea cada 250 ms durante 10 s como máximo y conserva la escucha anterior. La deduplicación va por `tcString` y la revocación automática se hace una vez por página (`revocoSolo`).
- **Otras reglas:** reanuda una vez y nunca vuelve a pausar (`:70-76`); «Preferencias» lo atiende solo el puente (`:178-180`; `aviso-cookies.ts:87-98` no enlaza el botón con `'tcf'`); los eventos `ctpv:mostrar-aviso` y `ctpv:consentimiento` funcionan sin que uno importe al otro; GPC en el EEE según la interpretación ratificada de P13.
- **I-1, I-2, I-5 y §6:** el puente no escribe cookies (comprobado en el código, en `dist/` y en la prueba «no escribe cookies en ningún recorrido»). `visitas.ts` no tiene importaciones ni menciona `__tcfapi` o `googlefc`. Si falta la CMP, la navegación sigue y las peticiones quedan pausadas.
- **Endpoint** (`consentimiento.ts:76-80`): con `'tcf'` guarda `p` tal como llega y lo demás no cambia (pruebas con SQLite real). `CONSENTIMIENTO_VERSION = 2` en `version-consentimiento.ts:99` y `VERSION = 2` en `visitas.ts:14`, con prueba de paridad.
- **«Venir del modo `'propio'`»:** `main` está en el modo `null` (`git show origin/main:src/lib/visitas/config.ts`: `AVISO_MODO = null`) y el PR #212 no se fusionó. Por tanto, `2` es el siguiente número no usado.

## 2. Contradicciones

**C1 · La guía de C2 promete `/pagead/ads` con `npa=1` en la misma página tras «Rechazar», pero en el entorno de prueba eso no puede ocurrir.**
- **Dónde:** `docs/visitas/entorno-prueba-2b.md:113` frente a `src/scripts/aviso-cookies.ts:73-81` y `src/scripts/puente-tcf.ts:173-176`.
- **Evidencia:** en el entorno, `POST /api/consentimiento` está cortado. El aviso no recibe un 204, así que muestra «No se pudo guardar tu elección», sigue visible y **no** emite `ctpv:consentimiento`. Sin ese evento, el puente no reanuda en esa página. Los anuncios solo se piden en la **página siguiente**: con la cookie que crea la vía A, o que crea a mano quien prueba en la vía B. El propio ensayo de la sesión implementadora navega a otra página tras «Rechazar» (`entorno-prueba-2b.mjs:258-263`).
- **Riesgo:** el propietario puede dar C2 por fallida cuando no lo es, o no entender el mensaje de error del aviso.
- **Qué debe cambiar:** en C2 (y donde se responda al aviso propio), decir que el aviso mostrará el error porque el endpoint está cortado y que `npa` se comprueba en la página siguiente, tras crear la cookie (vía B) o con la cookie creada por el script (vía A). Hay que corregirlo **antes** de que el propietario ejecute la prueba.

## 3. Incoherencias

**I1 · Una regla del `POST` queda sin prueba: «si en esa página el puente vio antes un `cmpuishown`».**
- **Dónde:** `puente-tcf.ts:123`, `tests/visitas-puente-tcf.test.ts`. Las evidencias (`evidencias-fase-2b.md:60`) dicen que las reglas del `POST` están cubiertas.
- **Evidencia:** la mutación M19 (`if (revoco || !eleccion())`) deja las 37 pruebas en verde. La regla cubre un caso real: un lector del EEE con `ctpv_consent` vigente a quien Google vuelve a preguntar (por ejemplo, porque su cadena TC caducó antes que la cookie). Sin la regla, su nueva respuesta no se guardaría.
- **Qué debe cambiar:** añadir una prueba con cookie vigente, `cmpuishown` y `useractioncomplete` que exija un `POST`.

**I2 · El puente oculta el aviso tocando `#aviso-cookies` directamente, fuera de la interfaz de dos eventos (decisión 1 de las evidencias).**
- **Dónde:** `puente-tcf.ts:91-92`; SDD §9.6, «Otras reglas»: «Interfaz entre el aviso y el puente: dos eventos del DOM».
- **Evidencia:** la SDD manda al puente ocultar el aviso con la región tardía `true`, pero ninguno de los dos eventos sirve para ocultar. Es un hueco de la SDD, no una desviación de la implementación: no hay importación y la regla se cumple.
- **Qué debe cambiar:** el dueño de la SDD lo registra en la siguiente versión de parche, aceptando el acceso por `id` o añadiendo un tercer evento. No hace falta solicitud de cambio ni detener el PR.

**I3 · El entorno de prueba inserta el aviso y el botón en `<body>`, no antes del cargador, y añade la hoja de estilos del PR (decisión 2).**
- **Dónde:** `scripts/visitas/entorno-2b-comun.mjs:40-47`; SDD §9.6, «Entorno de prueba»: «se insertan, antes de la etiqueta del cargador, la línea de pausa, el HTML del aviso, el botón…».
- **Evidencia:** un `<section>` dentro de `<head>` cerraría la cabecera antes de tiempo. La línea de pausa sí queda justo antes del cargador, que es lo que importa para C1. La hoja de estilos hace falta porque producción no tiene las clases del aviso.
- **Qué debe cambiar:** que el dueño de la SDD ajuste el texto de §9.6 a lo implementado. No bloquea.

## 4. Bloqueantes

**B1 · Requisitos 1 a 4 y 7 de §9.6 (etapa: merge).** Ya están declarados en el PR:
- aprobación de AdSense;
- las cuatro opciones de la cuenta y el mensaje europeo publicado;
- C1, C3, C6, C7, C8 y C9 con conexión del EEE (y C1-B si hace falta);
- C2 desde Costa Rica;
- autorización del propietario.

C4 y C5 están hechas, y conviene repetirlas el día del merge.

**B2 · Fechas previstas (etapa: merge).** `AVISO_COOKIES_DESDE = '2026-12-11'` (`src/lib/visitas/config.ts:13`) y «Actualizada: 11 de diciembre de 2026» en las dos políticas son una suposición. El merge depende de un veredicto sin fecha. Según §11, deben fijarse el día del merge o uno posterior. Si se fusiona más tarde sin cambiarlas, el panel mostraría como medidos días sin aviso.

Para la etapa actual (prueba del propietario) no hay bloqueantes, salvo corregir antes C1.

## 5. Observaciones menores

**N1 · El `POST` del puente no tiene tiempo de espera (decisión 6).** `puente-tcf.ts:106-111`. Un `fetch` que se quede colgado no se reintenta nunca, porque el reintento solo se dispara con un error. La SDD no lo exige; el aviso sí lleva 10 s (§9.2). Propuesta: que el dueño de la SDD decida si el puente usa el mismo plazo de 10 s.

**N2 · `ping` y `addEventListener` no están protegidos.** `puente-tcf.ts:164-165`. Si `__tcfapi('ping', …)` lanza una excepción, no se registra la escucha y la región solo se fija con el plazo. La navegación sigue (I-5), pero en el EEE aparecería el aviso propio. Propuesta: envolver cada llamada por separado.

**N3 · La vía B compila los scripts con esbuild y no usa los archivos de `dist/` (decisión 3).** `fragmentos-entorno-2b.mjs:16,25-30`. esbuild es una dependencia transitiva (0.28.2, no figura en `package.json`). El código hace lo mismo, pero no es el artefacto auditado. Propuesta: que la guía diga que las condiciones se dan por cumplidas preferiblemente con la vía A, o que anote en el resultado qué vía se usó (ya pide anotarla).

**N4 · La guía usa sintaxis de bash y el propietario usa Windows.** `entorno-prueba-2b.md:22` usa `&&` (no funciona en PowerShell 5.1) y `:36` usa `CHROME="C:\…" node …` (no funciona ni en PowerShell ni en cmd). Propuesta: dar el equivalente de PowerShell, por ejemplo `$env:CHROME="C:\…\chrome.exe"; node …`, y los comandos en líneas separadas.

**N5 · La política de cookies dejó de mencionar el almacenamiento del marco de tráfico no válido.** La frase «Un marco de Google que detecta tráfico no válido puede guardar datos en su propio almacenamiento» (`main:src/pages/politica-de-cookies.astro:23`) desaparece. Según V-F1 (líneas 105 y 135), ese marco (Sodar/reCAPTCHA, clave `rc::h`) solo se carga cuando se piden anuncios, pero entonces se carga. «Cookies técnicas… evitar fraudes» lo cubre solo en parte. Propuesta: reponer la frase, aplicada a cuando se piden anuncios.

**N6 · Las políticas dicen más de lo que pasa sin región.** `politica-de-cookies.astro:32` dice: «Los anuncios se piden cuando hay una respuesta, según tu región». Sin región (CMP bloqueada), una respuesta al aviso propio no reanuda nada (§9.6, fila 2). No afecta a la privacidad, porque hay menos anuncios de los anunciados. Propuesta: matizar, o aceptarlo como simplificación.

**N7 · El comportamiento del aviso con `'tcf'` no tiene pruebas en el CI.** Que no se muestre solo, que no enlace «Preferencias», que solo emita `ctpv:consentimiento` tras un 204 y que envíe `publicidad = medicion` solo se comprueba con `scripts/visitas/verificar-aviso-tcf.mjs`, que no corre en el CI. Lo que sí está en el CI sobre `dist/` es la estructura: oculto, `data-modo="tcf"`, `z-index` y un solo botón. El relevo no lo exige; sería una mejora.

**N8 · La cookie creada a mano en la vía A no es igual a la del endpoint.** `context.addCookies` con `domain` (`entorno-prueba-2b.mjs:156`) crea una cookie de dominio, mientras que la del endpoint no lleva `Domain`. No afecta a la lectura por `document.cookie`. Basta con saberlo al revisar el registro `final`.

**Decisiones de implementación** (`evidencias-fase-2b.md:102-111`). Ninguna necesita solicitud de cambio:
- la 1 y la 2 son huecos o imposibilidades del texto de la SDD (I2, I3);
- la 3 y la 6 son elecciones dentro de lo que la SDD deja abierto (N3, N1);
- la 4 es B2;
- la 5 (`v2` sin pérdida de respuestas, porque producción está en `null`), la 7 (`PuenteTcf.astro`) y la 8 (paso del CI) son correctas.

## 6. Estado de observaciones de auditorías anteriores

- **PR #211, I2** (versión en un módulo sin dependencias): se conserva. El puente y el aviso importan solo `consentimiento-cookie`, y el contador no importa nada.
- **PR #212, C1** (host sin filtrar en el registro de seguridad): la fila de `/api/consentimiento` de `seguridad-aplicada.md` lo mantiene declarado.

## 7. Lo que no se pudo verificar

- C1, C2, C3, C6, C7, C8, C9 y C1-B: necesitan la aprobación y conexiones reales. No se ejecutó el script del entorno contra producción, por la regla de esta auditoría.
- C4 y C5: no se repitieron. Se revisó el script (`verificar-c4-c5.mjs`: corta `${ORIGEN}/api/**` y cuenta lo que sale) y se aceptan los resultados del PR.
- Que Playwright corte `sendBeacon` contra producción: el script lo detecta (`requestfinished` → `DETENER`), pero solo se comprobó en el ensayo local de la sesión implementadora.
- Que la sesión implementadora no enviara nada a producción: se acepta su declaración. En el código no hay nada que apunte a producción fuera del script del propietario.
- Que el aviso sea accesible con lector de pantalla y navegadores distintos de Chromium. Se revisó solo el marcado: región con nombre, `role="alert"` en el error, foco y botones iguales.
- El anuncio ancla sobre el aviso (riesgo declarado en §9.6).

## 8. Criterios del relevo

| # | Criterio | Estado |
| --- | --- | --- |
| 1 | Comunes de §14: build, `check` 0 errores, tests, `types:worker` sin diferencias, capturas, registro de seguridad, ningún script en línea nuevo salvo el previsto con su hash, evidencias | **Cumplido** |
| 2 | Pruebas del puente con `__tcfapi` y `googlefc` simulados: filas, plazo, región tardía con los dos valores, `useractioncomplete` repetido con y sin cookie, reintento, nueva escucha y eventos del DOM | **Cumplido**, con la laguna I1 |
| 3 | C4 y C5 sobre la compilación local, con `/api/*` cortado y sin valores de cookies | **Cumplido** (resultados del PR; script revisado) |
| 4 | Capturas de 390 px y de escritorio, claro y oscuro, con datos ficticios | **Cumplido** (4 capturas) |
| 5 | Entregables del propietario: script de Playwright, vía DevTools y lista de comprobación | **Cumplido con observaciones** (C1, N3, N4) |
| 6 | Ningún envío a producción | **Cumplido** según lo comprobable (§7) |
| 7 | El PR declara lo pendiente: C1, C2, C3, C6, C7, C8, C9 y C1-B | **Cumplido** |
| — | H9: cargador idéntico byte a byte y precedido por la pausa en todos los HTML; Report-Only presente con el hash; `CMP_ETIQUETA_PROPIA` y su marcador; puente como archivo | **Cumplido** |
| — | Políticas de §9.5 | **Cumplido**, con N5 y N6 |
| — | Requisitos de fusión de §9.6 | **No cumplido** (B1, B2): esperado en un borrador |
