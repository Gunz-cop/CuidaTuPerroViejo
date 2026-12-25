# 📋 BRIEF DE CONTENIDOS TÉCNICO: Verrugas en perros mayores
**Sitio:** cuidatuperroviejo.com | **Pilar:** Salud de perros mayores | **Tipo:** Artículo spoke (Astro/MDX)
**Versión:** 3 (2026-12-25). Aplica la auditoría ronda 1 (O1 a O7), la ronda 2 (PASA, con R1 y R2) y los seis mensajes de Gonzalo.

> [!NOTE]
> **Estado:** redactado en `src/content/blog/verrugas-perros-viejos.mdx` el 2026-12-25, en rama y sin publicar. Falta auditar el artículo y el sí de Gonzalo.

---

## 0. LO QUE EL REDACTOR DEBE SABER ANTES DE EMPEZAR

**Tesis en tres frases**
1. Las verrugas de verdad, las del virus, son sobre todo cosa de perros jóvenes.
2. Lo que se llena con los años son otros bultitos que se parecen a una verruga, casi siempre de las glándulas de grasa de la piel.
3. A simple vista no se distinguen con seguridad entre sí ni de un tumor, y el peligro del día a día es que el perro se las muerda.

**Respondido por Gonzalo**

| Dato | Respuesta |
|---|---|
| Pata delantera herida (fotos 02 y 03) | Dakota. Vale su palabra sobre la placa de la 02, que queda fuera del recorte |
| Bultito rosado (04 a 06) | Dakota, pata **trasera**. No se lo alcanza. **Sin muestra** |
| Videos | Luna. Autoriza sacar cuadros |
| Bultito rosado entre pelo negro (10 y 11) | Dakota. Chiquito y rosadito; él cree que va a ser una verruga. **Sin muestra** |
| Foto 09 | No dijo de quién es: no se usa |
| Citología | De la pata delantera de Dakota y de un bultito de grasa. No encontraron nada malo |
| Verruga del codo (07 y 08) | Salió después de esa citología. Unos 8 meses sin cambios. **Sin muestra** |

**La foto del codo (07 y 08) es de Dakota**
Lo dijo Gonzalo el primer día. La duda venía del video de Luna, que tiene una marca plana en el mismo sitio: un callito que le dejó otra verruga. La foto de la pata sana de Dakota, del 2026-12-25, muestra el mismo bulto rojizo, en la misma pata y a la misma altura. El artículo no menciona la marca de Luna en el codo, para no confundir.

**Este artículo y el futuro de «bultos» no compiten**

| | Verrugas (este) | Bultos (después) |
|---|---|---|
| Qué cubre | Lo que sobresale **en** la piel: verruga, crecimiento sebáceo, colgajo de piel | Lo que se palpa **bajo** la piel: lipoma, quiste, mastocitoma, ganglios |
| Búsquedas | verrugas, papiloma, contagio, quitarlas | bultos, lipoma, quiste sebáceo, bola bajo la piel |
| Mastocitoma | Solo como «puede parecer una verruga, por eso se toma muestra» | Desarrollo completo, con la cohorte portuguesa y sus porcentajes |
| URL | `/salud-perros-mayores/verrugas-perros-viejos` | El slug antiguo mezcla ambos temas: cambiarlo al rehacer ese brief |

**Brief anterior** (`briefings/briefing-verrugas-bultos-quistes-perros-mayores.md`, fechado 2026-08-14): no sirve como base.
- Dice expresamente «No hay historia personal del autor»: no recoge ninguna verruga de Luna.
- Su keyword principal es «bultos en perros mayores» y pide 6.400 palabras. A las verrugas les da un apartado de H3.
- Prohíbe imágenes de lesiones. El propietario aportó fotos reales para este artículo, así que esa regla no se hereda.
- Aprovechable para el artículo de bultos: la cohorte de Martins (2022). Se reabrió hoy y sus cifras generales coinciden. Sus otras cinco fuentes no se han comprobado.

**Estado en el repo (2026-12-25, `main` c064c030):** no hay artículo publicado de verrugas ni de bultos. Se tocan de paso en picadura, callosidades, mal aliento, leishmaniosis y el pilar de higiene. Tampoco hay rama ni PR abierto con un archivo propio sobre el tema.

---

## 1. DATOS, METADATOS Y FRONTMATTER MDX

| Campo | Valor |
|---|---|
| **Título H1** | Verrugas en perros mayores: por qué salen y cuándo preocuparse |
| **Título SEO (seoTitle)** | Verrugas en perros viejos: cuándo preocuparse (45 caracteres) |
| **Keyword principal** | verrugas en perros viejos (MX 480/mes, dificultad 16) |
| **Keywords secundarias** | Ver el reparto por apartado al final de esta sección |
| **Slug** | `verrugas-perros-viejos` |
| **Meta descripción** | A los perros mayores les salen bultitos que parecen verrugas y muchas veces no lo son. Qué pueden ser, cuándo ir al veterinario y por qué no quitarlas en casa. (159 caracteres) |
| **Ruta relativa** | `/salud-perros-mayores/verrugas-perros-viejos` |
| **Pilar** | Salud de perros mayores (`/salud-perros-mayores`) |
| **Intención principal** | Informacional con inquietud: acaba de ver un bultito y quiere saber si es grave |
| **Intención secundaria** | Resolutiva: si puede quitarlo, si contagia, qué hacer si sangra |
| **Objetivo global** | 2.770 palabras. Las páginas que compiten rondan 700 a 1.400; el resto lo justifican la tabla, la historia y la sección de la pata mordida |

**Por qué este pilar.** El inventario tenía el tema en Higiene. Las preguntas reales son de diagnóstico, contagio y tratamiento, así que encaja en Salud, junto al chequeo y a la picadura de Dakota.

**Quién sale arriba** en «verrugas en perros viejos» (México, Ubersuggest, datos del 27 de noviembre, sin gastar créditos): resumen de IA, urgenciesveterinaries.com, Purina México, un TikTok, patitasco.com, un Instagram, Santévet, Curafyt.
- Se leyeron tres: Purina, Urgències Veterinàries y Santévet. Ninguna cuenta un caso propio y ninguna trata qué hacer si el perro se la arranca.
- Urgències Veterinàries no cita fuentes. Santévet ya separa virus y edad, pero sin explicarlo.
- En «verrugas en perros» Google muestra un bloque de imágenes: las fotos reales con buen alt son una ventaja.

**Reparto de búsquedas (cada una en un solo sitio; volumen mensual de Ubersuggest)**

| Búsqueda | México / España | Dónde |
|---|---|---|
| verrugas en perros viejos | 480 / — | Título SEO y primer párrafo |
| verrugas en perros mayores | — / 90 | H1 y H2-1 |
| tipos de verrugas en perros · verrugas en perros imágenes | 210 / 170 · 210 / 390 | H2-2 y alt de las fotos |
| verrugas en perros cuando preocuparse | 260 / 210 | H2-3 |
| papiloma en perros tratamiento · medicamento para verrugas | 110 · 170 | H2-4. Responder que lo decide el veterinario, sin nombres |
| verrugas en perros es contagioso para humanos · papiloma en perros es contagioso | 110 · 210 | H3 de contagio en H2-4 |
| verrugas en perros tratamiento casero · quitar verruga | 110 · 10 | Aviso de H2-5: por qué no |
| garrapata verruga perro · garrapata o verruga | 170 · 10 | H3 en H2-2 |
| porque a los perros viejos les salen verrugas · verrugas en perros por vejez | sin cifra, autocompletado | H2-1 |
| verrugas negras en perros viejos | sin cifra, autocompletado | H3 en H2-2 |
| verrugas que sangran en perros viejos | sin cifra, autocompletado | FAQ 5 |
| son peligrosas las verrugas en los perros | sin cifra, autocompletado | FAQ 7 |

