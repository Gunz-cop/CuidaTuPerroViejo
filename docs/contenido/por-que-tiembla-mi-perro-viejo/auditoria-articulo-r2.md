# Auditoría R2 del artículo «¿Por qué mi perro tiembla?»

- **Documento auditado:** `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx`, commit `5844c9f` (2026-11-30). Las líneas citadas son las de ese commit.
- **Contrato:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md` v2.1, con las notas de producción visual del 2026-11-30.
- **Ronda:** R2 de un máximo de 3. **Solo queda la R3.** Si la R3 no pasa, se detiene el documento y se consulta al propietario.
- **Auditor:** sesión independiente. No redacté ni corregí el artículo, y no lo he modificado.
- **Fecha:** 2026-11-30.
- **Alcance:** cambios desde `1a67cb2` (`git diff 1a67cb2 5844c9f`); estado de los 15 hallazgos de la R1; hechos de Luna y Dakota frente al expediente; las 3 ilustraciones y los 2 pósteres (abiertos a tamaño completo y a 390 px); los 2 videos narrados (fotogramas cada 2,5 s, VTT, transcripciones, silencios del audio); el PDF (texto con `pdftotext -layout` y página renderizada con `pdftoppm`); build local y página servida desde `dist/client` con Playwright (Chromium) a 390 y 1366 px, en claro y oscuro. Volví a abrir Mills (PMC7071134) y Shell (dvm360) porque su redacción cambió. **Todo es validación local**: no comprobé ninguna URL pública.
- **Fuera de alcance:** no escuché el audio. El propietario lo aprobó («se ve y escucha bien», `TODO.md`). Yo solo comprobé que los silencios del audio coinciden con los cortes de los subtítulos.

## Veredicto

**No publicable todavía.** La introducción sigue prometiendo «Los videos de Luna son reales y se identifican en su pie» (l. 19), pero en la página no hay ningún video de Luna. Los dos videos que sí hay dicen en su pie que «no es Luna». Además, el contrato (§9.3) exige el clip de caricias.

Los dos planos:

- **Mecánico.** El build pasa. La extensión está dentro del rango (4.523 palabras sin transcripciones). La densidad es buena (0 párrafos de más de 50 palabras). Los 9 enlaces internos existen y el ancla funciona. Los dos videos cargan, se reproducen y muestran los subtítulos. Los `<details>` empiezan cerrados. No hay scroll horizontal y todo recurso cabe en el presupuesto de altura en móvil. `metricas.mjs` da «NO APTO», pero por artefactos del script (ver M1), no del artículo.
- **Manual.** La corrección de la R1 está bien hecha: 13 de 15 hallazgos resueltos, 1 parcial y 1 abierto (el gate de los videos). Hay 2 hallazgos P1 nuevos: el cambio de urgencia de la caja de peligro no llegó a la FAQ ni al video narrado, y la imagen de portada no supera la comprobación senior. También hay 5 P2 nuevos.

Recuento nuevo: **0 P0 · 2 P1 · 5 P2**, más el P1-7 de la R1, que sigue abierto.

## Estado de los hallazgos de la R1

| R1 | Estado | Evidencia en `5844c9f` |
|---|---|---|
| P1-1 «Todo apunta a las ganas» | ✅ Resuelto | L. 83: «En dos de los momentos en que tiembla Luna, en casa creemos saber por qué; el tercero nos hizo dudar». L. 101: «En casa creemos que son las ganas de comer». |
| P1-2 «donde está calentita» | ✅ Resuelto | L. 95: «le pasa incluso echada en su cama. No lo comprobamos tapándola, pero ese patrón nos hizo dudar de que fuera frío». Coincide con la aclaración 2 del dueño. |
| P1-3 «en reposo» aplicado a Luna | ✅ Resuelto | L. 288: «**Aparece cuando está echado y quieto, o dormido** (a Luna le pasa echada y dormida)». «Reposo» solo aparece en la definición (l. 55, 59), en la descripción de Shell (l. 148) y en la FAQ 3, sin Luna. |
| P1-4 «lo más probable es que estuviera soñando» | ✅ Resuelto | L. 200: «Unas sacudidas breves, de segundos, pueden ser solo un sueño. Si se repiten, duran más o son un temblor parejo, apúntalo y grábalo». |
| P1-5 Salvaguarda del H2 5 | ✅ Resuelto | L. 261: «Que se le pase no nos dice qué es: no sabemos cuál es el caso de Luna, y por eso la vamos a llevar aunque no sea urgente». |
| P1-6 Mills «tenían» | ✅ Resuelto | L. 128: «se sospechó un problema doloroso en entre un 28 y un 82 % de los perros, según el año y la clínica». Lo volví a comprobar: el *Simple Summary* dice «the prevalence in recent years ranges from 28–82%», y la Tabla 1 (solo perros) se titula «…where a painful condition was suspected». La tabla va del 23 al 82 %; el artículo usa el rango del resumen, que es aceptable. |
| P1-7 Videos de Luna prometidos | ❌ **No resuelto** (gate) | L. 19 sigue diciendo «Los videos de Luna son reales y se identifican en su pie». Los marcadores `{/* VIDEO H2-1 */}` (l. 79) y `{/* VIDEO H2-3 */}` (l. 142) siguen siendo comentarios. **Ahora es peor que en la R1**: la página tiene dos `<video>`, y los dos dicen en su pie «el beagle es ilustrativo, no es Luna». Quien lee la l. 19 y luego ve esos videos encuentra una contradicción. Ver «Qué bloquea la publicación». |
| P2-1 Palabras clave como búsquedas | ✅ Resuelto | Las cinco frases ya no van entre comillas ni con «buscas» (l. 59, 63, 87, 117, 299). Efecto secundario en las observaciones del método. |
| P2-2 Principal en el H2 1 | ✅ Resuelto | L. 41: «Cuando nos preguntamos por qué mi perro tiembla así…». |
| P2-3 Ítem de Shell | ✅ Resuelto | L. 148: unas 58 palabras (la R1 pedía unas 40; la entrega dice 45). Termina con «Ese pronóstico es de ese cuadro, no de cualquier perro que tiemble de atrás». Lo comprobé en la fuente: «Signs may be slowly progressive, but do not appear to negatively affect the dog». Coincide. |
| P2-4 «casi siempre» | ✅ Resuelto | L. 210: «Según el consenso del ECVN y la ponencia de Shell, los temblores verdaderos desaparecen al dormir. En la práctica, no siempre». |
| P2-5 Desvíos de hechos | 🟡 **Parcial** | Se aplicaron las siete filas: l. 101, 109, 138, 204, 25 y 401, y la tabla con «21 nov 2026». Pero la frase que propuso la R1 para la l. 399, «Fuera del sueño, se le pasa al cambiar la situación», generaliza demasiado. **El error fue del auditor de la R1**, no de quien corrigió. Ver R2-P2-1. |
| P2-6 Título de la caja de peligro | ✅ Resuelto (decisión del propietario) | L. 301: «Llama al veterinario ahora si tiembla y además…» y l. 299: «llama ahora». El cambio no llegó a la FAQ ni al video: ver R2-P1-1. |
| P2-7 Cita para Luna | ✅ Resuelto (decisión del propietario) | L. 295: «Luna cumple varios de estos puntos. Todavía no le hemos pedido cita: toca hacerlo». Es coherente con las l. 19, 317 y 405. Comprobé «varios»: cumple «nuevo sin explicación clara», «echada y quieta o dormida», «patas traseras y se repite» y «en más situaciones» según la cronología. |
| P2-8 Párrafo de 55 palabras / duración | ✅ Resuelto | La l. 279 quedó separada de la l. 281 (procesionaria). L. 241: «Medio minuto de video nocturno». El cierre sigue al −15 %, que es la excepción aceptada en la R1 por no rellenar. |

Recuento: **13 resueltos · 1 parcial · 1 sin resolver.**

## Hallazgos nuevos

### P1

**R2-P1-1. La urgencia de la caja de peligro no se cambió en el resto del artículo ni en el video (líneas 229, 254, 441 y 457, y el VTT).**

Por decisión del propietario, la caja de peligro pasó de «hoy» a «ahora». Pero tres sitios siguen dando una urgencia menor para las mismas señales:

| Señal | Caja de peligro (l. 301–308) | Otro sitio | Qué dice |
|---|---|---|---|
| Está decaído | «Llama al veterinario **ahora**» | FAQ 2, l. 441 | «Si está decaído, llama **hoy**» |
| Queda desorientado o cuesta despertarlo (crisis, Plessas) | «Llama al veterinario **ahora**» | FAQ 6, l. 457 | «si despierta desorientado, **consulta pronto**» |
| Ídem | Ídem | Video «dormido»: audio, cue 7 del VTT y transcripción (l. 254) | «…o si despierta desorientado, **consulta pronto** con tu veterinario» |
| Cuesta despertarlo, se orina, desorientado | Ídem | L. 229 | «Si las notas, **no esperes a la revisión de rutina**» |

- **Por qué es P1:** es una pauta de seguridad que se contradice. Quien llega a la FAQ o ve el video recibe una urgencia más baja que la de la caja, justo en las señales que el artículo asocia con una crisis. La R1 ya señaló (P2-6) que «hoy» podía leerse como «esta tarde». Con el cambio a medias, el problema sigue en la FAQ.
- **Corregir:**
  - L. 441: «Si está decaído, llama ahora».
  - L. 457: «Si los movimientos son violentos, si cuesta despertarlo o si despierta desorientado, llama al veterinario ahora».
  - L. 229: «Si las notas, llama al veterinario ahora».
  - Video «dormido»: lo decide el propietario. Opción A: regenerar solo la voz de la última frase («…llama ahora a tu veterinario»; unos 0,03 USD con la misma voz de `uso-fal-ai.md`) y actualizar el cue 7 del VTT y la transcripción (l. 254), que deben seguir siendo idénticos. Opción B: dejar el video y declarar la diferencia. Recomiendo la A: cuesta poco y el video es lo que más se comparte.

**R2-P1-2. La portada no supera la comprobación senior a 390 px, y su `alt` dice «de cara blanca» (frontmatter, l. 7–8).**

Abrí `beagle-senior-tiembla-comiendo-grabacion.webp` a 1200 px, a 390 px y en recorte de la cabeza. La comprobé contra el requisito senior verificable de `direccion-visual-editorial.md`:

| Rasgo | Portada | Imagen 2 (H2 2) | Imagen 3 (H2 4) |
|---|---|---|---|
| Canas en hocico | Sí | Sí | Sí |
| Canas en cejas y párpados | **No**: cara canela, cejas canela | Sí: cara blanqueada | Sí |
| Ojos algo hundidos, párpados caídos | **No se aprecia a 390 px** (cabeza agachada sobre el plato) | Sí | Ojos cerrados; párpados caídos a tamaño completo |
| Lomo y musculatura de perro mayor | Parcial: patas traseras delgadas; línea dorsal casi recta | Parcial | Tapado por la manta |
| Postura natural | Sí (come de pie) | Sí | Sí |
| Enfermedad inventada | No | No | No |

- A 390 px, la portada se lee como mayor **solo por el hocico canoso**. La skill lo dice expresamente: si la edad «solo se sostiene por el hocico canoso, es un hallazgo que obliga a regenerar». Además, el perro de la portada es menos canoso que el de las imágenes 2 y 3, así que el sujeto no es del todo el mismo en las tres.
- El `heroImageAlt` dice «de cara blanca». La cara es canela, con el hocico y la lista blancos. La autorrevisión de `uso-fal-ai.md` («cara blanqueada visible») no coincide con lo que se ve.
- **Por qué es P1:** la portada es la imagen más vista (cabecera, Open Graph y tarjetas del sitio), y la regla existe para evitar que se publiquen perros que parecen adultos jóvenes.
- **Corregir:** lo decide el propietario.
  - **Recomendado:** regenerar solo la portada con `google/nano-banana-2.1/edit`, usando la **imagen 2** como referencia (tiene la cara blanqueada que pide el brief). Mantener la escena, la cocina y el móvil en horizontal, y pedir expresamente «canas en cejas y párpados, cara blanqueada». Después, inspeccionarla a 390 px rasgo por rasgo, con la cabeza visible y no agachada del todo.
  - El video «cómo grabar» comparte ese perro. Puede quedarse si el propietario lo acepta, porque ya lo aprobó, pero hay que anotarlo.
  - Si no se regenera, corregir el `alt` («…de hocico canoso…») y registrar en `uso-fal-ai.md` que la portada se acepta con la comprobación senior incompleta, como decisión del propietario.
  - No cambiar el sexo: el macho ya está aceptado.

### P2

**R2-P2-1. «Fuera del sueño, se le pasa al cambiar la situación» no consta para las caricias y contradice la tabla (línea 399).**
- El expediente dice que la conga se pasa cuando terminan de comer, que comiendo de pie se pasa al caminar y que cuando el dueño se acerca se calma al hablarle. **Para las caricias no consta cómo termina** («Datos que no constan: […] cómo terminó el episodio grabado»). La tabla del propio artículo (l. 362) dice «Qué lo detiene: No consta».
- **Origen:** la frase la propuso la R1 (P2-5). Quien corrigió la copió tal cual.
- **Corregir:** «…y cuando duerme. Comiendo, mirándonos comer o cuando me acerco, se le pasa al cambiar la situación. Con las caricias no lo tenemos anotado».

**R2-P2-2. «Desde cuándo pasa cada una» (línea 319).** La situación 4 (acercarse sin hablarle) está «sin fecha» en el expediente. **Corregir:** «Las cinco situaciones en que tiembla y, cuando lo sabemos, desde cuándo pasa cada una».

**R2-P2-3. El PDF no es «idéntico» a la caja de peligro ni a la tabla, y el texto que lo anuncia lo describe con poca precisión (PDF y l. 370).**
- **Caja de alarma del PDF:** le falta «o no responde como siempre» (l. 306) y el cierre «Si no estás seguro, llama» (l. 310). La entrega dice «caja de alarma idéntica a la `AlertBox danger`», y no lo es.
- **Fila de ejemplo:** pone «21 nov», sin año, cuando en la R1 se corrigió a «21 nov 2026». Además deja en blanco «Qué lo detiene», «Cuánto dura» y «Otros signos», donde el artículo pone «No consta». El artículo pide escribir «no sé» antes que dejar el hueco (l. 368), y el ejemplo hace lo contrario.
- **L. 370, «con ocho filas»:** son siete filas para rellenar y una de ejemplo.
- **Formato:** es A4 apaisado, sin prueba en Carta, que es el tamaño habitual en México, Costa Rica y Chile. El área útil (273 mm) es más ancha que una hoja Carta apaisada (279 mm con márgenes de 12 mm deja 255 mm), así que al imprimir habrá que escalar. Lo dice la propia entrega.
- **Corregir:** en `docs/contenido/por-que-tiembla-mi-perro-viejo/pdf/hoja-registro-temblores.html`:
  - Último ítem de la caja: «está decaído o no responde como siempre; no puede caminar, se cae o no para de temblar». Añadir «Si no estás seguro, llama».
  - Fila de ejemplo: «21 nov 2026, 9:03 p. m.» y «No consta» en las tres celdas vacías.
  - Valorar `@page { size: letter landscape }`, o márgenes que quepan en las dos hojas, y probar a imprimir en Carta.
  - Regenerar el PDF.
  - En la l. 370: «con siete filas para rellenar y una de ejemplo».

**R2-P2-4. El `alt` de la imagen 3 y el video «dormido» enseñan a observar, pero el cuidador no mira al perro (línea 193 y video).**
- El `alt` dice «su cuidador lo observa sentado». En la imagen, el cuidador mira la libreta y escribe; la propia autorrevisión lo admite («mira la libreta más que al perro»).
- En el video «dormido», la manta tapa las patas traseras en todos los fotogramas, y el cuidador escribe sin mirar. La voz dice a la vez «Fíjate en qué parte se mueve». Las patas traseras dormidas son justo el caso de Luna.
- **Corregir:** el `alt` de la l. 193 debe decir «…mientras su cuidador, sentado en el borde de la cama, apunta algo en una libreta». El video queda como decisión del propietario, que ya lo aprobó. No lo considero motivo para regenerar, pero conviene anotarlo en `uso-fal-ai.md` como limitación aceptada.

**R2-P2-5. El contrato y los registros no recogen los recursos nuevos.**
- El brief §8 dice que el video narrado «tendrá su propio encargo y el contrato se actualiza». El §11 sigue diciendo «Video narrado con voz: No prometido» y no menciona el PDF.
- `uso-fal-ai.md` sigue diciendo «Pendiente: que el propietario escuche las dos voces». `TODO.md` ya registra la aprobación.
- **Corregir:** añadir al §11 del brief una fila por cada video narrado y otra por el PDF, con su ruta, estado y prueba. Actualizar la línea de `uso-fal-ai.md` con «aprobado por el propietario el 2026-11-30».

## Hechos de Luna y Dakota frente al expediente

Revisé todas las frases que nombran a Luna o a Dakota contra `docs/experiencias/luna-temblor-patas-2026-11-21/README.md`, incluidas las «Aclaraciones del dueño», y contra el brief §2. Todo coincide, salvo las l. 319 y 399 (R2-P2-1 y R2-P2-2).

| Línea | Hecho | Expediente |
|---|---|---|
| 19, 317, 295, 405 | Sin veterinario por esto; no han pedido cita; la llevarán | ✅ Contexto + decisión del propietario del 2026-11-30 |
| 21–25 | Conga; «vea ese perro, qué frío que tiene»; se le pasa al acabar; orden comiendo → dormida → caricias | ✅ Situación 3, aclaración 1, cronología |
| 41–43 | Un segundo de temblor, dos de pausa; «muscular, no de hueso» | ✅ |
| 77 | Entera al vernos comer y con caricias; patas traseras comiendo y dormida | ✅ |
| 95 | Le pasa en su cama; no lo comprobaron tapándola | ✅ Aclaración 2 |
| 101 | Su veterinario permite darle comida desde la bajada de peso | ✅ |
| 109–113 | Nerviosa; puerta del baño; otra habitación o cuarto de pilas; le habla y la chinea | ✅ Aclaración 3 |
| 136–140, 176 | Comiendo de pie desde inicios de 2026; caballos; se le pasa al caminar; Dakota un año mayor, con sobrepeso y displasia; plato elevado y comedero junto a la cama | ✅ |
| 189–191 | Dormida hace 3–4 meses; no la despiertan; desde entonces la graban | ✅ Aclaración 4 |
| 204 | Echada y despierta con caricias en la panza | ✅ (ya sin «mirándote») |
| 288, 295 | «A Luna le pasa echada y dormida»; cumple varios criterios para pedir cita | ✅ Situación, no clasificación |
| 315 | «la grabamos cada vez que podemos» | Aceptable: el expediente dice «desde entonces la graba» |
| 319 | «desde cuándo pasa cada una» | ⚠️ La situación 4 no tiene fecha (R2-P2-2) |
| 320, 453 | Una de cada cinco caricias, panza arriba | ✅ |
| 323, 383 | Hipótesis del dueño como preguntas; 13 kg | ✅ |
| 362 | Fila del 21 nov 2026, 9:03 p. m.; «No consta» | ✅ |
| 399 | «Fuera del sueño, se le pasa al cambiar la situación» | ⚠️ No consta para las caricias (R2-P2-1) |
| 401 | Cambio de lectura: comiendo de pie y, sobre todo, dormida | ✅ Cronología |

**Diagnóstico implícito de Luna:** no encontré ninguno. Busqué «apunta», «claro», «probable», «normal», «reposo» y «explica» junto a Luna. Todas sus explicaciones van como creencia de la casa («en casa creemos») o como pregunta. El H2 3 (l. 153), el H2 4 (l. 218) y el H2 5 (l. 261) terminan con «no sabemos». Los videos y sus transcripciones no hablan de Luna, y los pies dicen que no es ella. Lo único cercano es que el momento de «me acerco sin hablarle» va bajo el H3 «Miedo», pero ese orden lo fijó el brief y la frase es la observación del dueño. No es un hallazgo.

## Recursos nuevos

### Videos narrados

| Comprobación | «Si tiembla dormido» (H2 4, l. 243–255) | «Cómo grabar» (H2 6, l. 338–350) |
|---|---|---|
| Archivo | `tiembla-dormido-observar-v1.mp4`: H.264 + AAC mono, 1280 × 720, 31,0 s, 3,3 MB | `tiembla-como-grabar-v1.mp4`: H.264 + AAC, 1280 × 720, 35,0 s, 3,8 MB |
| Duración del pie | «31 segundos» ✅ | «35 segundos» ✅ |
| VTT = transcripción | Idénticos, comparados por programa (7 cues) ✅ | Idénticos (8 cues) ✅ |
| Silencios del audio frente a los cortes de los cues | Coinciden con un margen de ±0,1 s ✅ | Coinciden ✅ |
| Contenido frente al artículo | Coincide con la l. 200, el H3 «Cómo observarlo de noche» y la FAQ 6. **«Consulta pronto» frente a «llama ahora»** (R2-P1-1) | Coincide punto por punto con el H3 «Graba bien» (l. 333–336) y «Anota el contexto». No dice nada que no diga el artículo ✅ |
| Cierre | «Obsérvalo · Grábalo · Consulta / si algo no es normal» | «Grábalo · Anótalo · Llévalo / a tu veterinario» |
| Imagen | Mismo dormitorio y perro que la imagen 3; manta sobre las patas y cuidador escribiendo (R2-P2-4) | Mismo perro que la portada; móvil en horizontal, coherente con el consejo. Hereda la edad de la portada (R2-P1-2) |
| Pie | «Video ilustrativo con voz… generadas con IA; el beagle es ilustrativo, no es Luna» ✅ | Ídem ✅ |
| Navegador (Playwright) | `canPlayType` «probably», `readyState` 4, se reproduce (`currentTime` 2,94 s), pista `showing`, cue activa visible ✅ | Ídem ✅ |
| Altura de la figura | 331 px a 390; 451 px a 1366 ✅ | 331 / 451 px ✅ |
| Transcripción | `<details>` cerrado, 77 px ✅ | Ídem ✅ |

En `dist/client` no hay scroll horizontal: `scrollWidth` es 390 y 1366. En modo oscuro el pie se lee bien (texto `rgb(248,255,247)` sobre `rgb(18,20,18)`). Capturas en `capturas-auditoria-r2/video{1,2}-{390,1366}-{light,dark}.png`.

Nota del servidor de prueba: `python3 -m http.server` no admite peticiones `Range`, y Playwright registra como «FAIL» las peticiones de rango canceladas aunque el video se reproduce. Cloudflare sí admite `Range`. No es un hallazgo.

### Ilustraciones

| Imagen | Decodifica (390 / 1366) | Sujeto y edad | `alt` y pie |
|---|---|---|---|
| Portada `beagle-senior-tiembla-comiendo-grabacion.webp` | ✅ 219 / 558 px de alto | Edad solo por el hocico (R2-P1-2) | «de cara blanca» no es exacto (R2-P1-2); el pie es correcto |
| `beagle-senior-nervioso-cuidadora-habla.webp` (l. 121) | ✅ 200 / 383 px | Senior ✅: cara blanqueada y párpados caídos a 390 px; la mano no lo toca, con la palma hacia arriba | `alt` fiel ✅ |
| `beagle-senior-dormido-cuidador-observa.webp` (l. 193) | ✅ 200 / 383 px | Senior ✅: cara canosa y ojos cerrados | «lo observa» no es exacto (R2-P2-4) |

Sexo: macho, aceptado por el propietario. Los `alt` van en masculino y coinciden con los nombres de archivo. La declaración global de IA está en la página: «Las ilustraciones están generadas o editadas con IA, salvo que su pie diga otra cosa» (`AuthorNote`), como exige `calidad-editorial-adsense.md` §3. La raza repetida (beagle) está justificada en el registro de razas.

### PDF `public/descargas/hoja-registro-temblores-perros.pdf`

- 1 página, A4 apaisado, 38 KB, fuentes incrustadas y texto seleccionable. Se lee bien a 110 ppp y cabe sin cortes.
- **Contenido:** caja de alarma, «Qué observar», «Cómo grabarlo», tabla con 8 columnas (las 7 del artículo más «¿Video?") y 1 fila de ejemplo con 7 vacías. Pie: «el diagnóstico lo hace tu veterinario» y la URL de la guía, que es la ruta real.
- **Desvíos:** ver R2-P2-3.
- **Enlace (l. 370):** `<a href="/descargas/hoja-registro-temblores-perros.pdf" download>`, con el atributo `download` (comprobado en el DOM a 390 y 1366 px). El archivo existe en `dist/client/descargas/` y el servidor local lo sirve con 200 y `application/pdf`. Objetivo táctil de 52 px de alto a 390 px.
- El PDF no promete nada que no tenga: lleva las señales de alarma, qué observar y cómo grabarlo, como dice la l. 370. Solo «ocho filas» es impreciso.

## Qué bloquea la publicación

| Recurso o promesa | Estado | Qué hace falta |
|---|---|---|
| L. 19, «Los videos de Luna son reales y se identifican en su pie» | ❌ No hay ningún video de Luna. Los dos videos dicen «no es Luna» | Publicar el clip de caricias (D5) o retirar la frase. Si se retira, reformular la declaración de procedencia sin videos y registrar en el brief que el contrato cambia |
| Clip real de caricias, H2 1 (§9.3 del contrato) | ❌ Pendiente: recorte del pie del dueño (D5) y prueba a 390 px de que el temblor se ve | Si no llega, lo decide el propietario: modificar el contrato y retirar la promesa de la l. 19 |
| Clip comiendo de pie, H2 3 (D4) | Pendiente; el texto no lo promete ✅ | Si no llega, borrar el marcador de la l. 142 |
| Portada senior (R2-P1-2) | ❌ Comprobación incompleta | Regenerar o aceptación expresa del propietario |
| Urgencia coherente (R2-P1-1) | ❌ | Tres cambios de texto y decidir qué se hace con el video |
| `status: "Publicado"` | No filtra en el build | No fusionar en `main` hasta cerrar lo anterior. `main` despliega a producción |
| Comprobación pública | No hecha | Tras desplegar: URL, portada, videos con `Range`, `.vtt` servido como `text/vtt`, y descarga del PDF |

## Lo que sí funciona (no tocar al corregir)

- **La corrección de la R1 se hizo con precisión y sin hechos nuevos.** Todas las frases sobre Luna se leen ahora como observación o creencia de la casa. El H2 3 (l. 146–153), el H3 «Músculo y edad» (l. 168–170) y la caja de advertencia (l. 391–395) siguen intactos.
- **Las decisiones del propietario están bien integradas:** el «toca hacerlo» de la l. 295 es honesto y no inventa ninguna cita.
- **Los videos narrados son útiles y sobrios.** No dicen nada que no diga el artículo. Los subtítulos y la transcripción coinciden palabra por palabra. Los pies dicen que el perro no es Luna y que las escenas están generadas con IA. Las transcripciones van plegadas.
- **Imágenes 2 y 3:** el perro se ve senior a 390 px, y la acción enseña lo que dice el texto (anunciarse con la voz, observar sin despertar).
- **Formato en móvil:** la tabla mide 558 px de alto con su contenedor (494 px solo la tabla), sin scroll horizontal. Los videos miden 331 px y las imágenes 200 px. Todo está por debajo de 900. Capturas en `capturas-auditoria-r2/`.
- **Tono:** `tono.py` da 0 muletillas por cada 1000 palabras. El texto es de tú, sin voseo y sin palabras clave entre comillas.

## Qué corregir, en orden

1. **R2-P1-1:** l. 229, 441 y 457. Después, la decisión sobre el video «dormido» (voz + VTT + l. 254).
2. **R2-P1-2:** decisión del propietario sobre la portada (regenerar desde la imagen 2 o aceptarla de forma expresa). Corregir el `alt` en los dos casos.
3. **R2-P2-1 y R2-P2-2:** l. 399 y 319.
4. **R2-P2-3:** fuente HTML del PDF → regenerar el PDF → texto de la l. 370.
5. **R2-P2-4 y R2-P2-5:** `alt` de la l. 193; §11 del brief y `uso-fal-ai.md`.
6. **Gate (P1-7 de la R1):** clip de caricias o retirar la frase de la l. 19, según decida el propietario.

No ampliar el texto: el volumen está dentro del rango.

### Prompt para la sesión de corrección

> Corrige `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx` (commit `5844c9f`) siguiendo `docs/contenido/por-que-tiembla-mi-perro-viejo/auditoria-articulo-r2.md`. No eres el auditor. Cambios de texto: l. 229 → «Si las notas, llama al veterinario ahora»; FAQ 2 (l. 441) → «Si está decaído, llama ahora»; FAQ 6 (l. 457) → «…o si despierta desorientado, llama al veterinario ahora»; l. 319 → «Las cinco situaciones en que tiembla y, cuando lo sabemos, desde cuándo pasa cada una»; l. 399 → «Hoy, Luna tiembla en situaciones concretas: cuando nos ve comer, cuando come de pie, cuando me acerco sin hablarle, mientras la acaricio y cuando duerme. Comiendo, mirándonos comer o cuando me acerco, se le pasa al cambiar la situación. Con las caricias no lo tenemos anotado»; `alt` de la l. 193 → «Ilustración de un beagle macho mayor dormido de lado en una cama ortopédica gris mientras su cuidador, sentado en el borde de la cama, apunta algo en una libreta»; l. 370 → «con siete filas para rellenar y una de ejemplo». En `docs/contenido/por-que-tiembla-mi-perro-viejo/pdf/hoja-registro-temblores.html`: último ítem de la caja «está decaído o no responde como siempre; no puede caminar, se cae o no para de temblar», añade «Si no estás seguro, llama», pon en la fila de ejemplo «21 nov 2026, 9:03 p. m.» y «No consta» en las tres celdas vacías, y regenera el PDF en una página (prueba también tamaño Carta). Pregunta al propietario, antes de tocar nada: (a) si se regenera la voz de la última frase del video «dormido» («…llama ahora a tu veterinario»), en cuyo caso hay que actualizar a la vez el cue 7 del VTT y la transcripción de la l. 254 para que sigan siendo idénticos; (b) si se regenera la portada desde la imagen 2 como referencia (si no, cambia «de cara blanca» por «de hocico canoso» en `heroImageAlt` y anota en `uso-fal-ai.md` que se acepta así); (c) si llega el clip de caricias o se retira la frase de la l. 19. Actualiza el §11 del brief (videos narrados y PDF) y la línea de `uso-fal-ai.md` sobre la escucha del propietario. No añadas hechos de Luna, no amplíes el texto y no toques el H2 3, el H3 «Músculo y edad» ni la caja de advertencia. Después, ejecuta `npx astro build` y `tono.py`, y documenta los cambios en `docs/contenido/por-que-tiembla-mi-perro-viejo/entrega-correccion-r2.md`. La R3 (la última) la hace otra sesión.

## Mediciones

### Volumen

Mismo método que la R1: sin frontmatter, imports, comentarios MDX, etiquetas, `alt` ni cuadro de fuentes. Mi contador da 4.379 palabras sobre `1a67cb2`, frente a las 4.376 de la R1, así que el método es comparable.

| Sección | Real | Target | Desviación | Con transcripción |
|---|---|---|---|---|
| Introducción | 319 | 350 | −9 % | — |
| H2 1 Qué es un temblor | 485 | 550 | −12 % | — |
| H2 2 Frío, emoción y miedo | 650 | 650 | 0 % | — |
| H2 3 Patas traseras | 626 | 700 | −11 % | — |
| H2 4 Cuando duerme | 521 | 550 | −5 % | 592 (+8 %) |
| H2 5 Señales de alarma | 568 | 550 | +3 % | — |
| H2 6 Qué hacer | 675 | 650 | +4 % | 769 (+18 %) |
| Cierre + FAQ | 241 + 438 = 679 | 800 | −15 % (excepción aceptada en la R1) | — |
| **Total** | **4.523** | 4.100–5.500 | Dentro | 4.688 |

Las transcripciones (71 + 94 palabras) repiten la voz de los videos y van plegadas. No las cuento como texto útil.

**M1 (sigue igual que en la R1, y ahora pesa más).** `metricas.mjs` da 5.356 palabras y marca el H2 4 (+17 %), el H2 6 (+31 %) y el cierre (+28 %) como «FUERA». Suma las transcripciones de los `<details>`, el cuadro de fuentes y los tokens JSX de la FAQ. También vuelve a decir «tabla de trazabilidad ausente», porque no lee los identificadores `F#`. Son artefactos del script, no defectos del artículo. Conviene excluir `<details>` del recuento en una tarea aparte.

