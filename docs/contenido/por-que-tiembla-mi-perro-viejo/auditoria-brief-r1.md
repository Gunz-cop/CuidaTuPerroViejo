# Auditoría del brief «¿Por qué mi perro tiembla?» — Ronda R1 (de 3)

- **Documento auditado:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md`, v1 del 2026-11-30 (commit `7372572`, blob `260046e07ed9f7f5497af0548f47f9444f5af263`).
- **Fecha de la auditoría:** 2026-11-30.
- **Skill aplicada:** `auditar-briefing-contenido`, con `calidad-editorial-adsense.md`, `guia-voz-tono.md`, `direccion-visual-editorial.md`, `apoyos-visuales-responsive.md`, `generar-briefing-contenido` (SKILL y Validación Final), `INVENTARIO_CONTENIDO.md` y `src/content.config.ts`.
- **Entradas contrastadas:** `docs/experiencias/luna-temblor-patas-2026-11-21/README.md` y sus dos videos; `docs/experiencias/luna-mente-joven-cuerpo-viejo-2026-11-18/README.md` (peso de Luna); `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`; `docs/seo/metodo-palabras-clave-brief.md`.
- **Rol:** auditor independiente. No generé el brief y no lo corrijo. Las correcciones van en otra sesión, con las instrucciones del final.

## Veredicto

**NO APTO (no válido para redacción).** Las Secciones 6 y 8 ordenan escribir sobre Luna cinco hechos que el expediente no contiene. Es un fallo P0 de procedencia, aunque la Sección 2 esté bien depurada.

Lo demás está en buen estado. Las diez fuentes existen y sus identificadores son correctos, y cada «Dato clave» está en la fuente. Los metadatos cumplen los límites y los ocho enlaces internos responden. La corrección es corta: quitar o reformular los hechos añadidos, deshacer el diagnóstico implícito y completar tres matices de fuente. Después basta una R2.

Plano mecánico (cerrado con comandos): `seoTitle` 51 caracteres, `metaDescription` 156 y `title` 88. El `pilar` `salud-perros-mayores` existe en el enum y `perros: ["luna","dakota"]` es válido. Los targets suman 4.800 y el rango de 4.100 a 5.500 es coherente con ±15 %. Las cifras de la tabla de palabras clave cuadran con el archivo de datos. Los ocho enlaces internos devuelven 200 con el `<title>` correcto. La línea del inventario está en `[~] (En Briefing)`.

Plano verificado a mano: abrí las diez fuentes. Siete con el texto completo, F9 solo con el resumen (igual que el brief lo declara) y F7 en el PDF oficial.

---

## Hallazgos

### P0 — bloquean

**P0-1. Hechos de Luna añadidos en las Secciones 6 y 8 que el expediente no contiene.**
La Sección 2 dice «Hechos documentados que la redacción puede usar (no hay más)» y es fiel al README. Pero las instrucciones de desarrollo piden escribir esto:

| # | Ubicación | Lo que pide el brief | Lo que dice el expediente |
|---|---|---|---|
| a | Sección 6, H2 2, momento (a) | La «conga» «se le pasa cuando no hay comida delante». | No consta. El README lo deja como pregunta abierta: entre las señales que harían pensar en otra cosa está un «temblor que no cesa al acabar la comida, que aparece sin comida delante». El brief responde algo que el dueño nunca dijo. |
| b | Sección 6, H2 2, H3 «Frío» | «Comprobar si el temblor sigue cuando ya está caliente: si sigue, no era frío (como le pasó al dueño con las caricias)». | El README solo dice: «Al principio pensó que tenía frío, pero se volvió más constante». No hubo ninguna comprobación de abrigo. |
| c | Sección 6, H2 2, H3 «Miedo», y Sección 8, pie de la Imagen 2 | «Qué hacemos con Luna: hablarle antes de acercarnos» y el pie «Con Luna, hablarle antes de acercarnos hace que el temblor por nervios se calme antes». | El README dice que, **cuando ya tiembla** porque él se acercó sin hablarle, «cuando él le habla, se va calmando poco a poco». Hablarle antes es una recomendación que el README propone para el artículo, no una práctica ni un resultado observado. |
| d | Sección 6, H2 4, H3 «Señales que no son sueño normal», y FAQ 6 | «Llamarlo por su nombre antes de tocarlo (experiencia de casa, no fuente)». En la FAQ 6 se atribuye a F5. | El expediente no dice que despierten a Luna llamándola. F5 tampoco lo dice (ver la tabla de fuentes). La etiqueta «experiencia de casa» le da una procedencia falsa. |
| e | Sección 6, H2 6, momento, y Conclusión | «Lo que ha anotado: cinco situaciones…» y «Tienen los videos y el registro y la van a llevar». | No consta ningún registro escrito. Las cinco situaciones salen del relato oral del 2026-11-30. Lo que sí consta: los graba («videillos») para llevarlos a una futura consulta. |

Por qué bloquea: la Taxonomía (P0, «hecho alterado de la historia real») y la §3 de calidad editorial prohíben añadir al caso real datos que no están en la fuente. El redactor obedecerá la Sección 6, porque es donde están las instrucciones de cada H2.

### P1 — degradan el contrato y se propagarán

**P1-1. El brief deja diagnosticada a Luna sin decirlo (Sección 6, H2 3, H2 4 y H2 5).**
Cada frase prohíbe el diagnóstico («sin decir que Luna lo tenga», «no concluir qué es lo de Luna»). El problema está en el orden. El patrón «lo que nos pasó → por qué pasa» pone una sola explicación de fuente justo detrás de cada momento de Luna, y en tres sitios encaja como un diagnóstico:
- **H2 3:** el momento (a) es Luna de pie comiendo, con las patas traseras tensas, y se le pasa al caminar. Justo después van F3, «Old Dog Hind Limb Tremors» («más evidente de pie… puede desaparecer con el movimiento»), y el temblor ortostático de F1 («ocurre al estar de pie y se disipa con la actividad»). Las dos descripciones encajan punto por punto con la situación 2. El H3 «Músculo y peso» pone además la caquexia de F9 («acompaña a enfermedades crónicas») al lado de «Luna llegó a 13 kg».
- **H2 4:** después del temblor de Luna dormida, el brief pide escribir «por eso un movimiento dormido suele ser otra cosa (a menudo sueño normal)». El lector entiende que lo de Luna es sueño normal.
- **H2 5:** el momento es «lo que el dueño ha visto en Luna y que no es urgente». Es un triaje clínico que el expediente no hace, y además está pendiente la decisión D1 (decaimiento, apetito, quejidos).

Corrección: en H2 3, H2 4 y H2 5, el paso «por qué pasa» aplicado a Luna debe decir «estas son las posibilidades que el veterinario tendrá que separar». Hay que dar al menos dos explicaciones de fuente juntas: las teorías de F3 (neuropatía, dolor, artrosis, enfermedad medular), el dolor de F8, el temblor postural de F1, el sueño REM de F5 y los 4 de 17 de F2. Hay que cerrar con «no sabemos cuál es el caso de Luna». En el H2 5, sustituir «no es urgente» por los hechos («aparece en situaciones concretas y se va; por eso no fuimos de urgencia») y no afirmar nada sobre decaimiento mientras D1 siga abierta.

**P1-2. H2 4 afirma más de lo que dicen las fuentes sobre el temblor durante el sueño.**
El brief solo usa «en 13 de 17 perros evaluados dormidos el temblor desaparecía» (F2) y «los temblores verdaderos cesan durante el sueño» (F1 y F3). Pero F2, en el mismo pasaje del apartado «Tremor Phenotype», dice que «in 4/17, tremors were present during sleep». F1, en el apartado de mioclonía de la Tabla 1, dice que la mioclonía «may occur during sleep». En el apartado 4.2.1 dice que la actividad neuromiotónica y miocímica «persists during sleep». F3 dice que la mioclonía por moquillo «persists during sleep». Los dos pasajes de F1 están dentro de lo que el brief dice haber leído (hasta el 4.2.1): no es un límite de lectura, es una omisión. Con esos datos, «un movimiento dormido suele ser otra cosa (a menudo sueño normal)» no se sostiene como regla.
Corrección: en la Sección 3, F2, añadir «en 4 de 17 el temblor persistía dormido». En F1, añadir que la mioclonía puede darse dormido y que la neuromiotonía o miocimia persiste dormida. Reescribir la instrucción del H3 «Por qué este detalle importa» así: «la mayoría de los temblores verdaderos ceden dormido y muchas sacudidas del sueño son normales (F5), pero hay movimientos anormales que siguen dormido; por eso se graba y se consulta, no se descarta».

**P1-3. F3 está mal resumida en «Límites» y en «Lagunas documentadas».**
El brief dice que F3 «no da frecuencia ni pronóstico». F3 sí da pronóstico: «Prognosis: Signs may be slowly progressive, but do not appear to negatively affect the dog. Treatment: None known», además de «Diagnosis: Clinical signs». Las Lagunas dicen también «No hay fuente que relacione temblor con displasia, artrosis o pérdida muscular». F3 recoge como teorías posibles de su etiología, desconocida, «neuropathy, pain, DJD, neoplasia, and spinal cord diseases like lumbosacral instability».
Por qué importa: se pierde el único dato que equilibra el tono, el pronóstico benigno del cuadro que describe F3. Y la laguna parece más absoluta de lo que es, lo que impide tratar con honestidad las hipótesis del dueño.
Corrección: en F3, quitar «ni pronóstico» y añadir el pronóstico, el tratamiento y el diagnóstico tal como están en la fuente. Añadir también las teorías etiológicas con la etiqueta «teorías sin estudios publicados, según la propia autora». En Lagunas, escribir: «Ninguna fuente estudia la relación; F3 menciona dolor, artrosis y neuropatía solo como teorías posibles». Prohibir que el texto aplique ese pronóstico a Luna.

**P1-4. La tabla de registro pide una «fila con un episodio real de Luna (comiendo de pie)» que no se puede llenar sin inventar (Sección 6, H2 6).**
Las columnas son Fecha y hora, Qué hacía antes, Qué parte tiembla, Cómo es, Qué lo detiene, Cuánto dura y Otros signos. Para los episodios comiendo no constan la fecha, la hora, la duración total ni otros signos (D1). El único episodio con fecha y hora es el grabado: 2026-11-21, 9:03 p. m., echada después de pedir caricias.
Corrección: usar el episodio del 2026-11-21 para la fila de ejemplo, o escribir «no consta» en las celdas sin dato. Prohibir que se rellenen la duración y los otros signos.

**P1-5. Los videos, que son la aportación principal, no tienen un gate que compruebe lo que prometen (Secciones 4, 8 y 11).**
- El gate solo pide reproducirlos y comprobar que no se ve el pie. No pide confirmar que **el temblor se percibe** a tamaño móvil. El README avisa de que «en imágenes fijas no se aprecia la amplitud del temblor». Hice una medición rudimentaria: diferencia media de luminancia entre fotogramas consecutivos, a 102 × 180 px en gris. En `video-01` los primeros 2,6 s, el primer plano de los cuartos traseros, dan valores de 0,1 a 0,6 sobre 255, una imagen casi quieta. Después domina el movimiento de cámara, hasta 11. En `video-02` los valores son de 1 a 3, sin patrón claro. La medición no distingue temblor de pulso de cámara y **no es concluyente**: hay que verlo con los ojos.
- Los clips son **verticales, de 406 × 720**. El patrón citado de `perro-viejo-se-cree-cachorro` usa 1280 × 720 en horizontal. En móvil, cada clip mide unos 690 px de alto. El brief no fija las dimensiones.
- El pie y el pantalón: en `video-01` el pantalón vaquero ocupa el tercio superior de casi todos los fotogramas. En `video-02` las patas delanteras de Luna se apoyan en el pie del dueño, así que quitar el pie corta las patas.
- Ubicación: los clips son del episodio de las caricias, con temblor de todo el cuerpo, echada. `video-02` muestra la cabeza y las patas delanteras. El brief los pone en el H2 3, sobre patas traseras y keyword «en reposo», junto a la descripción de F3, lo que refuerza el P1-1.
Corrección: añadir al gate de la Sección 11 «el temblor se ve a 390 px en el clip recortado; si no se ve, el pie dice lo que muestra (contexto y postura) y no promete ver el temblor, o se pide al propietario otro clip». Fijar `width="406" height="720"` o las dimensiones del recorte. Definir qué hacer si el pie no se puede quitar sin cortar las patas: difuminado o encuadre parcial aceptado por el propietario. Indicar que el pie del video diga «durante una sesión de caricias, temblor de todo el cuerpo» y no lo presente como ejemplo del temblor de patas traseras de F3.

### P2 — calidad, se corrigen al tocar el archivo

**P2-1. F8 generalizada (Sección 6, H2 2, H3 «Cuando el miedo es nuevo»).** «Los mayores pueden disimularlo» extiende a todo el dolor una frase que en la fuente es una especulación sobre señales **defensivas o agresivas**. Texto original, apartado 2.1: «we speculate… Older dogs might learn to suppress these signs (but may still be in pain)». Corrección: «los autores plantean que algunos perros mayores dejan de mostrar ciertas señales defensivas aunque sigan con dolor».

**P2-2. Localizaciones y matices de F7 y F2.**
- F7: la Tabla 1 y «Clients easily recognize trembling…» están en la **p. 207**, no en la 206. El paso 5 del abordaje, en la p. 214, es correcto.
- F2: «bajadas de azúcar y alteraciones del calcio, estas dos con edad mediana de 8,85 y 9,2 años» mezcla los grupos. La alteración del calcio más frecuente es la hipocalcemia (13 de 198), con una mediana de **4 años**. Los 9,2 años son de la hipercalcemia (5 de 198). Hay que decir «hipercalcemia». Conviene añadir en los Límites que la mediana de edad de la cohorte es de 3,2 años y que solo el 16,7 % de los perros eran viejos.

**P2-3. Puntos del `AlertBox danger` sin fuente (Sección 6, H2 5).** «Babea mucho» y «diarrea» no salen de ninguna fuente listada. «Vomita» sí tiene apoyo en F2, Tabla 2: vómitos en el 37,4 % de las intoxicaciones. Corrección: citar F2 para el vómito y justificar o quitar los otros dos. Es una advertencia de seguridad, pero el registro fuente → afirmación debe cubrirla.

**P2-4. Solo un spoke del mismo pilar (Sección 5).** La Fase 3.2 pide al menos dos. La contingencia de la Fase 3.3 no aplica, porque el pilar 2 tiene 11 artículos publicados. La justificación está escrita, pero no es una excepción prevista. Corrección: añadir un segundo spoke publicado del pilar 2 con encaje real, por ejemplo `procesionaria-pino-perros` para el punto «pudo comer algo tóxico» si su contenido lo sostiene, o registrar que el propietario aprueba la excepción. Aparte: `INVENTARIO_CONTENIDO.md` marca `miedo-polvora-perros-mayores` como `[~]`, pero la URL pública responde 200 con su título. Es un pendiente del inventario, no del brief.

**P2-5. Vecinos no declarados en el chequeo de canibalización (Sección 2).** Faltan `briefings/briefing-trastornos-sueno-perros-ancianos-llora-noche.md`, en briefing y del pilar 5, que trata fases REM y NREM y se solapa con el H2 4, y el P1-14 del inventario, «Tormentas y DANA: qué hacer cuando un perro senior tiembla…», que usa «tiembla» en el título. Corrección: listarlos como vecinos que no se absorben.

**P2-6. Componentes y redundancias (Secciones 4 y 6).**
- `TablaApilable` exige `label` (obligatorio) y admite `compacta`. El brief solo dice «comprobar las props». Hay que fijar `label="Registro de episodios de temblor"` y `compacta`, que conviene con 7 columnas, más `data-label` en cada `<td>`.
- Los H3 «En reposo, de pie o al moverse» (H2 1) y «En reposo o de pie: qué mirar» (H2 3) explican los dos el temblor postural de F1. Hay que dejar la definición en el H2 1 y la observación práctica en el H2 3, con títulos que no se repitan en el índice.
- La FAQ 7 repite el `AlertBox danger`. Hay que cambiarla por una pregunta nueva o reducirla a un enlace de ancla.

**P2-7. Prompts de las Imágenes 2 y 3 sin escribir (Sección 8).** Solo el prompt del hero está completo, y cumple los cinco rasgos senior y la línea de rechazo a tamaño móvil. Los otros dos dicen «mismo esqueleto con la ficha fija… escena de la tabla». No se puede auditar el texto prompt por prompt, y el propietario, que los genera en ChatGPT o Higgsfield, tendría que montarlos él. Falta también la «primera imagen de referencia que se inspecciona antes de derivar el resto». Detalle de coherencia: el hero graba en horizontal y los videos reales son verticales. Hay que decidir y, si se recomienda grabar en horizontal, decirlo en «Graba bien».

**P2-8. Tabla de palabras clave (Sección 1).** Las cifras son correctas (ver las observaciones del método). Los defectos son de forma:
- «mi perro tiembla» (940, la tercera búsqueda por volumen) no está en la tabla ni tiene una decisión anotada.
- «temblor perro mayor» (90, ES) aparece en el H2 3 de la Sección 6 pero no en la tabla.
- La fila «Con cuidado» dice «no usar la expresión como gancho», pero la FAQ 2 copia casi literal la búsqueda «remedios caseros… tiembla y está decaído».
- El sitio de la principal en la introducción cambia entre secciones: «primera frase» en la Sección 1, «primera o segunda» en las Secciones 6 y 9. Choca con abrir la introducción con la «conga».
- El método pide la principal en el slug. El slug `por-que-tiembla-mi-perro-viejo` la contiene con otro orden, y el contrato (Sección 9.5) no menciona el slug.
Corrección: decidir y anotar estas cinco cosas.

**P2-9. Generalización menor en la Sección 2.** «Cuando el viento movía la puerta del baño» convierte en costumbre lo que el README cuenta como «una vez». Hay que escribir «una vez».

---

## Comprobación de la Sección 2 contra el expediente

| Dato del brief | Expediente | Resultado |
|---|---|---|
| Luna, beagle, nacida en 2015, 11 años, siempre nerviosa | README, Contexto y Temperamento | Correcto |
| Bajó a 13 kg y ronda 15; el veterinario permite comida de la familia si come y no adelgaza | README («carta blanca») y `luna-mente-joven…/README.md` | Correcto. El README del temblor cita como fuente `perro-viejo-se-cree-cachorro.mdx`, pero ese artículo no da los kilos: están en el expediente del 2026-11-18 |
| Patrón intermitente 1 s / 2 s, «muscular, no de hueso» | README | Correcto |
| Situación 1, una de cada cinco, unos dos meses, pensó que era frío | README | Correcto |
| Situación 2, desde inicios de 2026, «como tensa», caballos, se pasa al caminar | README | Correcto |
| Situación 3, «vea ese perro, qué frío que tiene», empapado, a veces le dan | README | Correcto |
| Situación 4, «como si se estuviera desarmando», se calma al hablarle | README | Correcto; la puerta del baño, ver P2-9 |
| Situación 5, dormida, 3 a 4 meses | README | Correcto |
| Cambio de lectura, la graba, todavía no la han llevado | README | Correcto |
| Hipótesis del dueño, marcadas como no diagnósticos | README | Correcto |
| Dakota, 2014, sobrepeso, displasia diagnosticada, plato subido, comedero junto a la cama | README | Correcto |
| Antecedentes publicados, solo como contexto | `perro-viejo-se-cree-cachorro.mdx`, líneas 107, 123, 167 y 171 | Correcto |

Las desviaciones están en las Secciones 6 y 8 (P0-1 y P1-1), no en la 2.

---

## Verificación de fuentes

Identidad: autores, año, revista e identificadores resueltos en Europe PMC (REST) y, en las fuentes web, en la página original. Dato clave: buscado en el texto descargado.

| Fuente | Identificador | Identidad | Dato clave en la fuente | Resultado |
|---|---|---|---|---|
| F1 Cerda-Gonzalez et al. 2021, *JVIM* 35(3):1218-1230 | PMID 33769611 · DOI 10.1111/jvim.16108 · PMC8162615 | Coincide | Sí: definición en la Tabla 1; «should only be observed when awake and cease during sleep» (4.1); ritmicidad (4.1.1); postural u ortostático (4.1.2); frecuencia variable en la hiperexcitabilidad nerviosa periférica (4.2.1); «without changes in consciousness» (Introducción); «careful observation of the patient or videos» (apartado 3) | **Verificada.** Omite que la mioclonía (Tabla 1) y la neuromiotonía (4.2.1) pueden seguir durante el sueño (P1-2) |
| F2 Liatis, Bhatti, De Decker 2025, *JVIM* 39(3):e70062 | PMID 40152656 · DOI 10.1111/jvim.70062 · PMC11951301 | Coincide | Sí: 46 %, 24,7 %, 6,6 %, 4,5 %, 3 % y 2,5 %; medianas de 8,85 y 9,2 (Tabla 2); 13 de 17 sin temblor dormidos; pruebas recomendadas en la Discusión; la falta de video como limitación | **Verificada.** Omite los 4 de 17 que seguían temblando (P1-2) y el matiz del calcio (P2-2) |
| F3 Shell, dvm360, 1 oct 2008 | URL profunda | Coincide: Linda Shell, DVM, DACVIM, «Proceedings» | Sí: «Old Dog Hind Limb Tremors»; «true tremors abate during sleep»; los pasos del abordaje (tóxicos, duración, bioquímica) | **Verificada.** «Límites» y «Lagunas» la describen mal (P1-3) |
| F4 Hoskins, dvm360, 1 jun 2003 | URL profunda | Coincide: Johnny D. Hoskins, DVM, PhD, DACVIM | Sí: «presence or absence during sleep», «situations that alleviate or exacerbate», «owners should be encouraged to videotape», temblor de acción de patas traseras en perros mayores | **Verificada** |
| F5 Plessas, *Vet Times*, 17 ago 2015 | URL profunda | Coincide | Sí: movimientos normales del REM, breves; trastorno de conducta del sueño REM con despertar fácil; crisis con dificultad para despertar, signos posteriores y orina o heces; videos útiles | **Verificada.** No contiene «llamarlo por su nombre sin tocarlo», que la FAQ 6 le atribuye (P0-1 d) |
| F6 Packer et al. 2015, *BMC Vet Res* 11:39 | PMID 25881213 · DOI 10.1186/s12917-015-0356-2 · PMC4337258 | Coincide | Sí: 14 observadores, 83 videos, κ = 0,40; «should not be solely relied upon»; «Video limitations», perder el inicio | **Verificada.** Matiz: el 85 % de los videos venía de YouTube, no de consultas |
| F7 Hammerle et al. 2015, *JAAHA* 51:205-221 | DOI 10.5326/JAAHA-MS-6527 · PDF oficial de AAHA | Coincide | Sí: la Tabla 1, «Trembling, shaking», «Muscle rigidity (usually with tremors)»; «Clients easily recognize trembling»; paso 5, «comprehensive physical exam, including diagnostic testing» | **Verificada.** La página es la 207, no la 206 (P2-2) |
| F8 Mills et al. 2020, *Animals* 10(2):318 | PMID 32085528 · DOI 10.3390/ani10020318 · PMC7071134 | Coincide | Sí: «An animal in pain will naturally be more cautious and potentially anxious» (2); caso del teckel, «intermittent trembling on the left rear limb» con descarga de peso (2.1); 28-82 % (Tabla 1); «Older dogs might learn to suppress these signs» (2.1) | **Verificada.** El uso en el H2 2 la generaliza (P2-1) |
| F9 Freeman 2012, *JVIM* 26(1):3-17 | PMID 22111652 · DOI 10.1111/j.1939-1676.2011.00838.x | Coincide | Sí, en el resumen: sarcopenia sin enfermedad, caquexia con enfermedades crónicas, a menudo juntas, asociadas a más enfermedad y mortalidad | **Verificada, solo resumen** (el brief lo declara) |
| F10 PDSA, «Hypothermia in pets», dic 2021 | URL profunda | Coincide: «Written by vets and vet nurses», «Published: Dec 2021» | Sí: tiritar calienta; «might stop shivering completely»; mayores, pequeños y delgados con más riesgo; secar, mantas, calentar despacio, sin bolsa de agua caliente; ir al veterinario | **Verificada** |
| Revisión de 2021 sobre trastornos del sueño (no citada) | PMID 33556640 | Mondino et al., *Top Companion Anim Med* 2021;43:100516 | — | El brief la descarta honestamente porque no pudo leerla. Correcto |

**Trazabilidad fuente → H2.** Las diez fuentes tienen H2 asignado en la Sección 6 y en el contrato, y no hay fuentes decorativas. Cobertura inversa: todos los H2 llevan `*Sustentado en:*`. Los únicos puntos sin respaldo son los del P2-3 y las afirmaciones de casa del P0-1.

**Afirmaciones de las Secciones 6 a 9 que van más allá de las fuentes:** «un movimiento dormido suele ser otra cosa» (P1-2); «los mayores pueden disimularlo» (P2-1); «el temblor que acompaña a la expectativa se apaga cuando cambia la situación» (H2 2, «Emoción y ganas»). Esta última no tiene fuente: hay que presentarla como observación a comprobar («anota si se apaga»), no como regla.

---

## Recursos prometidos

| Recurso | Ruta | Estado en el brief | Prueba exigida | Observación |
|---|---|---|---|---|
| 2 videos reales de Luna, recortados | `/videos/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; los originales están en `docs/experiencias/…` (6,3 s y 10,5 s, 406 × 720, sin audio; comprobado con `ffprobe`) | Reproducción y que no se vea el pie | Gate incompleto (P1-5) |
| Tabla de registro | En el cuerpo, con `TablaApilable` | Planificado | 390 y 1366 px, modo claro y oscuro | Faltan las props (P2-6) y la fila de ejemplo tiene riesgo (P1-4) |
| 3 ilustraciones | `/images/blog/por-que-tiembla-mi-perro-viejo/` | Planificado; las genera el propietario | Comprobación senior a 390 px | Prompts 2 y 3 sin escribir (P2-7) |
| Video narrado | — | Declarado como no prometido | — | Correcto |
| 8 enlaces internos | Sección 5 | — | — | Los 8 devuelven 200 en producción el 2026-11-30, con el `<title>` correcto |

