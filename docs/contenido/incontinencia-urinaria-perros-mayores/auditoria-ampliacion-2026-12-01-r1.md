# Auditoría de la ampliación SEO: incontinencia urinaria (ronda 1 de 3)

- **Documento:** `src/content/blog/incontinencia-urinaria-perros-mayores.mdx`, en el worktree `C:/Users/grcx1/ctpv-inc`, rama `seo/incontinencia-palabras-clave`, sin confirmar sobre `e6e058e`. Blob auditado: `512b213` (git hash-object).
- **Alcance:** solo el diff contra HEAD: seoTitle, metaDescription, siete bloques nuevos o renombrados, una pregunta nueva en la FAQ y dos fuentes. El resto del artículo se audita solo donde cambia la lectura de lo nuevo.
- **Fecha:** 2026-12-01. Auditoría independiente: esta sesión no redactó el texto y no lo ha corregido.
- **Evidencia previa:** `ampliacion-seo-2026-12-01.md`, escrito por el redactor. La usé como hipótesis. Todas las fuentes las abrí yo.

## Veredicto

**NO APTO (ronda 1). La corrección es pequeña.** El H3 nuevo «Si se orina dormido o al levantarse» aplica a cualquier perro un patrón que el consenso ACVIM describe solo en hembras. Además omite que la pérdida en reposo también puede deberse a rebosamiento por obstrucción, que en los machos es probablemente más frecuente que el esfínter débil. Ese H3 es justo el que busca la consulta «mi perro se orina dormido».

No hay datos inventados, autoría incorrecta ni dosis. Las demás afirmaciones nuevas coinciden con su fuente. Con el P1 corregido y los P2 atendidos o descartados con motivo, la ronda 2 debería ser corta.

Planos separados:
- **Mecánico:** el build pasa (`npx astro build`, exit 0, con el arreglo CRLF temporal ya revertido). El ancla existe en el HTML. `metricas.mjs` da NO APTO, pero sus cuatro bloqueos ya estaban en HEAD (ver «Fuera de alcance»).
- **Manual:** verifiqué todas las fuentes de lo nuevo. No hay imágenes nuevas, así que no revisé imágenes.

## Hallazgos

### P0

Ninguno.

### P1

**P1-1. El patrón «se orina dormido» se generaliza a cualquier perro y falta el diagnóstico diferencial del rebosamiento. Líneas 38-42; también la 55.**

| Artículo | Consenso ACVIM (PMC10937496) |
|---|---|
| L40: «Despertar en una mancha húmeda es el patrón más típico del esfínter débil.» (H3 sin sexo; la consulta objetivo usa «perro») | §4.1: *«Female dogs with USMI most commonly experience UI when lying down or at rest»*. Para machos: *«pattern recognition is less useful in establishing a presumptive diagnosis»*. |
| No se menciona | §3: el rebosamiento por obstrucción funcional o mecánica *«most often occurs when the dog is resting or after attempting to urinate»*. |
| L55: «Ahí el goteo puede venir **también** de que no consigue vaciar la vejiga» | §4.1: la obstrucción funcional *«is likely more prevalent than USMI in males and must be ruled out before a disorder of storage is diagnosed»*. |

Por qué importa: el dueño de un macho que lo encuentra mojado al despertar lee «esfínter débil» y entiende que es algo para pedir cita sin prisa. El consenso dice que, en un macho, primero hay que descartar que no esté vaciando la vejiga, y una obstrucción puede ser urgente. La señal de urgencia del artículo («esfuerzo sin conseguir orinar») aparece en la conclusión (L184), no en este H3. La segunda frase de L40 sí dice «las perras», pero la primera y el título hablan de cualquier perro. En L55, «también» rebaja lo que el consenso presenta como la causa probablemente más frecuente en machos.

### P2

