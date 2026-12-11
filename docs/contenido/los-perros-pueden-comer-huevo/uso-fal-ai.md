# Uso de fal.ai: artículo del huevo

Encargo del propietario del 2026-12-10: video explicativo con fal.ai, imágenes generadas donde hagan falta y gasto anotado.

**Gasto hasta hoy (2026-12-11): unos 0,71 USD** en diez generaciones: nueve imágenes (0,65 USD) y una voz (0,06 USD, calculada con la tarifa). Es la suma del costo que devuelve cada respuesta de fal; falta confirmarla en el panel. Autorizado por el propietario el 2026-12-10 («Con fal.ai»).

## Registro

Una fila por generación, el mismo día, también las descartadas. El cargo real está en el panel de fal (Usage/Billing).

| # | Fecha | Modelo (endpoint) | Para qué | Parámetros | request_id | Estimado | Real (panel) | ¿Se usa? |
|---|---|---|---|---|---|---|---|---|
| 1 | 2026-12-10 | `google/nano-banana-3` | Portada v1 | 16:9, 1K | 01a2616a-9bc9-7862-bc5b-912955107ea0 | 0,064 | | **Sí** |
| 2 | 2026-12-10 | `google/nano-banana-3/edit` | Sartén v1 | 16:9, 1K | 01a2616b-4acf-7350-af99-639afae86060 | 0,047 | | No: yema anaranjada y perra de aspecto joven |
| 3 | 2026-12-10 | `google/nano-banana-3/edit` | Platos separados v1 | 16:9, 1K | 01a2616b-4ae1-7052-89fe-24f3d69ee6a0 | 0,062 | | No: puerta de canto y perras iguales |
| 4 | 2026-12-10 | `google/nano-banana-3/edit` | Sartén v2 | 16:9, 1K | 01a2616c-06c5-7250-8c55-d3c7ea9ad56f | 0,077 | | No: mismos fallos que la v1 |
| 5 | 2026-12-10 | `google/nano-banana-3/edit`, `thinking_level: high` | Platos separados v2 | 16:9, 1K | 01a2616c-06c5-7ef2-bc90-e90842b29b9c | 0,179 | | No: escalón de hormigón; base de la v3 |
| 6 | 2026-12-10 | `google/nano-banana-3/edit` | Sartén v3 | 16:9, 1K | 01a2616d-8829-7090-898b-3ff718c2113b | 0,047 | | No: yema todavía anaranjada |
| 7 | 2026-12-10 | `google/nano-banana-3/edit` | Platos separados v3 | 16:9, 1K | 01a2616d-8829-7dd2-9b07-d5c80ea74b21 | 0,055 | | **Sí**, recortada a 1200 × 675 |
| 8 | 2026-12-10 | `google/nano-banana-3` | Sartén v4 | 16:9, 1K | 01a2616e-22a2-7a92-a352-af90525a0e52 | 0,056 | | No: parecían varios huevos; base de la v5 |
| 9 | 2026-12-10 | `google/nano-banana-3/edit` | Sartén v5 | 16:9, 1K | 01a2616e-b237-7b60-98b2-39f658152a93 | 0,058 | | **Sí** |
| 10 | 2026-12-11 | `elevenlabs/tts/eleven-v4` | Voz del video del huevo al agua | `language_code: es`, voz por defecto, 700 caracteres aprox. | 01a26633-dab4-7ec3-b5ea-d39451c5ea0a | 0,06 | | **Sí** |

**Por qué costó más de lo previsto (unos 0,15 USD).** Hubo seis repeticiones, y el «razonamiento» del modelo se cobra aparte: con `thinking_level: high` una sola imagen subió a 0,18 USD. Para otros artículos, dejarlo en `medium` y calcular unos 0,06 USD por intento. Si una edición no corrige un fallo, generar desde cero: la edición se queda pegada a la imagen de partida.

Se usó Nano Banana 3 en lugar de 2.1: mismo precio estimado y es el modelo que fal recomienda desde diciembre de 2026.

Las imágenes usadas están en `originales/` en PNG; las descartadas, en WebP. No se subió ninguna foto de Luna, Dakota ni la casa.

## Previsión

Revisada el 2026-12-10, tras la auditoría R1. Precios de lista de ese día, antes de descuentos de la cuenta.

| Concepto | Cantidad | Precio | Previsto |
|---|---|---|---|
| Imágenes `google/nano-banana-2.1` y `/edit`, 16:9, 1K | 4 como máximo (tres ilustraciones y, si no hay foto, yema y clara) | ≈ 0,05 USD cada una | 0,20 USD |
| Voz `elevenlabs/tts/eleven-v4`, español | 1 guion, unos 650 caracteres | 0,08 USD por 1.000 | 0,05 USD |
| **Total sin repeticiones** | | | **≈ 0,25 USD** |

**Tope con repeticiones: 2 USD.** Al llegar, parar y consultar al propietario. Cada foto real que llegue resta una imagen.

El precio de la edición de imágenes se calculó con una sola referencia; el de la generación sin referencia se supone parecido.

Sin clips generados: el segundo video quedó aplazado (la previsión inicial con dos clips era de 1,69 USD).

**Ojo con la tarifa de los clips, para otros artículos.** La consulta general de `alibaba/wan-3.0-prime/image-to-video` sigue diciendo 0,05 USD/s, pero el cálculo con los parámetros exactos da 0,14 USD/s a 720p. El registro de temblores usó 0,05 USD/s: sus dos clips pudieron costar unos 1,40 USD y no 0,50. Se confirma en el panel.