---

## Lo que no pude verificar y por qué

- **F9, texto completo:** no tiene versión en PMC. Solo leí el resumen en Europe PMC, igual que el generador. Lo que el brief le atribuye está en el resumen.
- **Visibilidad del temblor en los videos:** no puedo verlos en movimiento. La medición por diferencia entre fotogramas no es concluyente (P1-5).
- **Datos de Ubersuggest:** comprobé la tabla contra el archivo guardado, no contra Ubersuggest. No repetí la consulta para no gastar cuota del propietario.
- **Decisión del 2026-11-12** de que se puede decir Costa Rica: no la busqué en su origen. El artículo publicado `perro-viejo-se-cree-cachorro.mdx` ya lo menciona, así que es coherente.

---

## Observaciones sobre la prueba del método de palabras clave

1. **La auditoría pudo comprobar la tabla sin volver a consultar Ubersuggest**, porque los datos están guardados en la carpeta del artículo. Las sumas por país y totales cuadran: principal 2.210 + 810 + 760 + 70 = 3.850; secundarias 1.350, 1.200, 770, 710, 520 y 310; «remedios» 370. Los rangos de SD también. Es la mejor señal de la prueba: guardar la consulta hace auditable la decisión.
2. **El archivo de datos no guarda las semillas ni la salida bruta**, solo las tablas ya agregadas. No se puede saber qué variantes devolvió cada país antes de agruparlas. Propuesta: guardar también la lista sin agregar, o al menos las semillas usadas por país.
3. **Las cifras del repositorio no coinciden entre sí.** El README de la experiencia dice «~4.900 búsquedas/mes en México y ~2.500 en España para el grupo "mi perro tiembla"». El archivo de datos da 2.210 y 810 para la principal. Seguramente son agrupaciones distintas, la del tema frente a la de la principal, pero no está escrito. Propuesta: que el método exija una sola cifra de referencia por grupo y la definición del grupo.
4. **Las colocaciones son naturales en su mayoría.** Quedan bien en el título del H2 «Mi perro tiembla cuando duerme…», en «Qué hacer si mi perro tiembla…», en el H3 «Frío» y en el H3 «Miedo». La de «mi perro tiembla en reposo» (140, solo ES) en el H2 3 empuja hacia el diagnóstico implícito del P1-1. Conviene vigilar si una palabra clave arrastra el contenido hacia un encuadre clínico.
5. **El método no dice qué hacer con una búsqueda de volumen alto que coincide con la principal** («mi perro tiembla», 940). Hay que decidir si se fusiona con la principal o se descarta, y anotarlo. Tampoco fija dónde va la principal cuando la introducción abre con la historia: «primera frase» choca con la regla de abrir con el momento de la historia (P2-8).
6. **«Con cuidado» necesita una regla de forma**: si la FAQ copia la búsqueda, se está apuntando a ella. Hay que decidir si eso se permite cuando la respuesta va contra el «remedio».
7. Siete secundarias y tres preguntas o términos con cuidado, dentro del rango de 5 a 8 que propone el método.

