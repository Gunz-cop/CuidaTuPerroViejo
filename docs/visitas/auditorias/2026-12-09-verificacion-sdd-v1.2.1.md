# Verificación de la SDD 1.2.1 · Correcciones a la auditoría de la 1.2

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| Verificador | Claude Code, sesión verificadora independiente. No redactó la SDD ni la auditoría de la 1.2, y no corrige nada |
| Objeto | `docs/visitas/SDD.md` 1.2.1 en `origin/claude/jolly-davinci-rfb2fi`, commit `56a149b`. Diferencia revisada: `git diff 10a79c2 56a149b -- docs/visitas/` (SDD, `decisiones.md`, `README.md`) |
| Contrastado con | `auditorias/2026-12-09-auditoria-sdd-v1.2.md`; `decisiones.md` (P2, P3, P4, P10, P12, P13 e interpretaciones); `investigacion-adsense-vf1.md`; `relevos/fase-2-aviso-personas.md`; código de `56a149b`, idéntico a `origin/main` en `src/`, `scripts/`, `tests/`, `astro.config.mjs` y `docs/seguridad-aplicada.md` (`git diff --stat origin/main 56a149b` vacío): `src/lib/visitas/config.ts`, `version-consentimiento.ts`, `consentimiento-cookie.ts`, `src/scripts/aviso-cookies.ts`, `src/scripts/visitas.ts`, `astro.config.mjs:92-98`, `scripts/csp-report-only.mjs`, `src/lib/csp-report-only.mjs`, `docs/seguridad-aplicada.md:84-99` (H9 y §3b) |
| Fuentes externas | <https://developers.google.com/funding-choices/fc-api-docs>; <https://support.google.com/adsense/answer/10924669>; <https://support.google.com/adsense/answer/14660912>; <https://support.google.com/admanager/answer/10711849>; IAB CMP API v2 (<https://github.com/InteractiveAdvertisingBureau/GDPR-Transparency-and-Consent-Framework/blob/master/TCFv2/IAB%20Tech%20Lab%20-%20CMP%20API%20v2.md>). Consultadas el 2026-12-09. Ninguna petición a `cuidatuperroviejo.com`; no se tocó producción, AdSense ni Cloudflare |

`SDD:n` son líneas de `docs/visitas/SDD.md` en `56a149b`; `dec:n`, de `docs/visitas/decisiones.md`.

## Veredicto

**APTO con observaciones** para redactar el relevo de la 2b. Los tres bloqueantes de la 1.2 (B1, B2, B3) están resueltos en su núcleo y la tabla de estados ya no se contradice. Quedan problemas nuevos acotados, ninguno de rediseño:

- uno que bloquea la **fusión** de la 2b: el entorno de prueba, tal como está escrito, no permite pasar C8 ni C6 y deja salir peticiones a producción (X-B1);
- dos de fondo que necesitan una regla o una condición más antes de fusionar: la retirada desde «Preferencias» en el EEE depende de un comportamiento no verificado de la CMP (X-F1), y la variante C1-B se apoya en la etiqueta de recuperación de bloqueo de anuncios (X-F2).

Se recomienda una 1.2.2 con verificación limitada a X-B1, X-F1, X-F2 y X-C1, y que el propietario ratifique las dos interpretaciones **antes del relevo** (X-I1), no solo antes del merge.

## Estado de los hallazgos de la auditoría de la 1.2

