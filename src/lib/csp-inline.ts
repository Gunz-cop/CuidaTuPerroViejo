// Ayudas para estilos en línea que Astro no procesa (`is:inline`) y por tanto
// no hashea solo. El texto se define como cadena, se emite con `set:html` tal
// cual y se registra su hash SHA-256 en la CSP de la página que lo usa.

type AstroCsp = { insertStyleHash: (hash: `sha256-${string}`) => void } | undefined;

async function sha256Base64(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  let binary = '';
  for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** Registra el hash de un `<style>` en línea. Devuelve el mismo texto para emitirlo. */
export async function allowInlineStyle(csp: AstroCsp, css: string): Promise<string> {
  csp?.insertStyleHash(`sha256-${await sha256Base64(css)}`);
  return css;
}
