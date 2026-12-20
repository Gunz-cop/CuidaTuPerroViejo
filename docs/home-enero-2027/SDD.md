# SDD · Portada de enero de 2027

**Versión 1.1 · «Lista para implementar con ajustes menores» según la auditoría de 0db4004. Se incorporan las seis precisiones solicitadas.** El propietario comunicó el veredicto «Pasa a SDD» de la segunda auditoría del [plan en 80eef71](https://github.com/Gunz-cop/CuidaTuPerroViejo/tree/80eef71/docs/home-enero-2027). Este documento recoge los ajustes posteriores. No se reabre la auditoría del plan.

[Esquemas y diseño visual](README.md) · [Investigación y línea base](investigacion.md) · [Recorridos de prueba](validacion.md)

## 1. Resultado y límites

Al entrar en `/`, una persona debe poder identificar el propósito del sitio, abrir una lectura, encontrar los seis temas y distinguir las cuatro herramientas. La portada también dará acceso a las experiencias de Gonzalo con sus perras desde un bloque propio.

| Momento | Condición |
|---|---|
| Antes de implementar | Tras la auditoría independiente y los ajustes menores, el dueño debe aprobar o reescribir el texto de la sección 5 y dejar constancia de la versión final. La programación corresponde a otra sesión autorizada. |
| Antes de publicar | Esperar el veredicto del envío de AdSense del 20 de diciembre de 2026, salvo decisión expresa del dueño. Registrar el resultado o la excepción. Revisar las pruebas de la sección 10 y solicitar autorización de fusión. |
| Al entregar esta especificación | Solo documentación en el PR #236, que permanece en borrador. Sin implementación, cambios de datos ni despliegue. |

**Alcance.** Composición de la portada, presentación de contenido existente, interacciones locales y compatibilidad con búsqueda, temporada y proyección Markdown. Mantener URL, canónicas, cabecera y pie globales, artículos, catálogo de herramientas, lógica clínica, consentimiento y panel de visitas. No crear un archivo independiente, un pilar, una colección editorial, una API ni una segunda búsqueda. No modificar las páginas de pilar en esta entrega.

### Por qué merece una fase posterior en pilares

«Diez veces» fue una estimación de la auditoría inicial. La comparación correcta se hace dentro de cada fuente.

| Fuente y periodo inclusivo | Portadas de los pilares temáticos | Portada del sitio | Relación aproximada |
|---|---:|---:|---:|
| Search Console, 18 sep – 17 dic 2026 | ≈760 clics | 22 clics | 35 veces |
| Panel propio, 9–19 dic 2026, corte aportado | ≈69 vistas | 9 vistas | 8 veces |

En Search Console se consultaron las URL exactas de los seis pilares, sin artículos, fragmentos ni centro de herramientas. Paliativos 296, alimentación 180, salud mental 148, movilidad 95 e higiene 43 suman 762 clics. Salud no devolvió fila en el corte consultado. El panel cuenta vistas desde distintas procedencias. Estas razones no miden el paso de la portada a los pilares. Evaluar después el índice compacto dentro de cada pilar, empezando por paliativos, alimentación y salud mental. Evitar duplicar sus listas actuales.

## 2. Composición y responsabilidades

[La página de inicio](../../src/pages/index.astro) coordina los datos de la colección y el orden de los bloques. Mantener el renderizado estático con enlaces HTML disponibles desde la respuesta inicial. El [mapa de componentes actuales](validacion.md#mapa-de-cambios) indica qué se sustituye o integra. Las mejoras de interacción no deben bloquear el contenido principal.

| Orden de lectura y foco | Contenido y destino |
|---|---|
| 1. Apertura | Un H1 «Cuidados para perros mayores», botón «Buscar artículos y herramientas», ejemplo fijo, «Todos los artículos» a `#pilares`, «Herramientas» a `#herramientas` y «Urgencias veterinarias» a `#urgencias`. Mantener `#main-content`. |
| 2. Lecturas para empezar | Hasta tres títulos enlazados, una miniatura junto al primero y enlace al índice con total automático. |
| 3. Herramientas | Panel `#herramientas` con cuatro enlaces directos. En escritorio comparte fila con lecturas. La cabecera global conserva el destino `/herramientas`. |
| 4. Últimos artículos | Hasta tres publicaciones por fecha, con regla de caducidad de la sección 3. |
| 5. Temporada | Franja navideña si corresponde, siempre inmediatamente antes del índice. |
| 6. Todos los artículos por tema | `#pilares`, con los seis accesos históricos y las listas de títulos. |
| 7. En casa con Luna y Dakota | Nota aprobada de Gonzalo y enlace contado al centro transversal, fuera del índice y de sus desplegables. |
| 8. Seguimiento y urgencias | «Cómo empezar», lista semanal, señales de urgencia y acceso directo a clínicas. |
| 9. Cierre | Autoría, política editorial, referencias y preguntas frecuentes, seguidas del pie. La única ubicación publicitaria candidata está delimitada en la sección 8. |

### Presentación adaptable

Aplicar los [esquemas del plan](README.md#cómo-se-vería). En móvil, una columna y títulos completos. A partir de 1024 px, dos columnas de aproximadamente dos tercios y un tercio para lecturas y herramientas si las acciones caben sin recortes. Volver a una columna cuando falte espacio. Mantener el mismo orden en el documento. El salto local a herramientas se puede omitir solo cuando las cuatro acciones estén a la vista en escritorio.

Usar el verde y los fondos de la marca, una superficie común para las acciones, filas separadas para títulos y el ámbar reservado para urgencias. H1 de 30–34 px en móvil y 44–48 px en escritorio, H2 de 24–30 px, enlaces de lectura de 17–19 px. Separación de 32–48 px entre bloques y 12–16 px dentro de cada grupo. La nota de Gonzalo se lee como texto editorial, sin tarjeta promocional. Sin carrusel ni contenido que espere al desplazamiento para aparecer.

## 3. Catálogo y selección

**Fuente única.** Partir de la colección blog y del [esquema vigente](../../src/content.config.ts). Usar el estado resuelto «Publicado», incluido su valor predeterminado. Cada entrada conserva un solo `pilar` y una identidad de artículo. Generar su enlace con el pilar y el identificador actuales, igual que [la ruta editorial](../../src/pages/%5Bpilar%5D/%5Bslug%5D.astro). No contar enlaces repetidos, títulos ni etiquetas como artículos. Comprobar la elegibilidad contra las rutas públicas en cada compilación. Una publicación futura o una fecha inválida exige revisión de los datos antes de publicar.

**Selección editorial.** Guardar en una constante ordenada de `src/data/home-readings.ts` los tres identificadores de la colección, sin ruta ni extensión. El orden inicial es `cama-ortopedica-perros-mayores-displasia-artrosis`, `comida-casera-perros-mayores` e `incontinencia-urinaria-perros-mayores`. Mantener en el mismo archivo la lista de identificadores de comparativas comerciales excluidas, inicialmente `camas-entrada-baja-perro-mayor-comparativa`. Actualizarla al incorporar o reclasificar una comparativa.

Validar los tres identificadores contra la colección antes de resolver coincidencias con novedades. **La compilación debe fallar** si alguno no existe, no está publicado o corresponde a una comparativa comercial. El error debe identificar la entrada y el motivo. No silenciar el fallo reduciendo la selección.

**Orden determinista.** Ordenar por `datePublished` descendente y, a igualdad de día, identificador ascendente. Una actualización editorial por sí sola no mueve artículos a novedades. El índice completo y el centro de las perras no dependen de la selección.

1. Reservar los tres primeros títulos para novedades mientras estén vigentes. Mostrar fecha legible, tema y título. Si hay menos de tres, usar los disponibles. Sin publicaciones, ocultar el bloque.
2. Calcular la antigüedad de la publicación más reciente por días de calendario en la fecha local del visitante, igual que la temporada. El día de publicación es el día cero. El bloque completo sigue visible el día 60. Desde el 61 se oculta, incluso si no se volvió a compilar. Con la última publicación del 14 de diciembre de 2026, se vería el 12 de febrero de 2027 y se ocultaría el 13, si no hay otras altas.
3. Resolver la vigencia **antes del primer pintado** con el mismo mecanismo que `SEASON_SCRIPT` en [BaseLayout](../../src/layouts/BaseLayout.astro). En portada, un script en línea en la cabecera del documento recibe la fecha de publicación más reciente preparada en la compilación y marca el elemento raíz con un atributo propio, independiente de la temporada, solo si el bloque está vigente. El CSS inicial oculta las novedades por defecto y las muestra únicamente con ese atributo. Usar la misma marca para resolver las coincidencias con la selección desde el primer pintado y evitar desplazamientos de diseño (CLS). Al volver a una pestaña o restaurar la página, recalcular el estado y retirar la marca si caducó. Sin JavaScript, omitir el bloque temporal y mantener selección e índice navegables sin prometer actualidad. Una nueva publicación entra con la siguiente compilación.
4. Completar los puestos editoriales con candidatos publicados que no estén en novedades visibles. Al caducar el bloque, sus artículos vuelven a ser elegibles para selección editorial. No promoverlos automáticamente. Si una coincidencia con novedades deja menos puestos disponibles, mostrar menos lecturas y omitir el bloque si queda vacío. Esto no exime de validar los tres identificadores.

La [tabla de destinos y motivos](README.md#qué-merece-destacar) fija la primera selección. La guía de cama ortopédica abre el bloque por su escasa visibilidad (2 clics y 56 impresiones) y la dificultad de encontrarla. Ya figuraba indexada en la inspección posterior. Comida casera (373 clics) e incontinencia urinaria (138) cubren demanda demostrada. Confirmar el destino editorial de cama frente a la comparativa. Si cambia una elección, documentar la evidencia y mantener una lectura demandada y otra que se quiera dar a conocer cuando el catálogo lo permita.

## 4. Índice y navegación

- `/#pilares` sigue siendo el destino de «Guías». El H2 y los enlaces al índice muestran la suma de los artículos publicados en los seis temas editoriales. El enlace de lecturas usa «Ver los 33 artículos por tema» en la base aprobada. Ajustar singular y plural. Si los seis temas se quedan sin artículos, conservar «Explorar temas» y las guías generales, sin recuento ni acciones de expansión vacías.
- Orden fijo de temas y cantidades de referencia en 80eef71, Salud 13, Alimentación 3, Movilidad y dolor 4, Salud mental y emocional 6, Higiene y hogar 5, Cuidados paliativos 2. Total 33. Las cifras son pruebas de referencia y deben recalcularse. Mantener [los destinos de pilar](investigacion.md#de-dónde-salen-las-cantidades) y la [arquitectura editorial](../seo/enlazado-interno.md).
- El esquema también admite el pilar `herramientas`. Si se publica un artículo con ese valor, queda fuera de los seis grupos y de todos los recuentos del índice. Conserva su ruta y sigue siendo elegible para novedades y para el centro de Luna y Dakota según sus propias reglas. Las cuatro acciones del panel tampoco suman artículos. Con los 33 artículos actuales y una nueva publicación de `herramientas`, el índice seguiría mostrando 33.
- El nombre del tema con su cantidad despliega títulos mediante un control nativo identificable. «Guía de…» es un enlace separado, visible incluso con el grupo cerrado. En móvil ocupa su propia línea. Un tema sin artículos conserva la guía sin desplegable vacío.
- Permitir varios grupos abiertos. «Expandir todos» abre los disponibles. Si todos están abiertos pasa a «Contraer todos». Tras una apertura parcial vuelve a «Expandir todos». Sin scripts, conservar la apertura individual y ocultar el control colectivo.
- Situar el foco en el encabezado de destino de los saltos internos, sin ocultarlo bajo la cabecera. Respetar al volver la posición y grupos abiertos que restaure el navegador. El índice funciona sin Pagefind y sin abrir el asistente.

## 5. En casa con Luna y Dakota

**Borrador pendiente de aprobación del dueño.** Gonzalo debe aprobarlo o reescribirlo con su voz **antes de implementar**. Registrar el texto definitivo y la aprobación en el PR. El siguiente párrafo es una propuesta basada en [la experiencia publicada sobre las camas](../../src/content/blog/cama-ortopedica-perros-mayores-displasia-artrosis.mdx).

> Soy Gonzalo. Compramos una cama para Luna y otra para Dakota. Las camas son más grandes que ellas y se tumban enteras sin tocar el suelo. A veces las encontramos a las dos apretujadas en una sola, con la otra vacía. Si estás eligiendo una cama, fíjate en cuánto espacio ocupa tu perro cuando se tumba.

**Debajo de la nota**, en una línea propia y con el título completo como enlace, mostrar [Las 11 guías que escribimos con Luna y Dakota →](https://cuidatuperroviejo.com/luna-y-dakota). La flecha es decorativa. Mantener juntos título, nota y enlace, aunque cambie la lectura destacada. Sin foto nueva.

[El centro existente](../../src/pages/luna-y-dakota.astro) reúne experiencias que cruzan temas. Reutilizar su criterio sobre la colección publicada al compilar la portada. Cada artículo con al menos un valor en `perros` cuenta una vez, ya sea Luna, Dakota o ambas. Sin el campo o con lista vacía, queda fuera del recuento de experiencias y sigue en su pilar. No filtrar aquí las comparativas si el centro las incluye. No sumar etiquetas ni limitar a las lecturas visibles. La cifra y el listado del centro deben coincidir en la misma compilación.

| Artículos coincidentes | Texto hacia `/luna-y-dakota` |
|---|---|
| Dos o más | «Las N guías que escribimos con Luna y Dakota →», sustituyendo N por el total real |
| Uno | «La guía que escribimos con Luna y Dakota →» |
| Ninguno | «Conoce a Luna y Dakota →», sin prometer artículos |

La referencia actual es de 11 artículos. El centro no constituye un séptimo pilar. No crear grupo propio en el índice, duplicar artículos, cambiar su URL ni incorporar el centro al listado estructurado de los seis pilares.

## 6. Búsqueda, herramientas y cuidados

**Búsqueda.** Reutilizar [SiteSearch](../../src/components/SiteSearch.astro), su [controlador](../../src/scripts/site-search.ts) y el índice Pagefind existente. El botón de apertura tiene etiqueta estable, sin cursor simulado ni ejemplos rotativos. Al activarlo se puede escribir de inmediato en el diálogo. La lupa global, Ctrl/Cmd+K y «/» conservan su comportamiento. Escape cierra y devuelve el foco al activador. Mantener navegación por teclado, resultados adicionales y anuncio accesible de estados. Ante carga lenta informar del progreso. Ante cero resultados o error ofrecer «Explorar artículos por tema», que cierra el diálogo y lleva al índice. La consulta al asistente sigue siendo voluntaria. Si no se inicializa la búsqueda, conservar el acceso al índice y evitar un botón local inerte. No añadir la portada al corpus por contener el catálogo.

**Panel de acciones.** Mostrar en este orden tanto en móvil como en escritorio. Los clics orgánicos del periodo de referencia son una aproximación a demanda, sin información sobre tareas completadas.

| Acción | Ruta exacta | Comportamiento |
|---|---|---|
| Evaluar su calidad de vida | `/herramientas/calculadora-calidad-vida-perros` | Primera acción, 575 clics |
| Calcular la edad de mi perro | `/herramientas/calculadora-edad-perro` | 54 clics. El enlace recibe el ancla histórica `#calculadora`. La visita a `/#calculadora` lo enfoca sin navegar automáticamente. Retirar el formulario embebido. |
| Elegir una ayuda de movilidad | `/herramientas/selector-movilidad-perros-mayores` | 6 clics. Acceso directo al selector. |
| Consultar al asistente IA | `/asistente-ia` | 0 clics. Cuarta por decisión del dueño. Abrir la página sin enviar datos ni iniciar conversación. |

**Continuidad de los cuidados.** Integrar la orientación útil de HomeCareStory y los cuatro pasos de HomeQuickGuide en «Cómo empezar» con `#guia-inicio`. Conservar sus destinos a salud, alimentación, movilidad y seguimiento. Mantener `#seguimiento`, `#checklist`, las 10 casillas del registro semanal («las diez señales»), el progreso, el reinicio y la compatibilidad con las claves semanales ISO del [panel existente](../../src/components/HomeCareDashboard.astro). Si falla el almacenamiento, permitir marcar y reiniciar durante la visita. No transmitir el estado.

**Urgencias.** El salto superior lleva a `#urgencias` con las 4 señales de [HomeEmergencyAlerts](../../src/components/HomeEmergencyAlerts.astro) visibles, sin pasar por un diálogo. Son independientes de las 10 casillas del registro semanal y no intervienen en su progreso ni en su reinicio. Junto a ellas conservar el botón de clínicas de [HomeResources](../../src/components/HomeResources.astro), su identificador y el enlace general de búsqueda de veterinaria 24 horas. Mantener el cambio a Vet24CR para Costa Rica cuando lo confirme la consulta geográfica existente. Si falla o corresponde a otro país, el enlace general permanece operativo. No reescribir recomendaciones clínicas en este trabajo.

## 7. Imagen, rendimiento y compatibilidad

**Decisión inicial para la miniatura, sin precarga explícita.** La imagen visible se descubre en el HTML inicial y se carga sin diferirla. No asignarle prioridad alta por herencia del hero anterior. Es posible que el elemento de mayor tamaño visible (LCP) sea texto. Esto queda pendiente de medición sobre la futura implementación.

| Ancho de pantalla | Ancho visual previsto | Recurso de la foto de cama |
|---|---:|---|
| Hasta 599 px | 96 px | `perro-senior-hero-cama-ortopedica-400.webp` |
| 600–900 px | 160 px | La misma variante de 400 px |
| 901–1023 px | 160 px | `perro-senior-hero-cama-ortopedica-800.webp` |
| Desde 1024 px | 240 px | La misma variante de 800 px |

Reservar proporción 3:2 desde el primer pintado. Los archivos existentes están en `/images/home/`. Descargar una sola variante por carga al ancho de prueba. Mantener el original de 1200 × 800 como imagen social en Open Graph y Twitter y como `primaryImageOfPage` mientras represente la foto visible. Al rotar el destacado, emparejar foto y lectura, actualizar la imagen estructurada u omitirla si falta foto. Conservar la imagen social estable. Evitar duplicar la etiqueta hablada del enlace con el texto alternativo de una foto meramente decorativa.

**Prueba que decide la prioridad.** En la vista previa futura registrar al menos cinco cargas en frío por configuración a 390 × 844 y 1366 × 900, con iguales condiciones de red, CPU, fuentes y temporada. Guardar por corrida el elemento LCP, tiempo LCP, desplazamiento acumulado del diseño (CLS), solicitudes y bytes. Si predomina texto, mantener la carga normal. Si la miniatura es LCP en al menos cuatro de cinco cargas de un tamaño, comparar con otras cinco precargando solo la variante correspondiente. Activar precarga solo para el rango probado si la mediana mejora al menos un 10 % y 100 ms, sin duplicar descargas, empeorar CLS ni retrasar la aparición del texto. Son umbrales de decisión del proyecto. Ante resultados ambiguos, conservar la opción inicial. Registrar la decisión por tamaño.

**Temporada.** Mantener [el mecanismo de temporada](../temporadas/README.md), el script inicial, los atributos de temporada, los estilos, `brand-mark`, `site-glow-a` y `site-glow-b`. Mantener NavidadGuirnalda en la navegación posicionada y NavidadNieve solo en la portada con movimiento reducido. Retirar la etiqueta del hero, `hero-badge-dot` y su regla en [navidad.css](../../src/styles/seasonal/navidad.css) al implementar. Mover NavidadFranja tras novedades o, si faltan, tras herramientas. Conservar su comprobación de destinos, el periodo local del 1 de diciembre al 6 de enero inclusive y la ausencia de hueco fuera de temporada. Actualizar entonces el inventario de ganchos de temporada.

**Representaciones.** Conservar el título de página, la canónica, WebSite y WebPage. El ItemList de guías contiene los seis pilares y sus enlaces reales. Las preguntas de FAQPage deben coincidir con las visibles. Revisar que la proyección Markdown conserve el sentido y los destinos de las listas, herramientas, nota aprobada, enlace contado y urgencias, sin controles ficticios ni duplicar las variantes temporales. No añadir al índice de agentes una URL nueva para el centro.

## 8. AdSense y estabilidad de la lectura

[BaseLayout](../../src/layouts/BaseLayout.astro) ya contiene la meta de cuenta. No se crean huecos de anuncios ni se activa publicidad en esta entrega. El rechazo previo por «contenido de bajo valor» da contexto a la nota propia y al seguimiento semanal. No se presume que el rediseño garantice aprobación.

Si el propietario autoriza publicidad en otra entrega, el único emplazamiento candidato es después de todas las preguntas y fuentes, antes del pie. Identificarlo como publicidad y reservar antes de cargar la altura prevista por formato y ancho. No colapsar el hueco durante la lectura si no hay anuncio. En ausencia de publicidad configurada, no reservar espacio.

Excluir de anuncios automáticos la apertura, la transición de búsqueda a lecturas, el panel, las novedades, el índice, la nota, el seguimiento, las urgencias y las zonas de foco. Desactivar superposiciones que tapen contenido o controles. Si no se garantiza la ubicación permitida, excluir la portada de automáticos. Verificar en vista previa con y sin anuncios, respetando el consentimiento vigente.

## 9. Medición y límites

Usar la [línea base](investigacion.md#línea-base) y la [SDD de visitas vinculante](../visitas/SDD.md). El móvil supone el 81 % de los 2.295 clics de Google y el 69 % de las 322 vistas del panel. El 16 % de navegación interna corresponde al sitio completo. Registrar por separado clics y posición de portada en Google, y vistas por ruta cuando estén desglosadas en el panel. «Otros» no equivale a cero. El CTR del 0,27 % de edad corresponde al resultado de Google.

Con 9 vistas de portada en 11 días, dos ventanas de 28 días no permiten extraer conclusiones sobre el rediseño. Anotar estacionalidad y cambios simultáneos. El panel guarda `ref_tipo` y `ref_host` sin ruta de origen. No asignar aperturas de artículos, búsquedas o uso de herramientas a la portada. Si se desea atribución, preparar una solicitud independiente en [cambios de visitas](../visitas/cambios/README.md) y detener esa ampliación hasta que se apruebe. No se añade telemetría.

## 10. Aceptación y evidencias de la futura implementación

| ID | Prueba | Resultado exigido |
|---|---|---|
| P01 | 360 × 740 y 390 × 844 a tamaño normal | Se entienden propósito y búsqueda. Primer título completo a 360 y dos a 390, con acceso superior a herramientas. Si falta espacio, reducir ejemplo y foto antes que tipografía. |
| P02 | 320 px, 768 × 1024, 1366 × 900 y 1440 × 900 | Sin desplazamiento horizontal. En escritorio, selección y cuatro acciones en la primera pantalla. Comprobar marca sin truncar. |
| P03 | Teclado, lector de pantalla, texto al 200 %, claro, oscuro y movimiento reducido | Orden lógico, foco visible sin cubrir, contraste de texto normal de 4,5 a 1 y grande de 3 a 1, controles distinguibles y objetivo táctil de 44 × 44 px. No exigir el mismo corte de pantalla al ampliar. |
| P04 | Abrir búsqueda por botón y atajos, escribir, cerrar y probar error o consulta sin coincidencias | Foco inmediato, salida al índice y retorno al activador al cancelar. Sin scripts, acceso a los enlaces de lectura y temas. |
| P05 | Probar un identificador inexistente, uno sin publicar y una comparativa en la selección. Probar aparte el índice con empates, un tema vacío, catálogo vacío y una publicación de `herramientas` | Cada selección inválida detiene la compilación con el motivo. El índice cuenta una vez cada artículo de los seis temas, excluye `herramientas` y conserva los seis accesos a guías. Sin duplicar selección y novedades. |
| P06 | Días 60 y 61 sin recompilar, publicación posterior, Navidad encendida y apagada, 6 y 7 de enero | Caducidad y reaparición correctas, franja antes del índice solo en temporada. Sin espacio residual ni CLS atribuible al bloque desde el primer pintado. |
| P07 | Comparar el enlace de Luna y Dakota con el listado real y ensayar ambas etiquetas, una sola, ninguna, baja editorial, cero y un artículo | En la base aprobada se leen 11 guías. Una entrada con dos perras suma una. El texto se adapta al total y el enlace lleva al centro. Se mantienen seis grupos y la nota aprobada, sin imagen nueva. |
| P08 | Abrir enlaces directos a cada ancla, completar y reiniciar la lista, recargar y cambiar de semana | Destino correcto sin superposición, estado semanal compatible y acceso inmediato a las 4 señales de urgencia, sin cambios al reiniciar las 10 casillas. Probar clínicas en Costa Rica, otro país y fallo de red. |
| P09 | Verificar solicitudes, LCP, CLS, metadatos, enlaces y proyección Markdown | Evidencias de la decisión de precarga, coherencia de imagen y FAQ, seis pilares y ausencia de rutas inventadas. |
| P10 | Revisar consentimiento, asistente flotante y, si corresponde, previsualización de formatos automáticos | Ningún foco ni acceso urgente cubierto. Constancia del veredicto de AdSense o excepción antes de publicar. |

**Prueba móvil con 3–5 personas cercanas.** Queda abierta la pregunta de quién la coordinará. Cubrir las [tareas del plan](validacion.md#recorridos-a-probar) y preguntar sin dar pistas **«¿Dónde verías las historias de las perras de Gonzalo?»**. Registrar si localizan el bloque, reconocen el enlace y llegan a `/luna-y-dakota`. Si usan otra ruta válida, distinguir el éxito de la tarea del descubrimiento del bloque. Anotar primer toque, retrocesos, ayuda y tiempo aproximado. Investigar si buscan un séptimo grupo. Revisar cualquier fallo de acceso urgente y, si dos personas confunden lista y guía, probar la variante abierta. No extrapolar resultados.

**Pruebas de la futura implementación.** Registrar los resultados de cada paso y respetar la separación de pruebas del [CI](../../.github/workflows/ci.yml).

1. Ejecutar `npm run check` para verificar tipos y diagnósticos de Astro.
2. Ejecutar `npm test`, que incluye las pruebas TypeScript de `tests/agent-readiness/` y [tests/site-search.test.ts](../../tests/site-search.test.ts). Ejecutar también `node --test tests/agent-readiness/*.test.mjs` para cubrir las pruebas de proyección que van por separado.
3. Ejecutar `npx astro build` y después `node tests/agent-readiness/projection-semantic.mjs dist`. La portada debe conservar un único `main#main-content` y, dentro de él, al menos un párrafo editorial de 40 caracteres o más tras normalizar el texto. Verificar que el párrafo se conserva en Markdown.

Adjuntar a la revisión el commit, diferencias de alcance, resultados, verificación de enlaces y anclas, capturas comparables, mediciones y pendientes.

**Reversión.** Ante una regresión grave antes de publicar, detener la entrega. Si ya se publicó, **el dueño decide y autoriza la reversión**. Como `main` despliega a producción, revertir el commit de fusión de la portada mediante un PR de reversión dirigido a `main`. Si el dueño elige la recuperación inmediata en Cloudflare, volver a la versión anterior y reconciliar después `main` para evitar que el siguiente despliegue reintroduzca la regresión. Verificar la versión servida y los accesos principales tras la recuperación.

## 11. Resultado de la revisión

El dueño comunicó el veredicto «Lista para implementar con ajustes menores» sobre el commit `0db4004`. Las precisiones afectan a la selección, la vigencia de novedades, el recuento del índice, las señales, las pruebas y la reversión. La aprobación de la SDD no reemplaza la aprobación de la nota ni autoriza fusionar.
