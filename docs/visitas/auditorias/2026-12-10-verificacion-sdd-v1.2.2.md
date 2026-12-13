# Verificación de la SDD 1.2.2 · Correcciones a la verificación de la 1.2.1

| | |
| --- | --- |
| Fecha | 2026-12-10 |
| Verificador | Claude Code, sesión verificadora independiente. No redactó la SDD ni los informes previos, y no corrige nada |
| Objeto | `docs/visitas/SDD.md` 1.2.2 en `origin/claude/jolly-davinci-rfb2fi`, commit `0d90a85`. Diferencia revisada: `git diff 56a149b 0d90a85 -- docs/visitas/` (SDD, `decisiones.md`, `README.md`) |
| Alcance | Limitado: estado de los hallazgos X-* de `auditorias/2026-12-09-verificacion-sdd-v1.2.1.md`, problemas nuevos que introducen las correcciones y ejecutabilidad del entorno de prueba |
| Contrastado con | §6, §7 (paso 8), §9.1, §9.3, §9.5, §11 y §13 de la SDD; `decisiones.md:37-42`; código de `0d90a85`, idéntico a `origin/main` en `src/`, `scripts/`, `tests/`, `public/` y `astro.config.mjs` (`git diff --stat` vacío): `src/lib/visitas/config.ts:10-19`, `src/layouts/BaseLayout.astro:561` y `:578`; `docs/seguridad-aplicada.md:59-60`, `:77-78`, `:99` |
| Fuentes externas (2026-12-10) | <https://developers.google.com/funding-choices/fc-api-docs>; <https://support.google.com/adsense/answer/10924669>; <https://developer.chrome.com/docs/devtools/network-request-blocking>. Ninguna petición a `cuidatuperroviejo.com`; no se tocó producción, AdSense ni Cloudflare |

`SDD:n` son líneas de `docs/visitas/SDD.md` en `0d90a85`; `dec:n`, de `docs/visitas/decisiones.md`.

## Veredicto

**APTO con observaciones.** Los 18 hallazgos X-* están resueltos o resueltos en lo esencial, y X-B1 queda cerrado: con la cookie creada a mano y todo `/api/*` bloqueado, el entorno ya no escribe en producción y C8 se puede comprobar. Las correcciones introducen dos problemas de fondo y tres contradicciones. Ninguno exige rediseño ni bloquea el relevo de la 2b, pero Y-F1, Y-F2 e Y-C1 deben quedar resueltos, en la SDD o en el relevo, antes de que la sesión implementadora escriba el script de prueba. Si no, C1 y C9 pueden darse por buenas en falso o no poder ejecutarse.

## Estado de los hallazgos de la verificación de la 1.2.1

| Hallazgo | Estado | Evidencia |
| --- | --- | --- |
| **X-B1** entorno de prueba | **Resuelto** | `SDD:573-576`: puente y aviso en C6; todo `/api/*` y `cloudflareinsights.com` bloqueados; cookie creada a mano. Quedan huecos de ejecución (Y-C1, Y-C2) |
| **X-F1** escucha tras `showRevocationMessage()` | **Resuelto en la regla, con un mecanismo dudoso** | `SDD:484-485` y C9 (`:599`). El mecanismo elegido no garantiza registrarse después de la recarga (Y-F1) |
| **X-F2** etiqueta de C1-B | **Resuelto** | `SDD:446-450`, `:532`. Restos de nombre antiguo en `:558` (Y-N1) |
| **X-C1** C8 imposible con el bloqueo | **Resuelto** | `SDD:576`. El criterio «un solo `POST`» choca con el reintento (Y-C2) |
| **X-C2** C1-B y C2/C7 | **Resuelto** | `SDD:594` |
| **X-C3** §9.1 resumía la configuración | **Resuelto** | `SDD:345` |
| **X-C4** versión en un segundo intento | **Resuelto** | `SDD:550`. Quedan `v2` fijos en `:384`, `:576` y `:736` (Y-N2) |
| **X-I1** ratificar antes del relevo | **Resuelto en `decisiones.md` y el README** | `dec:39`, `README.md:20`. La SDD sigue diciendo solo «para fusionar» (`SDD:569`, `:605`) (Y-N3) |
| **X-I2** asimetría con GPC | **Resuelto** | `SDD:475`, `:345`, `dec:41` |
| **X-I3** peticiones a producción | **Resuelto** | `SDD:575`. Los patrones de bloqueo no se concretan (Y-N4) |
| **X-I4** C6 sin puente | **Resuelto** | `SDD:573`, `:596` |
| **X-N1** versión del API | **Resuelto** | `SDD:456`. Verificado: fc-api-docs usa `2.2` en el ejemplo de `CONSENT_API_READY` |
| **X-N2** vista previa | **Resuelto, pero ampliado más allá de lo que sostiene** | `SDD:586` (Y-F2) |
| **X-N3** efectos del retroceso | **Parcial** | `SDD:566-567`. «Las políticas revertidas lo declaran» contradice la reversión pura (Y-C3), y «hasta el siguiente intento» no se cumple (Y-N5) |
| **X-N4** caducidad de P4 | **Resuelto** | `SDD:598` |
| **X-N5** anuncio ancla | **Resuelto** | `SDD:514` |
| **X-N6** texto sin región | **Resuelto** | `SDD:513` |
| **X-N7** URL de C1-B | **Resuelto** | `SDD:446`: «La SDD no fija su URL» |

