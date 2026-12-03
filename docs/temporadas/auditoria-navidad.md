# Auditoría — Skin navideña por fecha (PR #198)

- **Fecha:** 2026-12-03 · **Rama:** `claude/dazzling-noether-wztnw5` · **Base:** `origin/main`
- **Rol:** auditor independiente (no corrige; ver `docs/metodologia-agentes.md`).
- **Método:** `npm ci` + `npx astro build`; `dist/client` servido con `python3 -m http.server`; Playwright/Chromium a 1366 px e iPhone 13, claro y oscuro, `?temporada=navidad|off`; prueba unitaria de `activeSeason()`.

## Veredicto: **NO APTO** (pasa a APTO con observaciones al corregir H1)

Un único bloqueante de accesibilidad (H1), corregible con una línea de CSS. Lo demás cumple.

## Comprobaciones

| # | Punto | Resultado |
|---|---|---|
| 1 | Activación por fecha | OK. `activeSeason`: 30-nov → null; 1-dic, 31-dic, 1-ene, 6-ene → `navidad`; 7-ene → null (cruce de año correcto). `?temporada=off` persiste en sessionStorage (recarga sin parámetro → sin `data-season`). Todo el script dentro de `try/catch`. |
| 2 | Inocuidad fuera de temporada | OK. Con `?temporada=off` los 4 `[data-season-only]` dan `display:none`; los cambios en `BaseLayout`/`HomeHero` solo añaden clases (`brand-mark`, `site-glow-a/b`, `hero-badge-dot`) sin estilos fuera de `html[data-season]`. |
| 3 | Build y CSP | OK. Build completo; `csp-report-only`: 21 hashes, el script en línea queda hasheado. El único WARN (`strict-dynamic` con `<script src>`) lista scripts preexistentes, ninguno del PR. Atributo puesto en `<head>` antes del body: sin CLS. |
| 4 | Accesibilidad | Adornos `aria-hidden`/`alt=""` OK. Contraste: rojo `#a8323a` sobre marfil 5.99–6.26:1; rojo oscuro `#f08f8f` sobre fondo oscuro ≥7.2:1. **Reduced motion: falla (H1).** |
| 5 | Responsive / oscuro | OK. Sin scroll horizontal en los 4 casos; nieve y guirnalda con `pointer-events:none`; menú móvil abierto se ve completo y usable (`auditoria/iphone-menu.png`). Errores de consola: solo 2×404 de `/api/geo`, endpoint del Worker que el servidor estático no tiene (igual con `off`, ajeno al PR). Los 3 accesos del nav que `elementFromPoint` no alcanza son ítems de desplegable ocultos, también en `off`. |
| 6 | Enlaces de la franja | OK. Los 4 se resuelven con `getEntry` y exigen `status: 'Publicado'` (el build falla si no). Los 4 HTML existen con su título correcto. |
| 7 | Peso | WebP: rama 144 KB, luces 43 KB, esferas 37 KB, gorro 6 KB (≈230 KB). Rama y esferas llevan `loading="lazy"` (ver O1). |
| 8 | Reglas del repo | OK. Ilustraciones generadas (fal.ai, documentado), nada dibujado a mano salvo iconos geométricos. Textos de la franja sin afirmaciones veterinarias; remiten al veterinario. |

## Hallazgos

### H1 — Bloqueante: la nieve sigue cayendo con `prefers-reduced-motion: reduce`
- **Evidencia:** con `reducedMotion:'reduce'` y `?temporada=navidad`, `.xmas-snow` computa `display:block` y sus copos `animation-name: xmas-fall`. Causa: en `src/styles/seasonal/navidad.css` la regla `html[data-season="navidad"] [data-season-only="navidad"][data-display="block"] { display:block !important }` (l. 25) tiene más especificidad que `.xmas-snow { display:none !important }` (l. 140). El balanceo de las esferas sí se anula (`animation: none`).
- **Corrección (otra sesión):** dentro del `@media (prefers-reduced-motion: reduce)` usar un selector de igual o mayor especificidad, p. ej. `html[data-season] .xmas-snow[data-season-only] { display:none !important; }`, o `animation:none` en `.xmas-snow i`. Verificar con Playwright `reducedMotion:'reduce'` que `display` sea `none`.

### O1 — Observación: rama y esferas cargan en el primer pintado de escritorio
- **Evidencia:** la franja está justo bajo el hero; a 1280×720 Chromium descarga las 4 WebP en `load` porque el umbral de lazy-load las alcanza. No es un error (el atributo está), pero `rama-acebo.webp` (144 KB) entra en la carga inicial durante la temporada.
- **Corrección opcional:** recomprimir la rama (objetivo < 70 KB, p. ej. `cwebp -q 70` o ancho 560 px) o servir `srcset` reducido en móvil.

### O2 — Observación: la guirnalda sobresale ~20 px bajo la barra de navegación
- **Evidencia:** `.xmas-garland` va de y=62 a y=93 (escritorio) con el `nav` acabando en y=73; se superpone a la parte alta del contenido y al desplegable de «Guías» (`auditoria/desk-dark-franja.png`). Es decorativa y no bloquea clics; solo estética.
- **Corrección opcional:** ninguna obligatoria; si molesta, reducir altura o subir `z-index` de los desplegables por encima de la guirnalda.

## Capturas
- `docs/temporadas/auditoria/desk-dark-franja.png` — 1366 px, oscuro, franja y guirnalda.
- `docs/temporadas/auditoria/iphone-menu.png` — iPhone, claro, menú móvil abierto.
