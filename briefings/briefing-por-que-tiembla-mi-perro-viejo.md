# 📋 BRIEF DE CONTENIDOS TÉCNICO: ¿Por qué mi perro tiembla? Lo que significa en un perro mayor y cuándo ir al veterinario
**Sitio:** cuidatuperroviejo.com | **Pilar:** Salud de Perros Mayores | **Tipo:** Artículo spoke (Astro/MDX)

> [!NOTE]
> **Estado:** v1, generado el 2026-11-30. Pendiente de auditoría independiente con `auditar-briefing-contenido` (otra sesión). Primera aplicación del [método de palabras clave en prueba](../docs/seo/metodo-palabras-clave-brief.md): la Sección 1 incluye una tabla de palabras clave con datos de Ubersuggest que la plantilla aún no pide. No es un error del brief; el auditor debe comprobarla contra `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`.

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
| **Variante de idioma** | Español neutro (público de México, España, Argentina y Chile). De tú, sin voseo ni regionalismos. Las palabras del dueño que sean costarriqueñas («ocupa veterinario», «temblorina», «vacilante») solo dentro de citas suyas, y con sentido claro por contexto. |
| **Objetivo Global** | 4.800 palabras (rango 4.100–5.500). Se sostiene con seis decisiones distintas, una por H2: qué es un temblor, cuándo tiene explicación cotidiana, qué pasa con las patas traseras de un perro mayor, qué significa temblar dormido, cuándo es urgente y qué hacer y llevar al veterinario. No se alarga para llegar a una cifra. |
| **Fecha brief** | 2026-11-30 |

### Palabras clave con datos (método en prueba)

Consulta Ubersuggest del 2026-11-30, cuatro países (MX, ES, AR, CL). Detalle y variantes en `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`.

| Rol | Búsqueda | Volumen aprox. (4 países) | SD | Dónde va |
|---|---|---|---|---|
| Principal | por qué mi perro tiembla (y «porque», «por que», «porque un perro tiembla») | ≈ 3.850 | 6–24 | `title`/H1, `seoTitle`, `metaDescription`, `keywordPrincipal`, primera frase de la introducción y una vez en el H2 1 |
| Secundaria | mi perro tiembla como si tuviera frío | ≈ 1.350 | 11–26 | H2 2, H3 «Frío» |
| Secundaria | mi perro tiembla y está decaído | ≈ 1.200 | 9–22 | H2 5 (texto y `AlertBox danger`) |
| Secundaria | mi perro tiembla mucho | ≈ 770 | 13–21 | H2 1, H3 «Cómo se ve» |
| Secundaria | mi perro tiembla cuando duerme | ≈ 710 | 15–23 | H2 4 (título del H2) |
| Secundaria | mi perro tiembla y no puede caminar | ≈ 520 | 6–32 | H2 5, `AlertBox danger` |
| Secundaria | qué hacer si mi perro tiembla | ≈ 310 | 11–14 | H2 6 (título del H2) |
| Secundaria | mi perro tiembla en reposo | 140 (ES) | 15 | H2 3, H3 «En reposo o de pie» |
| Pregunta (FAQ/H3) | mi perro tiembla y se esconde | 110 (ES) | 16 | H2 2, H3 «Miedo» |
| Pregunta (FAQ) | mi perro tiembla y no quiere comer | 110 (ES) | 11 | FAQ 1 |
| Con cuidado | … remedios caseros | ≈ 370 (MX, AR) | 11 | FAQ 2: qué sí hacer en casa y por qué no dar medicamentos ni remedios sin veterinario. No usar la expresión como gancho. |

Reglas: la principal y cada secundaria aparecen **una vez de forma natural** donde se indica; no se repiten en cada párrafo ni se fuerzan en títulos que suenen raros. Las variantes senior («perro viejo tiembla») tienen 0 búsquedas: el enfoque senior va en el H1, el slug y el contenido.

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

**Procedencia:** `docs/experiencias/luna-temblor-patas-2026-11-21/README.md` (relato del 2026-11-30, depurado solo en la forma) y dos videos reales de Luna (`video-01.mp4`, 6,3 s; `video-02.mp4`, 10,5 s; clip original del 2026-11-21, 9:03 p. m.). Antecedentes ya publicados en `perro-viejo-se-cree-cachorro.mdx`. Costa Rica; se puede decir (decisión previa del propietario, 2026-11-12).

Hechos documentados que la redacción puede usar (no hay más):

- **Luna**, beagle hembra nacida en 2015 (11 años), siempre ha sido muy nerviosa. Bajó hasta 13 kg y hoy ronda los 15; su veterinario permite darle un poco de lo que come la familia siempre que coma y no baje de peso.
- **Patrón del temblor (todas las situaciones):** intermitente. Un temblor de un segundo, una pausa de unos dos segundos, otro temblor de un segundo, y así; no tiembla minutos seguidos. El dueño lo describe como un temblor «muscular», no «de hueso».
- **Cinco situaciones:**
  1. **Mientras la acaricia** (≈ 2 meses): se sienta frente a él pidiendo cariño, se echa, le pone la panza y empieza a temblar entera, patas delanteras y traseras. Pasa más o menos una de cada cinco veces que la acaricia en el día. Al principio pensó que era frío. El video del 2026-11-21 es de una de estas veces: llegó, se echó a su lado y nada más echarse empezó a temblar.
  2. **Comiendo de pie, plato en el suelo** (≈ desde inicios de 2026): le tiemblan sobre todo las patas traseras; está «como tensa». El dueño lo compara con los caballos en reposo a los que de pronto se les sacuden los músculos. Al terminar y caminar con normalidad, se le pasa. Él se pregunta si es por la postura rígida.
  3. **Mirando comer a la familia** (≈ 1 año): le tiembla todo el cuerpo, cuello, cabeza y las cuatro patas, como un perro empapado que tirita. En casa lo llaman en broma «bailar conga» y dicen «vea ese perro, qué frío que tiene». Lo atribuyen a las ganas de comer. A veces le dan un poco.
  4. **Cuando el dueño se acerca sin hablarle** (sin fecha): se pone nerviosa y tiembla mucho, «como si se estuviera desarmando». Cuando él le habla, se va calmando. Nunca le ha pegado; él lo atribuye a la incertidumbre. Ejemplo de su carácter: cuando el viento movía la puerta del baño, se iba a otra habitación o al cuarto de pilas (lavadero).
  5. **Dormida** (≈ 3–4 meses): duerme tranquila y le tiemblan las patas traseras sin despertarse. Es lo que más le llamó la atención.
