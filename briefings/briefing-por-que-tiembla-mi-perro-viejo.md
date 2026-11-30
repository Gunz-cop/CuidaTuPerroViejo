# 📋 BRIEF DE CONTENIDOS TÉCNICO: ¿Por qué mi perro tiembla? Lo que significa en un perro mayor y cuándo ir al veterinario
**Sitio:** cuidatuperroviejo.com | **Pilar:** Salud de Perros Mayores | **Tipo:** Artículo spoke (Astro/MDX)

> [!NOTE]
> **Redacción:** ✅ texto redactado en `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx` el 2026-11-30 (entrega: `docs/contenido/por-que-tiembla-mi-perro-viejo/entrega-redaccion.md`). Pendientes: 3 imágenes y videos.
>
> **Producción visual (2026-11-30):** ilustraciones generadas con fal.ai. El modelo generó un **beagle macho** en vez de la hembra pedida; el propietario decidió no regenerar: alt, pies y nombres de archivo van en masculino (`beagle-senior-nervioso-cuidadora-habla.webp`, `beagle-senior-dormido-cuidador-observa.webp`) y los pies de video dicen que el beagle es ilustrativo, no Luna. Uso en `docs/contenido/por-que-tiembla-mi-perro-viejo/uso-fal-ai.md`.
>
> **Estado:** v2.1, 2026-11-30. Corrige la auditoría R1 (NO APTO: 1 P0, 5 P1, 9 P2; `docs/contenido/por-que-tiembla-mi-perro-viejo/auditoria-brief-r1.md`). Pendiente de auditoría R2 en otra sesión (quedan dos rondas). Primera aplicación del [método de palabras clave en prueba](../docs/seo/metodo-palabras-clave-brief.md): la tabla de palabras clave de la Sección 1 es intencional.
>
> **Historial:** v1 (2026-11-30, `7372572`) → R1 NO APTO → v2 (`d2d11c9`) → R2 APTO CON RESERVAS (`docs/contenido/por-que-tiembla-mi-perro-viejo/auditoria-brief-r2.md`) → v2.1 (este archivo): corrige solo los 4 P1 y los P2 de la R2, línea por línea. Cambios: hechos de Luna limitados al expediente y a las aclaraciones del dueño del 2026-11-30; el paso «por qué pasa» se plantea como posibilidades que separará el veterinario; matices de F1, F2, F3, F7 y F8; tabla de registro con el episodio fechado; plan y gate de videos rehechos; prompts 2 y 3 completos; decisiones de palabras clave anotadas.

---

## 1. DATOS, METADATOS Y FRONTMATTER MDX

| Campo | Valor |
|---|---|
| **Título H1** | ¿Por qué mi perro tiembla? Lo que significa en un perro mayor y cuándo ir al veterinario |
| **Título SEO (seoTitle)** | ¿Por qué mi perro tiembla? Guía para perros mayores (51 car., contados con `len()`) |
| **Keyword Principal** | por qué mi perro tiembla |
| **Keywords Secundarias** | mi perro tiembla como si tuviera frío · mi perro tiembla y está decaído · mi perro tiembla mucho · mi perro tiembla cuando duerme · mi perro tiembla y no puede caminar · qué hacer si mi perro tiembla · mi perro tiembla en reposo |
| **Slug** | `por-que-tiembla-mi-perro-viejo` |
| **Meta descripción** | ¿Por qué mi perro tiembla? En un perro mayor, fíjate en cuándo pasa: comiendo, con frío, con miedo o dormido. Qué es normal, qué es urgente y cómo grabarlo. (156 car., contados con `len()`) |
| **Ruta Relativa** | `/salud-perros-mayores/por-que-tiembla-mi-perro-viejo` |
| **Pilar** | Salud de Perros Mayores |
| **Ruta Pilar** | `/salud-perros-mayores` |
| **Intención Principal** | Informacional y de tranquilidad: el dueño ve temblar a su perro mayor y quiere saber si es normal o si es grave. |
| **Intención Secundaria** | Práctica: qué observar, qué hacer en casa, qué señales obligan a ir hoy al veterinario y cómo llevar la información a la consulta. |
| **Variante de idioma** | Español neutro (público de México, España, Argentina y Chile). De tú, sin voseo ni regionalismos. Las palabras costarricenses del dueño («ocupa veterinario», «temblorina», «vacilante», «chinear») solo dentro de citas suyas y con sentido claro por el contexto. |
| **Objetivo Global** | 4.800 palabras (rango 4.100–5.500), decisión del propietario del 2026-11-30 para no meter relleno (el sitio suele rondar 6.000). Seis decisiones distintas, una por H2: qué es un temblor, cuándo tiene explicación cotidiana, qué pasa con las patas traseras de un perro mayor, qué significa temblar dormido, cuándo es urgente y qué hacer y llevar al veterinario. |
| **Fecha brief** | 2026-11-30 (v2) |

### Palabras clave con datos (método en prueba)

Consulta de Ubersuggest del 2026-11-30 en cuatro países (MX, ES, AR, CL). Detalle en `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`.

| Rol | Búsqueda | Volumen aprox. (4 países) | SD | Dónde va |
|---|---|---|---|---|
| Principal | por qué mi perro tiembla (y «porque», «por que», «porque un perro tiembla») | ≈ 3.850 | 6–24 | `title`/H1, `seoTitle`, `metaDescription`, `keywordPrincipal`, **primer párrafo** de la introducción (después de la escena de apertura, como la pregunta del lector) y una vez en el H2 1 |
| Fusionada con la principal | mi perro tiembla | ≈ 940 | 13–16 | Misma intención genérica que la principal; no se le asigna sitio propio. Aparece de forma natural en el texto |
| Secundaria | mi perro tiembla como si tuviera frío | ≈ 1.350 | 11–26 | H2 2, H3 «Frío» |
| Secundaria | mi perro tiembla y está decaído | ≈ 1.200 | 9–22 | H2 5 (texto y `AlertBox danger`) |
| Secundaria | mi perro tiembla mucho | ≈ 770 | 13–21 | H2 1, H3 «Cómo se ve» |
| Secundaria | mi perro tiembla cuando duerme | ≈ 710 | 15–23 | Título del H2 4 |
| Secundaria | mi perro tiembla y no puede caminar | ≈ 520 | 6–32 | H2 5, `AlertBox danger` |
| Secundaria | qué hacer si mi perro tiembla | ≈ 310 | 11–14 | Título del H2 6 |
| Secundaria | mi perro tiembla en reposo | 140 (ES) | 15 | H2 1, H3 sobre reposo y acción (definición), **no** en el H2 3 para no empujar a un diagnóstico de Luna |
| Opcional | temblor perro mayor | 90 (ES) | 13 | H2 3, solo si sale natural |
| Pregunta | mi perro tiembla y se esconde | 110 (ES) | 16 | H2 2, H3 «Miedo» |
| Pregunta | mi perro tiembla y no quiere comer | 110 (ES) | 11 | FAQ 1 |
| Con cuidado | … remedios caseros | ≈ 370 (MX, AR) | 11 | **No se usa la expresión** en títulos ni preguntas. La FAQ 2 pregunta «qué puedo hacer en casa» y responde por qué no dar medicamentos ni remedios sin veterinario. |

Reglas: la principal y cada secundaria aparecen **una vez de forma natural en el sitio asignado** (además pueden repetirse en una pregunta del FAQ si la pregunta lo pide, como la FAQ 1 o la 4); no se repiten en cada párrafo ni se fuerzan en títulos que suenen raros. Las variantes senior («perro viejo tiembla») tienen 0 búsquedas: el enfoque senior va en el H1, el slug y el contenido. El slug contiene la principal reordenada y con «viejo»; se acepta así para mantener el enfoque senior (excepción declarada en el contrato).

### Bloque de Frontmatter MDX

