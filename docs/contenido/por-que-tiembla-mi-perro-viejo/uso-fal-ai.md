# Uso de fal.ai: artículo de temblores (2026-11-30)

Cuenta: la del propietario conectada a esta sesión. Encargo del propietario del 2026-11-30: «Genera las imágenes con fal.ai y no te olvides de anotar el uso. Genera luego los videos con voz o sonido con fal.ai… No es necesario usar el modelo más caro».

Precios: los que devolvió la API de precios de fal ese día. Son estimaciones: **el cargo real está en el panel de fal (Usage/Billing)**; confirmar ahí. Para las imágenes, la API devolvió una tarifa en «units» que no se puede traducir a dólares por imagen sin el panel.

| # | Fecha | Modelo (endpoint) | Para qué | Parámetros | request_id | Coste estimado |
|---|---|---|---|---|---|---|
| 1 | 2026-11-30 | `google/nano-banana-2.1` | Hero: beagle mayor comiendo (el modelo lo generó macho) mientras la graban | 1 imagen, 16:9, 1K | `01a22c58-e80c-73d2-bb41-7639968b4d58` | Ver panel (tarifa «1 unit») |
| 2 | 2026-11-30 | `google/nano-banana-2.1/edit` | Imagen 2 (H2 2): cuidadora le habla, con la hero como referencia | 1 imagen, 16:9, 1K | `01a22c59-ae7c-7e33-a96a-64d67bd6842f` | Ver panel |
| 3 | 2026-11-30 | `google/nano-banana-2.1/edit` | Imagen 3 (H2 4): dormida, cuidador anota, con la hero como referencia | 1 imagen, 16:9, 1K | `01a22c59-fbcf-7182-beef-373d6d1f5e13` | Ver panel |
| 4 | 2026-11-30 | `alibaba/wan-3.0-prime/image-to-video` | Clip animado de la hero (comiendo) | 5 s, 720p, sin audio | `01a22c5b-18f5-7510-8f5e-bcd0537bdcf4` | ≈ 0,25 USD (0,05 USD/s) |
| 5 | 2026-11-30 | `alibaba/wan-3.0-prime/image-to-video` | Clip animado de la imagen 3 (dormida) | 5 s, 720p, sin audio | `01a22c5b-1eb2-7f50-a90e-8a67dc2db71c` | ≈ 0,25 USD |
| 6 | 2026-11-30 | `elevenlabs/tts/eleven-v4` | Voz del video «cómo grabar» (español, `language_code: es`) | ~490 caracteres, mp3 | `01a22c5b-604f-71b0-ad3b-e037e6a0828b` | ≈ 0,04 USD (0,08 USD/1000 car.) |
| 7 | 2026-11-30 | `elevenlabs/tts/eleven-v4` | Voz del video «dormido» | ~420 caracteres, mp3 | `01a22c5b-875a-7eb3-9dde-d3e46c3f4be1` | ≈ 0,03 USD |

**Total aproximado conocido:** ≈ 0,57 USD en video y voz, más las 3 imágenes (ver panel). Sin regeneraciones: las 3 imágenes y los 2 clips se aceptaron a la primera.

**Elección de modelos:** el recomendador de fal propuso Nano Banana 2.1 para imagen (permite usar la hero como referencia y mantener la misma perra), Wan 3.0 Prime como el más barato de los de imagen a video que cumplían 16:9 y 5 s, y Eleven v4 para la voz en español. No se usaron los modelos caros con audio nativo: la voz se generó aparte y se montó con `ffmpeg` en local (sin coste), con subtítulos WebVTT y transcripción.

## Archivos resultantes

- Imágenes (1200 × 670, WebP): `public/images/blog/por-que-tiembla-mi-perro-viejo/` · originales JPG en `docs/contenido/por-que-tiembla-mi-perro-viejo/originales/`.
- Videos (1280 × 720, H.264 + AAC, 35 s y 31 s, ~3,8 y ~3,3 MB) con subtítulos `.vtt` y póster: `public/videos/blog/por-que-tiembla-mi-perro-viejo/`.
- Montaje: clip animado → paneo lento sobre la ilustración → clip a cámara lenta → paneo → cierre con texto («Grábalo · Anótalo · Llévalo a tu veterinario» / «Obsérvalo · Grábalo · Consulta si algo no es normal») y `cuidatuperroviejo.com`. Voz con 0,5 s de entrada y fundido final.

## Revisión visual (propia, no del propietario)

- Senior a tamaño móvil (390 px): hero, canas en hocico y cara blanqueada visibles, lomo y cuartos traseros delgados, postura prudente: sí. Imagen 2: sí. Imagen 3: sí (dormida, ojos cerrados). Mismo perro en las tres. El modelo generó un **beagle macho**, no la hembra que pedía el brief; el propietario decidió el 2026-11-30 no regenerar y ajustar alt y pies en masculino. Archivos renombrados: `beagle-senior-nervioso-cuidadora-habla`, `beagle-senior-dormido-cuidador-observa`.
- Manos, móvil y libreta sin deformaciones visibles; sin texto ni logotipos.
- Detalle aceptado: en la imagen 3 el cuidador mira la libreta más que al perro.
- En los clips, la cámara de Wan abrió un poco el encuadre respecto a la imagen fija; el corte entre clip y paneo es visible pero no confuso.
- **No escuché el audio** (no puedo reproducirlo aquí): se comprobó duración, pausas y sincronía de subtítulos con `silencedetect`. **Pendiente: que el propietario escuche las dos voces** y confirme acento y naturalidad.
