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
| Gorro del logo | CSS sobre `.brand-mark` | Triángulo y pompón geométricos (sin dibujar perros, regla de `AGENTS.md`). |
| Guirnalda | `src/components/seasonal/NavidadGuirnalda.astro` | Luces dentro del borde inferior de la navegación, parpadeo lento. |
| Nieve | `src/components/seasonal/NavidadNieve.astro` | Solo en la portada. 18 copos (9 en móvil), solo `transform` y `opacity`. |
| Franja | `src/components/seasonal/NavidadFranja.astro` | Bajo el hero de la portada: petardos, cena, temblores, visitas y viajes. Si un artículo cambia de pilar o se despublica, el build falla. |
| Saludo | Pie de página | Una línea de felicitación. |

Fuera de temporada, cada pieza lleva `data-season-only="navidad"` y queda en
`display: none`: no se ve ni se lee con lector de pantalla.

## Accesibilidad y rendimiento

- `prefers-reduced-motion`: sin nieve y guirnalda fija.
- Todo es decorativo (`aria-hidden`) salvo la franja y el saludo, que son texto real.
- Sin imágenes ni librerías: unos 4 KB de CSS. No cambia el LCP.
- Sin saltos de diseño: el atributo existe antes de pintar el `<body>`.

## Previsualizar o apagar

- `?temporada=navidad`: la enciende en cualquier fecha (dura la pestaña).
- `?temporada=off`: la apaga en esa pestaña.

## Ganchos (para que sobreviva a un rediseño)

Si se rehace el layout, conservar o volver a poner:

- `<script is:inline set:html={SEASON_SCRIPT} />` en `<head>`.
- `import '../styles/seasonal/navidad.css'`.
- Clases `brand-mark` (logo), `site-glow-a` / `site-glow-b` (halos de fondo) y `hero-badge-dot`.
- `<NavidadGuirnalda />` dentro de la navegación (que debe ser `position: sticky` o `relative`), `<NavidadNieve />` en la portada y `<NavidadFranja />` tras el hero.

## Nueva temporada

1. Añadir la ventana en `SEASONS` (`src/lib/seasonal.mjs`).
2. Crear `src/styles/seasonal/<id>.css` con todo bajo `html[data-season="<id>"]`.
3. Componentes en `src/components/seasonal/` con `data-season-only="<id>"`.
4. Para cambiar fechas de un año a otro basta con tocar `SEASONS`.

## Pendiente

- Ilustración navideña (perro senior junto al árbol) generada por el propietario con ChatGPT, Higgsfield o fal.ai. No se dibuja a mano.
