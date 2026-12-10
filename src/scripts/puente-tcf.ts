import { leerEleccion } from '../lib/visitas/consentimiento-cookie';

/**
 * Puente del modo `'tcf'` (SDD 1.2.4 §9.6) entre la CMP de Google, el aviso propio, el cargador
 * de AdSense y `POST /api/consentimiento`. Solo llega al HTML con `AVISO_MODO = 'tcf'`.
 *
 * - **Región:** la decide la CMP de Google con `gdprApplies` (`ping` y `addEventListener`,
 *   versión `2.2`, desde `CONSENT_API_READY`). Plazo de 5 s; si llega tarde, manda igual.
 * - **Anuncios:** la línea de pausa de `BaseLayout.astro` los deja pausados. El puente los
 *   reanuda una sola vez por página (`pauseAdRequests = 0`), con `requestNonPersonalizedAds = 1`
 *   si fuera del EEE se rechazó la publicidad, y nunca vuelve a pausar.
 * - **Aviso propio:** no se enlaza con él por importaciones, solo con dos eventos del DOM en
 *   `document`: `ctpv:mostrar-aviso` (lo emite el puente) y `ctpv:consentimiento` (lo emite el
 *   aviso tras un 204). En el EEE oculta `#aviso-cookies` si sigue sin responder.
 * - **«Preferencias de cookies»:** lo atiende solo el puente. En el EEE, `showRevocationMessage()`;
 *   fuera o sin región, el aviso propio.
 *
 * No escribe cookies ni usa `localStorage` o `sessionStorage`: solo lee `ctpv_consent` y
 * `navigator.globalPrivacyControl`. Si la CMP o el cargador fallan, la navegación sigue (I-5)
 * y las peticiones de anuncio quedan pausadas.
 */

type Consentimientos = { consents?: Record<number, boolean> };
export interface TcData {
  gdprApplies?: boolean;
  eventStatus?: string;
  tcString?: string;
  publisher?: Consentimientos;
  purpose?: Consentimientos;
  vendor?: Consentimientos;
}
export type TcfApi = (comando: string, version: number, cb: (datos: TcData, ok: boolean) => void) => void;
export interface VentanaPuente {
  document: Document;
  navigator: Navigator;
  fetch: typeof fetch;
  __tcfapi?: TcfApi;
  googlefc?: { callbackQueue?: unknown[]; showRevocationMessage?: () => void };
  adsbygoogle?: unknown;
}

export const PLAZO_REGION_MS = 5000;
export const REINTENTO_MS = 3000;
/** Plazo de cada `POST`, como el del aviso (SDD 1.2.4 §9.6 y §9.2). Agotado, cuenta como fallo. */
export const PLAZO_POST_MS = 10000;
export const SONDEO_MS = 250;
export const SONDEO_MAX_MS = 10000;
/** Google, en la Global Vendor List de la IAB. */
export const PROVEEDOR_GOOGLE = 755;

