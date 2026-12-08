# AGENTS.md

Instrucciones compartidas para agentes de código (Claude Code, Codex, Antigravity u otros) que trabajen en este repositorio.

## Metodología de trabajo

Antes de implementar, auditar o fusionar, lee [`docs/metodologia-agentes.md`](docs/metodologia-agentes.md): roles (quien implementa no audita), vía normal con auditoría previa, vía exprés para cambios triviales de presentación y reglas operativas de producción.

## Migración de stack (completada)

La migración de Astro 4 a Astro 7 sobre Cloudflare Workers está completada y en producción desde 2026-09-03 ([PR #38](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/38)). **Antes de tocar `package.json`, `astro.config.mjs`, `wrangler.jsonc`, `tsconfig.json` o los estilos globales, leé [`docs/migracion-stack/README.md`](docs/migracion-stack/README.md)**: conserva la spec y la evidencia de lo que se decidió.

Dos reglas siguen vigentes:

- **`main` despliega a producción.** Cloudflare Workers Builds está conectado al repositorio: todo cambio va por rama y PR.
- **El hook npm `postbuild` fue eliminado.** Los builds ya no envían URLs a la Google Indexing API ni a IndexNow. Para compilar de forma explícita, usá `npx astro build`; el CI hace eso.

El método —qué rompe en cada salto, cómo se verifica que un upgrade no rompió el sitio— **no vive en este repo**: vive en la skill compartida `upgrade-astro-cloudflare` (`Proyectos/Generalidades`, instalada en `~/.claude/skills/`), porque es la misma para los ocho repos Astro pendientes. Aquí solo vive la evidencia de esta migración.

## Seguridad

Antes de responder qué seguridad tiene el sitio o de tocar cabeceras, Cloudflare, autenticación o endpoints, lee [`docs/seguridad-aplicada.md`](docs/seguridad-aplicada.md): es el registro de los controles ya aplicados (zona de Cloudflare, cabeceras, panel, endpoints públicos) y de lo pendiente. Responde desde ahí antes de releer Cloudflare o el código, y actualízalo en la misma tarea cuando cambies un control. Lo no comprobado va en «Sin verificar».

## Enlazado interno del sitio

Cuando el usuario pida revisar, mejorar, reorganizar o documentar el enlazado interno de `cuidatuperroviejo.com`, usa la skill [`.agents/skills/enlazado-interno-sitio/SKILL.md`](.agents/skills/enlazado-interno-sitio/SKILL.md). Esta skill mantiene la arquitectura de silos, los puentes entre artículos y los enlaces a herramientas.

La implementación vive principalmente en [`src/data/internal-links.ts`](src/data/internal-links.ts) y [`src/components/SiloNavigation.astro`](src/components/SiloNavigation.astro). Las reglas y el mapa operativo están documentados en [`docs/seo/enlazado-interno.md`](docs/seo/enlazado-interno.md). Antes de modificar enlaces, revisa esos tres recursos y valida con `npm run build`.

## Herramientas interactivas

Cuando el usuario pida crear, rediseñar o mejorar una herramienta o app del pilar `/herramientas` (calculadora de edad, calidad de vida HHHHHMM, selector de movilidad o una nueva), usa [`.agents/skills/crear-herramienta-interactiva/SKILL.md`](.agents/skills/crear-herramienta-interactiva/SKILL.md): evidencia revisada por pares verificada una a una, tono cálido, lógica compartida en `src/lib/`, diseño responsive con animaciones CSS, tarjeta para compartir, página con método y fuentes, e inventario de agentes. La referencia viva es la calculadora de edad (`src/lib/dog-age.ts`, `src/components/tools/DogAgeTool.astro`).

Para revisar una herramienta ya hecha, usa [`.agents/skills/auditar-herramienta-interactiva/SKILL.md`](.agents/skills/auditar-herramienta-interactiva/SKILL.md). Igual que con los artículos: quien crea no audita y quien audita no corrige.

## Ilustraciones y dibujos

**No dibujes perros, personas ni escenas a mano en SVG o CSS.** Preferencia del propietario del 2026-11-10: el perro del estado «sin resultados» del buscador, hecho con trazos SVG, quedó feo. Los iconos geométricos simples (lupa, flecha, huella de la marca) sí se hacen en código.

Cuando una interfaz, animación o artículo necesite una ilustración:

1. Dilo antes de construirla y entrega el encargo listo: qué se ve, estilo, paleta del sitio, fondo (transparente si va sobre claro y oscuro), proporción y tamaño, y las capas o fotogramas que haga falta para animarla.
2. El propietario la genera con ChatGPT o con Higgsfield (conectado el 2026-11-10). Si el conector de la sesión permite generar, úsalo; si solo permite leer, pide la imagen y recógela del historial de generaciones.
3. Mientras llega, deja un marcador sobrio (la huella de la marca), no un dibujo propio.

## Redacción de contenido de blog

Antes de generar un briefing o redactar/auditar un artículo de blog para `cuidatuperroviejo.com`, lee el [control compartido de calidad editorial](.agents/skills/references/calidad-editorial-adsense.md) y consulta las skills en `.agents/skills/`. La extensión se justifica por utilidad, los casos requieren procedencia y cada recurso prometido debe funcionar. Máximo tres auditorías por documento; si la tercera falla, detener y revisar con el usuario. La voz y el tono se rigen por la [guía de voz y tono](.agents/skills/references/guia-voz-tono.md); mídelos con `python3 .agents/skills/references/scripts/tono.py`.

Skills del flujo:

Para planificar o producir imágenes, aplica además la [dirección visual editorial](.agents/skills/references/direccion-visual-editorial.md), preferencia del propietario del 2026-10-24: escenas detalladas y naturales con contexto propio del público, materiales y luz concretos, continuidad senior y acciones físicamente coherentes. El acabado de casa/enfriamiento de golpe de calor es la referencia; su país y raza no son valores universales. La portada v1 fue rechazada por sentidos de marcha opuestos.

- [`.agents/skills/generar-briefing-contenido/SKILL.md`](.agents/skills/generar-briefing-contenido/SKILL.md) — genera el briefing de planificación de un artículo (fuentes científicas, estructura H2/H3, enlazado interno, contrato de entrega). Úsalo cuando el usuario pida un brief, un briefing, o planificar un artículo nuevo.
- [`.agents/skills/redactar-articulo-blog/SKILL.md`](.agents/skills/redactar-articulo-blog/SKILL.md) — toma ese briefing y redacta el artículo `.mdx` final en `src/content/blog/`, respetando la arquitectura real del sitio Astro (componentes, layout automático, schema del frontmatter). Úsalo cuando el usuario pida redactar, escribir o convertir un brief en artículo.
- [`.agents/skills/crear-animaciones-articulo-blog/SKILL.md`](.agents/skills/crear-animaciones-articulo-blog/SKILL.md) — produce imágenes continuas de perros senior, recortes realistas, infografías y animaciones didácticas integradas en Astro/MDX. Úsalo cuando el usuario pida esos recursos o mejorar su calidad. Conserva anatomía y edad visible, y valida móvil, modo oscuro, accesibilidad y proyección Markdown. La referencia aprobada es el dogo senior del artículo de baño; su raza y su tema no son valores universales para otros artículos.
- [`.agents/skills/auditar-briefing-contenido/SKILL.md`](.agents/skills/auditar-briefing-contenido/SKILL.md) — audita un briefing ya generado contra las reglas de la skill generadora, como revisor externo: fuentes verificadas una a una (PMID/DOI/URL profunda contra el tema atribuido), trazabilidad fuente→H2 sin fuentes decorativas, metadatos contados, enlazado interno contra el inventario, componentes, arco narrativo, prompts de imagen y límite brief vs. redacción. Úsalo cuando el usuario pida revisar, auditar o validar un brief; antes de redactar desde un brief que otra sesión generó; o cuando una auditoría de artículo descubra un fallo que nació en el brief. **Es una skill de evaluación: no corrige el brief.**
- [`.agents/skills/auditar-articulo-blog/SKILL.md`](.agents/skills/auditar-articulo-blog/SKILL.md) — audita un `.mdx` ya redactado contra el brief que lo encargó, como revisor externo: volumen y distribución por H2, densidad de párrafo, fuentes que respalden de verdad su afirmación, autoría real, enlazado, imágenes y frontmatter. Úsalo cuando el usuario pida revisar, auditar o validar un artículo, o comprobar el reporte de otra sesión. **Es una skill de evaluación: no corrige el artículo.**

> **Separa los roles.** Quien genera no audita, quien redacta no audita, y quien audita no corrige: el que corrige adquiere un interés en que su corrección sea la buena y deja de poder evaluarla. Si hace falta corregir, hazlo en una sesión aparte a partir de las instrucciones del informe.
>
> **Orden recomendado del flujo:** generar brief → auditar brief → redactar artículo → auditar artículo. Auditar el brief antes de redactar es más barato que descubrir el fallo en el artículo: un PMID mal asignado o un enlace inexistente en el contrato se propaga a todo lo que se escriba después. Si una auditoría de artículo encuentra un error de fuente, comprueba si nace en el brief con la skill de auditoría de briefing.

Sigue el flujo descrito en esos archivos en vez de improvisar la estructura del brief o del artículo desde cero.

## Afiliación con AliExpress

Cuando el usuario dé un tema y pida buscar o comparar productos para afiliación, aplica el [flujo de búsqueda editorial con IA](docs/afiliacion/flujo-aliexpress-con-ia.md). Para emitir los enlaces de las fichas seleccionadas, usa la [guía de consumo de la API](docs/seo/generador-enlaces-aliexpress.md).

Para crear o ajustar fichas de recomendación afiliada dentro de artículos, usa [`.agents/skills/crear-ficha-afiliada/SKILL.md`](.agents/skills/crear-ficha-afiliada/SKILL.md). La referencia aprobada es `CamaAfiliada.astro`, con video, un único CTA afiliado directo y aviso breve debajo. La skill documenta el diseño, la animación, la verificación en móvil y el relevo a otras sesiones.

Para preparar, incorporar, revisar o retirar enlaces de AliExpress, sigue la [guía de afiliación](docs/seo/afiliacion-aliexpress.md). Para planificar artículos comparativos de afiliado, usa [`.agents/skills/generar-briefing-afiliados/SKILL.md`](.agents/skills/generar-briefing-afiliados/SKILL.md) y el [listado de prospectos](docs/afiliacion/prospectos-afiliados.md). Empieza por el artículo de camas y registra país, variante, elegibilidad, destino y fecha de revisión antes de proponer un enlace público. El selector de movilidad conserva enlaces legados desactivados y su prueba de paridad exige cero enlaces comerciales en los resultados.

## Contador de visitas (panel de audiencia)

El panel de audiencia se rehace con un contador propio y Cloudflare Web Analytics queda descartado (decisión del propietario del 2026-12-08). Antes de tocar el conteo de visitas, el aviso de cookies, `/admin/visitas`, `VISITAS_DB` o el cron, lee [`docs/visitas/SDD.md`](docs/visitas/SDD.md) y el relevo de tu fase en [`docs/visitas/relevos/`](docs/visitas/relevos/). La SDD es vinculante y su dueño es Claude Code. Si no encaja con el código, abre una solicitud en [`docs/visitas/cambios/`](docs/visitas/cambios/README.md) en vez de improvisar.

## Pendientes del dueño

Para retomar el panel privado de monetización, lee [`docs/seo/panel-monetizacion.md`](docs/seo/panel-monetizacion.md). Conserva el encargo, los datos propuestos, la medición del país del clic y un prompt de relevo para otro chat.

Cuando el usuario mencione una idea, propuesta o algo que no quiere olvidar, regístralo en [`TODO.md`](TODO.md) y marca lo terminado con fecha y PR.
