# Relevo · Fase 2: aviso de cookies y personas

- **SDD:** 1.1.2, §9 (sobre todo §9.1 a §9.5) y la regla de fases de §4.
- **Vía:** normal.
- **Implementa:** otra sesión. **Audita:** Claude Code. Quien implementa no audita.
- **Requisitos:** fases 1 y 3 fusionadas (hecho el 2026-12-09); SDD 1.1.2 auditada y verificada.

La fase 2 son tres PR. Este relevo encarga los dos primeros. El tercero (2b, modo `'tcf'`) necesita la SDD 1.2 (§9.6). **El PR A no implementa nada del modo `'tcf'`**, y el tipo de `AVISO_MODO` no lo admite (§13).

| PR | Rama | Base | Se fusiona |
| --- | --- | --- | --- |
| **A · núcleo** | `feature/visitas-fase-2` | `main` | Tras la auditoría y con autorización del propietario. Con `AVISO_MODO = null` no hay cambios públicos (§4) |
| **B · activación propia** | `feature/visitas-fase-2-activacion` | La rama A (PR apilado) | **Solo si AdSense rechaza**, con autorización. Se deja preparado y en borrador |

## PR A · núcleo

| Pieza | SDD |
| --- | --- |
| `AVISO_MODO: null \| 'propio'` (con `null`) y `CONSENTIMIENTO_VERSION = 1` en `config.ts` | §9.1, §13 |
| `AvisoCookies.astro` y `src/scripts/aviso-cookies.ts`: dos botones igual de visibles, una categoría, caso GPC, no modal, error visible si falla la llamada, ≤ 3 KB, sin `localStorage` | §9.2 |
| Enlace «Preferencias de cookies» en el pie | §9.2 |
| Renderizado condicionado: con `null`, nada de lo anterior llega al HTML | §4, §9.2 |
| `POST /api/consentimiento`: 404 con `null`, 403/413/400, cookies sin marca de tiempo, reemisión de `ctpv_vid` con el mismo valor, retirada con límite de ráfagas | §9.3 |
| `visitas.ts` lee `ctpv_consent` (formato y versión) para calcular `c` | §6 |
| `visita.ts`: `ctpv_vid` se ignora también si el día del evento es anterior a `AVISO_COOKIES_DESDE` | §7, paso 8 |
| Panel, única pieza: `estadoAviso` rotula como parcial el propio día de `AVISO_COOKIES_DESDE` | §11 |
| `docs/seguridad-aplicada.md`: endpoint y cookies nuevos, marcados «sin activar» | §14 |

**No toca:** el cargador de AdSense ni `<head>` (H9), las políticas, `AVISO_COOKIES_DESDE`, `migrations-visitas/`, `wrangler.jsonc`, `package*.json` ni el resto del panel. Las correcciones F1, I1, I2 e I3 de la auditoría del PR #206 ya están en producción: no se rehacen.

### Criterios de aceptación del PR A

Hay dos entornos de prueba, porque `/api/visita` no escribe en D1 si el host no es `cuidatuperroviejo.com` (§7, paso 2) y `wrangler dev` no arranca sin token:

- **Navegador:** Playwright contra `astro preview` en `http://localhost`, con una copia local de `config.ts` en `'propio'` que **no** se sube. Sirve para cookies, atributos, cuerpo del beacon, aviso, GPC, versión y foco. Chromium acepta cookies `Secure` en `http://localhost`; si no las guardara, se declara y se prueban los atributos sobre las cabeceras de respuesta.
- **Worker:** un arnés como `scripts/visitas/verificar-worker.mjs` (workerd con D1 local, sin bindings remotos), con peticiones con el host de producción y las cookies puestas a mano. Como el arnés usa el Worker compilado, se compila con la misma copia local de `config.ts` en `'propio'` (y con `AVISO_COOKIES_DESDE` fijado), que tampoco se sube. Sirve para la persona de punta a punta y la retirada en D1.

1. **Sin cambios públicos con `AVISO_MODO = null`** (lo que se fusiona): se comprueba la definición de §4 sobre `dist/` frente a una compilación de `main`, con un script que se adjunta al PR, y la prueba de H9 pasa sin cambios. `POST /api/consentimiento` responde 404 y no emite cookies.
2. **Navegador, modo `'propio'`:**
   - **antes de responder:** ninguna cookie del sitio, nada en `localStorage` y en `sessionStorage` solo lo que ya existía (`ctpv-assistant-v1-open`);
   - **al aceptar:** `ctpv_consent` = `v1.m1.p0`, legible por JavaScript, y `ctpv_vid` `HttpOnly`, con los atributos de §9.3; el siguiente beacon lleva `c = 'a'`;
   - **al rechazar:** solo `ctpv_consent` = `v1.m0.p0`; los beacons siguientes llevan `c = 'r'`;
   - **retirada desde el pie:** `ctpv_vid` desaparece y los beacons siguientes llevan `c = 'r'`;
   - **retirada con el endpoint caído:** el aviso sigue visible con el mensaje de error y los botones activos; tras reintentar con éxito, `ctpv_vid` desaparece;
   - **primera respuesta con el endpoint caído:** el aviso no se oculta y la navegación sigue (I-5);
   - **versión:** una `ctpv_consent` con `v0` o mal formada hace que el aviso vuelva a salir y que `c` sea `'n'`;
   - **GPC:** sin aviso y `c = 'g'`; tras aceptar desde el pie, `c = 'a'`.
