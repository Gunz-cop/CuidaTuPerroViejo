# Auditoría R3 del artículo «¿Por qué mi perro tiembla?»

- **Documento auditado:** `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx`, commit `ee9616c` (2026-11-30). Las líneas citadas son las de ese commit.
- **Contrato:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md` v2.1, con las notas de producción del 2026-11-30.
- **Ronda:** R3, **la última** (máximo 3). Si no pasara, el documento se detendría y volvería al propietario.
- **Auditor:** sesión independiente. No redacté ni corregí el artículo y no lo he modificado. Solo añado este informe y sus capturas.
- **Fecha:** 2026-11-30.
- **Alcance:** cambios desde la R2 (`git diff b19af7b ee9616c`); estado de los 7 hallazgos de la R2 y de los 2 de la R1 que la R2 dejó abiertos (P1-7) o parciales (P2-5); hechos de Luna y Dakota frente al expediente; el video real de Luna (29 fotogramas, 1 por segundo, metadatos, póster); el PDF (texto con `pdftotext -layout`, página renderizada y prueba de la fuente HTML en Carta); `npx astro build`; página servida desde `dist/client` con Playwright (Chromium) a 390 y 1366 px, en claro y oscuro. **Todo es validación local**: no comprobé ninguna URL pública.
- **Decisiones del propietario del 2026-11-30 que tomo como resueltas y no reabro:** (1) el video «dormido» mantiene «consulta pronto con tu veterinario»; (2) la portada se acepta tal cual (solo se corrigió el `alt`); (3) el clip de caricias se retira y el video real de Luna comiendo de pie, en el H2 3, cumple la promesa de la introducción; (4) beagle macho en las ilustraciones, con `alt` en masculino; (5) videos narrados aprobados tras escucharlos; (6) el PDF lo pidió el propietario.

## Veredicto

**PUBLICABLE CON RESERVAS.** No queda ningún hallazgo P0 ni P1 abierto. Las reservas no bloquean la fusión: son cuatro retoques P3 opcionales del texto y dos registros por actualizar. Además, la visibilidad del temblor en el video real la garantiza el propietario, no esta auditoría (ver «Video real de Luna»).

Los dos planos:

- **Mecánico.** El build pasa (código 0). La extensión está en rango: 4.506 palabras con mi contador, sin transcripciones. No hay párrafos de más de 50 palabras. `tono.py` da 0 muletillas. Los 9 enlaces internos existen en `dist/client` y el ancla funciona. Los tres videos cargan y se reproducen en los cuatro escenarios. Los dos narrados muestran subtítulos. Las tres imágenes decodifican. No hay scroll horizontal, y los 10 `<details>` empiezan cerrados. `metricas.mjs` sigue dando «NO APTO» por los mismos artefactos del script que ya explicó la R2 (M1), no por defectos del artículo.
- **Manual.** Los 7 hallazgos de la R2 están resueltos: 5 con cambios en el texto o en el PDF y 2 por decisión del propietario. Los dos de la R1 que seguían abiertos también están resueltos. El video real de Luna corresponde a su pie, no expone a personas ni datos privados, y no introduce ningún diagnóstico implícito. No encontré invenciones nuevas.

Recuento nuevo: **0 P0 · 0 P1 · 0 P2 · 6 P3** (4 del texto y 2 de registro).

## Estado de los hallazgos anteriores

### R1 que la R2 dejó abiertos o parciales

| R1 | Estado | Evidencia en `ee9616c` |
|---|---|---|
| P1-7 Videos de Luna prometidos (l. 19) | ✅ Resuelto (decisión del propietario 3) | El H2 3 (l. 141–146) tiene un `<figure>` con un video real: «Video real de Luna, 11 años, comiendo de pie el 30 de noviembre de 2026…». Ya no queda ningún marcador `{/* VIDEO … */}`. La frase de la l. 19 tiene ahora a qué referirse. Queda un matiz de número: ver R3-P3-1 |
| P2-5 Desvíos de hechos (frase del cierre) | ✅ Resuelto | L. 403: «Comiendo de pie y con la comida de la mesa, se le pasa cuando la situación cambia». Coincide con el expediente: la situación 2 dice que se le pasa al caminar, y la aclaración 1 que deja de temblar cuando terminan de comer. Ya no generaliza a las caricias. Es mejor que la frase que propuso la R2 |

### R2

| R2 | Estado | Evidencia en `ee9616c` |
|---|---|---|
| P1-1 Urgencia incoherente | ✅ Resuelto en el texto + decisión del propietario 1 sobre el video | L. 233: «Si las notas, llama al veterinario ahora». L. 445 (FAQ 2): «Si está decaído, llama ahora». L. 461 (FAQ 6): «…o si despierta desorientado, llama al veterinario ahora». El video «dormido», su cue 7 del VTT y la transcripción (l. 258) siguen diciendo «consulta pronto», por decisión expresa del propietario. Busqué «hoy», «pronto», «no esperes» y «urgente» en todo el `.mdx`. El único «hoy» que queda (FAQ 1, l. 441) es para «no come y tiembla», que no es una señal de la caja de peligro, y la misma respuesta añade «Si además está decaído o vomita, no esperes». Es coherente |
| P1-2 Portada senior | ✅ Resuelto (decisión del propietario 2) | `heroImageAlt` (l. 8): «…de hocico canoso…». Ya no dice «de cara blanca». La imagen no cambia |
| P2-1 Cierre «fuera del sueño» | ✅ Resuelto | Ver P2-5 de la R1 |
| P2-2 «Desde cuándo pasa cada una» | ✅ Resuelto | L. 323: «Las cinco situaciones en que tiembla y, en cuatro de ellas, desde cuándo pasa». Coincide con la cronología del expediente: la situación 4 está «sin fecha» |
| P2-3 PDF frente a caja de peligro | ✅ Resuelto | La caja del PDF dice «está decaído o no responde como siempre» y cierra con «No esperes a rellenar la hoja. Si no estás seguro, llama». La fila de ejemplo dice «21 nov 2026, 9:03 p. m.» y pone «No consta» en las tres celdas. La l. 374 dice «una fila de ejemplo y siete para rellenar», y lo comprobé: son 7 filas `<tr>` vacías. El PDF publicado sigue en A4 (ver R3-P3-5) |
| P2-4 `alt` de la imagen 3 | ✅ Resuelto | L. 197: «…mientras su cuidador, sentado a su lado, anota en una libreta». Abrí la imagen: el cuidador está sentado en la cama, junto al perro, y escribe. Es fiel. La manta del video «dormido» se mantiene; ya estaba aceptada |
| P2-5 Contrato y registros | 🟡 Mayormente resuelto | El §11 del brief tiene ya las filas de los dos videos narrados y del PDF («Creados»/«Creada»). `uso-fal-ai.md` registra la escucha del propietario. El §9.3 del brief recoge la retirada del clip de caricias. **Pero** las filas del §11 sobre los clips de Luna (l. 417–418) siguen diciendo «Planificado» y «Pendiente (D4)». D4 y D5 siguen como pendientes (l. 428–429), y la §2 y la producción (l. 81, 187–189) siguen describiendo el clip de caricias en el H2 1. Ver R3-P3-6. No afecta a la página publicada |

Recuento: **R2: 7 de 7 resueltos** (1 con un resto de registro, que paso a P3). **R1: los 2 pendientes, resueltos.**

## Hallazgos nuevos

Ninguno es P0, P1 ni P2. Todos son P3: retoques opcionales que no bloquean la fusión. Los dejo con su corrección exacta por si el propietario quiere aplicarlos en la misma pasada.

**R3-P3-1. «Los videos de Luna», en plural, para un solo video (l. 19).** La página tiene un video de Luna, aunque está hecho con dos tomas. Los otros dos videos dicen «no es Luna». La frase no es falsa, porque el video une dos clips, pero el plural sobra. **Corregir (opcional):** «El video de Luna es real y se identifica en su pie».

**R3-P3-2. «29 segundos» en el pie, y el reproductor muestra «0:28» (l. 145).** El archivo dura 28,6 s. Redondear da 29, pero el control nativo trunca y muestra 0:28 (captura `luna-video-390-light.png`). **Corregir (opcional):** «(28 segundos, sin sonido)».

**R3-P3-3. El video de Luna queda después del párrafo de Dakota (l. 139–146).** El video va justo detrás de «Dakota tiene un año más, sobrepeso y una displasia de cadera diagnosticada…». El pie identifica a Luna y la l. 157 dice «No sabemos cuál es el caso de Luna», así que no hay diagnóstico implícito. Pero el video ilustra lo que describen las l. 135–137 (tensa, sacudidas, «se le pasa al caminar»). Ponerlo ahí evita leerlo junto a la displasia de otra perra. **Corregir (opcional):** mover el `<figure>` (l. 141–146) para que quede entre la l. 137 y la l. 139.

**R3-P3-4. Línea en blanco doble donde estaba el marcador del H2 1 (l. 78–79).** No se ve en la página, porque MDX la ignora. **Corregir (opcional):** borrar una de las dos líneas.

**R3-P3-5. El PDF publicado sigue en A4.** La entrega de la R2 dice «Probado también en Carta apaisado: cabe en 1 página». Lo comprobé: la **fuente HTML** impresa en Carta apaisado con los mismos márgenes cabe en 1 página. Pero el PDF publicado es A4 (841,92 × 594,96 pt). En una impresora con papel Carta (México, Costa Rica, Chile) habrá que elegir «ajustar a la página». No es un error: la R2 solo pedía valorarlo. **Corregir (opcional):** publicar también una versión Carta, o cambiar a `@page { size: letter landscape }`, porque el contenido cabe en las dos hojas.

**R3-P3-6. Registros desactualizados (no afectan a la página).**
- Brief, §11, l. 417–418: la fila «Clip real de caricias … Planificado» debe decir «**Retirado** por decisión del propietario (2026-11-30)». La fila «Clip real comiendo de pie … Pendiente (D4)» debe decir «**Publicado** en el H2 3: `luna-tiembla-comiendo.mp4`, 1280 × 720, 28,6 s, sin audio, con póster». Hay que marcar D4 como recibido y D5 como sin objeto (l. 428–429), y en la l. 81 y las l. 187–189, anotar que el clip de caricias no se usa.
- Expediente `docs/experiencias/luna-temblor-patas-2026-11-21/README.md`: la cabecera dice «Falta solo la autorización de uso de los videos», pero la autorización ya consta como concedida en «Pendiente». Además, la tabla de videos no dice cuál se publicó. Hay que añadir: «video-03 + video-04 unidos y publicados en el H2 3 del artículo el 2026-11-30».

## Hechos de Luna y Dakota frente al expediente

Repasé las frases cambiadas desde la R2 y las que la R2 había marcado (l. 319 y 399 de entonces). Las demás ya estaban verificadas en la R2 y no han cambiado (comparé el diff).

| Línea | Hecho | Expediente |
|---|---|---|
| 19 | «Los videos de Luna son reales y se identifican en su pie» | ✅ Hay un video real identificado en su pie (matiz del plural: R3-P3-1) |
| 145 | 11 años; 30 nov 2026; comiendo de pie; sin sonido; de lado y luego las patas traseras de cerca | ✅ Nacida en 2015. Video-03 (IMG_6379, 9:48) y video-04 (IMG_6381, 9:49) del 2026-11-30. `ffprobe`: solo pista de video, sin audio. Los fotogramas confirman el orden |
| 233, 445, 461 | Pautas de urgencia (no son hechos de Luna) | ✅ Coherentes con la caja de peligro |
| 323 | Cinco situaciones; en cuatro, desde cuándo pasa | ✅ Cronología: la situación 4 está «sin fecha» |
| 374 | El PDF tiene una fila de ejemplo y siete para rellenar | ✅ Contado en la fuente y en la página renderizada |
| 403 | Comiendo de pie y con la comida de la mesa, se le pasa cuando cambia la situación | ✅ Situación 2 y aclaración 1 |

**Diagnóstico implícito de Luna:** no encontré ninguno. El pie del video describe lo que se ve y no interpreta: no dice «temblor postural», ni «de patas traseras de perro mayor», ni «normal». El texto que lo rodea mantiene las salvaguardas de la R2: «No sabemos cuál es el caso de Luna» (l. 157), «No sabemos qué es lo de Luna» (l. 222) y «No sabemos qué tiene» (l. 409). El único riesgo de lectura es que el video está junto a la displasia de Dakota (R3-P3-3, P3).

## Recursos nuevos o cambiados

### Video real de Luna, `luna-tiembla-comiendo.mp4` (H2 3, l. 141–146)

| Comprobación | Resultado |
|---|---|
| Archivo | H.264, 1280 × 720, 30 fps, 28,6 s, 3,8 MB, **sin pista de audio** ✅ |
| Metadatos | Solo `major_brand`, `minor_version`, `compatible_brands` y `encoder=Lavf60.16.100`. **Sin GPS, sin fecha de creación y sin modelo de móvil** ✅. Las copias del expediente (`video-03` y `video-04`) están igual de limpias |
| Contenido (29 fotogramas, 1 por segundo) | 0–14 s: Luna de pie, de lado, comiendo de un plato metálico en el suelo, junto a una reja verde y un muro blanco; hay otro plato y una pelota de tenis. Hacia los 5 s pasa la cola negra de un gato por delante, como anota el expediente. Hacia los 9 s levanta la cabeza y vuelve a comer. 15–27 s: plano de cerca, desde atrás y de lado, de los cuartos traseros y la cola. Al final (≈ 28 s) Luna se aparta caminando. **El pie («primero de lado y después de cerca, las patas traseras») coincide con lo que se ve** ✅ |
| Datos privados | **No aparece ninguna persona** (ni pies, ni manos, ni reflejos), ni números, rótulos, matrículas, fachadas o vistas de calle. Solo se ven el piso de cerámica, la reja, el muro y, en el segundo plano, una barandilla al fondo, sin nada identificable ✅ |
| Póster | `luna-tiembla-comiendo-poster.webp`, 1280 × 720. Es un fotograma del plano lateral con Luna entera ✅ |
| Visibilidad del temblor | **No verificable por fotogramas.** La cámara va en mano y la amplitud del temblor no se aprecia en imágenes fijas, como ya admite la entrega. El pie **no promete** ver el temblor: describe el contexto y los planos, que es justo lo que el brief (§11, l. 417) pide si el temblor no se ve con claridad. La visibilidad la garantiza el propietario, que grabó el video para mostrarlo. **Es la reserva principal del veredicto**. Recomiendo que el propietario lo mire una vez en el móvil, en la página ya publicada |
| Coherencia con el H2 3 | Ilustra las l. 135–137: plato en el suelo, de pie, patas traseras, y al final se pone a caminar. Está colocado detrás del párrafo de Dakota (R3-P3-3) |
| Atributos | `controls muted playsinline preload="metadata"`, póster, `width`/`height`. Sin `<track>`: no hace falta, porque no hay audio, y el pie da la alternativa textual ✅ |
| Proyección Markdown (`agent-content`) | El pie aparece en `article--por-que-tiembla-mi-perro-viejo.md` ✅ |

### PDF `public/descargas/hoja-registro-temblores-perros.pdf`

- 1 página, A4 apaisado, 39 KB, fuentes DejaVu incrustadas y texto seleccionable. Renderizado a 80 ppp: cabe sin cortes y se lee bien.
- **Caja de alarma frente a la `AlertBox danger` (l. 305–315):** tiene las mismas siete señales, agrupadas en seis líneas («no puede caminar, se cae o no para de temblar» junta dos ítems del artículo). Lleva el mismo título, «Llama al veterinario ahora si tiembla y además…», y el mismo cierre, «Si no estás seguro, llama». Solo omite los paréntesis de fuente (PDSA, Plessas), lo cual es aceptable en una hoja para imprimir ✅.
- Fila de ejemplo con año y «No consta» ✅. Columnas: las 7 de la tabla del artículo más «¿Video?» ✅. Pie con «el diagnóstico lo hace tu veterinario» y la ruta real de la guía ✅.
- Enlace (l. 374): atributo `download` presente. El objetivo táctil mide 52 px de alto a 390 px. El archivo está en `dist/client/descargas/` ✅.
- Formato Carta: ver R3-P3-5.

### Líneas cambiadas desde la R2

Son 11 hunks: frontmatter l. 8, l. 78–79, l. 141–146, 197, 233, 323, 374 y 403, y FAQ 2 y 6. Todos están revisados arriba. No hay hechos nuevos de Luna fuera del pie del video, ni fuentes nuevas, ni instrucciones del brief filtradas: busqué «brief», «redactor», «fuente N», corchetes y comentarios MDX, y no queda ninguno.

## Mediciones

### Volumen

Mi contador excluye el frontmatter, los imports, los comentarios, las etiquetas, los `alt`, el cuadro de fuentes y los `<details>`. Sobre `b19af7b` (la base de la R2) da 4.463 palabras, frente a las 4.523 de la R2. Cuenta un 1,3 % menos que el de la R2, pero la diferencia entre rondas es comparable (+43 palabras, casi todas del pie del video).

| Sección | R3 | Target |
|---|---|---|
| Introducción | 319 | 350 |
| H2 1 Qué es un temblor | 477 | 550 |
| H2 2 Frío, emoción y miedo | 641 | 650 |
| H2 3 Patas traseras | 647 | 700 |
| H2 4 Cuando duerme | 507 | 550 |
| H2 5 Señales de alarma | 562 | 550 |
| H2 6 Qué hacer | 671 | 650 |
| Cierre + FAQ | 243 + 439 = 682 | 800 (−15 %, excepción ya aceptada en la R1) |
| **Total** | **4.506** | 4.100–5.500 ✅ |

Transcripciones plegadas: 71 y 94 palabras. No las cuento como texto útil.

`metricas.mjs` da 4.592 palabras y «NO APTO», con 4 bloqueos: el H2 4 a +16 %, el H2 6 a +32 %, el cierre a +29 % y «tabla de fuentes ausente». Es el **mismo artefacto M1** que documentó la R2: el script suma las transcripciones de los `<details>`, el cuadro de fuentes y los tokens JSX de la FAQ, y no lee los identificadores `F#` del brief. No es un defecto del artículo. Sigue pendiente, en una tarea aparte, excluir los `<details>` del recuento del script.