```yaml
---
title: "¿Por qué mi perro tiembla? Lo que significa en un perro mayor y cuándo ir al veterinario"
seoTitle: "¿Por qué mi perro tiembla? Guía para perros mayores"
metaDescription: "¿Por qué mi perro tiembla? En un perro mayor, fíjate en cuándo pasa: comiendo, con frío, con miedo o dormido. Qué es normal, qué es urgente y cómo grabarlo."
pilar: "salud-perros-mayores"
keywordPrincipal: "por qué mi perro tiembla"
heroImage: "/images/blog/por-que-tiembla-mi-perro-viejo/beagle-senior-tiembla-comiendo-grabacion.webp"
heroImageAlt: "Beagle tricolor mayor, de cara blanca, come de pie de un plato en el suelo mientras su cuidador, agachado a su lado, la graba con el móvil"
status: "Publicado"
datePublished: "{{FECHA_DE_PUBLICACION}}"
perros: ["luna", "dakota"]
---
```

`perros` lleva a las dos porque Dakota aparece con hechos documentados (comedero elevado). Si en la redacción Dakota queda fuera, dejar solo `["luna"]`.

---

## 2. PROCEDENCIA DEL MATERIAL Y VALOR PROPIO

**Tipo:** Experiencia aportada por el propietario.

**Procedencia:** `docs/experiencias/luna-temblor-patas-2026-11-21/README.md`: relato del 2026-11-30 y «Aclaraciones del dueño» del mismo día, depurados solo en la forma. Dos videos reales de Luna (`video-01.mp4`, 6,3 s; `video-02.mp4`, 10,5 s; clip original del 2026-11-21, 9:03 p. m., verticales 406 × 720). Un tercer video (comiendo de pie, en horizontal) está comprometido por el dueño y pendiente (D4). El peso de Luna (13 kg → ~15 kg) consta en `docs/experiencias/luna-mente-joven-cuerpo-viejo-2026-11-18/README.md`. Costa Rica; se puede decir (ya publicado en `perro-viejo-se-cree-cachorro.mdx`).

**Hechos documentados que la redacción puede usar (no hay más):**

- **Luna**, beagle hembra nacida en 2015 (11 años), siempre ha sido muy nerviosa. Bajó hasta 13 kg y hoy ronda los 15; su veterinario permite darle un poco de lo que come la familia siempre que coma y no baje de peso.
- **Patrón del temblor (todas las situaciones):** intermitente. Un temblor de un segundo, una pausa de unos dos segundos, otro temblor de un segundo, y así; no tiembla minutos seguidos. El dueño lo describe como un temblor «muscular», no «de hueso».
- **Cinco situaciones:**
  1. **Mientras la acaricia** (≈ 2 meses): se sienta frente a él pidiendo cariño, se echa, le pone la panza y empieza a temblar entera, patas delanteras y traseras. Pasa más o menos una de cada cinco veces que la acaricia en el día. Al principio pensó que era frío, pero se volvió más constante; no comprobó el frío, pero ve un patrón: **le pasa incluso estando en su cama**. El video del 2026-11-21 es de una de estas veces: llegó, se echó a su lado y nada más echarse empezó a temblar.
  2. **Comiendo de pie, plato en el suelo** (≈ desde inicios de 2026): le tiemblan sobre todo las patas traseras; está «como tensa». El dueño lo compara con los caballos en reposo a los que de pronto se les sacuden los músculos. Al terminar y caminar con normalidad, se le pasa. Él se pregunta si es por la postura rígida.
  3. **Mirando comer a la familia** (≈ 1 año): le tiembla todo el cuerpo, cuello, cabeza y las cuatro patas, como un perro empapado que tirita. En casa lo llaman en broma «bailar conga» y dicen «vea ese perro, qué frío que tiene». Lo atribuyen a las ganas de comer. A veces le dan un poco. **Cuando terminan de comer, deja de temblar.**
  4. **Cuando el dueño se acerca sin hablarle** (sin fecha): se pone nerviosa y tiembla mucho, «como si se estuviera desarmando». Cuando él le habla, se va calmando. Nunca le ha pegado; él lo atribuye a la incertidumbre. **Le habla a propósito y la mima («la chineo»).** No consta qué efecto tiene hablarle antes de acercarse. Ejemplo de su carácter: una vez, cuando el viento movía la puerta del baño, se fue a otra habitación o al cuarto de pilas (lavadero).
  5. **Dormida** (≈ 3–4 meses): duerme tranquila y le tiemblan las patas traseras sin despertarse. Es lo que más le llamó la atención. **No la despierta.**
- **El cambio de lectura:** durante un año lo vieron como «una gracia de la perra». El temblor de patas traseras comiendo y, sobre todo, dormida, le hizo pensar que había que llevarla al veterinario. Desde entonces la graba para enseñarle los videos al veterinario en una futura consulta. **No consta un registro escrito**; lo que consta es el relato y los videos. **Todavía no la han llevado** porque no pasa todo el tiempo.
- **Hipótesis del dueño (no diagnósticos):** algo neurológico, inicio de displasia de cadera o debilidad por pérdida de músculo y grasa tras la bajada de peso.
- **Dakota** (beagle nacida en 2014, sobrepeso, displasia de cadera diagnosticada): también le tiemblan las patas traseras al comer de pie. El dueño le subió el plato para que pueda comer sentada y a veces le pone el comedero junto a la cama. No consta qué efecto tiene en el temblor.
- **Antecedentes de Luna ya publicados** (solo contexto, nunca causa): resbalones, a veces se queda a medio camino al echarse o baja de golpe, crujido ocasional, caídas de cachorra y sospecha de algo en el cuello.
- **No consta:** si ha tenido decaimiento, falta de apetito, quejidos o dificultad para levantarse en relación con los temblores (D1); fecha, hora o duración de episodios concretos salvo el grabado.

**Límites:** no hay valoración veterinaria del temblor. El artículo **no dice qué tiene Luna** ni deja que el orden de las explicaciones lo sugiera. Regla de redacción para cada H2: tras el momento de Luna, el paso «por qué pasa» presenta **al menos dos posibilidades de fuente** que el veterinario tendrá que separar y termina con una frase del tipo «no sabemos cuál es el caso de Luna; por eso la vamos a llevar».

**Hilo narrativo principal:** Luna. Dakota aparece solo como contraste en el H2 3 (comedero) y no tiene cierre propio.

**Declaración para el lector:** en la introducción, una frase: lo que se cuenta es lo que vemos en casa con Luna, que todavía no ha visto el veterinario por esto; los videos son reales.

**Pregunta del lector y respuesta práctica:** «Mi perro mayor tiembla: ¿es normal, es frío, es miedo, es dolor o es grave?». Respuesta: el temblor se interpreta por **cuándo aparece, qué parte tiembla y qué lo detiene**; con eso se separa lo cotidiano de lo urgente y se prepara una consulta útil (video y notas).

**Aportación propia:** (1) un caso real con cinco contextos distintos del mismo perro, con cronología, que enseña a leer el contexto mejor que una lista de causas; (2) videos reales del temblor; (3) una tabla de registro que el lector puede copiar; (4) el contraste con lo que las fuentes describen como temblor verdadero (rítmico, que en la mayoría de los casos cesa dormido, aunque no siempre). Ningún artículo publicado del sitio trata los temblores; los de petardos y pólvora solo los mencionan como signo de miedo.

**Chequeo de canibalización:** sin solapamiento con artículos publicados. Vecinos que **no deben absorberse**:
- «A mi perro viejo le fallan las patas traseras» (pilar 4, sin redactar): la debilidad de patas solo se menciona para decidir cuándo consultar.
- «Convulsiones y ataques epilépticos en la vejez» (pilar 2, sin redactar): las crisis solo se diferencian, sin manejo.
- «Trastornos del sueño en perros ancianos» (pilar 5, en briefing, `briefings/briefing-trastornos-sueno-perros-ancianos-llora-noche.md`): el H2 4 se limita a distinguir el movimiento dormido normal del que conviene consultar; no trata insomnio, llanto nocturno ni fases del sueño en detalle.
- «[P1-14] Tormentas y DANA: qué hacer cuando un perro senior tiembla…» (serie España, sin redactar): el temblor por miedo se trata en una sola H3 y enlaza a pólvora; no se desarrolla la fobia a tormentas.

**La historia va entretejida** (guía de voz y tono): sin H2 dedicado a Luna. Cada H2 práctico abre o continúa con un momento: **lo que nos pasó → por qué puede pasar → qué hicimos → qué debes hacer tú**.

