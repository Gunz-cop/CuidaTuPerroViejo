# Auditoría del brief «¿Por qué mi perro tiembla?» — Ronda R2 (de 3)

- **Documento auditado:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md`, v2 del 2026-11-30 (commit `d2d11c9`). Cambios revisados con `git diff 7372572 d2d11c9`.
- **Ronda anterior:** R1 (`auditoria-brief-r1.md`, commit `66b5b06`): NO APTO, con 1 P0, 5 P1 y 9 P2.
- **Fecha de la auditoría:** 2026-11-30.
- **Skill aplicada:** `auditar-briefing-contenido` (con `formato-informe.md` y `taxonomia-fallos.md`), más `calidad-editorial-adsense.md`, `guia-voz-tono.md`, `direccion-visual-editorial.md`, `apoyos-visuales-responsive.md`, `generar-briefing-contenido` (SKILL y Validación Final), `INVENTARIO_CONTENIDO.md`, `src/content.config.ts` y `AGENTS.md`.
- **Entradas contrastadas:** `docs/experiencias/luna-temblor-patas-2026-11-21/README.md`, incluida la sección «Aclaraciones del dueño (2026-11-30, tras la auditoría R1 del brief)»; `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`; `docs/seo/metodo-palabras-clave-brief.md`; `src/components/article/TablaApilable.astro`; `src/content/blog/procesionaria-pino-perros.mdx`.
- **Rol:** auditor independiente. No generé ni corregí el brief, y no lo corrijo aquí. Las correcciones van en otra sesión, con las instrucciones del final.

## Veredicto

**APTO CON RESERVAS (válido con reservas).** El P0 de R1 está resuelto y cada hecho de Luna tiene ahora respaldo en el expediente. Quedan cuatro P1 de texto cerrado que hay que corregir antes de redactar. Dos de ellos tocan el caso: la FAQ 5 sigue explicando el temblor de Luna con «emoción o tensión», y la FAQ 6 reduce el temblor dormido a «sueño normal» justo al lado de Luna.

Los cuatro P1 son cambios de una o dos líneas, con el texto de sustitución indicado al final. No hace falta una R3 completa si la sesión que corrija se limita a esas líneas y a los P2. Si toca algo más, por ejemplo cambiar fuentes o mover H2, hace falta la R3, que sería la última ronda.

Las decisiones pendientes D1, D3, D4 y D5 están declaradas y bien tratadas. El texto no afirma ni niega decaimiento (D1), no inventa desenlace (D3), no promete el clip comiendo de pie si no llega (D4) y deja al propietario el tratamiento del pie en `video-02` (D5). No bloquean.

**Plano mecánico (cerrado con comandos):**
- Longitudes: `seoTitle` 51 caracteres, `metaDescription` 156 y `title` 88, contados con `len()`.
- `pilar: "salud-perros-mayores"` está en el enum de `src/content.config.ts`.
- Targets: 350 + 550 + 650 + 700 + 550 + 550 + 650 + 800 = 4.800, coherente con el rango de 4.100 a 5.500.
- `TablaApilable` acepta `label: string` (obligatorio) y `compacta?: boolean`. El brief fija las dos props.
- Los nueve enlaces de la Sección 5 devuelven 200 en producción con el `<title>` correcto. En el inventario, los siete artículos están en `[x]`, `miedo-polvora` desde el commit de la v2.
- La línea del artículo en el inventario está en `[~] (En Briefing)`.

**Plano verificado a mano:** volví a abrir solo las fuentes en las que v2 cambió lo atribuido. F1, F2 y F8 los leí en el texto completo de Europe PMC. F3 en la página de dvm360 y F7 en el PDF oficial de AAHA. F4, F5, F6, F9 y F10 no cambian en v2: su verificación de R1 sigue vigente y no la repetí.

---

## Estado de los hallazgos de R1

| Hallazgo R1 | Estado | Evidencia en v2 |
|---|---|---|
| **P0-1 a** «conga» que «se le pasa sin comida delante» | Resuelto | Sección 2, situación 3: «Cuando terminan de comer, deja de temblar». Coincide con la aclaración 1 («Sí, deja de temblar»). H2 2 (a) usa lo mismo |
| **P0-1 b** comprobación del frío | Resuelto | Sección 2, situación 1: «no comprobó el frío, pero ve un patrón: le pasa incluso estando en su cama», que es la aclaración 2. H3 «Frío»: «Consejo para el lector (no hecho de Luna)» |
| **P0-1 c** «hablarle antes» como práctica y resultado | Resuelto | La aclaración 3 documenta la práctica («Sí, le hablo y [la] chineo»). Ya no se le atribuye un resultado. Nuevo pie de la Imagen 2: «Hablarle antes de acercarte avisa a un perro mayor nervioso de que eres tú». Matiz de redacción en el P2-3 |
| **P0-1 d** «llamarlo por su nombre» como experiencia de casa y atribuido a F5 | Resuelto | Desaparece. F5, Límites: «no dice si hay que despertar al perro… el texto no puede atribuirle ese consejo». FAQ 6: «nosotros no despertamos a Luna», que es la aclaración 4. Problema nuevo en esa FAQ: ver el P1-2 |
| **P0-1 e** «lo que ha anotado» y «el registro» | Resuelto | H2 6: «Lo que nos ha contado (no un registro escrito)». Conclusión: «Tienen los videos y la van a llevar». Matiz en el P2-3 |
| **P1-1** diagnóstico implícito en los H2 3, 4 y 5 | Resuelto en esos H2; queda un resto en la FAQ | H2 3: «varias posibilidades juntas, ninguna como respuesta… no sabemos cuál es el caso de Luna». «13 kg» se movió al H2 6. H2 4: «no se descarta ni se diagnostica en casa… no sabemos qué es lo de Luna». H2 5: «aparecen en situaciones concretas y se van; por eso no fueron de urgencia». La regla general está en la Sección 2, «Límites», y en el contrato 9.6. El resto en la FAQ 5 y la FAQ 6 va en los P1-1 y P1-2 nuevos |
| **P1-2** sueño: F2 4/17 y F1 mioclonía o neuromiotonía | Resuelto en la Sección 3 y el H2 4 | F1: «la mioclonía "puede darse durante el sueño" (Tabla 1) y la actividad neuromiotónica y miocímica "persiste durante el sueño" (4.2.1)». F2: «en 13 el temblor desaparecía y en 4 seguía (3.3)». H2 4: «Pero hay movimientos anormales que siguen dormido». La FAQ 6 lo contradice (P1-2 nuevo) |
| **P1-3** F3 mal resumida | Resuelto | F3: «Pronóstico: "los signos pueden progresar lentamente, pero no parecen afectar negativamente al perro". Tratamiento: ninguno conocido», más las teorías y el diagnóstico por signos clínicos. Límites: «El pronóstico benigno se refiere a ese cuadro y no se aplica a Luna». Lagunas reescritas |
| **P1-4** fila de registro imposible | Resuelto | H2 6: fila del 2026-11-21, 9:03 p. m., con «no consta» en «Qué lo detiene», «Cuánto dura» y «Otros signos». Siete columnas y siete valores |
| **P1-5** gate y plan de videos | Resuelto, con dos detalles abiertos | Gate de la Sección 11: «Comprobar a 390 px que el temblor se ve. Si no se ve, el pie describe solo el contexto…». `width="406" height="720"`, D5, el pie de las caricias y el traslado al H2 1. Pendientes: si los dos clips van unidos o separados y las dimensiones tras el recorte (P2-5). Hay además una frase nueva que adelanta el resultado del gate (P1-3 nuevo) |
| **P2-1** F8 generalizada | Resuelto | «Los autores plantean ("we speculate") que algunos perros mayores dejan de mostrar ciertas señales defensivas aunque sigan con dolor (2.1)». Queda un matiz menor en el P2-1 |
| **P2-2** F7 p. 207 y calcio de F2 | Resuelto | F7: «Tabla 1 (p. 207)». F2: «hipercalcemia 9,2 años; hipocalcemia 4 años», más «mediana de edad de la cohorte 3,2 años; solo el 16,7 % eran perros viejos (> 9 años)». **Corrijo R1:** la p. 214 del paso 5, que R1 dio por buena, es en realidad la p. 215 (P2-1) |
| **P2-3** AlertBox danger sin fuente | Resuelto | Se quitan el babeo y la diarrea, con anotación en Lagunas. «vomita (F2)» y «posible crisis, F5». Quedan otros puntos sin fuente que R1 no señaló (P2-4) |
| **P2-4** un solo spoke del pilar | Parcialmente resuelto | Se añade `procesionaria-pino-perros`, publicado y con 200. Su encaje es débil (P2-2) |
| **P2-5** vecinos sin declarar | Resuelto | Sección 2: el brief de trastornos del sueño y «[P1-14] Tormentas y DANA», cada uno con el límite que no se absorbe |
| **P2-6** props, H3 duplicados y FAQ 7 | Resuelto | Sección 4: `label="Registro de episodios de temblor" compacta` y `data-label`. H2 1 «En reposo o en acción» frente a H2 3 «De pie: qué mirar». FAQ 7 nueva: «¿Qué le enseño al veterinario si mi perro ya no tiembla en la consulta?» |
| **P2-7** prompts 2 y 3, referencia y orientación | Resuelto, salvo un rasgo | Los dos prompts están completos. La referencia es el hero, «se genera primero y se inspecciona». «Graba bien» recomienda grabar en horizontal y el hero graba en horizontal. Falta «ojos hundidos» en el prompt 3 (P1-4 nuevo) |
| **P2-8** tabla de palabras clave | Resuelto | «mi perro tiembla» queda fusionada con la principal y anotada. «temblor perro mayor» entra en la tabla. La FAQ 2 ya no copia «remedios caseros». La principal va en el «primer párrafo» en las Secciones 1, 6 y 9. El slug queda como excepción declarada en las Secciones 1 y 9.5. Hay una regla nueva que choca con la FAQ (P2-6) |
| **P2-9** «una vez» la puerta del baño | Resuelto | «una vez, cuando el viento movía la puerta del baño» |

**Recuento:** 15 hallazgos de R1. Resueltos: 14 (P0-1, los cinco P1 y P2-1, P2-2, P2-3, P2-5, P2-6, P2-7, P2-8 y P2-9). Parcialmente resuelto: 1 (P2-4). Sin resolver: 0. En tres de los resueltos (P1-1, P1-2 y P1-5) la corrección dejó un resto o abrió un problema nuevo, que se trata abajo como hallazgo nuevo.

---

## Hallazgos nuevos

### P0 — bloquean

Ninguno.

### P1 — corregir antes de redactar

**P1-1. La FAQ 5 explica el temblor de Luna con dos causas benignas y sin fuente (Sección 6, FAQ 5).**
Texto v2: «¿Por qué mi perro tiembla cuando lo acaricio? → Luna como ejemplo; puede ser emoción o tensión; si es nuevo o va a más, coméntalo.»
- Es justo el patrón que la v2 corrigió en los H2 3, 4 y 5: después del momento de Luna viene una sola explicación. Aquí son dos, pero las dos benignas. El brief incumple su propia regla de la Sección 2 («al menos dos posibilidades de fuente… "no sabemos cuál es el caso de Luna"») y del contrato 9.6.
- Ninguna fuente respalda «emoción». El H3 «Emoción y ganas» no tiene `Sustentado en` para eso: el propio brief la presenta como «observación a comprobar».
- El expediente dice que el dueño «no sabe si es que se pone tensa». Además, el temblor de las caricias es el más reciente (unos dos meses) y se da echada, en reposo. Es el contexto que el README señala como el que hizo pensar «ocupa veterinario».
- R1 no lo vio: el texto ya estaba en v1. Lo corrijo aquí.

Corrección: «→ con Luna nos pasa desde hace unos dos meses, una de cada cinco veces, echada; no sabemos por qué. Puede ser miedo o tensión (F7: el temblor es un signo de ansiedad) o algo que el veterinario tenga que mirar; un temblor nuevo en reposo se graba y se consulta (enlace al H2 6).»

**P1-2. La FAQ 6 vuelve a la regla que R1 corrigió en el H2 4 y la pone al lado de Luna (Sección 6, FAQ 6).**
Texto v2: «si son sacudidas breves, suelen ser sueño normal (F5); nosotros no despertamos a Luna; si son violentas, si cuesta despertarlo o si despierta desorientado, consulta (F5).»
- Según esta respuesta, solo se consulta si hay violencia, dificultad para despertar o desorientación. El H2 4 dice lo contrario, que es lo correcto según F1 y F2: hay movimientos anormales que siguen dormido (4 de 17 en F2; la mioclonía y la neuromiotonía en F1), y un movimiento dormido «no se descarta ni se diagnostica en casa; se graba y se cuenta». El temblor dormido de Luna, rítmico, de patas traseras y repetido durante meses, es justo lo que llevó al dueño a querer consultar. Con esta FAQ, un lector con el mismo cuadro concluiría que no hace falta.
- «Suelen ser sueño normal» va justo antes de «nosotros no despertamos a Luna». El lector entiende que lo de Luna es sueño normal, y el contrato 9.6 prohíbe presentarlo como normal o como anormal.
- La pregunta («¿debo despertarlo?») tampoco tiene respuesta de fuente: el propio brief declara que F5 no dice si hay que despertarlo.

Corrección: «→ No hace falta despertarlo para saber qué es: nosotros no despertamos a Luna y la grabamos. Las sacudidas breves del sueño suelen ser normales (F5), pero un temblor que se repite dormido merece grabarse y contárselo al veterinario (F1, F2). Si son movimientos violentos, si cuesta despertarlo o si despierta desorientado, consulta hoy (F5).»

**P1-3. «Lo que aprendimos con Luna» adelanta un resultado del gate que nadie ha comprobado (Sección 6, H2 6, H3 «Graba bien»).**
Texto v2: «Lo que aprendimos con Luna: el primer video quedó vertical y muy de cerca, y en algunos tramos cuesta ver el temblor.»
- «Vertical y muy de cerca» se comprueba en el archivo (406 × 720; en `video-01`, primer plano de los cuartos traseros).
- «En algunos tramos cuesta ver el temblor» no lo dijo el dueño, y el README tampoco lo afirma. El README solo dice que «en imágenes fijas no se aprecia la amplitud del temblor», y R1 calificó su propia medición de «no concluyente: hay que verlo con los ojos». Es justo lo que decide el gate de la Sección 11, todavía pendiente.
- «Aprendimos» atribuye a la familia una conclusión que el expediente no registra. Si el gate concluye que el temblor se ve bien, el artículo diría algo falso sobre los videos reales que publica.

Corrección: «Con Luna: el primer video es vertical y muy cercano. Para el veterinario sirve más un plano entero en horizontal y luego uno de cerca». La frase sobre la visibilidad solo puede entrar si el gate de la Sección 11 la confirma. En ese caso hay que anotarla en el expediente como observación de la sesión que hizo el gate, no del dueño.

**P1-4. El prompt de la Imagen 3 omite «ojos algo hundidos» (Sección 8, Imagen 3).**
Texto v2: «Edad visible: canas en hocico, cejas y párpados, **ojos cerrados con párpados algo caídos**, lomo algo hundido…».
- El requisito senior verificable exige los cinco rasgos en cada prompt. El rasgo 2 es «ojos algo hundidos». Con la perra dormida, los ojos están cerrados, pero el hundimiento de la órbita se puede pedir igual.
- La skill clasifica la falta de un rasgo como P1 que obliga a corregir. Los prompts 1 y 2 cumplen los cinco rasgos y la línea de rechazo. El 3 cumple los otros cuatro y la línea.

Corrección: sustituir el pasaje por «ojos cerrados, algo hundidos en la órbita, con párpados algo caídos».

### P2 — calidad, se corrigen al tocar el archivo

**P2-1. Matices de localización y de lectura en F7 y F8 (Sección 3).**
- F7: el paso 5, «Complete a comprehensive physical exam, including diagnostic testing», está en la **p. 215**. En el PDF oficial es la página 11, con el pie «JAAHA.ORG 215». La lista de pasos empieza en esa misma página. El brief dice p. 214, y **R1 lo dio por correcto: me equivoqué en R1 y lo corrijo**. La Tabla 1 y «Clients easily recognize trembling» sí están en la p. 207.
- F8: «Older dogs might learn to suppress these signs» compara perros de más edad con los jóvenes en los que empieza la agresividad (Barcelos). No habla de perros seniors. El caso del teckel es de un perro de 5,5 años. En este sitio, «perros mayores» se lee como «seniors». Escribir «perros de más edad» o «perros que ya llevan tiempo con el problema» y no presentarlo como un dato sobre perros viejos.

**P2-2. El segundo spoke, `procesionaria-pino-perros`, tiene un encaje débil (Sección 5 y H2 5).**
- El artículo enlazado no menciona el temblor ni una vez (`grep -c -i tembl` = 0). Es de la serie España: su `metaDescription` habla de «paseos en España» y tiene un H2 «Pasear en España». En cambio, el público principal de este artículo es México, Argentina y Chile.
- Ponerlo junto a «temblor de todo el cuerpo que aparece de golpe… lo que pudo comer o tocar» sugiere que la procesionaria causa temblores, y ni ese artículo ni F2 lo dicen.
- Ningún artículo del pilar 2 trata el temblor (comprobado: 0 menciones en los once).
- Corrección, a elegir: (a) registrar que el propietario aprueba la excepción de un solo spoke del pilar, con el motivo «ningún spoke del pilar 2 trata temblores»; (b) mantener la procesionaria con un ancla que no la vincule al temblor, por ejemplo «si pudo tocar o lamer algo tóxico (como la oruga procesionaria en España)», y anotar en la Sección 5 que no aporta datos sobre el temblor.

**P2-3. Afirmaciones sobre la casa que exceden un poco el expediente (Secciones 2 y 6).**
- Sección 2, «No hay registro escrito». El README no lo dice: simplemente no menciona ninguno. Escribir «no consta registro escrito» y prohibir que el texto afirme o niegue que lo llevan.
- Sección 2, situación 4, y H2 2 (c), «Ahora le habla a propósito». La aclaración 3 dice «lo hace a propósito». «Ahora» añade un antes y un después que no consta. Quitar «ahora».
- H2 5, «decidieron grabarla y pedir una consulta». No consta que hayan pedido cita: la graban «para llevarlo a una consulta» futura. Escribir «para llevarla a consulta».
- H2 1, «la comparación con el caballo». La comparación es de la situación 2 (comiendo de pie, patas traseras). No describe todos los temblores. Indicar que se cite en ese contexto.
- No consta el efecto de dos adaptaciones: si hablarle antes evita que Luna tiemble y si el plato elevado reduce el temblor de Dakota. El brief no lo afirma, pero el pie de la Imagen 2 y el H3 «Adaptaciones de casa» («comer sentada le quita esfuerzo») invitan a deducirlo. Añadir en la Sección 2, «No consta», que no hay resultado observado de ninguna de las dos.

**P2-4. Señales de alarma sin fuente asignada (Sección 6, H2 5 y FAQ 1).**
La v2 resolvió lo que R1 pidió (babeo, diarrea, vómito). Pero R1 no señaló otros puntos que tampoco tienen fuente en el `AlertBox danger`: «está decaído o no responde como siempre», «no puede caminar o se cae» y «no para de temblar». Tampoco la tiene la FAQ 1, «que deje de comer es motivo para llamar hoy». Son avisos de seguridad razonables y no hay que quitarlos. Hay que marcarlos en la Sección 3, en Lagunas, como «criterio de seguridad del sitio, sin fuente específica», para que el registro fuente → afirmación quede completo y el redactor no les atribuya una fuente.

**P2-5. Plan de video: falta precisar el formato del clip de caricias (Secciones 4 y 11).**
- «Clip de caricias (video-01 + video-02)»: no dice si es un solo archivo unido, el clip original IMG_6248 rehecho, de unos 16,8 s, o dos `<video>`. Dos clips verticales seguidos ocuparían unos 1.380 px en móvil, por encima de las ~1,2 pantallas de la regla.
- `width="406" height="720"` choca con «las dimensiones reales del archivo final» si se recorta el pantalón, que ocupa el tercio superior de `video-01`.
- Corrección: fijar «un solo archivo con los dos tramos unidos», con `width` y `height` del archivo recortado, y decir de dónde sale el póster (un fotograma del clip).

**P2-6. Coherencia interna de la trazabilidad y de las palabras clave (Secciones 1, 3, 6 y 9).**
- El H2 6 se sustenta en «F4, F6, F1, F10», pero F1 solo tiene asignados los H2 1, 3 y 4 en la Sección 3 y en el contrato. El `AlertBox danger` del H2 5 cita F5, pero F5 solo tiene el H2 4 y el H2 5 no lo incluye en su `Sustentado en`. Añadir el H2 6 a F1 y el H2 5 a F5 en las dos tablas.
- La regla de la Sección 1 dice que cada secundaria aparece «una vez», pero varias FAQ repiten secundarias: la FAQ 2 «mi perro tiembla y está decaído», la FAQ 4 «como si tuviera frío» y la FAQ 6 la variante de «dormido». Decidir si la FAQ cuenta como uso aparte y anotarlo en la regla.
- «Mi perro tiembla en reposo» y el clip de Luna echada están ahora los dos en el H2 1, junto a la definición de F1 del temblor en reposo («not being actively supported against gravity (eg, laying down)»). La definición y la escena encajan solas. Indicar que el clip va con el H3 «Cómo se ve: fino, fuerte, a golpes» y que el texto no clasifica el clip de Luna en las categorías de F1.
- Forma: al final de la Sección 11, después de D5, quedan seis casillas sueltas («Extensión y H2 justificados…») sin encabezado. Pasarlas a la Sección 10 o darles título.

---

## Hechos de Luna y Dakota contra el expediente (v2 completo)

| Dato del brief (sección) | Expediente | Resultado |
|---|---|---|
| Luna, beagle, 2015, 11 años, siempre nerviosa; 13 kg → ~15 kg; «carta blanca» con la comida (2) | README, Contexto, Temperamento, «carta blanca»; `luna-mente-joven…` | Correcto |
| Patrón 1 s / 2 s, «muscular, no de hueso» (2, H2 1, tabla) | README, «Cómo es el temblor» | Correcto |
| Situación 1: caricias, unos dos meses, una de cada cinco, pensó que era frío, «le pasa incluso estando en su cama», video del 21-11 (2, H2 2 b, H2 1 clip, tabla) | README, situación 1, y aclaración 2 | Correcto |
| Situación 2: de pie comiendo, «como tensa», caballos, se pasa al caminar, desde inicios de 2026 (2, H2 3 a, hero) | README, situación 2, y cronología | Correcto. La comparación con el caballo se generaliza en el H2 1 (P2-3) |
| Situación 3: «conga», «vea ese perro, qué frío que tiene», «cuando terminan de comer, deja de temblar» (2, Intro, H2 2 a) | README, situación 3, y aclaración 1 | Correcto |
| Situación 4: «como si se estuviera desarmando», se calma cuando le habla, le habla a propósito y la mima, la puerta del baño «una vez» (2, H2 2 c, H2 6) | README, situación 4, Temperamento y aclaración 3 | Correcto. Sobra «ahora» (P2-3) |
| Situación 5: dormida, 3 o 4 meses, no la despierta, por eso empezó a grabar (2, H2 4, FAQ 6) | README, situación 5, y aclaración 4 | Correcto. El problema está en el encuadre de la FAQ 6 (P1-2) |
| Cambio de lectura y videos para una consulta; todavía no la han llevado (2, H2 4, H2 5, H2 6, Conclusión) | README, Cronología | Correcto. «No hay registro escrito» y «pedir una consulta» van más allá (P2-3) |
| Hipótesis del dueño como preguntas (2, H2 6) | README | Correcto |
| Video comiendo de pie, comprometido en horizontal (2, 4, 11, D4) | Aclaración 5 | Correcto |
| «El primer video… en algunos tramos cuesta ver el temblor» (H2 6) | No consta | **Añadido** (P1-3) |
| FAQ 5: «puede ser emoción o tensión» aplicado a Luna | El dueño «no sabe si es que se pone tensa» | **Explicación implícita** (P1-1) |
| Dakota: 2014, sobrepeso, displasia diagnosticada, tiembla comiendo de pie, plato subido para comer sentada, comedero junto a la cama (2, H2 3) | README, «Dakota, en la misma situación» | Correcto. No consta ningún efecto de la adaptación (P2-3) |
| Antecedentes publicados, solo como contexto (2) | README y `perro-viejo-se-cree-cachorro.mdx` | Correcto |
| Pies: video, «tiembla entera, echada, mientras pide caricias»; Imagen 2, consejo genérico | README | Correcto. No atribuyen ningún resultado a Luna |

---

## Verificación de fuentes

Identidad e identificadores: sin cambios desde R1, que los resolvió en Europe PMC y en las páginas originales. Esta ronda solo comprueba los datos que la v2 cambió.

| Fuente | Identificador | Dato nuevo o cambiado en v2 | Texto encontrado en la fuente | Resultado |
|---|---|---|---|---|
| F1 Cerda-Gonzalez et al. 2021 | PMID 33769611 · PMC8162615 | Mioclonía dormido (Tabla 1); neuromiotonía o miocimia dormida (4.2.1); postural u ortostático que se disipa al moverse o al echarse (4.1.2) | «May occur during sleep» (Tabla 1, mioclonía); «Neuromyotonic and myokymic activity is unique in that it persists during sleep and general anesthesia»; «Postural or orthostatic tremor… dissipates on activity or upon lying down» | **Verificada** |
| F2 Liatis et al. 2025 | PMID 40152656 · PMC11951301 | 4 de 17 dormidos (3.3); hipocalcemia 4 años; hipercalcemia 9,2; hipoglucemia 8,85; mediana de la cohorte 3,2 años; 16,7 % viejos (> 9 años); vómitos 37,4 % en intoxicaciones; calcio ionizado en las pruebas | «in 13/17, tremors were absent, and in 4/17, tremors were present during sleep» (3.3 Tremor Phenotype). Tabla 2: medianas 4 (hipocalcemia, n = 13), 8,85 (hipoglucemia, n = 6) y 9,2 (hipercalcemia, n = 5); «Vomiting 34/91 (37.4)». 3.2: «Median age at onset… 3.2 years… 33/198 (16.7%) old»; «old (> 9 years)». Discusión: «including ionized calcium concentration» | **Verificada** |
| F3 Shell, dvm360 2008 | URL profunda | Pronóstico, tratamiento, diagnóstico y teorías | «There are no published studies… Possible theories include, neuropathy, pain, DJD, neoplasia, and spinal cord diseases like lumbosacral instability… May be most apparent when the dog is standing or sitting/laying at rest. They may disappear with movement. Diagnosis: Clinical signs. Prognosis: Signs may be slowly progressive, but do not appear to negatively affect the dog. Treatment: None known» | **Verificada** |
| F4 Hoskins, dvm360 2003 | URL profunda | Sin cambios | — | Verificada en R1; no se reabre |
| F5 Plessas, *Vet Times* 2015 | URL profunda | Límite nuevo: «no dice si hay que despertar al perro» | — | Coherente con R1. La FAQ 6 tiene que respetarlo (P1-2) |
| F6 Packer et al. 2015 | PMID 25881213 | Matiz añadido: el 85 % de los videos venía de YouTube | — | Recoge el matiz de R1 |
| F7 Hammerle et al. 2015 | DOI 10.5326/JAAHA-MS-6527 · PDF de AAHA | Tabla 1 y «Clients easily recognize» en la p. 207; paso 5 en la p. 214 | p. 207: correcto (página 3 del PDF, pie «JAAHA.ORG 207»). Paso 5: página 11 del PDF, pie «JAAHA.ORG 215» | **Verificada; la localización del paso 5 es la p. 215** (P2-1; corrige R1) |
| F8 Mills et al. 2020 | PMID 32085528 · PMC7071134 | «Los autores plantean ("we speculate")…» | «we speculate that this might be when they are learning which signals are most effective. Older dogs might learn to suppress these signs (but may still be in pain)» (2.1) | **Verificada**. «Older» es relativo a los perros jóvenes, no a los seniors (P2-1) |
| F9 Freeman 2012 | PMID 22111652 | Sin cambios, con el candado y el «13 kg» fuera del H3 | — | Verificada en R1, solo resumen |
| F10 PDSA 2021 | URL profunda | Se añade al H2 6 | — | Verificada en R1 |

**Trazabilidad.** Las diez fuentes tienen al menos un H2 que desarrolla su dato clave, así que no hay fuentes decorativas. Las asignaciones incompletas de F1 y F5 están en el P2-6. **Cobertura inversa:** todos los H2 llevan `Sustentado en`. Los puntos sin respaldo son los avisos de seguridad del P2-4 y la «emoción» de la FAQ 5 (P1-1).

---

## Recursos prometidos

| Recurso | Ruta | Estado | Prueba exigida en el brief | Observación |
|---|---|---|---|---|
| Clip real de caricias (H2 1) | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; originales de 406 × 720 en `docs/experiencias/…` | Reproducir; temblor visible a 390 px o pie solo de contexto; sin pie ni pantalón del dueño (o tratamiento D5); ≤ 1,2 pantallas | Gate correcto. Falta concretar el formato (P2-5). El H2 6 no puede adelantar su resultado (P1-3) |
| Clip comiendo de pie (H2 3) | idem | Pendiente (D4) | Las mismas; si no llega, se retira sin prometerlo | Correcto |
| Tabla de registro (H2 6) | En el cuerpo, `TablaApilable` | Planificado | 390 y 1366 px, claro y oscuro | Correcto: props fijadas y fila sin datos inventados |
| 3 ilustraciones | `/images/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; hero primero como referencia | Rasgos senior a 390 px | El prompt 3 está incompleto (P1-4) |
| Video narrado | — | No prometido | — | Correcto |
| 9 enlaces internos | Sección 5 | — | — | Los 9 devuelven 200 en producción. El encaje del spoke 2 es débil (P2-2) |

