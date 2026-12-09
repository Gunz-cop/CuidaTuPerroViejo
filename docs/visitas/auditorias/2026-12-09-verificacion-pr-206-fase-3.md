# Verificación de correcciones: PR #206, fase 3 (panel `/admin/visitas`)

| Campo | Valor |
|---|---|
| Fecha | 2026-12-09 |
| Tipo | Verificación limitada de las correcciones pedidas en [`2026-12-09-auditoria-pr-206-fase-3.md`](2026-12-09-auditoria-pr-206-fase-3.md) |
| Rol | Sesión auditora independiente: no implementó ni corrige |
| Commits | Base `d516ce7` → corrección `73a45b1` (`feature/visitas-fase-3`) |
| Alcance | F1, F2, I1, I2 e I3; archivos vetados; constantes de `config.ts`; capturas (I-7); regresiones |
| Veredicto | **APTO.** Las cinco correcciones están hechas y verificadas. No hay nada que corregir |

## Ejecuciones propias sobre `73a45b1`

Hechas en un *worktree* aparte, sin tocar la rama de la implementación.

| Orden | Resultado |
|---|---|
| `npm ci` | Correcto |
| `npx astro build` | `Complete!` |
| `npx astro check` | 0 errores, 0 avisos, 77 *hints* |
| `npm test` | 296 pruebas, 296 superadas, 0 fallidas |
| `npx tsx scripts/visitas/verificar-panel.ts` (config real, sin variable) | 5 comprobaciones superadas. **58 070 eventos ficticios**, mediana de 34 ms y máximo de 41 ms |
| `VISITAS_DATOS_DESDE=2025-11-01 npx tsx scripts/visitas/verificar-panel.ts` (fecha antigua) | 5 comprobaciones superadas. 59 105 eventos, mediana de 40 ms y máximo de 44 ms |
| `VISITAS_DATOS_DESDE=2027-06-01 npx tsx scripts/visitas/verificar-panel.ts` (fecha futura) | Falla con código 1: «0 eventos ficticios desde 2027-06-01: el criterio 7 no se mediría» |

## 1. Problemas de fondo

Ninguno encontrado.

Revisado:
- el diff completo `d516ce7..73a45b1`, sin las PNG: 6 archivos de código y documentación;
- que el commit no toca `config.ts`, `visita.ts`, `cron.ts`, `src/pages/api/`, `migrations-visitas/`, `wrangler.jsonc` ni `package*.json`: `git diff --stat` sobre esas rutas sale vacío;
- que la nueva función `ultimos7Completos` (`src/lib/visitas/panel.ts:377-381`) es pura, solo lee `PuntoDia[]` y no añade consultas a D1;
- que el cambio de `index.astro` es solo de presentación: CSS a ≤ 650 px, `colspan` cuando las cuatro cifras llevan el mismo rótulo y las notas por fila.

## 2. Contradicciones

Ninguno encontrado.

Revisado:
- **SDD §11** («Un periodo que lo cruza se rotula "parcial: aviso activo desde …"») frente a la tabla de personas: ahora pinta `m.notas` (`index.astro:179`), y las capturas lo muestran;
- **el comentario de F2** (`panel.ts:468-470`) frente a `visita.ts:189-205` en `73a45b1`: `upsertPersona` y `INSERTAR_EVENTO` son, en efecto, dos sentencias separadas, así que el comentario describe el caso real;
- **el README de las capturas** frente al script: hoy − 394 días por defecto (`verificar-panel.ts:85-86`), formato `YYYY-MM-DD` validado (`:87`) y fallo con 0 eventos (`:167-170`). Coinciden.

## 3. Incoherencias

Ninguno encontrado que pida corrección.

Revisado:
- que `CONTADOR_DESDE` sigue en `'2026-12-10'` (`config.ts:18`) y `AVISO_COOKIES_DESDE` en `null` (`config.ts:10`) en `73a45b1`;
- las 16 capturas regeneradas: todas llevan arriba la franja roja `#7a1f14` «DATOS FICTICIOS · captura de prueba en local, no son cifras reales» (píxel (5,5) = `(122, 31, 20)` en las 16), así que se cumple I-7;
- las cifras de las capturas: son las de la semilla fija del verificador (`foro-ficticio.example`, aviso ficticio del 15 jun 2026 y contador ficticio del 10 nov 2025), no datos de producción;
- los textos de las notas, que coinciden con `parcialContador` y `parcialAviso` (`panel.ts:85-86`).

