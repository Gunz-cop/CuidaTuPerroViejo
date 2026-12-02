# Vista diaria y gráfico mensual de audiencia · Diseño

**Estado:** propuesta, sin implementar. Fecha: 2026-12-02. Maqueta: [`maquetas/vista-diaria.html`](maquetas/vista-diaria.html).

## Problema

Desde el 12-nov el cron guarda un día por fila en `audience_days` ([archivo-diario.md](archivo-diario.md)), y desde el PR #193 debería guardar todos los días elegibles. El panel no los muestra: la Entrega 1 dejó la interfaz igual a propósito. Además, la «Evolución mensual» es una lista de barras horizontales que crece un bloque por mes; el propietario pidió ver uno a tres años sin una tarjeta enorme (TODO, 2026-11-12).

Este diseño resuelve las dos cosas con una sola tarjeta.

## Decisiones

1. **Una tarjeta «Evolución» reemplaza a «Evolución mensual».** Tiene dos vistas, que se eligen con enlaces: **Días** (por defecto) y **Meses**. Sigue el patrón de `/admin/asistente?dias=`: parámetros en la URL y `aria-current` en el enlace activo. No se agrega JavaScript de interfaz ([escritorio.md](escritorio.md)).
   - `?vista=dias&rango=30|90` (30 por defecto).
   - `?vista=meses` muestra todos los meses guardados más el provisional.
   - `?serie=visitas|paginas` (visitas por defecto). Se conserva al cambiar de vista o de rango.
2. **Una serie por gráfico.** Visitas y páginas vistas se mueven casi juntas en este sitio. Dibujarlas a la vez obliga a dos colores, y los actuales no se distinguen bien (ver *Colores*). Con una sola serie y un enlace para cambiarla, cada gráfico tiene un solo eje y un solo color.
3. **Columnas en SVG, generadas en el servidor.** Una columna por día de Costa Rica, o por mes en la vista mensual. El eje Y empieza en 0, con tres líneas guía tenues. Solo se rotulan el máximo y el último día guardado; nunca todas las columnas. En la vista diaria, el eje X marca los lunes.
4. **Dos tamaños de SVG.** El servidor genera una versión ancha (800 px de `viewBox`) y otra angosta (340 px). Una media query de CSS muestra la ancha en escritorio y la angosta por debajo de 600 px. Si se escalara un solo SVG, el texto de los ejes quedaría ilegible en el móvil, como se vio en la maqueta.
5. **Altura fija.** El gráfico mide unos 220 px en cualquier rango. 90 días o 36 meses caben en el mismo espacio. Con esto se cierra el pendiente del scroll mensual.
6. **Nunca se inventa un dato.** Un día sin fila no se dibuja como cero ni se interpola entre vecinos.

## Estados de un día

La clasificación usa solo funciones que ya existen: `recentDays(now)`, `archiveEligible()` y `localDay()`. No hace falta migración ni ninguna consulta nueva a Cloudflare.

| Estado | Cuándo | Cómo se ve |
|---|---|---|
| Guardado | Hay fila y `sample_interval = 1` | Columna llena |
| Guardado, estimado | Hay fila y `sample_interval > 1` | Columna con rayado a 45° y «≈» en la tabla y el tooltip. El rayado no depende del color. |
| Pendiente | Sin fila, pero el día está dentro de `recentDays(now)` | Sin columna. Marca punteada corta en la base. Tooltip: «Pendiente: el cron lo reintenta». |
| Sin dato | Sin fila y anterior a la ventana del cron | Sin columna. Marca punteada en la base. Tooltip: «Sin dato: solo se recupera con el procedimiento manual». |
| En cierre | Hoy y los días que todavía no cumplen el margen de 48 h | Banda gris de fondo con el texto «en cierre». Sin columnas. |

Un tramo de varios días seguidos sin dato se muestra como una sola marca punteada, no como una por día. Esto incluye los días anteriores al 2026-11-12, fecha de la migración 0006, hasta que se recuperen. La recuperación manual puede llenarlos mientras sigan dentro de la retención de Cloudflare (184 días en la pasada B1), así que no reciben un estado aparte.

## Contenido de la tarjeta

- **Resumen en una línea, encima del gráfico:** «26 de 30 días guardados · 4 estimados · 2 sin dato · 2 en cierre». Es texto, no un total sumado.
- **No se suman los días** para mostrar un total del periodo. Las tarjetas de 7 y 30 días consultan en vivo con otro muestreo, y dos totales distintos para la misma semana confundirían. Esto sigue la regla de [archivo-diario.md](archivo-diario.md): los días no sustituyen a otros totales.
- **Tooltip nativo** (`<title>` en SVG) en cada columna, con fecha, valor y estado. El área de impacto es toda la franja del día, no solo la columna, para que funcione también en días bajos o sin dato.
- **Tabla completa** dentro de `<details>` («Ver tabla»), con día, visitas, páginas vistas, muestreo y estado. Es la lectura accesible y la de un día puntual.
- **Vista mensual:** columnas por mes. Los meses parciales y el provisional llevan rayado y la etiqueta «parcial» o «provisional» en el tooltip y en la tabla. Se conservan la leyenda de meses pendientes y los mensajes de error actuales.

## Colores

Los colores actuales del panel no pasan `validate_palette.js` (skill `dataviz`):
- Verde claro `#45634f`: croma 0,048, se lee como gris.
- Par oscuro `#a2c69e` / `#edc380`: fuera de la banda de luminosidad y con una diferencia de 4,8 en protanopia. Hasta una persona sin daltonismo los distingue con dificultad.

Para la serie única:

| Modo | Superficie | Serie | Resultado |
|---|---|---|---|
| Claro | `#ffffff` | `#2f7a45` | Pasa banda, croma y contraste ≥ 3:1 |
| Oscuro | `#222d26` | `#45a060` | Pasa banda, croma y contraste ≥ 3:1 |

El texto conserva los colores de texto del panel; el verde de la serie es solo para las columnas. Rayado: líneas de 1,5 px del color de la serie sobre la superficie, a 45°. La banda «en cierre» usa el gris de las líneas guía.

## Datos

- `dayHistory(env, from, to)` en `src/lib/admin/audience-archive.ts`: un `SELECT` de `audience_days` filtrado por `query_version = DAY_QUERY_VERSION` y el rango, de 90 filas como máximo. El código completa el calendario y clasifica cada día.
- La vista mensual reutiliza `history()` y el provisional de `loadAudience()`, sin cambios.
- Si D1 falla, se muestra el mismo tipo de mensaje que `historyError`, y el resto del panel sigue funcionando.

## Fuera de alcance

Recuperar días, cambiar las consultas o la igualdad estricta, comparar días con meses, agregar JavaScript, y medir visitantes únicos (no existe ese dato; ver [web-analytics-propuesta.md](web-analytics-propuesta.md)).

## Criterios de aceptación

1. Tests unitarios de la clasificación, con un caso por cada estado de la tabla y los bordes: el primer día de la ventana del cron, el último día en cierre y un tramo largo sin dato.
2. El render funciona sin filas, con 30 días, con 90 días y con un 100 % de días estimados.
3. `/admin`, `/admin?vista=meses` y `/admin?vista=dias&rango=90&serie=paginas` responden y conservan los parámetros entre enlaces.
4. Capturas en móvil (375 px) y escritorio, en modo claro y oscuro, sin desbordes horizontales.
5. `npx astro build`, `tests/admin-*.test.ts` y `scripts/admin/verify-preview.py` pasan.
6. Auditoría independiente antes del merge.
