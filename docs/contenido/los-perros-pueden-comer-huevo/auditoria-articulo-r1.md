# Auditoría del artículo «¿Los perros pueden comer huevo?»: ronda 1 de 3

- **Fecha:** 2026-12-10.
- **Documento:** `src/content/blog/los-perros-pueden-comer-huevo.mdx` (sin commit), SHA-256 `7e01a08a4e94eac0db0d7eb0a9c00a2ef114285e46e2b595f1b86bc11c70cce5`.
- **Contrato:** `briefings/briefing-los-perros-pueden-comer-huevo.md`, SHA-256 `fe7ab2172a8d78f8a18320ee3b4651b03ea74b7f2cdeaae2af3441a2a04ab1d1`.
- **Alcance:** artículo completo, brief, los dos expedientes, entrega de redacción, R2 del brief, fuentes abiertas, guía de comida casera y artículos enlazados donde el texto les atribuye algo. No edité nada salvo este informe.

## Veredicto

**No publicable todavía, tampoco con las imágenes puestas:** el texto atribuye a la guía de deposiciones algo que esa guía no dice, y quedan cinco correcciones cortas más (una de seguridad alimentaria).

Ninguna exige reescribir ni cambia la estructura. Las fuentes externas aguantan.

## Hallazgos

### P0

**P0-1. «Como contamos» atribuye a un artículo propio algo que no dice** (línea 174).

| Artículo auditado | `mi-perro-viejo-defeca-mucho-poliquezia.mdx` |
|---|---|
| «Cuando uno come de más, se nota, como contamos en la guía sobre el perro viejo que defeca mucho.» | Línea 27: no señalan como causa «el cartílago, el peso ni la comida robada». Línea 51: apuntar la comida compartida «es un dato de aporte; no señala un mecanismo digestivo». |

La guía enlazada pide **anotar** lo que come cada uno, y evita afirmar que comer de más explique las heces. El lector que haga clic encontrará lo contrario.

Instrucción: sustituir la frase por «Ese registro también sirve si cambian las deposiciones: en la guía sobre el perro viejo que defeca mucho explicamos qué anotar», con el mismo enlace.

### P1

**P1-1. La regla del plato mezclado puede leerse como «3 a 4 días»** (líneas 96–98). El párrafo anterior termina con «tres a cuatro días» y el siguiente dice «vale la misma regla» y «si tu perro no lo tocó y pasó ese tiempo, tíralo». El antecedente más cercano es el plazo largo. Un plato servido podría quedarse días en el suelo.

Instrucción: «Con el plato ya mezclado manda la regla de las dos horas: si pasó más de ese tiempo fuera (una hora con más de 32 °C), tíralo y no se lo vuelvas a ofrecer.»

**P1-2. Se atribuye al dueño el motivo del cambio** (líneas 23, 31 y 35). «¿Lo estaba haciendo bien? A medias… Por eso decidimos pasar al huevo cocido» y el H2 «Por qué decidimos cambiar». El expediente recoge la decisión y no el motivo. El brief (Sección 2, punto 2) pide explicar las razones de las fuentes **sin atribuírselas**, y la R2 del brief ya lo había señalado.

Instrucción: confirmar el motivo con el dueño y anotarlo con fecha. Si no, quitar «Por eso» («El huevo era buena idea; las fuentes aconsejan darlo cocido. Y decidimos pasar al cocido…») y titular el H2 «¿Crudo o cocido?».

**P1-3. Lo hecho dos veces y lo solo decidido suenan a costumbre** (no negociable de la Sección 9).
- Línea 33: «Lo hice dos veces. **Ponía**… **repartía** a partes iguales.» El imperfecto cuenta un hábito. Cambiar a «Puse… lo revolví… y lo repartí».
- Línea 160: «**Ahora decidimos** otra cosa… **Las dos reciben** algo rico, cada una según lo que necesita.» El reparto no se ha hecho todavía, que conste. Cambiar a «Ahora hemos decidido otra cosa: dar un poco a Dakota y el resto a Luna. Así las dos reciben algo rico».

