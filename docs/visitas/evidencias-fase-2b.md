# Evidencias · fase 2b (modo `'tcf'`)

| | |
| --- | --- |
| SDD | 1.2.3 (§9.6, con §4, §6, §9.2, §9.3, §9.5, §11, §13 y §14); las correcciones aplican la 1.2.4 (N1) |
| Relevo | `relevos/fase-2b-tcf.md` |
| Rama | `feature/visitas-fase-2b`, desde `main` en `60c93b7` |
| Autor | Sesión implementadora (Claude Code). Audita otra sesión; quien implementa no audita |
| Fecha | 2026-12-10 |

Nada de lo que sigue tocó producción: ni beacons, ni consentimientos, ni peticiones de prueba a `cuidatuperroviejo.com`. Todo se hizo contra `astro preview` local (`http://localhost:4321`) o contra una copia local que imita el HTML de producción (`http://localhost:4400`, solo para ensayar el script del propietario). Sin cifras de audiencia (I-7).

## Entorno

| Componente | Versión |
| --- | --- |
| Node | 22.23.5 |
| Astro | 7.2.10 (`@astrojs/cloudflare` 14.2.6) |
| Playwright | 1.63.0 (instalado en el sistema, no es dependencia del repo) |
| Navegador | Chromium 158.0.8127.88, sin interfaz |
| Salida a internet | EE. UU. (como en V-F1): **no representa al EEE, el Reino Unido ni Suiza** |
| Script del módulo de AdSense visto | `m202612090101` |

## Qué cambia

| Pieza | Archivo | SDD |
| --- | --- | --- |
| `AVISO_MODO = 'tcf'`, tipo `null \| 'propio' \| 'tcf'`; `CMP_ETIQUETA_PROPIA = false`, `CMP_ETIQUETA_PROPIA_HTML = null` y `etiquetaCmpPropia()`, que lanza un error (y hace fallar el build) con `true` sin etiqueta; `AVISO_COOKIES_DESDE = '2026-12-11'` | `src/lib/visitas/config.ts` | §9.6 «Versión y fecha», §11, §13 |
| `CONSENTIMIENTO_VERSION = 2` y su copia `VERSION = 2` en el contador | `src/lib/visitas/version-consentimiento.ts`, `src/scripts/visitas.ts` | §6, §9.6 |
| Línea de pausa inmediatamente antes del cargador, que no cambia; delante, la etiqueta de C1-B solo con la variante activa | `src/layouts/BaseLayout.astro` | §9.6 «Cargador» |
| Puente | `src/scripts/puente-tcf.ts`, cargado por `src/components/PuenteTcf.astro` | §9.6 «Región», «Estados», «Cuándo se llama», «Otras reglas» |
| `assetsInlineLimit`: el puente (`__tcfapi`) siempre como archivo | `astro.config.mjs` | §9.6 «Piezas» |
| Aviso con dos categorías, sin mostrarse solo, sin enlazar «Preferencias», eventos `ctpv:mostrar-aviso` y `ctpv:consentimiento`, `z-index` 2147483647 | `src/components/AvisoCookies.astro`, `src/scripts/aviso-cookies.ts` | §9.6 «Aviso propio en el modo `'tcf'`» |
| `publicidad` guardada tal como llega | `src/lib/visitas/consentimiento.ts` | §9.3, §9.6 «Endpoint» |
| H9 nueva, sus pruebas y el registro de seguridad; paso del CI sobre `dist/` | `tests/csp-report-only.test.ts`, `tests/helpers/h9.ts`, `.github/workflows/ci.yml`, `docs/seguridad-aplicada.md` | §9.6 «H9», §14 |
| Políticas del modo `'tcf'` | `src/pages/politica-de-cookies.astro`, `src/pages/politica-de-privacidad.astro` | §9.5 |
| Entorno de prueba del propietario | `scripts/visitas/entorno-prueba-2b.mjs`, `scripts/visitas/fragmentos-entorno-2b.mjs`, `scripts/visitas/entorno-2b-comun.mjs`, `docs/visitas/entorno-prueba-2b.md` | §9.6 «Entorno de prueba antes del merge» |

