/**
 * `scheduled` compuesto (SDD §10): el archivo de Cloudflare RUM y `visitasCron` corren
 * en paralelo y cada uno registra su fallo por separado. Tras la fase 4 solo quedará
 * `visitasCron`.
 */

type Controlador = Pick<ScheduledController, 'scheduledTime'>;

export interface TareasProgramadas<E> {
  /** Recibe exactamente `(controller, env)`. Nunca `ctx`: el tercer parámetro de `runArchiveSchedule` es un transport. */
  rum: (controller: Controlador, env: E) => Promise<unknown>;
  visitas: (env: E, scheduledTime: number) => Promise<unknown>;
}

export function crearScheduled<E>(tareas: TareasProgramadas<E>) {
  return async (controller: Controlador, env: E): Promise<void> => {
    const resultados = await Promise.allSettled([
      tareas.rum(controller, env),
      tareas.visitas(env, controller.scheduledTime),
    ]);
    const nombres = ['audience_archive', 'visitas_cron'];
    resultados.forEach((resultado, i) => {
      if (resultado.status === 'rejected') {
        const error = resultado.reason instanceof Error ? resultado.reason.message : String(resultado.reason);
        console.error(JSON.stringify({ event: 'scheduled_task_failed', task: nombres[i], error: error.slice(0, 300) }));
      }
    });
  };
}