## Problemas nuevos

### Y-F1 · La nueva escucha de `SDD:485` se registraría antes de la recarga, no después

- **Ubicación.** `SDD:485`; relacionado con `:474` y C9 (`:599`).
- **Evidencia.**
  - fc-api-docs (verificado): una vez lista una clave, «execution of any subsequently added `CONSENT_API_READY`-keyed functions is synchronous».
  - Si el puente encola el nuevo `addEventListener` justo tras `showRevocationMessage()`, como en `:485`, se ejecuta al momento sobre el `__tcfapi` anterior a la recarga. Es lo mismo que X-F1 quería evitar.
  - fc-api-docs no dice si la recarga devuelve la cola al estado «no lista». La tabla de métodos dice que la llamada «reloads the `googlefc` script»; la sección detallada no lo menciona.
  - Además, si la nueva escucha recibe `tcloaded` sin cookie, la fila `:474` volvería a llamar a `showRevocationMessage()`. Nada limita esa llamada a una vez por página.
- **Qué debería cambiar.** Basar la nueva escucha en algo que ocurra después de la recarga (por ejemplo, detectar que `__tcfapi` cambió), o declarar que se confía en que la cola se reinicie y que C9 lo decide. Limitar la llamada automática de `:474` a una vez por página. C9 ya detectaría el fallo; lo que falta es que el relevo no implemente como cerrado un mecanismo que, según la documentación, no funciona.

### Y-F2 · La vista previa `?fc=alwaysshow` puede dar C1 por buena en falso y no sirve para C8 ni C9 (a)

- **Ubicación.** `SDD:586` frente a `:594`, `:598`, `:599`.
- **Evidencia.**
  - fc-api-docs (verificado): `alwaysshow` activa el «debug/preview mode». answer/10924669 (verificado): «Displays the European regulations message … Ignores region». Su propósito es ver el «look and feel» del mensaje.
  - **C1** pregunta si el cargador pausado carga la CMP en condiciones reales, que es el riesgo principal (`:445`). En modo de depuración, la CMP puede cargarse por el propio parámetro. Un C1 aprobado con la vista previa no prueba nada sobre los lectores reales del EEE.
  - **C8** exige que la página siguiente dé `tcloaded` sin volver a preguntar. Si la página siguiente lleva el parámetro, `alwaysshow` sugiere que el mensaje se vuelve a mostrar. Si no lo lleva, la región real es Costa Rica (`gdprApplies: false`) y la fila del EEE no se ejecuta. Google no dice qué ocurre (sin verificar).
  - **C9 (a)** necesita `tcloaded` sin cookie en el EEE: el mismo problema.
- **Qué debería cambiar.** Limitar la vista previa a C3 y a la parte de C9 (b) que solo comprueba el contenido del `useractioncomplete`. Exigir conexión real del EEE para C1, C1-B, C8 y C9 (a).

### Y-C1 · El entorno de prueba no inserta «Preferencias» ni el script del aviso, así que C9 (b) no se puede ejecutar

- **Ubicación.** `SDD:573` frente a `:599` (C9 b) y `:495-497`.
- **Evidencia.**
  - En producción, con `AVISO_MODO = null`, ni el botón «Preferencias de cookies» ni `AvisoCookies` llegan al HTML (`BaseLayout.astro:561` y `:578`, `config.ts:19`).
  - `:573` inserta la línea de pausa, el puente y «el HTML del aviso», pero no el botón del pie ni el script compilado del aviso (`aviso-cookies.ts`), que muestra el aviso y hace el `POST`.
  - Sin el botón, C9 (b) solo se puede provocar llamando a `showRevocationMessage()` desde la consola. Así no se prueba la marca «llamó a `showRevocationMessage()`» del puente (`:484`).
  - El puente y el script del aviso son archivos `/_astro/…` que no existen en producción (responden 404). La SDD no dice cómo se sirven, si se sobrescribe la respuesta o se insertan en línea.
- **Qué debería cambiar.** Completar la lista de lo que se inserta: botón del pie, script del aviso y cómo se sirven los dos archivos compilados.

### Y-C2 · C8 exige «un solo `POST`», pero con el endpoint bloqueado el puente lo reintenta