### Densidad, formato y tono

| Métrica | Valor | Umbral |
|---|---|---|
| Media / mediana de palabras por párrafo | 28,5 / 29 | 30–40 (aceptable) ✅ |
| Párrafos de más de 50 palabras | 0 (máximo 45) | < 10 % ✅ |
| H3 | 25, unas 181 palabras por H3 | 150–200 ✅ |
| Muletillas (`tono.py`) | 0,0 por cada 1000 | ≤ 3 ✅ |
| Usted / voseo / «remedios caseros» | 0 / 0 / 0 | ✅ |
| `<h1>` en la página | 1 (el del layout) | ✅ |
| `<details>` abiertos al cargar | 0 de 10 (índice, 2 transcripciones, 7 FAQ) | ✅ |

### Componentes, enlaces, frontmatter y build

| Control | Resultado |
|---|---|
| `AlertBox` | `info` (l. 35), `danger` (l. 301), `warning` (l. 391) + fuentes (l. 417) ✅ |
| `FAQ` | 7 preguntas ✅ |
| `TablaApilable` | Igual que en la R1. 390 px: 494 px de tabla y 558 px con el contenedor; 1366 px: 281 / 345 px; sin scroll ✅ |
| Videos | 2 `<figure>` con `<video controls playsinline preload="metadata">`, póster y `<track kind="captions" default>` ✅ |
| Enlaces internos | Los 9 de la Sección 5 existen en `dist/client` ✅. Ancla `#señales-de-alarma-cuándo-el-temblor-es-urgente` presente ✅ |
| Frontmatter frente a `src/content.config.ts` | Sin cambios de schema desde la R1, salvo el `heroImageAlt`; el build lo valida ✅ |
| `npx astro build` | Código 0 ✅ |
| Proyección Markdown (`agent-content`) | Imágenes con `alt`, pie de cada video, transcripciones y enlace al PDF ✅. La frase de la l. 19 también se proyecta |