---

## 3. FUENTES CIENTÍFICAS DE AUTORIDAD (SOURCE-FIRST)

> [!IMPORTANT]
> Verificadas el 2026-11-30 abriendo cada documento y confirmadas por la auditoría R1. Las fuentes secundarias se identifican como tales. Lagunas al final.

1. **F1. Cerda-Gonzalez S, Packer RA, Garosi L, Lowrie M, Mandigers PJJ, O'Brien DP, Volk HA.** «International veterinary canine dyskinesia task force ECVN consensus statement: Terminology and classification». *J Vet Intern Med* 2021;35(3):1218-1230. DOI 10.1111/jvim.16108 · PMID 33769611 · https://pmc.ncbi.nlm.nih.gov/articles/PMC8162615/
   * *Dato clave:* temblor = «movimientos oscilatorios rítmicos e involuntarios de una parte del cuerpo» (Sección 3, Tabla 1). Temblor en reposo frente a temblor de acción; el **postural u ortostático** «ocurre al estar de pie» y «se disipa con la actividad o al echarse» (4.1.2). Los temblores «solo deberían observarse despierto y cesan durante el sueño» (4.1). Lo rítmico distingue el temblor de otras contracciones involuntarias (4.1.1); las sacudidas de frecuencia variable son otra cosa (4.2.1). **Pero** la mioclonía «puede darse durante el sueño» (Tabla 1) y la actividad neuromiotónica y miocímica «persiste durante el sueño» (4.2.1). Los trastornos del movimiento cursan «sin cambios de conciencia» (Introducción). «La observación cuidadosa del paciente o de videos» ayuda a saber si el animal controla el movimiento (Sección 3).
   * *Límites:* consenso de terminología, no estudio de prevalencia. Leído verbatim hasta 4.2.1; lo posterior no se usa. No describe un «temblor senil».
   * *H2:* 1, 3, 4 y 6 (el video ayuda a ver si controla el movimiento).
2. **F2. Liatis T, Bhatti SFM, De Decker S.** «Generalized Tremors in Dogs: 198 Cases (2003–2023)». *J Vet Intern Med* 2025;39(3):e70062. DOI 10.1111/jvim.70062 · PMID 40152656 · https://pmc.ncbi.nlm.nih.gov/articles/PMC11951301/
   * *Dato clave:* 198 perros con temblor generalizado en un hospital de referencia. Causas: intoxicación 46 %, síndrome idiopático de temblor generalizado 24,7 %, hipocalcemia 6,6 %, meningoencefalitis 4,5 %, hipoglucemia 3 %, hipercalcemia 2,5 % (3.1, Tabla 1). Edad mediana de inicio: hipoglucemia 8,85 años e **hipercalcemia** 9,2 años; hipocalcemia 4 años (Tabla 2). Vómitos en el 37,4 % de las intoxicaciones (Tabla 2). De 17 perros evaluados dormidos, en 13 el temblor desaparecía y **en 4 seguía** (3.3). Pruebas recomendadas: hemograma, bioquímica con glucosa y electrolitos incluido calcio ionizado, amonio y ácidos biliares (Discusión).
   * *Límites:* retrospectivo, un solo centro de referencia, temblor **generalizado** (no el de patas traseras), sin video sistemático. Mediana de edad de la cohorte 3,2 años; solo el 16,7 % eran perros viejos (> 9 años). Los porcentajes describen a perros derivados, no a perros de casa.
   * *H2:* 4 y 5.
3. **F3. Shell L.** «The shakyyyyy......doogggg... (Proceedings)». dvm360, 1 oct 2008. https://www.dvm360.com/view/shakyyyyydoogggg-proceedings — **fuente secundaria** (ponencia de neuróloga, DACVIM).
   * *Dato clave:* apartado «Old Dog Hind Limb Tremors»: en perros a menudo muy viejos, temblor de inicio lento, leve, sobre todo en una o ambas patas traseras, «más evidente cuando el perro está de pie o sentado/echado en reposo» y que «puede desaparecer con el movimiento». Diagnóstico: por los signos clínicos. **Pronóstico:** «los signos pueden progresar lentamente, pero no parecen afectar negativamente al perro». Tratamiento: ninguno conocido. Etiología desconocida; la autora menciona como **teorías** neuropatía, dolor, artrosis, neoplasia y enfermedades medulares como la inestabilidad lumbosacra. En general, «los temblores verdaderos ceden durante el sueño». Enfoque: preguntar duración, exposición a tóxicos y descartar causas metabólicas con bioquímica.
   * *Límites:* ponencia de 2008, no estudio; las teorías no tienen estudios publicados según la propia autora. **El pronóstico benigno se refiere a ese cuadro y no se aplica a Luna.**
   * *H2:* 3 y 5.
4. **F4. Hoskins JD.** «Comprehensive case history important when evaluating involuntary movements». dvm360, 1 jun 2003. https://www.dvm360.com/view/comprehensive-case-history-important-when-evaluating-involuntary-movements — **fuente secundaria**.
   * *Dato clave:* la historia debe incluir si el movimiento está presente o no durante el sueño y qué situaciones lo alivian o lo empeoran; «se debe animar a los dueños a grabar los episodios en video». Describe temblores fisiológicos y esenciales en perros mayores, con temblor de acción de patas traseras que empeora con la actividad y la excitación.
   * *Límites:* artículo de 2003; su descripción no coincide del todo con F3 (F3: más evidente en reposo y desaparece con el movimiento). La discrepancia se usa como argumento para grabar, no para elegir una versión.
   * *H2:* 3 y 6.
5. **F5. Plessas J.** «Sleep disorders: differential diagnoses and treatment». *Vet Times*, 17 ago 2015. https://www.vettimes.com/news/vets/small-animal-vets/sleep-disorders-differential-diagnoses-and-treatment — **fuente secundaria**.
   * *Dato clave:* en la fase REM son movimientos normales las sacudidas faciales, el pedaleo e incluso vocalizar; son rápidos y duran segundos. En el trastorno de conducta del sueño REM hay movimientos violentos, aullidos o mordiscos, y el perro se despierta fácil y para de inmediato. En una crisis convulsiva cuesta despertarlo, puede orinarse o defecar y queda con cambios de conducta después. Ver videos de los episodios ayuda mucho al diagnóstico.
   * *Límites:* no dice si hay que despertar al perro que «sueña» ni cómo hacerlo; el texto no puede atribuirle ese consejo. La revisión de 2021 (Mondino et al., PMID 33556640) no pudo leerse y no se cita.
   * *H2:* 4 y 5 (señal de posible crisis en la `AlertBox danger`).
6. **F6. Packer RMA, Berendt M, … Volk HA.** «Inter-observer agreement of canine and feline paroxysmal event semiology and classification by veterinary neurology specialists and non-specialists». *BMC Vet Res* 2015;11:39. DOI 10.1186/s12917-015-0356-2 · PMID 25881213 · https://pmc.ncbi.nlm.nih.gov/articles/PMC4337258/
   * *Dato clave:* 14 veterinarios valoraron 83 videos de episodios; el acuerdo sobre si era una crisis epiléptica fue solo «aceptable» (κ = 0,40). Los videos ayudan pero «no deben ser lo único», siempre con historia, exploración y pruebas. Los videos caseros a menudo se pierden el inicio del episodio (Discusión, «Video limitations»).
   * *Límites:* trata de episodios paroxísticos y crisis, no de temblores de reposo; el 85 % de los videos venía de YouTube. Se usa para enseñar a grabar bien y con expectativas realistas.
   * *H2:* 6.
7. **F7. Hammerle M, Horst C, Levine E, et al.** «2015 AAHA Canine and Feline Behavior Management Guidelines». *J Am Anim Hosp Assoc* 2015;51:205-221. DOI 10.5326/JAAHA-MS-6527 · PDF: https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/behavior-management/2015_aaha_canine_and_feline_behavior_management_guidelines_final.pdf
   * *Dato clave:* Tabla 1 (p. 207), signos de ansiedad o malestar inespecíficos: «temblor, sacudidas» y «rigidez muscular (normalmente con temblores)», junto a jadeo, lamerse los labios, esconderse o postura baja. Los clientes reconocen fácilmente el temblor como signo de miedo (p. 207). Ante un problema de conducta: exploración física completa con pruebas diagnósticas (paso 5, p. 215).
   * *Límites:* guía de conducta general, no de perros mayores. No habla de anunciarse con la voz: eso es lo que hace el dueño con Luna.
   * *H2:* 2.
