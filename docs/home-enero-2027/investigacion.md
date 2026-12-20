# Qué falla hoy y qué conviene tomar de otros sitios

[Volver al plan](README.md) · Revisión del 20 de diciembre de 2026 · Base [8c048044](https://github.com/Gunz-cop/CuidaTuPerroViejo/tree/8c048044)

## Qué se pudo observar

Revisé la [portada pública](https://cuidatuperroviejo.com/), el orden de sus encabezados y enlaces, la composición en [index.astro](../../src/pages/index.astro), el inventario y capturas anteriores del proyecto. La inspección visual usa [escritorio al inicio](../temporadas/desk-light-top.png), [móvil a la altura de la franja](../temporadas/mob-light-band.png) y [menú móvil](../temporadas/auditoria/iphone-menu.png). La captura móvil no representa la primera pantalla. No hay medición nueva de píxeles, sesiones de visitantes, mapa de calor ni datos de conversión. La experiencia comunicada por el dueño es el punto de partida.

![Captura de escritorio de la temporada navideña guardada en el repositorio](../temporadas/desk-light-top.png)

En esa captura caben el lema, una presentación, la búsqueda, dos botones, una nota de fuentes y autoría, una foto con texto y otra tarjeta sobre ella. Ningún título de artículo. El titular de mayor tamaño dice «Ayúdale a envejecer con bienestar y calma». El objeto concreto del sitio queda en una etiqueta pequeña. La foto da calidez y también ocupa casi la mitad del área de decisión.

| Señal del dueño | Evidencia observada | Hipótesis que se probará |
|---|---|---|
| «No veo los artículos» | El bloque de recientes es el 9.º de 11 en Navidad y el 8.º de 10 sin franja. Hay enlaces estacionales antes. | Ver títulos reales antes de los módulos educativos facilitará empezar a leer. |
| «Solo aparecen los 3 más recientes» | La selección se corta en tres y «Ver todos los temas» vuelve a los pilares. | Una lista completa por tema evitará tener que adivinar en qué guía se esconde un artículo. |
| «Todo lo veo igual» | Se repiten superficies redondeadas, antetítulos, títulos expresivos y márgenes grandes en bloques con funciones distintas. | Un ritmo de titulares y filas para lectura, panel para acciones e índice para explorar hará reconocible cada función. |
| «No entiendo qué dice» | «¿Qué necesitas hoy?», «Cuidados claros para cada necesidad» y «Cuidar mejor empieza por entender cómo se siente» aportan pocas pistas si se leen aislados. | Poder nombrar cada sección leyendo solo sus encabezados facilitará el escaneo. |
| «Cómo buscar» | [El control principal](../../src/components/HomeHero.astro) abre un diálogo. Se parece a un campo y rota ejemplos. En móvil hay además una lupa. | Un rótulo estable con alcance explícito y foco inmediato al abrir reducirá la duda. |
| «Qué herramientas hay» | Edad tiene un formulario propio, calidad de vida un botón destacado y movilidad un enlace dentro de un tema. | Comparar tres verbos juntos dará una visión más completa. |

El [antecedente de camas en TODO](../../TODO.md) explica por qué se añadió el buscador en noviembre. No demuestra su tasa de éxito actual. La recomendación conserva [Pagefind y su diálogo](../../src/components/SiteSearch.astro). En la portada se verá un botón de búsqueda reconocible, sin cursor ficticio. Si durante la prueba la gente intenta escribir sin abrirlo o necesita un segundo toque para teclear, evaluar un campo directamente editable antes de cerrar la SDD.

### De dónde salen las cantidades

La [colección de blog](../../src/content/blog) contiene 33 MDX en esta base. 26 declaran «Publicado» y siete heredan ese valor del [esquema](../../src/content.config.ts). El índice debe compartir la elegibilidad real de las páginas públicas en la fecha de entrega. La selección de portada expone ahora 3/33 en recientes. Esta fracción describe ese bloque, no el total de enlaces a artículos de toda la página.

| Tema y destino actual | Artículos |
|---|---:|
| [Salud](https://cuidatuperroviejo.com/salud-perros-mayores) | 13 |
| [Alimentación](https://cuidatuperroviejo.com/alimentacion-perros-senior) | 3 |
| [Movilidad y dolor](https://cuidatuperroviejo.com/movilidad-dolor-perros-mayores) | 4 |
| [Salud mental y emocional](https://cuidatuperroviejo.com/salud-mental-emocional-perros) | 6 |
| [Higiene y hogar](https://cuidatuperroviejo.com/higiene-hogar-perros-senior) | 5 |
| [Cuidados paliativos](https://cuidatuperroviejo.com/cuidados-paliativos-perros) | 2 |

Los tres artículos superiores por fecha en el repositorio coinciden con los observados en la web, sobre calor en casa, huevo y visitas. El futuro índice preserva los enlaces a los pilares y añade lectura directa según el [mapa de enlazado](../seo/enlazado-interno.md), el [catálogo](../../src/data/internal-links.ts) y la [navegación entre artículos](../../src/components/SiloNavigation.astro).

## Referentes en uso y límites de la comparación

| Sitio consultado | Patrón observable | Qué tomar y qué dejar fuera |
|---|---|---|
| [PDSA · Pet Health Hub](https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub) | Buscador específico de la biblioteca e índice A–Z. | Dos caminos paralelos, escribir o explorar. Aquí seis temas resultan más cortos que el alfabeto y permiten buscar sin conocer un diagnóstico. |
| [NHS](https://www.nhs.uk/) | Distingue información de salud, servicios y tareas concretas como consultar resultados. | Usar sustantivos para las áreas y verbos en herramientas. Evitar la escala de directorio de un servicio nacional. |
| [PetMD](https://www.petmd.com/) | Navegación por etapa vital, contenidos de temporada y utilidades con nombre propio. | Dar identidad a las herramientas y reservar un lugar para temporada. Esta web ya conoce especie y etapa, por lo que puede eliminar ese nivel de decisión. |

El patrón actual que interesa es ofrecer varias entradas explícitas con distinta jerarquía. Son ejemplos de producto observados, sin evidencia de que su estética convierta mejor. La combinación editorial propuesta es una hipótesis propia para este catálogo.

## Qué debate la comunidad

- En [UX Stack Exchange sobre campo o botón](https://ux.stackexchange.com/questions/131224/search-button-or-input-field-for-search-in-top-navbar-of-website) se aconseja hacer visible el campo cuando buscar es central. [Otra discusión sobre lupa y caja](https://ux.stackexchange.com/questions/17232/search-icon-vs-search-input-box-both-require-one-click-touch-which-to-use) contempla ahorrar espacio mediante un control que abre la búsqueda. La portada tendrá texto permanente y la cabecera móvil podrá conservar la lupa. La prueba clave es si una sola activación permite escribir.
- En [la discusión sobre tarjetas y filas en móvil](https://ux.stackexchange.com/questions/108526/ecommerce-mobile-list-of-products-should-i-show-them-in-cards-or-divided-by-l/108530) se plantea cuánto pesa la imagen frente a la información al decidir. El caso original es comercial. En este sitio la pregunta escrita distingue mejor temblores, alimentación y baño que varias fotos de perros. Reservar una imagen para el destacado y comparar el resto por título.

Son opiniones de profesionales, algunas antiguas. Sirven para identificar alternativas. No equivalen a consenso, estudios de este público ni medición de tendencias de 2027.

## Buenas prácticas que condicionan las decisiones

- [Nielsen Norman Group, seguimiento ocular y escaneo por encabezados](https://www.nngroup.com/articles/layer-cake-pattern-scanning/) y [GOV.UK, jerarquía de títulos](https://design-system.service.gov.uk/styles/headings/). Probar la página leyendo únicamente sus títulos y comprobar que las secciones siguen teniendo sentido y orden.
- [USWDS, tarjetas](https://designsystem.digital.gov/components/card/). Una tarjeta funciona como unidad autónoma y accionable. Evitar imágenes redundantes y adornos repetidos. De ahí el panel único de herramientas y las filas de artículos.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/). Revisar contraste, estructura, reflujo, teclado, foco visible y sin ocultar, tamaño de objetivos y propósito de los enlaces. Los objetivos de composición y tiempos de prueba del plan son decisiones locales.

## Alternativas consideradas

| Opción | Encontrar un título antiguo | Entender la oferta de un vistazo | Coste o riesgo |
|---|---|---|---|
| Mover recientes arriba y mostrar seis | Depende de la fecha | Mejora lectura, deja dispersas las herramientas | Bajo, cobertura parcial |
| Abrir con seis tarjetas de temas | Requiere elegir un tema y entrar | Buena visión de temas, pocos títulos reales | Repite parte del patrón actual |
| Selección, herramientas e índice en la portada | Acceso completo con o sin búsqueda | Expone acciones y títulos a la vez | Más enlaces y grupos que probar en móvil |
| Crear un archivo separado | Acceso completo tras otra navegación | Mantiene la portada más corta | Nueva ruta y segunda página que mantener |

Se elige la tercera. Si la distinción entre desplegar y visitar un pilar falla en las pruebas, probar primero el índice abierto. Si incluso así el catálogo resulta difícil de recorrer, reconsiderar el archivo separado.
