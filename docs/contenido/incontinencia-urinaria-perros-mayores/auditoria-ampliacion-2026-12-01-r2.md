# Auditoría de la ampliación SEO: incontinencia urinaria (ronda 2 de 3)

- **Documento:** `src/content/blog/incontinencia-urinaria-perros-mayores.mdx` en el worktree `C:/Users/grcx1/ctpv-inc`, rama `seo/incontinencia-palabras-clave`, sin confirmar sobre `e6e058e`. Blob auditado: `464e310` (en la ronda 1 era `512b213`).
- **Alcance:** las correcciones a los hallazgos de la [ronda 1](auditoria-ampliacion-2026-12-01-r1.md) y cualquier texto nuevo que hayan introducido. Tomé como hipótesis la tabla «Corrección tras la auditoría r1» del registro de la redactora.
- **Fecha:** 2026-12-01. La audita la misma sesión que hizo la ronda 1. No ha redactado ni corregido el artículo.

## Veredicto

**APTO.** El P1-1 está resuelto con respaldo literal del consenso ACVIM y no hay afirmaciones nuevas sin fuente. Queda un P2 de redacción de seguridad (P2-A), que conviene aplicar antes de confirmar. Es un cambio de dos palabras que hace el aviso más estricto, así que no necesita otra ronda.

- **Mecánico:** `npx astro build` termina con exit 0. El arreglo CRLF temporal ya está revertido y `git status` solo muestra el `.mdx` y los documentos de `docs/`. En el HTML compilado están el AlertBox nuevo y el ancla `#rutina-de-higiene-…`. `tono.py` da 0,0 por 1000.
- **Manual:** he comprobado cada afirmación nueva contra el texto completo de ACVIM (PMC10937496), la ficha AEMPS de Propalin y el MSD Vet Manual. Las tres fuentes las abrí yo.

## Comprobación de los hallazgos de la ronda 1

| Hallazgo | Línea actual | Estado | Evidencia |
|---|---|---|---|
| P1-1 Patrón dormido generalizado y sin rebosamiento | 38-48, 63 | **Resuelto** | L40 limita el patrón a las perras: ACVIM §4.1, *«Female dogs with USMI most commonly experience UI when lying down or at rest»*. L42, sobre los machos, sigue §4.1: *«likely more prevalent than USMI in males and must be ruled out»*. El rebosamiento en reposo sigue §3: *«most often occurs when the dog is resting or after attempting to urinate»*. En L63, «considera más probable» refleja bien el *likely more prevalent*. |
| AlertBox danger nuevo | 44-46 | **Correcto en el fondo; queda P2-A** | El signo de alarma sigue §4.1: *«Stranguria with a weak or no urine stream may indicate complete obstruction»*. La urgencia la respaldan ACVIM §5.2.2 (*«Treatment for mechanical obstructions should be considered an emergency»*) y el MSD Vet Manual (*«Complete mechanical obstruction of the urethra is a medical emergency»*). |
| P2-1 Aviso de niños fuera de sitio | 164 | Resuelto | Ahora está en el párrafo de la fenilpropanolamina, y «el jarabe» se refiere sin ambigüedad a Propalin. |
| P2-2 Falta la receta | 155 | Resuelto | Ficha AEMPS §10: «Medicamento sujeto a prescripción veterinaria». Lo comprobé en el PDF. |
| P2-3 «Uno de los medicamentos…» | 155 | Resuelto | «Propalin es un jarabe con fenilpropanolamina autorizado…» coincide con §1, §2 y el n.º 1507 ESP de la ficha. |
| P2-4 «reduce» | 175 | Resuelto | «el consenso ACVIM indica que tratar la causa del exceso de orina suele facilitar…» coincide con §4.1, *«likely to be more successful if the underlying cause of PU/PD is diagnosed and treated»*. |
| P2-5 Superlativo y remedios | 181-183 | Resuelto | Busqué *supplement, herb, cranberry, nutraceutical, diet* y *acupuncture* en el texto completo del consenso. Ninguno aparece como opción terapéutica, así que la frase de que «no incluye suplementos, hierbas ni infusiones» es exacta. El superlativo ya no está. |
| P2-6 «recomienda» la presión | 164 | Resuelto | «aconseja» se ajusta mejor a *«Ideally … should be measured»*. |
| P2-7 Párrafos de más de 50 palabras | — | Resuelto en lo nuevo | Los párrafos de más de 50 palabras que quedan (L21: 58, L57: 52, L96: 60) son anteriores a la ampliación. |
| P2-8 seoTitle de 62 caracteres | 3 | **Aceptado** | La decisión está razonada: se conserva «urinaria» porque es la consulta con más impresiones, y el dueño está informado. Queda cerrado. |
| P2-9 «móvil» | 50 | Resuelto | Ahora dice «teléfono». |
| P2-10 Enlaces a PubMed | — | Resuelto | `grep pubmed` no encuentra nada: los cuatro enlaces apuntan a PMC10937496. |
| Pañales «más baratos» | 129 | Resuelto | Ahora dice «suelen salir más baratos». |

