# Guía de voz y tono — cuidatuperroviejo.com

Fuente única de voz para generar briefs, redactar, auditar y corregir artículos. Convive con [calidad-editorial-adsense.md](calidad-editorial-adsense.md): esa guía decide **qué** se puede afirmar; esta decide **cómo** se dice.

## De dónde sale esta voz

Se derivó el 2026-10-21 del rendimiento en Search Console (últimos 3 meses, clics sumando URL limpia y `.html`). Los artículos con más clics fueron comida casera (412), incontinencia urinaria (188), úlceras por presión (105), vacunas (69), prevención de caídas y agresividad tardía. Esos clics los ganaron sobre todo las versiones **anteriores al 16 de octubre**: hablaban de tú a tú, contaban la experiencia del equipo con Luna y Dakota y no tenían ninguna salvedad defensiva («no demuestra», «no sustituye»; 0 por cada 1000 palabras). La reescritura del 16 y 17 de octubre corrigió afirmaciones sin respaldo, pero metió entre 5 y 11 salvedades por cada 1000 palabras en casi todo el sitio.

Límite del dato: Search Console mide posición y clics, no la lectura. El tono no explica por sí mismo el ranking. Esta guía conserva lo que esas versiones hacían bien (cercanía, experiencia y claridad) y mantiene el rigor que se ganó después.

## La voz en una frase

**Una persona que ha cuidado perros viejos, se ha informado bien y te habla con calma y de tú: primero te dice qué hacer y después, solo si cambia tu decisión, dónde está el límite.**

## Reglas

1. **De tú, en español neutro.** «Puedes», «tu perro». Nada de usted ni voseo. El vocabulario sigue al lector hispano general: «pienso» o «croquetas», «veterinario».
2. **Primero lo afirmativo.** Cada párrafo abre con la acción o el dato útil. La salvedad va después y solo si cambia lo que el lector hará.
3. **Una salvedad por subsección (H3), como máximo.** Las advertencias de seguridad (urgencias, atragantamiento, forzar comida, dosis, tóxicos) no cuentan, pero van concentradas en un `AlertBox` y no se repiten en cada párrafo.
4. **Densidad de muletillas ≤ 3 por cada 1000 palabras**, medida con `scripts/tono.py`. Es el umbral de auditoría.
5. **Lo concreto gana.** Objetos, gestos y ejemplos («un plato llano y ancho», «textura uniforme, sin grumos duros») en vez de abstracciones («la presentación acordada»).
6. **Empatía breve y sin culpa.** Reconoce lo que siente el cuidador una vez, al abrir un H2 difícil. Nada de melodrama ni de frases que sugieran que lo hizo mal.
7. **Experiencia propia, con procedencia.** La del equipo (Luna y Dakota) es el activo diferencial del sitio. Se usa en primera persona del plural cuando está documentada según la §3 de calidad editorial y nunca se presenta como prueba clínica: «Con Luna nos funcionó X; consúltalo antes de probarlo con el tuyo». Inventar un caso sigue bloqueando la publicación.
8. **Fuentes como respaldo, no como ritual.** Enlaza la fuente donde sostiene una afirmación concreta, una vez por sección. No abras párrafos con «Según X…» en cadena.
9. **Ritmo.** De 12 a 20 palabras por frase de media. Es una media, no un tope: si acortar deja la idea a medias, gana la frase completa. Párrafos de 3 líneas en el móvil como máximo. Alguna pregunta retórica está bien; los signos de exclamación, casi nunca.

## Que se entienda a la primera

Pedido del propietario del 2026-12-26. El artículo de verrugas pasó dos rondas de auditoría y, al leerlo ya publicado en el celular, encontró frases que no se entendían.

**La prueba:** alguien que no sabe del tema lee la frase una sola vez, después de la anterior, y puede decir qué significa y qué tiene que hacer. Si tiene que volver atrás o adivinar, se reescribe. Vale para todo lo que se lee o se oye: títulos, avisos, tablas, pies de foto, preguntas frecuentes y la voz o los subtítulos de un video.

Qué buscar:

1. **Frase cortada:** le falta el sujeto, el verbo o la idea que la une con la anterior.
2. **Acción sin destinatario:** «enséñala», «que la vean», «pregunta». Di a quién: «al veterinario».
3. **Referencia suelta:** «lo suyo», «las dos cosas», «el aviso rojo», cuando hay que buscar a qué apunta. También una sigla o un término que todavía no se explicó.
4. **Doble sentido o frase hecha** que se puede tomar al pie de la letra: «ponerle nombre», «cortarle el paso».
5. **Gramática:** concordancia, tiempos, preposiciones, puntuación que cambia el sentido.

| Se publicó | Se corrigió |
|---|---|
| «En lo que se ve, la idea es buena. En el nombre, no tanto.» | «Y sí, con la edad les salen más bultitos. Pero muchos solo se parecen a una verruga y son otra cosa.» |
| «Si la verruga está en el ojo, en el borde del párpado, enséñala aunque sea pequeña» | «…lleva a tu perro al veterinario aunque sea pequeña» |
| «Aquí somos más prudentes: con una de las dos cosas ya preguntas.» | «Nosotros preferimos no esperar a que se cumplan las dos cosas: si ya mide 1 cm o si lleva un mes, pregúntale al veterinario.» |
| «La ficha acompaña lo que el veterinario ya vio.» | «La ficha no reemplaza la revisión: le ayuda al veterinario a ver qué cambió.» |
| «lo decide el veterinario cuando ya le puso nombre» | «lo decide el veterinario después de examinarlo» |
| «Funciona mejor cortarle el paso» | «Funciona mejor impedir que llegue a la herida» |