**Dónde salen estos datos (2026-12-25, sin gastar créditos):** Ubersuggest, México y España, y su autocompletado de Google para México. Las de «sin cifra» son frases reales de búsqueda sin volumen medido: se usan porque son dudas concretas, no por tráfico.

**Search Console (25 de septiembre a 24 de diciembre):** ninguna aparición del sitio para verruga, papiloma, bulto, bolita, grano, quiste ni lipoma. Es tema nuevo.
- La gente que ya llega dice «perros viejos», «perros mayores» y «senior» en cantidades parecidas: usar las dos primeras con naturalidad.
- Ya hay apariciones para úlceras en la piel (posición 13 a 18) y callos del codo (posición 15 a 20). Por eso H2-2 distingue verruga, callo y herida, con enlaces a esas páginas.

```yaml
---
title: "Verrugas en perros mayores: por qué salen y cuándo preocuparse"
seoTitle: "Verrugas en perros viejos: cuándo preocuparse"
metaDescription: "A los perros mayores les salen bultitos que parecen verrugas y muchas veces no lo son. Qué pueden ser, cuándo ir al veterinario y por qué no quitarlas en casa."
pilar: "salud-perros-mayores"
keywordPrincipal: "verrugas en perros viejos"
heroImage: "/images/blog/verrugas-perros-viejos/beagle-mayor-cara-blanca.webp"
heroImageAlt: "Beagle mayor de cara blanca y manto negro, echada en el piso y mirando a la cámara"
heroImageCaption: "Fotografía real de una de nuestras beagles."
status: "Publicado"
datePublished: "PENDIENTE: día de publicación con el sí del propietario"
perros: ["luna", "dakota"]
---
```
Ningún «PENDIENTE» puede llegar al `.mdx`.

---

## 2. PROCEDENCIA DEL MATERIAL Y VALOR PROPIO

**Tipo:** experiencia aportada por el propietario.
**Procedencia:** `relato-verrugas.md` (mensaje suyo del 25-12-2026, dictado) y `docs/experiencias/dakota-picadura-abeja-2026-11-11/README.md`, decisión D1.
**Voz:** primera persona, en masculino. Firma «Gonzalo, de Costa Rica», sin apellido. Español neutro, de tú.

### Hechos documentados (solo estos)

| Id | Hecho, en limpio | Dónde va |
|---|---|---|
| H1 | Luna se llena de verrugas, aunque no se le ven a simple vista | Introducción, H2-1 |
| H2 | Dakota tiene una enorme en la cola y ya la traía cuando la adoptamos. Después le han salido otras | H2-1 |
| H3 | A Dakota le salió una entre los dedos de una pata delantera. Primero se la mordía, luego se lamía | Introducción, H2-5 |
| H4 | La pata apareció llena de sangre: se la había arrancado. Al principio él no sabía si le dolía; supone que le estorbaba o le picaba | Introducción, H2-5 |
| H5 | La pata empezó a pelarse. Al mes seguía sin regenerarse y manchaba de sangre: fueron al veterinario | H2-3 |
| H6 | Unas cuatro idas al veterinario y casi dos meses de cuidados: antibióticos, analgésicos, cremas, spray y un tiempo de vendaje | H2-5 |
| H7 | La regañaban cada vez que se lamía. Se lamía y se volvía a abrir | H2-5 |
| H8 | Casi un año después queda un puntito negro y un pedacito sin pelo; el resto del pelo volvió | Cierre de H2-5 |
| H9 | Ahora tiene una rosada en la pata trasera y otra en un costado. La de la pata no se la alcanza, por gordita, así que no se la va a arrancar | H2-3 |
| H10 | Lo que le preocupa es que se las arranquen y se infecten. Según la condición del perro (diabetes, gangrena, una infección muy fuerte) y cómo se maneje, podrían perder la pata | H2-5 |
| H11 | Citología de la pata delantera: no encontraron nada malo | H2-4 |
| H12 | En la consulta les dijeron que el pelo pudo caerse de tanto lamerse | H2-5 |
| H13 | Él ha leído que muchos perros, en vez de quejarse, se lamen. Dakota se lamía mucho | H2-5 |
| H14 | De Dakota. La del codo empezó como un puntito y creció como una florecita o un hongo. Se la arrancó y volvió a crecer. Lleva unos 8 meses igual y ya no se la muerde | H2-2, H2-3 |
| H16 | A Dakota le está saliendo otro bultito, chiquito y rosadito, entre el pelo negro. Él piensa que será una verruga | H2-1 |
| H17 | La marca que se le ve a Luna en el video, si no recuerda mal, fue una verruga que se arrancó y le quedó un callito, sin pelo. Con esa reserva y sin diagnóstico | H2-5 |
| H18 | Lo que él ha visto en casa: se las arrancan, sangran, se sellan y no se ven más. Es su experiencia, nunca un consejo ni lo que cabe esperar. Contraste: la pata de Dakota tardó casi dos meses | H2-5, justo antes de «Que no se lama» |
| H15 | Hubo que estar muy atentos hasta que la herida cerró | H2-5 |

**Límites**
- «Unas cuatro idas» es aproximado: escribirlo así. No dar fechas ni año.
- **Solo la pata delantera tiene citología.** Fórmula permitida: «le hicieron una citología y no encontraron nada malo». No escribir «papiloma», «adenoma» ni «benigna confirmada».
- La rosada de la pata trasera, la del codo, la de la cola, la del costado y el bultito nuevo entre el pelo **no tienen muestra**: son «lo que nosotros llamamos verrugas».
- H14: que «hasta ahí va a llegar» es impresión suya. No escribirla como pronóstico, ni decir que estar estable prueba que sea benigna.
- La citología del bultito de grasa va en el artículo de bultos: aquí no se desarrolla.
- El tratamiento (H6) se cuenta como lo que indicaron para Dakota. Sin nombres, sin dosis y sin sugerir que sirva para otro perro.
- El expediente de la picadura registra que los veterinarios les recetaron un antiinflamatorio cuando se les reventaba una verruga. **No usar ese dato**: basta con los analgésicos indicados en consulta de H6.

**Pregunta del lector:** ¿esto es una verruga, es grave, y qué hago hoy?
**Aportación propia:** el matiz de la edad con cifras, el caso completo de la pata con sus fotos, y la ficha para vigilar cada bultito.

---

## 3. FUENTES (SOURCE-FIRST)

**Cómo se comprobaron.** Todas se abrieron el 2026-12-25 con un lector web que extrae pasajes; varias salieron de una copia guardada. El auditor debe volver a abrir cada pasaje. Lo que no se pudo leer está en «Descartadas».