- **El cambio de lectura:** durante un año lo vieron como «una gracia de la perra». El temblor de patas traseras comiendo y, sobre todo, dormida, le hizo pensar que había que llevarla al veterinario. Desde entonces la graba para llevar los videos a una consulta. **Todavía no la han llevado** porque no pasa todo el tiempo.
- **Hipótesis del dueño (no diagnósticos):** algo neurológico, inicio de displasia de cadera o debilidad por pérdida de músculo y grasa tras la bajada de peso.
- **Dakota** (beagle nacida en 2014, sobrepeso, displasia de cadera diagnosticada): también le tiemblan las patas traseras al comer de pie. El dueño le subió el plato para que pueda comer sentada y a veces le pone el comedero junto a la cama.
- **Antecedentes de Luna ya publicados** (solo contexto, nunca causa): resbalones, a veces se queda a medio camino al echarse o baja de golpe, crujido ocasional, caídas de cachorra y sospecha de algo en el cuello.

**Límites:** no hay valoración veterinaria del temblor. El artículo **no dice qué tiene Luna** ni sugiere que su caso sea una de las entidades descritas en las fuentes. Las comparaciones van en una dirección: «esto es lo que el veterinario querrá saber», no «esto es lo que tiene Luna».

**Hilo narrativo principal:** Luna. Dakota aparece solo como contraste en el H2 3 (comedero) y no tiene cierre propio.

**Declaración para el lector:** en la introducción, una frase: lo que se cuenta es lo que vemos en casa con Luna, que todavía no ha visto el veterinario por esto; los videos son reales.

**Pregunta del lector y respuesta práctica:** «Mi perro mayor tiembla: ¿es normal, es frío, es miedo, es dolor o es grave?». Respuesta: el temblor se interpreta por **cuándo aparece, qué parte tiembla y qué lo detiene**; con eso se separa lo cotidiano de lo urgente y se prepara una consulta útil (registro y video).

**Aportación propia:** (1) un caso real con cinco contextos distintos del mismo perro, con cronología, que enseña a leer el contexto mejor que una lista de causas; (2) videos reales del temblor; (3) una tabla de registro que el lector puede copiar; (4) el contraste con lo que las fuentes describen como temblor verdadero (rítmico, que cesa dormido), que cambia cómo se interpreta un movimiento durante el sueño. Ningún artículo del sitio trata los temblores; los de petardos y pólvora solo los mencionan como signo de miedo.

**Chequeo de canibalización:** sin solapamiento. `INVENTARIO_CONTENIDO.md` no tiene ningún artículo de temblores. Vecinos que **no deben absorberse**: «A mi perro viejo le fallan las patas traseras» (pilar 4, sin redactar) y «Convulsiones y ataques epilépticos en la vejez» (pilar 2, sin redactar). Aquí la debilidad de patas y las convulsiones solo se mencionan para diferenciarlas y decidir cuándo consultar, sin desarrollar su manejo.

**La historia va entretejida** (guía de voz y tono): sin H2 dedicado a Luna. Cada H2 práctico abre o continúa con un momento: **lo que nos pasó → por qué pasa → qué hicimos → qué debes hacer tú**.

---

## 3. FUENTES CIENTÍFICAS DE AUTORIDAD (SOURCE-FIRST)

> [!IMPORTANT]
> Verificadas el 2026-11-30 abriendo cada documento (texto completo salvo donde se indica). Las fuentes secundarias (artículos clínicos de divulgación profesional) se identifican como tales. Lagunas al final.

1. **F1. Cerda-Gonzalez S, Packer RA, Garosi L, Lowrie M, Mandigers PJJ, O'Brien DP, Volk HA.** «International veterinary canine dyskinesia task force ECVN consensus statement: Terminology and classification». *J Vet Intern Med* 2021;35(3):1218-1230. DOI 10.1111/jvim.16108 · PMID 33769611 · https://pmc.ncbi.nlm.nih.gov/articles/PMC8162615/
   * *Dato clave:* tremor = «movimientos oscilatorios rítmicos e involuntarios de una parte del cuerpo» (Sección 3, Tabla 1). Temblor en reposo frente a temblor de acción; el **postural u ortostático** «ocurre al estar de pie» y «se disipa con la actividad o al echarse» (Sección 4.1.2). Los temblores «solo deberían observarse despierto y cesan durante el sueño» (Sección 4.1). Lo rítmico distingue el temblor de otras contracciones involuntarias (4.1.1); las sacudidas de frecuencia variable son otra cosa (4.2.1). Los trastornos del movimiento cursan «sin cambios de conciencia» (Introducción). «La observación cuidadosa del paciente o de videos» ayuda a saber si el animal controla el movimiento (Sección 3).
   * *Límites:* consenso de terminología, no estudio de prevalencia. Solo se leyó verbatim hasta la Sección 4.2.1; lo posterior no se usa. No describe un «temblor senil».
   * *H2:* 1, 3 y 4.
2. **F2. Liatis T, Bhatti SFM, De Decker S.** «Generalized Tremors in Dogs: 198 Cases (2003–2023)». *J Vet Intern Med* 2025;39(3):e70062. DOI 10.1111/jvim.70062 · PMID 40152656 · https://pmc.ncbi.nlm.nih.gov/articles/PMC11951301/
   * *Dato clave:* 198 perros con temblor generalizado en un hospital de referencia. Causas: intoxicación 46 %, síndrome idiopático de temblor generalizado 24,7 %, hipocalcemia 6,6 %, meningoencefalitis 4,5 %, hipoglucemia 3 %, hipercalcemia 2,5 % (Sección 3.1, Tabla 1). Edad mediana de inicio de hipoglucemia 8,85 años e hipercalcemia 9,2 años (Tabla 2). De 17 perros evaluados dormidos, en 13 el temblor desaparecía (Sección 3.3). Pruebas recomendadas: hemograma, bioquímica con glucosa y electrolitos incluido calcio ionizado, amonio y ácidos biliares (Discusión).
   * *Límites:* retrospectivo, un solo centro de referencia, temblor **generalizado** (no el de patas traseras de Luna), sin video sistemático (los propios autores lo citan como limitación). Los porcentajes describen a los perros derivados, no a los perros de casa.
   * *H2:* 4 y 5.