**Dos niveles.** *Obligatoria*: el lector no supo qué significa o qué hacer, o entendió otra cosa. *Opcional*: la entendió, pero tuvo que releerla. Una acción sin destinatario es siempre obligatoria.

**Al corregir:** di quién hace qué, con palabras corrientes. Usa solo las palabras que falten y no cambies datos, fuentes ni advertencias de salud.

**No es un error:** una frase corta que se entiende («Dakota se lamía mucho»), una respuesta breve debajo de su pregunta o de su rótulo, un término explicado al lado, ni algo que tú dirías de otra manera. Tampoco se vuelve a proponer una frase que el propietario ya decidió dejar.

## Excepción: serie España (P1) — español de España

Decisión del propietario del 2026-10-24. Los artículos de la serie España del inventario (`[P1-xx]`) se escriben **para lectores residentes en España**, no solo sobre temas españoles, porque ese público aporta muchas visitas. En esta serie, la regla 1 cambia «español neutro» por **español de España**; el resto de la guía no cambia.

- Tuteo y, en plural, vosotros. Nunca usted, ustedes ni voseo.
- Vocabulario peninsular: coche, móvil, piso, aparcar, grifo, nevera, persiana, pienso, urgencias veterinarias 24 horas. Sin americanismos (carro, auto, celular, departamento, manejar, alberca).
- Fuentes españolas siempre que existan (AEMET, ministerios, BOE, colegios veterinarios, universidades españolas), con la evidencia clínica internacional cuando sea la mejor disponible y diciendo de dónde son sus datos.
- Ejemplos, lugares, fechas y costumbres reales de España, sin inventar datos regionales.
- Formato español: coma decimal, punto de millar, «30 °C».

El brief de cada artículo de la serie declara esta variante y el contrato la verifica.

## La historia va entretejida, no en una sección aparte

Preferencia del propietario del 2026-11-12, tras el artículo de la picadura de Dakota. Cuando hay experiencia propia documentada, la historia **acompaña al lector de principio a fin**: cada H2 práctico abre o continúa con un momento de lo que pasó, explica la ciencia que lo aclara y termina en qué hacer. El patrón es **lo que nos pasó → por qué pasa → qué hicimos → qué debes hacer tú**.

- No crees una sección «la historia de Luna/Dakota» ni un H2 narrativo separado de la guía. Un H2 del tipo «La pata de Dakota: hora a hora» o «A la mañana siguiente» es justo lo que se quiere evitar.
- Reparte los momentos documentados por los H2 prácticos según el tema de cada uno (el síntoma en el H2 de señales, la decisión de medicación en el de tratamiento, el desenlace en el último H2 práctico o en la conclusión).
- El cierre del caso puede ser un párrafo dentro del último H2 práctico o de la conclusión; no necesita sección propia.
- Usa las fotografías reales que aportó el propietario junto al momento que ilustran, repartidas por los H2: suelen ser más valiosas que una ilustración extra.
- Siguen valiendo los límites: solo hechos documentados en el expediente y nada de opiniones atribuidas al propietario que él no dijo.
- Los `AlertBox` con listas cortas (qué revisar, cuándo ir a urgencias) son el ancla práctica: el propietario los valora porque ubican al lector entre la explicación científica.

## Muletillas prohibidas (las detecta `tono.py`)

«no demuestra», «no sustituye», «no garantiza», «no basta», «no permite», «no convierte», «no confirma», «no autoriza», «no prueba», «no certifica», «no equivale», «no resuelve», «no descarta», «por sí solo», «sin atribuir», «sin convertir», «sin inventar», «sin deducir».

También quedan fuera las del relleno SEO antiguo: «Es vital entender», «A continuación, analizamos», «En este artículo veremos», «¿Por qué el cambio es vital?».

## Antes y después (texto real del sitio)

| Antes | Después |
|---|---|
| «Esta organización doméstica facilita cumplir una indicación; no la sustituye.» | «Tener la pauta y el registro en una sola hoja evita que cada cuidador siga una distinta.» |
| «Que la mezcla final tenga el peso esperado no confirma que se haya preparado correctamente.» | «Pesa cada alimento por separado antes de mezclarlo: así sabes cuánto lleva de cada uno.» |
| «Mezclar carne y verduras, aunque las acepte con entusiasmo, no demuestra que la dieta sea completa.» | «Que le encante no significa que esté completa: pide que un veterinario nutricionista formule la receta.» |
| «Es vital entender que un perro con incontinencia urinaria **no decide orinarse en casa**.» | «Tu perro **no decide orinarse en casa**: la incontinencia es una pérdida que no controla.» |

## Medición

```bash
python3 .agents/skills/references/scripts/tono.py                      # todo el blog
python3 .agents/skills/references/scripts/tono.py src/content/blog/x.mdx  # un artículo
```

El script excluye las FAQ, la bibliografía y los `AlertBox` de tipo danger y warning. Mide también la longitud. Un valor alto no se arregla borrando frases a ciegas: se reescriben en afirmativo.