| # | Fuente y URL | Qué respalda y dónde | H2 | Límite |
|---|---|---|---|---|
| F1 | Villalobos, *Epidermal and Hair Follicle Tumors in Animals*, Manual Merck, versión profesional (revisión 2021, actualizada 2026) — https://www.merckvetmanual.com/integumentary-system/tumors-of-the-skin-and-soft-tissues/epidermal-and-hair-follicle-tumors-in-animals | Papilomas: en la boca, perros jóvenes. En la piel, más a menudo solitarios y en perros mayores, sin causa viral establecida; se confunden con colgajos. Rara vez avanzan a carcinoma | H2-1, H2-2 | Obra de referencia, no estudio |
| F2 | Villalobos, *Tumors of the Skin in Dogs*, Manual Merck para dueños (revisión 2018, actualizada 2026) — https://www.merckvetmanual.com/dog-owners/skin-disorders-of-dogs/tumors-of-the-skin-in-dogs | «Single warts are more frequent in older animals, but they may not always be caused by viral infection». Hiperplasia sebácea en perros viejos, rara vez de más de 1 cm; colgajos en perros mayores, con biopsia recomendada para confirmar; el carcinoma escamoso puede crecer «with a surface like a wart»; identificar es del veterinario; cirugía opcional en lo sebáceo benigno, salvo que esté inflamado o infectado | H2-1, H2-2, H2-3, H2-4 | Obra de referencia |
| F3 | Munday y Knight (2024), *Papillomaviruses and Papillomaviral Disease in Dogs and Cats: A Comprehensive Review*, Pathogens 13(12):1057, doi 10.3390/pathogens13121057 — https://pmc.ncbi.nlm.nih.gov/articles/PMC11728566/ | Papilomas por virus en general, incluidos los de la boca: sobre todo entre 6 meses y 2 años. No separa los de la piel. La mayoría se resuelve en 3 a 6 meses, a veces hasta 2 años. Ningún tipo canino con potencial zoonótico conocido. Brotes raros en guarderías | H2-1, H2-4, FAQ | Revisión; se leyó sin su tramo final (referencias) |
| F4 | Bianchi et al. (2012), *Canine papillomatosis: a retrospective study of 24 cases*, Pesq. Vet. Bras. 32(7):653-657, doi 10.1590/S0100-736X2012000700012 — https://www.scielo.br/j/pvb/a/Xc6yVqpF9FckXwcwRsxx4Vw/?format=html&lang=en | 24 perros con papilomatosis: edad media 3,1 años; rango de 6 meses a 10 años | H2-1 | Muestra pequeña; 25 % sin edad registrada |
| F5 | Pakhrin et al. (2007), *Retrospective study of canine cutaneous tumors in Korea*, J Vet Sci 8(3):229-236, doi 10.4142/jvs.2007.8.3.229 — https://vetsci.org/DOIx.php?id=10.4142%2Fjvs.2007.8.3.229 | Edad media: adenoma sebáceo 10,3 años (50 casos); hiperplasia sebácea 8,6 (38 casos) | H2-1 | Muestras de laboratorio: no dice cuántos perros de la calle los tienen |
| F6 | Martins et al. (2022), *Retrospective study of canine cutaneous tumors… Northern Portugal*, Canine Med Genet 9:2, doi 10.1186/s40575-022-00113-w — https://pmc.ncbi.nlm.nih.gov/articles/PMC8875941/ | Tumores de glándula sebácea (96 casos): mediana de 12 años, rango 4 a 18 | H2-1 | Igual que F5. **No** usar aquí el 62,9 %: es del artículo de bultos |
| F7 | Gustafsson, Wilson y Bergvall (2024), *Efficient Topical Treatment of Canine Nodular Sebaceous Hyperplasia…*, Animals 14(4):570, doi 10.3390/ani14040570 — https://pmc.ncbi.nlm.nih.gov/articles/PMC10885944/ | Hiperplasia sebácea: nódulos «wartlike», sin pelo, comunes en perros de mediana edad y viejos; rosados a amarillos, a veces cerosos. Nombra al beagle entre las razas frecuentes. Molesta si se inflama por roce o rascado | H2-1, H2-2 | 11 perros. Prueba un producto comercial: **no citar el tratamiento** |
| F8 | Mar Vista Animal Medical Center, *Sebaceous Gland Tumors* (revisada 2025) — https://www.marvistavet.com/sebaceous-gland-tumors.pml | «in older dogs, what looks like a viral wart is probably a sebaceous gland tumor»; cerca del 2 % maligno; se quita si sangra o hay dudas; muchas, con anestesia local | H2-1, H2-4 | Clínica veterinaria, sin autor |
| F9 | Weir, Hunter y Stoewen (2022), *Papilloma of the Skin*, VCA — https://vcahospitals.com/know-your-pet/papilloma-of-the-skin | No pasa a personas; sí entre perros. Punción o biopsia para confirmar. Rascar, lamer o morder: inflamación, úlcera, infección y sangrado | H2-4, H2-5, FAQ | Educativa |
| F10 | Weir et al. (2024), *Mast Cell Tumors in Dogs*, VCA — https://vcahospitals.com/know-your-pet/mast-cell-tumors-in-dogs | El mastocitoma puede parecer picadura, verruga o alergia; cambia de tamaño; edad media 8-9 años; no manipularlo; punción | H2-2, H2-3 | Educativa |
| F11 | AAHA (2026), *Oncology Guidelines for Dogs and Cats*, sección 3 — https://www.aaha.org/resources/2026-aaha-oncology-guidelines-for-dogs-and-cats/section-3-tumor-diagnostics-staging/ | Palpar o hacer imágenes no basta para saber qué es una masa; toca tomar muestra | H2-4 | Habla de masas en general |
| F12 | Ettinger (2017), Today's Veterinary Practice — https://todaysveterinarypractice.com/oncology/tumor-detection-dogs-cats/ | Regla práctica: masa de 1 cm o del tamaño de un guisante que lleva un mes, muestra | H2-3 | Criterio de una oncóloga, no norma universal |
| F13 | Grassinger et al. (2021), *Digital Lesions in Dogs: A Statistical Breed Analysis of 2912 Cases*, Vet Sci 8:136, doi 10.3390/vetsci8070136 — https://opus.bibliothek.uni-wuerzburg.de/files/24269/vetsci-08-00136.pdf | Dedos amputados enviados a un laboratorio: 1.528 tumores, 78 % malignos; 1.246 lesiones no tumorales, casi todas inflamación (1.149). Mediana 10 años en tumores. Los signos (cojera, masa, úlcera, uña rota) son parecidos sea cual sea la causa | H2-3 | Son dedos **ya amputados**, muchas veces para diagnosticar y tratar: el porcentaje no se aplica a cualquier bultito del pie |
| F14 | Torres (2025), *Acral Lick Dermatitis*, manual de dermatología, Universidad de Minnesota — https://open.lib.umn.edu/animaldermatology3/chapter/1m-acral-lick-dermatitis-canine/ | La infección profunda es frecuente en lesiones por lamido y mantiene el ciclo; barrera física; biopsia si es raro | H2-5 | Describe otra enfermedad: usar solo para explicar el ciclo. No decir que Dakota la tuvo |
| F15 | Blue Cross (revisada 2025), *How to stop dogs licking their wounds* — https://www.bluecross.org.uk/pet-advice/how-stop-dogs-licking-their-wounds | Lamer empeora la herida; collar cuyo borde pase un poco la nariz; alternativas y distracción; si insiste, puede ser dolor | H2-5 | Educativa |
| F16 | Weir et al. (2025), *Bandage and Splint Care for Dogs*, VCA — https://vcahospitals.com/know-your-pet/bandage-and-splint-care-in-dogs | Vendaje seco; mirar dedos (hinchazón, color, olor, frío o calor); no retirarlo sin indicación | H2-5 | Educativa |
| F17 | AVSAB (2021), *Position Statement on Humane Dog Training* — https://about.illinoisstate.edu/vfdouga/files/2021/08/AVSAB-Humane-Dog-Training-Position-Statement-2021.pdf | Métodos con recompensa; incluye los gritos entre las formas de intimidación que evita | H2-5 | Habla de educación, no de heridas |
| F18 | Buriko et al. (2008), *Severe soft tissue infections in dogs: 47 cases*, J Vet Emerg Crit Care 18(6):608-618, doi 10.1111/j.1476-4431.2008.00370.x | Infecciones graves de tejidos blandos: poco frecuentes y potencialmente mortales; 30 de 47 en extremidades; sobrevivió el 46,8 %; 9 de 47 (19 %) tenían o podían tener una enfermedad que altera las defensas; hinchazón en 28 de 47, dificultad para caminar en 26, fiebre en 27 de 43 | H2-5 | Excluyó mordeduras y heridas penetrantes. **No respalda que perder la pata sea raro.** No menciona amputaciones; la diabetes solo como riesgo en personas. Enlazar por DOI |
| F21 | Buishand (2024, act. 2026), *Diabetes Mellitus in Dogs and Cats*, Manual Merck — https://www.merckvetmanual.com/endocrine-system/the-pancreas/diabetes-mellitus-in-dogs-and-cats | «Diabetic animals have decreased resistance to bacterial and fungal infections»; nombra la dermatitis | H2-5 | No habla de heridas, gangrena ni patas |
| F22 | Universidad de Cornell, Riney Canine Health Center (act. 2025), *Recognizing pain in dogs* — https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-information/recognizing-pain-dogs | Lamerse o morderse un punto concreto está entre las señales de dolor | H2-5 | También lista gemidos: no dice que se quejen menos |
| F23 | Moriello (2018, act. 2025), *Hair Loss (Alopecia) in Dogs*, Manual Merck para dueños — https://www.merckvetmanual.com/dog-owners/skin-disorders-of-dogs/hair-loss-alopecia-in-dogs | El picor o el dolor son causa común de pérdida de pelo, porque el perro se lastima | H2-5 | General, no de patas |
| F24 | FDA (2022), *Get the Facts about Pain Relievers for Pets* — https://www.fda.gov/animal-veterinary/animal-health-literacy/get-facts-about-pain-relievers-pets | Los antiinflamatorios de personas pueden no ser seguros para perros; tampoco usar el de otro animal | H2-5 (aviso), FAQ | Agencia de Estados Unidos |
| F25 | Ostrowski y Millard (2023), *Oncology myths, part 2*, dvm360 — https://www.dvm360.com/view/oncology-myths-part-2 | La citología puede dar falsos negativos: si la masa no se comporta como benigna, se toma tejido | H2-4 | No citar su cifra (31 %): es divulgativo y no se vio el estudio |
| F26 | Anderson y White (2000), *Ischemic bandage injuries: a case series and review of the literature*, Veterinary Surgery 29(6):488-498, doi 10.1053/jvet.2000.17847 | 11 animales (9 perros) con falta de riego por un vendaje: 2 amputaciones de extremidad y 3 de dedos | H2-5 | Solo se leyó el resumen, en un catálogo universitario. El auditor debe confirmarlo |
| F27 | Pryjmak et al. (2026), *Comparing caregiver burden in owners of healthy dogs with and without limb amputation*, Front Vet Sci 13, doi 10.3389/fvets.2026.1754268 — https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2026.1754268/full | De 76 perros con una pata amputada, 6,6 % fue por una infección que no respondió al tratamiento (52,6 % por accidente) | H2-5 | Encuesta en línea a dueños. **No es el riesgo de un perro con una verruga**: decirlo en la misma frase o no usar la cifra |
| F28 | Fraser y Schaer (2023), *Necrotizing Fasciitis in 4 Dogs*, Today's Veterinary Practice — https://todaysveterinarypractice.com/wp-content/uploads/sites/4/2023/04/TVP-2023-0506_Necrotizing_Fasciitis.pdf | Señales de infección grave: dolor mucho mayor que lo que se ve, hinchazón que avanza rápido, fiebre, cojera | H2-5 | Enfermedad muy grave: usar solo para las señales |
| F29 | *Papillomavirus: Clinical Presentations and Treatment Approaches* (2025), Vet Clin North Am Small Anim Pract 55(2):213-224, doi 10.1016/j.cvsm.2024.11.007 — https://pubmed.ncbi.nlm.nih.gov/39734106/ | Los papilomas de la piel tienen menos tendencia a irse solos; en perros mayores se relacionan con defensas bajas y conviene investigar | H2-2, H2-4 | **Leída solo en resumen**, sin autoría visible: citarla por el título |
| F30 | Villalobos (2021, act. 2024), *Tumors of Melanocytic Origin in Animals*, Manual Merck — https://www.merckvetmanual.com/integumentary-system/tumors-of-the-skin-and-soft-tissues/tumors-of-melanocytic-origin-in-animals | Lesiones oscuras: el melanocitoma es benigno y sale en perros de mediana edad o mayores; el melanoma es agresivo, y a veces no tiene color. En la uña o el dedo de un mayor, radiografía y biopsia | H2-2 | Obra de referencia |
| F31 | Elanco, *How to tell if your dog has a tick, scab or skin tag* (revisada 2025) — https://mypetandi.elanco.com/en_gb/parasites/ticks/how-to-tell-if-your-dog-has-a-tick-scab-or-skin-tag | La garrapata adulta tiene ocho patas visibles de cerca y crece en pocos días; retirarla con gancho; no quitar un colgajo en casa | H2-2 | **Empresa que vende antiparasitarios**: usar solo para las patas, sin nombrar productos |
| F19 | Weir, Llera y Buzhardt (2025), *First Aid for Bleeding in Dogs*, VCA — https://vcahospitals.com/know-your-pet/first-aid-for-bleeding-in-dogs | Pata que sangra: gasa o toalla y presión constante; urgencias si no para en 10-15 minutos | H2-5 | Educativa |
| F20 | Stern (2025), *Toxicosis in Animals From Human Topical Agents*, Manual Merck — https://www.merckvetmanual.com/toxicology/toxicosis-from-human-topical-agents/toxicosis-in-animals-from-human-topical-agents | Los salicilatos están en productos tópicos contra verrugas y pueden intoxicar; el 5-fluorouracilo es muy peligroso si lo ingiere | H2-5 (aviso) | No cuantifica el riesgo de una aplicación |

