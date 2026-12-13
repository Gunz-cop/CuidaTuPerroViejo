# Relevo · Fase 2b: modo `'tcf'` (mensaje de Google en el EEE)

- **SDD:** 1.2.3, §9.6 (vinculante), con §4, §6, §9.2, §9.3, §9.5, §13 y §14.
- **Decisiones:** P12, P13 y sus interpretaciones ratificadas el 2026-12-10 (`docs/visitas/decisiones.md`).
- **Evidencia:** `docs/visitas/investigacion-adsense.md` (I1) y `docs/visitas/investigacion-adsense-vf1.md` (V-F1).
- **Vía:** normal.
- **Implementa:** otra sesión. **Audita:** Claude Code. Quien implementa no audita.
- **Rama:** `feature/visitas-fase-2b`, desde `main`. No depende del PR B (#212), que es la rama del rechazo: los dos tocan `BaseLayout.astro` y las políticas, y solo uno de los dos llegará a fusionarse tras el veredicto en curso.
- **PR:** en **borrador**, con el aviso «No fusionar salvo aprobación de AdSense, requisitos de la SDD §9.6 y autorización del propietario» al principio del cuerpo.

## Piezas

| Pieza | SDD |
| --- | --- |
| `AVISO_MODO: null \| 'propio' \| 'tcf'`, con el valor `'tcf'`; `CONSENTIMIENTO_VERSION = 2` y la copia de `visitas.ts`; `CMP_ETIQUETA_PROPIA = false` con su marcador; `AVISO_COOKIES_DESDE` con el día previsto del merge | §9.6 «Versión y fecha», §11, §13 |
| Línea de pausa inmediatamente antes del cargador, que no cambia | §9.6 «Cargador» |
| `src/scripts/puente-tcf.ts`: región con `CONSENT_API_READY`, `ping` y `addEventListener` (versión `2.2`), plazo de 5 s, región tardía, tabla de estados, reglas del `POST`, reintento, nueva escucha tras `showRevocationMessage()`, «Preferencias» | §9.6 «Región», «Estados», «Cuándo se llama», «Otras reglas» |
| Excepción de `assetsInlineLimit` ampliada al puente (leer antes `docs/migracion-stack/README.md`) y prueba de que no queda en línea | §9.6 «Piezas» |
| Aviso propio con dos categorías, sin mostrarse solo, sin enlazar «Preferencias», con los eventos `ctpv:mostrar-aviso` y `ctpv:consentimiento` | §9.6 «Aviso propio en el modo `'tcf'`» |
| Endpoint: `publicidad` tal como llega con `'tcf'` | §9.3, §9.6 «Endpoint» |
| H9: prueba sobre `dist/`, cabecera Report-Only presente con el hash de la línea de pausa, los dos valores de `CMP_ETIQUETA_PROPIA`, y registro de seguridad | §9.6 «H9» |
| Políticas del modo `'tcf'` | §9.5 |

## Criterios de aceptación

1. Los comunes de §14.
2. Pruebas del puente con `__tcfapi` y `googlefc` simulados: todas las filas de la tabla, el plazo, la región tardía con `true` y `false`, el `useractioncomplete` repetido al registrarse con y sin cookie vigente, el reintento, la nueva escucha tras `showRevocationMessage()` y los dos eventos del DOM.
3. **C4 y C5**, hechas por la sesión implementadora sobre una compilación local, como en V-F1, con todo `/api/*` cortado. Resultados en el PR, sin valores de cookies ni identificadores.
4. Capturas del aviso de dos categorías a 390 px y en escritorio, claro y oscuro, con datos ficticios (I-7).
5. **Entregables para el propietario**, en el PR o en `docs/visitas/`:
   - el script de Playwright del entorno de prueba de §9.6. Inserta en el documento de producción la línea de pausa, el HTML del aviso, el botón «Preferencias de cookies» y los scripts compilados, que sirve desde `dist/` con `route.fulfill`. Bloquea todo `cuidatuperroviejo.com/api/*` y `*cloudflareinsights.com*`, anota los cuerpos de `POST /api/consentimiento` bloqueados y crea la cookie `ctpv_consent` a mano;
   - la misma prueba sin instalar nada, paso a paso, con «Local overrides» (scripts compilados pegados en línea) y «Network request blocking» de las DevTools de Chrome;
   - la lista de comprobación de C1, C2, C3, C6, C7, C8 y C9, y de C1-B por si hace falta. Exige una conexión real del EEE (VPN) para las condiciones europeas. Deja la vista previa `?fc=alwaysshow&fctype=gdpr` solo para ensayar. Pide confirmar que `/api/visita` sale bloqueado, y recuerda no pulsar anuncios.
6. Ningún envío a producción durante la implementación: ni beacons, ni consentimientos, ni la prueba del punto 5 (esa la ejecuta el propietario tras la aprobación).
7. El PR declara lo que queda sin verificar hasta la aprobación: C1, C2, C3, C6, C7, C8, C9 y C1-B.

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md` (versión 1.2.3; sobre todo §9.6, y §4, §6, §9.2, §9.3, §9.5, §11, §13 y §14), `docs/visitas/decisiones.md`, `docs/visitas/investigacion-adsense-vf1.md` y `docs/visitas/relevos/fase-2b-tcf.md`. Implementa la fase 2b (modo `'tcf'`) en la rama `feature/visitas-fase-2b` desde `main`, como PR en borrador con el aviso «No fusionar salvo aprobación de AdSense, requisitos de la SDD §9.6 y autorización del propietario». La etiqueta del cargador de AdSense no cambia ni un byte: solo se añade delante la línea de pausa. No toques migraciones, `wrangler.jsonc` ni `package*.json`; antes de tocar `astro.config.mjs`, lee `docs/migracion-stack/README.md`. No envíes beacons, consentimientos ni ninguna petición de prueba a producción. Sin cifras reales de audiencia (I-7). Si la SDD no encaja, escribe una solicitud en `docs/visitas/cambios/` y detente en ese punto. No fusiones nada: audita Claude Code y el propietario autoriza. Al terminar, escribe en el cuerpo del PR la línea `LISTO PARA AUDITORÍA`.
