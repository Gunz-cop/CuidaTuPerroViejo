# Qué conservar y cómo comprobar la mejora

[Volver al plan](README.md) · Criterios propuestos para las siguientes fases. No se han realizado pruebas con participantes.

## Mapa de cambios

| Bloque actual, en orden | Destino propuesto | Qué comprobar |
|---|---|---|
| HomeHero | Propósito, búsqueda, saltos y acceso a urgencias. La imagen se asocia a la lectura principal. | Retirar la etiqueta redundante, la rotación de ejemplos y los textos superpuestos. Mantener el nombre de marca. |
| NavidadFranja | Después de novedades, del 1 de diciembre al 6 de enero | Revisar y actualizar en la futura entrega el [contrato de temporada](../temporadas/README.md), que hoy pide ubicarla tras el hero. Conservar nieve, guirnalda, apagado y verificación de enlaces. |
| HomeStatsBand | Repartir sus tres accesos entre índice, guía de inicio y urgencias | El acceso a urgencias gana una posición al inicio. |
| HomePillarsHub | Índice de artículos por tema | Conservar #pilares, las seis guías y las rutas de sus artículos. |
| HomeAgeCalculator | Sustituir el formulario de inicio por acceso directo a la calculadora completa | Conservar #calculadora en la acción de edad. El cálculo requiere una navegación adicional. Medir si se pierde uso antes de dar por buena la sustitución. |
| HomeCareStory | Integrar la orientación útil en la introducción del seguimiento | Revisar avisos y referencias antes de retirar el bloque ilustrado. |
| HomeQuickGuide | Resumir los cuatro pasos en «Cómo empezar» dentro del seguimiento | Mantener #guia-inicio y sus destinos. |
| HomeCareDashboard | Seguimiento semanal y señales de urgencia claramente separados | Mantener #seguimiento, #checklist y #urgencias, interacción, estado y reinicio. |
| HomeRecentPosts | Selección al inicio y novedades cronológicas separadas | Seis destinos distintos con el inventario actual, sin duplicar encabezados ni incrustar seis fotos grandes. |
| HomeFaqSection | Preguntas breves al cierre | Conservar el contenido útil y comprobar correspondencia entre FAQ visible y datos estructurados. |
| HomeResources | Clínicas junto a urgencias, fuentes junto a autoría | Mantener enlace local para Costa Rica y alternativa general ante otro país o fallo de geolocalización. |

Revisar además los accesos entrantes, la navegación global, la proyección Markdown para agentes y los datos estructurados de la portada, incluida la imagen principal si cambia. Conservar las URL canónicas y las migas de navegación. Esta fase solo plantea decisiones de producto.

## Recorridos a probar

| Consigna al visitante | Resultado observable |
|---|---|
| «¿Para quién es esta página? ¿Qué podrías hacer aquí?» tras cinco segundos | Identifica perros mayores y menciona al menos una lectura y una herramienta o la búsqueda. |
| «Querés saber qué mirar en una cama para un perro con artrosis» | Abre la guía de elección de cama, sin confundirla con la comparativa. |
| «Buscá información sobre incontinencia urinaria» | Abre la búsqueda, escribe tras una sola activación y reconoce el resultado correcto frente al de incontinencia fecal. |
| «Sin escribir, encontrá el artículo para un perro que ya no tiene dientes» | Llega al índice, abre Alimentación y elige el artículo. |
| «Querés explorar todo lo que se explica sobre alimentación» | Distingue la guía del pilar del control que despliega artículos. |
| «¿Cómo evaluarías la calidad de vida de tu perro? ¿Y dónde verías las ayudas para caminar?» | Reconoce ambas herramientas y abre cada destino correcto. |
| «Ya visitaste la web. ¿Qué se publicó al final?» | Identifica el artículo de publicación más reciente, sin confundirlo con la selección editorial. |
| «¿Dónde buscarías atención urgente?» | Encuentra el acceso inicial y llega a las señales y al enlace de clínicas sin intermediarios. |

## Prueba antes de publicar