**Contradicciones entre fuentes y cómo se resuelven**
- *Verruga única en perro viejo:* Merck la llama papiloma sin virus probado; Mar Vista dice que probablemente es sebácea. Redacción común: «en un perro mayor, lo que parece una verruga muchas veces no viene del virus».
- *Papiloma en un perro mayor:* F3 dice que la mayoría se va, con datos sobre todo de jóvenes; F29, que los de la piel se van menos y que en mayores hay que investigar. Redacción: «muchas veces, sobre todo en jóvenes». Un papiloma confirmado, o varios a la vez, en un perro mayor se consultan.
- *Azitromicina:* Merck la da por útil; Munday y Knight dicen que ningún trabajo posterior lo confirmó. No nombrarla. «Si hace falta tratar, lo decide el veterinario.»
- *Cuánto tardan en irse:* VCA da uno a dos meses; la revisión de 2024, 3 a 6 meses. Usar la revisión.

**Descartadas**
- No cargaron: masas en dedos (1995), dermatitis por lamido (PubMed), fascitis necrotizante en 23 perros (2022), piel en 45 perros diabéticos (2000) y motivos de amputación (2015).

---

## 4. LA RESPUESTA A LA IDEA DE GONZALO

Su frase: «Me parece que es cuando más les salen». **Es cierta para lo que él ve, con un matiz sobre el nombre.**

