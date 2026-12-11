# Auditoría del artículo «¿Los perros pueden comer huevo?»: ronda 3 de 3 (última)

- **Fecha:** 2026-12-11.
- **Documento:** `src/content/blog/los-perros-pueden-comer-huevo.mdx` (sin commit), SHA-256 `1b0eae473ab480daa5c88f059038a4d621a3e29dd77c7e71146d6fc3d9251f8a`. Brief y expediente: `briefings/briefing-los-perros-pueden-comer-huevo.md` y `docs/experiencias/luna-huevo-croquetas-2026-12-10/README.md`.
- **Alcance:** cambios posteriores a la R2: portada y siete fotos reales, ilustración de cuartos separados, video con `.vtt`, póster, pie y transcripción, y los textos nuevos (introducción, frase tras el video, reparto, «Platos separados», «Cómo sigue Luna»). Reabrí las fuentes de más riesgo. No edité nada salvo este informe.

## Veredicto

**Publicable con reservas.** No hay P0 ni P1. Hay seis P2 (retoques de una frase o un `alt`) y cinco P3 opcionales. Nada bloquea. Como es la tercera ronda, conviene aplicar los P2 en una sesión de corrección aparte y publicar sin otra ronda: ninguno toca seguridad ni fuentes.

## Reservas de la R2

Las cinco de la R2 siguen resueltas: la línea de «croquetas» (72), el colesterol (173), «le cuesta mantener el peso» (247), «lee antes la parte de cantidades» (26) y el brief alineado. No se reintrodujo nada.

## Hallazgos

### P2 (corregir antes de publicar, sin bloquear)

**P2-1. Línea 8, `heroImageAlt`.** «una beagle mayor de cabeza canosa». En la foto la cabeza es marrón y oscura; solo el hocico y la barbilla son blancos. La cabeza canosa no se ve. *Corrección:* «Fotografía de Luna, una beagle mayor de hocico blanco, comiendo croquetas mezcladas con huevo cocido».

**P2-2. Línea 24.** «Por eso pasamos al cocido. Las fotos son de esa primera mañana.» Tras hablar del huevo crudo, «esa primera mañana» puede leerse como la del crudo. Las fotos y el video son del cocido, 11 de diciembre. *Corrección:* «Las fotos y el video son de la primera mañana con huevo cocido.»

**P2-3. Líneas 203 a 213, «Platos separados, de verdad».** El expediente no dice que la casa sirva en cuartos distintos con la puerta cerrada. Las fotos muestran a las dos en la misma terraza y el dueño supo quién comió qué ese día (confirmó que Luna se terminó el plato con más huevo). Los títulos y «Lo más claro es…» pueden leerse como práctica de la casa. «Es imposible saber quién comió qué» es una generalización que el propio día contradice. *Corrección:* dejar claro que es un consejo, no lo que hicieron: «Lo más claro sería servir…», y cambiar «imposible» por «difícil». Si el dueño sí lo hace, registrarlo en el expediente.

**P2-4. Línea 98.** «En el video lo desmenuzo antes de apagar el fuego.» El video lo desmenuza cuando la yema aún está líquida y sigue cociendo (lo comprobé fotograma a fotograma: a los 21 s la yema está entera y naranja; a los 28 s ya son migas firmes). La lista (paso 3) manda esperar a que esté firme antes de partirlo. La frase no distingue las dos secuencias. *Corrección:* «En el video lo desmenuzo cuando la clara cuajó y la yema aún está líquida, y lo sigo cociendo hasta que no queda nada líquido. También vale hacerlo así.»

**P2-5. Video, rótulo «4. Clara y yema firmes» (hacia los 24 a 26 s).** Aparece mientras aún hay una mancha de yema naranja y húmeda; la firmeza se ve de verdad hacia los 28 s. El audio dice «sigue cocinándolo hasta que…», así que la locución es correcta, pero el rótulo la anticipa. Seguridad: el video no muestra cuánto tiempo pasa (hay cortes); el texto sí sostiene «no debe quedar nada líquido». *Corrección (re-edición, opcional):* mover el rótulo 3 s o cambiarlo a «4. Cocina hasta que esté firme».