Propuesta de registro en `docs/seo/metodo-palabras-clave-brief.md` (no lo edito; lo decide otra sesión o el propietario): «2026-11-30, auditoría R1: tabla verificable sin volver a consultar; faltan las semillas y la salida bruta; cifra de referencia por grupo sin definir; dos casos sin regla (búsqueda genérica igual a la principal, FAQ que copia un término "con cuidado")».

---

## Efecto cascada

- **Artículo:** todavía no existe ningún `.mdx`, así que nada ha heredado los fallos.
- **Otros briefs:** ninguna de las diez fuentes tiene identificador erróneo, así que no hay error de fuente que propagar. Con el patrón de los identificadores, F9 (Freeman 2012) y Mills 2020 también aparecen en otros briefs (`verrugas`, `perro-viejo-se-cree-cachorro`, `cuidado-piel-pelo`, `banar-perro-viejo`, `corte-unas`). No hace falta revisarlos por esta auditoría.
- **Inventario:** está correcto (`[~]`). El desfase de `miedo-polvora` (P2-4) es aparte.
- **Registro de razas:** la fila de temblores ya está en `direccion-visual-editorial.md`. Es correcta.

---

## Lo que sí funciona (no romperlo al corregir)

- **La Sección 2 es fiel al expediente**: separa hechos, hipótesis del dueño y antecedentes, y declara «no hay más». Los «Límites» y la frase «esto es lo que el veterinario querrá saber, no esto es lo que tiene Luna» son el criterio correcto. El P1-1 es un problema de orden, no de intención.
- **Diez fuentes verificadas de verdad**, con su localización por apartado. Las fuentes secundarias van marcadas como tales y los límites de lectura están declarados («solo hasta 4.2.1», «solo resumen»). Descartar la revisión de 2021 porque no se pudo leer y no citar las guías de dolor que dieron 403 es la conducta correcta.
- **F9 lleva el candado «no puede afirmar que la pérdida muscular cause temblor»** y el contrato lo repite (9.6). Hay que mantenerlo.
- **La discrepancia F3/F4 se usa como argumento para grabar**, no para elegir una de las dos.
- Dakota declarada como contraste sin cierre propio, Luna como hilo principal, sin un H2 dedicado a la historia y con el cierre en la conclusión sin inventar desenlace. La decisión D3 (actualizar si hay consulta) está bien planteada.
- Los tres tipos de `AlertBox` están en su sección. El presupuesto de 4.800 palabras se justifica H2 por H2, con seis decisiones distintas. Solo sobran las redundancias del P2-6. La decisión del propietario de no llegar a 6.000 se respeta y no es un hallazgo.
- El prompt del hero cumple los cinco rasgos senior, las exclusiones concretas y la línea de rechazo a tamaño móvil. La repetición de beagle está justificada por los videos reales.
- La tabla de palabras clave es exacta y cada término tiene un lugar.