**P1-4. Faltan dos límites que el brief exige** (H2 2, línea 69, y en todo el texto).
- «No encontramos ensayos que midan el efecto de añadir huevo a las croquetas en perros mayores» (Sección 3: decirlo una vez). No aparece. La línea 124 habla solo de la frecuencia.
- Tras Houpt y Smith, «es una explicación posible para Luna, no una prueba» (Sección 6, H2 2). El estudio no probó huevo ni croquetas bañadas, y el texto lo presenta bajo «¿Por qué puede gustarles?».

Instrucción: añadir al final de la línea 69: «No probaron croquetas con huevo ni encontramos estudios que lo hayan probado en perros mayores, así que es una explicación posible, no una prueba».

**P1-5. «Era una de mis dudas» (colesterol) no consta en ningún expediente** (línea 139). Busqué «colesterol» en `docs/experiencias/`, `docs/contenido/los-perros-pueden-comer-huevo/`, `TODO.md` e `INVENTARIO_CONTENIDO.md` y no hay relato del dueño que lo diga. El brief lo llama «la pregunta del dueño»: **el fallo nace ahí**.

Instrucción: confirmarlo con el dueño y anotarlo en el expediente. Si no lo preguntó, abrir con «Es una duda habitual».

### P2

1. **Línea 190, WSAVA.** «La WSAVA añade…» continúa una frase sobre signos de enfermedad crónica. La WSAVA lista el cambio de peso y la pérdida de músculo como factores para **evaluar la nutrición**. Escribir «La WSAVA pide además revisar la dieta si hay…».
2. **Línea 45, Leonard.** «Aumentaban el riesgo» es causal y el estudio es transversal. Escribir «se asociaron con más riesgo».
3. **Línea 55, Evenepoel.** El brief pide la población: eran cinco personas **con ileostomía**.
4. **Línea 120, pie de la tabla.** Faltan «es un máximo, no una ración» y «huevos de 50 g», que pide la Sección 6. Quien llegue por la tabla no lee la línea 110.
5. **Líneas 152 y 186, «pierde peso».** El 2026-11-18 el dueño contó que la bajada se frenó y Luna ronda 15 o 16 kg; el 2026-12-10 habla de por qué pierde peso y de que adelgaza si pasa dos días sin comer bien. Junto a «bajó a 13 y rondaba 15 o 16», «una pierde peso» confunde. Preguntar al dueño y, si está estable con altibajos, decirlo así. Nace en el brief.
6. **Huevo por primera vez.** No se dice «poco al principio y observa», y la guía de comida casera pide introducir los alimentos nuevos de uno en uno. Además, la receta (H2 2) va antes del aviso de pancreatitis, riñón e hígado (H2 3): una línea en la introducción que remita a ese aviso lo resuelve.
7. **Línea 206.** «Libertad para que coma lo que quiera» se publica sin límite. Añadir que es una indicación para Luna y que lo tóxico sigue fuera.
8. **Redacción visible.** Línea 213: «las tres ideas **con las** que me quedo». Línea 92: «Resérvala para cuando tengas una solo para la comida del perro» no se entiende; usar «Úsala solo si tienes una aparte para la comida del perro». Línea 59: «se lo di… Se la comieron».
9. **Línea 67.** «Lo hago en agua» presenta como única una de las dos formas que contó (sartén seca y agua). «Suelo hacerlo» necesita confirmación; «prefiero el huevo al agua» también.
10. **Brief, Sección 4.** «Pienso» no aparece ni una vez como sinónimo. «Nevera» (línea 96) debería ser «refrigerador» en español neutro.
11. **Portada.** Sin `heroImageCaption`, la plantilla muestra el `alt` como pie visible (comprobado a 390 px). Añadir el pie del brief: «El huevo va cocido y muy desmenuzado, para que el olor llegue a todas las croquetas.»
12. **Marcadores.** El de la foto real (línea 37) no tiene archivo ni `alt`. El `alt` de la imagen 2 (línea 82) no menciona a la beagle del fondo que pide el prompt; revisarlo contra la imagen final. La entrega dice que cada hueco lleva archivo, `alt` y pie: no es así en la foto real, el video ni el PDF (los dos últimos no lo necesitan todavía).
13. **Línea 238.** «(solo las contraindicaciones de grasa y proteína)» repite una instrucción del brief. Si se mantiene como aviso al lector, escribir «(usado solo para las contraindicaciones…)».

## Mediciones repetidas

