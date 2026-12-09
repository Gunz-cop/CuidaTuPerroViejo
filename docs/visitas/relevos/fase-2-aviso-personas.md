# Relevo · Fase 2: aviso de cookies y personas

- **SDD:** 1.1, §9 (sobre todo §9.1 y la regla de fases de §4).
- **Vía:** normal.
- **Implementa:** otra sesión. **Audita:** Claude Code. Quien implementa no audita.
- **Requisitos:** fases 1 y 3 fusionadas (hecho el 2026-12-09); SDD 1.1 auditada.

La fase 2 son tres PR. Este relevo encarga los dos primeros. El tercero (2b, modo `'tcf'`) espera a la aprobación de AdSense y a la SDD 1.2.

| PR | Rama | Base | Se fusiona |
| --- | --- | --- | --- |
| **A · núcleo** | `feature/visitas-fase-2` | `main` | Tras la auditoría y con autorización del propietario. Con `AVISO_MODO = null` no cambia el HTML público |
| **B · activación propia** | `feature/visitas-fase-2-activacion` | La rama A (PR apilado) | **Solo si AdSense rechaza**, con autorización. Se deja preparado y en borrador |

## PR A · núcleo

| Pieza | SDD |
| --- | --- |
| `AVISO_MODO` (con `null`) y `CONSENTIMIENTO_VERSION = 1` en `config.ts` | §9.1, §13 |
| `AvisoCookies.astro` y `src/scripts/aviso-cookies.ts`: dos botones igual de visibles, caso GPC, no modal, ≤ 3 KB, sin `localStorage` | §9.2 |
| Enlace «Preferencias de cookies» en el pie | §9.2 |
| Renderizado condicionado: con `null`, nada de lo anterior llega al HTML | §9.2 |
| `POST /api/consentimiento`: 404 con `null`, 403/413/400, cookies, reemisión de `ctpv_vid` con el mismo valor, retirada | §9.3 |
| `visitas.ts` lee `ctpv_consent` (formato y versión) para calcular `c` | §6 |
| Panel: F1 de la auditoría del PR #206 (tabla mensual de personas con «parcial: aviso activo desde …»). Recomendados: I1, I2 e I3 de esa auditoría | §11 |
| `docs/seguridad-aplicada.md`: endpoint y cookies nuevos, marcados «sin activar» | §14 |

**No toca:** el cargador de AdSense (H9), las políticas, `AVISO_COOKIES_DESDE`, `migrations-visitas/`, `wrangler.jsonc` ni `package*.json`.

### Criterios de aceptación del PR A

1. **Con `AVISO_MODO = null`** (lo que se fusiona):
   - ninguna página de `dist/` contiene el aviso, su script ni el enlace del pie. Se adjunta la comparación de `dist/` frente a `main` y se explica cada diferencia;
   - la prueba de H9 pasa sin cambios;
   - `POST /api/consentimiento` responde 404 y no emite cookies.
2. **Con `AVISO_MODO = 'propio'`** en una compilación local, sin fusionar ese valor (Playwright contra `astro preview` o `wrangler dev`):
   - **antes de responder:** ninguna cookie del sitio, nada en `localStorage` ni en `sessionStorage` salvo lo que ya existía (`ctpv-assistant-v1-open`);
   - **al aceptar:** `ctpv_consent` legible por JavaScript y `ctpv_vid` `HttpOnly`, con los atributos de §9.3; el siguiente beacon lleva `c = 'a'`;
   - **al rechazar:** solo `ctpv_consent` con `m0`; los beacons siguientes llevan `c = 'r'`;
   - **retirada:** `ctpv_vid` desaparece; en D1 local no queda ningún evento con ese `vid` ni fila en `personas`; un resumen cerrado de prueba no cambia;
   - **reaceptación:** con una `ctpv_vid` previa válida se reemite el mismo valor;
   - **versión:** una `ctpv_consent` con `v0` o mal formada hace que el aviso vuelva a salir y que `c` sea `'n'`;
   - **GPC:** sin aviso y `c = 'g'`; tras aceptar desde el pie, `c = 'a'`;
   - **fallo del endpoint:** el aviso se oculta y la navegación sigue (I-5).
3. **Endpoint**, con pruebas sobre SQLite o D1 local reales (§14): 403 sin mismo origen, 413 por bytes, 400 por forma, `Cache-Control: no-store`, `publicidad` ignorada en `'propio'` (`p0`), retirada en `batch` y su log de fallo sin `vid`.
4. **Persona de punta a punta** en D1 local: aceptar, navegar dos páginas y comprobar `personas` y `eventos.vid`, con `AVISO_COOKIES_DESDE` fijado solo en la prueba (el endpoint ignora `ctpv_vid` mientras sea `null`).
5. **Aviso:** accesible por teclado, foco visible, foco devuelto al responder, nombre accesible; sin desbordar a 390 px; sin tapar el botón de opiniones ni el del asistente. Capturas a 390 px y escritorio, claro y oscuro, con el modo `'propio'` en local.
6. **Tamaños:** `aviso-cookies.ts` ≤ 3 KB y `visitas.ts` ≤ 2 KB, minificados sin comprimir.
7. Ningún script en línea nuevo y los criterios comunes de §14.

## PR B · activación propia (preparado, no se fusiona sin rechazo)

| Pieza | SDD |
| --- | --- |
| `AVISO_MODO = 'propio'` | §9.1 |
| `AVISO_COOKIES_DESDE` con el día previsto del merge, que se actualiza si el merge cambia de día | §11 |
| Retirar la etiqueta del cargador y añadir la metaetiqueta `google-adsense-account`; `ads.txt` sin cambios | §9.4 |
| H9: nueva condición, su prueba y el registro de seguridad | §9.4 |
| Políticas del modo `'propio'` | §9.5 |

### Criterios de aceptación del PR B

1. Ninguna página contiene `adsbygoogle.js`; todas llevan la metaetiqueta; `ads.txt` idéntico.
2. Se repiten contra la compilación del PR los criterios 2 y 5 del PR A.
3. Las políticas dicen lo que hace el sitio en este modo (§9.5) y no prometen anuncios.
4. El PR queda en **borrador**, con el aviso «No fusionar salvo rechazo de AdSense y autorización del propietario» al principio del cuerpo.

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md` (versión 1.1, sobre todo §6, §9, §11 y §14), `docs/visitas/decisiones.md` (P11), `docs/visitas/investigacion-adsense.md` (si aún no está en `main`, léelo de la rama `origin/investigacion/visitas-adsense`, PR #207) y `docs/visitas/relevos/fase-2-aviso-personas.md`. Implementa el PR A (núcleo) en la rama `feature/visitas-fase-2` desde `main` y, cuando esté listo, el PR B (activación propia) en `feature/visitas-fase-2-activacion` apilado sobre A y en borrador. El PR A se entrega con `AVISO_MODO = null`. No toques el cargador de AdSense en A, ni migraciones, `wrangler.jsonc` o `package*.json`. No envíes beacons ni consentimientos a producción. Sin cifras reales de audiencia (I-7). Si la SDD no encaja, escribe una solicitud en `docs/visitas/cambios/` y detente en ese punto. No fusiones nada: audita Claude Code y el propietario autoriza.