---

## Observaciones sobre la prueba del método de palabras clave

1. **Las observaciones de R1 están atendidas.** Las semillas por país están guardadas. La salida bruta no se guardó, y está declarado. La cifra de referencia queda definida: la principal frente al grupo temático, con la cuadratura aproximada en México (unas 4.770 sin «remedios») y en España (unas 2.500). Hay reglas para la búsqueda genérica igual a la principal (se fusiona) y para los términos «con cuidado» (fuera de títulos y preguntas), más el aviso de deriva clínica. Las seis propuestas quedan como «pendientes de decidir al final de la prueba» en `metodo-palabras-clave-brief.md`. Es correcto: no se convirtieron en regla durante la prueba.
2. **Las semillas se registraron a posteriori.** Se añadieron después de la R1 y no se pueden contrastar con la consulta. Propuesta: que el método pida guardar las semillas en el momento de consultar, no reconstruirlas después.
3. **Regla nueva sin resolver: la FAQ frente al «una vez».** Las preguntas de la FAQ reutilizan secundarias de forma natural (P2-6). El método debería decir si una pregunta de la FAQ cuenta como uso propio de una secundaria.
4. **La deriva clínica no desaparece al mover la palabra.** «Mi perro tiembla en reposo» se llevó al H2 de definición, como pedía R1, pero el clip de Luna echada también se movió allí (P2-6). Propuesta para el registro del método: al ubicar una secundaria de matiz clínico, comprobar también qué material del caso real queda en esa misma sección.

