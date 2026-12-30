# Portada de enero de 2027: implementación y evidencias

Implementa la SDD v1.1 (`docs/home-enero-2027/SDD.md`, PR #236, rama `codex/home-enero-2027`) sobre `main` en 049cdbe. 30 de diciembre de 2026.

- **Nota de la sección 5:** Gonzalo la aprobó el 20 dic 2026 («Apruebo la nota»). Se publica con el texto íntegro.
- **AdSense:** el envío del 20 de diciembre fue rechazado el 30 de diciembre («contenido de bajo valor»). La espera del veredicto terminó. La fusión sigue dependiendo de la autorización expresa del propietario.

## Dónde está cada pieza

| Pieza | Archivo |
|---|---|
| Selección editorial y comparativas excluidas | `src/data/home-readings.ts` |
| Catálogo, índice, novedades y recuentos (con pruebas) | `src/lib/home.ts`, `tests/home.test.ts` |
| Composición y datos estructurados | `src/pages/index.astro` |
| Bloques | `src/components/Home*.astro` |
| Estilos | `src/styles/home.css` |
| Expandir todos, foco de los saltos, grupos abiertos al volver | `src/scripts/home.ts` |

## Puesta al día frente a la SDD

- El catálogo pasó de 33 a 34 artículos (Salud, de 13 a 14) y las guías con Luna y Dakota de 11 a 12, por el artículo de verrugas. Las cifras se calculan al compilar.
- Las novedades vigentes son verrugas (25 dic), calor en casa (14 dic) y huevo (11 dic). Si no se publica nada más, el bloque se ve hasta el 23 de febrero de 2027 y se oculta el 24.

## Diferencias con la SDD

1. **Un solo botón de clínicas.** El panel de urgencias tenía el aviso geolocalizado (`EmergencyGeoWidget`) y el de recursos otro botón. Juntos eran dos botones para lo mismo, y el primero aparecía tarde y movía la página. Queda `#home-resources-emergency-btn`, con el cambio a Vet24CR en Costa Rica. Se pierde la etiqueta con el nombre del país; el enlace general busca «veterinaria 24 horas».
2. **Nombre del sitio en el teléfono.** Ocupa dos líneas en vez de cortarse en «Cuida tu Perro Vi…». Es la cabecera global, así que cambia en todas las páginas. El plan lo preveía y P02 lo exige.
3. **Buscador en todo el sitio.** «Explorar artículos por tema» sin resultados o con error, anuncio de «Buscando…» y foco de vuelta al botón que lo abrió.
4. **Grupos abiertos al volver.** Se guardan en la entrada del historial. Sin eso, el navegador restauraba la posición con los grupos cerrados y dejaba a la persona en otro punto.

## Aceptación

Comprobado sobre `astro build` con Chromium sin interfaz y servidor local (`/api/geo` simulado).

| ID | Resultado | Cómo |
|---|---|---|
| P01 | Pasa | A 360 × 740 el primer título termina en 544 px y el segundo en 613. A 390 × 844, en 535 y 588. Salto a herramientas a la vista en ambos. |
| P02 | Pasa | Sin desplazamiento horizontal a 320, 360, 390, 768, 1366 y 1440 px. En escritorio, selección y cuatro acciones terminan en 565 px o antes. Marca completa. |
| P03 | Pasa, falta lector de pantalla | Contraste mínimo de texto 6,1 a 1 en claro y 10,8 a 1 en oscuro. Teclado en orden, con foco visible y sin tapar. Controles de 44 px. Texto al 200 % a 390 px sin recortes. No se probó con un lector de pantalla real. |
| P04 | Pasa | Botón, Ctrl+K y «/», cierre con Escape y retorno del foco, sin resultados, índice caído, buscador que no carga y sin JavaScript. |
| P05 | Pasa | Tres builds con selección inválida (inexistente, sin publicar y comparativa) se detienen con entrada y motivo. El resto, en `tests/home.test.ts`. |
| P06 | Pasa | Días 60 y 61, caducidad con la pestaña abierta, 6 y 7 de enero, franja sin novedades. CLS 0. |
| P07 | Pasa | «Las 12 guías…» coincide con los 12 artículos de `/luna-y-dakota`. Seis grupos, sin imagen nueva. |
| P08 | Pasa | Siete anclas en móvil y escritorio, lista semanal (guardar, recargar, reiniciar, cambio de semana y almacenamiento bloqueado), clínicas en Costa Rica, otro país y fallo de red. |
| P09 | Pasa | Una sola variante de la foto por ancho. Seis pilares, FAQ de una única fuente, proyección Markdown y comprobaciones de `agent-readiness` correctas. |
| P10 | Pasa en parte | El aviso de cookies no tapa el salto a urgencias. A 360 × 740, en la primera visita, tapa las lecturas hasta que se responde, igual que en el resto del sitio. Sin formatos automáticos de anuncios que revisar. |

**Pendiente:** la prueba con 3–5 personas cercanas y un repaso en un iPhone real.

### Decisión de precarga

Cinco cargas en frío por caso, con red de 1,6 Mbps, 150 ms de latencia y CPU cuatro veces más lenta. Mediana de LCP:

| Caso | Portada anterior | Portada nueva | Elemento LCP nuevo |
|---|---:|---:|---|
| 390 × 844, con Navidad | 2.424 ms | 2.048 ms | Título de la lectura |
| 390 × 844, sin Navidad | 2.400 ms | 1.960 ms | Título de la lectura |
| 1366 × 900, con Navidad | 2.832 ms | 3.284 ms | Guirnalda de temporada |
| 1366 × 900, sin Navidad | 2.772 ms | 2.112 ms | Foto de la cama |

En escritorio sin Navidad la foto es LCP en cinco de cinco cargas, así que se comparó con precarga en otra tanda de cinco y cinco: 1.792 ms sin ella y 1.740 ms con ella. La mejora (3 %) no llega al 10 % y 100 ms exigidos. **No se precarga.** El CLS es 0 en todos los casos.

Con la guirnalda, el LCP de escritorio sale peor porque la imagen de las luces pasa a ser el elemento mayor de la primera pantalla. Termina con la temporada, el 6 de enero.