8. **F8. Mills DS, Demontigny-Bédard I, Gruen M, et al.** «Pain and Problem Behavior in Cats and Dogs». *Animals (Basel)* 2020;10(2):318. DOI 10.3390/ani10020318 · PMID 32085528 · https://pmc.ncbi.nlm.nih.gov/articles/PMC7071134/
   * *Dato clave:* «un animal con dolor será naturalmente más cauteloso y potencialmente ansioso» (Sección 2). Caso de un teckel con «temblor intermitente en la pata trasera izquierda» y descarga de peso a la otra pata estando de pie, interpretado como malestar (2.1). Entre un 28 y un 82 % de los casos de conducta derivados tenían un problema doloroso según la clínica (Resumen, Tabla 1). Los autores **plantean** («we speculate») que los perros de más edad (frente a los jóvenes, no necesariamente seniors) pueden aprender a suprimir ciertas señales defensivas aunque sigan con dolor (2.1).
   * *Límites:* casos de clínicas de referencia de conducta; el teckel es un caso ilustrativo. Leído verbatim hasta 2.3.
   * *H2:* 2 y 3.
9. **F9. Freeman LM.** «Cachexia and sarcopenia: emerging syndromes of importance in dogs and cats». *J Vet Intern Med* 2012;26(1):3-17. DOI 10.1111/j.1939-1676.2011.00838.x · PMID 22111652 (resumen leído vía Europe PMC).
   * *Dato clave:* la sarcopenia es la pérdida de masa magra que ocurre con la edad, sin enfermedad; la caquexia es la que acompaña a enfermedades crónicas; a menudo coinciden en perros mayores y se asocian a más enfermedad y mortalidad.
   * *Límites:* solo resumen. No relaciona la pérdida muscular con el temblor: **el texto no puede afirmar esa relación**; solo explica por qué el veterinario mirará el músculo de un perro mayor.
   * *H2:* 3.
10. **F10. PDSA (vets and vet nurses).** «Hypothermia in pets». Publicado dic 2021. https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/hypothermia-in-pets
    * *Dato clave:* tiritar es una respuesta natural para calentar el cuerpo; los animales mayores, pequeños o delgados tienen más riesgo porque regulan peor la temperatura; con frío intenso pueden **dejar de tiritar**; secar si está mojado, mantas por debajo y por encima, calentar de forma gradual y sin bolsas de agua caliente ni nada que queme; llamar al veterinario si se sospecha hipotermia.
    * *Límites:* guía para dueños del Reino Unido, sin autor individual ni fecha de revisión.
    * *H2:* 2, 5 y 6.

**Lagunas documentadas (no se cubren y el texto no las afirma):**
- Ninguna fuente estudia la relación entre temblor y displasia, artrosis o pérdida muscular; F3 menciona dolor, artrosis y neuropatía solo como teorías posibles. Las hipótesis del dueño se presentan como preguntas para la consulta.
- Las guías de dolor de la WSAVA 2022 y de la AAHA 2022 no pudieron leerse (403); no se citan.
- No hay evidencia sobre el comedero elevado y el temblor: es una adaptación de casa, contada como tal.
- No hay fuente sobre anunciarse con la voz antes de acercarse a un perro nervioso: es lo que hace el dueño con Luna, contado como experiencia y como sugerencia, no como dato.
- No hay fuente para «babeo» o «diarrea» como señales de alarma del temblor: no se incluyen.
- No hay cifra de cuántos perros mayores tiemblan.

---

## 4. REQUISITOS TÉCNICOS DE ASTRO Y MDX

* **Importaciones obligatorias** (primera línea del cuerpo):
  ```mdx
  import AlertBox from '../../components/AlertBox.astro';
  import FAQ from '../../components/FAQ.astro';
  import TablaApilable from '../../components/article/TablaApilable.astro';
  ```
* **Tabla de registro:** `<TablaApilable label="Registro de episodios de temblor" compacta>` envolviendo una `<table>` con `<thead>` y `data-label` en cada `<td>`. Celdas de una frase.
* El cuerpo no empieza con `#`. Párrafos de 3 líneas en móvil como máximo. H3 cada 150–200 palabras.
* Imágenes: `<img src="/images/blog/por-que-tiembla-mi-perro-viejo/{{nombre}}.webp" alt="{{alt}}" width="1200" height="675" loading="lazy" decoding="async" />`.
* **Videos reales de Luna:** patrón de `perro-viejo-se-cree-cachorro.mdx` (`<video controls muted playsinline preload="metadata" poster="…" width="…" height="…">` + `<source … type="video/mp4" />`), sin audio, con las dimensiones reales del archivo final:
  - **Clip de caricias:** un solo archivo con los dos tramos unidos (video-01 y luego video-02, mismo episodio), recortado y sin audio. Dimensiones: las del archivo final tras el recorte (como máximo 406 × 720, vertical); se ponen en `width`/`height` con esos valores. Póster: un fotograma del propio clip en el que se vea a Luna entera, exportado a `.webp`. El clip va centrado y con ancho máximo para que en móvil no pase de ~1,2 pantallas (regla de apoyos visuales), en el **H2 1**, H3 «Cómo se ve: fino, fuerte, a golpes», y su pie dice: «Video real de Luna, 11 años, el 21 de noviembre de 2026: tiembla entera, echada, mientras pide caricias». No se presenta como ejemplo del temblor de patas traseras.
  - **Clip comiendo de pie** (pendiente, D4; horizontal): va en el **H2 3**, con sus dimensiones reales y pie «Video real de Luna comiendo de pie: le tiemblan sobre todo las patas traseras». Si no llega antes de redactar, el H2 3 se escribe sin video y no lo promete.
  - **Pie y pantalón del dueño:** recortar el encuadre si no corta a Luna. En video-02 las patas delanteras apoyan en su pie: ahí se acepta encuadre parcial o difuminado, según decida el propietario (D5). Autorización de uso: concedida el 2026-11-30.
* TOC automático (`PostReader.astro`): no añadir índice.

---

## 5. ENLAZADO INTERNO OBLIGATORIO (INTERLINKING)

| Tipo | Texto ancla (orientativo) | URL | Estado | Dónde |
|---|---|---|---|---|
| Pilar | salud de perros mayores | `/salud-perros-mayores` | ✅ | Introducción o conclusión |
| Spoke 1 (mismo pilar) | revisión veterinaria del perro mayor | `/salud-perros-mayores/chequeo-geriatrico-canino` | ✅ | H2 6 |
| Spoke 2 (mismo pilar) | qué hacer ante un tóxico como la procesionaria | `/salud-perros-mayores/procesionaria-pino-perros` | ✅ | H2 5, en «Qué pedirá el veterinario», como ejemplo de primeros auxilios ante un tóxico. El ancla **no** sugiere que la procesionaria cause temblores (ese artículo no los menciona) y no se trasladan datos suyos. Si el propietario prefiere, se retira y se declara la excepción de un solo spoke. |
| Calculadora | calculadora de calidad de vida | `/herramientas/calculadora-calidad-vida-perros` | ✅ | H2 6 o conclusión |
| Relacionado | miedo a la pólvora | `/salud-mental-emocional-perros/miedo-polvora-perros-mayores` | ✅ | H2 2, H3 «Miedo» |
| Relacionado | cuando la agresividad tardía es dolor | `/salud-mental-emocional-perros/agresividad-tardia-perros-mayores-dolor` | ✅ | H2 2 |
| Relacionado | perro viejo que se cree cachorro (músculo y peso de Luna) | `/movilidad-dolor-perros-mayores/perro-viejo-se-cree-cachorro` | ✅ | H2 3 |
| Relacionado | cama ortopédica | `/movilidad-dolor-perros-mayores/cama-ortopedica-perros-mayores-displasia-artrosis` | ✅ | H2 3 o H2 4 |
| Relacionado | prevención de caídas | `/movilidad-dolor-perros-mayores/prevencion-caidas-perro-mayor` | ✅ | H2 3 |

