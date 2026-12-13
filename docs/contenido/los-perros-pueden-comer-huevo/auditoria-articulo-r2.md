# Auditoría del artículo «¿Los perros pueden comer huevo?»: ronda 2 de 3

- **Fecha:** 2026-12-10.
- **Documento:** `src/content/blog/los-perros-pueden-comer-huevo.mdx` (sin commit), SHA-256 `85fad707d42f703826f1cce38320f9c79e5aa17771ee71e2335cfbd18f1273f9`.
- **Brief:** SHA-256 `7620060ebee03a3abd7a565abfcb75071e54da3baa956c6f29777e194dec77ce`.
- **Alcance:** artículo completo, expediente ampliado, entrega con las decisiones y cierre de la R1. No abrí de nuevo las fuentes. No edité nada salvo este informe.

## Veredicto

**Publicable con reservas cuando lleguen las imágenes:** no quedan P0 ni P1; hay cinco retoques P2 de una frase que no bloquean.

Antes de publicar sigue pendiente, a propósito: las tres imágenes, el resultado del huevo cocido en «Cómo sigue Luna» y la fecha en `datePublished`.

## Cierre de la R1

| R1 | Estado | Comprobación |
|---|---|---|
| P0-1 Atribución a la guía de deposiciones | **Resuelto** | Línea 179: solo remite a qué anotar, y la guía lo tiene |
| P1-1 Plato servido | **Resuelto** | Línea 101: dos horas, o una con mucho calor |
| P1-2 Motivo del cambio | **Resuelto** | El expediente recoge la frase textual y que pidió investigar |
| P1-3 Costumbre frente a decisión | **Resuelto** | «Puse», «repartí», «hemos decidido», «recibirán» |
| P1-4 Límites del brief | **Resuelto** | Línea 72; ver P2-1 |
| P1-5 Colesterol | **Resuelto** | El expediente recoge «grasa» y «colesterol»; ver P2-2 |
| P2-1 WSAVA | Resuelto | Revisar la alimentación, no signo de enfermedad |
| P2-2 Leonard | Resuelto | «Se asociaron con más riesgo» |
| P2-3 Ileostomía | Resuelto | Línea 56 |
| P2-4 Pie de la tabla | Resuelto | Máximo, huevos de 50 g |
| P2-5 Peso | Resuelto | H2 4 y línea 191 coinciden con las palabras del dueño; ver P2-3 |
| P2-6 Primera vez y aviso | Resuelto | Líneas 26 y 127; ver P2-4 |
| P2-7 «Carta blanca» | Resuelto | Línea 211 |
| P2-8 Redacción | Resuelto | Las tres frases |
| P2-9 Cómo cocina | Resuelto | Dos formas |
| P2-10 «Pienso» y «nevera» | Resuelto a medias | «Refrigerador» corregido. «Pienso» no se añade por decisión de la sesión redactora; el brief (Sección 4) sigue pidiéndolo |
| P2-11 Pie de portada | Resuelto | `heroImageCaption` |
| P2-12 Marcadores | Resuelto | Foto real con archivo y `alt`; el `alt` de la imagen 2 queda para la imagen final |
| P2-13 Nota de la bibliografía | Resuelto | Reescrita para el lector |

## Hallazgos nuevos (todos P2)

1. **Línea 72.** «Cómo les va con él a los perros mayores» no dice qué se buscó: el efecto de **añadirlo a las croquetas**. Cambiar la segunda frase por «Tampoco encontramos estudios sobre qué pasa al añadirlo a las croquetas de un perro mayor.»
2. **Línea 144.** «Era una de mis dudas, junto con la grasa. En el perro, la pregunta más útil es otra: cómo tolera la grasa» se contradice. Cambiar por «Era una de mis dudas. En el perro, la pregunta más útil es cómo tolera la grasa.»
3. **Línea 211.** «Seguimos sin saber por qué adelgaza tan rápido cuando deja de comer» cambia lo que consta: el veterinario no identificó por qué **pierde peso**. La frase nueva sugiere que el misterio es adelgazar al no comer. Cambiar por «Seguimos sin saber por qué le cuesta tanto mantener el peso.»
4. **Línea 26.** Para el perro que nunca ha comido huevo, la indicación no está en «el aviso» sino en el párrafo anterior. Escribir «lee antes el final de la parte de cantidades» o «lee antes la parte de cantidades».
5. **Brief, líneas 77, 100 y 238.** Aún dicen «el motivo no consta» y «pierde peso». No afecta a lo publicado; conviene alinearlo para que no se reintroduzca.

No marco como hallazgo «Luna comió rápido y sin dejar nada» (línea 36): resume «se lo come todo» y «a veces termina antes que Dakota».

## Hechos frente al expediente

El motivo, la investigación, el colesterol, la frenada de la bajada, los altibajos, «no ha recuperado todo su peso», las dos formas de cocinar y la cáscara coinciden con el expediente. El resultado del huevo cocido sigue sin contarse.

**Seguridad:** el plato servido, la primera vez y el límite de «carta blanca» quedan bien. No aparece ningún consejo nuevo que contradiga la guía de comida casera.

**Voz:** de tú, español neutro, 0 muletillas.

## Longitud

| Sección | R1 | R2 | Objetivo | Desviación |
|---|---|---|---|---|
| Introducción | 193 | 204 | 200 | +2 % |
| ¿Crudo o cocido? | 369 | 377 | 420 | −10 % |
| Huevo al agua | 417 | 458 | 400 | **+14,5 %** |
| Cuánto huevo | 422 | 458 | 400 | **+14,5 %** |
| Dos perras | 263 | 272 | 280 | −3 % |
| ¿No le gustan o algo le pasa? | 354 | 376 | 350 | +7 % |
| Cierre y FAQ | 224 | 226 | 250 | −10 % |
| **Total** | 2.242 | **2.371** | 1.955–2.645 | dentro |

Todo dentro del ±15 %. Las dos secciones marcadas están al borde (máximo 460): los retoques deben compensar lo que añadan.

- Párrafos: 55, media 31, máximo 47, ninguno de más de 50.
- `metricas.mjs` sigue en NO APTO por lo mismo que en la R1: cuenta comentarios, URL y bibliografía, no interpreta la tabla de fuentes y falta la portada.
- La entrega dice 2.179 palabras, pero sus propias secciones suman más; no es un fallo del artículo.

## Sin comprobar

No recompilé ni repetí la vista a 390 y 1366 px: la estructura no cambió, salvo el pie de portada. No hay imágenes que inspeccionar.