No se tocan migraciones, `wrangler.jsonc` ni `package*.json`. Sin secretos ni bindings nuevos.

## Criterios comunes (§14)

| Comando | Resultado |
| --- | --- |
| `npx astro build` | Correcto. Report-Only: 50 páginas, **23 hashes** (22 en `main`; el nuevo es la línea de pausa), cabecera de 1399 caracteres |
| `npm run check` | 0 errores (los avisos y sugerencias son los de `main`) |
| `npm test` | 356 pruebas, 0 fallos (antes de compilar: las de `dist/` se omiten) |
| `CTPV_REQUIERE_DIST=1 node --import tsx --test tests/csp-report-only.test.ts tests/visitas-script.test.ts` | 27 pruebas, 0 fallos (paso nuevo del CI, sobre `dist/`) |
| `npm run types:worker` | Sin diferencias en `worker-configuration.d.ts` |

Las pruebas con SQL siguen sobre SQLite real con el esquema de `migrations-visitas/0001_esquema.sql` (`tests/visitas-consentimiento.test.ts`).

## Criterio 2 · pruebas del puente (`tests/visitas-puente-tcf.test.ts`, 37 pruebas)

Con un `__tcfapi` y un `googlefc` simulados, que procesan `googlefc.callbackQueue` como documenta fc-api-docs, y temporizadores simulados (`node:test` `mock.timers`):

- **Arranque:** encola `CONSENT_API_READY` (no `CONSENT_DATA_READY`), respeta una cola previa, no escribe cookies.
- **Tabla de estados, todas las filas:** sin región antes y después del plazo (sin cookie, con cookie vigente, con GPC, con una cookie `v1` que no cuenta); EEE `cmpuishown`, `useractioncomplete`, `tcloaded` con cookie, sin cookie y sin GPC (revocación encolada, una sola vez por página, pausadas hasta su `useractioncomplete`), sin cookie y con GPC (asimetría aceptada); fuera con `p1`, con `p0` (no personalizados), sin cookie y sin GPC, sin cookie y con GPC.
- **Plazo de 5 s** (4999 ms sin aviso; 5000 ms con aviso) y **región tardía** con `false` (aviso visible o ya respondido) y con `true` (se oculta sin responder; se deja si ya se respondió).
- **Reglas del `POST`:** cuerpo desde `publisher.consents` 1, 8 y 9, `purpose.consents[1]` y `vendor.consents[755]`; nunca con `cmpuishown` ni `tcloaded`; `useractioncomplete` repetido al registrarse con cookie vigente (sin `POST`) y sin ella (con `POST`); reintento único a los 3 s con el mismo cuerpo; un 204 no se reintenta y un 500 sí.
- **Nueva escucha tras `showRevocationMessage()` (C9):** sondeo cada 250 ms hasta 10 s; con la escucha anterior viva, un mismo `tcString` da un solo `POST`; con la anterior muerta, basta la nueva; el sondeo para a los 10 s; el siguiente `useractioncomplete` tras «Preferencias» se guarda aunque haya cookie vigente; dos respuestas con `tcString` distinto dan dos `POST`.
- **Reanuda una sola vez por página** y nunca vuelve a pausar.
- **Eventos del DOM** `ctpv:mostrar-aviso` (con el botón de origen desde «Preferencias») y `ctpv:consentimiento`.

En el navegador (`scripts/visitas/verificar-aviso-tcf.mjs`, Chromium contra `astro preview` de esta rama, terceros cortados, CMP simulada salvo en «sin región»):