- **Ubicación.** `SDD:598` frente a `:490` y `:575-576`.
- **Evidencia.** En el entorno de prueba todo `POST` falla. Por `:490`, el puente lo reintenta a los 3 s: quien prueba verá dos peticiones bloqueadas con el mismo cuerpo. Fuera del EEE, el aviso propio no recibe el 204 y no se oculta ni emite `ctpv:consentimiento` (`:368`, `:500`), así que la fila «luego, según `p1` o `p0`» solo se ve tras recargar con la cookie creada a mano.
- **Qué debería cambiar.** En el entorno de prueba, contar como correcto un intento más su reintento (o simular el 204), y decir que en esa página el aviso se queda con el error.

### Y-C3 · «Las políticas revertidas lo declaran» contradice la reversión pura

- **Ubicación.** `SDD:567` frente a `:561` y `dec:42`.
- **Evidencia.** Revertir el PR de la 2b devuelve las políticas al texto anterior, que no habla de `ctpv_vid` ni de su retirada imposible. Para que «lo declaren», el retroceso tendría que llevar además un cambio de texto, y eso ya no es la reversión pura que se ratifica en `dec:42`.
- **Qué debería cambiar.** O bien el retroceso incluye ese cambio de políticas, y se añade a la interpretación que se ratifica, o bien se quita la frase.

## Observaciones menores

- **Y-N1 · Nombre antiguo.** `SDD:558` sigue llamando «etiqueta de la CMP» a la de recuperación de bloqueo de anuncios. §9.5 (`:404-415`) no recoge el punto condicional de `:449`.
- **Y-N2 · `v2` fijo.** `SDD:576` (cookie de prueba `v2.`), `:384` y `:736` dicen `2` sin la salvedad del segundo intento (`:550`). En un segundo intento, la cookie de prueba sería `v3.`.
- **Y-N3 · Ratificación.** `dec:39` prohíbe encargar la 2b sin ratificar las interpretaciones, pero `SDD:569` y el requisito 6 (`:605`) solo lo exigen para fusionar. Además, `:569` habla de «tres reglas» y ahora hay cinco viñetas. No está claro si las dos nuevas (`:566-567`) forman parte de lo que se ratifica (`dec:42` no las recoge).
- **Y-N4 · Patrones de bloqueo.** Las DevTools usan comodines y la URL Pattern API (verificado). No consta que el patrón `cloudflareinsights.com` cubra `static.cloudflareinsights.com`. Conviene fijar patrones literales: `*://cuidatuperroviejo.com/api/*` y `*://*.cloudflareinsights.com/*`.
- **Y-N5 · «Hasta el siguiente intento».** `SDD:566` dice que el panel oculta las personas de la 2b hasta el siguiente intento. Pero ese intento fija de nuevo `AVISO_COOKIES_DESDE` con el día de su despliegue (`:551`, §11). Los días del primer intento quedan como «Antes del aviso de cookies» para siempre.

## Entorno de prueba: ¿es ejecutable y no escribe en producción?

- **No escribe en producción: sí, con matices.** Todas las escrituras del sitio pasan por `/api/*`: visitas, consentimiento, informes CSP y asistente. Si se bloquean todas, no hay escritura en D1 ni en los registros. La única CSP que bloquea no tiene `script-src` (`seguridad-aplicada.md:59`, `:77`), así que la línea insertada se ejecuta. La cookie creada a mano solo vive en el navegador de quien prueba. Las cargas de HTML son `GET` de solo lectura.
  - **Sin verificar:** si «Network request blocking» y `page.route` de Playwright cortan `navigator.sendBeacon`, que usa `visitas.ts` de producción. La página de Chrome no lo menciona. Si no lo cortaran, el contador de producción contaría las vistas de prueba (sin `vid`, porque `AVISO_COOKIES_DESDE` es `null`, §7, paso 8). Conviene que la lista de comprobación lo confirme en la pestaña Network antes de empezar.
- **Ejecutable: en lo esencial, sí.** Quedan los huecos de Y-C1 (C9 b), Y-C2 (criterio de C8) e Y-F2 (vista previa).
- **`?fc=alwaysshow&fctype=gdpr`.** Existe y muestra el mensaje europeo publicado sin tener en cuenta la región (verificado, answer/10924669 y fc-api-docs). Requiere el mensaje publicado y el código de AdSense en la página (verificado). No consta si guarda una decisión real ni si se vuelve a mostrar con una decisión ya guardada (sin verificar).

## Lo que no se pudo verificar

- Si `showRevocationMessage()` reinicia la cola `CONSENT_API_READY` tras recargar el script, y qué `eventStatus` llega a una escucha nueva (Y-F1).
- El comportamiento de la CMP en el modo de vista previa: si carga con el cargador pausado por el propio parámetro, si guarda la decisión y si vuelve a preguntar en la página siguiente (Y-F2).
- Si las DevTools y Playwright bloquean `sendBeacon`, si un patrón sin comodines cubre los subdominios y si se puede ver el cuerpo de una petición bloqueada en las DevTools (en Playwright, `request.postData()` sí lo da).
- Si las «Local overrides» pueden servir un archivo `/_astro/…` que en producción responde 404.
- Si la analítica de Cloudflare sigue inyectada hoy (no se consultó Cloudflare).
