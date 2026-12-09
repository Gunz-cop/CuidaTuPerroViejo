# Verificación del PR #211 · fase 2, núcleo del aviso de cookies (PR A)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| PR | [#211](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/211), rama `feature/visitas-fase-2`. Auditado: `ba734d6`. Verificado: `4af9e8c`, con dos commits de corrección (`a2f7985` y `4af9e8c`). Base de la rama: `b0f5e4b`. `origin/main` está en `daa312f`. `git merge-tree` no da conflictos y GitHub da `mergeable_state: clean`. Los dos *checks* de `4af9e8c` («Criterios de aceptación» y Workers Builds) están en `success` |
| Auditoría que se verifica | `docs/visitas/auditorias/2026-12-09-auditoria-pr-211-fase-2a.md` (APTO con observaciones) |
| Marco | SDD 1.1.4 en `origin/claude/jolly-davinci-rfb2fi:docs/visitas/SDD.md`: §4 («sin cambios públicos»), §6, §9.2, §9.3 y §14. Relevo `docs/visitas/relevos/fase-2-aviso-personas.md` (criterios 1 a 8 del PR A y lista «No toca») |
| Rol | Sesión auditora independiente. No corrige: no tocó el código del PR, no hizo push ni comentó en GitHub, y no envió beacons ni consentimientos a producción |
| Veredicto | **APTO con observaciones.** Las cuatro correcciones pedidas (I1, I2, C1 e I5) están hechas y se comprobaron ejecutándolas. Los criterios 2 a 8 siguen cumpliéndose. No hay bloqueantes. Quedan una contradicción entre el filtro de host de C1 y el texto de la SDD 1.1.4, que corresponde resolver al dueño de la SDD, y tres incoherencias menores |

**Alcance.** Verificación limitada: solo las correcciones pedidas (I1, I2, C1 e I5) y lo que cambió entre `ba734d6` y `4af9e8c`. I3 corresponde al PR B y aquí no se exige, aunque quien implementa adelantó el cambio de texto del aviso: se comprobó que no rompe nada.

## Qué se revisó

- **Diff** `git diff ba734d6..4af9e8c`: 21 archivos, +95 −28. Cambian `astro.config.mjs`, `src/lib/visitas/` (`config.ts`, `consentimiento-cookie.ts`, `consentimiento.ts`, `panel.ts`, `visita.ts` y el nuevo `version-consentimiento.ts`), `src/pages/api/consentimiento.ts`, `src/scripts/visitas.ts` y `aviso-cookies.ts`, `src/components/AvisoCookies.astro`, `scripts/visitas/comparar-dist.mjs`, tres archivos de pruebas, `docs/seguridad-aplicada.md`, el README de las capturas y las cuatro capturas.
- **Cuerpo del PR** (`gh api …/pulls/211 --jq .body`) y mensajes de los dos commits.
- **Entornos** (contenedor en la nube, 2026-12-09): dos worktrees en el *scratchpad*, uno de `origin/feature/visitas-fase-2` (`4af9e8c`) y otro de `origin/main` (`daa312f`), los dos con `npm ci`. Para las pruebas en el modo `'propio'`, `config.ts` se cambió **solo en el worktree**: primero `AVISO_MODO = 'propio'` y después también `AVISO_COOKIES_DESDE = '2026-12-01'`. Al terminar se restauró con `git checkout` y los worktrees se borraron. Los arneses son propios de esta verificación y quedaron fuera del repositorio: `aud/comparar.py`, `aud/paridad.mts`, `aud/navegador.cjs`, `aud/a11y.cjs` y `aud/worker-c1.mjs`.