No enlazar «patas traseras», «convulsiones» ni «trastornos del sueño»: no están publicados.

---

## 6. ESTRUCTURA DETALLADA Y PRESUPUESTO DE PALABRAS

> **Target total: 4.800 palabras (rango 4.100–5.500).** Desviación por sección ±15 %.

### INTRODUCCIÓN — Target: ~350 palabras

* **Momento de la historia (apertura):** la «conga». Luna mira comer a la familia y tiembla entera; en casa se ríen, «vea ese perro, qué frío que tiene»; cuando terminan de comer, deja de temblar. Durante un año fue una gracia. Hasta que la vieron temblar dormida (presentar el giro sin desarrollarlo: se cuenta en el H2 4).
* **En el primer párrafo**, después de la escena, la keyword principal como pregunta del lector («¿Por qué mi perro tiembla?»).
* Idea central: en un perro mayor, el temblor se lee por **cuándo aparece, qué parte tiembla y qué lo detiene**. Promesa: qué es normal, qué es urgente y cómo llevarlo al veterinario.
* Declaración de procedencia (una frase): es lo que vemos en casa con Luna, que todavía no ha visto el veterinario por esto; los videos son reales.
* **AlertBox info** (borrador): `<AlertBox type="info" title="Si tu perro está temblando ahora mismo">` — mira primero las señales de alarma del H2 5 (enlace de ancla); si no hay ninguna, sigue leyendo con calma y graba un video.

### H2 1 — Qué es un temblor y qué no lo es — Target: ~550 palabras
* *Sustentado en:* F1.
* *Keywords:* principal (una vez) · «mi perro tiembla mucho» · «mi perro tiembla en reposo».
* *Momento de la historia:* cómo describe el dueño el temblor de Luna: un segundo de temblor, dos de pausa, otro segundo; «muscular, no de hueso». (La comparación con el caballo es solo de la situación comiendo de pie: va en el H2 3.) **El clip de caricias** (vertical) va en el H3 «Cómo se ve: fino, fuerte, a golpes», no junto a la definición de reposo, para que no se lea como ejemplo de temblor en reposo.
* `### Un movimiento rítmico que no controla` — definición de F1 en palabras sencillas; lo rítmico es lo que lo distingue.
* `### En reposo o en acción` — **definición** (solo aquí): temblor en reposo frente a temblor de acción; el postural u ortostático aparece de pie y se disipa al moverse o al echarse (F1). Usar «mi perro tiembla en reposo» de forma natural. Sin aplicarlo a Luna.
* `### Cómo se ve: fino, fuerte, a golpes` — «tiembla mucho» como pregunta del lector: lo que cuenta no es solo la intensidad sino el ritmo, la parte del cuerpo y si está consciente. Sacudidas de frecuencia variable y convulsiones son otras cosas que el veterinario distingue (F1: el temblor no cambia la conciencia).

### H2 2 — Frío, emoción y miedo: cuando el temblor tiene explicación — Target: ~650 palabras
* *Sustentado en:* F7, F8, F10.
* *Keywords:* «mi perro tiembla como si tuviera frío» · pregunta «mi perro tiembla y se esconde».
* *Momentos de la historia:* (a) la «conga»: tiembla entera, como mojada, y deja de temblar cuando terminan de comer; (b) las caricias: al principio el dueño pensó que era frío, pero le pasa incluso en su cama; (c) cuando el dueño se acerca sin hablarle tiembla «como si se desarmara» y se calma cuando él le habla; ahora le habla a propósito y la mima. Luna siempre ha sido nerviosa (una vez, la puerta del baño movida por el viento).
* `### Frío` — F10: tiritar calienta; los perros mayores y delgados tienen más riesgo; con frío intenso pueden dejar de tiritar (por eso «ya no tiembla» no siempre es buena señal). Qué hacer: secar, mantas, calor gradual. Consejo para el lector (no hecho de Luna): si el temblor sigue cuando ya está seco y abrigado, piensa en otra causa. Momento (b): en Luna, que le pase también en su cama hizo dudar al dueño de que fuera frío.
* `### Emoción y ganas` — la conga; deja de temblar cuando acaba la comida. Para el lector: anotar si su temblor de emoción se apaga siempre cuando cambia la situación (observación a comprobar, sin presentarla como regla de fuente).
* `### Miedo` — F7: temblor y rigidez muscular están entre los signos de ansiedad, junto a esconderse, jadear o la postura baja. Momento (c) y lo que hace ahora el dueño: le habla y la mima. Para el lector, como sugerencia: anunciarse con la voz antes de acercarse a un perro mayor nervioso. Enlace a pólvora.
* `### Cuando el miedo es nuevo` — F8: el dolor vuelve a un perro más cauteloso y ansioso; los autores plantean que, con la edad, un perro puede aprender a dejar de mostrar ciertas señales defensivas aunque siga con dolor. Un perro que empieza a temblar o asustarse más de viejo merece una revisión (F7: ante un cambio de conducta, exploración completa con pruebas). Enlace a agresividad tardía.

### H2 3 — Patas traseras que tiemblan en un perro mayor — Target: ~700 palabras
* *Sustentado en:* F1, F3, F4, F8, F9.
* *Keyword opcional:* «temblor perro mayor».
* *Momentos de la historia:* (a) Luna comiendo de pie con el plato en el suelo: patas traseras tensas, se le pasa al caminar (y, si llega, el clip horizontal comiendo de pie, D4); (b) Dakota, con displasia y sobrepeso, igual; el dueño le subió el plato y a veces se lo pone junto a la cama para que coma sentada.
* `### Lo que el veterinario tendrá que separar` — tras el momento (a), **varias posibilidades juntas**, ninguna como respuesta: F3 describe en perros muy mayores un temblor leve de patas traseras, más visible de pie o en reposo, de causa desconocida (con teorías como dolor, artrosis, neuropatía o problemas de columna) y que no parece afectar al perro; F1 describe el temblor postural que aparece de pie y se va al moverse; F8 recuerda que un temblor de una pata trasera con descarga de peso puede ser malestar; F4 lo describe empeorando con la actividad. Las descripciones no coinciden y por eso el veterinario necesita verlo. Cerrar con: no sabemos cuál es el caso de Luna; por eso la grabamos y la vamos a llevar. **No aplicar a Luna el pronóstico de F3.**
* `### De pie: qué mirar` — **observación práctica** (sin repetir la definición del H2 1): si reparte el peso, si levanta o descarga una pata (F8), si se le pasa al caminar o al echarse, si tiembla una pata o las dos.
* `### Músculo y edad` — F9: con la edad se pierde masa muscular (sarcopenia) y con enfermedades también; el veterinario mirará el músculo de cualquier perro mayor. **No afirmar que eso cause el temblor.** La bajada de peso de Luna no va en este H3: va en el H2 6 como una de las preguntas que el dueño llevará. Enlace a «se cree cachorro».
* `### Adaptaciones de casa` — el plato de Dakota: comer sentada le quita esfuerzo; cama firme, suelo que no resbale (enlaces a cama ortopédica y prevención de caídas). En afirmativo: hacerle la vida más fácil y además llevarlo a revisar.