**P2-6. Ilustración `dos-perras-mayores-comen-separadas.webp` (líneas 212 a 213).** Las dos perras de la ilustración no se leen como mayores a 390 px: caras con poco blanco, mirada y postura de adulto. Lo exige la dirección visual (requisito senior verificable, en todo recurso). Además, la separación depende de una puerta lateral y un pilar; la segunda estancia parece abierta al mismo espacio. No hay patología inventada ni datos personales. *Decisión del dueño:* regenerar con canas visibles en hocico y cejas, o aceptarla como apoyo secundario con el pie «Ilustración» ya presente. La puerta cerrada sí es legible como idea.

### P3 (mejoras menores, opcionales)

1. **Línea 111.** «minuto y medio después»: el expediente solo dice que IMG_0120 a 0128 caen entre las 10:18 y las 10:19. Cambiar por «poco después» o confirmar con el dueño.
2. **Línea 249.** «Después llegó Dakota a repasarlo, por si quedaba algo»: el motivo es una suposición escrita como hecho. Sugerencia: «a repasarlo, como si quedara algo».
3. **Tabla (líneas 144 a 150).** Los kcal entre paréntesis son el tope del 10 % (10 % de 1,0 y 1,4 veces la RER; lo recalculé: coinciden), no las kcal de la fracción (un cuarto de huevo son 20 kcal, no 23). La nota dice «máximo» y «redondeado hacia abajo», pero un lector atento puede dudar. Añadir en el encabezado «(tope de kcal al día)».
4. **Video.** Los primeros 8 s muestran a un perro comiendo con ganas mientras la voz dice «¿huele las croquetas y se va?». El póster lleva grabado el rótulo «2. Sin cáscara ni aceite», que no es el primer paso. No dañan; son detalles de montaje.
5. **Longitud.** `metricas.mjs` da NO APTO por lo de siempre (cuenta transcripción, pies de foto y bibliografía y no interpreta la tabla de fuentes). Mi conteo de prosa, sin pies, transcripción ni bibliografía y con las FAQ: unas 2.440 palabras (contrato 1.955 a 2.645). Por sección: introducción 190 (−5 %), crudo o cocido 381 (−9 %), huevo al agua 489 (+22 %), cuánto 449 (+12 %), dos perras 273 (−2 %), no le gustan 422 (+20 %), cierre con FAQ 240 (−4 %). Dos secciones superan el ±15 % por lo añadido (lista y video en una, «Cómo sigue Luna» en otra). Con pies de foto crecen más (568 y 462). El total cumple. La redundancia entre video, transcripción, lista y «Si lo haces de otra forma» se justifica por la decisión del dueño; no se recorta.

## Lo que funciona (no tocar al corregir)

- **«Cómo sigue Luna»:** conserva el límite honesto («seguimos sin saber…», «una mañana buena no explica…») y declara el posible sesgo del polvillo del fondo («Puede que eso también le gustara»). Los hechos coinciden con el expediente: 11 de diciembre, plato con más huevo de Luna, tarro acabado.
- **Introducción:** declara que es experiencia en casa y no un caso clínico; remite a la parte de cantidades. Ningún dato nuevo.
- **Reparto entre las dos perras:** «un poco para Dakota y el resto para Luna» coincide con la decisión del expediente; el consejo de separar clara y yema va condicionado al veterinario.
- **Seguridad de la cocción:** texto, lista, transcripción, `.vtt` y fotogramas coinciden en lo esencial: agua sin sal, sin aceite, utensilio de plástico negro (se ve en el video; en la foto de la línea 110 es un mango metálico, que no contradice nada), apagar el fuego, enfriar. «No debe quedar nada líquido» y la advertencia de consultar al veterinario están en el video.
- **Alertas y marcadores:** los tres marcadores `{/* … */}` (huevo crudo, yema y clara, hoja PDF) son comentarios JSX y no se renderizan. El artículo no promete ninguno de esos extras ni enlaza el PDF.

## Imágenes y video