Dos notas menores. Son informativas y no piden cambios:
- **La prueba de F1 tiene una parte textual.** La mitad de render (`tests/visitas-panel.test.ts:327-331`) busca con una expresión regular el fragmento `m.notas.map(...)` en el fuente de `index.astro`, no en HTML renderizado. Si alguien reescribe esa línea, la prueba falla aunque el render siga bien. Es frágil, pero cumple lo pedido: «una prueba de render **o de datos**». La parte de datos (`:320-325`) es sólida.
- **El `title` de `ListaBarras` no ayuda en táctil.** Funciona con ratón y con lectores de pantalla. En móvil, la ruta recortada sigue sin poder leerse entera. Es lo que pedía la corrección; si se quiere más, es una mejora futura.

## 4. Bloqueantes

Ninguno encontrado.

Revisado: build, check, pruebas y verificador en verde (tabla de arriba); ningún archivo vetado tocado; constantes de producción intactas. Nada impide fusionar la fase 3 detrás del #204. F1, la condición previa a la fase 2 según la auditoría anterior, queda resuelto.

## Estado de las observaciones de la auditoría anterior

| ID | Pedido | Estado | Evidencia |
|---|---|---|---|
| **F1** | La tabla de personas muestra `m.notas`, con prueba | **Resuelto** | `index.astro:179` pinta `<small class="nota-fila">` por cada nota. Prueba `tests/visitas-panel.test.ts:316-332`: el mes del aviso lleva «parcial: aviso activo desde 15 feb 2027», el del contador «parcial: contador activo desde 20 dic 2026», y el mes sin cruce, ninguna nota. Capturas `panel-con-aviso-movil-390-{claro,oscuro}.png`: «jun 2026 · parcial: aviso activo desde 15 jun 2026» y «nov 2025 · parcial: contador activo desde 10 nov 2025» |
| **F2** | El comentario cita el *upsert* aplicado sin evento guardado; `visita.ts` sin tocar | **Resuelto** | `panel.ts:468-470`. `visita.ts` no aparece en el diff |
| **I1** | Fecha de datos ficticios aparte de `CONTADOR_DESDE`, fallo con 0 eventos y README | **Resuelto** | `VISITAS_DATOS_DESDE` (`verificar-panel.ts:86-87`), `throw` con 0 eventos (`:167-170`) y README de capturas, líneas 24-26. Probado con la config real (58 070 eventos), con fecha antigua (59 105) y con fecha futura (falla, código 1) |
| **I2** | «Últimos 7 días completos» lleva la nota de parcial si incluye `CONTADOR_DESDE` | **Resuelto** | `ultimos7Completos` (`panel.ts:377-381`) y render en `index.astro:131`. Prueba `tests/visitas-panel.test.ts:334-345`, con tres casos: sin el día de inicio, sin nota; con él, con nota; con menos de 7 días, sin suma ni nota. Las capturas no muestran este caso, porque el contador ficticio es de nov 2025 |
| **I3** | A ≤ 650 px no se cortan cifras sin aviso; `title` en las rutas recortadas | **Resuelto** | Tabla `.apilable` en tarjetas de dos columnas con rótulo `data-rotulo` (`index.astro:284-294`), incluido el modo oscuro (`:306`). `title` en `ListaBarras.astro:20`. En las capturas a 390 px, claro y oscuro, cada mes muestra Personas, Nuevas, Recurrentes y Aceptación sin cortes, y los meses «Antes del aviso de cookies» ocupan una sola celda |

## No verificado

- **El render del `title` en un navegador real** (tooltip al pasar el ratón). Solo se comprobó el atributo en el código.
- **La nota de I2 en una página renderizada.** Está cubierta por la prueba de la función y por la línea de render, pero ninguna captura la muestra.
- **Anchos entre 391 y 650 px y entre 651 y 900 px.** Solo se revisaron las capturas de 390 y 1280 px.
- **Producción y D1 remota.** Fuera de alcance: no se tocaron.
- El resto del PR #206 fuera de las cinco correcciones, ya auditado en el informe anterior.