`metricas.mjs` devuelve **NO APTO con 6 bloqueantes**. Cinco no son fallos del texto y uno está pendiente a propósito:

- Volumen (2.745) y tres secciones fuera: el script cuenta los comentarios (217 palabras), las URL y la bibliografía.
- «Tabla de fuentes ausente»: no interpreta el formato de la Sección 9 del brief. Comprobé las 13 fuentes a mano.
- Portada inexistente: pendiente conocido.

Conteo del texto visible, sin comentarios, URL ni bibliografía:

| Sección | Palabras | Objetivo | Desviación |
|---|---|---|---|
| Introducción | 193 | 200 | −4 % |
| ¿Crudo o cocido? | 369 | 420 | −12 % |
| Huevo al agua | 417 | 400 | +4 % |
| Cuánto huevo | 422 | 400 | +6 % |
| Un huevo para dos perras | 263 | 280 | −6 % |
| ¿No le gustan o algo le pasa? | 354 | 350 | +1 % |
| Cierre y FAQ | 224 | 250 | −10 % |
| **Total** | **2.242** | 1.955–2.645 | dentro |

| Comprobación | Resultado |
|---|---|
| Párrafos | 55; media 30, mediana 30, máximo 45, ninguno de más de 50 |
| Muletillas | 0 (apliqué en Node la expresión de `tono.py`; no hay Python) |
| Usted, voseo, relleno SEO | 0 |
| `seoTitle` / `metaDescription` | 54 / 135 caracteres |
| Componentes | 3 `AlertBox` + fuentes, `FAQ` con 6, cerradas |
| Enlaces internos | Los 5, con su archivo existente |
| Tabla, diez celdas | Recalculadas; coinciden y redondean hacia abajo |
| 390 px | Sin scroll horizontal; tabla de 447 px de alto; ningún marcador visible |
| 1366 px | Tabla de 288 × 686 px |

La prueba visual la hice sirviendo `dist/`, compilado a las 11:56, antes de la última edición (12:05); solo difiere una línea («Me parecía injusto…»). **No repetí `npx astro build`** (falla aquí por CRLF y habría tenido que cambiar archivos).

## Fuentes

Todas abiertas el 2026-12-10 en el navegador integrado (Chrome no estaba conectado).

| Fuente | Afirmación del artículo | Dónde está | Resultado |
|---|---|---|---|
| Merck, nutrientes | Avidina, biotina en yema, déficit muy raro | Apartado *Biotin* | Coincide; autor, revisión 2023 y 2024 correctos |
| Lenz 2009 | 6/42 frente a 0/49; también carne cruda | Resultados y tabla 2 | Coincide. Los grupos son «carne cruda sí/no» |
| Leonard 2011 | 23 % de 138; carne, huevo crudo y casera cocida | Resumen | Coincide; ver P2-2. Solo resumen |
| FDA, huevo | Firme; 2 h o 1 h; sobras 3–4 días | *Preparing*, *Serving*, *Storing* | Coincide |
| Evenepoel 1998 | 91 % y 51 % en cinco personas | Resumen | Coincide; ver P2-3 |
| Houpt y Smith 1981 | Húmedo sobre seco; cocida sobre cruda; en casa varía | Resumen | Coincide; ver P1-4 |
| ASPCA | Cebolla, ajo y sal | Apartados *Onion* y *Salt* | Coincide |
| Hill's | Cáscara innecesaria y filosa | *Can Dogs Eat Eggshells?* | Coincide |
| USDA 171287 | Huevo entero crudo, 143 kcal y 9,5 g | Ficha | **Abre** y coincide |
| USDA 173424 | Duro, 155 kcal (78 por 50 g) | Ficha | **Abre** y coincide |
| USDA 172184 | Yema, 322 kcal y 26,5 g (55 y 4,5 por 17 g) | Ficha | **Abre** y coincide |
| USDA 172183 | Clara, 52 kcal y 0,17 g (17 por 33 g) | Ficha | **Abre** y coincide |
| WSAVA 2011 | Extras > 10 % piden evaluar | Tabla 1 | Coincide; ver P2-1 |
| AAHA 2021 | Fórmulas; 1,0–1,2 y 1,4–1,6 | Box 1 | **Abre** y coincide |
| AAHA 2023 | Comer menos y perder peso, signos crónicos | *Evaluating the Unhealthy Senior Pet* | **Abre** y coincide |
| Merck, pancreatitis | Dieta baja en grasa clave en perros | Tratamiento | Coincide |
| Raditic y Gaylord | Contraindicaciones de grasa y proteína | Box 2 | Coincide; autoría correcta |

