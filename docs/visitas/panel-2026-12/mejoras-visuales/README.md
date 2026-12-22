# Mejoras visuales del panel de visitas · 22 de diciembre de 2026

Segunda pasada de presentación sobre el panel del PR #238. No cambia consultas, D1, cron, contador, consentimiento ni rutas: `src/lib/visitas/panel.ts` queda intacto. **Todas las capturas usan datos ficticios.**

## Qué cambia

| Antes | Ahora |
| --- | --- |
| En el teléfono, cabecera y formularios empujaban el gráfico dos pantallas abajo | Cabecera en dos filas, fechas a medida plegadas y gráfico antes que las cifras de apoyo |
| Minilínea de 62 px, oculta en el teléfono | Barras a todo el ancho en cada tarjeta. Semana y mes reservan un hueco por día; un día sin dato no lleva barra |
| La línea de la media tachaba cifras | La cifra sube por encima de la línea cuando se cruzarían |
| Solo se rotulaban los lunes | Inicial del día bajo cada barra, con el fin de semana en negrita |
| Un día se comparaba con el anterior | Además, con el mismo día de la semana anterior. El primer día del contador es parcial y no sirve de base |
| Eje mensual hasta 10 000 con un máximo de 5 100 | Topes intermedios (3, 4, 6 y 8); el máximo ocupa al menos la mitad del gráfico |
| Gráfico mensual estirado a todo el ancho con una sola barra | Tamaño compacto que crece con los meses. El propietario pidió conservarlo también con un solo mes |
| Un buscador fijo en cada tabla | Lupa que lo despliega en tablas de más de 7 filas. Al cerrarla vuelven todas las filas |
| Seis desgloses seguidos | Procedencia/Sitios y Dispositivo/Navegador en pestañas. Sin JavaScript se ven todos |
| Color según la posición en la lista | Color fijo por categoría |
| Banderas emoji, que Windows no dibuja | Código del país en Windows; bandera en el resto |
| Barra de nuevas y recurrentes sin leyenda | Leyenda y barras alineadas |
| Accesos a secciones solo arriba | Se quedan fijos al bajar |

La paleta de los anillos se validó en claro y oscuro (separación para daltonismo, croma y contraste de 3:1).

## Capturas

- 13 días de datos: [móvil claro](panel-movil-390-claro.png) · [móvil oscuro](panel-movil-390-oscuro.png) · [escritorio claro](panel-escritorio-claro.png) · [escritorio oscuro](panel-escritorio-oscuro.png)
- 13 meses de datos: [escritorio oscuro](historico-escritorio-oscuro.png) · [90 días ampliado en móvil](noventa-movil-390-oscuro.png)

## Reproducción

Igual que en el [README del panel](../README.md). En un contenedor con locale POSIX hay que exportar `LC_ALL=C.UTF-8`: sin eso, Chromium descarga «Páginas.csv» como `download` y el verificador falla. El histórico largo se generó en una copia local con `CONTADOR_DESDE` adelantado, sin commit.

## Sin verificar

- Safari en iPhone y Chrome en Windows reales. El código de país se comprobó forzándolo en Chromium.
- Producción: el panel autenticado no se abrió.

## Correcciones tras la auditoría del PR #239

Auditoría sobre `a94c497e`: apto, sin bloqueantes. Informe: `auditoria-pr-239.md`, en la rama `claude/blissful-darwin-kuqix5`.

- **H-1:** el CSV de países exporta siempre `México (MX)`, igual en Windows y fuera de él. Se leyó un CSV descargado con el código de país forzado.
- **H-2:** la cifra también esquiva la línea de la media cuando el navegador la gira. El verificador recorre la línea en las escalas de 7, 14, 30 y 90 días, a 390 y 1280 px, en el gráfico normal y en el ampliado, y exige cero cifras tachadas. Sin el arreglo, falla.
- **C-1:** el primer día del contador deja de servir de base también en la comparación con el día anterior.

## Idea pendiente de decisión

Mapa de calor por hora y día de la semana, para saber cuándo te leen. Necesita una consulta nueva sobre `eventos`, así que queda fuera de este cambio de presentación.