### Densidad, formato y tono

| Métrica | Valor | Umbral |
|---|---|---|
| Media / mediana de palabras por párrafo | 28,8 / 29 (103 párrafos) | 30–40 (aceptable) ✅ |
| Párrafos de más de 50 palabras | 0 (máximo 46) | < 10 % ✅ |
| H2 / H3 | 7 / 25 | ✅ |
| `tono.py` | 0 muletillas, 0,0 por cada 1000 | ≤ 3 ✅ |
| Usted / voseo / «remedios caseros» en el cuerpo | 0 / 0 / 0 | ✅ |
| `<h1>` en la página | 1 | ✅ |
| `<details>` abiertos al cargar | 0 de 10 | ✅ |

### Componentes, enlaces, frontmatter y build

| Control | Resultado |
|---|---|
| `AlertBox` | `info` (l. 35), `danger` (l. 305) y `warning` (l. 395), más el cuadro de fuentes (l. 421) ✅ |
| `FAQ` | 7 preguntas ✅ |
| `TablaApilable` | Sin cambios desde la R2 ✅ |
| Videos | 3 `<figure>`: Luna (H2 3), «dormido» (H2 4) y «cómo grabar» (H2 6) ✅ |
| Enlaces internos | Los 9 existen en `dist/client` ✅. El ancla `#señales-de-alarma-cuándo-el-temblor-es-urgente` funciona ✅ |
| Frontmatter | Solo cambia `heroImageAlt`. `metaDescription` de 156 caracteres. `status: "Publicado"` y `datePublished: 2026-11-30` ✅ |
| `npx astro build` | Código 0. Solo avisos del entorno (proxy y bindings de IA) ✅ |