Los cuatro enlaces de USDA responden con estado HTTP 404 pero muestran la ficha correcta a los pocos segundos. A un verificador automático de enlaces le parecerán rotos.

## Hechos frente a los expedientes

Coinciden: edades, pesos con «en noviembre», displasia de Dakota, el sobrepeso (anotado en `TODO.md`), que Luna huele y cuida las croquetas, las dos veces con huevo crudo, los dos días de rechazo, la cáscara una vez, que no usa aceite, la licuadora, el reparto decidido, no esperar tanto para reforzar, la libertad de comida y que el cocido está sin probar. No hay diagnóstico ni ganancia de peso atribuida al huevo.

No coinciden o no constan: P1-2, P1-3, P1-5, P2-5 y P2-9.

**Comida casera:** no hay contradicción en los criterios de consulta, urgencias ni plazos. Solo falta la introducción gradual (P2-6).

**Voz:** cercana, de tú, español neutro con las salvedades de P2-10, y la historia va entretejida en los cinco H2.

## Recursos prometidos

| Recurso | Ruta | Prueba | Estado |
|---|---|---|---|
| Portada | `/images/blog/los-perros-pueden-comer-huevo/croquetas-con-huevo-cocido-perro-mayor.webp` | La carpeta no existe | Pendiente, **bloquea**; hoy sale rota |
| Imagen 2 | `…/huevo-cocido-al-agua-sarten-perro.webp` | Marcador | Pendiente, **bloquea** |
| Imagen 3 | `…/dos-perras-mayores-comen-separadas.webp` | Marcador | Pendiente, **bloquea** |
| Yema y clara | `yema-y-clara-huevo-cocido.webp` | Marcador; el texto HTML ya está | No bloquea |
| Foto del huevo crudo | Sin nombre de archivo | Marcador | No bloquea |
| Video 1 | Sección 8 del brief | Marcador; el texto no lo menciona | No bloquea |
| Hoja PDF | `/descargas/hoja-registro-comida-perro-mayor.pdf` | No existe; el texto no la menciona | No bloquea |
| «Lo contaré aquí» | Línea 209 | Promesa de actualización | El dueño decide si la mantiene |

## Lo que sí funciona (no tocar al corregir)

- La respuesta directa en la primera línea y la historia desde la segunda.
- El cierre (líneas 204–209): sin diagnóstico, sin resultado inventado, «salga como salga».
- Lenz con sus dos límites y la comida casera cocida de Leonard: no vende el cocido como garantía.
- «La causa se busca en la consulta» (línea 180) y el aviso de que el gusto, la náusea leve y el dolor de boca se parecen (línea 184).
- La tabla con su columna prudente, «mira la primera columna» y «la cantidad la decide la consulta».
- Los dos `AlertBox` de aviso y urgencia, sin plazos fijos.

## Qué corregir, en orden

1. P0-1 (una frase).
2. P1-1 (seguridad).
3. Preguntar al dueño en una sola tanda: por qué pasó al cocido (P1-2), si el colesterol era duda suya (P1-5), si Luna sigue adelgazando o está estable (P2-5) y si se comió el huevo cocido.
4. P1-2 a P1-5.
5. P2, en la misma pasada.
6. Después: imágenes, `heroImageCaption`, fecha real en `datePublished` y párrafo «Cómo sigue Luna». `status: "Publicado"` no frena nada: el archivo sale en el siguiente despliegue si llega a `main`.

## Patrón

Dos fallos vienen del brief (colesterol y «pierde peso») y `metricas.mjs` no puede leer su tabla de fuentes ni descontar comentarios. En los próximos briefs: que cada «pregunta del dueño» cite el expediente, y que la tabla de trazabilidad siga el formato que el script interpreta.

## Pendientes manuales

Fuentes: levantado. Fuga del contrato: levantado (P2-13). Imágenes: **no hay ninguna que inspeccionar**; antes de publicar falta comprobar edad visible, sujeto, restricciones y `alt`.