### H2 4 — Mi perro tiembla cuando duerme: sueño normal o algo que contar — Target: ~550 palabras
* *Sustentado en:* F1, F2, F5.
* *Keyword:* «mi perro tiembla cuando duerme» (en el título del H2).
* *Momento de la historia:* hace 3 o 4 meses, Luna dormida, tranquila, y las patas traseras tiemblan sin despertarse. El dueño no la despierta. Fue lo que convirtió «la gracia» en «hay que llevarla» y empezó a grabarla.
* `### Moverse soñando es normal` — F5: en la fase REM son normales sacudidas, pedaleo y algún ruido; son rápidas y duran segundos.
* `### Por qué este detalle importa` — la mayoría de los temblores verdaderos ceden dormido (F1, F3; en F2, 13 de 17), y muchas sacudidas del sueño son normales (F5). Pero hay movimientos anormales que siguen dormido: en F2, 4 de 17 seguían temblando; F1 describe mioclonía que puede darse dormido y actividad muscular que persiste. Conclusión para el lector: un movimiento dormido no se descarta ni se diagnostica en casa; se graba y se cuenta. Cerrar con: no sabemos qué es lo de Luna; es justo lo que vamos a enseñar en la consulta.
* `### Señales que no son sueño normal` — F5: movimientos violentos, aullar o morder dormido; si cuesta mucho despertarlo, si se orina o defeca, o si al despertar está desorientado un rato (lo que se ve en una crisis). Qué hacer: observar sin sobresaltarlo, fijarse en cómo despierta, grabar. No atribuir a F5 ningún consejo sobre cómo despertarlo.

### H2 5 — Señales de alarma: cuándo el temblor es urgente — Target: ~550 palabras
* *Sustentado en:* F2, F3, F10.
* *Keywords:* «mi perro tiembla y está decaído» · «mi perro tiembla y no puede caminar».
* *Momento de la historia:* breve y solo con hechos: los temblores de Luna aparecen en situaciones concretas y se van; por eso no fueron de urgencia; la graban para enseñarle los videos al veterinario. **No afirmar ni negar decaimiento, falta de apetito o dolor** mientras D1 siga abierta.
* `### Temblor de todo el cuerpo que aparece de golpe` — F2: en perros derivados por temblor generalizado, casi la mitad eran intoxicaciones; también hubo bajadas de azúcar (edad mediana de inicio 8,85 años) e hipercalcemia (9,2 años). Matiz de F2: la mayoría de esos perros eran jóvenes. Por eso, si aparece de repente, pensar en lo que pudo comer o tocar y llamar.
* `### Qué pedirá el veterinario` — F2/F3: análisis de sangre con glucosa y calcio, entre otros; F3: preguntará por tóxicos y duración. Llevar el envase de cualquier producto sospechoso. Aquí va el enlace a procesionaria (Sección 5).
* **AlertBox danger** (borrador): `<AlertBox type="danger" title="Ve al veterinario hoy si tiembla y además…">` lista corta: empezó de golpe y pudo comer o tocar algo tóxico (F2) · vomita (F2) · está frío al tacto o dejó de tiritar tras pasar frío (F10) · pierde la conciencia, se orina o queda desorientado (posible crisis, F5) · está decaído o no responde como siempre · no puede caminar o se cae · no para de temblar. Los tres últimos son **criterio de seguridad del sitio** (señales generales de urgencia), no datos de una fuente; el texto no los atribuye a ninguna.

### H2 6 — Qué hacer si mi perro tiembla: video y notas para el veterinario — Target: ~650 palabras
* *Sustentado en:* F4, F6, F1, F10.
* *Keyword:* «qué hacer si mi perro tiembla» (en el título del H2).
* *Momento de la historia:* el dueño la graba para llevarle los videos al veterinario; no la han llevado aún porque no pasa siempre. Lo que nos ha contado (no un registro escrito): cinco situaciones, desde cuándo, una de cada cinco caricias, el ritmo de un segundo y dos de pausa. Las preguntas que llevará: si puede ser algo neurológico, la cadera o la pérdida de músculo tras bajar a 13 kg (hipótesis suyas, sin respuesta en el texto).
* `### Graba bien` — F4: se recomienda grabar los episodios; F1: el video ayuda a ver si controla el movimiento; F6: los videos ayudan pero no bastan solos y a menudo se pierde el inicio. Consejos prácticos (criterio del sitio, no dato de fuente): empezar a grabar en cuanto empieza, **en horizontal y con el cuerpo entero**, y luego de cerca la parte que tiembla; 20–30 segundos si se puede, con luz; decir en voz alta qué estaba haciendo antes.
* `### Anota el contexto` — **tabla de registro** (`TablaApilable`, ver Sección 4): columnas Fecha y hora · Qué hacía antes · Qué parte tiembla · Cómo es · Qué lo detiene · Cuánto dura · Otros signos. **Fila de ejemplo:** el episodio del 2026-11-21, 9:03 p. m.: echada junto a su dueño tras pedir caricias · todo el cuerpo · a golpes de un segundo con pausas de dos · no consta · no consta · no consta. No rellenar con datos que no constan. F4: presencia o ausencia dormido y qué lo alivia o empeora es lo que pregunta el veterinario.
* `### Lo que sí puedes hacer en casa` — abrigo gradual si hay frío (F10), hablarle antes de tocarlo (lo que hace el dueño con Luna), plato a una altura cómoda (lo que hizo con Dakota), suelo que no resbale.
* **AlertBox warning** (borrador): `<AlertBox type="warning" title="Lo que no conviene hacer">` no darle analgésicos, antiinflamatorios ni remedios por tu cuenta (pueden ser peligrosos y tapar señales) · no calentarlo con bolsas de agua caliente ni nada que queme (F10) · no forzarlo a caminar si le fallan las patas.
* Enlaces: chequeo geriátrico y calculadora de calidad de vida.

### CONCLUSIÓN Y PREGUNTAS FRECUENTES — Target: ~800 palabras (cierre ~300, FAQ ~500)
* *Cierre (hilo principal):* Luna hoy: los temblores aparecen en situaciones concretas y se van; lo nuevo es que aparecen echada y dormida. Tienen los videos y la van a llevar. Sin desenlace inventado: si la consulta ocurre antes de publicar, actualizar con lo que diga el veterinario (D3). Idea final: no hace falta asustarse por cada temblor, pero sí mirar cuándo aparece.
* **FAQ** (borradores; respuestas cortas, sin pautas de fármacos):
  1. ¿Por qué mi perro tiembla y no quiere comer? → junto a un temblor, que deje de comer es motivo para llamar hoy (criterio de seguridad del sitio, sin atribuirlo a una fuente).
  2. ¿Qué puedo hacer en casa si mi perro tiembla y está decaído? → abrigo, calma, observar y grabar; nada de medicamentos ni remedios sin veterinario; si está decaído, consulta hoy.
  3. ¿Es normal que un perro viejo tiemble? → a veces tiene explicación cotidiana (frío, emoción, miedo); un temblor nuevo en reposo o de patas traseras merece revisión.
  4. Mi perro tiembla como si tuviera frío pero no hace frío, ¿qué puede ser? → emoción, miedo, dolor u otras causas; fíjate en cuándo aparece y qué lo detiene.
  5. ¿Por qué mi perro tiembla cuando lo acaricio? → Luna como ejemplo y sin explicar su caso: no sabemos por qué le pasa. En general, el temblor puede acompañar a la ansiedad o el miedo (F7) o al malestar (F8), entre otras causas; si es nuevo o va a más, grábalo y coméntalo en la consulta.
  6. ¿Debo despertar a mi perro si tiembla dormido? → moverse un poco soñando puede ser normal (F5), pero no todo movimiento dormido lo es (F2: 4 de 17 seguían temblando); no hace falta despertarlo para saberlo: grábalo y coméntalo. Nosotros no despertamos a Luna. Si los movimientos son violentos, si cuesta despertarlo o si despierta desorientado, consulta (F5).
  7. ¿Qué le enseño al veterinario si mi perro ya no tiembla en la consulta? → los videos y las notas del H2 6 (pregunta nueva; no repite la AlertBox).

---

## 7. POTENCIAL DE AFILIADOS / CONVERSIÓN

No hay enlaces afiliados en este artículo: el tema es de diagnóstico y urgencia. El comedero elevado se menciona como adaptación de casa, sin marca ni enlace.

---

## 8. GUÍA VISUAL — 3 IMÁGENES + VIDEOS REALES

Aplicar la [dirección visual editorial](../.agents/skills/references/direccion-visual-editorial.md). El activo principal son **los videos reales de Luna** (H2 1 y, si llega, H2 3). Las tres ilustraciones explican acciones que los videos no muestran.