3. **Endpoint**, con pruebas sobre SQLite o D1 local reales (§14): 403 sin mismo origen, 413 por bytes, 400 por forma, `Cache-Control: no-store`, `publicidad` ignorada (`p0`), reemisión del mismo `ctpv_vid`, `Max-Age=0` con una `ctpv_vid` mal formada sin escribir en D1, retirada en `batch`, límite de ráfagas con la clave `':consentimiento'` (204 sin escritura y su log), y log de fallo sin `vid`.
4. **Worker, de punta a punta:** con `AVISO_COOKIES_DESDE` fijado solo en la prueba, aceptar, enviar dos páginas vistas y comprobar `personas` y `eventos.vid`; retirar y comprobar que no queda ningún evento con ese `vid` ni fila en `personas` y que un resumen cerrado de prueba no cambia; y que un evento de un día anterior a `AVISO_COOKIES_DESDE` ignora `ctpv_vid`.
5. **Panel:** prueba de `estadoAviso` con el propio día de `AVISO_COOKIES_DESDE` → «parcial: aviso activo desde …».
6. **Aviso:** accesible por teclado, foco visible, foco devuelto al responder, nombre accesible; sin desbordar a 390 px; sin tapar el botón de opiniones ni el del asistente. Capturas a 390 px y escritorio, claro y oscuro, en el modo `'propio'` local.
7. **Tamaños:** `aviso-cookies.ts` ≤ 3 KB y `visitas.ts` ≤ 2 KB, minificados sin comprimir.
8. Ningún script en línea nuevo y los criterios comunes de §14.

## PR B · activación propia (preparado, no se fusiona sin rechazo)

| Pieza | SDD |
| --- | --- |
| `AVISO_MODO = 'propio'` | §9.1 |
| `AVISO_COOKIES_DESDE` con el día previsto del merge, que se actualiza si el merge cambia de día | §11 |
| **Borrar** la línea del cargador (no condicionarla) y añadir la metaetiqueta `google-adsense-account`; `ads.txt` sin cambios | §9.4 |
| H9: nueva condición, su prueba sobre `dist/` y el registro de seguridad | §9.4 |
| Políticas del modo `'propio'` | §9.5 |

### Criterios de aceptación del PR B

1. Ningún HTML de `dist/` contiene `adsbygoogle.js`; todos llevan la metaetiqueta; `ads.txt` idéntico.
2. Se repiten contra la compilación del PR los criterios 2 y 6 del PR A, ya sin copia local.
3. Las políticas dicen lo que hace el sitio en este modo (§9.5) y no prometen anuncios.
4. El PR queda en **borrador**, con el aviso «No fusionar salvo rechazo de AdSense y autorización del propietario» al principio del cuerpo.

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md` (versión 1.1.2, sobre todo §4, §6, §7, §9, §11 y §14), `docs/visitas/decisiones.md` y `docs/visitas/relevos/fase-2-aviso-personas.md`. La investigación I1 y su verificación aún no están en `main`: léelas con `git show bb5b47c:docs/visitas/investigacion-adsense.md` y `git show 1eefa2d:docs/visitas/auditorias/2026-12-09-verificacion-pr-207-fase-0b.md` (ramas `origin/investigacion/visitas-adsense` y `origin/auditoria/visitas-adsense-pr-207`). Implementa el PR A (núcleo) en la rama `feature/visitas-fase-2` desde `main` y, cuando esté listo, el PR B (activación propia) en `feature/visitas-fase-2-activacion`, apilado sobre A y en borrador. El PR A se entrega con `AVISO_MODO = null` y sin nada del modo `'tcf'`. No toques el cargador de AdSense en A, ni migraciones, `wrangler.jsonc` o `package*.json`. No envíes beacons ni consentimientos a producción. Sin cifras reales de audiencia (I-7). Si la SDD no encaja, escribe una solicitud en `docs/visitas/cambios/` y detente en ese punto. No fusiones nada: audita Claude Code y el propietario autoriza. Al terminar cada PR, escribe en su cuerpo la línea `LISTO PARA AUDITORÍA` (el orquestador la vigila).