### Navegador (Playwright, Chromium, `dist/client` servido con `python3 -m http.server`)

| Escenario | Video de Luna | Video «dormido» | Video «cómo grabar» | Imágenes | Scroll horizontal | `<details>` abiertos |
|---|---|---|---|---|---|---|
| 390 claro | `readyState` 4, se reproduce (2,51 s), 28,6 s, figura de 331 px | 4, se reproduce, pista `showing`, cue visible | 4, se reproduce, pista `showing`, cue «Si tu perro mayor tiembla…» | 3/3 decodifican (219/200/200 px) | No (390 = 390) | 0/10 |
| 390 oscuro | Ídem | Ídem | Ídem | Ídem | No | 0/10 |
| 1366 claro | Ídem, figura de 451 px | Ídem | Ídem | 3/3 (558/383/383 px) | No (1366 = 1366) | 0/10 |
| 1366 oscuro | Ídem | Ídem | Ídem | Ídem | No | 0/10 |

- En el video «dormido», a los 2,48 s no había ningún cue activo porque caía entre los cues 1 (0,5–2,4 s) y 2 (2,9–7,0 s). Al reproducirlo más adelante, el cue aparece («Los perros se mueven al soñar.»). No es un hallazgo.
- En modo oscuro, el pie del video de Luna se lee bien: `rgb(173,207,182)` sobre `rgb(18,20,18)`.
- El único error de consola es un 404 de `/api/feedback?slug=…`. Es un endpoint del Worker que el servidor estático no tiene, no un defecto del artículo.
- `python3 -m http.server` no admite `Range`; Cloudflare sí. Hay que comprobarlo tras desplegar (ver abajo).
- Capturas del video de Luna: `capturas-auditoria-r3/luna-video-{390,1366}-{light,dark}.png`. Todas las figuras están por debajo de 900 px de alto en móvil.

