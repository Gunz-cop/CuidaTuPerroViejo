# Entrega de la redacción: «¿Por qué mi perro tiembla?» (2026-11-30)

- **Archivo:** `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx`
- **Brief:** `briefings/briefing-por-que-tiembla-mi-perro-viejo.md` v2.1 (R1 NO APTO → v2; R2 APTO CON RESERVAS → v2.1).
- **Alcance de esta entrega:** texto. Las ilustraciones (3) las genera el propietario y los videos están pendientes de recorte (D5) y del clip comiendo de pie (D4). **No fusionar en `main` hasta tener los recursos.**
- **Build:** `npx astro build` correcto (2026-11-30). Ancla `#señales-de-alarma-cuándo-el-temblor-es-urgente` generada y enlazada desde la `AlertBox info`.

## Tabla de verificación

Conteo por regex sobre el `.mdx` (sin frontmatter, imports, marcadores ni etiquetas; la FAQ sin las claves `question`/`answer`).

| H2 | Palabras reales | Target | Desviación |
|---|---|---|---|
| Introducción | 316 | ~350 | −10 % |
| Qué es un temblor y qué no lo es | 486 | ~550 | −12 % |
| Frío, emoción y miedo | 670 | ~650 | +3 % |
| Patas traseras que tiemblan en un perro mayor | 638 | ~700 | −9 % |
| Mi perro tiembla cuando duerme | 517 | ~550 | −6 % |
| Señales de alarma | 509 | ~550 | −8 % |
| Qué hacer si mi perro tiembla (último H2 práctico) | 612 | ~650 | −6 % |
| Conclusión («En resumen») + FAQ | 237 + 437 = 674 | ~800 | −16 % |
| **Total sin cuadro de fuentes** | **4.422** | 4.100–5.500 | dentro |
| Cuadro de fuentes | 304 | — | — |

Conclusión + FAQ queda un 1 % por debajo de la tolerancia: se decidió no alargar el cierre con repeticiones (decisión del propietario de no rellenar).

Densidad de párrafo: media 28 / mediana 28 / párrafos > 50 palabras 0 %.
Tono (`tono.py`): 0 muletillas por 1000 palabras.

## Contrato (Sección 9 del brief)

- Fuentes citadas por nombre en su H2 asignado (comprobado por búsqueda dentro de cada H2): F1 ECVN (H2 1, 3, 4, 6), F2 Liatis (4, 5), F3 Shell (3, 5), F4 Hoskins (3, 6), F5 Plessas (4, 5), F6 Packer (6), F7 AAHA (2), F8 Mills (2, 3), F9 Freeman (3), F10 PDSA (2, 5, 6). Las 10 también en el cuadro de fuentes con enlace y título real.
- `AlertBox`: `info` (intro), `danger` (H2 5), `warning` (H2 6) + cuadro de fuentes (`info`).
- `FAQ`: 7 preguntas. «Remedios caseros» no aparece.
- Tabla `TablaApilable label="Registro de episodios de temblor" compacta` con la fila del 2026-11-21 y «No consta» donde falta el dato. Altura en móvil 558 px; sin scroll horizontal a 390 ni 1366 px; capturas en `capturas-redaccion/`.
- Enlaces: pilar, 2 spokes del pilar (chequeo geriátrico, procesionaria), calculadora y los 5 relacionados.
- Palabras clave: principal en H1, `seoTitle`, meta, `keywordPrincipal` y primer párrafo; secundarias en su sitio asignado.
- Arco: apertura con la «conga»; un momento de Luna por H2 práctico; Dakota solo en el H2 3; cierre sin diagnóstico.

## Añadidos dentro de H2 existentes (sin H2 nuevos)

Para cubrir los targets con contenido útil, no relleno: H3 «Una parte del cuerpo o todo el cuerpo» (H2 1), «Dormido no es lo mismo que echado» y «Cómo observarlo de noche» (H2 4), «Cuándo pedir cita aunque no sea urgente» (H2 5), «Qué contarle además del video» (H2 6). Son criterios prácticos del sitio, sin datos atribuidos a fuentes.

## Recursos pendientes antes de publicar

| Recurso | Ubicación | Estado |
|---|---|---|
| Hero `beagle-senior-tiembla-comiendo-grabacion.webp` | frontmatter | Pendiente: lo genera el propietario (prompt en la Sección 8 del brief) |
| `beagle-senior-nerviosa-cuidadora-habla.webp` | H2 2 | Pendiente (propietario) |
| `beagle-senior-dormida-cuidador-observa.webp` | H2 4 | Pendiente (propietario) |
| Clip de caricias (video-01 + video-02) | H2 1, marcador `{/* VIDEO H2-1 */}` | Pendiente de D5 (pie del dueño) y del gate de visibilidad a 390 px |
| Clip comiendo de pie | H2 3, marcador `{/* VIDEO H2-3 */}` | Pendiente del propietario (D4); si no llega, se retira el marcador |

Total de imágenes pendientes: **3** (hero incluida). Los marcadores de video son comentarios MDX: no se renderizan ni prometen nada al lector.

## Siguiente paso

Auditoría independiente del artículo (`auditar-articulo-blog`) en otra sesión. Máximo tres rondas.

## Actualización 2026-11-30: recursos generados con fal.ai

- Las 3 ilustraciones ya existen (`public/images/blog/por-que-tiembla-mi-perro-viejo/`).
- Dos videos ilustrativos con voz y subtítulos, idea del propietario: «cómo grabar» (H2 6) y «si tiembla dormido» (H2 4), con transcripción plegada. Uso y costes en `uso-fal-ai.md`.
- Siguen pendientes los videos reales de Luna (clip de caricias, D5; clip comiendo de pie, D4).
- Decisiones del propietario aplicadas: título de la caja de peligro «Llama al veterinario ahora si tiembla y además…» y «Todavía no le hemos pedido cita: toca hacerlo» en el H2 5.

## Actualización 2026-11-30: hoja de registro en PDF

Pedido del propietario. `public/descargas/hoja-registro-temblores-perros.pdf` (1 página, A4 apaisado, 38 KB), generado con Chromium (Playwright `page.pdf`) desde `docs/contenido/por-que-tiembla-mi-perro-viejo/pdf/hoja-registro-temblores.html`. Contenido tomado del artículo: caja de alarma idéntica a la `AlertBox danger`, «qué observar», «cómo grabarlo» y la tabla de registro con la fila de ejemplo de Luna y 7 filas vacías. Enlazado con `download` en el H3 «Anota el contexto». Revisado en imagen a 70 ppp: cabe en una página, sin cortes. Sin prueba de impresión física ni en tamaño Carta.