| | Verruga por virus (papiloma) | Bultito de glándula sebácea |
|---|---|---|
| Edad típica | De 6 meses a 2 años (F3); media 3,1 en 24 casos (F4) | Media 10,3 años el adenoma y 8,6 la hiperplasia (F5); mediana de 12 en Portugal (F6) |
| ¿Se va sola? | Muchas veces, sobre todo en jóvenes; puede tardar meses (F3, F29) | No suele desaparecer (F8) |
| ¿Contagia? | Entre perros, sí; a personas, no (F3, F9) | No viene de un virus |

Prohibido escribir que «las verrugas son de perros viejos» sin el matiz, o que «lo de Luna y Dakota es sebáceo»: ninguna fuente ni veterinario lo dijo.

---

## 5. ENLAZADO INTERNO

| Tipo | Ancla | URL | Dónde |
|---|---|---|---|
| Pilar | salud de perros mayores | `/salud-perros-mayores` | Introducción o cierre |
| Spoke 1 | revisión veterinaria del perro mayor | `/salud-perros-mayores/chequeo-geriatrico-canino` | H2-4 |
| Spoke 2 | la noche que le picó una abeja | `/salud-perros-mayores/picadura-abeja-perros-mayores` | H2-5: revisar entre los dedos |
| Otro pilar | callos e higromas del codo | `/higiene-hogar-perros-senior/callosidades-higromas-codos-perros-senior` | H2-2 |
| Otro pilar | heridas por presión | `/cuidados-paliativos-perros/ulceras-presion-perros` | H2-2 |
| Calculadora | calculadora de calidad de vida | `/herramientas/calculadora-calidad-vida-perros` | Cierre, solo para diagnósticos serios |
| Hub | Luna y Dakota | `/luna-y-dakota` | Primera mención |

Los cuatro artículos existen en `src/content/blog/`. No enlazar el de bultos hasta que se publique. 
**Enlaces hacia este artículo (cambio aparte, que Gonzalo aprueba junto con la publicación):** una línea en cada página, después de publicar.
- `ulceras-presion-perros`, tras la frase «Un callo cerrado o un higroma son distintos de una herida abierta…»: «Si lo que ves es un bultito que sobresale, mira la guía de verrugas en perros mayores».
- `callosidades-higromas-codos-perros-senior`, tras «…no todo bulto del codo es un higroma»: «También puede ser una verruga o algo que se le parece», con enlace.

No tocar URL, plantillas ni `internal-links.ts` en este artículo mientras AdSense revisa.

---

## 6. ESTRUCTURA Y PRESUPUESTO

> **Target total: 2.770 palabras** (250 + 350 + 450 + 400 + 380 + 600 + 340). Desviación máxima por sección: ±15 %.
> Párrafos de 3 líneas en móvil. Importar `AlertBox`, `FAQ` y `TablaApilable`. Sin H1 en el cuerpo.

### INTRODUCCIÓN — ~250 palabras
- *Momento de la historia:* H4 abre el texto, la pata llena de sangre porque se la había arrancado (H3). «Verrugas en perros viejos» aparece en el primer párrafo. Una frase para H1: Luna también tiene.
- **Respuesta corta** en las primeras 80 palabras: muchas de las «verrugas» de un perro mayor no son por virus; ninguna se identifica por foto; un bultito nuevo se anota y se le enseña al veterinario; si crece, sangra, cambia o se lo muerde, la cita es ya. No escribir «no corre prisa».
- `AlertBox info`, «Antes de seguir»: las fotos son reales y sirven para reconocer una situación, no para comparar y diagnosticar.

### H2-1 — ¿Por qué a los perros mayores les salen verrugas? — ~350 palabras
*Sustentado en:* F1, F2, F3, F4, F5, F6, F7, F8
*Momento de la historia:* H2 (la de la cola, que Dakota ya traía), H1 y H16 con la foto 11: así se esconden entre el pelo.
- Solo dos cifras en el texto: 3,1 años de media (F4) y 10,3 (F5). El resto de fuentes, como enlaces en su frase.
- `### Las del virus son cosa de jóvenes`: F3 y F4.
- `### Las que aparecen con los años`: glándulas sebáceas; F5 y F6 con una frase que aclare que son muestras de laboratorio. Cierre con F2 y F8.
- `### ¿Hay razas con más?`: F7 nombra a beagles, cocker, caniches, teckels y schnauzers miniatura. Luna y Dakota son beagles: decirlo como coincidencia curiosa, sin convertirlo en causa.

### H2-2 — Tipos de verrugas en perros mayores y bultitos que se les parecen — ~450 palabras
*Sustentado en:* F1, F2, F7, F10, F29, F30, F31
*Momento de la historia:* H14, la que creció como una florecita. Con su foto y sin nombre clínico: no tiene muestra.
- `### Los parecidos, de un vistazo`: `TablaApilable` de 4 filas, celdas de una frase:

| Se le llama | Cómo suele verse | En quién | ¿Se va solo? |
|---|---|---|---|
| Papiloma (verruga por virus) | Coliflor pequeña, superficie dura | Sobre todo jóvenes | Muchas veces, sobre todo en jóvenes; puede tardar meses |
| Crecimiento sebáceo | Rosado o amarillento, sin pelo, a veces ceroso | De mediana edad a viejos | No suele |
| Colgajo de piel | Cuelga de un tallito, puede tener superficie de verruga | Mayores | No cuentes con eso: el veterinario decide si quitarlo |
| Un tumor que se disfraza | Puede parecerse a cualquiera de los anteriores | Más en mayores | No: necesita muestra |

- Las fotos reales van junto a la tabla, con alt fiel. No se colocan dentro de una fila: parecería un diagnóstico.
- `### Por qué una foto no alcanza`: F10 (mastocitoma) y F2 (carcinoma con superficie de verruga). Es la salvedad de este H2; no repetirla.
- `### ¿Verruga o garrapata?`: F31, dos frases. Mirar con luz si tiene patas antes de tirar de nada.
- `### Si la verruga es negra`: F30, dos frases. El color no dice si es buena o mala: que la vean.
- `### ¿Callo, herida o verruga?`: una frase con los dos enlaces, codo y úlceras.