3. **F3. Shell L.** «The shakyyyyy......doogggg... (Proceedings)». dvm360, 1 oct 2008. https://www.dvm360.com/view/shakyyyyydoogggg-proceedings — **fuente secundaria** (ponencia de neuróloga, DACVIM).
   * *Dato clave:* apartado «Old Dog Hind Limb Tremors»: en perros a menudo muy viejos, temblor de inicio lento, leve, sobre todo en una o ambas patas traseras, «más evidente cuando el perro está de pie o sentado/echado en reposo» y que «puede desaparecer con el movimiento». En general, «los temblores verdaderos ceden durante el sueño». Enfoque: preguntar duración, exposición a tóxicos y descartar causas metabólicas con bioquímica.
   * *Límites:* ponencia de 2008, no estudio; no da frecuencia ni pronóstico. Describe lo que el veterinario considera, no un diagnóstico que el dueño pueda hacer.
   * *H2:* 3 y 5.
4. **F4. Hoskins JD.** «Comprehensive case history important when evaluating involuntary movements». dvm360, 1 jun 2003. https://www.dvm360.com/view/comprehensive-case-history-important-when-evaluating-involuntary-movements — **fuente secundaria**.
   * *Dato clave:* la historia debe incluir si el movimiento está presente o no durante el sueño y qué situaciones lo alivian o lo empeoran; «se debe animar a los dueños a grabar los episodios en video». Describe temblores fisiológicos y esenciales en perros mayores, con temblor de acción de patas traseras que empeora con la actividad y la excitación.
   * *Límites:* artículo de 2003; su descripción del temblor de perros mayores no coincide del todo con F3 (F3: más evidente en reposo y desaparece con el movimiento). Usar esa discrepancia como argumento para grabar, no para elegir una versión.
   * *H2:* 3 y 6.
5. **F5. Plessas J.** «Sleep disorders: differential diagnoses and treatment». *Vet Times*, 17 ago 2015. https://www.vettimes.com/news/vets/small-animal-vets/sleep-disorders-differential-diagnoses-and-treatment — **fuente secundaria** (prensa veterinaria profesional).
   * *Dato clave:* en la fase REM son movimientos normales las sacudidas faciales, el pedaleo e incluso vocalizar; son rápidos y duran segundos. En el trastorno de conducta del sueño REM hay movimientos violentos, aullidos o mordiscos, y el perro se despierta fácil y para de inmediato. En una crisis convulsiva cuesta despertarlo, puede orinarse o defecar y queda con cambios de conducta después. Ver videos de los episodios ayuda mucho al diagnóstico.
   * *Límites:* no dice explícitamente si el perro que «sueña» se despierta con facilidad; solo lo describe para el trastorno REM. La revisión de 2021 (PubMed 33556640) no pudo leerse y **no se cita**.
   * *H2:* 4.
6. **F6. Packer RMA, Berendt M, … Volk HA.** «Inter-observer agreement of canine and feline paroxysmal event semiology and classification by veterinary neurology specialists and non-specialists». *BMC Vet Res* 2015;11:39. DOI 10.1186/s12917-015-0356-2 · PMID 25881213 · https://pmc.ncbi.nlm.nih.gov/articles/PMC4337258/
   * *Dato clave:* 14 veterinarios valoraron 83 videos de episodios; el acuerdo sobre si era una crisis epiléptica fue solo «aceptable» (κ = 0,40). Conclusión: los videos ayudan pero «no deben ser lo único», siempre con historia, exploración y pruebas. Los videos caseros a menudo se pierden el inicio del episodio, que es clave (Discusión, «Video limitations»).
   * *Límites:* trata de episodios paroxísticos y crisis, no de temblores de reposo; se usa para enseñar a grabar bien y con expectativas realistas.
   * *H2:* 6.
7. **F7. Hammerle M, Horst C, Levine E, et al.** «2015 AAHA Canine and Feline Behavior Management Guidelines». *J Am Anim Hosp Assoc* 2015;51:205-221. DOI 10.5326/JAAHA-MS-6527 · PDF: https://www.aaha.org/wp-content/uploads/globalassets/02-guidelines/behavior-management/2015_aaha_canine_and_feline_behavior_management_guidelines_final.pdf
   * *Dato clave:* Tabla 1, signos de ansiedad o malestar inespecíficos: «temblor, sacudidas» y «rigidez muscular (normalmente con temblores)», junto a jadeo, lamerse los labios, esconderse o postura baja. Los clientes reconocen fácilmente el temblor como signo de miedo (p. 206). Ante un problema de conducta: exploración física completa con pruebas diagnósticas (pasos del abordaje, p. 214).
   * *Límites:* guía de conducta general, no de perros mayores. No da recomendaciones sobre acercarse hablando: eso queda como experiencia de casa.
   * *H2:* 2.
8. **F8. Mills DS, Demontigny-Bédard I, Gruen M, et al.** «Pain and Problem Behavior in Cats and Dogs». *Animals (Basel)* 2020;10(2):318. DOI 10.3390/ani10020318 · PMID 32085528 · https://pmc.ncbi.nlm.nih.gov/articles/PMC7071134/
   * *Dato clave:* «un animal con dolor será naturalmente más cauteloso y potencialmente ansioso» (Sección 2). Caso de un teckel con «temblor intermitente en la pata trasera izquierda» y descarga de peso a la otra pata estando de pie, interpretado como malestar (Sección 2.1). Entre un 28 y un 82 % de los casos de conducta derivados tenían un problema doloroso según la clínica (Resumen, Tabla 1). «Los perros mayores pueden aprender a suprimir estos signos (y seguir con dolor)» (2.1).
   * *Límites:* casos de clínicas de referencia de conducta, no población general; el teckel es un caso ilustrativo, no una estadística. Solo se leyó verbatim hasta la Sección 2.3.
   * *H2:* 2 y 3.
