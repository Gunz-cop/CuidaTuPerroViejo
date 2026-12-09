import { CONSENTIMIENTO_VERSION } from './version-consentimiento';

/**
 * Cookie `ctpv_consent` (SDD §9.3): `v<versión>.m<0|1>.p<0|1>`, sin marca de tiempo ni
 * identificador. La comparten el aviso (`aviso-cookies.ts`) y el endpoint, así que no
 * importa nada del servidor. `visitas.ts` lleva su propia copia del lector, sin
 * importaciones, con una prueba de paridad (`tests/visitas-consentimiento.test.ts`).
 */
export const COOKIE_CONSENT = 'ctpv_consent';

export interface Eleccion { m: 0 | 1; p: 0 | 1 }

const FORMATO = /^v(\d{1,4})\.m([01])\.p([01])$/;

/** Valor de la cookie para una elección, con la versión vigente. */
export const valorConsentimiento = ({ m, p }: Eleccion): string => `v${CONSENTIMIENTO_VERSION}.m${m}.p${p}`;

/**
 * Elección guardada en una cabecera `Cookie` o en `document.cookie`. Un formato inválido o
 * una versión anterior a `CONSENTIMIENTO_VERSION` cuentan como ausentes (SDD §6, paso 1).
 */
export function leerEleccion(cookies: string | null | undefined): Eleccion | null {
  if (!cookies) return null;
  for (const parte of cookies.split(';')) {
    const igual = parte.indexOf('=');
    if (igual < 0 || parte.slice(0, igual).trim() !== COOKIE_CONSENT) continue;
    const f = FORMATO.exec(parte.slice(igual + 1).trim());
    if (!f || Number(f[1]) < CONSENTIMIENTO_VERSION) return null;
    return { m: f[2] === '1' ? 1 : 0, p: f[3] === '1' ? 1 : 0 };
  }
  return null;
}