### H2-3 — Cuándo preocuparse por una verruga — ~400 palabras
*Sustentado en:* F2, F10, F11, F12, F13
*Momento de la historia:* H5: ellos esperaron un mes. Contarlo sin culpa y pasar a qué señales adelantan la cita. H9 para la de la pata trasera: no tiene muestra y está en el pie, donde conviene enseñarla pronto.
- `AlertBox danger`, «Pide cita sin esperar a la revisión»: crece en días o semanas; sangra o tiene una llaga que no cierra; cambia de tamaño o color; está entre los dedos o junto a la uña; molesta en párpado, boca o ano; el perro la muerde o lame; además está decaído o adelgaza. *El respaldo directo cubre crecer, úlcera, cambio de tamaño y dedos; el resto es criterio prudente: no atribuirlo a una fuente.*
- Una frase sobre el párpado, por la búsqueda «perros con verrugas en los ojos». Criterio prudente, sin fuente.
- `### Tres pasos para un bultito nuevo` (lista numerada):
  1. Nuevo y tranquilo: anótalo y enséñaselo al veterinario en la próxima visita, sin dejarlo pasar (F11).
  2. Llega a 1 cm, como un guisante, o lleva un mes: pregunta por la muestra, sin alargarlo (F12).
  3. Tiene una señal del aviso rojo: cita ya.
- *Caso:* H14, la del codo. Unos 8 meses igual y sin muestra. Según el paso 2, le toca que la vean: decirlo tal cual, para que la historia no contradiga el consejo. No escribir que decidió enseñarla en el próximo chequeo: no lo ha dicho.
- `### Entre los dedos, mejor pronto`: F13 con su límite en la misma frase. Sin dar el 78 % suelto.
- `### Una ficha para cada bultito`: lista corta que se pueda copiar. Dónde está, fecha, medida junto a una regla, foto con la misma luz, si sangra, si se lo lame. Sin prometer descarga. La ficha sigue lo que el veterinario ya vio: no reemplaza esa visita.

### H2-4 — Tratamiento: qué hace el veterinario y cuándo se quitan — ~380 palabras
*Sustentado en:* F2, F3, F8, F9, F11, F25, F29
*Momento de la historia:* H11. A Dakota le hicieron una citología de la pata y no encontraron nada malo. Enseguida: ese resultado vale para ese bultito, y las que salieron después no tienen muestra.
- `### Mirar, tocar y tomar una muestra`: F11 y F9 (punción, biopsia si no aclara). Una sola vez: la citología no siempre lo aclara todo; si el bultito cambia, se vuelve a mirar (F9, F25). Varios papilomas en un mayor se consultan (F29). Enlace al chequeo.
- `### ¿Hay que quitarla?`: F2 y F8, según moleste, sangre, se infecte o haya dudas. Muchas sebáceas se quitan con anestesia local (F8). Los medicamentos los decide el veterinario. En un perro mayor se pregunta por la anestesia y las otras enfermedades: plantearlo como pregunta para la consulta, sin dato clínico.
- `### ¿Las verrugas de los perros se contagian a las personas?`: F3 y F9. A personas, no. Entre perros, solo la del virus.

### H2-5 — Si se la muerde o se la arranca — ~600 palabras
*Sustentado en:* F9, F14, F15, F16, F17, F18, F19, F20, F21, F22, F23, F24, F26, F27, F28
*Momento de la historia:* H3, H4, H6, H7, H10, H12, H13, H15 y cierre con H8. Es el corazón del artículo.
- `### Qué hacer en el momento`: F19. Presión con gasa, tiempo, urgencias. Enlace a la picadura para revisar entre los dedos.
- `### Si se lame mucho, puede ser dolor`: H13 contado como algo que él leyó. F22 y F15. Escribir «no siempre se queja: a veces lo que ves es que se lame», porque ninguna fuente dice que los perros se quejen menos. H12 con F23: el pelo que falta puede ser de tanto lamer.
- `### Que no se lama`: F15 y F14. H7: contar que la regañaban y que se volvía a abrir. Después, F17 y F15: funciona mejor impedir el lamido con el collar y ofrecer otra cosa que regañar. Sin reproche.
- `### El vendaje, solo como te lo indique el veterinario`: F16 y F26, en una frase: apretado, puede cortar el riego. H6 se cuenta como lo que indicaron para Dakota, sin recomendarlo.
- `### ¿Puede perder la pata?`: H10. **Puede pasar cuando una infección se complica; depende del estado del perro y de que se trate a tiempo.** No escribir «es raro» ni «es frecuente».
  - Con respaldo: hay amputaciones por infecciones que no respondieron (F27, con su límite); los perros con diabetes resisten peor las infecciones (F21, que sostiene la frase; F18 solo acompaña); una infección grave de tejidos puede costar la vida (F18); un vendaje que corta el riego también ha acabado en amputación (F26).
  - Sin fuente: con qué frecuencia empieza en una verruga arrancada, y la gangrena por diabetes con pérdida de la pata en perros. Lo segundo va como preocupación de Gonzalo, no como dato veterinario, y sin negarlo.
- `### Señales de que se está infectando` (lista corta): pus o mal olor; hinchazón que sube; calor; mucho dolor, más del que parece por la herida; cojera; fiebre o decaimiento; herida que no cierra. **Hinchazón que avanza, mucho dolor o decaimiento: urgencias el mismo día.** Con diabetes o defensas bajas, consulta antes. Respaldo: F16, F18, F28. El plazo «el mismo día» es criterio prudente: no atribuirlo a una fuente.
- `AlertBox warning`, «No la quites en casa» (en el artículo va al final de «¿Hay que quitarla?», en H2-4, por la auditoría del artículo): no atar, cortar, quemar ni reventar; nada de líquidos para verrugas de personas (F20); puede no ser una verruga y se pierde la muestra. Ni analgésicos de personas ni los de otro perro (F24).
- Cierre con H15 y H8: el puntito negro y el pedacito sin pelo.

### CONCLUSIÓN Y FAQ — ~340 palabras
- Conclusión de 60-80 palabras: anotar, enseñárselo al veterinario, vigilar, impedir que se la muerda y pedir muestra cuando toque. H9 para cerrar con lo que vigilan hoy.
- `FAQ` con 7 preguntas, respuestas de 25-45 palabras:
  1. ¿Es normal que a un perro viejo le salgan verrugas? (F2, F5)
  2. ¿Las verrugas de los perros se contagian a las personas? (F3)
  3. ¿Se contagian a mis otros perros? (F3, F9)
  4. ¿Puedo usar un producto para verrugas de personas? (F20)
  5. ¿Qué hago si a mi perro viejo le sangra una verruga? (F19)
  6. ¿Se caen solas? (F3, F8, F29): muchas veces en jóvenes; en un mayor, que las vean
  7. ¿Son peligrosas? ¿Cómo sé si es una verruga o cáncer? (F2, F11)

---

## 7. AFILIADOS

Ninguno. El collar isabelino se menciona sin marca ni enlace.

---

## 8. GUÍA VISUAL

*Los originales, las copias de prueba, el relato y las auditorías que se nombran aquí están en la carpeta de trabajo del proyecto, fuera del repositorio.*

### Fotos reales del propietario
Originales intactos en `fotos-originales/`. Copias de prueba en `fotos-publicables/`, recortadas, sin metadatos y sin placa a la vista. El redactor les da nombre SEO al integrarlas.

