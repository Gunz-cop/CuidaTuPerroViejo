# 0001 · Borrado de las consultas del asistente en el cron diario

- Fase: fuera de las fases del contador (afecta al `scheduled` compuesto)
- Sección de la SDD: §10
- Estado: aceptada (2026-12-19)

## Qué dice la SDD
§10: «`src/worker.ts` exporta un `scheduled` compuesto: […] `Promise.allSettled([scheduledRum(controller, env), visitasCron(env, controller.scheduledTime)])`. Cada tarea registra su fallo por separado. El cron sigue siendo `0 8 * * *` (02:00 local).»

## Qué se encontró
- La política de privacidad (`src/pages/politica-de-privacidad.astro`) dice que el texto de las consultas al asistente se elimina a los 180 días.
- El borrado solo corría al azar, en el 2 % de las consultas (`src/lib/assistant/metrics.ts`, `if (Math.random() < 0.02)` dentro de `recordInteraction`). Sin tráfico en el asistente, no se borra nada y la promesa de la política no se cumple.
- El propietario dio su sí el 2026-12-19 para corregirlo en un PR aparte.

## Propuesta
Añadir una tercera tarea al cron diario, **sin tocar** `crearScheduled` ni la línea `crearScheduled<Env>({ rum: scheduledRum, visitas: visitasCron })` que prueba `tests/visitas-cron.test.ts`:

- `src/worker.ts` envuelve el `scheduled` de la SDD y ejecuta en paralelo `purgeOldQuestions(env.CONTACT_DB)` con `Promise.allSettled`. Su fallo se registra aparte (`scheduled_task_failed`, `task: assistant_questions_purge`).
- `purgeOldQuestions` (en `src/lib/assistant/metrics.ts`) hace el mismo `UPDATE … SET question = NULL` que ya existía, sin azar, y registra `assistant_questions_purged`.
- Se quita el borrado al azar de `recordInteraction`.

## Efecto
- **Visitas:** ninguno. La tarea usa `CONTACT_DB`, no `VISITAS_DB`, y no comparte estado con `visitasCron`. Un fallo de una no frena a la otra.
- **Fase 4:** cuando se retire `scheduledRum`, esta tarea debe seguir en el `scheduled`.
- **Coste:** una sentencia diaria en D1.
- **Privacidad:** mejora; la política pasa a cumplirse aunque nadie use el asistente.

---

## Resolución del dueño de la SDD
2026-12-19. Consulta al propietario, por tocar la privacidad: el propietario la aprobó por escrito ese día («el 230 hazlo») y pidió publicarla antes de la solicitud de AdSense. Aceptada. La SDD sube a la 1.2.5 con el párrafo nuevo en §10 y su fila en el historial. La redactó la sesión que implementó el cambio, con el sí del propietario; la sesión dueña de la SDD puede revisarla.
