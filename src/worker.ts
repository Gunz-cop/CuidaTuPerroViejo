import { scheduled as scheduledRum } from './lib/admin/audience-archive';
import { handle as astroHandler } from '@astrojs/cloudflare/handler';
import { createAgentContentWorker } from './lib/agent-content/runtime';
import { createAgentApiWorker } from './lib/agent-api/runtime';
import { createAgentMcpWorker } from './lib/agent-mcp/runtime';
import { visitasCron } from './lib/visitas/cron';
import { crearScheduled } from './lib/visitas/scheduled';

const fetch = createAgentMcpWorker(createAgentApiWorker(createAgentContentWorker(astroHandler)));

// scheduledRum recibe exactamente (controller, env). Nunca ctx: el tercer parámetro de
// runArchiveSchedule es un transport, y ctx lo rompería sin error visible.
const scheduled = crearScheduled<Env>({ rum: scheduledRum, visitas: visitasCron });

export default { fetch, scheduled };