1. Registrar el estado de referencia en los mismos tamaños y con la misma condición de temporada. Probar la portada actual y luego una propuesta navegable cuando exista. Usar dos grupos de cinco cuidadores como piloto exploratorio, uno por versión, con mayoría móvil y personas con distintos niveles de familiaridad. Alternar el orden de las tareas tras la primera impresión. Evitar enseñar los nombres de los botones.
2. Anotar por tarea el primer destino, éxito sin ayuda, tiempo hasta el destino correcto, retrocesos y confusiones. Para la impresión inicial, ocultar la pantalla a los cinco segundos. Para tareas de navegación, detener a los 60 segundos. Una respuesta verbal acertada no cuenta como apertura de un artículo.
3. Objetivos de diseño para la propuesta, al menos 4 de 5 aciertos por tarea, mediana de hasta 20 segundos para encontrar la guía antigua y 5 de 5 para localizar urgencias. Si falla urgencias, revisar antes de publicar. Si dos personas confunden guía y lista, probar la variante abierta. Comparar también contra la referencia y revisar cualquier retroceso. Son umbrales de decisión del equipo, sin pretensión estadística.
4. Después del lanzamiento autorizado, contrastar dos ventanas equivalentes de 28 días si existen datos. Separar tráfico móvil, campaña navideña y publicaciones nuevas. Si el panel solo registra visitas, no inferir clics desde la portada. Usar observación de tareas en ausencia de eventos. No registrar consultas de salud, respuestas de formularios ni datos personales.

| Indicador si existe instrumentación autorizada | Definición |
|---|---|
| Descubrimiento | Visitas a portada con apertura de artículo desde ella / visitas a portada |
| Profundidad del catálogo | Artículos distintos abiertos desde portada / artículos disponibles durante el periodo |
| Uso de herramientas | Visitas a portada con inicio de una herramienta / visitas a portada. Separar por herramienta y distinguir apertura de uso efectivo. |
| Búsqueda útil | Sesiones de búsqueda con apertura de resultado / sesiones con búsqueda enviada |

## Comprobaciones que debe recoger la futura SDD

- **Pantallas.** 320 px de ancho, 360 × 740, 390 × 844, 768 × 1024, 1366 × 900 y 1440 × 900. En escritorio a escala normal se ven búsqueda, selección y tres herramientas. En móvil aplicar los mínimos del [esquema](README.md). Aumento de texto al 200 % y reflujo a 320 px sin recortes ni desplazamiento horizontal. Con ampliación se admite mayor recorrido.
- **Accesibilidad.** Probar con teclado, lector de pantalla, tema oscuro y movimiento reducido. Contraste mínimo 4,5 a 1 en texto normal y 3 a 1 en texto grande y controles relevantes. Objetivo interno de 44 × 44 px para acciones táctiles. Ningún foco o enlace tapado por cabecera, asistente, anuncios o aviso de cookies. Revisar [WCAG 2.2](https://www.w3.org/TR/WCAG22/).
- **Búsqueda.** Botón, lupa y atajos actuales abren el mismo diálogo. Comprobar cierre y devolución de foco, teclado móvil, carga lenta, consulta vacía, cero resultados y fallo del índice. Ofrecer «Explorar artículos por tema» como salida. La IA sigue siendo opcional. Sin scripts, mantener navegación y enlaces directos, sin ofrecer un botón inerte.
- **Catálogo.** Un enlace por publicación dentro del índice, orden descendente de publicación dentro de cada tema, cantidades reconciliadas, etiquetas largas completas, enlaces a pilares accesibles sin desplegar. Repetir con una retirada, empate de fecha, tema vacío y menos de seis artículos. Omitir grupos vacíos del índice de artículos sin perder la guía general del tema. Si el catálogo queda vacío, conservar guías y herramientas y omitir la promesa de artículos disponibles.
- **Temporada y rendimiento.** Revisar 6 y 7 de enero, anchos estrechos y conexión lenta. No ocultar contenido hasta hacer scroll. Comprobar peso inicial, estabilidad visual y respuesta frente a la portada vigente en condiciones iguales. Registrar varias corridas en móvil antes y después. Evitar precargar imágenes del índice.
- **Entrega posterior.** Comprobar enlaces reales y anclas, pruebas de búsqueda y proyección, build del proyecto y capturas comparables. Recoger resultados y límites. Si hay regresión grave, conservar disponible la versión anterior y solicitar al propietario la decisión de reversión. No hay cambios en producción en esta fase.