Propuesta de registro en `docs/seo/metodo-palabras-clave-brief.md` (no lo edito; lo decide otra sesión o el propietario): «2026-11-30, auditoría R2 del brief: ajustes de R1 aplicados; las semillas se guardaron a posteriori; falta una regla de FAQ frente a "una vez"; la deriva clínica depende también de qué material del caso comparte la sección».

---

## Efecto cascada

- **Artículo:** todavía no existe ningún `.mdx`, así que no hay herencia.
- **Otros briefs:** no hay errores de identificador. La corrección de página de F7 (p. 215) solo importa si otro brief cita el paso 5 de las guías de AAHA 2015 con la p. 214. F1, F2 y F3 no aparecen en otros briefs ni en artículos publicados (búsqueda de `PMC11951301`, `33769611` y `shakyyyy` en `briefings/` y `src/content/blog/`).
- **Auditoría R1:** su validación de «paso 5, p. 214» era errónea. Queda corregida en este informe.
- **Inventario:** correcto (`[~]`). El desfase de `miedo-polvora` que señaló R1 quedó corregido en el commit de la v2 (`[x]`).

---

## Lo que sí funciona (no romperlo al corregir)

- **La Sección 2 es ahora un registro cerrado.** Cada hecho nuevo de la v2 sale literal de las aclaraciones del 2026-11-30. La línea «No consta» incluye D1 y las fechas de los episodios. La regla «al menos dos posibilidades de fuente + no sabemos cuál es el caso de Luna» es el criterio correcto: la corrección de la FAQ 5 y la FAQ 6 consiste en aplicarla.
- **H2 3:** «Lo que el veterinario tendrá que separar» junta F3, F1, F8 y F4 y usa su discrepancia como argumento para grabar. Saca el pronóstico de F3 del caso de Luna y la bajada de peso del H3 de músculo. Es el modelo para el resto del artículo.
- **H2 4:** el H3 «Por qué este detalle importa» recoge exactamente el matiz de F1 y F2 (13/17 frente a 4/17; mioclonía y neuromiotonía).
- **La fila de registro** con «no consta» en tres celdas es la conducta correcta frente a un dato que falta.
- **Gate de los videos:** visibilidad a 390 px con plan alternativo, dimensiones, D5 y pie fiel al episodio. Llevar el clip de las caricias al H2 1, fuera del H2 de patas traseras, deshace el refuerzo diagnóstico que señaló R1.
- **Lagunas honestas:** babeo y diarrea retirados y anotados; anunciarse con la voz como experiencia y sugerencia, sin fuente; las teorías de F3 «sin estudios publicados, según la propia autora» (literal en la fuente: «There are no published studies»).
- **Prompts 1 y 2:** los cinco rasgos senior, exclusiones concretas, la línea de rechazo y la referencia inspeccionada antes de derivar. El hero graba en horizontal, en coherencia con «Graba bien» y con el video D4.
- **Palabras clave:** decisiones anotadas en la tabla, como la fusión de «mi perro tiembla», el lugar de «en reposo» y la excepción del slug, y la FAQ 2 responde a la intención de «remedios» sin copiar la expresión.

