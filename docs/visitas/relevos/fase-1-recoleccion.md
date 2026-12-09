# Relevo · Fase 1: recolección anónima, filtros y exclusión del dueño

- **Rama:** `feature/visitas-fase-1`.
- **Vía:** normal, porque toca D1, `wrangler.jsonc`, una dependencia, un secreto, `src/worker.ts` y el cron.
- **Implementa:** otra sesión.
- **Audita:** Claude Code contra la versión vigente de `docs/visitas/SDD.md` (la de su cabecera).
- **Merge:** con autorización explícita del propietario.

## Objetivo

Empezar a contar páginas vistas reales sin bots y sin las visitas del propietario, y dejar lista la capa de datos completa (esquema, cron y resúmenes) para el panel de la fase 3. **Sin aviso de cookies:** en esta fase ningún lector recibe cookies (I-1), así que todas las vistas son anónimas, con `consent` igual a `n` o `g`.

## Alcance (secciones de la SDD)

| Pieza | SDD |
| --- | --- |
| `src/lib/visitas/config.ts` con `AVISO_COOKIES_DESDE = null` | §11 |
| `CONTADOR_DESDE` en `config.ts` con el día local del merge; el cron no calcula días anteriores (SDD 1.0.3) | §10 |
| Base `VISITAS_DB`, `migrations-visitas/0001_esquema.sql` con el esquema **completo** | §5, §13 |
| `src/scripts/visitas.ts` en `BaseLayout.astro`, sin lectura de `ctpv_consent` todavía | §6 |
| `POST /api/visita` y `src/lib/visitas/` (clasificar, ASN, ruta, procedencia, dispositivo) | §7 |
| Marca del dueño, IPs, endpoints `/api/admin/visitas/*` y la página `/admin/visitas/ajustes` funcional | §8 |
| `scheduled` compuesto y `visitasCron` (recalcular, cerrar, purgar) | §10 |
| Políticas de privacidad y cookies: medición anónima propia (qué se envía y qué no se guarda). Cloudflare RUM sigue descrito hasta la fase 4 | §4 |
| `docs/seguridad-aplicada.md` | §14 |

**No hacer en esta fase:** el aviso, `/api/consentimiento`, `ctpv_vid`, el panel de audiencia ni cualquier cambio en el script de AdSense.

## Criterios de aceptación específicos

1. **Tamaño del script:** `src/scripts/visitas.ts` compilado pesa ≤ 2 KB minificado. El HTML de una página pública cualquiera del build lo referencia y no contiene ningún script inline nuevo.
2. **Navegador real (Playwright):**
   - una carga visible produce exactamente un beacon;
   - una pestaña cargada en segundo plano no envía hasta hacerse visible;
   - un retroceso desde la bfcache no reenvía;
   - con el endpoint caído, la navegación es idéntica.
3. **Bots:** el propio Playwright en modo *headless* queda como `bot/ua` o no envía nada, porque `navigator.webdriver` está activo. Documenta cuál de los dos ocurre.
4. **Endpoint** (pruebas con D1 local real):
   - otro origen → 403;
   - 513 bytes → 413;
   - JSON roto → 400;
   - host distinto de producción → 204 sin fila;
   - límite superado → 204 sin fila;
   - ruta inexistente → `invalido/ruta`;
   - `/admin` → `invalido/ruta`;
   - User-Agent de bot → `bot/ua`;
   - ASN de la lista → `bot/centro_datos`;
   - lector → `lector` con `consent` igual a `n` o `g`, `vid` NULL y `visita_nueva` 0.
   - Ninguna fila contiene la IP ni su hash (comprobar con una consulta sobre todas las columnas).