### Fuentes

Las diez fuentes siguen dentro de su H2 asignado, con la misma autoría, año y URL que verificó la R1. Solo cambiaron Mills (l. 128) y Shell (l. 148). Los volví a abrir y las dos frases coinciden con la fuente (ver la tabla de estado). No hay fuentes ni afirmaciones atribuidas nuevas. Los videos no citan fuentes.

## Observaciones para el método de palabras clave (`docs/seo/metodo-palabras-clave-brief.md`)

| Palabra clave | Antes (R1) | Ahora | Valoración |
|---|---|---|---|
| Principal, H2 1 | Faltaba | L. 41, «Cuando nos preguntamos por qué mi perro tiembla así» | Algo forzada: mezcla «nos» con «mi perro» cuando habla de Luna, pero se lee bien |
| «mi perro tiembla mucho» | Forzada, entre comillas | L. 63, «Cuando pensamos que **un** perro tiembla mucho» | Natural, pero **ya no aparece la frase exacta** |
| «mi perro tiembla en reposo» | Forzada | L. 59, «Saber si **tu** perro tiembla en reposo…» | Natural; variante con «tu» |
| «como si tuviera frío» | Forzada | L. 87, «¿Tu perro tiembla como si tuviera frío?» | Natural |
| «tiembla y se esconde» | Algo forzada | L. 117, «Si tu perro tiembla y se esconde» | Natural |
| «tiembla y está decaído» / «no puede caminar» | Forzadas | L. 299, «Si tu perro tiembla y está decaído, o tiembla y no puede caminar» | Natural |
| Títulos de los H2 4 y 6, FAQ 1 | Naturales | Sin cambios | Natural |