| Comando | Resultado |
| --- | --- |
| `npm ci` (PR y `main`) | Correcto |
| `npx astro build` (PR con `null`, `main`, PR con `'propio'` y la copia con `AVISO_COOKIES_DESDE` fijado) | Correcto («Complete!») en las cuatro. La Report-Only tiene **21 hashes** en `main`, en el PR con `null` y en el PR con `'propio'` |
| `npm run check` | 0 errores, 0 avisos y 77 *hints* (los mismos que en la auditoría) |
| `npm test` (con el `dist/` del PR en `null`) | **309 de 309 pasan**, 0 fallan (antes eran 307; las dos nuevas son la de paridad I1 y la de host C1) |
| `npm run types:worker` | Correcto; `git status` limpio |
| `node scripts/visitas/comparar-dist.mjs <main>/dist/client dist/client` (el del PR) | **7 de 7 PASS**, incluida la nueva comprobación 6 |
| `python3 -I aud/comparar.py` (comparador propio) | Ver I1 |
| `npx tsx aud/paridad.mts` (paridad propia) | **200 212 casos, 0 diferencias**; `VERSION = CONSENTIMIENTO_VERSION = 1` |
| `node aud/navegador.cjs` contra `astro preview` de la copia `'propio'` | **8 de 8** |
| `node aud/a11y.cjs` (390 px y 1280 px, claro y oscuro, tres rutas, y foco) | **14 de 14** |
| `node aud/worker-c1.mjs` en workerd con D1 local (copia `'propio'` con `AVISO_COOKIES_DESDE = '2026-12-01'`) | **6 de 6**, sin peticiones externas |
| `node scripts/visitas/verificar-worker-fase2.mjs .` (el del PR, sobre la misma copia) | **5 de 5** |
| Compilación `'propio'` con el `astro.config.mjs` de `a2f7985`, es decir, sin la corrección de `4af9e8c` | **22 hashes**: el aviso pasa a ir en línea en `index.html`. Esto confirma que la corrección de `4af9e8c` es necesaria |

---

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **I-1 y P2 tras C1.** El filtro de host solo afecta a la escritura en D1. Las cookies siguen siendo las mismas y se emiten en los mismos casos. En workerd, la retirada desde `http://localhost:8787`, desde `https://cuidatuperroviejo.cuenta.workers.dev` y desde `https://www.cuidatuperroviejo.com` responde 204, emite `ctpv_consent=v1.m0.p0` y borra `ctpv_vid` (`Max-Age=0`). Una foto de `eventos.vid` y `personas` queda idéntica antes y después. Desde `https://cuidatuperroviejo.com`, los dos eventos se conservan con `vid` NULL y se borra la fila de `personas`.
- **El filtro no deja datos personales huérfanos.** `/api/visita` solo escribe con `HOST_PRODUCCION` (§7, paso 2) y `www.` redirige por regla de zona (`config.ts`, comentario de `HOST_PRODUCCION`). Así, desde otro host no puede haber eventos con `vid` que la retirada deje sin anonimizar. Además, la purga de 395 días sigue cubriendo la retirada de mejor esfuerzo (§9.3).
- **I-5.** Con el endpoint respondiendo 500, el aviso sigue visible con el error y sin cookies.
- **I-2.** Con otro host, la retirada ya no consulta el limitador, así que no calcula la clave. La prueba nueva comprueba `e.limite.claves = []`.

## 2. Contradicciones

### V-C1 · El código filtra el host en la retirada, y la SDD 1.1.4 dice que no (no bloqueante; para el dueño de la SDD)

- **Evidencia.** `src/lib/visitas/consentimiento.ts:90-93` solo llama a `retirar` si `new URL(request.url).hostname === HOST_PRODUCCION`. La SDD 1.1.4, §9.3, último párrafo de «Ráfagas», dice: «El endpoint no filtra el host: puede emitir cookies y **anonimizar desde cualquier host** que llegue al Worker, y así se declara en `docs/seguridad-aplicada.md`». La fila 1.1.4 del historial dice: «host sin filtrar, declarado (C1)».
- **Por qué no bloquea.** La corrección pedida admitía las dos vías: declarar o filtrar y declarar. Quien implementa eligió la segunda, que es más restrictiva, y `docs/seguridad-aplicada.md:193` describe con exactitud lo que hace el código. La SDD 1.1.4 se escribió en paralelo, en la rama de la auditoría, y no está en `main` ni en la rama del PR. Ninguna regla de la SDD queda incumplida en perjuicio del lector: la escritura que se omite es de mejor esfuerzo.
- **Qué debe resolverse.** En la 1.1.5, el dueño de la SDD debe cambiar la frase de §9.3 a algo como: «emite cookies en cualquier host; la anonimización en D1 solo con el host de producción, como `/api/visita`», y corregir la fila del historial. Si prefiere que se anonimice en cualquier host, debe pedir que se quite el filtro. Esta verificación recomienda conservarlo.