5. **Ruta:** cubrir normalización (`.html`, barra final, consulta, `%`-codificada, longitud) y la memoización.
6. **Dueño:**
   - cookie válida → `dueno`;
   - firma alterada, emisión de más de 400 días o `id` revocado → no se excluye;
   - la revocación surte efecto en 5 minutos o menos (prueba con reloj simulado);
   - IPv4 exacta, IPv6 /64 y una IP fuera de la lista;
   - sin `VISITAS_OWNER_SECRET`, el endpoint sigue contando y la página de ajustes avisa;
   - la cookie lleva `Path=/` y llega a `/api/visita` (Playwright).
7. **Cron:**
   - resúmenes de día, semana y mes correctos sobre datos ficticios;
   - la semana empieza el lunes y el día local va de 06:00 a 06:00 UTC;
   - repetir el cron no cambia el resultado;
   - un resumen `cerrado` no se modifica (el trigger aborta);
   - la purga respeta los 395 días;
   - un día sin eventos recibe su fila con ceros;
   - con la base vacía, el primer cron no crea ninguna fila de día anterior a `CONTADOR_DESDE` ni cierra nada anterior; la semana y el mes que contienen `CONTADOR_DESDE` sí tienen fila (SDD 1.0.3);
   - si el cron se salta 5 días seguidos, la ejecución siguiente los recupera y solo cierra periodos recalculados con éxito;
   - el fallo de `scheduledRum` no impide `visitasCron`, ni al revés.
8. **Persona (preparación de la fase 2):** probar ya el *upsert* de §7.1 con datos ficticios: primera vista, misma visita, pausa de más de 30 minutos, procedencia externa, cambio de día y tope de 300.
9. **SQL a prueba de NULL:** insertar `clase='bot'` con `motivo` NULL, `clase='invalido'` con `motivo` NULL y `clase='lector'` con un motivo tiene que fallar por el CHECK en SQLite real.
10. **`waitUntil` real:** con `wrangler dev` y D1 local sobre el Worker compilado, un `POST /api/visita` responde 204 y la fila aparece en D1 después de la respuesta. Así se demuestra que `waitUntil` importado de `cloudflare:workers` funciona en un endpoint de Astro 7.
11. **`scheduled` compuesto:** la prueba verifica que `scheduledRum` recibe exactamente `(controller, env)`.
12. **Accesos:** `/admin/visitas/ajustes` y `/api/admin/visitas/*` responden 403 sin JWT de Access y dejan pasar con un JWT válido (claves generadas en la prueba, como en `tests/admin-access.test.ts`).
13. Además, los criterios comunes de la SDD §14.

## Prerrequisitos del propietario, antes del merge

1. Crear la base D1 `cuidatuperroviejo-visitas`. La sesión puede preparar el comando, pero no lo ejecuta sin autorización.
2. Aplicar `migrations-visitas` en remoto.
3. Guardar el secreto `VISITAS_OWNER_SECRET`, un valor aleatorio de 32 bytes o más, con «⌄ → Save». **Nunca** con «Add variable and deploy».

## Después del despliegue

1. El propietario entra en `/admin/visitas/ajustes` desde cada navegador que use (Safari y Chrome del iPhone y los de la laptop) y pulsa «No contar este navegador». Añade también la IP del wifi de casa.
2. Navega el sitio y comprueba que «Vistas tuyas excluidas hoy» sube.
3. Prueba pendiente: comprobar en el iPhone que la marca sigue activa a los 8 días (ITP).

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md`, `docs/visitas/decisiones.md` y `docs/visitas/relevos/fase-1-recoleccion.md`. Implementa la fase 1 en la rama `feature/visitas-fase-1` siguiendo la SDD al pie de la letra. Si algo de la SDD no encaja con el código real, no improvises: escribe una solicitud en `docs/visitas/cambios/` con la plantilla de `docs/visitas/cambios/README.md` y detente en ese punto. Toma como referencia `src/pages/api/affiliate-click.ts` y, para dispositivo y navegador, `src/lib/analytics.ts` del repositorio `Gunz-cop/linkzip.uk`. No ejecutes nada contra producción. Entrega un PR con las evidencias; audita Claude Code.