9. **F9. Freeman LM.** «Cachexia and sarcopenia: emerging syndromes of importance in dogs and cats». *J Vet Intern Med* 2012;26(1):3-17. DOI 10.1111/j.1939-1676.2011.00838.x · PMID 22111652 (resumen leído vía Europe PMC).
   * *Dato clave:* la sarcopenia es la pérdida de masa magra que ocurre con la edad, sin enfermedad; la caquexia es la que acompaña a enfermedades crónicas; a menudo coinciden en perros mayores y se asocian a más enfermedad y mortalidad.
   * *Límites:* solo resumen. No relaciona la pérdida muscular con el temblor: **el texto no puede afirmar esa relación**; solo explicar por qué el veterinario mirará el músculo de un perro que adelgazó.
   * *H2:* 3.
10. **F10. PDSA (vets and vet nurses).** «Hypothermia in pets». Publicado dic 2021. https://www.pdsa.org.uk/pet-help-and-advice/pet-health-hub/conditions/hypothermia-in-pets
    * *Dato clave:* tiritar es una respuesta natural para calentar el cuerpo; los animales mayores, pequeños o delgados tienen más riesgo porque regulan peor la temperatura; con frío intenso pueden **dejar de tiritar**; secar si está mojado, mantas por debajo y por encima, calentar de forma gradual y sin bolsas de agua caliente ni nada que queme; llamar al veterinario si se sospecha hipotermia.
    * *Límites:* guía para dueños del Reino Unido, sin autor individual ni fecha de revisión.
    * *H2:* 2 y 5.

**Lagunas documentadas (no se cubren y el texto no las afirma):**
- No hay fuente que relacione temblor con displasia, artrosis o pérdida muscular como causa directa. Las hipótesis del dueño se presentan como preguntas para la consulta.
- Las guías de dolor de la WSAVA 2022 y de la AAHA 2022 no pudieron leerse (403); no se citan.
- No hay evidencia sobre el comedero elevado y el temblor: es una adaptación de casa, contada como tal.
- No hay fuente sobre cómo acercarse a un perro nervioso hablándole: es lo que funciona con Luna, contado como experiencia.
- No hay cifra de cuántos perros mayores tiemblan.

---

## 4. REQUISITOS TÉCNICOS DE ASTRO Y MDX

* **Importaciones obligatorias** (primera línea del cuerpo):
  ```mdx
  import AlertBox from '../../components/AlertBox.astro';
  import FAQ from '../../components/FAQ.astro';
  import TablaApilable from '../../components/article/TablaApilable.astro';
  ```
  Comprobar las props reales de `TablaApilable.astro` antes de usarla.
* El cuerpo no empieza con `#`. Párrafos de 3 líneas en móvil como máximo. H3 cada 150–200 palabras.
* Imágenes: `<img src="/images/blog/por-que-tiembla-mi-perro-viejo/{{nombre}}.webp" alt="{{alt}}" width="1200" height="675" loading="lazy" decoding="async" />`.
* **Videos reales de Luna:** seguir el patrón de `perro-viejo-se-cree-cachorro.mdx` (`<video controls muted playsinline preload="metadata" poster="…" width="…" height="…">` con `<source … type="video/mp4" />`). Rutas: `/videos/blog/por-que-tiembla-mi-perro-viejo/luna-tiembla-echada-{1,2}.mp4` y póster en `/images/blog/por-que-tiembla-mi-perro-viejo/`. Recortar antes el encuadre para que no se vean el pie ni el pantalón del dueño (autorizado por el propietario el 2026-11-30, «Sí»). Sin audio. Pie: «Video real de Luna, 11 años, el 21 de noviembre de 2026».
* TOC automático (`PostReader.astro`): no añadir índice.

---

## 5. ENLAZADO INTERNO OBLIGATORIO (INTERLINKING)

| Tipo | Texto ancla (orientativo) | URL | Estado | Dónde |
|---|---|---|---|---|
| Pilar | salud de perros mayores | `/salud-perros-mayores` | ✅ | Introducción o conclusión |
| Spoke (mismo pilar) | revisión veterinaria del perro mayor | `/salud-perros-mayores/chequeo-geriatrico-canino` | ✅ | H2 6 |
| Calculadora | calculadora de calidad de vida | `/herramientas/calculadora-calidad-vida-perros` | ✅ | H2 6 o conclusión |
| Relacionado | miedo a la pólvora | `/salud-mental-emocional-perros/miedo-polvora-perros-mayores` | ✅ | H2 2, H3 «Miedo» |
| Relacionado | cuando la agresividad tardía es dolor | `/salud-mental-emocional-perros/agresividad-tardia-perros-mayores-dolor` | ✅ | H2 2 o H2 3 |
| Relacionado | perro viejo que se cree cachorro (músculo y peso de Luna) | `/movilidad-dolor-perros-mayores/perro-viejo-se-cree-cachorro` | ✅ | H2 3 |
| Relacionado | cama ortopédica | `/movilidad-dolor-perros-mayores/cama-ortopedica-perros-mayores-displasia-artrosis` | ✅ | H2 3 o H2 4 |
| Relacionado | prevención de caídas | `/movilidad-dolor-perros-mayores/prevencion-caidas-perro-mayor` | ✅ | H2 3 |

Solo hay un spoke publicado en el mismo pilar que encaje de verdad (chequeo geriátrico); el resto son de pilares vecinos y se justifican por tema. No enlazar «patas traseras» ni «convulsiones»: no existen todavía.

---

## 6. ESTRUCTURA DETALLADA Y PRESUPUESTO DE PALABRAS

> **Target total: 4.800 palabras (rango 4.100–5.500).** Desviación por sección ±15 %.

### INTRODUCCIÓN — Target: ~350 palabras