Ninguna otra contradicción. Se revisaron de nuevo frente al diff §4, §6 (lectura de `ctpv_consent`, ≤ 2 KB, sin `localStorage` ni `ctpv_vid`), §9.2 (el script del contador no importa el lector del aviso, el aviso no va en línea, una sola categoría y sin publicidad) y §14.

## 3. Incoherencias

### V-I1 · La protección contra un nuevo `import` en `visitas.ts` no está en `npm test` (menor)

La auditoría pidió añadir a `tests/visitas-script.test.ts` una aserción de que el *chunk* de `visitas.ts` en `dist/` no contiene `from"./`. No se añadió: ese archivo no cambia en el diff. La garantía vive solo en la comprobación 6 de `scripts/visitas/comparar-dist.mjs`, que se ejecuta a mano y necesita una compilación de `main`. La prueba de tamaño (`conImports`) sigue pasando con un *chunk* que importe otro, si los dos suman ≤ 2 KB. Por eso, si alguien vuelve a importar `consentimiento-cookie.ts` desde `visitas.ts`, `npm test` y el CI no lo detectan. **Para quien implementa (puede ir en este PR o en el B):** una línea en la primera prueba de `visitas-script.test.ts`, por ejemplo `assert.doesNotMatch(readFileSync(join(dist, src), 'utf8'), /\bfrom\s*["']|import\(/)`.

### V-I2 · Dos textos siguen diciendo que `visitas.ts` comparte el lector (cosmético)

- `src/lib/visitas/consentimiento-cookie.ts:5`: «La comparten el navegador (`visitas.ts`, `aviso-cookies.ts`) y el endpoint». Desde `a2f7985`, `visitas.ts` ya no lo importa.
- La tabla «Piezas» del cuerpo del PR dice: «Lectura y formato de `ctpv_consent` (compartido por el navegador y el endpoint)».

Hay que corregir el comentario (debe decir «el aviso y el endpoint; `visitas.ts` lleva una copia») y la fila del cuerpo. El cuerpo también dice que `main` se compiló en `b0f5e4b`. Hoy es `daa312f`, aunque solo cambian documentos. Esta verificación compiló `daa312f`.

### V-I3 · `astro.config.mjs` amplía una excepción que `docs/seguridad-aplicada.md` no menciona (menor)

`4af9e8c` añade `/api/consentimiento` a la excepción de `assetsInlineLimit`. El cambio está justificado y lo comprobé (sin él, el aviso va en línea y la Report-Only pasa de 21 a 22 hashes). También es coherente con §9.2 y §14. Toca un archivo de la migración de stack, aunque no está en la lista «No toca» del relevo: solo excluye del *inlining* los JS que contienen esos endpoints y no sube el límite que H1 descartó. Pero `docs/seguridad-aplicada.md:86` sigue diciendo «Astro sigue con su valor por defecto», sin las excepciones de `/api/visita` (fase 1) ni de `/api/consentimiento`. Hay que añadir media frase en el mismo PR. El AGENTS.md pide actualizar el registro de seguridad cuando cambia un control, y esto afecta directamente a los hashes de la CSP.

### Observación de interfaz (no bloqueante; para el PR B)

Con el texto nuevo de I3, a 390 px el aviso sin responder ocupa **282 px de 844** (de 546 a 828), frente a los 234 px de la auditoría. Sigue dentro de la ventana, sin desbordar y sin tocar `.ac-toggle`, en las tres rutas y en los dos temas. Cumple §9.2 («texto breve con una sola categoría, sin publicidad»). Si el propietario quiere un aviso más bajo, la frase sobre la segunda cookie puede pasar a la política (§9.5), que el PR B debe redactar de todos modos.

## 4. Bloqueantes

Ninguno. Para afirmarlo se revisó:

