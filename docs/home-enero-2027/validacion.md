# Qué conservar y cómo comprobar la mejora

[Volver al plan](README.md) · Criterios propuestos para las siguientes fases. No se han realizado pruebas con participantes.

## Mapa de cambios

| Bloque actual, en orden | Destino propuesto | Qué comprobar |
|---|---|---|
| HomeHero | Propósito, búsqueda, saltos y acceso a urgencias. La imagen se asocia a la lectura principal. | Retirar la etiqueta redundante, la rotación de ejemplos y los textos superpuestos. Mantener el nombre de marca. |
| NavidadFranja | Después de novedades, del 1 de diciembre al 6 de enero | Revisar y actualizar en la futura entrega el [contrato de temporada](../temporadas/README.md), que hoy pide ubicarla tras el hero. Conservar nieve, guirnalda, apagado y verificación de enlaces. |
| HomeStatsBand | Repartir sus tres accesos entre índice, guía de inicio y urgencias | El acceso a urgencias gana una posición al inicio. |
| HomePillarsHub | Índice de artículos por tema | Conservar #pilares, las seis guías y las rutas de sus artículos. |
| HomeAgeCalculator | Sustituir el formulario de inicio por acceso directo a la calculadora completa | Conservar #calculadora en la acción de edad. El cálculo requiere una navegación adicional. Comprobar en la prueba móvil si se encuentra y abre sin confusión. |
| HomeCareStory | Integrar la orientación útil en la introducción del seguimiento | Revisar avisos y referencias antes de retirar el bloque ilustrado. |
| HomeQuickGuide | Resumir los cuatro pasos en «Cómo empezar» dentro del seguimiento | Mantener #guia-inicio y sus destinos. |
| HomeCareDashboard | Seguimiento semanal y señales de urgencia claramente separados | Mantener #seguimiento, #checklist y #urgencias, interacción, estado y reinicio. |
| HomeRecentPosts | Selección al inicio y novedades cronológicas separadas | Seis destinos distintos con el inventario actual mientras siga vigente el bloque, sin duplicar encabezados ni incrustar seis fotos grandes. |
| HomeFaqSection | Preguntas breves al cierre | Conservar el contenido útil y comprobar correspondencia entre FAQ visible y datos estructurados. |
| HomeResources | Clínicas junto a urgencias, fuentes junto a autoría | Mantener enlace local para Costa Rica y alternativa general ante otro país o fallo de geolocalización. |

Revisar además los accesos entrantes, la navegación global, la proyección Markdown para agentes y los datos estructurados de la portada, incluida la imagen principal si cambia. Conservar las URL canónicas y las migas de navegación. Esta fase solo plantea decisiones de producto.

## Temporada, imagen y anclas

| Gancho actual | Decisión para la futura entrega |
|---|---|
| `SEASON_SCRIPT`, `data-season`, `data-season-only` e importación de [navidad.css](../../src/styles/seasonal/navidad.css) | Mantener activación y apagado por fecha en el layout. |
| `brand-mark`, `site-glow-a`, `site-glow-b` | Conservar logo y halos en sus posiciones. |
| `hero-badge-dot` | Retirar con la etiqueta del hero y retirar entonces la regla que lo tiñe de rojo. Registrar la baja en la guía de temporada al implementar. |
| NavidadGuirnalda y NavidadNieve | Conservar la guirnalda en la navegación posicionada y la nieve solo en portada, respetando movimiento reducido. |
| NavidadFranja | Mover desde debajo del hero al espacio anterior a #pilares, después de novedades o del panel si se ocultan. No dejar un hueco fuera de temporada. |
| `/#calculadora` | Mantener un destino único, visible y enfocable en la segunda acción del panel. Abrir la URL con fragmento debe llevar a edad, sin activar el enlace ni desplazar al usuario a calidad de vida. |

