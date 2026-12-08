import { generateAliExpressLink } from '../src/lib/affiliate/aliexpress.ts';

const [input, ...extra] = process.argv.slice(2);
try {
  if (!input || extra.length) throw new Error('Uso: node scripts/aliexpress-link.mjs "URL del producto"');
  const link = await generateAliExpressLink(input, {
    ALIEXPRESS_APP_KEY: process.env.ALIEXPRESS_APP_KEY,
    ALIEXPRESS_APP_SECRET: process.env.ALIEXPRESS_APP_SECRET,
    ALIEXPRESS_TRACKING_ID: process.env.ALIEXPRESS_TRACKING_ID,
  });
  console.log(link);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'No se pudo generar el enlace.');
  process.exitCode = 1;
}
