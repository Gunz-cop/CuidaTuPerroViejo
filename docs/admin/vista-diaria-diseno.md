# Vista diaria y gráfico mensual de audiencia · Diseño

**Estado:** propuesta, sin implementar. Fecha: 2026-12-02. Maqueta: [`maquetas/vista-diaria.html`](maquetas/vista-diaria.html).

## Problema

Desde el 12-nov el cron guarda un día por fila en `audience_days` ([archivo-diario.md](archivo-diario.md)), y desde el PR #193 debería guardar todos los días elegibles. El panel no los muestra: la Entrega 1 dejó la interfaz igual a propósito. Además, la «Evolución mensual» es una lista de barras horizontales que crece un bloque por mes; el propietario pidió ver uno a tres años sin una tarjeta enorme (TODO, 2026-11-12).

Este diseño resuelve las dos cosas con una sola tarjeta.

## Decisiones

1. **Una tarjeta «Evolución» reemplaza a «Evolución mensual».** Tiene dos vistas: **Días** (por defecto) y **Meses**. No se agrega JavaScript de interfaz ([escritorio.md](escritorio.md)); todo va en parámetros de la URL.
   - **Rango de fechas en la vista Días.** Un formulario `GET` con dos campos de fecha nativos, **Desde** y **Hasta** (`<input type="date">`, que en el móvil abre el calendario del sistema), y un botón «Ver». URL: `?desde=2026-11-12&hasta=2026-12-01`.
   - **Atajos** debajo del formulario: «Últimos 7 días», «Últimos 30 días» y «Todo». Son enlaces que llenan el rango. «Todo» va desde el primer día guardado. Sin parámetros, se muestran los últimos 30 días.
   - **Límites del rango.** `min` es el primer día guardado en `audience_days` (hoy, el 17-nov). `max` es el último día cerrado, porque hoy y ayer siguen en cierre. Si llegan fechas fuera de los límites, invertidas o inválidas, se corrigen al rango válido más cercano y se avisa en una línea («Se ajustó el rango a los días disponibles»).
   - **Largo máximo: 92 días.** Más que eso deja columnas de menos de 4 px en el móvil. Para periodos más largos está la vista **Meses**, y el aviso lo dice.
   - `?vista=meses` muestra todos los meses guardados más el provisional.
   - `?serie=visitas|paginas` (visitas por defecto). Se conserva al cambiar de vista o de rango.
2. **Una serie por gráfico.** Visitas y páginas vistas se mueven casi juntas en este sitio. Dibujarlas a la vez obliga a dos colores, y los actuales no se distinguen bien (ver *Colores*). Con una sola serie y un enlace para cambiarla, cada gráfico tiene un solo eje y un solo color.
3. **Columnas en SVG, generadas en el servidor.** Una columna por día de Costa Rica, o por mes en la vista mensual. El eje Y empieza en 0, con tres líneas guía tenues. Solo se rotulan el máximo y el último día guardado; nunca todas las columnas. En la vista diaria, el eje X marca los lunes.
4. **Dos tamaños de SVG.** El servidor genera una versión ancha (800 px de `viewBox`) y otra angosta (340 px). Una media query de CSS muestra la ancha en escritorio y la angosta por debajo de 600 px. Si se escalara un solo SVG, el texto de los ejes quedaría ilegible en el móvil, como se vio en la maqueta.
5. **Altura fija.** El gráfico mide unos 220 px en cualquier rango. 92 días o 36 meses caben en el mismo espacio. Con esto se cierra el pendiente del scroll mensual.
6. **Nunca se inventa un dato.** Un día sin fila no se dibuja como cero ni se interpola entre vecinos.

## Estados de un día

La clasificación usa solo funciones que ya existen: `recentDays(now)`, `archiveEligible()` y `localDay()`. No hace falta migración ni ninguna consulta nueva a Cloudflare.

| Estado | Cuándo | Cómo se ve |
|---|---|---|
| Guardado | Hay fila y `sample_interval = 1` | Columna llena |
| Guardado, estimado | Hay fila y `sample_interval > 1` | Columna con rayado a 45° y «≈» en la tabla y el tooltip. El rayado no depende del color. |
| Pendiente | Sin fila, pero el día está dentro de `recentDays(now)` | Sin columna. Marca punteada corta en la base. Tooltip: «Pendiente: el cron lo reintenta». |
| Sin dato | Sin fila y anterior a la ventana del cron | Sin columna. Marca punteada en la base. Tooltip: «Sin dato». |
| En cierre | Hoy y los días que todavía no cumplen el margen de 48 h | No entran en el rango, porque `max` es el último día cerrado. Una nota bajo el gráfico dice: «Hoy y ayer se cierran a las 02:00 de pasado mañana». |

Un tramo de varios días seguidos sin dato se muestra como una sola marca punteada, no como una por día.

**La serie diaria empieza en noviembre de 2026.** Decisión del propietario del 2026-12-02: el histórico anterior no se recupera por días; esos meses se consultan en la vista **Meses**. Por eso el calendario de la vista Días arranca en el primer día guardado y no muestra meses vacíos antes. Los huecos de noviembre (20, 21 y del 23 al 25) quedan como «Sin dato».

## Contenido de la tarjeta

- **Resumen del rango, encima del gráfico:** «17 nov – 30 nov · 9 de 14 días guardados · 5 sin dato».
- **Suma del rango.** Con un rango elegido, lo natural es querer el total, así que se muestra: «≈ 1.240 visitas en los 9 días guardados». Siempre dice cuántos días suma. Lleva «≈» si algún día es estimado y no se presenta como total del periodo si faltan días. No reemplaza a las tarjetas de 7 y 30 días, que consultan en vivo con otro muestreo; por eso la etiqueta es «suma de días guardados» y no «total».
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

- `dayHistory(env, from, to)` en `src/lib/admin/audience-archive.ts`: un `SELECT` de `audience_days` filtrado por `query_version = DAY_QUERY_VERSION` y el rango, de 92 filas como máximo, más un `SELECT MIN(day)` para el límite `min` del formulario. El código valida el rango con `dayRange()`, completa el calendario y clasifica cada día.
- La vista mensual reutiliza `history()` y el provisional de `loadAudience()`, sin cambios.
- Si D1 falla, se muestra el mismo tipo de mensaje que `historyError`, y el resto del panel sigue funcionando.

## Fuera de alcance

Recuperar días, cambiar las consultas o la igualdad estricta, comparar días con meses, agregar JavaScript, y medir visitantes únicos (no existe ese dato; ver [web-analytics-propuesta.md](web-analytics-propuesta.md)).

## Criterios de aceptación

1. Tests unitarios de la clasificación, con un caso por cada estado de la tabla y los bordes: el primer día de la ventana del cron, el último día en cierre y un tramo largo sin dato.
2. El render funciona sin filas, con 1 día, con 30 días, con 92 días y con un 100 % de días estimados.
3. `/admin`, `/admin?vista=meses` y `/admin?desde=2026-11-17&hasta=2026-11-30&serie=paginas` responden y conservan los parámetros entre enlaces. Las fechas invertidas, fuera de límites, inválidas o de más de 92 días se ajustan con aviso, sin error 500.
4. Capturas en móvil (375 px) y escritorio, en modo claro y oscuro, sin desbordes horizontales.
5. `npx astro build`, `tests/admin-*.test.ts` y `scripts/admin/verify-preview.py` pasan.
6. Auditoría independiente antes del merge.