| # | Línea | Hallazgo | Evidencia |
|---|---|---|---|
| P2-1 | 154 | «Guarda el jarabe fuera del alcance de los niños» está en el párrafo de los estrógenos. El jarabe es Propalin (PPA). El estriol que se vende en España se presenta en comprimidos | Ficha AEMPS §3.5: el aviso de sobredosis en niños es del hidrocloruro de fenilpropanolamina. Hay que llevar la frase al párrafo de la PPA (L152). |
| P2-2 | 147-149 | No dice que Propalin necesita receta. El registro del redactor afirma que la extracción no llegó a ese apartado, pero el PDF sí lo dice | Ficha AEMPS §10: «Medicamento sujeto a prescripción veterinaria». Ayuda a la coherencia con la política editorial («no prescribimos fármacos ni dosis») y responde a quien busca «propalin» para comprarlo. |
| P2-3 | 147 | «**Uno de los** medicamentos con fenilpropanolamina autorizados…» da a entender que hay otros. Nadie lo ha comprobado | Basta con «Propalin es un medicamento con fenilpropanolamina autorizado para perros en España». La ficha confirma el n.º 1507 ESP y la autorización de 2003. |
| P2-4 | 163 | «controlar la enfermedad **reduce** el exceso de orina y facilita controlar los escapes»: la fuente es menos rotunda y no nombra diabetes ni Cushing en ese pasaje | §4.1: *«Management of UI is likely to be more successful if the underlying cause of PU/PD is diagnosed and treated»*. Propuesta: «suele reducir». |
| P2-5 | 169 | «lo que **más** ayuda es sacarlo a orinar antes de dormir…» compara sin fuente. El H3 «Remedios caseros: qué ayuda de verdad» tampoco nombra ni descarta ningún remedio casero concreto, que es lo que busca esa consulta | El consejo es inofensivo. Sobra el superlativo, o se apoya en una fuente. Para dar utilidad real al H3, se puede decir que no hay evidencia para suplementos ni hierbas en el esfínter débil (en L140 ya se descartan vitaminas y acupuntura), sin inventar remedios para refutarlos. |
| P2-6 | 152 | «El consenso ACVIM **recomienda** medir la presión»: el texto dice *«Ideally … should be measured»*. Es aceptable. Opcional y útil en perros mayores: el consenso propone los estrógenos como primera opción en perros con hipertensión documentada (§5.1.1) | Matiz, no error. |
| P2-7 | 53, 147, 169 | Tres de los 15 párrafos nuevos pasan de 50 palabras (53, 51 y 55). La media de los párrafos nuevos es 41,6 | El artículo completo tiene media 42, mediana 43, un 14 % por encima de 50 y un máximo de 60 (`metricas.mjs`). La especificación es de 30 a 40. Partir esos tres párrafos. |
| P2-8 | 3 | El seoTitle tiene 62 caracteres. Puede cortarse en el SERP justo en «tratamiento» | El título anterior tenía 50. Propuesta: «Incontinencia en perros mayores: causas y tratamiento» (53), si se acepta perder «urinaria» en el title. Es decisión del dueño. |
| P2-9 | 42 | «grábalo con el **móvil**»: la guía de voz pide español neutro. Este artículo no es de la serie España | Ajuste mínimo: «con el teléfono». |
| P2-10 | 36, 51 / 145, 191 | El consenso enlaza a PubMed en dos sitios y a PMC en otros dos | Unificar en PMC, que se puede leer completo. |

## Los tres puntos abiertos del redactor

1. **Dos `AlertBox type="warning"` (L90 y L151).** Se aceptan. La regla «uno de cada tipo» viene del flujo con brief para artículos nuevos. Este artículo es heredado, no tiene brief y en HEAD ya le faltaba el `info`. El segundo aviso agrupa los avisos sobre fármacos y toxicidad, como pide la regla 3 de la guía de voz. No hay que fusionarlos.
2. **Ancla interna.** Verificado en `dist/client/higiene-hogar-perros-senior/incontinencia-urinaria-perros-mayores.html`: el atributo `id="rutina-de-higiene-diaria-para-evitar-infecciones-y-dermatitis"` existe y el `href` de L169 apunta a él. Es una comprobación local. No he comprobado la URL pública porque no hay despliegue.
3. **Criterios de pañales sin fuente (L117-119).** Se aceptan. Son orientación práctica, no clínica: medir la cintura, consultar la tabla del fabricante, banda para machos o pañal completo para hembras, comprobar marcas rojas. No prometen ningún resultado de salud, no llevan marcas ni enlaces comerciales y repiten los controles de la piel. Solo «los lavables salen más baratos» es una generalización económica. «Suelen salir» sería más prudente, pero no bloquea.

## Registro fuente → afirmación → localización (comprobado por el auditor el 2026-12-01)

**Kendall et al. (2024), ACVIM, *J Vet Intern Med* 38(2):878-903, PMC10937496.** Leí el texto completo en PMC (unas 18.000 palabras extraídas).