- **«Sin cambios públicos» (§4) con `null`**, con el comparador propio frente a `main` (`daa312f`):
  - los 49 HTML son idénticos tras normalizar los hashes de `/_astro/` y los dos valores que cambian en cada compilación (los `crypto.randomUUID()` de siete componentes y el `startedAt` de contacto);
  - los scripts en línea son iguales en las 49 páginas;
  - hay una sola etiqueta del cargador por página, idéntica a la de `main`;
  - `_headers` y `_redirects` son idénticos byte a byte;
  - siguiendo los `import` en cascada, **cada una de las 49 páginas carga el mismo conjunto de archivos de `/_astro/` que en `main`**, 34 en total frente a los 35 de la auditoría;
  - ninguno de ellos contiene `/api/consentimiento`;
  - el único archivo nuevo en `/_astro/` es el del aviso (`AvisoCookies…Fvpqafkf.js`), que ningún HTML carga y que §4 acepta si se declara.
- **El cargador**: el script de visitas es un solo archivo, `BaseLayout.astro_astro_type_script_index_0_lang.BYRQyUZQ.js`, que cambia de hash por la ampliación, como prevé §4.
- **Que no haya conflictos** con `origin/main`.
- **Los comandos de §14**.
- **Los criterios 2 a 8** (tabla más abajo).

## Correcciones pedidas

| # | Corrección | Estado | Evidencia |
| --- | --- | --- | --- |
| 1 | I1: `visitas.ts` sin el `import` del lector, con copia propia, prueba de paridad y ningún archivo `/_astro/` de más con `null` | **Hecha** | `src/scripts/visitas.ts` no tiene `import` y exporta `medicionGuardada` y `VERSION`. El *chunk* publicado no contiene `from"` ni `import(` ni `export`. Ocupa 999 B y no contiene `localStorage`, `sessionStorage`, `ctpv_vid`, `__tcfapi`, `googlefc`, `/api/consentimiento` ni asignaciones a `document.cookie`. Paridad del PR: 14 casos (`tests/visitas-consentimiento.test.ts:204-215`), en verde. Le falta `ctpv_consent=1.m1.p0` de la lista original, pero la paridad propia, con 200 212 casos (dirigidos: cookie duplicada, `v10000`, `v01`, mayúsculas, espacios, NBSP, dígitos de ancho completo; y aleatorios), da 0 diferencias. Por página, los mismos archivos que `main` (comprobación 6 del PR y comparador propio). El aviso sigue importando el módulo compartido, y Vite lo integra en su propio archivo, sin *chunk* común. Ver V-I1 sobre la aserción en `npm test` |
| 2 | I2: `config.ts` fuera del código del navegador | **Hecha** | `CONSENTIMIENTO_VERSION` vive en `src/lib/visitas/version-consentimiento.ts` y `config.ts` la reexporta, así que sigue siendo «la constante de §13». Ningún archivo de `dist/client/_astro/` contiene `864e5` ni otros restos de `config.ts`. El literal `VERSION = 1` de `visitas.ts` se compara con `CONSENTIMIENTO_VERSION` en la prueba de paridad |
| 3 | C1: declarar que no se filtra el host, o filtrar la escritura en D1 y declararlo | **Hecha (filtro y declaración)** | Código en `consentimiento.ts:90-93`. Prueba con `localhost`, `www.` y `workers.dev` (`tests/visitas-consentimiento.test.ts:217-227`). Repetido en workerd (sección 1). Lo declara `docs/seguridad-aplicada.md:193`, incluido que el alias `workers.dev` no se ha vuelto a comprobar. Ver V-C1 frente al texto de la SDD 1.1.4 |
| 4 | I5: citas de la SDD a la 1.1.3 o posterior | **Hecha** | `grep -rn '1\.1\.2'` sobre `src/`, `scripts/`, `tests/`, `astro.config.mjs`, `docs/seguridad-aplicada.md` y `docs/visitas/capturas-fase-2/` no encuentra nada. Las citas dicen «SDD 1.1.3». La numeración de las secciones citadas es la misma en la 1.1.4 |
| 5 | I3: no aplica a este PR | **Adelantada en parte** | El texto del aviso dice ahora «una cookie de medición propia… Tu respuesta se guarda en otra cookie para no volver a preguntarte». Con `null` no se publica, y sigue siendo de una sola categoría, sin publicidad (§9.2). Las políticas (§9.5) siguen pendientes para el PR B, como debe ser |