* **Momento de la historia (apertura):** la «conga». Luna mira comer a la familia y tiembla entera; en casa se ríen, «vea ese perro, qué frío que tiene». Durante un año fue una gracia. Hasta que la vieron temblar dormida (presentar el giro sin desarrollarlo: se cuenta en el H2 4).
* Primera frase o segunda: la keyword principal como pregunta del lector («¿Por qué mi perro tiembla?»).
* Idea central: en un perro mayor, el temblor se lee por **cuándo aparece, qué parte tiembla y qué lo detiene**. Promesa: qué es normal, qué es urgente y cómo llevarlo al veterinario.
* Declaración de procedencia (una frase): es lo que vemos en casa con Luna, que todavía no ha visto el veterinario por esto; los videos son reales.
* **AlertBox info** (borrador del título): `<AlertBox type="info" title="Si tu perro está temblando ahora mismo">` — mira primero las señales de alarma del H2 5 (enlace de ancla); si no hay ninguna, sigue leyendo con calma y graba un video.

### H2 1 — Qué es un temblor y qué no lo es — Target: ~550 palabras
* *Sustentado en:* F1.
* *Keywords:* principal (una vez) · «mi perro tiembla mucho».
* *Momento de la historia:* cómo describe el dueño el temblor de Luna: un segundo de temblor, dos de pausa, otro segundo; «muscular, no de hueso»; la comparación con el caballo. Esa descripción es justo lo que un veterinario necesita.
* `### Un movimiento rítmico que no controla` — definición de F1 en palabras sencillas; lo rítmico es lo que lo distingue.
* `### En reposo, de pie o al moverse` — reposo frente a acción; el postural/ortostático aparece de pie y se disipa al moverse o al echarse (F1). Ejemplo de qué observar, sin aplicarlo a Luna como diagnóstico.
* `### Cómo se ve: fino, fuerte, a golpes` — «tiembla mucho» como pregunta del lector: lo que cuenta no es solo la intensidad sino el ritmo, la parte del cuerpo y si está consciente. Sacudidas de frecuencia variable y convulsiones son otras cosas que el veterinario distingue (F1: el temblor no cambia la conciencia).

### H2 2 — Frío, emoción y miedo: cuando el temblor tiene explicación — Target: ~650 palabras
* *Sustentado en:* F7, F8, F10.
* *Keywords:* «mi perro tiembla como si tuviera frío» · pregunta «mi perro tiembla y se esconde».
* *Momentos de la historia:* (a) la «conga» por comida: tiembla entera, como mojada; se le pasa cuando no hay comida delante; (b) cuando el dueño se acerca sin hablarle tiembla «como si se desarmara» y se calma cuando él le habla; Luna siempre ha sido nerviosa (la puerta del baño, el lavadero).
* `### Frío` — F10: tiritar calienta; los perros mayores y delgados tienen más riesgo; con frío intenso pueden dejar de tiritar (por eso «ya no tiembla» no siempre es buena señal). Qué hacer: secar, mantas, calor gradual. Comprobar si el temblor sigue cuando ya está caliente: si sigue, no era frío (como le pasó al dueño con las caricias).
* `### Emoción y ganas` — la conga; el temblor que acompaña a la expectativa se apaga cuando cambia la situación. Anotar si siempre se apaga.
* `### Miedo` — F7: temblor y rigidez muscular están entre los signos de ansiedad, junto a esconderse, jadear o la postura baja. Qué hacemos con Luna: hablarle antes de acercarnos. Enlace a pólvora.
* `### Cuando el miedo es nuevo` — F8: el dolor vuelve a un perro más cauteloso y ansioso, y los mayores pueden disimularlo. Un perro que empieza a temblar o asustarse más de viejo merece una revisión. Enlace a agresividad tardía. F7: ante un cambio de conducta, exploración completa.

### H2 3 — Patas traseras que tiemblan en un perro mayor — Target: ~700 palabras
* *Sustentado en:* F1, F3, F4, F8, F9.
* *Keywords:* «mi perro tiembla en reposo» · «temblor perro mayor» (si sale natural).
* *Momentos de la historia:* (a) Luna comiendo de pie con el plato en el suelo: patas traseras tensas, se le pasa al caminar; (b) Dakota, con displasia y sobrepeso, igual; el dueño le subió el plato y a veces se lo pone junto a la cama para que coma sentada; (c) las caricias panza arriba, una de cada cinco veces (aquí va **el video real de Luna**).
* `### Lo que describen los veterinarios en perros muy mayores` — F3: inicio lento, leve, una o ambas patas traseras, más evidente de pie o en reposo, puede desaparecer al moverse. F4 lo describe empeorando con la actividad: las descripciones no coinciden, y por eso el veterinario necesita verlo. Sin decir que Luna lo tenga.
* `### En reposo o de pie: qué mirar` — si reparte el peso, si levanta o descarga una pata (F8, caso del teckel: temblor intermitente de una pata trasera con descarga de peso, interpretado como malestar). Si se le pasa al caminar o al echarse (F1, postural).
* `### Músculo y peso` — F9: con la edad se pierde masa muscular, y con enfermedades también; Luna llegó a 13 kg. **No afirmar que eso cause el temblor**: es una de las preguntas que el dueño llevará. Enlace a «se cree cachorro».
* `### Adaptaciones que no esconden el problema` — el plato de Dakota: comer sentada le quita esfuerzo; cama firme, suelo que no resbale (enlaces a cama ortopédica y prevención de caídas). Advertir en una línea que hacerle la vida más fácil no sustituye la consulta (sin la muletilla «no sustituye»: reescribir en afirmativo).

### H2 4 — Mi perro tiembla cuando duerme: sueño normal o algo que contar — Target: ~550 palabras
* *Sustentado en:* F1, F2, F5.
* *Keyword:* «mi perro tiembla cuando duerme» (en el título del H2).
* *Momento de la historia:* hace 3 o 4 meses, Luna dormida, tranquila, y las patas traseras tiemblan sin despertarse. Fue lo que convirtió «la gracia» en «hay que llevarla». El dueño empezó a grabarla.
* `### Moverse soñando es normal` — F5: en la fase REM son normales sacudidas, pedaleo y algún ruido; son rápidas y duran segundos.
* `### Por qué este detalle importa` — F1 y F3: los temblores verdaderos cesan durante el sueño; F2: en 13 de 17 perros evaluados dormidos, el temblor desaparecía. Por eso un movimiento dormido suele ser otra cosa (a menudo sueño normal), y por eso vale la pena contarlo y grabarlo: ayuda a separar una cosa de otra. **No concluir qué es lo de Luna.**
* `### Señales que no son sueño normal` — F5: movimientos violentos, aullar o morder dormido; si cuesta mucho despertarlo, si se orina o defeca, o si al despertar está desorientado un rato (lo que se ve en una crisis). Qué hacer: llamarlo por su nombre antes de tocarlo (experiencia de casa, no fuente), observar cómo despierta, grabar.