| Afirmación (línea) | Localización en la fuente | Resultado |
|---|---|---|
| Las perras con USMI pierden orina sobre todo tumbadas o en reposo (40, 176) | §4.1 | ✓ solo en hembras: ver P1-1 |
| Cámara con sensor de movimiento; «sugiere» (42) | §4.1, *«could be considered»* | ✓ verbo fiel |
| Del 3 % al 20 % en perras esterilizadas (53) | §1, *«studies have reported»* | ✓ |
| Relación con los cambios hormonales tras la esterilización (53) | §3, *«usually, but not always»* | ✓ |
| Razas: pastor alemán, rottweiler, dóberman, schnauzer gigante, bóxer, setter irlandés (53) | Box 1, columna USMI | ✓ las seis están en la columna USMI, no en la de EU |
| Mucho menos frecuente en machos (55) | §1, *«prevalence of acquired UI in male dogs is much lower»* | ✓ (la cifra es de incontinencia en general, no solo de USMI; aceptable) |
| Descartar el vaciado incompleto en machos (55) | §4.1 | ⚠ rebajado: ver P1-1 |
| PPA o estrógenos (estriol) como inicio en hembras; PPA en machos (145, 159) | §5.1.1, enunciado 10/10 | ✓ |
| 8 de 8 internistas eligen PPA; «la mayoría» pasa a estriol (145) | §5.1.1: 8/8 SAIM y 6/8 estriol | ✓ |
| Al menos 28 días para valorar la respuesta (149) | §5.1.1, *«A minimum of 28 days…»* | ✓ Es un intervalo de evaluación, no una pauta de dosis |
| Medir la presión antes y durante el tratamiento (152) | §5.1.1, *«Ideally…»* | ✓ (P2-6) |
| Estrógenos: hinchazón de vulva y mamas, atracción de machos (154) | §5.1.1 y tabla 2 | ✓ |
| Testosterona en machos castrados que no responden, tras revisar la uretra (159) | §4.7 y §5.1.1 | ✓ |
| Agente de relleno uretral o esfínter artificial tras cistoscopia (165) | §5.1.1, *«refractory to all medical management and have undergone cystoscopy»* | ✓ |
| Tratar la causa de la PU/PD ayuda (163) | §4.1 | ✓ con matiz (P2-4) |

**AEMPS/CIMAVet: ficha técnica de Propalin 40,28 mg/ml jarabe (1507 ESP), revisión de 05/2026.** Descargué el PDF y extraje el texto completo de sus 5 páginas.

| Afirmación (línea) | Localización | Resultado |
|---|---|---|
| Fenilpropanolamina (147) | §2 | ✓ |
| Indicada en la incompetencia del esfínter de la perra; eficacia solo en perras ovariohisterectomizadas (147) | §3.2 | ✓ |
| No sirve para la micción por conducta (147) | §3.4 | ✓ |
| Sube la presión y la frecuencia cardiaca; precaución en cardiopatía, insuficiencia renal o hepática grave, diabetes, Cushing, glaucoma e hipertiroidismo (152) | §3.5 | ✓ |
| Sobredosis grave en niños; mantener fuera de su alcance (154) | §3.5, «puede ser fatal, especialmente en niños» | ✓ en el contenido, mal colocado (P2-1) |
| (No está en el artículo) Sujeto a prescripción veterinaria | §10 | Falta (P2-2) |

**Retirado por el redactor:** Incurin (EMA, error 401). El artículo no nombra la marca. Es correcto.

## Coherencia clínica con la política editorial

`politica-editorial.astro` L55: «No diagnosticamos, no prescribimos fármacos ni dosis». La ficha da una pauta explícita en mg/kg y tomas al día (§3.9). **El artículo no la reproduce**. Remite la dosis y los controles al veterinario (L149). Los 28 días son un intervalo de evaluación atribuido al consenso, no una pauta de inicio ni de ajuste. Es coherente. Las precauciones van concentradas en un único AlertBox, junto al fármaco.

## Recursos prometidos

| Recurso | Ruta | Prueba | Resultado |
|---|---|---|---|
| Ancla a la rutina de higiene (L169) | `#rutina-de-higiene-diaria-para-evitar-infecciones-y-dermatitis` | Comprobado en el HTML compilado | ✓ (solo en local) |
| Enlace PMC del consenso | pmc.ncbi.nlm.nih.gov/articles/PMC10937496/ | Abierto: título y contenido coinciden | ✓ |
| Ficha AEMPS | cimavet.aemps.es/…/FT_1507+ESP.pdf | Descargado: PDF real de 5 páginas, Propalin | ✓ |