## Criterios 2 a 8 del relevo tras las correcciones

| # | Criterio | Estado | Evidencia de esta verificación |
| --- | --- | --- | --- |
| 2 | Navegador, modo `'propio'` | **Cumple** | Chromium sin la marca de automatización, terceros bloqueados y `astro preview` de la copia `'propio'`. **Antes de responder:** aviso visible, `c = 'n'` y sin cookies `ctpv_*`. **Aceptar:** `ctpv_consent = v1.m1.p0` sin `HttpOnly` y `document.cookie === 'ctpv_consent=v1.m1.p0'`; `ctpv_vid` de 22 caracteres, `HttpOnly` y `Lax`; el siguiente beacon es `{"v":1,"r":"/herramientas/calculadora-edad-perro","ref":"","c":"a"}` y el aviso no vuelve. **Retirada desde el pie:** desaparece `ctpv_vid`, queda `v1.m0.p0` y `c = 'r'`. **Rechazar:** solo `ctpv_consent = v1.m0.p0` y el siguiente beacon lleva `c = 'r'`. **Versión:** con `v0.m1.p0`, `basura` y `v1.m1.p0.1700000000` sale el aviso y `c = 'n'`; con `v2.m0.p0`, `c = 'r'` sin aviso; con `v2.m1.p0`, `c = 'a'`. **GPC:** sin aviso y `c = 'g'`; tras aceptar desde el pie, `c = 'a'`. **Endpoint con 500:** el aviso sigue visible con el error y no hay cookies |
| 3 | Endpoint (pruebas reales) | **Cumple** | `npm test`, 309 de 309, incluidas las 11 de `visitas-consentimiento.test.ts` sobre SQLite con `0001_esquema.sql`. Las pruebas que ya existían usan la URL de producción por defecto, así que el filtro de C1 no cambia lo que cubren |
| 4 | Worker de punta a punta | **Cumple** | Con `AVISO_COOKIES_DESDE = '2026-12-01'`, `verificar-worker-fase2.mjs` da 5 de 5: aceptar sin escribir en D1, dos vistas con `vid` y `vistas_dia = 2`, retirada que anonimiza y respeta al otro lector y el resumen cerrado, y la vista siguiente con `c = 'r'` sin `vid`. Además, el arnés propio de C1 da 6 de 6. No se repitió la variante con `'2026-12-10'`: el diff no toca `visita.ts` salvo un comentario, y la prueba de `visitas-endpoint.test.ts` sigue en verde |
| 5 | Panel | **Cumple** | En `panel.ts` solo cambia un comentario; `visitas-panel.test.ts`, en verde |
| 6 | Aviso: accesibilidad y 390 px | **Cumple** | En `/`, en `/herramientas/calculadora-calidad-vida-perros` y en un artículo, a 390 px y a 1280 px, en claro y en oscuro: dentro de la ventana, sin desbordamiento horizontal y sin solaparse con `.ac-toggle`, cuyo centro sigue siendo el botón. Aceptar y Rechazar tienen el mismo tamaño, peso, color, fondo y borde. La región tiene nombre (`aria-labelledby`). Al aparecer, el foco no se mueve (sigue en `BODY`); al responder con Enter, vuelve al elemento anterior. Las capturas nuevas muestran el texto nuevo y ningún dato de audiencia; revisé la de 390 px en oscuro |
| 7 | Tamaños | **Cumple** | `visitas.ts`: **999 B**, sin `import` (límite 2048). `aviso-cookies.ts`: **1543 B**, sin `import` (límite 3072). Los dos, minificados y sin comprimir |
| 8 | Ningún script en línea nuevo y §14 | **Cumple** | 21 hashes en la Report-Only con `null` y con `'propio'`, igual que en `main`. Los scripts en línea son idénticos en las 49 páginas en los dos modos, y el aviso sale como archivo `/_astro/` en `'propio'`. `build`, `check`, `test` y `types:worker` están en verde. `docs/seguridad-aplicada.md` está actualizado (fila del endpoint con C1). Falta la frase de V-I3 |