```
PASS peso: aviso 1905 bytes y puente 2321 bytes con sus imports (≤ 3 KB cada uno)
PASS sin región: nada antes del plazo, aviso a los 5722 ms con dos categorías; «Aceptar» → POST {v:1,medicion:true,publicidad:true}, ctpv_consent = v2.m1.p1, ctpv_vid HttpOnly, evento ctpv:consentimiento; anuncios pausados; la página siguiente, c = 'a' y sin aviso
PASS fuera: aviso al llegar la región; «Rechazar» → POST {v:1,medicion:false,publicidad:false}, v2.m0.p0 sin ctpv_vid, npa=1 y pausa 0; la página siguiente reanuda con npa sin aviso y c = 'r'
PASS fuera · «Preferencias»: el puente pide el aviso con la elección actual, foco al aviso y de vuelta al pie; la nueva elección (v2.m1.p1) se aplica a los anuncios en la página siguiente
PASS fuera con GPC: ningún aviso ni cookie, c = 'g' y peticiones pausadas
PASS EEE: el aviso propio no aparece; useractioncomplete → reanudar y un POST del puente (v2.m1.p0); tcloaded con cookie → reanudar sin POST; «Preferencias» → showRevocationMessage
PASS EEE: tcloaded sin cookie vigente → showRevocationMessage automático y pausadas
PASS región tardía true: el aviso propio, visible y sin responder, se oculta
PASS endpoint caído: «No se pudo guardar tu elección», el aviso sigue, sin evento ctpv:consentimiento y anuncios pausados
PASS 390 px y escritorio, claro y oscuro: dentro de la ventana, sin desbordar, z-index 2147483647, sin tapar el botón del asistente y botones del mismo tamaño; capturas en docs/visitas/capturas-fase-2b
```

## Criterio 3 · C4 y C5 (`scripts/visitas/verificar-c4-c5.mjs`)

Como en V-F1, sobre la compilación local de esta rama, **con el cargador real de Google** y **todo `/api/*` cortado** (ninguna petición a `/api/*` llegó a completarse: contador 0 en las 12 corridas). La línea de pausa ya va en el HTML compilado: no se inyecta nada. Dos páginas (portada y `/alimentacion-perros-senior/comida-casera-perros-mayores`), dos repeticiones, 22 s por corrida con desplazamiento a los 5 y 10 s.

| Escenario | Corridas | `/pagead/ads` | `npa` | `gdpr` | `Set-Cookie` / cookies |
| --- | --- | --- | --- | --- | --- |
| **C5** · línea de pausa, nada más | 4 | **0** en las 4 | — | — | Ninguno. Solo salen `pagead2.googlesyndication.com` y las fuentes |
| **C4a** · `requestNonPersonalizedAds=1` y `pauseAdRequests=0` en la misma tarea, después de que cargue el cargador (`adsbygoogle.loaded === true`) | 4 | **1** en cada una (1414–1585 ms) | **`1`** en las 4 | ausente | Ninguno |
| **C4b** · lo mismo hecho por el puente: fuera del EEE con una CMP simulada (`gdprApplies: false`) y `ctpv_consent=v2.m1.p0`; `fundingchoicesmessages.google.com` cortado | 4 | **1** en cada una (1686–1889 ms) | **`1`** en las 4 | `0` (la CMP simulada se integra con el cargador) | `test_cookie` en `.doubleclick.net` (la cookie técnica de comprobación de Google, con no personalizados) |

**Resultado: C4 y C5 se cumplen** con la versión del cargador del día, desde EE. UU. y con la cuenta sin aprobar (los bloques quedan sin relleno). Que Google sirva de verdad anuncios no personalizados está **sin verificar**, como en V-F1.

## Criterio 4 · capturas

`docs/visitas/capturas-fase-2b/`: aviso de dos categorías a 390 px y en escritorio, claro y oscuro. Estado «fuera del EEE» con la CMP simulada y terceros cortados.

## Criterio 5 · entregables para el propietario

- **Script de Playwright:** `scripts/visitas/entorno-prueba-2b.mjs`. Ensayado aquí contra una copia **local** que imita el HTML de producción (`dist/` de esta rama sin las piezas de la 2b, `CTPV_SITIO=http://localhost:4400`, ensayo automático `CTPV_ENSAYO=1`): modificó los dos documentos visitados, cortó `/api/visita` (`net::ERR_BLOCKED_BY_CLIENT`), `/api/geo` y el `POST /api/consentimiento`, anotó su cuerpo `{v:1, medicion:false, publicidad:false}` y creó a mano `ctpv_consent=v2.m0.p0`. Sin ninguna entrada `DETENER`. **No se ejecutó contra `cuidatuperroviejo.com`.**
- **Vía sin instalar Playwright:** `scripts/visitas/fragmentos-entorno-2b.mjs` (genera los fragmentos o parchea el HTML guardado con las «Local overrides») y los pasos de DevTools en `docs/visitas/entorno-prueba-2b.md`. Se comprobó en Chromium que el HTML parcheado muestra el aviso a los 5 s sin región, con `z-index` 2147483647, y que «Aceptar» intenta `POST {v:1,medicion:true,publicidad:true}` (cortado).
- **Lista de comprobación** de C1, C2, C3, C6, C7, C8, C9 y C1-B, con la VPN del EEE, la vista previa `?fc=alwaysshow&fctype=gdpr` solo para ensayar, la confirmación de `/api/visita` bloqueado y «no pulses anuncios»: `docs/visitas/entorno-prueba-2b.md`.