---

## Qué corregir, en orden (para una sesión aparte)

1. **Fuentes (Sección 3).**
   - F2: añadir «4 de 17 seguían temblando dormidos», cambiar «alteraciones del calcio» por «hipercalcemia (mediana 9,2 años)» y añadir la mediana de la cohorte (3,2 años, 16,7 % viejos).
   - F1: añadir que la mioclonía puede darse dormido (Tabla 1) y que la neuromiotonía o miocimia persiste dormida (4.2.1).
   - F3: quitar «ni pronóstico» y añadir el pronóstico, el tratamiento y el diagnóstico literales. Añadir las teorías etiológicas como teorías sin estudios.
   - F7: cambiar la p. 206 por la p. 207.
   - F8: reformular el último dato clave como especulación sobre señales defensivas.
   - Lagunas: reescribir la primera viñeta según el P1-3.
2. **Hechos de Luna (P0-1).**
   - H2 2 (a): borrar «se le pasa cuando no hay comida delante» y convertirlo en lo que hay que anotar.
   - H3 «Frío»: borrar «(como le pasó al dueño con las caricias)» y decir solo que al principio pensó que era frío.
   - H3 «Miedo» y pie de la Imagen 2: «cuando le habla, se va calmando», y la recomendación de anunciarse antes como consejo, no como práctica de casa. Pie nuevo sin resultado inventado.
   - H2 4 y FAQ 6: quitar «experiencia de casa» y la atribución a F5. Si se mantiene «llámalo por su nombre», presentarlo como criterio del redactor sin procedencia de casa.
   - H2 6 y Conclusión: «lo que nos ha contado / lo que hemos visto» en vez de «lo que ha anotado», y «tienen los videos» sin «el registro».