export function iniciarPuente(w: VentanaPuente): void {
  const d = w.document;
  let region: boolean | null = null;
  let reanudado = false;
  let vioMensaje = false;
  let revoco = false;
  let revocoSolo = false;
  let respondioAviso = false;
  let posteado = false;
  let ultimoTc: string | undefined;

  const eleccion = () => {
    try {
      return leerEleccion(d.cookie);
    } catch {
      return null;
    }
  };
  const gpc = () => (w.navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  /** «Reanudar» o, con `npa`, «No personalizados» (C4): una sola vez por página. */
  const reanudar = (npa?: boolean) => {
    if (reanudado) return;
    reanudado = true;
    const a = (w.adsbygoogle = w.adsbygoogle || []) as Record<string, number>;
    if (npa) a.requestNonPersonalizedAds = 1;
    a.pauseAdRequests = 0;
  };
  const mostrarAviso = (desde?: Element) => d.dispatchEvent(new CustomEvent('ctpv:mostrar-aviso', { detail: desde }));

  /** Fuera del EEE: la cookie vigente decide; sin ella, el aviso propio, salvo con GPC. */
  const fuera = () => {
    const e = eleccion();
    if (e) reanudar(!e.p);
    else if (!gpc()) mostrarAviso();
  };

  const fijarRegion = (v: unknown) => {
    if (typeof v !== 'boolean' || region !== null) return;
    region = v;
    if (!v) return fuera();
    // EEE: manda el mensaje de Google. El aviso propio sin responder se oculta.
    const aviso = d.getElementById('aviso-cookies');
    if (aviso && !respondioAviso) aviso.hidden = true;
  };

  /** Un `POST` por respuesta y página, con un reintento a los 3 s. */
  const guardar = (t: TcData) => {
    if (posteado && t.tcString === ultimoTc) return;
    posteado = true;
    ultimoTc = t.tcString;
    const si = (o: Consentimientos | undefined, n: number) => o?.consents?.[n] === true;
    const body = JSON.stringify({
      v: 1,
      medicion: [1, 8, 9].every((n) => si(t.publisher, n)),
      publicidad: si(t.purpose, 1) && si(t.vendor, PROVEEDOR_GOOGLE),
    });
    const enviar = async () => {
      const control = new AbortController();
      const espera = setTimeout(() => control.abort(), PLAZO_POST_MS);
      try {
        const r = await w.fetch('/api/consentimiento', { method: 'POST', headers: { 'content-type': 'application/json' }, body, credentials: 'same-origin', signal: control.signal });
        if (r.status !== 204) throw new Error();
      } finally {
        clearTimeout(espera);
      }
    };
    enviar().catch(() => setTimeout(() => enviar().catch(() => {}), REINTENTO_MS));
  };

  const escuchar = (api: TcfApi) =>
    api('addEventListener', 2.2, (t, ok) => {
      if (!ok || !t) return;
      fijarRegion(t.gdprApplies);
      if (region !== true) return;
      const estado = t.eventStatus;
      if (estado === 'cmpuishown') vioMensaje = true;
      else if (estado === 'useractioncomplete') {
        reanudar();
        if (vioMensaje || revoco || !eleccion()) guardar(t);
      } else if (estado === 'tcloaded') {
        // Con GPC, la cadena TC guardada es una respuesta explícita anterior (asimetría aceptada).
        if (eleccion() || gpc()) reanudar();
        else if (!revocoSolo) {
          revocoSolo = true;
          revocar();
        }
      }
    });

  /**
   * `showRevocationMessage()` encolado (P4, C3). Google recarga su script: si `__tcfapi` cambia
   * en los 10 s siguientes, se registra otra escucha, sin quitar la anterior (C9).
   */
  const revocar = () => {
    revoco = true;
    cola().push(() => {
      const previa = w.__tcfapi;
      w.googlefc?.showRevocationMessage?.();
      let pasado = 0;
      const id = setInterval(() => {
        pasado += SONDEO_MS;
        const api = w.__tcfapi;
        if (typeof api === 'function' && api !== previa) {
          clearInterval(id);
          escuchar(api);
        } else if (pasado >= SONDEO_MAX_MS) clearInterval(id);
      }, SONDEO_MS);
    });
  };

  const cola = () => {
    const fc = (w.googlefc = w.googlefc || {});
    return (fc.callbackQueue = fc.callbackQueue || []);
  };

  cola().push({
    CONSENT_API_READY: () => {
      const api = w.__tcfapi;
      if (typeof api !== 'function') return;
      // Por separado: si una llamada falla, la otra sigue (I-5).
      try {
        api('ping', 2.2, (p) => fijarRegion(p?.gdprApplies));
      } catch {}
      try {
        escuchar(api);
      } catch {}
    },
  });

  setTimeout(() => {
    if (region === null && !eleccion() && !gpc()) mostrarAviso();
  }, PLAZO_REGION_MS);

  d.addEventListener('ctpv:consentimiento', (ev) => {
    respondioAviso = true;
    if (region === false) reanudar(!(ev as CustomEvent<{ publicidad?: boolean }>).detail?.publicidad);
  });

  d.querySelectorAll('[data-preferencias-cookies]').forEach((boton) => {
    boton.addEventListener('click', () => (region === true ? revocar() : mostrarAviso(boton)));
  });
}

if (typeof window !== 'undefined') iniciarPuente(window as unknown as VentanaPuente);
