const endpoint = 'https://api-sg.aliexpress.com/sync';
const productHosts = new Set(['aliexpress.com', 'www.aliexpress.com', 'es.aliexpress.com']);
const variableNames = ['ALIEXPRESS_APP_KEY', 'ALIEXPRESS_APP_SECRET', 'ALIEXPRESS_TRACKING_ID'] as const;

export type AliExpressBindings = Partial<Record<typeof variableNames[number], string>>;

function productUrl(value: string): string {
  const url = value.length <= 4096 ? URL.parse(value.trim()) : null;
  if (!url || url.protocol !== 'https:' || url.port || url.username || url.password ||
      !productHosts.has(url.hostname) || !/^\/item\/\d+\.html$/.test(url.pathname)) {
    throw new Error('Pega una URL HTTPS directa de una ficha de AliExpress (/item/ID.html).');
  }
  return url.origin + url.pathname;
}

type LinkResponse = {
  code?: string;
  error_response?: unknown;
  aliexpress_affiliate_link_generate_response?: {
    resp_result?: {
      resp_code?: number | string;
      result?: { promotion_links?: { promotion_link?: Array<{ promotion_link?: string }> } };
    };
  };
};

export async function generateAliExpressLink(input: string, env: AliExpressBindings): Promise<string> {
  const source = productUrl(input);
  const missing = variableNames.filter((name) => !env[name]?.trim());
  if (missing.length) throw new Error('Falta configurar ' + missing.join(', ') + '.');

  const params = new URLSearchParams({
    app_key: env.ALIEXPRESS_APP_KEY!.trim(),
    method: 'aliexpress.affiliate.link.generate',
    timestamp: String(Date.now()),
    sign_method: 'sha256',
    promotion_link_type: '0',
    source_values: source,
    tracking_id: env.ALIEXPRESS_TRACKING_ID!.trim(),
  });
  params.sort();
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(env.ALIEXPRESS_APP_SECRET!.trim()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'],
  );
  const signingInput = Array.from(params, ([name, value]) => name + value).join('');
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode(signingInput));
  const signature = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  params.set('sign', signature.toUpperCase());

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      body: params,
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    throw new Error('No se pudo conectar con AliExpress o la solicitud agotó el tiempo de espera.');
  }
  if (!response.ok) throw new Error('AliExpress rechazó la solicitud (HTTP ' + response.status + ').');

  let data: LinkResponse | null;
  try {
    data = await response.json() as LinkResponse | null;
  } catch {
    throw new Error('AliExpress devolvió una respuesta que no se pudo leer.');
  }
  const result = data?.aliexpress_affiliate_link_generate_response?.resp_result;
  if (data?.error_response || (data?.code != null && String(data.code) !== '0') ||
      (result?.resp_code != null && String(result.resp_code) !== '200')) {
    throw new Error('AliExpress rechazó la solicitud. Revisa el estado de la app, el permiso del método y el Tracking ID.');
  }

  const links = result?.result?.promotion_links?.promotion_link;
  const link = Array.isArray(links) ? links[0]?.promotion_link : undefined;
  const url = typeof link === 'string' ? URL.parse(link) : null;
  if (!link || !url || url.protocol !== 'https:' || url.hostname !== 's.click.aliexpress.com' ||
      url.port || url.username || url.password || !/^\/e\/[^/]+\/?$/.test(url.pathname)) {
    throw new Error('AliExpress no devolvió un enlace promocional HTTPS válido.');
  }
  return link;
}