3. **Diagnóstico implícito (P1-1):** reescribir el paso «por qué pasa» del H2 3, H2 4 y H2 5 como posibilidades que el veterinario separará, con al menos dos explicaciones de fuente y «no sabemos cuál es el caso de Luna». Quitar «y que no es urgente» del H2 5 y sustituirlo por hechos. Mover o reformular el «13 kg» del H3 «Músculo y peso» para que no quede al lado de la caquexia.
4. **H2 4 (P1-2):** reescribir el H3 «Por qué este detalle importa» según el P1-2.
5. **Tabla de registro (P1-4):** usar la fila del 2026-11-21, 9:03 p. m., con «no consta» donde falte el dato. Fijar `label` y `compacta` (P2-6).
6. **Videos (P1-5):** gate de visibilidad del temblor a 390 px, dimensiones verticales, plan para el pie que no se puede recortar y pie del video coherente con el episodio de las caricias.
7. **Resto de P2:** AlertBox danger (P2-3), segundo spoke o excepción aprobada (P2-4), vecinos (P2-5), H3 duplicados y FAQ 7 (P2-6), prompts 2 y 3 completos más la imagen de referencia (P2-7), decisiones de palabras clave (P2-8) y «una vez» en la Sección 2 (P2-9).
8. Subir la versión del brief (v2), anotar la ronda R1 en el historial y pedir la auditoría R2 a otra sesión. Quedan dos rondas.
