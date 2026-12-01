# Método de palabras clave para los briefs (propuesta en prueba)

**Estado:** propuesta, en prueba con el artículo de temblores en perros mayores (brief del 2026-11-30). Decisión del propietario del 2026-11-30: aplicarlo primero en un artículo completo (brief → auditoría → redacción → auditoría → imágenes, y quizá video con voz) y, al cerrar la última auditoría, decidir si se incorpora a la skill `generar-briefing-contenido` tal cual o con ajustes. **No modificar la skill hasta entonces.**

## Problema que resuelve

La plantilla del brief ya tiene «Keyword principal» y cinco «Keywords secundarias», pero la skill no exige datos ni ubicación. La principal la da el usuario y las secundarias se eligen a ojo. Quien redacta termina decidiendo dónde va cada palabra o si va.

## Propuesta

1. **Investigación con Ubersuggest** (conector del proyecto) antes de fijar estructura H2/H3:
   - Países: **México, España, Argentina y Chile**, los cuatro de más tráfico del sitio según el propietario. IDs de ubicación usados: 2484 México, 2724 España, 2032 Argentina, 2152 Chile; idioma `es`.
   - Semillas: el tema genérico («perro tiembla») y la variante senior («perro viejo tiembla», «perro mayor tiembla»). Comprobar siempre si la variante senior tiene volumen propio.
   - Sumar variantes ortográficas de la misma intención («porque», «por que», «por qué»; con y sin tilde) como un solo grupo, porque Google las trata como la misma búsqueda.
2. **Tabla de palabras clave en la Sección 1 del brief**, con volumen por país, dificultad SEO (SD) y fecha de consulta:
   - **1 principal:** el grupo de mayor volumen total con dificultad asumible y la misma intención del artículo. Va en `title`/H1, `seoTitle`, slug, `metaDescription`, `keywordPrincipal` y el primer párrafo.
   - **5 a 8 secundarias:** cada una asignada a un H2 o H3 concreto. Más de 8 fuerzan el texto.
   - **Preguntas de cola larga:** asignadas a un H3 o a una pregunta del `FAQ`, escritas como las busca la gente.
   - **Términos con cuidado o excluidos:** búsquedas con volumen que chocan con la línea editorial (p. ej. «remedios caseros») y cómo se responden sin pauta.
3. **El enfoque senior va en el título y el contenido** cuando la variante senior no tiene volumen: se captura la búsqueda genérica sin dejar de ser un sitio de perros mayores.
4. **Contrato (Sección 9):** casilla nueva «principal en H1, seoTitle, slug, meta y primer párrafo; cada secundaria en su H2/H3 asignado; sin relleno de palabras clave».
5. **Variante regional:** si los cuatro países usan palabras distintas para lo mismo, anotarlo en la tabla; el texto sigue en español neutro salvo series con variante propia (serie España).

## Qué observar durante la prueba

- ¿La auditoría del brief puede comprobar la tabla sin volver a consultar Ubersuggest? (Guardar la consulta en la carpeta del artículo.)
- ¿La redacción las coloca sin que suene forzado?
- ¿Cuántas secundarias sobrevivieron con naturalidad?
- ¿Hace falta otro paso (p. ej. revisar en Search Console tras publicar)?

## Registro de la prueba

| Fecha | Etapa | Observación / ajuste |
|---|---|---|
| 2026-11-30 | Brief de temblores | Primera aplicación. Datos en `docs/contenido/por-que-tiembla-mi-perro-viejo/palabras-clave-2026-11-30.md`. |
| 2026-11-30 | Auditoría R1 del brief | Tabla verificable sin volver a consultar Ubersuggest (lo mejor de la prueba). Faltaban las semillas y la salida bruta (semillas añadidas a posteriori; la salida bruta no se guardó). Cifra de referencia por grupo sin definir (se aclara: principal frente a grupo temático). Dos casos sin regla: búsqueda genérica igual a la principal («mi perro tiembla», se fusiona) y FAQ que copia un término «con cuidado» (se prohíbe). Una secundaria de matiz clínico («en reposo») puede empujar a un diagnóstico del caso: ubicarla en la sección de definición. |
| 2026-11-30 | Auditoría R2 del brief | Observaciones de R1 atendidas. Nuevas: las semillas se guardaron después (en la próxima prueba, guardarlas al consultar); regla «una vez» frente a FAQ (se permite repetir en una pregunta del FAQ si la pregunta lo pide); vigilar qué material del caso comparte sección con una palabra clave de matiz clínico. |
| 2026-11-30 | Auditoría R3 del artículo (final) | El método no causó ningún hallazgo bloqueante. Propuestas del auditor: aceptar variantes naturales («un perro tiembla mucho»); no pedir palabras clave en pies de video, transcripciones, `alt` ni PDF; pedir la principal en título, introducción o FAQ (no «una vez en el H2 1»); revisar Search Console a las 6–8 semanas; guardar la salida bruta de Ubersuggest. Detalle en `docs/contenido/por-que-tiembla-mi-perro-viejo/auditoria-articulo-r3.md`. |

### Ajustes propuestos tras la R1 (pendientes de decidir al final de la prueba)

- Guardar semillas por país y la salida bruta de Ubersuggest en la carpeta del artículo.
- Una sola cifra de referencia por grupo, con su definición (variantes incluidas).
- Búsqueda genérica con la misma intención que la principal: se fusiona con ella y se anota.
- Términos «con cuidado»: no aparecen en títulos ni preguntas del FAQ.
- La principal va en el primer párrafo (no necesariamente la primera frase), para no chocar con abrir con la historia.
- Vigilar que una secundaria no arrastre el texto hacia un encuadre clínico del caso real.

