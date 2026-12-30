# Skins de temporada

Una skin de temporada es una capa encima del diseño base. No cambia el diseño:
añade adornos que se encienden y se apagan solos por fecha. Sobrevive a un
rediseño mientras el layout conserve los ganchos de la sección «Ganchos».

## Navidad (1 de diciembre – 6 de enero)

Creada el 2026-12-03. Capturas en esta carpeta (`desk-*`, `mob-*`).

| Pieza | Dónde | Qué hace |
|---|---|---|
| Activación | `src/lib/seasonal.mjs` | Script en línea en `<head>` que pone `<html data-season="navidad">` antes del primer pintado, con la fecha del visitante. Sitio estático: no hace falta volver a desplegar el 1 de diciembre ni el 7 de enero. |
| Estilos | `src/styles/seasonal/navidad.css` | Todo cuelga de `html[data-season="navidad"]`. Rojo arándano y dorado sobre el verde de la marca, en claro y oscuro. |
| Gorro del logo | CSS sobre `.brand-mark` | Imagen `gorro.webp` sobre la esquina del logo. |
| Guirnalda | `src/components/seasonal/NavidadGuirnalda.astro` | Tira `luces.webp` colgando del borde inferior de la navegación; resplandor cálido en modo oscuro. |
| Nieve | `src/components/seasonal/NavidadNieve.astro` | Solo en la portada. 18 copos (9 en móvil), solo `transform` y `opacity`. |
| Franja | `src/components/seasonal/NavidadFranja.astro` | En la portada, justo antes del índice de artículos (`#pilares`): petardos, cena, temblores, visitas y viajes, con rama de pino y acebo y esferas colgantes (estas solo en escritorio). Si un artículo cambia de pilar o se despublica, el build falla. |
| Saludo | Pie de página | Una línea de felicitación. |

Fuera de temporada, cada pieza lleva `data-season-only="navidad"` y queda en
`display: none`: no se ve ni se lee con lector de pantalla.

## Accesibilidad y rendimiento

- `prefers-reduced-motion`: sin nieve y guirnalda fija.
- Todo es decorativo (`aria-hidden`) salvo la franja y el saludo, que son texto real.
- Cuatro WebP con transparencia (~240 KB en total; la rama y las esferas cargan en diferido). Sin librerías. No cambian el LCP.
- Sin saltos de diseño: el atributo existe antes de pintar el `<body>`.

## Imágenes (2026-12-03)

En `public/images/temporadas/navidad/`. El propietario pidió imágenes generadas en lugar de adornos dibujados en código, porque el gorro dibujado con CSS quedó feo.

| Archivo | Generación | Fondo |
|---|---|---|
| `gorro.webp` | fal.ai, `google/nano-banana-2.1`, gorro de terciopelo cranberry y piel blanca, inclinado | `fal-ai/birefnet/v2` |
| `rama-acebo.webp` | ídem, rama de abeto con acebo, piña y cinta | `fal-ai/birefnet/v2` |
| `esferas.webp` | ídem, tres esferas (cranberry mate, oro cepillado, salvia) | `fal-ai/birefnet/v2` |
| `luces.webp` | ídem, tira de focos C9 vintage, formato 8:1 | BiRefNet borraba los focos (objetos finos): recorte local por máscara contra el blanco, rellenando solo huecos pequeños y quedándose con la primera tira |

Para regenerarlas, pedir fondo blanco liso y luego recortarlas. Comprobar siempre sobre fondo claro y oscuro.

## Previsualizar o apagar

- `?temporada=navidad`: la enciende en cualquier fecha (dura la pestaña).
- `?temporada=off`: la apaga en esa pestaña.

## Ganchos (para que sobreviva a un rediseño)

Si se rehace el layout, conservar o volver a poner:

- `<script is:inline set:html={SEASON_SCRIPT} />` en `<head>`.
- `import '../styles/seasonal/navidad.css'`.
- Clases `brand-mark` (logo) y `site-glow-a` / `site-glow-b` (halos de fondo). `hero-badge-dot` se retiró con la portada de enero de 2027.
- `<NavidadGuirnalda />` dentro de la navegación (que debe ser `position: sticky` o `relative`), `<NavidadNieve />` en la portada y `<NavidadFranja />` inmediatamente antes de `#pilares`, después de novedades o, si no se ven, de herramientas.

## Nueva temporada

1. Añadir la ventana en `SEASONS` (`src/lib/seasonal.mjs`).
2. Crear `src/styles/seasonal/<id>.css` con todo bajo `html[data-season="<id>"]`.
3. Componentes en `src/components/seasonal/` con `data-season-only="<id>"`.
4. Para cambiar fechas de un año a otro basta con tocar `SEASONS`.

## Pendiente

- Ilustración navideña (perro senior junto al árbol) generada por el propietario con ChatGPT, Higgsfield o fal.ai. No se dibuja a mano.
