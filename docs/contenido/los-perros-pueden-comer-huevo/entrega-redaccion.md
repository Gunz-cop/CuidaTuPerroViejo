# Entrega de redacción: artículo del huevo (2026-12-10)

Archivo: `src/content/blog/los-perros-pueden-comer-huevo.mdx`. Redactado desde el brief R2. Sin publicar ni commit.

## Verificación propia

| Sección | Palabras | Objetivo | Desviación |
|---|---|---|---|
| Introducción | 186 | 200 | −7 % |
| ¿Crudo o cocido? | 369 | 420 | −12 % |
| Huevo al agua | 417 | 400 | +4 % |
| Cuánto huevo | ≈ 418 | 400 | +4 % |
| Un huevo para dos perras | 263 | 280 | −6 % |
| ¿No le gustan o algo le pasa? | 349 | 350 | 0 % |
| Cierre y FAQ | ≈ 215 | 250 | −14 % |

Párrafos: media 30 palabras, máximo 44. Muletillas de la guía de tono: 0, contadas con un script propio porque `tono.py` necesita Python. Las palabras se midieron sin enlaces, marcadores ni bibliografía.

`npx astro build` correcto, con las líneas de `src/agent-skills` en LF solo durante la prueba (fallo conocido de este Windows). A 375 px: sin desbordamiento, tabla completa, FAQ plegadas y ningún marcador visible. La portada sale rota porque el archivo aún no existe.

## Pendiente antes de publicar

| Qué | Dónde | Bloquea |
|---|---|---|
| `croquetas-con-huevo-cocido-perro-mayor.webp` | Portada | Sí |
| `huevo-cocido-al-agua-sarten-perro.webp` | Después del paso a paso | Sí |
| `dos-perras-mayores-comen-separadas.webp` | «Platos separados» | Sí |
| Párrafo «Cómo sigue Luna» al día | H2 5 | Sí |
| Auditoría del artículo y enlaces de USDA en navegador | — | Sí |
| Fecha real en `datePublished` | Frontmatter | Sí |
| Foto del huevo crudo, yema y clara, Video 1 y hoja PDF | Marcados en el archivo | No |

Cada hueco lleva un comentario `{/* … */}` con archivo, alt y pie. El lector no lo ve.

## Correcciones tras la auditoría R1 (2026-12-10)

Aplicados el P0, los cinco P1 y los P2, con estas decisiones:

- **P1-2 y P1-5.** El dueño sí dio el motivo del cambio y sí preguntó por el colesterol. Faltaba anotarlo: sus palabras están ahora en el expediente. El texto conserva ambas cosas.
- **P2-5.** Según él, la bajada se frenó, hay altibajos y Luna no ha recuperado todo su peso. Cambian el H2 4 y el cierre, aquí y en el brief.
- **P2-10.** «Pienso» no se añade: el artículo habla siempre de croquetas, la palabra de la casa.
- **P2-12.** La foto real ya tiene nombre de archivo y `alt`. El `alt` de la imagen 2 se ajustará a la imagen final.

Medición nueva: 2.179 palabras sin bibliografía ni marcadores. Secciones: 197, 377, 458, 453, 272, 371 y cierre con FAQ. Párrafos: media 31, máximo 46. Muletillas: 0.

## Retoques tras la auditoría R2 (2026-12-10)

R2: publicable con reservas cuando lleguen las imágenes. Aplicados los cinco P2, incluido el ajuste del brief. Compilación correcta después de aplicarlos. Los cuatro cambios de texto son posteriores a la R2 y no se han vuelto a auditar.

## Imágenes (2026-12-10)

Portada, sartén y platos separados puestos, generados con fal.ai. Sustituyen a los tres huecos que bloqueaban la publicación.

| Imagen | Revisión |
|---|---|
| Portada | Canas en hocico, cejas y párpados: sí. Ojos algo hundidos: sí. Lomo y cuartos traseros de perra mayor: sí. Cuatro patas correctas. Huevo firme y opaco. A 390 px se lee como perra mayor |
| Sartén | Sin perra, a diferencia del prompt del brief: en las primeras versiones parecía joven y distraía del gesto. Yema seca y firme, cantidad de un huevo, fuego apagado, manos correctas |
| Platos separados | Puerta cerrada legible en móvil. Dos perras distintas, una delgada y otra robusta de manto negro. Recortada para que la pared llegue casi al borde |

`npx astro build` correcto. A 375 px las tres cargan sin desbordar. Los alts y pies dicen «Ilustración» para que nadie las tome por Luna y Dakota. Las imágenes no han pasado por auditoría externa.

Sigue pendiente: visto bueno del dueño, «Cómo sigue Luna» y la fecha.

## Fotos reales del dueño (2026-12-11)

Sustituyen a la portada y a la sartén generadas, cuyos originales siguen en `originales/`. La puerta cerrada generada se queda: enseña la solución, y no hay foto de eso.

| Imagen | Origen | Dónde |
|---|---|---|
| `luna-come-croquetas-huevo-cocido.webp` (y `-400`) | IMG_0143 | Portada |
| `huevo-recien-echado-agua-sarten.webp` | IMG_0120 | Paso a paso |
| `huevo-cocido-aplastado-sarten.webp` | IMG_0128 | Paso a paso |
| `croquetas-mezcladas-huevo-cocido.webp` | IMG_0138 | Paso a paso |
| `reparto-huevo-dos-platos.webp` | IMG_0132 | «Justo no es lo mismo que igual» |
| `dakota-espera-luna-come.webp` | IMG_0157 | «Platos separados» |
| `dakota-repasa-plato-luna.webp` | IMG_0161 | «Cómo sigue Luna» |

Cambios de texto: introducción, reparto y «Cómo sigue Luna» cuentan ya la mañana del 11 de diciembre. Son posteriores a la R2 y no se han auditado. Compilación correcta; a 375 px cargan las ocho imágenes sin desbordar.

El dueño confirmó el 2026-12-11 que Luna se terminó sola el plato con más huevo.

**Video 1 puesto (2026-12-11).** 55 s, 720 × 900 (4:5), H.264 y AAC, con subtítulos, póster y transcripción. Tomas: IMG_0144, 0131, 0139, 0146 y 0162, sin su sonido original. Montado en local; a fal.ai solo se envió el guion. Cambios frente al brief: formato vertical, porque así se grabó, y guion ajustado a lo que se ve (se desmenuza antes de apagar). Nadie ha escuchado todavía la voz montada.

El dueño vio y aprobó el video el 2026-12-11, y confirmó la fecha. Para el próximo video pide una voz masculina e ir alternando voces.

**R3 (2026-12-11): publicable con reservas**, sin hallazgos P0 ni P1. Aplicados los P2-1 a P2-4 en el texto y el P2-5 en el video (el rótulo 4 dice ahora «Hasta que esté firme»). P2-6, ilustración de los cuartos separados: se mantiene como apoyo secundario. El dueño autorizó publicar si pasaba la auditoría.