| Origen | Qué se ve, sin diagnosticar | Uso propuesto | Copia |
|---|---|---|---|
| Foto 01 | Beagle de cuerpo entero mirando a la cámara, sin herida a la vista. Por el pelaje parece la de la foto 03 (Dakota): confirmar antes de publicar | **Portada**, 1200 × 675 | `beagle-cuerpo-entero.webp` |
| Foto 03 | Dakota echada de perfil, zona oscura y rojiza sin pelo en la pata delantera | H2-5, antes del cierre. El pie dice que hoy ya le sanó | `dakota-echada-pata-delantera.webp` |
| Foto 02 | Pata delantera de Dakota, zona roja y húmeda sin pelo | H2-5, pequeña y no al principio | `dakota-pata-delantera-herida.webp` |
| Fotos 04 a 06 | Pata trasera de Dakota, bultito rosado, liso y ovalado en el dorso, encima de los dedos | H2-3: usar una | `dakota-pata-trasera-bultito-rosado-1`, `-2` y `-3.webp` |
| Fotos 07 y 08 | Crecimiento rojizo e irregular cerca del codo | H2-2. Pie: Dakota | `codo-crecimiento-por-confirmar.webp` |
| Foto 14 | Dakota echada, con la misma pata delantera ya cubierta de pelo y un puntito negro | H2-5, cierre, después de contar cómo quedó | `dakota-pata-delantera-sana.webp` (1200 × 1150) |
| Foto 11 | Bultito rosado entre pelo negro, dedos apartando el pelo | H2-1: así se esconden. Pie: «Fotografía real. Un bultito nuevo que apareció entre el pelo de Dakota; todavía sin diagnóstico» | `dakota-bultito-rosado-entre-pelo-negro.webp` |
| Video de 49 s | Luna mira a la cámara; se ve una marca rosada cerca del codo | Introducción o H2-1, retrato. El pie no explica la marca | `luna-mira-camara-cuadro-video.webp` (720 × 780) |
| Video de 6 s | Muslo y cadera de Luna con pequeñas marcas | H2-1. Pie: «puntitos que solo se ven de cerca». **No llamarlos verrugas**: él «cree» que salen algunas | `luna-muslo-cadera-cuadro-video.webp` |
| Fotos 09 y 10 | Marca difícil de distinguir; desenfocada | No usar | — |

- **Fotos que servirían** (Gonzalo vuelve a casa después del 2 de enero): la de la cola; el puntito negro de la pata hoy; una de Luna apartando el pelo; la misma lesión con una regla al lado.
- De los videos se revisaron cuadros, sin sonido. No se publica el video.
- Todo pie empieza por «Fotografía real» y dice qué se ve, no qué es. Ejemplo: «Fotografía real. El bultito rosado que le salió a Dakota en una pata trasera; no tiene muestra tomada». Los cuadros de video dicen «Imagen real de un video».

### Ilustraciones de reserva (no generar sin necesidad ni sin mostrar antes el costo)
**Razas recientes:** beagle en huevo, temblores y picadura; perro de aguas en procesionaria; mestizo canela en pólvora. **Elegida:** beagle senior. Se repite porque el caso real es de dos beagles.
**Sujeto fijo:** `beagle senior hembra, robusta, blanca con manto negro y cabeza canela, unos 12 años` (ilustrativa).
**Bloque de edad, íntegro en los tres:** canas en hocico, cejas y párpados; ojos algo hundidos con mirada serena; lomo algo hundido y menos músculo en cuartos traseros; postura tranquila con apoyos prudentes; sin enfermedad ni heridas inventadas.

| | 1. Revisión en casa | 2. Collar puesto | 3. En la consulta |
|---|---|---|---|
| Archivo | `beagle-senior-revision-piel-casa` | `beagle-senior-collar-isabelino-descanso` | `beagle-senior-consulta-revision-piel` |
| Función y sección | Portada de reserva: revisar apartando el pelo | H2-5: cómo queda un collar bien puesto | H2-4: explorar antes de tomar muestra |
| Entorno | Sala con piso de cerámica rojiza, cama baja gris, ventana con cortina clara | Rincón de sala, cama ortopédica, cuenco cerámico, alfombra antideslizante | Consulta sencilla, mesa con toalla antideslizante, lámpara de exploración |
| Acción | La perra echada de lado; una persona arrodillada junto al lomo aparta el pelo con dos dedos de cada mano | La perra echada, cabeza sobre la cama, collar cuyo borde pasa un poco la nariz | La perra de pie y tranquila; manos con guantes separan el pelo del costado |
| Cámara y luz | Altura del perro, plano medio, luz lateral de mañana, foco en manos y cara | Altura del perro, plano medio, luz suave de tarde | Altura de la mesa, plano medio, luz difusa neutra |
| Excluir | Lesiones, sangre, manos deformes | Collar que apriete, expresión de sufrimiento | Agujas, jeringas, lesiones, sujeción forzada |
| Pie | Aparta el pelo con los dedos: muchas no se ven a simple vista. | El borde pasa un poco la nariz, así no llega a la pata. | La muestra empieza por mirar y tocar. |

**Prompts completos**
1. «Imagen editorial para verrugas en perros mayores: debe entenderse cómo se revisa la piel apartando el pelo. Beagle senior hembra, robusta, blanca con manto negro y cabeza canela, unos 12 años, con canas en hocico, cejas y párpados, ojos algo hundidos de mirada serena, lomo algo hundido, menos músculo en los cuartos traseros y postura tranquila, sin enfermedad ni heridas. Está echada de lado en una sala con piso de cerámica rojiza, cama baja gris y ventana con cortina clara. Una persona arrodillada junto al lomo aparta el pelo del costado con dos dedos de cada mano. Cámara a la altura del perro, plano medio, luz lateral de mañana, foco en manos y cara, textura del pelo corto. Acabado documental natural. Evitar lesiones, sangre, manos deformes y estética de catálogo. Rechazar si a tamaño móvil parece un adulto joven.»
2. «Imagen editorial para la sección de no lamerse: debe verse un collar isabelino bien puesto. Beagle senior hembra, robusta, blanca con manto negro y cabeza canela, unos 12 años, con canas en hocico, cejas y párpados, ojos algo hundidos de mirada serena, lomo algo hundido, menos músculo en los cuartos traseros y postura de descanso, sin enfermedad ni heridas. Está echada sobre una cama ortopédica en un rincón de sala, con cuenco cerámico y alfombra antideslizante. El borde del collar transparente pasa un poco la nariz y no aprieta el cuello. Cámara a la altura del perro, plano medio, luz suave de tarde, foco en la cara. Acabado documental natural. Evitar collar apretado o corto, expresión de sufrimiento y vendajes. Rechazar si a tamaño móvil parece un adulto joven.»
3. «Imagen editorial para la visita al veterinario: debe entenderse que primero se explora. Beagle senior hembra, robusta, blanca con manto negro y cabeza canela, unos 12 años, con canas en hocico, cejas y párpados, ojos algo hundidos de mirada serena, lomo algo hundido, menos músculo en los cuartos traseros y apoyos prudentes, sin enfermedad ni heridas. Está de pie y tranquila sobre una toalla antideslizante en la mesa de una consulta sencilla con lámpara de exploración. Unas manos con guantes separan el pelo del costado, sin sujetarla a la fuerza. Cámara a la altura de la mesa, plano medio, luz difusa neutra, foco en manos y cara. Acabado documental natural. Evitar agujas, jeringas, lesiones y logotipos. Rechazar si a tamaño móvil parece un adulto joven.»

Recortes y animaciones: no aplica.

---

## 9. CONTRATO DE ENTREGA

