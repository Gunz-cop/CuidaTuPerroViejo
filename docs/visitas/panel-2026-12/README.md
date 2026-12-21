# Panel de visitas · 21 de diciembre de 2026

Las capturas contienen exclusivamente datos ficticios generados en D1 local.

| Vista | Claro | Oscuro |
| --- | --- | --- |
| Escritorio | [1280 px](panel-final-escritorio-claro.png) | [1280 px](panel-final-escritorio-oscuro.png) |
| Teléfono | [390 px](panel-final-movil-390-claro.png) | [390 px](panel-final-movil-390-oscuro.png) |
| Detalle de tarjeta | [Panel inferior](tarjeta-movil-390-claro.png) | [Panel inferior](tarjeta-movil-390-oscuro.png) |
| Gráfico ampliado | [Vertical](ampliado-movil-390-claro.png) | [Vertical](ampliado-movil-390-oscuro.png) · [horizontal](ampliado-horizontal.png) |

## Alcance de los filtros

- Hoy, ayer, esta semana, este mes y las comparaciones de 7 y 28 días conservan su propio calendario en hora de Costa Rica. La actualización automática es opcional y se guarda en la pestaña. Se aplaza al leer un diálogo, desplegar tablas o buscar.
- Los botones de período cambian la serie diaria y los desgloses. El intervalo personalizado admite entre 1 y 366 días incluidos. La escala del visor controla la densidad sin consultar D1. La serie se puede desplazar hasta el primer día. Las flechas recorren los puntos y las teclas Inicio y Fin saltan a los extremos.
- El histórico mensual conserva todos los meses. Por defecto los desgloses corresponden al mes actual. Elegir un mes permite recuperar sus agregados mensuales. Las exclusiones siguen el mes indicado en su encabezado.
- Los desgloses por intervalo suman las filas diarias guardadas y, si procede, los eventos de hoy. Si falta un día se indica que el desglose está incompleto. «Todas» recupera todas las filas disponibles. La agrupación previa del contador en «Otros» no puede deshacerse. El CSV incluye las filas visibles y conserva la ruta de cada página.
- Se mantiene el acceso privado, la presentación de cifras en servidor y la alternativa tabular. El módulo externo añade interacción. El contador, el consentimiento, el cron y el esquema de D1 se mantienen intactos.

## Cambio de año

Las pruebas de SQLite simulan el paso local a 2027, el primer resumen provisional de diciembre, la semana iniciada el 28, enero sin base comparable y febrero con enero de referencia. La comparación anual usa hasta ayer en ambos años. Los meses parciales y los resúmenes ausentes siguen diferenciados de un cero. Un ensayo de SVG cubre 31 columnas con un cambio de año y un dato ausente.

La simulación comprueba el cálculo. El cierre efectivo de diciembre depende de la ejecución del cron de producción. Al inicio de enero conviene comprobar que el resumen de diciembre aparece provisional tras el proceso de las 02:00 y que después pasa a cerrado.

## Reproducción

Con Node 24, dependencias del proyecto y Playwright disponible para el script de verificación, ejecutar en serie:

```sh
npx astro build
npm run check
npm test
npm run types:worker
npx tsx scripts/visitas/verificar-panel.ts .astro/capturas -final
```

El verificador permite indicar el ejecutable local de Chromium con `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Para reproducir el histórico breve de las capturas, usar `VISITAS_DATOS_DESDE=2026-12-09`. El ensayo de carga sin esa variable genera 395 días de datos ficticios.

## Referencias de diseño

La [guía de Plausible](https://plausible.io/docs/guided-tour) sirvió de referencia para explorar períodos, separar el resumen del detalle y ordenar los informes. Los diálogos nativos siguen el [patrón de W3C](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) para gestionar el foco y el cierre con Escape.

## Segunda revisión del PR #238

[Gráfico de 90 días en móvil](noventa-movil-390-oscuro.png) · [Gráfico de 90 días en escritorio](noventa-escritorio-claro.png)

Se usaron datos ficticios desde el 20 de septiembre de 2026 en una copia local del Worker. Para repetir la prueba de navegación se necesitan al menos 90 días tanto de datos como de cobertura del contador. El [procedimiento de capturas](../capturas-fase-3/README.md) explica cómo preparar una copia. Las fechas del contador real permanecen intactas.

- En 390 y 1280 px, el verificador comprobó las 90 etiquetas en el gráfico normal y en el ampliado. Las cifras giran cuando falta espacio y el gráfico se desplaza horizontalmente.
- Desde el intervalo de 90 días y desde un intervalo personalizado de 31 días se cambió de mes por enlace y por formulario. Se verificaron ambos extremos del intervalo, el número de puntos y el mes de destino. Otra prueba con SQLite cubre diciembre, enero y febrero.
- La prueba de navegador completó 12 comprobaciones. En la última ejecución, Playwright sirvió los archivos estáticos de `dist/client/_astro` desde disco tras errores intermitentes del servidor local de archivos. Las rutas de administración usaron el Worker con D1 local.
