# Capturas de la fase 3 · panel de visitas

**Todas las cifras son DATOS FICTICIOS (I-7).** Cada captura lleva una franja roja «DATOS FICTICIOS» añadida por el script. No hay ninguna cifra real de audiencia.

## Archivos

| Archivo | Qué muestra |
| --- | --- |
| `panel-{movil-390,escritorio}-{claro,oscuro}.png` | `/admin/visitas` con `AVISO_COOKIES_DESDE = null` (estado real hasta la fase 2): personas, visitas y aceptación con «Disponible cuando se active el aviso de cookies» |
| `panel-con-aviso-*.png` | `/admin/visitas` con un `AVISO_COOKIES_DESDE` ficticio (`2026-06-15`), para ver tarjetas de personas, la tabla de nuevas y recurrentes y la aceptación |
| `portada-*.png` | Parte superior de `/admin`: tarjetas resumidas, encima de la tarjeta de Cloudflare, que sigue debajo hasta la fase 4 |
| `ajustes-*.png` | `/admin/visitas/ajustes` con los retoques de esta fase (navegación al panel y borde del estado); su funcionamiento no cambia |

## Cómo se hicieron

1. Copia local de trabajo, **sin commit**: `CONTADOR_DESDE` adelantado a `2025-11-10` en `src/lib/visitas/config.ts`, para que el panel tenga 13 meses que mostrar. En las capturas `con-aviso`, además, `AVISO_COOKIES_DESDE = '2026-06-15'`.
2. `npx astro build`.
3. `npx tsx scripts/visitas/verificar-panel.ts docs/visitas/capturas-fase-3` (y `… docs/visitas/capturas-fase-3 -con-aviso`).
   - Levanta el Worker compilado en workerd local.
   - Crea la D1 local con `migrations-visitas/0001_esquema.sql`.
   - Genera unos 58 000 eventos ficticios en 395 días, con semilla fija.
   - Calcula los resúmenes con las sentencias del propio cron (`sentenciasRecalculo`) y cierra los periodos de más de 3 días.
   - Saca las capturas a 390 px y 1280 px, en claro y oscuro, y comprueba que no hay desbordamiento horizontal.
   - Los datos ficticios empiezan en `VISITAS_DATOS_DESDE` (variable de entorno, `YYYY-MM-DD`), independiente de `CONTADOR_DESDE`. Por defecto, hoy − 394 días. Ejemplo: `VISITAS_DATOS_DESDE=2026-01-01 npx tsx scripts/visitas/verificar-panel.ts`.
   - Si no se genera ningún evento (por ejemplo, con una fecha futura), el script falla en lugar de medir el rendimiento sobre una base vacía.
   - Con la configuración entregada (`CONTADOR_DESDE` futuro), el script mide igualmente el criterio 7 con 13 meses de eventos ficticios, aunque el panel muestre «Antes del contador».
4. `config.ts` se restauró antes del commit: el código entregado usa `CONTADOR_DESDE = '2026-12-10'` y `AVISO_COOKIES_DESDE = null`.

La fecha del sistema era el 2026-12-08 local (2026-12-09 UTC), por eso el día en curso de las capturas es el 8 de diciembre.