**1. Volumen:** entre 2.355 y 3.185 palabras contadas en el `.mdx`.

**2. Fuentes citadas por su nombre** (en la frase o en el texto del enlace). **Excepción H2-5:** basta el enlace en la frase que cada una sostiene, con nombre solo en dos o tres:

| Fuentes | H2 | ☐ |
|---|---|---|
| F1 Merck profesional · F3 Munday y Knight · F4 Bianchi · F5 Pakhrin (Corea) · F6 Martins (Portugal) · F7 Gustafsson · F8 Mar Vista | H2-1 | ☐ |
| F2 Merck para dueños · F10 VCA mastocitoma · F29 revisión de 2025 · F30 Merck melanocitos · F31 Elanco | H2-2 | ☐ |
| F12 Ettinger · F13 Grassinger | H2-3 | ☐ |
| F9 VCA papiloma · F11 AAHA · F25 dvm360 | H2-4 | ☐ |
| F14 Minnesota · F15 Blue Cross · F16 VCA vendajes · F17 AVSAB · F18 Buriko · F19 VCA sangrado · F20 Merck tópicos · F21 Merck diabetes · F22 Cornell · F23 Merck pérdida de pelo · F24 FDA · F26 Anderson y White · F27 Pryjmak · F28 Fraser y Schaer | H2-5 | ☐ |

**3. Componentes**
- [ ] 3 `AlertBox`: `info` (introducción), `danger` (H2-3), `warning` (H2-4, F20 y F24).
- [ ] 1 `TablaApilable` de 4 filas con `data-label`.
- [ ] 1 `FAQ` de 7 preguntas, plegada.
- [ ] Enlaces de la sección 5.

**4. Historia**
- [ ] Repartida por los H2 según la tabla de la sección 2. Ningún H2 dedicado a ella.
- [ ] Solo H1 a H18.
- [ ] El desenlace (H8) cierra H2-5.

**5. No negociables**
- [ ] El matiz virus/edad aparece en la respuesta corta y en H2-1.
- [ ] La citología se atribuye solo a la pata delantera de Dakota. La del codo y la de la pata trasera no se presentan como diagnosticadas.
- [ ] El buen resultado de Dakota no se convierte en «las verrugas son inofensivas».
- [ ] La foto del codo va a nombre de Dakota, sin diagnóstico.
- [ ] Ningún medicamento, dosis ni producto recomendado; el tratamiento es el caso de Dakota.
- [ ] «Puede perder la pata» lleva la condición del perro, sin «es raro» ni «es frecuente», y la siguen las señales de infección.
- [ ] Los tres pasos del bultito nuevo están en H2-3, y la historia del codo no los contradice.
- [ ] La cifra de F27 no aparece sin su aclaración.

---

## 10. VALIDACIÓN DEL BRIEF

- [x] Sin artículo publicado que compita; límite con «bultos» definido.
- [x] `pilar` es un valor válido de `src/content.config.ts`.
- [x] seoTitle 45 caracteres, meta 159: contados.
- [x] Suma de targets: 2.770.
- [x] Todas las fuentes tienen H2.
- [x] Tres prompts con el mismo sujeto y los cinco rasgos.
- [x] Codo: resuelto, es de Dakota.
- [x] Correcciones de la ronda 1 aplicadas.
- [x] Ronda 2 de 3: PASA. R1 y R2 aplicados aquí.
- [x] Copiar a `briefings/briefing-verrugas-perros-viejos.md` y actualizar `INVENTARIO_CONTENIDO.md` (la línea 305 junta verrugas y bultos: separarlas) en la rama del artículo, cuando la auditoría lo apruebe.

## 11. RECURSOS PROMETIDOS

| Recurso | Dónde | Estado | Prueba |
|---|---|---|---|
| Ficha para vigilar cada bultito (lista en la página, sin descarga) | H2-3 | Planificado | Legible a 390 px |
| Fotos reales | Varias | Copias de prueba y dos cuadros de video hechos | Abrir en móvil; comprobar placa y metadatos |

---

## 12. QUÉ CAMBIÓ

**De la v2 a la v3 (ronda 2):** F18 corregida a 9 de 47 (R1). H17, H18 y la foto del codo sin nombre de perra (R2). Opcionales: menos nombres en H2-5, plazo en el paso 1, «enséñaselo al veterinario» en la conclusión, frase del párpado, y F28 sin «poco común».

**Tras la auditoría del artículo (ronda 1):** F3 corregida (la edad es de todos los papilomas por virus), aviso de no quitarla en H2-4, celda del colgajo y lugar de la foto 03.

**Pedido de Gonzalo del 2026-12-25 (23:38 UTC):** «el nombre lo pone la muestra» no se entendió. Pasa a «solo con un examen se sabe qué es», y las demás menciones a la muestra dicen que es para analizar. Se suma un video animado de 16 segundos en H2-3, antes de los tres pasos, con transcripción; el pie dice que es una ilustración hecha con IA y que no es Luna ni Dakota. H2-3 queda por encima de su objetivo por esa transcripción y el pie. El pie de la foto 03 dice «Hoy ya le sanó»: lo confirmó Gonzalo el mismo día.

**Foto de la pata sana (2026-12-25, 23:48 UTC):** Gonzalo mandó tres y se eligió la horizontal. Cierra el antes y después, y confirma que la del codo es de Dakota.

**De la v1 a la v2:**


| Punto de la auditoría | Cambio | Dónde |
|---|---|---|
| O1. «Es raro» | Quitado de los dos lugares. Responde con la condición del perro. Fuentes nuevas F21, F26 y F27, con sus límites | H2-5, sección 9 |
| O2. Señales de infección | Lista propia y cuándo ir a urgencias. F28 | H2-5 |
| O3. Bultito nuevo | Tres pasos. Fuera «no corre prisa» | Introducción, H2-3 |
| O4. ¿Se va solo? | Papiloma y colgajo reescritos. F29, leída solo en resumen | Secciones 3 y 4, H2-2, FAQ |
| O5. Historia | H9 a H15 con lo que contestó Gonzalo. Solo la pata delantera tiene citología. Vendaje sin contradecirlo. Pelo caído con F23 | Secciones 0, 2, 6 y 8 |
| O6. F13 | «Signos parecidos sea cual sea la causa», solo en H2-3 | Sección 3 |
| O7. Búsquedas | Títulos con tipos y tratamiento, contagio con su H3, una búsqueda por sitio | Secciones 1 y 6 |

**Opcionales aplicadas:** portada sin herida (foto 01, 1200 × 675); foto 08 recortada; lesión de las 04 a 06 en el dorso; dos cifras en H2-1; búsqueda principal en el primer párrafo; cirugía y anestesia local; condición del perro en H10; número de enlaces; línea 305 del inventario.
**Añadido por esta sesión:** F22, F24, F25 y F26; dos cuadros de Luna; la duda sobre la foto del codo.
**Búsquedas (pedido de Gonzalo):** Ubersuggest, autocompletado y Search Console. Suman garrapata, color negro, sangrado y vejez, y los enlaces de úlceras y callos. Fotos 10 y 11 a nombre de Dakota.
**Fuentes nuevas abiertas aquí el 2026-12-25:** F21 a F31. F26 y F29, solo el resumen. F27, sin su tramo final.
**Palabras:** de 2.500 a 2.770, por las señales de infección, los tres pasos y las dudas de garrapata y color.