### Fuentes

No hay fuentes ni afirmaciones atribuidas nuevas desde la R2. Las diez siguen en su H2, con la autoría, el año y la URL que verificaron la R1 y la R2.

## Qué queda antes de fusionar en `main`

Recuerda: **fusionar en `main` despliega a producción** (Cloudflare Workers Builds). La fusión la autoriza el propietario.

1. **Opcional, antes de fusionar:** aplicar los P3 del texto (R3-P3-1 a R3-P3-4, unos minutos) y, si se quiere, la versión Carta del PDF (R3-P3-5). Si se aplican, basta un `npx astro build` y un repaso del diff. No hace falta otra auditoría: son cambios de presentación de la vía exprés.
2. **Recomendado, en el mismo PR o justo después:** actualizar los registros (R3-P3-6): §11 y D4/D5 del brief, y la cabecera y la tabla de videos del expediente.
3. **Autorización del propietario** para fusionar en `main`.
4. **Después del despliegue, verificar la URL pública** `https://cuidatuperroviejo.com/salud-perros-mayores/por-que-tiembla-mi-perro-viejo`:
   - Que la página devuelva 200 con su título, la portada y el Open Graph (`og:image` = la portada).
   - Que los tres `.mp4` respondan a peticiones `Range` con **206** y se reproduzcan en un móvil real (iOS Safari incluido).
   - Que los dos `.vtt` se sirvan como `text/vtt` y los subtítulos aparezcan.
   - Que el PDF se descargue (`application/pdf`).
   - Que el propietario mire una vez el video de Luna en el móvil y confirme que se aprecia el temblor (reserva principal).
   - Que la página aparezca en el pilar `/salud-perros-mayores` y en el buscador del sitio.

