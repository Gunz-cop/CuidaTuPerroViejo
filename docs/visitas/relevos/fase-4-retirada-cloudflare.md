# Relevo · Fase 4: retirada de Cloudflare Web Analytics

- **Rama:** `feature/visitas-fase-4`.
- **Vía:** normal. Incluye operaciones en producción, así que necesita un **procedimiento escrito y auditado** antes de ejecutarse (`docs/metodologia-agentes.md`).
- **Requisito:** las fases 1, 2 y 3 están en producción y el propietario confirma que el panel nuevo le sirve.

## Objetivo

Quitar del sitio todo lo que pertenece a Cloudflare RUM (P1) sin perder nada del contador nuevo.

## Pasos

Los pasos son los de la SDD §12. La sesión debe convertirlos primero en un procedimiento, `docs/visitas/retirada-cloudflare-procedimiento.md`, con:

- qué cambia el PR;
- qué hace el propietario y en qué orden: secretos con «⌄ → Save» y desactivar Web Analytics en la zona;
- cómo se verifica cada paso;
- cómo se revierte.

El procedimiento se audita **antes** de ejecutar nada.

## Criterios de aceptación

1. `grep` sin resultados de `rumPageload`, `CF_ANALYTICS_` y `audience_` en `src/` y `wrangler.jsonc`, salvo en los documentos históricos de `docs/admin/`.
2. `scheduled` solo ejecuta `visitasCron`, y su prueba lo confirma.
3. Las políticas ya no mencionan Cloudflare Web Analytics.
4. `docs/seguridad-aplicada.md` registra la retirada del secreto y de la auto-instalación.
5. Las tablas `audience_months` y `audience_days` siguen intactas, sin uso.
6. Además, los criterios comunes de la SDD §14.

## Encargo para pegar en otra sesión

Se escribirá cuando las fases 1 a 3 estén en producción.