### H2 5 — Señales de alarma: cuándo el temblor es urgente — Target: ~550 palabras
* *Sustentado en:* F2, F3, F10.
* *Keywords:* «mi perro tiembla y está decaído» · «mi perro tiembla y no puede caminar».
* *Momento de la historia:* breve. Lo que el dueño ha visto en Luna y que no es urgente: aparece y se va en contextos concretos. Lo que haría cambiar la decisión. **No afirmar que Luna no tenga decaimiento ni falta de apetito**: el expediente no lo dice (ver decisión D1).
* `### Temblor de todo el cuerpo que aparece de golpe` — F2: en perros derivados por temblor generalizado, casi la mitad eran intoxicaciones; también hubo bajadas de azúcar y alteraciones del calcio, estas dos con edad mediana de inicio de 8,85 y 9,2 años. Por eso, si aparece de repente, pensar en lo que pudo comer y llamar.
* `### Qué pedirá el veterinario` — F2/F3: análisis de sangre con glucosa y calcio, entre otros. Llevar el envase de cualquier producto sospechoso.
* **AlertBox danger** (borrador): `<AlertBox type="danger" title="Ve al veterinario hoy si tiembla y además…">` lista corta: está decaído o no responde como siempre · no puede caminar o se cae · empezó de golpe y pudo comer algo tóxico · vomita, babea mucho o tiene diarrea · no para de temblar · está frío al tacto o dejó de tiritar tras pasar frío (F10) · pierde la conciencia, se orina o queda desorientado (posible crisis).

### H2 6 — Qué hacer si mi perro tiembla: registro y video para el veterinario — Target: ~650 palabras
* *Sustentado en:* F4, F6, F1.
* *Keyword:* «qué hacer si mi perro tiembla» (en el título del H2).
* *Momento de la historia:* el dueño la graba para llevarle los videos al veterinario; no la han llevado aún porque no pasa siempre. Lo que ha anotado: cinco situaciones, desde cuándo, una de cada cinco caricias, el ritmo de un segundo y dos de pausa.
* `### Graba bien` — F4: se recomienda grabar los episodios; F1: el video ayuda a ver si controla el movimiento; F6: los videos ayudan pero no bastan solos y a menudo se pierde el inicio. Consejos prácticos (redactarlos como criterio, no como dato de fuente): empezar a grabar en cuanto empieza, cuerpo entero y luego de cerca, 20–30 segundos si se puede, con luz, decir en voz alta qué estaba haciendo antes. Luna en el video: echada, después de pedir caricias.
* `### Anota el contexto` — **Tabla de registro** con `TablaApilable` (celdas de una frase): Fecha y hora · Qué hacía antes · Qué parte tiembla · Cómo es (ritmo, a golpes, continuo) · Qué lo detiene · Cuánto dura · Otros signos. Ejemplo de una fila con un episodio real de Luna (comiendo de pie). F4: presencia o ausencia dormido y qué lo alivia o empeora es lo que pregunta el veterinario.
* `### Lo que sí puedes hacer en casa` — abrigo gradual si hay frío (F10), hablarle antes de tocarlo, plato a una altura cómoda, suelo que no resbale.
* **AlertBox warning** (borrador): `<AlertBox type="warning" title="Lo que no conviene hacer">` no darle analgésicos, antiinflamatorios ni remedios por tu cuenta (pueden ser peligrosos y tapar señales) · no calentarlo con bolsas de agua caliente ni nada que queme (F10) · no forzarlo a caminar si le fallan las patas.
* Enlaces: chequeo geriátrico y calculadora de calidad de vida (para registrar cómo está en general).

### CONCLUSIÓN Y PREGUNTAS FRECUENTES — Target: ~800 palabras (cierre ~300, FAQ ~500)
* *Cierre (hilo principal):* Luna hoy: los temblores aparecen en situaciones concretas y se van; lo nuevo es que lo hacen en reposo y dormida. Tienen los videos y el registro y la van a llevar. Sin desenlace inventado: si la consulta ocurre antes de publicar, actualizar con lo que diga el veterinario (decisión D3). Idea final: no hace falta asustarse por cada temblor, pero sí mirar cuándo aparece.
* **FAQ** (borradores; respuestas cortas, sin pautas de fármacos):
  1. ¿Por qué mi perro tiembla y no quiere comer? → junto a un temblor, que deje de comer es motivo para llamar hoy; puede haber dolor, náuseas u otra causa.
  2. ¿Hay remedios caseros para un perro que tiembla y está decaído? → lo útil en casa es abrigo, calma, observar y grabar; nada de medicamentos ni remedios sin veterinario; si está decaído, consulta hoy.
  3. ¿Es normal que un perro viejo tiemble? → a veces tiene explicación cotidiana (frío, emoción, miedo); un temblor nuevo en reposo o de patas traseras merece revisión.
  4. Mi perro tiembla como si tuviera frío pero no hace frío, ¿qué puede ser? → emoción, miedo, dolor u otras causas; fíjate en cuándo aparece y qué lo detiene.
  5. ¿Por qué mi perro tiembla cuando lo acaricio? → caso de Luna como ejemplo; puede ser emoción o tensión; si es nuevo o va a más, coméntalo.
  6. ¿Debo despertar a mi perro si tiembla dormido? → si son sacudidas breves, déjalo; si son violentas o cuesta despertarlo, llámalo por su nombre sin tocarlo de golpe y consulta (F5).
  7. ¿Cuándo es urgente que un perro tiemble? → resumen de la AlertBox danger.

---

## 7. POTENCIAL DE AFILIADOS / CONVERSIÓN

No hay enlaces afiliados en este artículo: el tema es de diagnóstico y urgencia. Sin productos recomendados. El comedero elevado se menciona como adaptación de casa, sin marca ni enlace.

---

