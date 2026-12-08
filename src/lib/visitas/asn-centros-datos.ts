/**
 * Sistemas autónomos de centros de datos y nubes (P7, T6). Una vista que llega desde
 * uno de ellos se guarda como `bot` con motivo `centro_datos`.
 *
 * Excluye a propósito Akamai, Cloudflare y Fastly: por esas redes sale iCloud
 * Private Relay y descartarlas quitaría lectores reales (T6).
 *
 * Cada número se confirmó el 2026-12-08 contra el registro público de PeeringDB
 * (`https://www.peeringdb.com/api/net?asn=N`). Los cambios los revisa el dueño de
 * la SDD.
 */
export const ASN_CENTROS_DATOS: ReadonlyMap<number, string> = new Map([
  [16509, 'Amazon (AWS)'],
  [14618, 'Amazon (AWS)'],
  [15169, 'Google'],
  [396982, 'Google Cloud'],
  [8075, 'Microsoft'],
  [14061, 'DigitalOcean'],
  [24940, 'Hetzner'],
  [16276, 'OVHcloud'],
  [63949, 'Linode (Akamai Cloud)'],
  [31898, 'Oracle Cloud'],
  [20473, 'Vultr (The Constant Company)'],
  [51167, 'Contabo'],
  [45102, 'Alibaba Cloud'],
  [132203, 'Tencent Cloud'],
  [12876, 'Scaleway'],
  [60781, 'Leaseweb'],
]);

/** `request.cf.asn` es un número; cualquier otro valor no se considera centro de datos. */
export const esCentroDatos = (asn: unknown): boolean =>
  typeof asn === 'number' && Number.isInteger(asn) && ASN_CENTROS_DATOS.has(asn);