## Lo que funciona (no tocar)

- **La corrección de la R2 se hizo con precisión.** La frase nueva del cierre (l. 403) es más exacta que la que propuso la propia R2. La de la l. 323 es fiel a la cronología.
- **El pie del video real no exagera.** Describe planos y contexto, y no afirma que se vea un tipo de temblor. Es la decisión correcta mientras el temblor solo lo certifica el propietario.
- **El video real cuida la privacidad:** no hay personas, no tiene audio y no lleva metadatos.
- **La caja de peligro, la FAQ y el PDF dan ahora la misma pauta** («ahora»). La única diferencia, la del video narrado, es una decisión expresa del propietario.
- **Lo que la R1 y la R2 pidieron conservar sigue intacto:** el H2 3, el H3 «Músculo y edad», la caja de advertencia, las salvaguardas «no sabemos» y la densidad.

## Observaciones para cerrar la prueba del método de palabras clave (`docs/seo/metodo-palabras-clave-brief.md`)

Estado de las palabras clave en `ee9616c`. Ninguna cambió desde la R2, porque los cambios de la R3 no tocan las frases clave.

| Palabra clave | Sitio | ¿Está? | ¿Natural? |
|---|---|---|---|
| Principal «por qué mi perro tiembla» | H1, `seoTitle`, meta, `keywordPrincipal`, l. 23 (segundo párrafo, como pregunta tras la escena), l. 41 (H2 1) | Sí | L. 23 natural; l. 41 algo forzada (ya anotado en la R2) |
| como si tuviera frío | L. 86 y FAQ 4 | Sí | Natural |
| y está decaído / y no puede caminar | L. 303 y FAQ 2 | Sí | Natural |
| mucho / en reposo / y se esconde | L. 63, 59 y 116 | Como variante («un perro», «tu perro») | Natural |
| cuando duerme / qué hacer si mi perro tiembla | Títulos de los H2 4 y 6 | Sí | Natural |
| y no quiere comer | FAQ 1 | Sí | Natural |