| Hallazgo | Estado | Evidencia y valoración |
| --- | --- | --- |
| **B1** `CONSENT_DATA_READY` | **Resuelto** | `SDD:451-452`: `CONSENT_API_READY` y después `ping` y `addEventListener`. Verificado en fc-api-docs: `CONSENT_API_READY` «executed when the APIs for supported consent frameworks are defined and callable … user consent strings may not be available yet». No se justificó el plazo de 5 s con la nueva clave, como pedía la auditoría, aunque con la nueva clave pierde importancia. Ver X-N1 sobre el parámetro de versión |
| **B2 / C1** fila `tcloaded` sin cookie | **Resuelto** | `SDD:470`: pausa hasta el `useractioncomplete` que provoca `showRevocationMessage()`. Coincide con `cmpuishown` (`:467`) y con P4. El fallo de la escucha tras la recarga del script de Google queda abierto (X-F1) |
| **B3** entorno de prueba | **Resuelto parcialmente** | `SDD:562-574`: producción modificada en el navegador, Playwright o «Local overrides», propietario con VPN. Define quién prepara y quién ejecuta. Pero, tal como está escrito, no es ejecutable para C8 ni C6 y no bloquea todas las peticiones a producción (X-B1, X-I3) |
| **F1.1** región `false` tardía | **Resuelto** | `SDD:455-458` y filas «Sin región» (`:464-466`): pausa hasta que llegue la región y después se aplica su fila |
| **F1.2** `POST` fallido en el EEE | **Resuelto, con riesgo aceptado** | `SDD:485`: un reintento a los 3 s y se aceptan las dos salidas (guardar en la siguiente página o volver a preguntar; con GPC, reanudar). La declaración basta: ya no quedan páginas sin anuncios para siempre, porque la fila con GPC (`:471`) reanuda |
| **F1.3** llamada inmediata de `addEventListener` | **Resuelto** | `SDD:480`: hay `POST` si en la página hubo `cmpuishown` o si no hay cookie vigente. C8 (`:585`) comprueba la segunda página. Ver X-N4 sobre la caducidad de P4 |
| **F2** retroceso y P12 | **Resuelto como interpretación pendiente** | `SDD:554-560`, `dec:42`. Se eligió la reversión pura y se declararon sus efectos; está bien declarado. Faltan efectos secundarios menores (X-N3) |
| **F3** C1 sin plan B | **Resuelto parcialmente** | `SDD:445-446`: V-F1 citado como riesgo y variante C1-B con la constante `CMP_ETIQUETA_PROPIA`. Pero la etiqueta esperada es, según Google, la de recuperación de bloqueo de anuncios, y C1-B no se refleja en las políticas, en C2 ni en C7 (X-F2, X-C2) |
| **F4.1** ingresos | **Resuelto (declarado)** | `SDD:527` |
| **F4.2** cookies de la CMP fuera del EEE | **Resuelto** | `SDD:523` y C2 (`:587`): «Se registran sus cookies y su almacenamiento» |
| **F4.3** anuncio ancla sobre el aviso | **Resuelto parcialmente** | `SDD:508`: riesgo declarado por el dueño de la SDD, no aceptado por escrito por el propietario, como pedía la auditoría. Además, «no se puede capturar antes del merge» no es del todo cierto: el entorno de prueba de `:562` sirve anuncios reales tras la aprobación (X-N5) |
| **C2** GPC frente a P13 | **Resuelto como interpretación pendiente** | `SDD:427`, `dec:41`, requisito 6 (`SDD:591`). Ver X-I1 (cuándo ratificar) y X-I2 (asimetría con la medición) |
| **I1** requisito 2 y base jurídica | **Resuelto en §9.6** | `SDD:531-534` y `:579`. No se propagó a §9.1 (X-C3) |
| **I2** condiciones sin número | **Resuelto** | C6, C7 y C8 (`SDD:583-585`); las cookies de la CMP, en C2 |
| **I3** quién atiende «Preferencias» | **Resuelto** | `SDD:490-497`: solo el puente, con los eventos `ctpv:mostrar-aviso` y `ctpv:consentimiento`. Hoy `aviso-cookies.ts:79-84` enlaza el botón y se muestra solo: la 2b tendrá que condicionarlo al modo; está implícito en `:490` y `:502` |
| **I4** `CONSENTIMIENTO_VERSION` | **Resuelto** | `SDD:540-546`, `:384`, `:602`, `:722`: el siguiente número no usado. Ver X-C4 (tras un retroceso) |
| **I5** número de valores | **Resuelto** | `SDD:32` y `:381`: «cuatro valores posibles por versión» |
| **N1** puente en línea | **Resuelto** | `SDD:434`: se amplía la excepción de `assetsInlineLimit` (`astro.config.mjs:97-98`) y una prueba lo comprueba |
| **N2** longitud de la Report-Only | **Resuelto** | `SDD:552`: la prueba falla si se omite la cabecera (`scripts/csp-report-only.mjs:73-76`) |
| **N3** versión del API TCF | **Resuelto parcialmente** | `SDD:452` remite al «ejemplo vigente», pero fc-api-docs tiene dos ejemplos con valores distintos (X-N1) |
| **N4** anuncios limitados | **Resuelto** | `SDD:425` |
| **N5** pruebas con anuncios | **Resuelto parcialmente** | «sin pulsar anuncios» (`SDD:574`). No se menciona la vista previa de Google (`?fc=alwaysshow&fctype=gdpr`, X-N2) |
| **N6** interpretación sin ratificar | **Resuelto** | `dec:34`: se apoya en el texto literal de P13 («esos anuncios usan cookies técnicas de Google»), lo que es correcto |
| **N7** documentos | **Resuelto parcialmente** | `README.md:17` y `:20` al día. Sigue sin relevo de la 2b en `relevos/` (`fase-2-aviso-personas.md:8` solo la anuncia); el README dice que se encargará tras esta verificación |
| **N8** fila de políticas | **Resuelto** | `SDD:76` |