## 8. GUÍA VISUAL — 3 IMÁGENES + VIDEO REAL

Aplicar la [dirección visual editorial](../.agents/skills/references/direccion-visual-editorial.md). El activo principal son **los dos videos reales de Luna** (H2 3). Las tres ilustraciones explican acciones que los videos no muestran.

> [!IMPORTANT]
> **Razas recientes** (registro de la dirección visual y `briefings/`): beagles (se cree cachorro, picadura), mestizo de border collie (pilar movilidad), perro de aguas español (procesionaria), mestizo criollo (pólvora). **Raza elegida: beagle tricolor**, repetición justificada por el caso: el artículo es sobre Luna y lleva su video real; una ilustración de otra raza junto al video confundiría. Las ilustraciones son **ilustrativas, inspiradas en Luna**, no retratos.
>
> **Sujeto fijo en los 3 prompts:** «beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca». Edad visible obligatoria en cada prompt: canas en hocico, cejas y párpados (cara blanqueada sobre el canela); ojos algo hundidos con párpados algo caídos y mirada serena; lomo algo hundido con menos masa en cuartos traseros y hombros, relieve de cadera discreto; postura prudente con la cabeza a la altura del lomo o algo baja; sin cojera, heridas, ceguera ni emaciación. Cada prompt termina con «Rechazar si a tamaño móvil parece un adulto joven».
>
> **Escenario común:** vivienda latinoamericana modesta y luminosa (público MX/AR/CL/CR), piso de cerámica beige, paredes claras; sin casa suburbana estadounidense.

### Imagen 1 (hero) — Resolutiva: grabar el temblor
| Decisión | Contenido |
|---|---|
| Función y sección | Portada; enseña la acción clave del artículo: grabar el temblor para el veterinario. |
| Contexto | Cocina de casa latinoamericana, piso de cerámica beige, mueble bajo de madera, plato de acero a ras de suelo, luz de mañana por una ventana lateral. |
| Sujeto | Beagle de la ficha fija, **de pie comiendo**, patas traseras rectas y algo tensas, peso repartido, cola baja relajada. |
| Acción | Cuidador adulto agachado a un metro, de lado, sosteniendo el móvil en horizontal con las dos manos, pantalla hacia él, apuntando a la perra; no la toca. |
| Cámara y luz | Altura de rodilla, plano medio que incluye a los dos; luz natural lateral; profundidad de campo media para que se lean perra, plato y móvil. |
| Exclusiones / aceptación | Sin pantalla legible ni marca del móvil; sin temblor «dibujado» (líneas de movimiento); manos con cinco dedos; perra senior a 390 px: canas sí/no, ojos sí/no, lomo sí/no. |

* **Archivo:** `beagle-senior-tiembla-comiendo-grabacion.webp`
* **Prompt:** «Imagen editorial para un artículo sobre por qué tiembla un perro mayor; debe entenderse que el cuidador graba a su perra para mostrárselo al veterinario. Beagle hembra tricolor (negro, canela y blanco), delgada, de unos 15 kg, cara muy blanca. Edad visible: canas en hocico, cejas y párpados, ojos algo hundidos con párpados algo caídos y mirada serena, lomo algo hundido con menos músculo en cuartos traseros y hombros, postura prudente, sin cojera, heridas ni emaciación. Cocina de una casa latinoamericana modesta: piso de cerámica beige, mueble bajo de madera, plato de acero en el suelo, luz de mañana por una ventana lateral. La beagle come de pie del plato, con las patas traseras rectas y algo tensas. Un hombre adulto agachado a un metro, de lado, sostiene un móvil en horizontal con las dos manos y la graba sin tocarla. Cámara a la altura de la rodilla, plano medio con los dos completos, luz natural lateral, sombras suaves, profundidad de campo media. Acabado documental natural, composición cuidada, sin estética de catálogo. Evitar: líneas de movimiento, pantalla legible o logotipos, manos deformes, perro de aspecto joven. Ilustración generada; no representa un paciente. Rechazar si a tamaño móvil parece un adulto joven.»
* **Pie:** «Grabar el temblor cuando aparece es lo más útil que puedes llevarle al veterinario.»

### Imagen 2 — Resolutiva: acercarse hablando (H2 2, H3 «Miedo»)
| Decisión | Contenido |
|---|---|
| Función y sección | H2 2; enseña a anunciarse con la voz antes de tocar a un perro mayor nervioso. |
| Contexto | Sala con sofá de tela gris, manta de cuadros en el piso de cerámica, planta en maceta de barro, luz de tarde. |
| Sujeto | Beagle de la ficha fija, echada sobre la manta, cabeza levantada mirando al cuidador, orejas algo hacia atrás. |
| Acción | Cuidadora agachada a medio metro, de frente pero ligeramente de lado, boca entreabierta como hablando, una mano baja con la palma hacia arriba, sin tocar. |
| Cámara y luz | Altura de la perra, plano medio; luz cálida de ventana desde atrás de la cuidadora; profundidad de campo que enfoca cara de la perra y mano. |
| Exclusiones / aceptación | Sin persona inclinada encima del perro; sin mano tocando la cabeza; perra sin gesto de pánico exagerado; senior a 390 px. |

* **Archivo:** `beagle-senior-nerviosa-cuidadora-habla.webp`
* **Prompt:** mismo esqueleto con la ficha fija completa y el bloque de edad íntegro; escena de la tabla; cierre «Rechazar si a tamaño móvil parece un adulto joven».
* **Pie:** «Con Luna, hablarle antes de acercarnos hace que el temblor por nervios se calme antes.»

### Imagen 3 — Educativa: observar el sueño (H2 4)
| Decisión | Contenido |
|---|---|
| Función y sección | H2 4; enseña a observar sin despertar y a anotar. |
| Contexto | Dormitorio de noche, lámpara de mesa con luz cálida tenue, cama ortopédica rectangular gris en el piso de cerámica, cobija fina. |
| Sujeto | Beagle de la ficha fija, dormida de lado, patas traseras algo flexionadas, ojos cerrados. |
| Acción | Cuidador sentado en el borde de la cama humana, a un metro, con una libreta en las rodillas y un lápiz, mirando a la perra; no la toca. |
| Cámara y luz | Plano general bajo desde el lado de la perra; luz de lámpara desde la izquierda, sombras suaves; profundidad de campo que mantiene legibles perra y libreta. |
| Exclusiones / aceptación | Sin líneas de movimiento ni postura convulsiva; sin dramatismo; senior a 390 px. |