---

## Qué corregir, en orden (para una sesión aparte)

No editar este informe. Aplicar en `briefings/briefing-por-que-tiembla-mi-perro-viejo.md` y subir a v3.

1. **Fuentes (Sección 3).**
   - F7: cambiar «(paso 5, p. 214)» por «(paso 5, p. 215)».
   - F8: cambiar «algunos perros mayores dejan de mostrar…» por «algunos perros de más edad (frente a los jóvenes en los que empieza el problema) dejan de mostrar…». Aplicar el mismo cambio en el H2 2, H3 «Cuando el miedo es nuevo».
   - F1: añadir el H2 6. F5: añadir el H2 5. Hacerlo también en la tabla del contrato (9.2) y en el `Sustentado en` del H2 5.
   - Lagunas: añadir «"Decaído", "no puede caminar o se cae", "no para de temblar" y "si deja de comer, llamar hoy": criterio de seguridad del sitio, sin fuente específica».
2. **FAQ 5 (P1-1):** sustituir la respuesta por el texto propuesto en el P1-1.
3. **FAQ 6 (P1-2):** sustituir la respuesta por el texto propuesto en el P1-2.
4. **H2 6, «Graba bien» (P1-3):** sustituir «Lo que aprendimos con Luna: … cuesta ver el temblor» por «Con Luna: el primer video es vertical y muy cercano; para el veterinario sirve más un plano entero en horizontal y luego uno de cerca». Añadir: «la frase sobre si se ve el temblor solo entra si el gate de la Sección 11 lo confirma».
5. **Imagen 3 (P1-4):** en el prompt, sustituir «ojos cerrados con párpados algo caídos» por «ojos cerrados, algo hundidos en la órbita, con párpados algo caídos».
6. **Expediente en el brief (P2-3):**
   - Sección 2: «No hay registro escrito» → «No consta registro escrito (el texto no lo afirma ni lo niega)».
   - Quitar «Ahora» en la situación 4 y en el H2 2 (c).
   - H2 5: «pedir una consulta» → «llevarla a consulta».
   - H2 1: atribuir la comparación con el caballo a la situación de comer de pie.
   - En «No consta», añadir: «efecto de hablarle antes sobre el temblor de Luna; efecto del plato elevado sobre el temblor de Dakota».