> [!IMPORTANT]
> **Razas recientes** (registro de la dirección visual y `briefings/`): beagles (se cree cachorro, picadura), mestizo de border collie (pilar movilidad), perro de aguas español (procesionaria), mestizo criollo (pólvora). **Raza elegida: beagle tricolor**, repetición justificada por el caso: el artículo es sobre Luna y lleva sus videos reales. Las ilustraciones son **ilustrativas, inspiradas en Luna**, no retratos.
>
> **Sujeto fijo:** «beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca». **Edad visible obligatoria en cada prompt:** canas en hocico, cejas y párpados (cara blanqueada sobre el canela); ojos algo hundidos con párpados algo caídos y mirada serena; lomo algo hundido con menos masa en cuartos traseros y hombros, relieve de cadera discreto; postura prudente con la cabeza a la altura del lomo o algo baja; sin cojera, heridas, ceguera ni emaciación. Cada prompt termina con «Rechazar si a tamaño móvil parece un adulto joven».
>
> **Referencia:** la Imagen 1 (hero) se genera primero y se inspecciona (los cinco rasgos a 390 px, anatomía, manos). Aprobada, se usa como imagen de referencia para las Imágenes 2 y 3, de modo que sea la misma perra.
>
> **Escenario común:** vivienda latinoamericana modesta y luminosa (público MX/AR/CL/CR), piso de cerámica beige, paredes claras; sin casa suburbana estadounidense.

### Imagen 1 (hero) — Resolutiva: grabar el temblor
| Decisión | Contenido |
|---|---|
| Función y sección | Portada; enseña la acción clave del artículo: grabar el temblor para el veterinario. |
| Contexto | Cocina de casa latinoamericana, piso de cerámica beige, mueble bajo de madera, plato de acero a ras de suelo, luz de mañana por una ventana lateral. |
| Sujeto | Beagle de la ficha fija, **de pie comiendo**, patas traseras rectas y algo tensas, peso repartido, cola baja relajada. |
| Acción | Cuidador adulto agachado a un metro, de lado, sosteniendo el móvil **en horizontal** con las dos manos (coherente con «Graba bien»), apuntando a la perra; no la toca. |
| Cámara y luz | Altura de rodilla, plano medio que incluye a los dos; luz natural lateral; profundidad de campo media para que se lean perra, plato y móvil. |
| Exclusiones / aceptación | Sin pantalla legible ni marca del móvil; sin líneas de movimiento; manos con cinco dedos; perra senior a 390 px: canas sí/no, ojos sí/no, lomo sí/no, postura sí/no. |

* **Archivo:** `beagle-senior-tiembla-comiendo-grabacion.webp`
* **Prompt:** «Imagen editorial para un artículo sobre por qué tiembla un perro mayor; debe entenderse que el cuidador graba a su perra para mostrárselo al veterinario. Beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca. Edad visible: canas en hocico, cejas y párpados, ojos algo hundidos con párpados algo caídos y mirada serena, lomo algo hundido con menos músculo en cuartos traseros y hombros, postura prudente con la cabeza a la altura del lomo, sin cojera, heridas ni emaciación. Cocina de una casa latinoamericana modesta: piso de cerámica beige, mueble bajo de madera, plato de acero en el suelo, luz de mañana por una ventana lateral. La beagle come de pie del plato, con las patas traseras rectas y algo tensas. Un hombre adulto agachado a un metro, de lado, sostiene un móvil en horizontal con las dos manos y la graba sin tocarla. Cámara a la altura de la rodilla, plano medio con los dos completos, luz natural lateral, sombras suaves, profundidad de campo media. Acabado documental natural, composición cuidada, sin estética de catálogo. Evitar: líneas de movimiento, pantalla legible o logotipos, manos deformes, perro de aspecto joven. Ilustración generada; no representa un paciente. Rechazar si a tamaño móvil parece un adulto joven.»
* **Pie:** «Grabar el temblor cuando aparece es lo más útil que puedes llevarle al veterinario.»

### Imagen 2 — Resolutiva: anunciarse con la voz (H2 2, H3 «Miedo»)
| Decisión | Contenido |
|---|---|
| Función y sección | H2 2; enseña a hablarle a un perro mayor nervioso antes de tocarlo. |
| Contexto | Sala con sofá de tela gris, manta de cuadros sobre el piso de cerámica, planta en maceta de barro, luz de tarde. |
| Sujeto | Misma beagle de la referencia, echada sobre la manta, cabeza levantada mirando a la cuidadora, orejas algo hacia atrás. |
| Acción | Cuidadora agachada a medio metro, ligeramente de lado, boca entreabierta como hablando, una mano baja con la palma hacia arriba, sin tocar. |
| Cámara y luz | Altura de la perra, plano medio; luz cálida de ventana desde detrás de la cuidadora; foco en la cara de la perra y la mano. |
| Exclusiones / aceptación | Sin persona inclinada encima del perro; sin mano sobre la cabeza; sin gesto de pánico exagerado; senior a 390 px por rasgo. |

* **Archivo:** `beagle-senior-nerviosa-cuidadora-habla.webp`
* **Prompt:** «Imagen editorial para un artículo sobre temblores en perros mayores; debe entenderse que la cuidadora le habla a su perra nerviosa antes de tocarla. Misma beagle de la imagen de referencia: beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca. Edad visible: canas en hocico, cejas y párpados, ojos algo hundidos con párpados algo caídos y mirada serena, lomo algo hundido con menos músculo en cuartos traseros y hombros, postura prudente, sin cojera, heridas ni emaciación. Sala de una casa latinoamericana modesta: sofá de tela gris, manta de cuadros sobre piso de cerámica beige, planta en maceta de barro, luz cálida de tarde por una ventana detrás de la cuidadora. La beagle está echada sobre la manta, con la cabeza levantada mirando a la cuidadora y las orejas algo hacia atrás. Una mujer adulta agachada a medio metro, ligeramente de lado, le habla con la boca entreabierta y extiende una mano baja con la palma hacia arriba, sin tocarla. Cámara a la altura de la perra, plano medio, foco en la cara de la perra y en la mano, fondo suavemente desenfocado. Acabado documental natural, sin estética de catálogo. Evitar: persona inclinada encima del perro, mano sobre la cabeza, gesto de pánico exagerado, manos deformes, perro de aspecto joven. Ilustración generada; no representa un paciente. Rechazar si a tamaño móvil parece un adulto joven.»
* **Pie:** «Hablarle antes de acercarte avisa a un perro mayor nervioso de que eres tú.»

### Imagen 3 — Educativa: observar el sueño (H2 4)
| Decisión | Contenido |
|---|---|
| Función y sección | H2 4; enseña a observar sin despertar y a tomar nota. |
| Contexto | Dormitorio de noche, lámpara de mesa con luz cálida tenue, cama ortopédica rectangular gris sobre piso de cerámica, cobija fina. |
| Sujeto | Misma beagle de la referencia, dormida de lado, patas traseras algo flexionadas, ojos cerrados. |
| Acción | Cuidador sentado en el borde de su cama, a un metro, con una libreta en las rodillas y un lápiz, mirando a la perra; no la toca. |
| Cámara y luz | Plano general bajo desde el lado de la perra; luz de lámpara desde la izquierda, sombras suaves; perra y libreta legibles. |
| Exclusiones / aceptación | Sin líneas de movimiento ni postura convulsiva; sin dramatismo; senior a 390 px por rasgo. |

* **Archivo:** `beagle-senior-dormida-cuidador-observa.webp`
* **Prompt:** «Imagen editorial para un artículo sobre temblores en perros mayores; debe entenderse que el cuidador observa a su perra dormida sin despertarla y toma nota. Misma beagle de la imagen de referencia: beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca. Edad visible: canas en hocico, cejas y párpados, ojos algo hundidos, cerrados bajo párpados algo caídos, lomo algo hundido con menos músculo en cuartos traseros y hombros, postura natural de descanso, sin cojera, heridas ni emaciación. Dormitorio de noche en una casa latinoamericana modesta: cama ortopédica rectangular gris sobre piso de cerámica beige, cobija fina, lámpara de mesa con luz cálida tenue a la izquierda. La beagle duerme de lado con las patas traseras algo flexionadas. Un hombre adulto sentado en el borde de su cama, a un metro, con una libreta en las rodillas y un lápiz en la mano, la mira sin tocarla. Cámara baja desde el lado de la perra, plano general, sombras suaves, perra y libreta legibles. Acabado documental natural, sin dramatismo ni estética de catálogo. Evitar: líneas de movimiento, postura convulsiva, manos deformes, perro de aspecto joven. Ilustración generada; no representa un paciente. Rechazar si a tamaño móvil parece un adulto joven.»
* **Pie:** «Si tiembla dormido, fíjate en cómo despierta y anótalo.»