## Problemas de fondo

### X-F1 · La retirada desde «Preferencias» en el EEE, y la propia fila de `:470`, dependen de que la escucha del puente sobreviva a `showRevocationMessage()`

- **Ubicación.** `SDD:470`, `:480`, `:489-491`, `:582`.
- **Evidencia.**
  - Según fc-api-docs (verificado), `showRevocationMessage` «Clears the consent record and **reloads the `googlefc` script**». La CMP API v2 (verificado) dice que, al cargar, la CMP redefine `__tcfapi`, pero no dice qué pasa con los oyentes ya registrados si se recarga.
  - Si la escucha registrada con `addEventListener` se pierde:
    - en la fila `:470`, el `useractioncomplete` no llega al puente: la página queda en pausa, no hay `POST`, y en la página siguiente vuelve `tcloaded` sin cookie. El lector queda en un bucle en el que se le pregunta en cada página y nunca ve anuncios;
    - desde «Preferencias» (`:491`), con una cookie vigente, la regla de `:480` solo hace `POST` si el puente ve `cmpuishown`. Si no lo ve, una **retirada de la medición** en el EEE no llega a `/api/consentimiento`: `ctpv_vid` sigue viva y la persona se sigue contando, contra P2, I-1 y el principio de §9.2 (`SDD:368`) de que una retirada no se pierda en silencio.
  - C3 (`:582`) solo comprueba que el mensaje se abre y que llegan las finalidades. Ninguna condición recorre «Preferencias → cambio → `POST`» en el EEE, ni la página siguiente a una revocación.
- **Qué debería cambiar.** Una regla para el puente tras llamar a `showRevocationMessage` (volver a registrarse o considerar que hubo `cmpuishown`) y una condición nueva que pruebe los dos recorridos con la CMP real: la revocación automática y «Preferencias» con una retirada, que debe acabar con un `POST` con `medicion:false`.

### X-F2 · La etiqueta de C1-B es, según Google, la de recuperación de bloqueo de anuncios

- **Ubicación.** `SDD:446`, `:536`, `:581`, §9.5.
- **Evidencia.**
  - support.google.com/adsense/answer/14660912 (verificado): «Privacy & messaging tag guidance is only relevant for publishers also using ad blocking recovery messages».
  - fc-api-docs (verificado): «For most cases, you don't need to re-tag at all» y «If you're using the ad blocking recovery message, you need to add the ad blocking tag to your page explicitly».
  - Las páginas de AdSense sitúan esa etiqueta en «Ad blocking recovery → Tagging». La de Ad Manager (`answer/10711849`, verificado) dice que, con la etiqueta puesta, Google empieza a **detectar bloqueadores** en cuanto hay un mensaje europeo en borrador o publicado.
  - La SDD prohíbe publicar el mensaje de bloqueo de anuncios (`:536`) y no dice nada de la detección. Tampoco consta que esta etiqueta cargue el mensaje europeo cuando el cargador está pausado, que es justo para lo que sirve C1-B.
  - Las políticas (§9.5) y la tabla de cookies (`:520-525`) no contemplan una segunda petición de Google en todas las páginas y regiones.
- **Qué debería cambiar.** Nombrar la etiqueta como lo que es, declarar el efecto de la detección de bloqueadores (o descartarlo) y aclarar que su uso no infringe `:536`. Repetir C2 y C7 con ella (X-C2) y añadirla a §9.5 y a la tabla de cookies para el caso `true`.

## Contradicciones

### X-C1 · La opción «bloquear `/api/consentimiento`» del entorno de prueba hace imposible C8

