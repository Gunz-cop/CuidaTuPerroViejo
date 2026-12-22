# Auditoría independiente del PR #239 · mejoras visuales del panel de visitas

Fecha: 2026-12-22. Base: `3fc73917` (`main`). Código auditado: `a94c497e`. Vía normal. El PR lo implementó otra sesión; esta no ha corregido código. Todas las cifras citadas son ficticias. Las rutas y líneas se refieren a `a94c497e`.

## Veredicto

**Apto para fusionar, sin bloqueantes.** Se recomienda corregir antes H-1 (CSV de países en Windows), que es una regresión pequeña. El merge despliega y necesita la autorización expresa del propietario.

| Comprobación pedida | Resultado |
| --- | --- |
| Cifras iguales a `main` | **Sí.** Solo cambia el formato de dos textos |
| Tarjetas de `/admin` iguales | **Sí a la vista.** Mismo texto, cajas y colores; no son idénticas píxel a píxel |
| Panel a 390 px, claro y oscuro | **Funciona**, con la observación H-2 |

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- **Alcance:** el diff no toca `src/lib/visitas/panel.ts`, `wrangler.jsonc`, `migrations-visitas/`, `package.json` ni el lockfile. No hay consultas nuevas.
- **I-4:** en las barras de las tarjetas, un día sin dato lleva una marca en la base, no una barra. La serie `recientes` cubre 31 días, así que alcanza para un mes completo.
- **Acceso:** `/admin` y `/admin/visitas` responden 403 sin JWT y `private, no-store` con y sin él.
- **Sin JavaScript:** se ven las seis listas y no hay desbordamiento a 390 px.

## 2. Contradicciones

**C-1 · Menor, anterior al PR. El primer día parcial sí sirve de base en una comparación.** El README del PR dice que el primer día del contador «es parcial y no sirve de base», y la SDD §11 pide «Sin base de comparación» cuando la base cruza el inicio del contador. La comparación semanal nueva lo cumple (`src/pages/admin/visitas/index.astro:80`), pero la diaria del mismo bucle no lo comprueba (`index.astro:78`). El detalle del 10 de diciembre muestra un porcentaje «frente al día anterior» calculado sobre el día 9. `main` hace lo mismo. Resolver: aplicar la misma condición a la comparación diaria.

## 3. Incoherencias

**H-1 · Media, regresión. El CSV de países sale pegado en Windows.** Con User-Agent de Windows, la fila exportada es `"MXMéxico"`; en `main` era `"🇲🇽 México (MX)"`. En pantalla se ve bien, porque la separación es un margen CSS. La causa es la etiqueta `.codigo` con `display:inline-block` (`src/components/visitas/ListaBarras.astro:40` y `:77`) leída con `innerText` (`src/scripts/panel-visitas.ts:186`). Además, el mismo CSV cambia según el sistema: `México MX` fuera de Windows. Las vistas y los porcentajes exportados son correctos. Resolver: exportar un texto único, por ejemplo `México (MX)`.

**H-2 · Menor. La línea de la media aún tacha algunas cifras.** El README dice que la cifra sube «cuando se cruzarían». El servidor lo calcula para cifras horizontales (`src/lib/visitas/graficos.ts:129`), pero el navegador las gira cuando no caben (`panel-visitas.ts:109`) y entonces ocupan más alto. Cifras tachadas de 90, con 13 meses de datos:

| Ancho | Escala | `main` | PR |
| --- | --- | --- | --- |
| 390 px | 7 días (la inicial) | 11 | 0 |
| 390 px | 14, 30 y 90 días | 13 | 4 |
| 1280 px | 7, 14 y 30 días | 11 | 0 |
| 1280 px | 90 días | 9 | 3 |

Mejora a `main` en todos los casos. Resolver: ajustar la posición también tras el giro, o matizar el README.

## 4. Bloqueantes

Ninguno encontrado para el merge. Se revisaron cifras, acceso, compilación, tests, CI, errores de consola y uso a 390 px. Falta la autorización del propietario, que es un requisito del proceso.

## Evidencia

**Cifras.** Se compilaron `main` y el PR y se sirvieron a la vez, cada uno con su D1 local y los mismos eventos ficticios: 2735 desde el 9 de diciembre y 58 830 en 13 meses. Se compararon tarjetas, tablas, métricas, gráficos, 28 días y transparencia: seis variantes de URL del panel con el histórico corto, ocho con el largo, y `/admin` en ambos.

- Con la configuración real y datos desde el 9 de diciembre: ninguna diferencia.
- Con 13 meses: solo cambian el signo de la diferencia (`(-6)` → `(−6)`) y el separador de miles en nuevas y recurrentes (`1260` → `1 260`). Normalizados ambos, ninguna diferencia.
- El detalle de cada día añade el día de la semana y la comparación semanal. Es información nueva, declarada en el PR.

**`/admin`.** A 390 y 1280 px, en claro y oscuro, coinciden el texto y la posición, el tamaño y los colores de los elementos (sin contar los `span`, porque el PR añade uno). Difieren entre 96 y 172 píxeles por captura, todos en la línea de la variación: es el suavizado de la letra, por el `span` nuevo que envuelve el porcentaje (`TarjetasVisitas.astro:43`). No se aprecia ni ampliado.

**390 px, claro y oscuro.**

- Sin desbordamiento, también a 320, 360 y 844 px, y sin errores de consola.
- Ningún texto HTML por debajo de 4,5:1 de contraste en la carga inicial. Los textos dentro de los SVG no se midieron.
- El gráfico diario empieza en 1119 px; en `main`, en 1564 px.
- Los accesos fijos no tapan los títulos de sección. Detalle de tarjeta, gráfico ampliado, fechas y pestañas funcionan.

**Pruebas sobre el commit final.** `npm test`: 344 pasan, 0 fallan. `npm run check`: 0 errores. `astro build`: correcto. `verificar-panel.ts`: 10 comprobaciones con datos desde el 9 de diciembre y 12 con 13 meses. Esta última cubre el hueco que declaraba el PR, que la había pasado antes de su último cambio. En GitHub, «Criterios de aceptación» y «Workers Builds» están en verde.

## Estado de las observaciones anteriores

El PR #239 no tenía auditorías ni comentarios de revisión. De la [auditoría del PR #238](auditoria-pr-238.md):

| Observación | Estado |
| --- | --- |
| Las cifras no se ocultan en barras estrechas | **Sigue resuelta.** 90 cifras visibles y sin recorte a 390 y 1280 px, normal y ampliado |
| Cambiar de mes conserva el intervalo del gráfico | **Sigue resuelta.** Probado por enlace y por selector, con rango rápido y personalizado |
| Chromium no se ejecutó de forma independiente | **Cubierto** en esta auditoría |
| Panel autenticado de producción | **Sigue sin verificar** |
| Cierre de diciembre por el cron | **Sigue sin verificar** hasta enero |

## No verificado

- iPhone y Windows reales. Se usó Chromium; Windows se simuló con el User-Agent. Safari no se probó.
- Panel autenticado en producción y cifras reales.
- Lector de pantalla.
- La validación de la paleta para daltonismo que declara el PR.
- El cambio de año en el navegador. Los tests cubren el cálculo, no las tarjetas ni el detalle nuevos.