## Hallazgos de la ronda 2

### P0 y P1

Ninguno.

### P2

**P2-A. El aviso de urgencia dice «ese mismo día» donde las fuentes dicen «emergencia» (L45).**
- Artículo: «puede tener una obstrucción. Llévalo a urgencias veterinarias ese mismo día».
- ACVIM §5.2.2 y el MSD Vet Manual hablan de *emergency*. Una obstrucción uretral completa puede provocar hiperpotasemia y azotemia en pocas horas (ACVIM §5.2.2: *«evaluated for azotemia, hyperkalemia, and metabolic acidosis»*).
- «Ese mismo día» permite leer que se puede esperar a la tarde.
- Propuesta: «Llévalo a urgencias veterinarias ahora, sin esperar».

**P2-B. Dos «Según el consenso» seguidos (L40 y L42).** No abren el párrafo, porque van detrás del inicio en negrita, así que no incumplen la regla 8 de la guía de voz al pie de la letra, pero se leen en cadena. Opcional: en L42, «El consenso considera probablemente más frecuente…».

**Corrección de las cifras del registro.** La redactora anotó una media de 36, una mediana de 37 y un 6 % por encima de 50 palabras. `metricas.mjs` da una media de 39, una mediana de 41, un 8 % por encima de 50 y un máximo de 60. Las dos mediciones están dentro de la especificación (el script da «OK»), pero el registro debería recoger las cifras del script o decir qué método usó.

## Lo que sí funciona (no tocar)

- **La separación hembra/macho en el H3 «dormido».** Responde la consulta sin generalizar, y cada mitad tiene su pasaje en el consenso.
- **El AlertBox danger está junto al patrón** y no solo en la conclusión, como pide §4 de la guía de calidad editorial: la señal de alarma está al lado de la situación que la provoca.
- **La frase sobre suplementos.** Describe lo que el consenso no incluye sin inventar remedios para refutarlos.
- Todo lo que la ronda 1 ya daba por bueno sigue igual: no hay dosis, los verbos son fieles a la fuente, las razas salen de la columna USMI y Incurin sigue retirado.

## Coherencia clínica

Sigue siendo coherente con `politica-editorial.astro` («no prescribimos fármacos ni dosis»):
- No hay ninguna dosis.
- La receta aparece ahora de forma explícita.
- El único plazo que se da (28 días) es un intervalo para evaluar si el tratamiento funciona y está atribuido al consenso.

## Fuera de alcance (sin cambios desde la ronda 1)

Los cuatro bloqueos de `metricas.mjs` ya estaban en HEAD: no hay brief, no hay cuadro de fuentes y no hay `AlertBox info`. Tampoco hay enlaces internos a otros artículos. Con esta ampliación el artículo pasa a tener dos AlertBox `danger` y dos `warning`, y los cuatro tienen una función distinta. No es un hallazgo.

## Qué falta antes de confirmar

1. Aplicar P2-A en L45: «ese mismo día» → «ahora, sin esperar». Si solo se toca eso, no hace falta la ronda 3.
2. P2-B es opcional.
3. Después del despliegue, comprobar la URL pública: el título, la descripción, que el AlertBox nuevo se vea y que el ancla funcione. Esta auditoría solo lo ha comprobado en local.
