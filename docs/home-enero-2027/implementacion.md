# Portada de enero de 2027: estilo nuevo

Prototipo sin publicar. Sustituye al borrador basado en la SDD v1.1, que Gonzalo descartó el 30 de diciembre de 2026 («Es la misma home de siempre. Necesito un estilo nuevo»). Aquel borrador queda en el commit 2631932.

## Idea

La portada se ve desde el piso de barro de la casa, a la altura de los ojos de Luna y Dakota.

| Decisión | Portada en producción | Este prototipo |
|---|---|---|
| Protagonista | Titular y tarjetas | Foto real de Dakota a sangre |
| Color | Crema y verde salvia | Terracota del piso, blanco y negro cálido. Amarillo solo en urgencias |
| Letra | Outfit, Plus Jakarta Sans y Lora | Sofia Sans, con titulares condensados gigantes (alojada en el sitio, licencia OFL) |
| Forma | Tarjetas redondeadas, sombras y brillos | Baldosas rectas con junta, sin sombras |
| Temas | Tarjetas con texto | Seis fotos de la casa que se abren en su lista |

## Dónde está cada pieza

- Estilos: `src/styles/home.css`. Solo se carga en la portada y también viste ahí la cabecera, el pie, el buscador y el botón del asistente. El resto del sitio no cambia.
- Bloques: `src/components/Home*.astro`. Composición y datos estructurados: `src/pages/index.astro`.
- Catálogo, temas, edades y novedades: `src/lib/home.ts` y `tests/home.test.ts`. Accesos rápidos: `src/data/home-readings.ts`.
- Fotos: `public/images/home/casa/`, sin metadatos. Letras: `public/fonts/`.

## Qué se conserva

La nota de Gonzalo palabra por palabra, las cuatro herramientas, el índice de todos los artículos, el repaso semanal con sus datos guardados, las señales de urgencia con el cambio a Vet24CR en Costa Rica, las preguntas frecuentes con su `FAQPage`, y las anclas `#pilares`, `#herramientas`, `#calculadora`, `#seguimiento`, `#checklist` y `#urgencias`.

Salen «Cómo empezar», la franja de Navidad de la portada y las frases largas del repaso, que ahora son preguntas cortas.

## Antes de publicar

- Visto bueno de Gonzalo al estilo.
- Visto bueno a dos fotos de Dakota del diario del viaje que todavía no salen en el sitio: `dakota-mira` (la apertura) y `tema-mental`. Las demás ya están publicadas en artículos, con otro recorte.
- Decidir si el estilo se extiende al resto del sitio: al salir de la portada se vuelve al verde y crema.
- Auditoría en otra sesión, prueba en un iPhone real y con lector de pantalla.
