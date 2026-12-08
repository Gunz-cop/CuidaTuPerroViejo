# Relevo · Fase 0b: investigación I1 (AdSense y consentimiento)

**Tipo:** investigación de solo lectura. No modifica código ni configuración y no toca Cloudflare ni AdSense.
**Entregable:** `docs/visitas/investigacion-adsense.md` más una línea en `TODO.md`, en un PR desde `investigacion/visitas-adsense`.
**Auditoría:** Claude Code, dueño de la SDD.

## Contexto

El sitio va a tener un aviso de cookies propio (SDD §9) que debe cubrir dos cosas con un solo aviso (P3): la medición propia y AdSense. Hoy `src/layouts/BaseLayout.astro` carga `adsbygoogle.js` sin pedir consentimiento, mientras que las políticas dicen que «no se sirven anuncios». AdSense ha rechazado el sitio tres veces (`TODO.md`). Parte del público está en España, es decir, en el EEE.

## Preguntas que hay que responder, con fuente oficial y fecha de consulta

1. ¿AdSense exige una CMP certificada por Google (TCF v2.2) a los visitantes del EEE, el Reino Unido y Suiza? ¿Desde cuándo? ¿Qué pasa si no hay CMP: no se sirven anuncios, solo anuncios limitados o se suspende la cuenta? Empezar por <https://support.google.com/adsense/answer/13554116>.
2. ¿El mensaje de Google («Privacidad y mensajes») puede incluir una finalidad propia de medición (finalidades personalizadas o «otras finalidades»), de modo que un solo aviso sirva para las dos cosas? ¿Cómo leería el script propio esa decisión (`__tcfapi`)?
3. Fuera del EEE, el Reino Unido y Suiza (América Latina), ¿qué muestra el mensaje de Google, si muestra algo? ¿Se puede usar el aviso propio allí y el de Google solo en el EEE sin que un mismo visitante vea dos avisos?
4. Si el script de AdSense se carga solo tras aceptar, ¿sigue funcionando la verificación del sitio y la revisión de AdSense? ¿Existe alternativa con metaetiqueta o `ads.txt`?
5. ¿Qué es Consent Mode v2 de Google y aplica a AdSense sin Google Analytics? ¿Qué señales necesita?
6. ¿Qué cookies o almacenamiento usa hoy `adsbygoogle.js` en este sitio? Compruébalo en un navegador local sin aceptar nada y documenta nombres y dominios, sin datos personales.
7. ¿Qué hacer mientras tanto con el script actual: dejarlo, condicionarlo ya o quitarlo hasta la aprobación? Indica riesgos y efecto en la revisión de AdSense.

## Entrega

- Responde a cada pregunta con la fuente (URL y fecha), y marca qué está «verificado», qué está «documentado» y qué queda «sin verificar».
- Cierra con dos o tres alternativas de arquitectura del aviso. Cada una debe explicar cómo cumple P3 (un solo aviso por visitante), cuánto cuesta implementarla y qué decide el propietario.
- No implementes nada. El dueño de la SDD propondrá la versión 1.1 de §9 a partir de esta investigación.

## Lecturas

`AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md` (§2, §9), `docs/visitas/decisiones.md`, `src/layouts/BaseLayout.astro`, `src/pages/politica-de-privacidad.astro`, `src/pages/politica-de-cookies.astro`, `public/ads.txt` (si existe).

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md` y `docs/visitas/relevos/fase-0b-investigacion-adsense.md` y ejecuta esa investigación de solo lectura. Entrega `docs/visitas/investigacion-adsense.md` en un PR desde la rama `investigacion/visitas-adsense`. No cambies código, configuración, AdSense ni Cloudflare. Quien audita es Claude Code, dueño de `docs/visitas/SDD.md`.