| Recurso | Qué se ve | `alt` y pie |
|---|---|---|
| Portada | Beagle de hocico blanco comiendo croquetas con huevo en plato metálico; sin placa | `alt` falla en «cabeza canosa» (P2-1). Pie correcto |
| Huevo recién echado | Clara a medio cuajar, yema entera | Correctos |
| Huevo desmenuzado | Migas de clara y yema; mango metálico | «Mismo huevo» correcto; «minuto y medio» no consta (P3-1) |
| Croquetas mezcladas | Croquetas con trozos de clara y yema | Correctos |
| Dos platos | El de la derecha lleva más huevo | Correctos; coincide con la confirmación del dueño (plato de Luna) |
| Dakota espera | Dakota sentada (collar sin placa legible), Luna comiendo de lado | Correctos |
| Dakota repasa | Dakota lame el plato; collar sin placa legible; reflejo claro en el fondo | Correctos |
| Ilustración | Dos beagles en cuartos distintos | Ver P2-6 |

- **Datos personales:** ninguna placa legible en las fotos ni en el video; los `.webp` no llevan EXIF ni XMP; el `.mp4` no lleva metadatos de ubicación. El póster y el video incluyen el rótulo «cuidatuperroviejo.com», no datos personales.
- **Video:** 54,9 s, 720 × 900, H.264 y AAC mono, un solo track de subtítulos en español por defecto. Coincide con el pie («55 segundos», «solo la voz generada con IA», «Salen Luna y Dakota»). A 390 px mide unos 490 px de alto (máximo 480 px de ancho), muy por debajo del límite de 900 px. Transcripción del artículo y `.vtt` coinciden palabra por palabra. Sincronía entre voz y escenas comprobada con las líneas del `.vtt`: «apaga el fuego» (31 s) coincide con el giro de la perilla, la mezcla con las croquetas va a continuación.

## Fuentes reabiertas en esta ronda

| Fuente | Resultado |
|---|---|
| Lenz et al. 2009, PMC2684052 | 6 de 42 con dieta cruda y 0 de 49 sin ella; el huevo crudo se asoció (OR 7,5, IC 1,3 a 44,6; pocos positivos). El texto lo plantea con cautela y con el matiz de la carne cruda. Correcto |
| FDA, seguridad del huevo | Cocinar hasta yema y clara firmes; 2 h (1 h por encima de 90 °F); platos con huevo 3 a 4 días en refrigeración. Correcto |
| USDA 173424 (por la API) | Huevo duro, 155 kcal por 100 g y 50 g por huevo grande: 78 kcal. Correcto |
| Tabla de cantidades | Recalculada: los topes son el 10 % de 1,0 y 1,4 veces la RER (70 × kg^0,75) y las fracciones están bien redondeadas hacia abajo |

## Lo que no pude comprobar

- **El audio.** No puedo oírlo. Sé que existe, que su volumen es razonable (media −17,8 dB, pico −1,4 dB) y que el `.vtt` y la transcripción coinciden entre sí. No sé si la voz suena bien, si lee el guion tal cual ni si pronuncia bien «desmenúzalo». El dueño aprobó el video; sigue pendiente que alguien lo escuche en una pasada final.
- **Leonard 2011:** PubMed bloqueó la consulta (muro de cookies) y Europe PMC dio 404. Queda como lo verificó la R1.
- **AAHA 2023 (signos de enfermedad crónica) y AAHA 2021 (fórmulas):** 403 desde mi acceso. Las fórmulas las recalculé; el texto de las guías no lo reabrí.
- **Páginas USDA de la interfaz (`fdc.nal.usda.gov/food-details/...`):** el servidor devuelve 404 a mi lector, que no ejecuta JavaScript, aunque la API sí responde. Hay que abrirlas en un navegador antes de publicar (ya constaba en la entrega).
- **Hill's, ASPCA, Merck, WSAVA, Evenepoel y Houpt:** sin cambios de texto desde la R1; no los reabrí.
- **Compilación y vistas a 390 y 1366 px:** no las repetí.
- **Identidad de los perros en las fotos:** la tomo del expediente, sin contrastar con otra fuente.

## Instrucción para la sesión que corrija

Aplicar P2-1 a P2-4 en el `.mdx` (cuatro frases y un `alt`). P2-5 y P2-6 son decisiones del dueño: re-editar el rótulo del video y regenerar o aceptar la ilustración. Los P3 son opcionales. Tras corregir, compilar con `npx astro build` y abrir las páginas USDA en navegador. No abrir una cuarta ronda: este documento ya agotó las tres.
