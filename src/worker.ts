import { scheduled as scheduledRum } from './lib/admin/audience-archive';
import { handle as astroHandler } from '@astrojs/cloudflare/handler';
import { createAgentContentWorker } from './lib/agent-content/runtime';
import { createAgentApiWorker } from './lib/agent-api/runtime';
import { createAgentMcpWorker } from './lib/agent-mcp/runtime';
import { visitasCron } from './lib/visitas/cron';
import { crearScheduled } from './lib/visitas/scheduled';
import { purgeOldQuestions } from './lib/assistant/metrics';

const fetch = createAgentMcpWorker(createAgentApiWorker(createAgentContentWorker(astroHandler)));

// scheduledRum recibe exactamente (controller, env). Nunca ctx: el tercer parámetro de
// runArchiveSchedule es un transport, y ctx lo rompería sin error visible.
const scheduledVisitas = crearScheduled<Env>({ rum: scheduledRum, visitas: visitasCron });

// Borrado diario del texto de las consultas del asistente a los 180 días (política de
// privacidad). Va aparte del `scheduled` de la SDD de visitas: un fallo de uno no frena al otro.
const scheduled = async (controller: ScheduledController, env: Env): Promise<void> => {
  const resultados = await Promise.allSettled([scheduledVisitas(controller, env), purgeOldQuestions(env.CONTACT_DB)]);
  const fallo = resultados[1];
  if (fallo.status === 'rejected') {
    const error = fallo.reason instanceof Error ? fallo.reason.message : String(fallo.reason);
    console.error(JSON.stringify({ event: 'scheduled_task_failed', task: 'assistant_questions_purge', error: error.slice(0, 300) }));
  }
};

export default { fetch, scheduled };