## Decisiones de implementación para la auditoría

1. **Región tardía `true`: el puente oculta `#aviso-cookies` directamente** (`hidden = true`), sin importar el aviso. La SDD dice que el puente «lo oculta», pero la interfaz son dos eventos que no cubren ocultar. Se eligió no añadir un tercer evento. Si el dueño de la SDD prefiere un evento, es un cambio pequeño.
2. **El aviso y el botón, en el entorno del propietario, van en `<body>`**, no «antes de la etiqueta del cargador»: un `<section>` dentro de `<head>` cierra la cabecera antes de tiempo. La línea de pausa (y la etiqueta de C1-B) sí van justo antes del cargador, como en el PR. También se inserta la hoja de estilos del PR, porque producción no tiene las clases del aviso.
3. **Vía DevTools: los scripts en línea se compilan con esbuild** desde las mismas fuentes, en un solo bloque cada uno (el `/_astro/` del PR importa un trozo compartido que en producción da 404). Su código no es byte a byte el de `dist/`, aunque hace lo mismo. La vía A sí sirve los archivos de `dist/` tal cual.
4. **`AVISO_COOKIES_DESDE = '2026-12-11'` y la fecha «11 de diciembre de 2026» de las políticas** son el día **previsto**. El merge solo llega tras la aprobación de AdSense: hay que actualizar las dos cosas en el PR, con un día igual o **posterior** al del merge (§11).
5. **`ctpv_consent` pasa a `v2`.** Producción está en el modo `null`: ningún lector tiene una cookie `v1` emitida por el sitio, así que nadie pierde una respuesta.
6. ~~El puente no pone tiempo de espera al `fetch`.~~ Corregido: la SDD 1.2.4 fija 10 s (N1 de la auditoría, abajo).
7. **`PuenteTcf.astro`**, un componente de una línea para que el script del puente solo llegue al HTML con `'tcf'`, igual que `AvisoCookies.astro`.
8. **CI:** paso nuevo «H9 y puente sobre `dist/`», con `CTPV_REQUIERE_DIST=1`, como hacía el PR B.

## Correcciones de la auditoría del PR #216

Auditoría: `docs/visitas/auditorias/2026-12-10-auditoria-pr-216-fase-2b.md` (rama `claude/jolly-davinci-rfb2fi`), **APTO con observaciones**. La SDD 1.2.4 de esa rama resuelve I2 e I3 tal como se implementaron y fija N1. B1 y B2 (fechas) quedan para el día del merge, como pide la auditoría.

