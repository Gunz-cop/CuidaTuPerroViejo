# Relevo · Fase 3: panel de visitas

- **Rama:** `feature/visitas-fase-3`.
- **Vía:** normal, porque añade rutas del panel y consultas.
- **Implementa:** otra sesión.
- **Audita:** Claude Code.
- **Paralelismo:** puede empezar en cuanto la SDD esté en `main`, con datos ficticios en D1 local creados con el esquema de la §5. **Se fusiona después de la fase 1**, rebasada sobre ella. Si el esquema de la fase 1 cambia por una solicitud de cambio aceptada, rebasa, vuelve a crear el D1 local desde `migrations-visitas/` y regenera los datos ficticios antes de entregar.

## Objetivo

Un panel que responda de un vistazo cuatro preguntas:

- ¿cómo vamos hoy, ayer, esta semana y este mes?;
- ¿crece el sitio?;
- ¿qué se lee?;
- ¿de dónde llega la gente y con qué dispositivo?

## Alcance

| Pieza | SDD |
| --- | --- |
| `src/lib/visitas/panel.ts`: solo lectura; resúmenes para periodos cerrados o provisionales y eventos para los periodos en curso | §10, §11 |
| `/admin/visitas`: tarjetas con comparaciones, gráfico diario de 30 o 90 días con «últimos 7 días», gráfico mensual histórico, 28 días frente a los 28 anteriores, desgloses top 10 con «Otros», personas nuevas y recurrentes, aceptación y transparencia | §11 |
| Tarjetas resumidas arriba en la portada `/admin`, con enlace a `/admin/visitas` | §11 |
| Retoques visuales de `/admin/visitas/ajustes`, sin cambiar su funcionamiento (es de la fase 1) | §4 |

**No hacer en esta fase:** migraciones, escrituras en D1, cambios en el endpoint o el cron, y retirar Cloudflare (eso es la fase 4). La tarjeta de Cloudflare se queda donde está hasta entonces, debajo de la nueva.

## Criterios de aceptación específicos

1. **Comparaciones** con datos ficticios que tienen un resultado conocido:
   - Hoy hasta la hora H frente a ayer hasta H;
   - Ayer frente al mismo día de la semana anterior;
   - semana de lunes hasta ahora frente al mismo tramo;
   - mes hasta hoy frente al mismo tramo;
   - un mes de 31 días frente a uno de 30;
   - el 29 de febrero;
   - la semana que cruza el cambio de año.
2. **Errores y ceros:**
   - base cero → «Sin base de comparación»;
   - dos ceros → «Sin cambio»;
   - error de D1, tabla ausente o binding ausente → «No disponible» (I-4), sin romper el resto del escritorio.
3. **Personas** siempre rotuladas «(aceptaron cookies)» y junto al porcentaje de aceptación. Ningún cálculo extrapola (I-6).
   - Con `AVISO_COOKIES_DESDE = null`, ninguna tarjeta muestra personas, visitas ni aceptación como 0.
   - Un periodo anterior a `CONTADOR_DESDE` se muestra «Antes del contador»; uno que lo contiene, «parcial: contador activo desde …»; una comparación con base anterior, «Sin base de comparación» (SDD 1.0.3, §11).
   - Un periodo sin fila de resumen se muestra como «No disponible»; una fila con ceros se muestra como 0.
4. **Meses provisionales** rayados, y el día de hoy marcado «en curso».
5. **Presentación:**
   - SVG generado en el servidor, sin dependencias nuevas;
   - colores validados;
   - tabla accesible equivalente a cada gráfico;
   - legible a 390 px y en escritorio, en claro y oscuro;
   - sin JavaScript de interfaz obligatorio.
6. **Accesos:** 403 sin JWT de Access en `/admin/visitas` y en la portada. `Cache-Control: private, no-store` en las respuestas.
7. **Rendimiento:** la página hace como máximo 12 consultas D1 y responde en menos de 1 s en local con datos ficticios de 13 meses (395 días).
8. Además, los criterios comunes de la SDD §14. Las capturas usan **solo** datos ficticios rotulados (I-7).

## Referencias

- **Estilo del panel actual:** `src/components/AdminEvolution.astro`, `src/pages/admin/index.astro`.
- **Diseño de tarjetas y listas de barras en Linkzip** (`Gunz-cop/linkzip.uk`): `src/components/dashboard/StatCard.astro`, `BarList.astro`, `Panel.astro` y `src/lib/dashboardStats.ts` (geometría de la serie diaria).

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md`, `docs/visitas/decisiones.md` y `docs/visitas/relevos/fase-3-panel.md`. Implementa el panel de la fase 3 en la rama `feature/visitas-fase-3` con datos ficticios en D1 local creados con el esquema de la SDD §5. No crees migraciones ni toques el endpoint o el cron. Si la SDD no encaja, escribe una solicitud en `docs/visitas/cambios/` y detente en ese punto. Puedes tomar como referencia los componentes de panel del repositorio `Gunz-cop/linkzip.uk`. Este PR se fusiona después del de la fase 1. Audita Claude Code.