- **Ubicación.** `SDD:567` frente a `:585` y `:470`.
- **Evidencia.** Si se bloquea el `POST`, no hay cookie. Tras el reintento (`:485`), la página siguiente da `tcloaded` sin cookie, el puente llama a `showRevocationMessage()` (`:470`) y **vuelve a preguntar**, justo lo que C8 exige que no ocurra. Si en su lugar se «simula la respuesta 204», la SDD no exige que la respuesta simulada lleve `Set-Cookie: ctpv_consent=v2.m…` (o que se cree esa cookie a mano). Sin la cookie, pasa lo mismo.
- **Qué debería cambiar.** Para C8 y las filas con cookie vigente, que la simulación produzca la `ctpv_consent` de la versión 2 con los atributos de §9.3. Bloquear sin más solo vale para C1, C6 y C7.

### X-C2 · Con C1-B se repiten C1, C3, C6 y C8, pero no C2 ni C7

- **Ubicación.** `SDD:581`.
- **Evidencia.** C1-B cambia cómo se carga la CMP en todas las regiones. Fuera del EEE, si la CMP carga y responde `false`, y qué cookies escribe (C2), y `true` en el Reino Unido y Suiza (C7), dependen de cómo se carga.
- **Qué debería cambiar.** Que con C1-B se repitan todas las condiciones que necesitan la CMP (C1, C2, C3, C6, C7 y C8).

### X-C3 · §9.1 sigue con la configuración de la cuenta antigua

- **Ubicación.** `SDD:345` frente a `:531-534`.
- **Evidencia.** El punto 2 de §9.1 manda publicar el día de la aprobación «con la configuración definitiva de §9.6» y la resume en tres opciones. Omite la base jurídica «consentimiento» y «Maximize message coverage», justo lo que corrigió I1. Como ese mensaje se publica antes de la 2b, un resumen incompleto se aplica de verdad.
- **Qué debería cambiar.** Que §9.1 remita a las cuatro opciones numeradas de §9.6 sin resumirlas.

### X-C4 · Un segundo intento de la 2b tras un retroceso: «viniendo de `null`, 2» frente a «el siguiente número no usado»

- **Ubicación.** `SDD:542-543`, `:558`; `:384`, `:722`.
- **Evidencia.** Revertir el PR devuelve `CONSENTIMIENTO_VERSION` a `1` en el código, pero las cookies `v2` siguen en los navegadores. Un segundo intento viene otra vez «de `null`», así que `:543` le da `2`, mientras que la regla general de `:542` le daría `3`. Con `2`, las cookies del primer intento contarían como vigentes (comparación `>=`, `consentimiento-cookie.ts:34`, `visitas.ts:22`).
- **Qué debería cambiar.** Decir que la regla general prevalece y que `2` solo vale para el primer intento.

## Incoherencias

### X-I1 · Las interpretaciones se ratifican «antes de fusionar», pero condicionan lo que se implementa

- **Ubicación.** `SDD:591`, `dec:39-42`.
- **Evidencia.** La 2b se implementa antes del veredicto (`SDD:344`). Si el propietario no ratifica la de GPC, cambia una fila de la tabla (`:471`) y sus pruebas. Si no ratifica la del retroceso, cambia `:554-560`.
- **Qué debería cambiar.** Ratificarlas antes del relevo de la 2b.

### X-I2 · La cadena TC con GPC cuenta como respuesta explícita para los anuncios, pero no para la medición

- **Ubicación.** `SDD:471`, `dec:41`, §6 paso 1 (`SDD:197-199`).
- **Evidencia.** En esa fila se reanudan los anuncios según la cadena TC, pero la vista cuenta como `'g'`, no se hace `POST` y no se vuelve a preguntar. Ese lector queda como `'g'` hasta que pulse «Preferencias», aunque la cadena consienta las finalidades 1, 8 y 9. Además, §9.1 punto 2 (`:345`) dice que a quien respondió durante el intervalo de P12 «la 2b le volverá a preguntar una vez», cosa que no ocurre con GPC.
- **Qué debería cambiar.** Declarar la asimetría en la interpretación que se ratifica (o tratar la cadena de forma coherente) y matizar `:345` para GPC.

### X-I3 · El entorno de prueba deja salir peticiones a producción que V-F1 sí cortaba