* **Archivo:** `beagle-senior-dormida-cuidador-observa.webp`
* **Prompt:** mismo esqueleto con la ficha fija completa y el bloque de edad íntegro; escena de la tabla; cierre «Rechazar si a tamaño móvil parece un adulto joven».
* **Pie:** «Si tiembla dormido, observa cómo despierta y anótalo.»

### Recortes transparentes y animaciones
No aplica: ningún apoyo requiere un recorte del perro. Un video narrado con voz (idea del propietario, 2026-11-30) queda **fuera de este brief** y se decidirá al final; si se hace, tendrá su propio encargo y el contrato se actualiza.

### Videos reales (H2 3)
`docs/experiencias/luna-temblor-patas-2026-11-21/video-01.mp4` y `video-02.mp4`, recortados y con póster. Gate en la Sección 11.

---

## 9. CONTRATO DE ENTREGA — NO NEGOCIABLES

**1. Volumen real:** entre **4.100 y 5.500 palabras**, contadas sobre el `.mdx`. Si queda corto por no rellenar, documentarlo; no añadir relleno.

**2. Fuentes citadas por nombre en su H2:**
| # | Fuente | H2 asignado | ¿Citada? |
|---|---|---|---|
| F1 | Consenso ECVN (Cerda-Gonzalez et al., 2021) | 1, 3, 4 | ☐ |
| F2 | Liatis et al., 2025 (198 perros) | 4, 5 | ☐ |
| F3 | Shell, dvm360 2008 | 3, 5 | ☐ |
| F4 | Hoskins, dvm360 2003 | 3, 6 | ☐ |
| F5 | Plessas, Vet Times 2015 | 4 | ☐ |
| F6 | Packer et al., 2015 | 6 | ☐ |
| F7 | Guías de conducta AAHA 2015 | 2 | ☐ |
| F8 | Mills et al., 2020 | 2, 3 | ☐ |
| F9 | Freeman, 2012 | 3 | ☐ |
| F10 | PDSA, hipotermia | 2, 5 | ☐ |

**3. Componentes:**
- [ ] 3 `AlertBox`: `info` (intro), `danger` (H2 5), `warning` (H2 6).
- [ ] 1 `FAQ` con 7 preguntas.
- [ ] 1 tabla de registro con `TablaApilable` (H2 6).
- [ ] Videos reales de Luna recortados (H2 3).
- [ ] Enlace a la calculadora de calidad de vida y los enlaces de la Sección 5.

**4. Arco documentado:**
- [ ] Apertura con la «conga» en la introducción.
- [ ] Un momento de Luna en cada H2 práctico (1 a 6), con su explicación y su acción; Dakota solo en el H2 3.
- [ ] Cierre en la conclusión sin diagnóstico ni desenlace inventado.

**5. Palabras clave (método en prueba):**
- [ ] Principal en H1, `seoTitle`, `metaDescription`, `keywordPrincipal` y primera o segunda frase.
- [ ] Cada secundaria en el H2/H3 asignado en la Sección 1, de forma natural.
- [ ] Sin repetición forzada; la auditoría anota cuáles sonaron forzadas y cuáles se quitaron.

**6. Límites clínicos:**
- [ ] Ninguna frase atribuye a Luna una causa o una entidad de las fuentes.
- [ ] Sin dosis ni nombres de fármacos para el lector.
- [ ] F9 no se usa para decir que la pérdida muscular causa temblor.

---

## 10. CHECKLIST DE VALIDACIÓN

**Brief:**
- [x] Frontmatter con `pilar` válido (`salud-perros-mayores`).
- [x] `seoTitle` 51 car. y `metaDescription` 156 car., contados con `len()`.
- [x] Fuentes con URL profunda o DOI/PMID comprobados; secundarias identificadas.
- [x] Enlaces internos publicados (comprobados en `src/content/blog/` el 2026-11-30).
- [x] Sin canibalización.
- [x] Suma de targets: 350 + 550 + 650 + 700 + 550 + 550 + 650 + 800 = 4.800.
- [x] Trazabilidad de las 10 fuentes con H2 asignado.

**Artículo final:** el checklist de la plantilla, más los puntos 5 y 6 del contrato.

## 11. RECURSOS PROMETIDOS Y GATE EDITORIAL

| Recurso | Ubicación | Ruta | Estado | Prueba previa |
|---|---|---|---|---|
| Videos reales de Luna (2), recortados, sin audio, con póster | H2 3 | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | Planificado (originales en `docs/experiencias/…`) | Reproducir en móvil y escritorio; comprobar que no se ve el pie del dueño |
| Tabla de registro de episodios | H2 6 | En el cuerpo (`TablaApilable`) | Planificado | Ver a 390 y 1366 px, claro y oscuro |
| 3 ilustraciones | Hero, H2 2, H2 4 | `/images/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; el propietario las genera (ChatGPT o Higgsfield) | Comprobación senior a 390 px, alt y pie coherentes |
| Video narrado con voz | — | — | **No prometido**; idea a decidir al final | — |

**Decisiones pendientes del propietario (no bloquean la auditoría del brief):**
- **D1.** ¿Luna ha tenido decaimiento, falta de apetito, quejidos o dificultad para levantarse en relación con los temblores? Si no consta, el texto no lo afirma ni lo niega.
- **D2.** Permiso para usar los videos recortados: **concedido el 2026-11-30**.
- **D3.** Si la consulta veterinaria ocurre antes de publicar, se actualiza el cierre con lo que diga el veterinario (y el brief, con una nota de versión).

- [ ] Extensión y H2 justificados por respuestas distintas.
- [ ] Registro fuente → afirmación → localización completo (Sección 3).
- [ ] Procedencia narrativa declarada; ilustraciones identificadas como tales.
- [ ] Sin pauta farmacológica.
- [ ] Recursos operativos o promesa retirada.
- [ ] Historial de auditoría: máximo tres rondas.
