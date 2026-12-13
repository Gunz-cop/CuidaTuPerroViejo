# Verificación del PR #212 · activación propia tras el rechazo de AdSense del 2026-12-13

| | |
| --- | --- |
| Fecha | 2026-12-13 (17:20 hora de Costa Rica) |
| PR | [#212](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/212), rama `feature/visitas-fase-2-activacion`, cabeza `42b4317`, **borrador**, base `main` (`6ecdd47`), `mergeable_state: clean` |
| Alcance | Lo nuevo desde la verificación anterior (`b0c2af6`): el merge de `main` `31e154e` y el commit `42b4317` (fechas, registro de seguridad y capturas) |
| Verificaciones anteriores | `2026-12-09-auditoria-pr-212-fase-2b-activacion.md` y `2026-12-09-verificacion-pr-212-fase-2b-activacion.md` (APTO con observaciones; O1 y O2 resueltas en `b0c2af6`) |
| Marco | SDD 1.2.4 en `main` (§4, §9.1–§9.5, §9.7, §10, §11 y §14), `AGENTS.md` y `docs/metodologia-agentes.md` |
| Rol | Verificador independiente. No implementé el PR ni lo corrijo. No hice commit ni push, no comenté en GitHub y no envié nada a cuidatuperroviejo.com |
| Veredicto | **APTO con observaciones** para fusionar si el merge se hace el 13 o el 14 de diciembre, hora de Costa Rica. Si se hace el 15 o más tarde, antes hay que cambiar las fechas (B1) |

## Qué se revisó y cómo

*Worktree* en el *scratchpad* en `42b4317`, con `npm ci` y `npx astro build` limpios. Lo borré al terminar.

| Comprobación | Resultado |
| --- | --- |
| Merge `31e154e` | El árbol es **idéntico** al que genera `git merge-tree --write-tree b0c2af6 6ecdd47` (`852cb4d`): es la fusión automática, sin ediciones manuales. El diff propio de B frente a `main` (`6ecdd47..31e154e`) es el mismo que tenía frente a `c16e12a`. Solo cambian las líneas de contexto que trae `f70ea01` (correo `contacto@` y «Gonzalo, desde Costa Rica»), que se conservan. No queda ningún `toxedocat` en `src/` ni en `public/` |
| Lo que trae `main` | #214–#218, SDD 1.2.4, `f70ea01` y `6ecdd47`. Son artículos nuevos (huevo y miedo a las visitas, con `PlanVisitaRecursos.astro`), un PDF descargable, fechas de dos artículos, documentación de la 2b y el cambio de autor y correo. Nada añade `adsbygoogle`, `<ins>`, `pagead2` ni texto de anuncios. Los dos artículos nuevos llevan el aviso y la metaetiqueta como los demás |
| Commit propio `42b4317` | `AVISO_COOKIES_DESDE = '2026-12-14'`, «Actualizada: 14 de diciembre de 2026» en las dos políticas, `docs/seguridad-aplicada.md` (H9 y la fila de `/api/consentimiento`, más una fila de historial) y las cuatro capturas regeneradas |
| `npx astro build` | Correcto. 51 páginas y Report-Only con 22 hashes |
| HTML de `dist/client` | 51 de 51: **0** con `adsbygoogle.js`, **0** con `pagead2` y **0** archivos de `dist/` con `googlesyndication`. Todos llevan `<meta name="google-adsense-account" content="ca-pub-5094917394495886">` **una sola vez** y dentro de `<head>` |
| `ads.txt` | `dist/client/ads.txt` es igual a `public/ads.txt` (`cmp`), y `public/ads.txt` es igual al de `origin/main` (`git diff --quiet`) |
| Aviso | Está en 51 de 51 páginas, con dos botones (`data-aviso-respuesta` 1 y 0). El texto solo habla de la medición («¿Nos ayudas a contar lectores? … cookie de medición propia …») y en ninguna página nombra la publicidad ni los anuncios. El script envía `publicidad: false` |
| Pie | 51 de 51 tienen `<button>Preferencias de cookies</button>` dentro de `<footer>` |
| Report-Only | `_headers` lleva la cabecera de bloqueo mínima (`frame-ancestors`, `base-uri`, `object-src`) y `Content-Security-Policy-Report-Only` con hashes, `form-action 'self'` y `report-uri /api/csp-report`. No aparece ningún host de Google, y ni `csp-report-only.mjs`, ni `middleware.ts`, ni `public/_headers` cambian frente a `main`. El aviso de la compilación sobre los `<script src>` con `'strict-dynamic'` es el ruido ya documentado |
| `npm run check` | 0 errores, 0 avisos y 78 *hints* |
| `npm test` (con `dist/`) | 313 de 313 |
| `npm run types:worker` | Correcto; `git status` limpio |
| H9 sobre `dist/` (`CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts`) | 19 de 19 |
| CI de `42b4317` | «Criterios de aceptación»: `success` (los 24 pasos, incluido el 15, «H9 sobre dist/»). Workers Builds: `success` |
| Fila de historial del núcleo en `docs/seguridad-aplicada.md` | Byte a byte igual a la de `origin/main` |

## 1. Problemas de fondo

Ninguno encontrado. Revisé el modo `'propio'` frente a §9.1 y §9.4 (cargador borrado, metaetiqueta y `ads.txt`), el aviso frente a §9.2 (una sola categoría, sin publicidad) y el contenido que llega de `main` frente al modo. También comprobé que `CONSENTIMIENTO_VERSION = 1` (`src/lib/visitas/version-consentimiento.ts:6`), como pide §9.3 para `'propio'`.

## 2. Contradicciones

Ninguna encontrada. Comparé las políticas con §9.5, con `acerca-de.astro`, con `contacto.astro` y con la sección «Publicidad y enlaces» de `politica-editorial.astro:60`, que solo habla de afiliación. Ninguna de esas páginas menciona AdSense, anuncios ni una revisión en curso. Busqué en `src/` y en todo `dist/` «AdSense», «anuncio», «publicidad», «proceso de aprobación» y «anuncios personalizados». Solo aparecen en:

- las dos políticas, que describen el modo `'propio'`;
- `src/pages/admin/monetizacion.astro:356`, que es privada (`/admin`) y dice «sin activar»;
- dos artículos con «anuncio» en otro sentido («anuncio de la Alcaldía» y «un anuncio de que algo terrible ocurrirá»).

En `agent-content`, `agent-api`, `.well-known` y los `.txt` no hay ninguna mención.

Las políticas cubren todo lo que pide §9.5 para `'propio'`:

- `ctpv_consent` y `ctpv_vid`: finalidad, 395 días y que son propias;
- «Preferencias de cookies», con lo que se borra al retirar el permiso y la salvedad de mejor esfuerzo;
- GPC tratado como rechazo;
- el código de anuncios retirado, sin proveedores publicitarios, y los únicos restos (metaetiqueta y `ads.txt`).

No prometen anuncios ni nombran ninguna revisión, y conservan lo que aporta `f70ea01`.

## 3. Incoherencias

- **I1 · Fecha futura en las políticas si el merge es hoy.** En `src/pages/politica-de-privacidad.astro:9` y `src/pages/politica-de-cookies.astro:9` pone «Actualizada: 14 de diciembre de 2026». Si el merge y el despliegue son el 13 (hora de Costa Rica), las políticas mostrarán una fecha posterior durante unas horas, mientras el aviso ya pone cookies. Para `AVISO_COOKIES_DESDE` es válido (§11: «ante la duda, un día posterior»), pero las políticas deberían llevar como mínimo la fecha en que empiezan a describir lo que hace el sitio. **Debería cambiar:** si el merge es el 13, poner «13 de diciembre de 2026» en las dos políticas, o aceptarlo de forma explícita. `AVISO_COOKIES_DESDE = '2026-12-14'` puede quedarse.
- **I2 · Cuerpo del PR desactualizado.** La tabla «Cambios» sigue diciendo «`AVISO_COOKIES_DESDE = '2026-12-10'`: **provisional**», sigue la sección «⚠️ `AVISO_COOKIES_DESDE` es provisional» y la base aparece como «`main` (`c16e12a`…)». Lo contradicen la casilla del principio y la sección «Activación tras el rechazo». **Debería cambiar:** marcar esas partes como históricas o actualizarlas, para que quien autorice no lea dos fechas distintas.
- **I3 · Citas a la versión antigua de la SDD.** `docs/seguridad-aplicada.md:84` cita «SDD 1.1.5 §9.4» y `tests/visitas-endpoint.test.ts:171` cita «SDD 1.1.5 §7». La vinculante es la 1.2.4. Las secciones mantienen su número y el contenido no cambia, así que no tiene efecto. **Debería cambiar:** citar la 1.2.4 cuando se vuelva a tocar el archivo. No bloquea.

## 4. Bloqueantes

- **B1 (condicional) · Fechas si el merge es el 15 de diciembre o más tarde.** Hoy son las 17:20 del 13 en Costa Rica (UTC−6, sin horario de verano). Según §11, `AVISO_COOKIES_DESDE` debe ser el día local previsto del merge o uno posterior:
  - **merge el 13** (lo que queda de hoy): `'2026-12-14'` cumple. Se pierden las personas de las horas hasta la medianoche, porque `ctpv_vid` se ignora (§7, paso 8). Ver I1;
  - **merge el 14**: cumple exactamente;
  - **merge el 15 o más tarde**: **no cumple**, porque mostraría a 0 un día sin aviso (§11). Antes de fusionar hay que cambiar, en este PR y al día local del merge (o uno posterior si el merge es cerca de la medianoche de Costa Rica o el despliegue de Workers Builds puede cruzarla):
    - `src/lib/visitas/config.ts:13` (y el comentario de las líneas 10–12);
    - `src/pages/politica-de-privacidad.astro:9` y `src/pages/politica-de-cookies.astro:9`;
    - `docs/seguridad-aplicada.md:194` (fila de `/api/consentimiento`) y `:296` (fila de historial del 2026-12-13);
    - la casilla del cuerpo del PR.

  El día se cuenta en hora de Costa Rica, no en UTC: un merge a las 19:00 del 14 en Costa Rica cae el 15 en UTC y sigue siendo el día 14.

No hay más bloqueantes para la fusión, que sigue dependiendo de la autorización del propietario (P11).

## Estado de las observaciones anteriores

- O1 (rebase sobre `main`) y O2 (redacción de la fila de `/api/consentimiento`) siguen resueltas. La rama ya no se rebasó: incorporó `main` con un merge limpio, sin *force-push*.
- C1, C2 e I1–I5 de la auditoría del PR B siguen resueltas: el texto de las políticas y de H9 no ha cambiado salvo en las fechas y el estado.

## Notas

- **N1 · PR #216 (2b, modo `'tcf'`) sigue abierto en borrador.** Según `docs/visitas/relevos/fase-2b-tcf.md:8`, solo uno de los dos llegará a fusionarse. Tras el rechazo es el #212. Si se fusionara el #216 después, volvería a poner el cargador en `BaseLayout.astro` y cambiaría las políticas. **Sugerencia:** que el propietario lo cierre o lo rotule como no fusionable tras el rechazo. Fuera del alcance de este PR.
- **N2 · Después del merge.** Hay que actualizar `docs/seguridad-aplicada.md:194` y la fila del 2026-12-13 (`:296`) con el despliegue y su comprobación en producción, como pide `docs/metodologia-agentes.md` (paso 7). Ahora dicen «pendiente de auditoría y de autorización; sin desplegar».
- El PR abierto #219 solo toca artículos `.mdx`, así que no choca con B.

## No verificado

- No repetí los criterios 2 y 6 en Chromium (`verificar-aviso.mjs`), ni las tres comprobaciones en workerd, ni revisé las capturas regeneradas: me fío de la evidencia del PR y de la verificación del 2026-12-09, y el aviso no ha cambiado desde entonces.
- No comparé uno a uno los hashes de la Report-Only con una compilación de `main`. Lo cubren `npm test` y el paso H9, que pasan, y no hay scripts en línea nuevos.
- Nada en Cloudflare ni en producción: ni la cabecera en el borde real, ni el aviso servido desde allí, ni cómo reacciona AdSense a la metaetiqueta sin cargador.
- La hora real del merge y del despliegue (B1).