- **Ubicación.** `SDD:562-567`; `investigacion-adsense-vf1.md:46`.
- **Evidencia.**
  - V-F1 se hizo sobre `localhost` con `astro preview` y abortaba **todas** las `/api/*`: contador, informe CSP y asistente. La 1.2.1 lo llama «la técnica de V-F1», pero la aplica sobre producción y solo bloquea `/api/visita` y `/api/consentimiento`.
  - La línea de pausa y el puente insertados no tienen su hash en la Report-Only de producción, así que el navegador enviará informes a `/api/csp-report` de producción y ensuciará los registros que se leen en Observability (`seguridad-aplicada.md:88-90`).
  - Si sigue activa la analítica de Cloudflare inyectada por el borde (`seguridad-aplicada.md:99`; la fase 4 no se ha ejecutado), saldrá su beacon a `cloudflareinsights.com`.
- **Qué debería cambiar.** Bloquear todo `/api/*` del dominio y el script y el beacon de `cloudflareinsights`. Para las «Local overrides», decir que el bloqueo se hace con «Network request blocking», que es otra función de las DevTools.

### X-I4 · C6 se prueba sin el puente, pero necesita peticiones reanudadas

- **Ubicación.** `SDD:564` («para C3 y C8, el puente compilado») frente a `:583`.
- **Evidencia.** Con solo la línea de pausa, las peticiones nunca se reanudan y no hay `/pagead/ads` que inspeccionar.
- **Qué debería cambiar.** Incluir el puente en C6, o indicar la reanudación manual que se usa.

## Bloqueantes

### X-B1 · El entorno de prueba no permite cumplir los requisitos 3 y 4 tal como están escritos. Bloquea la fusión de la 2b, no el relevo

Agrupa X-C1, X-I3 y X-I4: C8 no puede pasar con la opción de bloqueo, C6 no tiene reanudación y hay peticiones a producción sin cortar. Debe corregirse en la SDD o, como mínimo, en el relevo de la 2b antes de que la sesión implementadora escriba el script y la lista de comprobación.

## Observaciones menores

- **X-N1 · Parámetro de versión.** «El parámetro de versión del ejemplo vigente de fc-api-docs» (`SDD:452`) es ambiguo. fc-api-docs (verificado) usa `2.2` en los ejemplos de `CONSENT_API_READY` y `CONSENT_DATA_READY`, y `0` («the latest version») en el de revocación. Fijar uno. fc-api-docs no tiene ningún ejemplo de `__tcfapi('ping')`; el `ping` sale de la CMP API v2 (verificado: responde de inmediato y `gdprApplies` puede ser `undefined`).
- **X-N2 · Vista previa de Google.** support.google.com/adsense/answer/10924669 (verificado) ofrece `?fc=alwaysshow&fctype=gdpr`: muestra el mensaje europeo publicado sin importar la región, con el código de AdSense en la página. Sirve para C1, C3 y C8 sin VPN y reduce las impresiones propias (N5). No sustituye a C2 ni a C7.
- **X-N3 · Efectos secundarios del retroceso.**
  - Revertir devuelve `AVISO_COOKIES_DESDE` a `null`: el panel oculta las personas medidas durante la 2b.
  - Desaparecen «Preferencias» y el endpoint (404), así que quien tiene `ctpv_vid` no puede retirarla desde el sitio durante 395 días. Sin daño práctico, porque el endpoint ignora `ctpv_vid` (§7, paso 8), pero conviene declararlo en `:554-560` y en las políticas revertidas.
- **X-N4 · Caducidad de P4 frente a la regla del `POST`.** Si caduca `ctpv_consent` y la CMP entrega `useractioncomplete` al registrarse (y no `tcloaded`), `:480` hace `POST` y renueva la cookie sin volver a preguntar. C8 solo cubre la página inmediatamente siguiente. Depende de un comportamiento no verificado; basta añadirlo a lo que registra C8.
- **X-N5 · Anuncio ancla.** El entorno de `:562` sirve anuncios reales tras la aprobación. Insertando también el HTML del aviso, la captura de «Preferencias» con un anuncio ancla sí es posible antes del merge. Si no se hace, el propietario debería aceptar el riesgo por escrito, como pedía F4.3.
- **X-N6 · Texto del aviso sin región.** En «sin región» (`:465`) el aviso dice que al rechazar se muestran anuncios no personalizados (`:506`), pero en ese estado no se muestra ninguno. Es aceptable, pero conviene saberlo.
- **X-N7 · `?ers=1` y `pub-`.** La URL esperada en C1-B (`:446`, `/i/pub-…?ers=1`) difiere de la que vio V-F1 (`/i/ca-pub-…`). No se encontró una página oficial con el código literal (sin verificar). Como C1-B exige copiar lo que entregue la cuenta, la URL de la SDD no debería tomarse como referencia en las pruebas.