## Tono y formato

- `tono.py`: 0 muletillas (0,0 por 1000). Sin usted ni voseo. Ningún párrafo nuevo abre con una salvedad. No hay «Según X» en cadena: L40 y L147 están en H3 distintos.
- La FAQ va en `<FAQ>` y se renderiza en 4 `<details>` cerrados. Con la pregunta nueva hay 4.
- La metaDescription tiene 128 caracteres y va de tú, sin relleno.
- No se han filtrado instrucciones del brief ni del registro al texto publicado.

## Lo que sí funciona (no tocar al corregir)

- **No hay dosis** aunque la ficha da una pauta completa. Es la decisión más importante de la ampliación.
- **La fidelidad de los verbos:** «sugiere» para *could be considered*, «la mayoría» para 6/8, «los estudios que recoge el consenso» para una prevalencia que el propio consenso llama incierta.
- **Las razas**, sacadas correctamente de la columna USMI del Box 1 y no de la de uréter ectópico, donde es fácil confundirse.
- **Incurin retirado** en vez de citarlo sin verificar.
- **La sección de pañales** sin marcas ni enlaces de afiliado, con los controles de la piel junto al consejo de compra.
- **La entrada de fuentes del consenso**, ahora con autores, revista, volumen y páginas correctos.

## Fuera de alcance (ya estaba en HEAD; no se atribuye a esta ampliación)

`metricas.mjs` marca cuatro bloqueos: no hay brief, falta el cuadro `AlertBox` «Fuentes científicas y de autoridad», no se pudo interpretar la tabla de fuentes y falta el `AlertBox type="info"`. Además, el cuerpo no tiene enlaces internos a otros artículos. Las cuatro cosas ya estaban así en HEAD, porque el formato es el heredado. Si se quiere normalizar, es una tarea aparte.

## Qué corregir, en orden

1. **P1-1** (L38-42 y L55).
2. **P2-1 y P2-2** (L147-154): son de seguridad y de exactitud.
3. **P2-3, P2-4 y P2-5.**
4. **P2-7**: partir los párrafos después de hacer los cambios de texto, no antes.
5. Los demás P2 son opcionales. P2-8 lo decide el dueño.

### Prompt para la sesión de corrección

> En el worktree `C:/Users/grcx1/ctpv-inc` (rama `seo/incontinencia-palabras-clave`), corrige `src/content/blog/incontinencia-urinaria-perros-mayores.mdx` según `docs/contenido/incontinencia-urinaria-perros-mayores/auditoria-ampliacion-2026-12-01-r1.md`. No añadas dosis ni fuentes nuevas sin abrirlas.
> 1. H3 «Si se orina dormido o al levantarse» (L38-42): limita a las hembras la frase del «patrón más típico» (consenso ACVIM §4.1: *female dogs with USMI*). Añade una frase: en los machos, y en cualquier perro que haga esfuerzo o gotee después de orinar, la pérdida en reposo también puede ser rebosamiento de una vejiga que no se vacía; si hace fuerza y apenas sale orina, es urgente. En L55, cambia «también» para reflejar que el consenso considera esa causa probablemente más frecuente que el esfínter débil en machos y que hay que descartarla primero.
> 2. Lleva «Guarda el jarabe fuera del alcance de los niños…» (L154) al párrafo de la fenilpropanolamina (L152).
> 3. Añade en L147-149 que Propalin es un medicamento sujeto a prescripción veterinaria (ficha AEMPS §10) y cambia «Uno de los medicamentos…» por «Propalin es un medicamento con fenilpropanolamina autorizado para perros en España».
> 4. L163: «reduce» → «suele reducir».
> 5. L169: quita el superlativo «lo que más ayuda». Si quieres darle utilidad al H3, di que para el esfínter débil no hay respaldo para suplementos ni hierbas, sin nombrar remedios que no hayas verificado.
> 6. Parte los párrafos de L53, L147 y L169 para que queden por debajo de 50 palabras.
> 7. Opcional: «móvil» → «teléfono» (L42), y unifica en PMC los enlaces del consenso de L36 y L51.
> Después ejecuta `tono.py`, `metricas.mjs incontinencia-urinaria-perros-mayores` y `npx astro build` (pasando antes a LF `src/agent-skills/buscar-leer-citar/SKILL.md` y `public/robots.txt`, y restaurándolos después). Anota los cambios en el registro de la ampliación. No audites tu propia corrección: la ronda 2 la hace otra sesión.