7. **Spoke 2 (P2-2):** elegir entre (a) la excepción aprobada por el propietario, con el motivo «ningún spoke del pilar 2 trata temblores», o (b) mantener la procesionaria con el ancla «si pudo tocar o lamer algo tóxico (como la oruga procesionaria en España)» y anotar que no aporta datos sobre el temblor.
8. **Videos (P2-5):** «un solo archivo con video-01 y video-02 unidos; `width` y `height` del archivo recortado; póster de un fotograma del clip».
9. **H2 1 y palabras clave (P2-6):**
   - Situar el clip con el H3 «Cómo se ve: fino, fuerte, a golpes» y añadir «el texto no clasifica el clip de Luna en las categorías de F1».
   - Decidir si las preguntas de la FAQ cuentan como uso de una secundaria y anotarlo en la regla de la Sección 1.
   - Mover las seis casillas sueltas del final de la Sección 11 a la Sección 10.
10. Subir la versión (v3), anotar «R2 APTO CON RESERVAS» en el historial y en la última casilla de la Sección 11, y dejar escrito que los cambios se limitaron a esta lista. Si la corrección se sale de esta lista, pedir la R3 (última ronda) a otra sesión antes de redactar. Si no se sale, el brief puede pasar a redacción, y la auditoría del artículo comprobará los puntos 9.4 y 9.6 del contrato sobre el `.mdx`.