## Respuesta a las preguntas del encargo

1. **Hallazgos anteriores.** Están en la tabla de estado. Los tres bloqueantes están resueltos en lo que pedían; B3 se mantiene parcial por X-B1. F1.2, F2, F4.1 y F4.3 se aceptan como riesgos declarados; la declaración basta salvo en F4.3, que el propietario debería aceptar (X-N5).
2. **Problemas nuevos.**
   - Dentro de §9.6, X-F1, X-C1, X-C2, X-I4 y X-N4. La tabla, la región tardía y los eventos del DOM son coherentes entre sí.
   - Con el resto de la SDD, X-C3 (§9.1), X-C4 e X-I2 (§6, §9.1).
   - Con `decisiones.md`, X-I1 e X-I2. P2, P3, P4 y P10 se respetan salvo lo dicho en X-F1 (retirada) y X-I2.
   - Con el código, ninguna contradicción. N1 y N2 casan con `astro.config.mjs:97-98` y `scripts/csp-report-only.mjs:73-76`. La 2b deberá condicionar `aviso-cookies.ts:79-84` al modo.
3. **API de Google.** Ver «Fuentes y comprobaciones».
4. **Entorno de prueba.**
   - Es ejecutable por el propietario en principio: no despliega, prohíbe los clics y pide bloquear los beacons. Las «Local overrides» evitan instalar Node.
   - No lo es tal como está escrito para C8 y C6, y no corta todas las peticiones a producción (X-B1). Que las «Local overrides» puedan simular un 204 en un `POST` (estado y `Set-Cookie`) está sin verificar; la vía segura es bloquear y crear la cookie a mano, que no es `HttpOnly`.
   - Las pruebas generan impresiones desde IP de VPN en la cuenta del propietario; X-N2 lo reduce.

## Fuentes y comprobaciones

| Afirmación de la 1.2.1 | Estado |
| --- | --- |
| `CONSENT_API_READY` se ejecuta cuando `__tcfapi` está definido (`SDD:451`) | **Verificado**: fc-api-docs |
| `CONSENT_DATA_READY` espera a que se conozca el consentimiento | **Verificado**: fc-api-docs |
| `showRevocationMessage` borra la decisión y vuelve a preguntar (`SDD:470`) | **Verificado**: fc-api-docs («Clears the consent record and reloads the `googlefc` script»). Qué pasa con los oyentes tras esa recarga: **sin verificar** (X-F1) |
| `ping` y `addEventListener` dan `gdprApplies`, con llamada inmediata | **Verificado**: CMP API v2. En fc-api-docs solo aparece `addEventListener`; `ping` solo con `__gpp` |
| Etiqueta de «Privacidad y mensajes» `fundingchoicesmessages.google.com/i/pub-…?ers=1` con script de señal (`SDD:446`) | **Sin verificar** en su forma literal. **Verificado** que la guía de esa etiqueta solo aplica a la recuperación de bloqueo de anuncios (answer/14660912, fc-api-docs) (X-F2) |
| El mensaje se puede previsualizar con `?fc=alwaysshow` | **Verificado**: answer/10924669 (X-N2) |

## Lo que no se pudo verificar

- Todo el comportamiento real de la CMP de Google: si conserva los oyentes tras `showRevocationMessage`, si emite `cmpuishown` al volver a mostrarse con la CMP de Google, y qué `eventStatus` entrega al registrarse en cargas posteriores. Esta sesión no tiene salida europea ni acceso a la cuenta.
- El código literal que entrega AdSense en «Ad blocking recovery → Tagging», y si esa etiqueta carga el mensaje europeo con el cargador pausado.
- Si las «Local overrides» de Chrome pueden cambiar el estado de una respuesta a un `POST`, y si `route.fulfill` de Playwright aplica `Set-Cookie`.
- Si los scripts de anuncios o la CMP de Google se comportan distinto con Playwright (`navigator.webdriver`) que en un navegador normal.
- Si la analítica de Cloudflare inyectada por el borde sigue activa hoy en la zona (no se consultó Cloudflare).
- No se compiló el sitio: la longitud actual de la Report-Only y el peso real del puente quedan para el PR.