Lo que deja la prueba completa (brief R1–R2 y artículo R1–R3), para decidir si se incorpora a `generar-briefing-contenido`:

1. **El método no causó ningún hallazgo bloqueante en las rondas del artículo.** Los P1 de la R1 fueron de hechos del caso. Los de la R2 fueron de coherencia de urgencia y de recursos (videos, portada). La R3 no tiene ninguno. Las palabras clave solo produjeron P2 de naturalidad en la R1, que se corrigieron en una pasada y no han vuelto. Es una señal de que el método no estorba a la calidad editorial.
2. **Propongo incorporarlo con los ajustes ya anotados** en el registro de la prueba, más dos que confirma esta ronda:
   - **Variante aceptada:** basta con las mismas palabras de contenido en el mismo orden («un perro tiembla mucho» por «mi perro tiembla mucho»). La auditoría la anota como variante, no como ausencia.
   - **Sin palabras clave en recursos multimedia:** pies de video, transcripciones, `alt` y PDF quedan fuera del contrato de palabras clave. El nombre de archivo descriptivo (`luna-tiembla-comiendo.mp4`) ya recoge el término de forma natural.
3. **La principal en el cuerpo de un H2 sin H3 concreto sale forzada** (l. 41). Conviene que el método la pida en el título, en la introducción o en una pregunta de la FAQ, no «una vez en el H2 1».
4. **Las palabras clave de matiz clínico se colocan en la sección de definición y nunca se aplican al caso real.** Funcionó: «en reposo» no ha vuelto a aplicarse a Luna desde la corrección de la R1.
5. **Falta el paso posterior a la publicación.** Propongo revisar en Search Console a las 6–8 semanas qué consultas llegan de verdad (sobre todo «porque mi perro tiembla», sin tilde, y la variante «como si tuviera frío», que suma más que la principal en Argentina y Chile). Con eso se decide si alguna secundaria merece H3 propio. También hay que guardar la salida bruta de Ubersuggest en la próxima prueba, que fue la limitación de esta.