| Obs. | Corrección | Evidencia |
| --- | --- | --- |
| **C1** | La guía de C2 dice ahora que, con el endpoint cortado, «Rechazar» muestra el error del aviso y ninguna `/pagead/ads` en esa página, y que `npa=1` se comprueba en la página siguiente con la cookie creada a mano. Un aviso general al principio de la lista explica lo mismo para cualquier respuesta al aviso propio | `docs/visitas/entorno-prueba-2b.md`, «Lista de comprobación» y C2 |
| **I1** | Prueba nueva: EEE, cookie vigente, `cmpuishown` y `useractioncomplete` con un `tcString` nuevo → un `POST`. Con la mutación M19 (`if (revoco \|\| !eleccion())`) falla 1 prueba | `tests/visitas-puente-tcf.test.ts` |
| **N1** | `POST` del puente con `AbortController` y 10 s (`PLAZO_POST_MS`); agotado, cuenta como fallo y activa el único reintento a los 3 s. Dos pruebas: plazo agotado (aborta a 10 000 ms y no a 9 999, reintenta a los 3 s, un solo reintento) y 204 a tiempo (el plazo no aborta después). Sin el plazo, o con 20 s, falla 1 prueba | `src/scripts/puente-tcf.ts`, `tests/visitas-puente-tcf.test.ts` |
| **N2** | `ping` y `addEventListener` en `try` separados. Prueba: con `ping` que lanza, la escucha se registra y fija la región; con `addEventListener` que lanza, `ping` fija la región. Sin el `try` de `ping`, falla 1 prueba | ídem |
| **N3** | La guía pide dar las condiciones por cumplidas preferiblemente con la vía A y anotar la vía usada | guía, «Lista de comprobación» |
| **N4** | Comandos en PowerShell, uno por línea, sin `&&`; `$env:CHROME = "C:\…\chrome.exe"` | guía, «Antes de empezar» y «Vía A»; comentario de `entorno-prueba-2b.mjs` |
| **N5** | Política de cookies: se repone el marco de Google contra el tráfico no válido, que puede guardar datos en su almacenamiento, y se aclara que solo se carga cuando se piden anuncios | `src/pages/politica-de-cookies.astro` |
| **N6** | Política de cookies: si no se puede determinar la región, no se piden anuncios en esa página aunque se responda al aviso propio | ídem |
| **N7** | `tests/visitas-aviso-tcf.test.ts` (7 pruebas, en `npm test`): importa `aviso-cookies.ts` sobre un DOM mínimo simulado. Con `'tcf'`: no se muestra solo, no enlaza «Preferencias», `ctpv:mostrar-aviso` lo muestra con la elección actual y el foco, envía `publicidad = medicion` con los dos botones, emite `ctpv:consentimiento` solo tras un 204 y, sin 204, deja el error visible. Control con `'propio'`. Mutaciones: `publicidad` sin el modo (1 fallo), evento sin 204 (1), `'tcf'` tratado como `'propio'` (3) | `tests/visitas-aviso-tcf.test.ts` |
| **N8** | Nota en la guía: la cookie creada a mano es de dominio y la del endpoint no lleva `Domain`; no afecta a la lectura | guía, «Vía A» |

Tras las correcciones: `npx astro build` correcto; `npm run check` 0 errores; `npm test` **367 de 367**; pruebas sobre `dist/` 27 de 27; `npm run types:worker` sin diferencias. En el navegador, los 10 recorridos de `verificar-aviso-tcf.mjs` pasan otra vez; el puente pesa ahora **2462 bytes** con sus imports (≤ 3 KB). C4 y C5 repetidas con el puente nuevo (una repetición, dos páginas): 2 de 2 sin `/pagead/ads` con la pausa y 4 de 4 con una sola `/pagead/ads` con `npa=1`.

## Correcciones de la verificación del PR #216

Verificación: `docs/visitas/auditorias/2026-12-10-verificacion-pr-216-fase-2b.md` (rama `claude/jolly-davinci-rfb2fi`), **APTO con observaciones**.

