# Seguimiento de cambios SEO

Propiedad de Search Console `sc-domain:cuidatuperroviejo.com`. Última revisión el 7 de diciembre de 2026, con datos disponibles hasta el 5 de diciembre. [Informe de rendimiento](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Acuidatuperroviejo.com)

## Cómo actualizar la bitácora

1. Anota la URL pública, qué cambió, qué métrica esperas mover, el PR y el estado. Usa la fecha de publicación confirmada. Si solo conoces la fecha de integración a `main`, indícalo y úsala como referencia provisional.
2. Guarda los clics, las impresiones, el CTR y la posición media de la URL antes del cambio. Si el ajuste apunta a consultas, países o dispositivos concretos, conserva también esos filtros.
3. Compara 14 días completos antes y después, excluyendo el día del cambio y usando los mismos filtros. Repite con 28 días cuando haya poco volumen o la primera lectura sea ambigua. Usa fechas inclusivas en el horario de Search Console y espera a que el último día del corte esté disponible.
4. Añade cada resultado con su período y una interpretación breve. Registra otros cambios, variantes de URL o cambios de posición que dificulten atribuir el resultado al ajuste. Actualiza la entrada al confirmar la publicación de un PR pendiente.

## Cambios registrados

Las fechas de noviembre son de integración a `main`. Las fechas de revisión se calcularon a partir de ese día.

| Fecha | URL o página | Ajuste y métrica principal | Estado o próximo corte |
|---|---|---|---|
| 17 oct. | Incontinencia urinaria | Título SEO de «causas e higiene» a «cuidados», junto con cambios de contenido. CTR y clics. | Comparación histórica registrada abajo. |
| 20 oct. | Comida casera, incontinencia urinaria y úlceras por presión | Ajustes de tono. Referencias de contexto para interpretar cambios de tráfico. | Integrados, [#127](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/127), [#128](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/128) y [#129](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/129). |
| 21 oct. | Comida casera y úlceras por presión | Experiencia de Luna en comida casera e imagen principal nueva en úlceras. | Integrado, [#143](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/143). |
| 17 nov. | Incontinencia urinaria | Imágenes y tutorial de higiene. Clics, impresiones y CTR como referencia de tráfico. | [#183](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/183) integrado. Primer corte registrado abajo. El corte de 28 días termina el 15 dic. |
| 25 nov. | Cushing | Metadatos, apertura y contenido de alimentación y pronóstico. Posición e impresiones para consultas sobre Cushing. | [#186](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/186) integrado. Primer corte del 26 nov. al 9 dic. |
| 27 nov. | `/herramientas` y selector de movilidad | Títulos SEO más cortos. CTR y clics por URL. | [#189](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/189) integrado. Primer corte del 28 nov. al 11 dic. |
| 7 dic. | Incontinencia urinaria | Título, descripción y secciones sobre síntomas, tratamiento y cuidados. CTR, clics y posición en las consultas objetivo. | [#192](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/192) integrado a `main`. Primer corte del 8 al 21 dic. y corte de 28 días hasta el 4 ene. de 2027, sujetos a la fecha de publicación. |

El diagnóstico del 1 de diciembre, disponible en la copia local como `docs/seo/oportunidades-seo-2026-12-01.md`, recoge propuestas para la calculadora de edad, las escaras y el pilar de alimentación.

## Mediciones de Search Console

Totales de búsqueda web por URL exacta, con todos los países y dispositivos. Las rutas son del dominio `https://cuidatuperroviejo.com`.

| URL | Período | Clics | Impresiones | CTR | Posición media |
|---|---|---:|---:|---:|---:|
| `/higiene-hogar-perros-senior/incontinencia-urinaria-perros-mayores` | 3–16 nov., antes de #183 | 15 | 1.931 | 0,78 % | 9,49 |
| Misma URL | 18 nov.–1 dic., después de #183 | 25 | 1.634 | 1,53 % | 9,53 |
| `/salud-perros-mayores/sindrome-cushing-perros-mayores` | 11–24 nov., antes de #186 | 2 | 449 | 0,45 % | 28,15 |
| `/herramientas` | 13–26 nov., antes de #189 | 1 | 25 | 4,00 % | 5,04 |
| `/herramientas/selector-movilidad-perros-mayores` | 13–26 nov., antes de #189 | 1 | 21 | 4,76 % | 6,00 |

- **Incontinencia, ajuste del 17 de octubre.** El diagnóstico del 1 de diciembre registra 207 → 128 impresiones diarias, posición media 6,8 → 9,8 y CTR 1,17 % → 0,93 %. El título y el contenido cambiaron juntos.
- **Incontinencia, primer corte tras #183.** Hubo 10 clics más y 297 impresiones menos, con posición media casi igual. Es una señal inicial con pocos clics. Search Console mide el tráfico de búsqueda de la página. Para evaluar el uso del tutorial harían falta métricas de interacción.
