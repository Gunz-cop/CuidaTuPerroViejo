# Auditoría R1 del artículo «¿Por qué mi perro tiembla?»

- **Documento auditado:** `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx`, commit `1a67cb2` (2026-11-30). Las líneas citadas son las de ese commit.
- **Contrato:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md` v2.1 (brief R1 NO APTO → v2; R2 APTO CON RESERVAS → v2.1).
- **Ronda:** R1 de un máximo de 3.
- **Auditor:** sesión independiente; no redactó el artículo ni lo ha modificado.
- **Fecha:** 2026-11-30.
- **Alcance:** texto, fuentes, contrato, hechos de Luna y Dakota, build local y página renderizada desde `dist/client`. **No auditado:** las 3 ilustraciones y los 2 videos, que no existen todavía (pendientes declarados). La comprobación visual de imágenes queda como pendiente manual de una ronda posterior. Todo es validación local; no se comprobó ninguna URL pública.
- **Versión de la skill del redactor:** `redactar-articulo-blog` se modificó por última vez el 2026-11-11; el artículo es del 2026-11-30. El redactor trabajó con la versión vigente.

## Veredicto

**No publicable todavía.** El texto clasifica de forma implícita varios temblores de Luna (las «ganas», el temblor «en reposo» y un sueño «probablemente» normal), cosa que el contrato prohíbe, y promete videos que la página no tiene. No hay P0: las fuentes están bien identificadas y no hay datos inventados de peso. Los fallos son puntuales y una sesión de corrección los cierra sin reescribir.

Los dos planos:

- **Mecánico.** El build pasa. Extensión dentro del rango, densidad correcta, 3 `AlertBox` + cuadro de fuentes, FAQ de 7, `TablaApilable` correcta, 9 enlaces internos que existen y el ancla funciona. El script `metricas.mjs` da «NO APTO» por cinco motivos. Tres son las imágenes pendientes, que son reales. Los otros dos son artefactos del script (ver M1).
- **Manual.** Abrí las diez fuentes y verifiqué cada afirmación (tabla más abajo). Contrasté cada hecho de Luna y Dakota con los dos expedientes. Quedan pendientes la inspección de imágenes y videos, porque no existen.

Recuento: **0 P0 · 7 P1 · 8 P2.**

## Hallazgos

### P1

**P1-1. «Todo apunta a las ganas»: la interpretación del dueño se presenta como explicación (líneas 83 y 101).**
- Artículo, l. 83: «Con Luna, tres de los momentos en que tiembla tienen una explicación bastante clara en casa, y uno nos hizo dudar». L. 101: «Todo apunta a las ganas».
- Expediente (`luna-temblor-patas-2026-11-21/README.md`, situación 3): «Cuidado: la explicación ("quiere comer") es una interpretación del dueño, no un diagnóstico. El brief debe pedir que el texto lo diga así». Contrato §9.6: «Ninguna frase atribuye a Luna una causa».
- La l. 83 tampoco cuadra con lo que sigue: el H2 2 trata tres momentos de Luna (caricias, conga y acercarse sin hablarle), no cuatro, y uno de ellos (las caricias) es el que «nos hizo dudar».
- **Corregir:** en la l. 101, contarlo como lo que es: «En casa creemos que son las ganas de comer» (o algo equivalente). En la l. 83, quitar «explicación bastante clara» y el recuento («En dos de los momentos en que tiembla Luna, en casa creemos saber por qué; el tercero nos hizo dudar»), o reescribir la frase sin números.

**P1-2. «Donde está calentita»: se añade un dato que el dueño no comprobó (línea 95).**
- Artículo: «le pasa incluso echada en su cama, donde está calentita. Ahí empezamos a sospechar que no era eso».
- Aclaración 2 del dueño: «No, pero hay un patrón. Le pasa incluso estando en su cama». El expediente añade: «No hubo comprobación de abrigo». El brief (§2, situación 1) dice lo mismo: «no comprobó el frío».
- El añadido convierte una observación sin control en un argumento para descartar el frío, que es la inferencia que la aclaración quería evitar.
- **Corregir:** quitar «donde está calentita». Puede quedar: «pero le pasa incluso echada en su cama. No lo comprobamos tapándola, pero ese patrón nos hizo dudar de que fuera frío».

**P1-3. El temblor de Luna se clasifica como temblor «en reposo» (línea 270).**
- Artículo, H2 5: «**Aparece en reposo o dormido**, como nos pasó con Luna».
- El brief (§1, tabla de palabras clave) sacó «en reposo» del H2 3 a propósito, «para no empujar a un diagnóstico de Luna». En el H2 1 pide «sin aplicarlo a Luna». Además, el clip de caricias no debe leerse «como ejemplo de temblor en reposo». En la l. 55, el artículo usa «en reposo» como categoría técnica del consenso ECVN, así que en la l. 270 se lee como esa categoría aplicada a Luna.
- **Corregir:** l. 270, cambiar por «**Aparece cuando está echado y quieto o dormido**» y quitar «como nos pasó con Luna», o sustituirlo por «(a Luna le pasa echada y dormida)», en lenguaje de la situación y no de la clasificación.

**P1-4. Se tranquiliza sobre el movimiento dormido con una regla que el propio artículo desmiente (línea 200).**
- Artículo, l. 200: «Si tu perro mueve un poco las patas mientras duerme y luego despierta como siempre, lo más probable es que estuviera soñando».
- L. 216, mismo H2: «un movimiento dormido no se descarta ni se diagnostica en casa». Contrato §9.6: «El temblor dormido no se presenta como normal ni como anormal en Luna». La regla de la l. 200 encaja con lo que se cuenta de Luna en la l. 189 (patas traseras, no se despierta). El lector deduce «Luna sueña», que es un diagnóstico por aspecto.
- Lo que dice Plessas es que en REM son normales sacudidas «very brisk» que «last only a few seconds». No dice que lo más probable ante cualquier movimiento dormido sea soñar.
- **Corregir:** reescribir la l. 200 sin probabilidad, por ejemplo: «Unas sacudidas breves, de segundos, pueden ser solo un sueño. Si se repiten, duran más o son un temblor parejo, apúntalo y grábalo».

**P1-5. Falta en el H2 5 la salvaguarda que exige el contrato (líneas 243–291).**
- Contrato §9.6: «en H2 3, 4 y 5 el "por qué" da al menos dos posibilidades y dice que no sabemos su caso». El brief §2 dice lo mismo «para cada H2».
- El H2 3 la cumple (l. 153) y el H2 4 también (l. 218). El H2 5 no: el momento de Luna (l. 245) dice «aparecen en situaciones concretas y se van. Por eso no fuimos de urgencia», y en ninguna parte del H2 aparece «no sabemos» aplicado a ella.
- **Origen:** el brief es incoherente. Su §6 (esquema del H2 5) no pide la frase y su §9 sí. Prevalece el contrato.
- **Corregir:** tras la l. 245, añadir una frase del tipo: «Que se le pase no nos dice qué es: no sabemos cuál es el caso de Luna, y por eso la vamos a llevar aunque no sea urgente». El H2 5 ya da posibilidades de fuente (intoxicación, glucosa, calcio). No hace falta añadir más.

**P1-6. La cifra de Mills se presenta sin su matiz: «tenían» en lugar de «se sospechaba» (línea 128).**
- Artículo: «En las clínicas de conducta que revisaron, entre un 28 y un 82 % de los perros derivados tenían algún problema doloroso».
- Fuente (PMC7071134, Simple Summary): «Among the referral caseloads of several of the authors, the prevalence in recent years ranges from 28–82%». La Tabla 1 se titula «… where a painful condition was **suspected**». El resumen habla de «around a third of referred cases».
- El brief ya acotaba «según la clínica». El artículo quitó el matiz y la cifra pasa de sospecha clínica a hecho.
- **Corregir:** «en los casos derivados a varios de los autores, se sospechó un problema doloroso en entre un 28 y un 82 % de los perros, según el año y la clínica».

**P1-7. La introducción promete videos que no hay en la página (línea 19).**
- Artículo: «Los videos de Luna son reales y se identifican en su pie».
- Página renderizada (`dist/client/...por-que-tiembla-mi-perro-viejo.html`): 0 elementos `<video>`. Los dos videos son comentarios MDX (l. 79 y 142). El reporte de entrega dice que los marcadores «no prometen nada al lector», pero la l. 19 sí promete.
- `calidad-editorial-adsense.md` §5: «ninguna promesa de […] reproducción sin recurso útil accesible».
- **Corregir:** es un gate, no hay que reescribir. Si el clip de caricias entra antes de publicar, la frase se queda. Si no entra, se retira «Los videos de Luna son reales y se identifican en su pie». El clip del H2 3 (D4) no se promete en el texto: bien.

### P2

**P2-1. Las palabras clave se presentan como búsquedas en cinco sitios, y suena forzado (líneas 59, 63, 87, 117 y 279).**
- «Si alguna vez has escrito en el buscador «mi perro tiembla en reposo»» (59) · «Cuando alguien busca «mi perro tiembla mucho»» (63) · «Si buscas «mi perro tiembla como si tuviera frío»» (87) · «Si te preguntas por qué «mi perro tiembla y se esconde»» (117) · «Cuando buscas «mi perro tiembla y está decaído» o «…no puede caminar»» (279).
- Las cinco meten la palabra clave entre comillas como consulta de buscador. Es la marca de una palabra clave forzada: le habla al buscador y no a la tutora. La guía de voz (regla 5, «lo concreto gana», y el apartado de relleno SEO) va en contra. Ver la sección de observaciones del método.
- **Corregir:** integrar cada una en una frase natural, sin comillas ni «buscas». Por ejemplo, l. 87: «¿Tu perro tiembla como si tuviera frío? Empieza por lo obvio: puede que lo tenga». Basta con que la secuencia de palabras aparezca; no hace falta citarla.

**P2-2. Falta la principal en el H2 1.** La Sección 1 del brief la pide «una vez en el H2 1». No aparece entre las líneas 39 y 79. **Corregir:** usarla una vez de forma natural, por ejemplo en la l. 41 o en la 63, sin comillas.

**P2-3. El cuadro de Shell abre la lista de posibilidades y es el más largo (línea 148).**
- Es un ítem de 76 palabras, unas 8 líneas en móvil, y el único con pronóstico («puede avanzar despacio sin afectar al perro»). Va primero en la lista de posibilidades, justo después del momento de Luna. El brief pide que «el orden de las explicaciones» no sugiera un diagnóstico y que el pronóstico de F3 no se aplique a Luna. El orden venía del propio brief, pero el peso visual lo amplifica.
- **Corregir:** acortar el ítem a unas 40 palabras y añadir al final: «Ese pronóstico se refiere a ese cuadro, no a cualquier perro que tiemble de atrás». Si se quiere, mover el ítem a la segunda posición.

**P2-4. «Casi siempre» se atribuye a fuentes que dicen «siempre» (línea 210).**
- El artículo dice «casi siempre desaparecen al dormir. El consenso del ECVN y la ponencia de Shell lo dicen así». El ECVN dice «should only be observed when awake and cease during sleep» y Shell, «true tremors abate during sleep». El «casi» lo aporta Liatis (13 de 17).
- **Corregir:** «Según el consenso del ECVN y Shell, los temblores verdaderos desaparecen al dormir. En la práctica no siempre:» y seguir con Liatis.

**P2-5. Hechos de Luna y Dakota que se desvían un poco del expediente.**

| Línea | Artículo | Expediente | Corrección |
|---|---|---|---|
| 101 | «y ella lo sabe de sobra» | No consta | Quitar |
| 109 | «se fue a echar a otra habitación, al cuarto de pilas» | «a otra habitación **o** al cuarto de pilas» (dos sitios); «cuarto de pilas» sin explicar | «a otra habitación o al cuarto de pilas (el lavadero)» |
| 138 | «a los caballos […] les tiembla la piel» | «les tiemblan los músculos» | «se les sacuden los músculos» |
| 204 | Luna echada «mirándote» al temblar con caricias | No consta; en el video-02 tiene los ojos entrecerrados | Quitar «mirándote» del caso de Luna o separarlo del ejemplo |
| 363 | Todas las situaciones «luego se le pasa», también dormida | Para la situación dormida no consta cómo termina | «…y cuando duerme. Fuera del sueño, se le pasa al cambiar la situación» |
| 25 y 365 | El cambio de lectura llega con «echada mientras la acariciábamos» / «Lo nuevo […] es que lo hace echada y dormida. Eso fue lo que nos hizo cambiar de idea» | Lo que cambió la lectura fue el temblor comiendo de pie y, sobre todo, dormida. Las caricias empezaron hace unos 2 meses, después | L. 365: «Lo que nos hizo cambiar de idea fue verla temblar de las patas traseras comiendo de pie y, sobre todo, dormida». **Origen parcial en el brief** (§6, cierre: «lo nuevo es que aparecen echada y dormida») |
| 328 | «21 nov» | 2026-11-21 | «21 nov 2026» |

Ninguno es un dato clínico, pero el contrato (§9.4) dice «Ningún hecho de Luna fuera de la Sección 2».

**P2-6. La caja de peligro dice «hoy» para intoxicaciones y crisis (líneas 281–288).** Título: «Ve al veterinario hoy si tiembla y además…». Ante una posible intoxicación con temblor generalizado o una posible crisis, «hoy» puede leerse como «esta tarde». La l. 263 ya habla de «te esperan de inmediato». **Origen:** el borrador del brief. **Corregir:** título «Llama al veterinario ahora si tiembla y además…», o separar los dos primeros ítems y la crisis como «ahora mismo / urgencias». Es una decisión del propietario, porque el título venía del brief auditado.

**P2-7. El texto recomienda pedir cita por lo mismo que le pasa a Luna y cuenta que no la llevan (líneas 267–273 frente a 297).** La l. 267 dice «Pide cita si: […] Aparece en reposo o dormido, como nos pasó con Luna», y la l. 297, «Todavía no la hemos llevado porque no le pasa todo el tiempo». La política editorial dice que no recomendamos retrasar una visita profesional. El artículo no lo recomienda, pero en el caso de Luna muestra un aplazamiento. **No inventar** que ya hay cita. **Decisión del propietario (D3):** si ya pidió cita, decirlo. Si no, se puede añadir «Con lo que hemos aprendido escribiendo esto, Luna cumple dos de estos puntos: toca pedirle cita».

**P2-8. Volumen del cierre y pequeñas inexactitudes del reporte de entrega.**
- Conclusión + FAQ: 674/800 (−16 %), fuera de la tolerancia del ±15 %. El cierre narrativo tiene 237/300 (−21 %) y la FAQ, 437/500 (−13 %). La diferencia es de un punto y la decisión del propietario de no rellenar está documentada. **No ampliar por el número.** Basta con anotarlo como excepción del contrato. Las correcciones P1-1, P1-5 y P2-7 añaden de forma natural entre 30 y 60 palabras útiles.
- Reporte de entrega, «párrafos > 50 palabras 0 %»: es falso. La l. 263 tiene 55 palabras (4 % según `metricas.mjs`). **Corregir:** partir la l. 263 en dos (qué decir al llamar / procesionaria).
- Reporte de entrega, altura de la tabla en móvil «558 px»: yo medí 494 px. Las dos cifras quedan por debajo de 900, así que no hay hallazgo.
- Entre las líneas 241 y 315 hay una incoherencia menor: «un minuto de video nocturno» frente a «de 20 a 30 segundos». Unificar.

## Lo que sí funciona (no tocar al corregir)

- **El H2 3 es el mejor pasaje del artículo.** Presenta cuatro posibilidades con su fuente y usa la discrepancia entre Shell y Hoskins como motivo para grabar, no para elegir una. Cierra con «No sabemos cuál es el caso de Luna» (l. 146–153). Es justo lo que el contrato protegía.
- **El H3 «Músculo y edad» (l. 168–170)** dice de forma explícita «Freeman no relaciona la pérdida de músculo con el temblor». La bajada a 13 kg de Luna se queda fuera de ese H3 y aparece en el H2 6 como pregunta del dueño. Cumple los dos no negociables de F9.
- **El H2 4 (l. 210–218)** presenta la contradicción de las fuentes con honestidad: 13 de 17 frente a 4 de 17, y la mioclonía. Cierra con «no se descarta ni se diagnostica en casa». Solo falla la l. 200 (P1-4).
- **El reparto de la caja de peligro** es correcto. Solo se atribuyen a fuentes los ítems que las fuentes dicen (PDSA, hipotermia; Plessas, crisis). Los tres de criterio del sitio van sin atribuir, como pedía el brief.
- **Sin pauta farmacológica.** La caja de advertencia y la FAQ 2 dicen «no le des analgésicos, antiinflamatorios ni remedios», sin nombres ni dosis. «Remedios caseros» no aparece ni en títulos ni en preguntas.
- **La tabla de registro** lleva el episodio real con «No consta» donde falta el dato y no rellena nada. A 390 px se apila en tarjetas: 494 px de alto y sin scroll horizontal (`scrollWidth` = 390).
- **Las fuentes son correctas.** Las diez tienen autoría, año, revista y URL comprobadas, y no hay ningún autor inventado. «Neurólogo» para Plessas está bien: es DipECVN y especialista reconocido por el RCVS (Davies Veterinary Specialists).
- **Tono:** `tono.py` da 0 muletillas por cada 1000 palabras. El texto es de tú, en español neutro y sin voseo. La historia va entretejida y no hay ningún H2 dedicado a Luna.
- **Los H3 añadidos** según el reporte («Una parte del cuerpo o todo el cuerpo», «Dormido no es lo mismo que echado», «Cómo observarlo de noche», «Cuándo pedir cita aunque no sea urgente», «Qué contarle además del video») son útiles y seguros clínicamente. No atribuyen nada a fuentes y no contienen pautas, y no son relleno. El de «Dormido no es lo mismo que echado» aporta una distinción práctica valiosa (solo hay que retocar «mirándote», P2-5).

## Qué corregir, en orden

1. **P1-1 a P1-5 (límites del caso de Luna):** líneas 83, 95, 101, 200, 245 y 270. Son cambios de frase; no hay que tocar la estructura.
2. **P1-6:** l. 128, el matiz «se sospechó» en Mills.
3. **P2-1 y P2-2:** naturalizar las cinco palabras clave entre comillas y poner la principal una vez en el H2 1.
4. **P2-3 a P2-5:** el ítem de Shell, «casi siempre» y la tabla de desvíos de hechos.
5. **P2-6 y P2-7:** las preguntas al propietario (título de la caja de peligro y si ya hay cita), sin inventar la respuesta.
6. **P2-8:** partir la l. 263 y unificar la duración del video. **No ampliar** el cierre para llegar al ±15 %.
7. **Gate de recursos (P1-7 y pendientes):** antes de fusionar en `main`, deben existir las 3 ilustraciones (hoy dan 404, también la hero) y el clip de caricias, o hay que retirar la promesa de la l. 19. `status: "Publicado"` no filtra: si el `.mdx` llega a `main`, se despliega con tres imágenes rotas.

### Prompt para la sesión de corrección

> Corrige `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx` (commit `1a67cb2`) siguiendo `docs/contenido/por-que-tiembla-mi-perro-viejo/auditoria-articulo-r1.md`. No eres el auditor. Aplica solo P1-1 a P1-6 y P2-1 a P2-5, y en P2-8 la partición de la l. 263 y la duración del video. Usa los hechos de `docs/experiencias/luna-temblor-patas-2026-11-21/README.md` (incluidas las «Aclaraciones del dueño») y no añadas ninguno. En P2-6 y P2-7, pregunta al propietario antes de cambiar nada. No amplíes el texto para cuadrar la tolerancia del cierre. No toques el H2 3 («Lo que el veterinario tendrá que separar») salvo el ítem de Shell, ni el H3 «Músculo y edad», ni las cajas de peligro y advertencia salvo el título si el propietario lo decide. Después, ejecuta `npx astro build` y `python3 .agents/skills/references/scripts/tono.py` sobre el archivo y documenta los cambios línea a línea en `docs/contenido/por-que-tiembla-mi-perro-viejo/entrega-correccion-r1.md`. La R2 la hace otra sesión.

## Verificación de fuentes

Abrí cada documento el 2026-11-30.

| Fuente | Afirmación en el artículo (línea) | Localización en la fuente | Resultado |
|---|---|---|---|
| F1 Cerda-Gonzalez et al. 2021, PMC8162615 | Definición rítmica e involuntaria (47); sacudidas irregulares aparte (49); reposo frente a acción (55); postural u ortostático: de pie, se disipa al moverse o echarse (57, 149); sin cambio de conciencia (69); cesan dormido (210); mioclonía y actividad que persisten dormido (214); el video ayuda a ver si controla el movimiento (307) | Tabla 1, 4.1, 4.1.2, 4.2.1, Introducción, Sección 3 | ✅ Todo coincide. En la l. 210 la fuente dice «cease», no «casi siempre» (P2-4). Autores correctos |
| F2 Liatis, Bhatti, De Decker 2025, PMC11951301 | 198 perros; 13/17 y 4/17 dormidos (212–214); 46 % intoxicación (249); hipoglucemia 8,85 años e hipercalcemia 9,2 años, cohorte joven (251); vómitos en más de un tercio (255; 37,4 %); glucosa, electrolitos y calcio (259) | 3.1, Tabla 1, Tabla 2, 3.3, Discusión | ✅ Coincide, también la mediana de 3,2 años de la cohorte |
| F3 Shell, dvm360 2008 | Patas traseras en perros muy mayores: inicio lento, leve, más visible de pie o en reposo, puede desaparecer con el movimiento; teorías; avanza despacio sin afectar al perro (148); verdaderos temblores ceden dormido (210); duración y tóxicos (259) | «Old Dog Hind Limb Tremors», apartados de historia y bioquímica | ✅ Coincide. Shell es DVM, DACVIM. Omitir «neoplasia» de las teorías es aceptable. Pronóstico, ver P2-3 |
| F4 Hoskins, dvm360 2003 | Patas traseras en perros mayores que empeoran con actividad y excitación (151); anima a grabar (307); presencia dormido y qué lo alivia o empeora (320) | «may occur in older dogs, and in particular, aging Terrier breeds… progressive action tremor of pelvic limbs that worsens with activity and excitement»; «owners should be encouraged to videotape» | ✅ Coincide |
| F5 Plessas, Vet Times 2015 | REM: sacudidas faciales, pedaleo, vocalización, de segundos (198); violentos, aullidos, mordiscos; cuesta despertarlo, se orina o defeca, cambios después (222–229, 285) | Apartados de REM, RBD y crisis | ✅ Coincide. «Neurólogo» verificado (DipECVN) |
| F6 Packer et al. 2015, PMC4337258 | 14 veterinarios, 83 videos; ayudan pero no bastan solos; se pierde el principio (309) | Resultados; «should not be solely relied upon»; Discusión | ✅ En lo esencial. Lo de que «se pierden el principio» la fuente lo dice como «owners may not have video recording equipment to-hand when the seizure episode begins»; «muchos» es una extrapolación leve, admisible |
| F7 AAHA 2015 (PDF) | Temblor y rigidez muscular entre los signos de ansiedad o malestar, con jadeo, lamerse los labios, esconderse y postura baja (115); ante un cambio de conducta, exploración con pruebas (132) | Tabla 1, p. 206–207; paso 5, «Complete a comprehensive physical exam, including diagnostic testing» | ✅ Coincide. Autores Hammerle, Horst, Levine… correctos |
| F8 Mills et al. 2020, PMC7071134 | Con dolor, más cauteloso y ansioso (126); 28–82 % (128); con la edad pueden suprimir señales (130); teckel con temblor de una pata trasera y descarga de peso (150) | Sección 2, Simple Summary y Tabla 1, 2.1 | ⚠️ La l. 128 dice «tenían» y la fuente, «suspected» (P1-6). Lo demás coincide |
| F9 Freeman 2012, PMID 22111652 (Europe PMC) | Sarcopenia por edad, caquexia por enfermedad, coinciden en mayores y se asocian a más problemas (168) | Resumen | ✅ Coincide, y el artículo aclara que no la relaciona con el temblor |
| F10 PDSA, hipotermia | Tiritar calienta; mayores, pequeños o delgados con más riesgo (89); pueden dejar de tiritar (91); secar, mantas, subir la temperatura poco a poco (93, 338); sin bolsas de agua caliente (357) | Página única («Slowly increase the temperature around them») | ✅ Coincide |

Las diez fuentes están citadas por nombre dentro de su H2 asignado (comprobado a mano, porque el script no pudo leer la tabla; ver M1): F1 en los H2 1, 3, 4 y 6; F2 en el 4 y el 5; F3 en el 3 y el 5; F4 en el 3 y el 6; F5 en el 4 y el 5; F6 en el 6; F7 en el 2; F8 en el 2 y el 3; F9 en el 3; F10 en el 2, el 5 y el 6.

## Mediciones

### Volumen (método de la skill: sin frontmatter, imports, comentarios MDX ni etiquetas; sin el cuadro de fuentes)

| Sección | Real (auditor) | Target | Desviación |
|---|---|---|---|
| Introducción | 316 | 350 | −10 % |
| H2 1 Qué es un temblor | 486 | 550 | −12 % |
| H2 2 Frío, emoción y miedo | 641 | 650 | −1 % |
| H2 3 Patas traseras | 638 | 700 | −9 % |
| H2 4 Cuando duerme | 494 | 550 | −10 % |
| H2 5 Señales de alarma | 516 | 550 | −6 % |
| H2 6 Qué hacer | 611 | 650 | −6 % |
| Conclusión + FAQ | 237 + 437 = 674 | 800 | **−16 %** |
| **Total** | **4.376** | 4.100–5.500 | Dentro |
| Cuadro de fuentes | 303 | — | — |

El redactor declara 4.422 porque cuenta los `alt` de las dos imágenes del cuerpo. La diferencia es de método, no de fondo.

**M1. Lo que da el script (`metricas.mjs`) y por qué no vale tal cual:** 4.993 palabras y «En resumen» con 1.019 (+27 %). Suma a la última sección el cuadro de fuentes y los tokens de JSX de la FAQ. Además dice «tabla de trazabilidad ausente o no interpretable», porque no entiende los identificadores `F1`–`F10` de la tabla del §9. Son dos limitaciones del script, no del artículo. Conviene ajustarlo (o el formato de la tabla en la plantilla del brief) en una tarea aparte.

### Densidad y formato

| Métrica | Valor | Umbral |
|---|---|---|
| Media / mediana de palabras por párrafo | 29 / 29 | 30–40 ✅ |
| Párrafos de más de 50 palabras | 4 % (l. 263, 55 palabras) | < 10 % ✅ |
| Fragmentos de menos de 12 palabras | 3 de prosa real (l. 222, 311, 334: introducen una lista o dan énfasis). El resto son líneas de la FAQ en JSX | Aceptable |
| Ítems de lista largos | l. 148, 76 palabras | P2-3 |
| H3 | 25 en unas 4.400 palabras (~175 por H3) | 150–200 ✅ |
| Muletillas (`tono.py`) | 0,0 por cada 1000 | ≤ 3 ✅ |
| H1 en el cuerpo / índice manual | 0 / 0 | ✅ (el layout genera un único `<h1>`; los 2 JSON-LD son del layout) |

### Componentes, enlaces, frontmatter y página renderizada

| Control | Resultado |
|---|---|
| `AlertBox` | `info` (35), `danger` (281), `warning` (355) + cuadro de fuentes `info` (381) ✅ |
| `FAQ` | 7 preguntas, componente plegado ✅ |
| `TablaApilable` | `label="Registro de episodios de temblor" compacta`, `<thead>`, `data-label` en cada `<td>` ✅. A 390 px: 494 px de alto, sin scroll horizontal. A 1366 px: 281 px |
| Enlaces internos | Los 9 de la Sección 5 están y existen en `dist/client` ✅ (pilar, chequeo geriátrico, procesionaria, calculadora y 5 relacionados) |
| Ancla de la `AlertBox info` | `id="señales-de-alarma-cuándo-el-temblor-es-urgente"` existe. Al hacer clic con Playwright (390 y 1366 px), el H2 queda a 96 px del borde superior ✅ |
| Frontmatter frente a schema | Válido en `z.strictObject`: `pilar` del enum, `perros: ["luna","dakota"]` del enum, `metaDescription` de 156 caracteres, `heroImageCaption` admitido ✅ |
| `npx astro build` | Correcto (código 0) ✅ |
| Imágenes | 3 de 3 dan 404 en la página renderizada (hero, H2 2 y H2 4): pendientes declaradas |
| Videos | 0 `<video>`; 2 marcadores comentados (l. 79 y 142): pendientes declarados. L. 19, ver P1-7 |
| `status` / `datePublished` | «Publicado» / 2026-11-30 con los recursos ausentes. No filtra en el build: no fusionar en `main` hasta cerrar el gate |

### Recursos prometidos

| Recurso | Ruta | Prueba | Resultado |
|---|---|---|---|
| Hero `beagle-senior-tiembla-comiendo-grabacion.webp` | `public/images/blog/por-que-tiembla-mi-perro-viejo/` | Petición HTTP local | 404, pendiente (propietario) |
| `beagle-senior-nerviosa-cuidadora-habla.webp` (H2 2) | idem | idem | 404, pendiente |
| `beagle-senior-dormida-cuidador-observa.webp` (H2 4) | idem | idem | 404, pendiente |
| Clip de caricias (H2 1) | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | No existe | Pendiente (D5). **Prometido en la l. 19** (P1-7) |
| Clip comiendo de pie (H2 3) | idem | No existe | Pendiente (D4). No se promete en el texto ✅ |
| Tabla de registro | En el cuerpo | Playwright a 390 y 1366 px | ✅ |

Cuando lleguen las imágenes, la siguiente ronda debe abrir cada una a unos 390 px y comprobar el sujeto fijo (beagle tricolor, delgada, cara blanca), los rasgos senior uno a uno y que los `alt` de las l. 121 y 193 y el `heroImageAlt` describen lo que de verdad se ve.

## Observaciones para el método de palabras clave (`docs/seo/metodo-palabras-clave-brief.md`)

| Palabra clave | Sitio asignado | ¿Está? | ¿Natural? |
|---|---|---|---|
| Principal «por qué mi perro tiembla» | H1, `seoTitle`, meta, `keywordPrincipal`, primer párrafo, H2 1 | Sí, salvo en el H2 1 (P2-2) | Natural en la l. 23, como pregunta del lector tras la escena |
| «mi perro tiembla mucho» | H2 1, H3 «Cómo se ve» | Sí (63) | **Forzada**: «Cuando alguien busca «…»» |
| «mi perro tiembla en reposo» | H2 1, H3 de definición | Sí (59) | **Forzada**: «has escrito en el buscador «…»». Además, el concepto se filtró al caso de Luna en el H2 5 (P1-3) |
| «como si tuviera frío» | H2 2, H3 «Frío» | Sí (87; también en la FAQ 4) | **Forzada** en el cuerpo («Si buscas «…»»); natural en la FAQ |
| «tiembla y se esconde» | H2 2, «Miedo» | Sí (117) | Algo forzada (entre comillas como consulta) |
| «temblor perro mayor» (opcional) | H2 3 | Como variante en el título del H2 3 | Natural |
| «mi perro tiembla cuando duerme» | Título del H2 4 | Sí | Natural |
| «tiembla y está decaído» / «no puede caminar» | H2 5 y caja de peligro | Sí (279; «Está decaído» y «No puede caminar» en la caja) | **Forzadas** en la l. 279 («Cuando buscas «…» o «…»»); naturales en la caja |
| «qué hacer si mi perro tiembla» | Título del H2 6 | Sí | Natural |
| «tiembla y no quiere comer» | FAQ 1 | Sí | Natural |
| «remedios caseros» (con cuidado) | No se usa como título ni como pregunta | Correcto | — |

Lo que deja esta prueba:

1. **De 10 palabras clave asignadas, 5 sonaron forzadas, y las 5 por el mismo mecanismo:** citar la búsqueda entre comillas con «si buscas / cuando alguien busca / has escrito en el buscador». En títulos de H2 y preguntas del FAQ, todas quedaron naturales. **Ajuste propuesto para el método:** prohibir en el brief y en la skill de redacción que la palabra clave se presente como consulta de buscador. Debe aparecer como frase del lector o del narrador, sin comillas. Además, asignar las secundarias preferentemente a títulos (H2, H3 o FAQ), donde la prueba muestra que encajan solas, y no al cuerpo de un párrafo.
2. **Las palabras clave de matiz clínico arrastran el caso.** «En reposo» se colocó bien en la definición, como pidió la R1 del brief, pero el redactor volvió a aplicarla a Luna en otro H2 (P1-3). La regla «vigilar qué material del caso comparte sección con una palabra clave de matiz clínico» es necesaria pero no suficiente. Hay que añadir «y no reutilizar ese término para el caso en ninguna sección».
3. **La regla de la principal «en el primer párrafo» funciona** si se entiende como el primer párrafo de la escena. Abrir con la historia y cerrar el párrafo con la pregunta del lector quedó natural.
4. **«Una vez en el H2 1» se perdió.** Las asignaciones a cuerpo de texto sin un H3 concreto se olvidan. Conviene asignar a un H3 concreto o quitar el requisito.
5. **El script de métricas no lee la tabla de trazabilidad con identificadores `F#`** que usó este brief. Si el método se incorpora a la plantilla, hay que alinear el formato con el script o el script con el formato.

## Patrón

El riesgo que se repetirá en los briefs con experiencia propia es que **el texto narrativo convierta la interpretación del dueño en explicación** (P1-1, P1-2) y que **un término técnico definido en un H2 se vuelva a aplicar al caso en otro** (P1-3, P1-4). Los briefs con un caso real sin diagnóstico deberían incluir en el contrato una búsqueda explícita para la auditoría: cada frase con «Luna» más un verbo causal o un término clínico («apunta», «claro», «en reposo», «probablemente», «normal»).