### Recortes transparentes y animaciones
No aplica: ningún apoyo requiere un recorte del perro. Un video narrado con voz (idea del propietario, 2026-11-30) queda **fuera de este brief** y se decidirá al final; si se hace, tendrá su propio encargo y el contrato se actualiza.

---

## 9. CONTRATO DE ENTREGA — NO NEGOCIABLES

**1. Volumen real:** entre **4.100 y 5.500 palabras**, contadas sobre el `.mdx`. Si queda corto por no rellenar, documentarlo; no añadir relleno.

**2. Fuentes citadas por nombre en su H2:**
| # | Fuente | H2 asignado | ¿Citada? |
|---|---|---|---|
| F1 | Consenso ECVN (Cerda-Gonzalez et al., 2021) | 1, 3, 4, 6 | ☐ |
| F2 | Liatis et al., 2025 (198 perros) | 4, 5 | ☐ |
| F3 | Shell, dvm360 2008 | 3, 5 | ☐ |
| F4 | Hoskins, dvm360 2003 | 3, 6 | ☐ |
| F5 | Plessas, Vet Times 2015 | 4, 5 | ☐ |
| F6 | Packer et al., 2015 | 6 | ☐ |
| F7 | Guías de conducta AAHA 2015 | 2 | ☐ |
| F8 | Mills et al., 2020 | 2, 3 | ☐ |
| F9 | Freeman, 2012 | 3 | ☐ |
| F10 | PDSA, hipotermia | 2, 5, 6 | ☐ |

**3. Componentes:**
- [ ] 3 `AlertBox`: `info` (intro), `danger` (H2 5), `warning` (H2 6).
- [ ] 1 `FAQ` con 7 preguntas.
- [ ] 1 tabla de registro con `TablaApilable label="Registro de episodios de temblor" compacta` (H2 6), con la fila del 2026-11-21 y «no consta» donde falte el dato.
- [ ] Clip real de Luna comiendo de pie en el H2 3 (D4). El clip de caricias se retiró por decisión del propietario del 2026-11-30 (apenas se aprecia el temblor); la promesa de la introducción la cumple el clip comiendo.
- [ ] Enlace a la calculadora de calidad de vida y los enlaces de la Sección 5 (dos spokes del pilar).

**4. Arco documentado:**
- [ ] Apertura con la «conga» en la introducción.
- [ ] Un momento de Luna en cada H2 práctico (1 a 6), con su explicación y su acción; Dakota solo en el H2 3.
- [ ] Ningún hecho de Luna fuera de la Sección 2.
- [ ] Cierre en la conclusión sin diagnóstico ni desenlace inventado.

**5. Palabras clave (método en prueba):**
- [ ] Principal en H1, `seoTitle`, `metaDescription`, `keywordPrincipal` y el primer párrafo. Slug: excepción declarada (principal reordenada con «viejo»).
- [ ] Cada secundaria en el H2/H3 asignado en la Sección 1, de forma natural.
- [ ] «Remedios caseros» no aparece como título ni pregunta.
- [ ] Sin repetición forzada; la auditoría anota cuáles sonaron forzadas y cuáles se quitaron.

**6. Límites clínicos:**
- [ ] Ninguna frase atribuye a Luna una causa, una entidad o un pronóstico de las fuentes; en H2 3, 4 y 5 el «por qué» da al menos dos posibilidades y dice que no sabemos su caso.
- [ ] Sin dosis ni nombres de fármacos para el lector.
- [ ] F9 no se usa para decir que la pérdida muscular causa temblor; la bajada de peso de Luna no va junto a la caquexia.
- [ ] El temblor dormido no se presenta como normal ni como anormal en Luna.

---

## 10. CHECKLIST DE VALIDACIÓN

**Brief:**
- [x] Frontmatter con `pilar` válido (`salud-perros-mayores`).
- [x] `seoTitle` 51 car. y `metaDescription` 156 car., contados con `len()`.
- [x] Fuentes con URL profunda o DOI/PMID comprobados; secundarias identificadas.
- [x] Enlaces internos publicados (comprobados el 2026-11-30; dos spokes del pilar).
- [x] Sin canibalización; vecinos declarados.
- [x] Suma de targets: 350 + 550 + 650 + 700 + 550 + 550 + 650 + 800 = 4.800.
- [x] Trazabilidad de las 10 fuentes con H2 asignado.

**Artículo final:** el checklist de la plantilla, más los puntos 4 a 6 del contrato.

## 11. RECURSOS PROMETIDOS Y GATE EDITORIAL

| Recurso | Ubicación | Ruta | Estado | Prueba previa |
|---|---|---|---|---|
| Clip real de caricias (video-01 + video-02), recortado, sin audio, 406 × 720, con póster | H2 1 | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | Planificado (originales en `docs/experiencias/…`) | Reproducir en móvil y escritorio. **Comprobar a 390 px que el temblor se ve.** Si no se ve, el pie describe solo el contexto y la postura y no promete ver el temblor, o se pide otro clip al propietario. Comprobar que no se ven el pie ni el pantalón del dueño (o el tratamiento elegido en D5). Altura en móvil ≤ ~1,2 pantallas. |
| Clip real comiendo de pie (horizontal) | H2 3 | idem | **Pendiente del propietario (D4)** | Mismas pruebas; si no llega, se retira del H2 3 sin prometerlo |
| Tabla de registro de episodios | H2 6 | En el cuerpo (`TablaApilable`) | Planificado | Ver a 390 y 1366 px, claro y oscuro |
| 3 ilustraciones | Hero, H2 2, H2 4 | `/images/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; el propietario las genera (ChatGPT o Higgsfield), hero primero como referencia | Comprobación senior a 390 px por rasgo; alt y pie coherentes |
| 2 videos ilustrativos narrados («cómo grabar», H2 6; «si tiembla dormido», H2 4), con subtítulos y transcripción | H2 4 y H2 6 | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | **Creados** (fal.ai, 2026-11-30); voz aprobada por el propietario | Reproducir con subtítulos en móvil y escritorio |
| Hoja de registro en PDF (pedido del propietario, 2026-11-30) | H2 6, «Anota el contexto» | `/descargas/hoja-registro-temblores-perros.pdf` | **Creada** | Abrir, 1 página A4 y Carta, caja de alarma igual a la del artículo |

**Decisiones pendientes del propietario (no bloquean la auditoría del brief):**
- **D1.** ¿Luna ha tenido decaimiento, falta de apetito, quejidos o dificultad para levantarse en relación con los temblores? Si no consta, el texto no lo afirma ni lo niega.
- **D2.** Permiso para usar los videos: **concedido el 2026-11-30**.
- **D3.** Si la consulta veterinaria ocurre antes de publicar, se actualiza el cierre con lo que diga el veterinario (y el brief, con una nota de versión).
- **D4.** Video comiendo de pie, en horizontal y con las patas traseras enteras: comprometido por el propietario el 2026-11-30; pendiente de recibir.
- **D5.** Tratamiento del pie del dueño en video-02 si recortarlo corta las patas de Luna: encuadre parcial o difuminado.

**Gate editorial antes de publicar:**

- [ ] Extensión y H2 justificados por respuestas distintas.
- [ ] Registro fuente → afirmación → localización completo (Sección 3).
- [ ] Procedencia narrativa declarada; ilustraciones identificadas como tales.
- [ ] Sin pauta farmacológica.
- [ ] Recursos operativos o promesa retirada.
- [ ] Historial de auditoría: R1 NO APTO → v2; R2 APTO CON RESERVAS → v2.1 (correcciones puntuales); máximo tres rondas.