| Obs. | Corrección | Evidencia |
| --- | --- | --- |
| **X-I1** | La vía A tenía dos rutas de Playwright. La del host, registrada después, tenía prioridad y hacía `route.fetch()` con los **documentos** a `/api/*`: una navegación o un formulario (`/contacto`, `action="/api/contact"`) llegaba al servidor. Ahora hay **una sola ruta** (`configurarEntorno` en `scripts/visitas/entorno-2b-comun.mjs`) cuya primera comprobación corta toda petición a `/api/*` del sitio (también con `www.` y en mayúsculas) y a `cloudflareinsights.com`, de cualquier tipo. Además: Playwright no intercepta la petición a la que lleva un 3xx servido con `route.fulfill()`, así que los documentos se piden sin seguir redirecciones (`maxRedirects: 0`). Si el destino es `/api/*`, se corta; si no, una página mínima con `meta refresh` navega al destino, y esa navegación vuelve a pasar por la ruta | `scripts/visitas/entorno-2b-comun.mjs`, `scripts/visitas/entorno-prueba-2b.mjs` |
| X-I1 · comprobación | `scripts/visitas/verificar-entorno-2b.mjs`: un servidor **local** imita producción y anota cada petición a `/api/*` que le llega. Con `configurarEntorno`, ninguna llega: navegación directa (también `/API/Visita`), redirección del servidor hacia `/api/visita`, envío del formulario real de `/contacto`, `sendBeacon`, `fetch` GET y POST, y el host con `www.`. Resultado: **0 llegadas, 19 cortadas**. `cloudflareinsights.com` cortado; el documento sigue llegando modificado, también tras una redirección normal. Con el fallo original simulado (documentos sin cortar), la comprobación **falla** porque la navegación llega al servidor. Primero se encontró así la fuga por redirección, que ya está corregida. Necesita Playwright, que no es dependencia del repo, así que no corre en el CI | ídem |
| X-I1 · guía | «No envíes ningún formulario» al principio. En la vía B, todas las peticiones a `cuidatuperroviejo.com/api/*` deben salir bloqueadas en Network (filtro `api/`); si alguna no, se detiene la prueba. La vía A describe el corte de cualquier tipo y cita su comprobación automática | `docs/visitas/entorno-prueba-2b.md` |
| **X-N1** | Referencias a «SDD 1.2.4» en la guía, el puente, el aviso y los scripts de verificación | — |
| **X-N2** | Nota de PowerShell 5.1: `npm.cmd` y `npx.cmd`, o `Set-ExecutionPolicy -Scope Process Bypass` solo en esa ventana | guía, «Vía A» |
| **X-N3** | El *hint* `ts(80006)` de `puente-tcf.ts` era mío: `enviar` pasa a `async` con `try/finally`. `astro check`: 0 errores y 80 *hints*, los mismos que en `main` | `src/scripts/puente-tcf.ts` |

Tras las correcciones: build correcto; `npm run check` 0 errores; `npm test` **367 de 367**; pruebas sobre `dist/` 27 de 27; `types:worker` sin diferencias. Los 10 recorridos en navegador pasan, con el puente en **2455 bytes** con sus imports. El ensayo del script del propietario contra la copia local (`CTPV_ENSAYO=1`) sigue funcionando: documentos modificados, `/api/visita`, `/api/geo` y el consentimiento cortados, y la cookie `v2.m0.p0` creada a mano.

## Retoques de la segunda verificación del PR #216

Verificación: `docs/visitas/auditorias/2026-12-10-verificacion-2-pr-216-fase-2b.md`, **APTO con observaciones**. X-I1 y X-N1 a X-N3, resueltos.

- **Y-N1.** La guía y el cuerpo del PR matizan que el corte tras una redirección solo vale para **documentos**. Si el servidor redirigiera un `fetch`, un `sendBeacon` o una imagen hacia `/api/*`, el destino no se cortaría: Playwright no intercepta la petición a la que lleva ese 3xx. Producción no tiene ninguna redirección así.
- **Y-N2.** En `verificar-entorno-2b.mjs`, el caso `www.` ya no usa un `fetch` entre orígenes, que fallaba en el navegador antes de salir y por eso no detectaba nada. Ahora una página servida en `www.localhost` (que se resuelve al mismo servidor local) lanza `sendBeacon`, `fetch` y una navegación a `/api/*`. Resultado: 0 llegadas (22 cortadas). **Mutación:** sin el corte de `www.` en `esApiDelSitio`, la comprobación falla porque llegan 4 peticiones (`POST /api/visita` ×2, `POST /api/consentimiento` y `GET /api/visita`).

## Sin verificar hasta la aprobación

- **C1, C2, C3, C6, C7, C8, C9 y C1-B**: necesitan la aprobación, el mensaje europeo publicado y conexiones reales del EEE, el Reino Unido y Suiza (o de Costa Rica para C2). Los hace el propietario con la guía.
- Las cookies y el almacenamiento que escriba la CMP de Google en cada región, y la etiqueta de C1-B si hace falta.
- Anuncios reales con `npa=1` y los anuncios limitados del EEE.
- El anuncio ancla tapando el aviso (riesgo declarado; captura o aceptación por escrito).
- Safari, Firefox y Chrome con protección de seguimiento: solo se probó Chromium de Playwright.
- La cabecera Report-Only con el hash nuevo servida desde el borde real de Cloudflare.
