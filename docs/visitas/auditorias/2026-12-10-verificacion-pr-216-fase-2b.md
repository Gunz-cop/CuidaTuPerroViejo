# Verificación del PR #216 · fase 2b del contador de visitas, modo `'tcf'` (correcciones)

| | |
| --- | --- |
| Fecha | 2026-12-10 |
| PR | [#216](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/216), rama `feature/visitas-fase-2b`, **borrador**, commit `ad36bdd` (correcciones sobre `80f7fe9`) |
| Marco | Auditoría previa `auditorias/2026-12-10-auditoria-pr-216-fase-2b.md` (APTO con observaciones). SDD **1.2.4** (rama `claude/jolly-davinci-rfb2fi`): acepta I2 e I3 y fija N1 (plazo de 10 s del `POST` del puente). Cuerpo del PR y `docs/visitas/evidencias-fase-2b.md` |
| Rol | Verificador externo independiente. No implementó ni auditó antes. No corrige, no comentó en GitHub y no envió nada a `cuidatuperroviejo.com` |
| Veredicto | **APTO con observaciones** para dejar el PR listo en borrador a la espera de la aprobación de AdSense. Todos los hallazgos están resueltos; B1 y B2 siguen abiertos a propósito. Antes de que el propietario ejecute la vía A, conviene corregir **X-I1** (las navegaciones de documento a `/api/*` no se cortan) |

## Qué se ejecutó

*Worktree* propio en `origin/feature/visitas-fase-2b` (`ad36bdd`), borrado al terminar.

| Comando | Resultado |
| --- | --- |
| `npm ci` | Correcto |
| `npx astro build` | Correcto. 50 páginas; Report-Only con 23 hashes y 1399 caracteres |
| `npm run check` | 0 errores, 0 avisos, 81 *hints* (uno nuevo: `puente-tcf.ts:108`, «may be converted to an async function») |
| `npm test` | **367 de 367** |
| `CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts tests/visitas-script.test.ts` | 27 de 27 |
| `npm run types:worker` + `git status --porcelain` | Correcto, sin diferencias |
| CI de `ad36bdd` (`gh api …/commits/ad36bdd…/check-runs`) | «Criterios de aceptación» y «Workers Builds» en `success`; el paso «H9 y puente sobre dist/» pasa (`gh api …/actions/jobs/148866438915`) |

## 1. Estado de los hallazgos

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| **C1** (C2 y el error del aviso con el endpoint cortado) | **Resuelto** | `docs/visitas/entorno-prueba-2b.md:90` (aviso general) y `:136-137` (C2: error y ninguna `/pagead/ads` en esa página, cuerpo `{"v":1,"medicion":false,"publicidad":false}`, cookie `v2.m0.p0` y `npa=1` en la página siguiente). El cuerpo coincide con `src/scripts/aviso-cookies.ts:63` |
| **I1** (regla `vioMensaje` sin prueba) | **Resuelto** | Prueba nueva en `tests/visitas-puente-tcf.test.ts:575`. Mutación M19 (`if (revoco \|\| !eleccion())` en `puente-tcf.ts:129`): **1 fallo** («I1: EEE con cookie vigente…») |
| **I2** (ocultar `#aviso-cookies` directamente) | **Resuelto** por la SDD 1.2.4 | SDD 1.2.4 §9.6 (línea 461: «Puede hacerlo directamente sobre `#aviso-cookies` (atributo `hidden`)»); `puente-tcf.ts:93-94` lo hace así |
| **I3** (aviso y botón en `<body>` en el entorno) | **Resuelto** por la SDD 1.2.4 | SDD 1.2.4 §9.6 (línea 581); `scripts/visitas/entorno-2b-comun.mjs:43-46`: estilos y, con C1-B, la etiqueta delante; la pausa **justo antes** del cargador; botón tras el enlace «Cookies»; aviso y scripts antes de `</body>` |
| **N1** (plazo del `POST`) | **Resuelto** según la SDD 1.2.4 | `puente-tcf.ts:45` (`PLAZO_POST_MS = 10000`), `:108-117` (`AbortController`, `clearTimeout` en `finally`, el plazo agotado entra en el `catch` y reintenta una vez a los 3 s). Mutaciones: sin `signal` → 2 fallos; sin el `setTimeout` que aborta → 1; plazo de 20 s → 1; sin `clearTimeout` → 1 |
| **N2** (`ping` y `addEventListener` sin proteger) | **Resuelto** | `puente-tcf.ts:171-176`. Mutaciones: sin `try` en `ping` → 1 fallo; sin `try` en `escuchar` → 1; los dos en un solo `try` → 1; sin ninguno → 1 |
| **N3** (vía B con esbuild) | **Resuelto** | `entorno-prueba-2b.md:88` (preferir la vía A) y `:92` (anotar la vía usada) |
| **N4** (bash en Windows) | **Resuelto** | `entorno-prueba-2b.md:24-29`, `:43-56`: sin `&&`, un comando por línea, `$env:CHROME = "…"`, `Remove-Item Env:CHROME`. Sintaxis válida en PowerShell 5.1 y 7. Ver X-N2 |
| **N5** (marco contra el tráfico no válido) | **Resuelto** | `src/pages/politica-de-cookies.astro:39`, coherente con V-F1 (`investigacion-adsense-vf1.md:105`, `:127`, `:135-136`: Sodar y `rc::h` solo tras reanudar) |
| **N6** (política sin región) | **Resuelto** | `politica-de-cookies.astro:32` |
| **N7** (aviso `'tcf'` sin pruebas en el CI) | **Resuelto** | `tests/visitas-aviso-tcf.test.ts` (7 pruebas), incluidas en `npm test` (`package.json:15`, glob `tests/**/*.test.ts`) |
| **N8** (cookie de dominio en la vía A) | **Resuelto** | `entorno-prueba-2b.md:60` |
| **B1** (requisitos 1-4 y 7 de §9.6) | **Abierto a propósito** | Casillas sin marcar en el cuerpo del PR |
| **B2** (fechas previstas) | **Abierto a propósito** | `AVISO_COOKIES_DESDE = '2026-12-11'` sin cambios; el PR lo declara pendiente |

Todas las mutaciones se descartaron con `git checkout` y el *worktree* quedó limpio antes de borrarlo.

## 2. Diff de las correcciones (`git diff 80f7fe9 ad36bdd`)

7 archivos, +269 −17. No toca `BaseLayout.astro`, `astro.config.mjs`, `src/lib/`, migraciones ni `package*.json`.

- **H9:** en los 50 HTML de `dist/` hay exactamente una `adsbygoogle.js` y la cadena pausa+cargador aparece exactamente una vez (`ok=50 bad=0`). La línea del cargador en `BaseLayout.astro:435` es idéntica byte a byte a `origin/main:src/layouts/BaseLayout.astro:429` (`diff` vacío). La Report-Only de `dist/client/_headers` trae `sha256-zULcjoOBmPwwtHaAfF5QieqU+sapSW6WpWEOLhjoyf8=`, que es el `openssl dgst -sha256` de la línea de pausa. **Cumple.**
- **Tamaños** (minificados, sin comprimir): puente `PuenteTcf…965br3sF.js` 2117 B + `consentimiento-cookie…js` 345 B = **2462 B**; aviso 1560 + 345 = **1905 B**. Ambos ≤ 3 KB. **Cumple.**
- **Puente como archivo:** `<script type="module" src="/_astro/PuenteTcf…">` en los 50 HTML; ningún HTML contiene `__tcfapi` en línea. **Cumple.**
- **Sin cookies desde JS:** ningún JS de `/_astro/` contiene `.cookie=`; ni el puente, ni el aviso, ni el contador usan `localStorage` ni `sessionStorage`. **Cumple.**
- **Políticas (§9.5 y §9.6):** los dos párrafos nuevos de `politica-de-cookies.astro` son coherentes con §9.5, con la fila «sin región» de §9.6 y con V-F1. `politica-de-privacidad.astro` no cambia y sigue siendo coherente. **Cumple.**
- **Puente:** el plazo aborta y reintenta una sola vez; un 204 a tiempo cancela el temporizador. Si el plazo se agota después de que el servidor haya procesado el primer envío, puede repetirse el `POST`. No tiene efecto, porque el endpoint fija la misma cookie.

## 3. Problemas nuevos

**X-I1 · La vía A no corta las navegaciones de documento a `cuidatuperroviejo.com/api/*`.** (Ya estaba en `b85814f`; no es una regresión de `ad36bdd`, pero contradice la garantía de la guía.)
- **Dónde:** `scripts/visitas/entorno-prueba-2b.mjs:100-114` frente a `:118-129`. La guía (`entorno-prueba-2b.md:8`, `:39`) y la cabecera del script (`:9-10`) dicen que se corta «todo» `/api/*`.
- **Evidencia:** Playwright ejecuta las rutas **en orden inverso al de registro**. La ruta general del host, registrada después, atiende primero. Con `resourceType() === 'document'` hace `route.fetch()`, que va a la red sin pasar por la ruta que corta `/api/*`. Lo comprobé con un servidor local y las dos rutas copiadas tal cual: el servidor recibió `POST /api/contact` (envío del formulario) y `GET /api/visita` (navegación directa). En producción, `contacto.html` tiene `<form action="/api/contact">`. Si el propietario lo envía durante la prueba, el mensaje llega a producción. `DETENER` lo avisaría (`requestfinished`), pero después del envío. Los `fetch`, `sendBeacon` y los informes CSP sí se cortan, porque no son de tipo `document` y caen en `route.fallback()`.
- **Qué debe cambiar:** antes de que el propietario ejecute la vía A, la ruta del host debe cortar (o derivar con `fallback`) toda petición a `/api/` antes de comprobar si es un documento. Hace falta una prueba o un ensayo local que navegue a `/api/…` y envíe un formulario a `/api/…`. Mientras tanto, la guía puede avisar de que no se envíen formularios.

**X-N1 · La guía y el comentario del puente siguen citando la SDD 1.2.3.** `entorno-prueba-2b.md:5` y `puente-tcf.ts:4`. Las correcciones aplican la 1.2.4, que aún no está en `main` ni en la rama del PR. Basta con actualizarlo cuando la 1.2.4 se fusione.

**X-N2 · `npm` y `npx` en Windows PowerShell 5.1 pueden chocar con la directiva de ejecución.** Con `Restricted`, PowerShell resuelve `npm.ps1` y `npx.ps1` y los rechaza («running scripts is disabled on this system»). Los comandos de la guía son válidos. Una línea con la alternativa (`npm.cmd` y `npx.cmd`, o `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`) evitaría un tropiezo. No bloquea.

**X-N3 · *Hint* nuevo de `astro check`** en `puente-tcf.ts:108` (`ts(80006)`). Es inocuo.

## 4. Lo que no se pudo verificar

- C1, C2, C3, C6, C7, C8, C9 y C1-B: necesitan la aprobación de AdSense y conexiones reales. No se ejecutó el script del entorno contra producción.
- C4, C5 y los 10 recorridos de `verificar-aviso-tcf.mjs` tras las correcciones: no se repitieron. Se aceptan los resultados de las evidencias.
- Que los patrones de *Network request blocking* de DevTools de la vía B (`cuidatuperroviejo.com/api/*` y `*cloudflareinsights.com*`) cubran también las navegaciones y los envíos de formularios. No hay Chrome con DevTools interactivo en este entorno.
- Que los comandos de PowerShell funcionen en el equipo del propietario. Solo se revisó la sintaxis.
- La comparación del `<head>` compilado entero con un build de `main`. No se recompiló `main`: `BaseLayout.astro` no cambia entre `80f7fe9` y `ad36bdd`, y la auditoría previa ya la hizo sobre `80f7fe9`.