Lo que deja esta segunda fase de la prueba:

1. **Al hacer naturales las cinco palabras clave forzadas, el texto mejoró y no se perdió el sitio asignado**, pero dos ya no aparecen literalmente («mi» pasó a «un» o «tu»). El método debe decir si basta la variante con las mismas palabras de contenido en el mismo orden. Propuesta: sí basta, y la auditoría la anota como «variante aceptada». Exigir «mi perro» en el cuerpo obliga a hablar con la voz del buscador, que es justo lo que sonaba forzado en la R1.
2. **La principal «una vez en el H2 1» salió forzada a la segunda.** Es la tercera señal de que exigir una palabra clave en el cuerpo de un párrafo sin H3 concreto da frases torpes. Esto refuerza el ajuste propuesto en la R1: asignar la palabra clave a un título o a una pregunta de la FAQ, o dejarla en la introducción.
3. **Los recursos nuevos (videos, transcripciones y PDF) no meten palabras clave ni hace falta que lo hagan.** Las transcripciones repiten «tiembla» de forma natural. El método no debería pedir palabras clave en pies de video ni en transcripciones.
4. **Las palabras clave de matiz clínico ya no arrastran el caso:** «en reposo» no vuelve a aplicarse a Luna. La regla «no reutilizar ese término para el caso en ninguna sección», propuesta en la R1, funcionó en la corrección.

## Patrón

Hay dos patrones que se repetirán en los artículos con recursos generados después de la redacción:

1. **Una decisión del propietario que cambia una pauta de seguridad se aplica en el sitio donde se pidió y no en sus copias** (FAQ, transcripción, voz del video, PDF). Cuando cambie una caja de peligro, quien corrige debe buscar todas las copias de cada señal (`grep` de «decaído», «desorientado», «hoy», «pronto»), también en los VTT y en el HTML del PDF.
2. **Los recursos que se producen después de la auditoría del brief no entran en el contrato** (§11) ni en la autorrevisión senior. Quien los genera se autoevalúa («cara blanqueada visible») y el contrato sigue diciendo «No prometido». Hay que actualizar el §11 en el mismo commit que añade el recurso.