**La lista «No toca» se sigue cumpliendo.** El diff no incluye `package*.json`, `wrangler.jsonc`, `migrations-visitas/`, las políticas, `<head>` ni `BaseLayout.astro`. `AVISO_COOKIES_DESDE` sigue en `null` y `AVISO_MODO` en `null`. El tipo sigue siendo `null | 'propio'`. No hay bindings, secretos ni migraciones nuevos. La SDD no se modifica en el PR.

## Estado de las observaciones de la auditoría

| Obs. | Qué era | Estado | Comentario |
| --- | --- | --- | --- |
| I1 | *Chunk* compartido cargado en todas las páginas con `null` | **Resuelta** | Lo corrigió quien implementa y la SDD 1.1.4 (§9.2) lo exige ahora. Queda V-I1 (aserción en `npm test`) |
| I2 | `config.ts` en el código del navegador | **Resuelta** | `version-consentimiento.ts` |
| I3 | El texto del aviso puede leerse como «sin permiso, sin cookies» | **Adelantada; pendiente en el PR B** | El texto ya nombra las dos cookies. El PR B tiene que llevarlo a las políticas (§9.5) |
| I4 | «Botón flotante de opiniones» inexistente | **Resuelta en la SDD 1.1.4 y en el relevo** | No dependía del PR. La rama de la auditoría ya tiene §9.2 y el criterio 6 corregidos |
| I5 | Citas a la SDD 1.1.2 | **Resuelta** | Citas a la 1.1.3; no queda ninguna a la 1.1.2 |
| C1 | El endpoint no filtra el host y no se declaraba | **Resuelta (filtro y declaración)** | Abre V-C1: el texto de la SDD 1.1.4 dice lo contrario |
| C2 | 400 con claves de más | **Ratificada** | En la SDD 1.1.4, §9.3. Sin cambios en el código |
| C3 | El limitador deja pasar si falla | **Ratificada** | En la SDD 1.1.4, §9.3. Sin cambios en el código |

## Veredicto

**APTO con observaciones.** Se puede fusionar con `AVISO_MODO = null` cuando el propietario lo autorice. Ninguna observación bloquea.

Para quien implementa (en este PR si se puede; si no, en el B):

1. **V-I1:** añadir a `tests/visitas-script.test.ts` la aserción de que el *chunk* de `visitas.ts` no tiene `from"` ni `import(`.
2. **V-I2:** corregir el comentario de `src/lib/visitas/consentimiento-cookie.ts:5` y la fila «Lectura y formato de `ctpv_consent`» del cuerpo del PR.
3. **V-I3:** en `docs/seguridad-aplicada.md:86`, mencionar las excepciones de `assetsInlineLimit` para los JS que contienen `/api/visita` o `/api/consentimiento`, que siempre salen como archivo.

Para el dueño de la SDD:

- **V-C1:** en la 1.1.5, ajustar la última frase de «Ráfagas» en §9.3 y la fila 1.1.4 del historial al filtro de host de la retirada, o pedir que se quite.

## No verificado

- Nada en Cloudflare ni en producción: no se enviaron beacons ni consentimientos a `cuidatuperroviejo.com`. Que el alias `workers.dev` ya no responda sigue sin verificar, como declara el registro de seguridad.
- En el navegador no se repitieron dos casos de la auditoría: la retirada desde el pie con el endpoint caído y su reintento, y el endpoint colgado hasta los 10 s. `aviso-cookies.ts` solo cambia un comentario en el diff y el *chunk* compilado conserva el `AbortController` de 10 s y el error sin ocultar el aviso, pero el comportamiento no se midió de nuevo.
- La variante del Worker con `AVISO_COOKIES_DESDE` posterior a hoy (se fía de la prueba de unidad, sin cambios).
- Otros navegadores además de Chromium, GPC real (se simuló) y lectores de pantalla reales.
- Chromium guarda las cookies `Secure` en `http://localhost`. Los atributos se comprobaron sobre las cookies guardadas y sobre las cabeceras de workerd, no sobre HTTPS real.
- No se ejecutó `scripts/visitas/verificar-aviso.mjs` del PR; lo sustituyen los arneses propios. Sí se ejecutaron `comparar-dist.mjs` y `verificar-worker-fase2.mjs`.
- Las cuatro capturas se regeneraron. Solo revisé a ojo la de 390 px en oscuro.