**Imagen de apertura.** La foto del [hero actual](../../src/components/HomeHero.astro) es el recurso visual más pesado de la primera pantalla y figura como `primaryImageOfPage`. Se reutiliza en pequeño junto a la guía de cama. Reservar proporción 3:2 y una anchura de 96 px en móvil, 160 px en tableta y 240 px en escritorio. Cargar inicialmente sin precarga explícita una sola variante de `/images/home/perro-senior-hero-cama-ortopedica`, la misma que se muestra. Hasta 900 px de pantalla usar `-400.webp` (400 px de ancho, 9.974 bytes). Por encima, `-800.webp` (800 px, 32.294 bytes). No descargar ambas ni el original de 78.312 bytes para esa miniatura.

Mantener la versión original `.webp` de 1200 × 800 como imagen social de Open Graph y Twitter y como `primaryImageOfPage` mientras siga visible la misma fotografía. Si rota el destacado, revisar la imagen y sus variantes antes del cambio, repetir la [prueba de precarga](SDD.md#7-imagen-rendimiento-y-compatibilidad) para la foto visible y actualizar la imagen principal estructurada. La social se mantiene estable. Si no hay foto, omitir la precarga y revisar la referencia estructurada. Comprobar la red y el elemento LCP real, que podría pasar a ser texto.

## Recorridos a probar

| Consigna al visitante | Resultado observable |
|---|---|
| «¿Para quién es esta página? ¿Qué podrías hacer aquí?» tras cinco segundos | Identifica perros mayores y menciona al menos una lectura y una herramienta o la búsqueda. |
| «Querés saber qué mirar en una cama para un perro con artrosis» | Abre la guía de elección de cama, sin confundirla con la comparativa. |
| «Buscá información sobre incontinencia urinaria» | Abre la búsqueda, escribe tras una sola activación y reconoce el resultado correcto frente al de incontinencia fecal. |
| «Sin escribir, encontrá el artículo para un perro que ya no tiene dientes» | Llega al índice, abre Alimentación y elige el artículo. |
| «Querés explorar todo lo que se explica sobre alimentación» | Distingue la guía del pilar del control que despliega artículos. |
| «¿Cómo evaluarías la calidad de vida de tu perro? ¿Y dónde verías las ayudas para caminar?» | Reconoce ambas herramientas y abre cada destino correcto. |
| «¿Dónde calcularías su edad? ¿Y dónde podrías hacer una pregunta al asistente?» | Abre edad y luego /asistente-ia desde el panel sin enviar datos. Distingue el asistente del buscador. |
| «Ya visitaste la web. ¿Qué se publicó al final?» | Con novedades visibles identifica el artículo más reciente. Si el bloque está oculto, encuentra las lecturas por tema. |
| «¿Dónde verías las historias de las perras de Gonzalo?» | Localiza la nota y el enlace con recuento automático hacia `/luna-y-dakota`. Distinguir si llega por otra ruta. |
| «¿Dónde buscarías atención urgente?» | Encuentra el acceso inicial y llega a las señales y al enlace de clínicas sin intermediarios. |

## Prueba antes de publicar

**Pregunta abierta para el dueño.** ¿Quién coordinará y observará la prueba con personas cercanas?

1. Invitar a 3–5 personas cercanas que usen móvil, preferiblemente cuidadoras de perros. Usar la versión navegable cuando exista. Anotar dispositivo y temporada. Mostrar la portada cinco segundos, ocultarla y preguntar qué recuerdan.
2. Repartir las tareas de la tabla en sesiones breves. Todos prueban búsqueda, una lectura antigua, calidad de vida y urgencias. Alternar las demás para cubrir los cuatro destinos. No sugerir nombres de botones. Registrar primer toque, destino alcanzado, necesidad de ayuda, tiempo aproximado y dudas, sin datos de salud.
3. Informar recuentos por tarea y observaciones concretas. Con una muestra así solo se buscan obstáculos. Revisar cualquier fallo de acceso a urgencias antes de publicar. Si dos personas confunden guía y lista, probar la variante abierta. Si cuesta encontrar edad sin el formulario, ajustar su rótulo y repetir la tarea.

## Medición disponible

Partir de la [línea base completa](investigacion.md#línea-base). Search Console registró 22 clics a la portada sobre 2.295 entre el 18 de septiembre y el 17 de diciembre, con posición media 12. El panel registró 9 vistas de portada sobre 322 del 9 al 19 de diciembre. Con unas 9 vistas cada 11 días, el mismo ritmo daría unas 23 por 28 días. **Comparar dos ventanas de 28 días no permite concluir si el rediseño funciona.** Ampliar la observación y anotar el cambio de temporada, publicaciones, anuncios y cambios simultáneos. No atribuir causalidad.

| Fuente | Seguimiento posible | Límite |
|---|---|---|
| Search Console | Clics a la URL exacta de portada, proporción sobre el sitio y posición media. Contrastar periodos equivalentes y anotar fechas. | Describe entradas desde Google. |
| Panel propio | Vistas de portada, pilares y herramientas que aparezcan en el desglose mensual de páginas. Leer por separado la proporción global de procedencia interna. | Si una ruta queda en «Otros», marcarla como no desglosada. No cruzar dos totales marginales para inventar vistas internas por destino. |
| Prueba móvil | Destinos correctos y dificultades observadas por tarea. | No extrapolar a todos los visitantes. |

La [SDD vinculante de visitas](../visitas/SDD.md) guarda `ref_tipo` y `ref_host`, sin ruta de origen. No permite atribuir aperturas de artículos o herramientas a la portada ni calcular conversiones de búsqueda. Si se quiere esa atribución, presentar una solicitud en [docs/visitas/cambios/](../visitas/cambios/README.md) y detener ese punto hasta su aprobación. Esta revisión no solicita ni implementa cambios de medición.

## Comprobaciones para la implementación

- **Pantallas.** 320 px de ancho, 360 × 740, 390 × 844, 768 × 1024, 1366 × 900 y 1440 × 900. En escritorio a escala normal se ven búsqueda, selección y cuatro herramientas. En móvil aplicar los mínimos del [esquema](README.md). Aumento de texto al 200 % y reflujo a 320 px sin recortes ni desplazamiento horizontal. Con ampliación se admite mayor recorrido.
- **Accesibilidad.** Probar con teclado, lector de pantalla, tema oscuro y movimiento reducido. Contraste mínimo 4,5 a 1 en texto normal y 3 a 1 en texto grande y controles relevantes. Objetivo interno de 44 × 44 px para acciones táctiles. Ningún foco o enlace tapado por cabecera, asistente, anuncios o aviso de cookies. Revisar [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- **Búsqueda.** Botón, lupa y atajos actuales abren el mismo diálogo. Comprobar cierre y devolución de foco, teclado móvil, carga lenta, consulta vacía, cero resultados y fallo del índice. Ofrecer «Explorar artículos por tema» como salida. La IA sigue siendo opcional. Sin scripts, mantener navegación y enlaces directos, sin ofrecer un botón inerte.
- **Catálogo.** Un enlace por publicación dentro del índice, orden descendente de publicación dentro de cada tema, cantidades reconciliadas, etiquetas largas completas, enlaces a pilares accesibles sin desplegar. Repetir con una retirada, empate de fecha, tema vacío y menos de seis artículos. Omitir grupos vacíos del índice de artículos sin perder la guía general del tema. Si el catálogo queda vacío, conservar guías y herramientas y omitir la promesa de artículos disponibles.
- **Actualidad.** Probar 60 días exactos, 61 sin nueva publicación y reaparición tras publicar. Comprobar la posición de NavidadFranja con ambos estados y la ausencia de promesas de novedades cuando no las haya.
- **AdSense.** Antes de publicar, documentar el veredicto del envío del 20 de diciembre o la excepción explícita del dueño. Verificar que la nota de Gonzalo permanece, que no se desplaza el contenido al cargar un anuncio y que los formatos automáticos respetan las exclusiones del plan.
- **Temporada y rendimiento.** Revisar 6 y 7 de enero, anchos estrechos y conexión lenta. No ocultar contenido hasta hacer scroll. Comprobar peso inicial, estabilidad visual y respuesta frente a la portada vigente en condiciones iguales. Registrar varias corridas en móvil antes y después. Evitar precargar imágenes del índice.
- **Entrega posterior.** Comprobar enlaces reales y anclas, pruebas de búsqueda y proyección, build del proyecto y capturas comparables. Recoger resultados y límites. Si hay regresión grave, conservar disponible la versión anterior y solicitar al propietario la decisión de reversión. No hay cambios en producción en esta fase.
