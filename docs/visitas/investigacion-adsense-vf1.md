# Investigación V-F1 · `pauseAdRequests` y `requestNonPersonalizedAds` con anuncios automáticos

| | |
| --- | --- |
| Origen | Observación V-F1 de [`auditorias/2026-12-09-verificacion-pr-207-fase-0b.md`](auditorias/2026-12-09-verificacion-pr-207-fase-0b.md), sobre la tabla «Comportamiento del cargador fuera del EEE» de [`investigacion-adsense.md`](investigacion-adsense.md) |
| Tipo | Solo lectura: no cambia código, configuración, AdSense ni Cloudflare. El HTML se modificó solo en el navegador de prueba |
| Fecha | 2026-12-09 |
| Código probado | `origin/main` en `c16e12a`, compilado en un worktree temporal (ya eliminado) |
| Autor | Claude Code, sesión de investigación independiente |

Marcas: igual que en `investigacion-adsense.md`. **Verificado** significa comprobado con un navegador en esta sesión; **Documentado**, dicho por una página oficial citada; **Sin verificar**, inferencia o dato no comprobado.

## Pregunta

El sitio usa AdSense en modo **anuncios automáticos**: una sola etiqueta `adsbygoogle.js?client=ca-pub-5094917394495886` en `src/layouts/BaseLayout.astro:429` y ningún `<ins class="adsbygoogle">` escrito a mano. La página de Google sobre la pausa (<https://support.google.com/adsense/answer/7670312>, consultada el 2026-12-09) solo la describe para el código asíncrono con bloques: «Use `(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1` to prevent the tag from sending ad requests. You must do this before triggering any ad requests by using `adsbygoogle.push(...)`». No menciona los anuncios automáticos.

1. ¿Una línea en línea `(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1`, colocada **antes** de la etiqueta del cargador, impide que los anuncios automáticos envíen `/pagead/ads`?
2. ¿`pauseAdRequests=0` reanuda la petición después?
3. ¿`requestNonPersonalizedAds=1` añade `npa=1` a la petición en modo automático?
4. Para decidir sobre GPC: con la pausa activa, ¿qué peticiones a Google salen igualmente y aparece alguna cookie?

## Método

**Entorno.** IP de salida de **EE. UU.** (la misma de la pregunta 6 de I1). Google decide por IP si aplica el régimen europeo, así que **nada de lo que sigue representa a un visitante del EEE, el Reino Unido o Suiza**. La cuenta no está aprobada: los bloques quedan `unfilled`.

| Componente | Versión |
| --- | --- |
| Node | 22.23.5 |
| Astro | 7.2.10 (`@astrojs/cloudflare` 14.2.6) |
| Playwright | 1.63.0 |
| Navegador | Chromium 158.0.8127.88, sin interfaz |

**Comandos.**

```bash
git worktree add --detach <scratchpad>/wt-vf1 origin/main   # c16e12a
cd <scratchpad>/wt-vf1 && npm ci && npx astro build
npx astro preview --port 4321                               # http://localhost:4321
node vf1.js <escenario> <ruta> <repetición> <duración_ms>   # una corrida por invocación
npx astro preview stop && git worktree remove --force <scratchpad>/wt-vf1
```

**Script de prueba (`vf1.js`, en el scratchpad de la sesión, no en el repo).** Para cada corrida:

- lanza un navegador y un contexto **nuevos**, sin caché ni cookies previas, con `locale es-ES`, zona `Europe/Madrid` y ventana de 1280×900;
- corta con `route.abort()` todas las peticiones a `localhost/api/*` (contador, informe CSP y asistente), así que no se generan beacons;
- en los escenarios 1 a 4 intercepta **solo el documento** con `page.route` y `route.fetch()`, e inserta la línea justo antes de `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js`. El `dist/` no se tocó. Se comprobó en cada corrida que la inserción se produjo (`injected=true`);
- desplaza la página a los 5 s (rueda, 1500 px) y a los 10 s (hasta el final);
- registra todas las peticiones a dominios que no sean `localhost`: tiempo desde el inicio, dominio, ruta y tipo. De `/pagead/ads` guarda solo `npa`, `format`, si hay `gdpr`, `gdpr_consent`, `ltd` o `ppt`, y cuántos parámetros lleva;
- registra los nombres y dominios de cada `Set-Cookie` (cabeceras crudas con `headersArray()`), los de `context.cookies()`, las claves de `localStorage` y `sessionStorage` de cada marco, y el estado de `window.adsbygoogle` y de los `ins.adsbygoogle`.

No se guardaron valores de cookies ni identificadores. No se enviaron peticiones a `cuidatuperroviejo.com`: la comparación con producción ya está en la pregunta 6 de I1.

**Línea insertada en cada escenario.**

| Escenario | Línea antes del cargador | Duración | Acción extra |
| --- | --- | --- | --- |
| Base | Ninguna (HTML sin cambios) | 22 s | — |
| 1 · Pausa | `<script>(adsbygoogle=window.adsbygoogle\|\|[]).pauseAdRequests=1;</script>` | 22 s | — |
| 2 · Pausa y reanudación | La misma | 22 s | A los 8 s, `page.evaluate(() => { (adsbygoogle=window.adsbygoogle\|\|[]).pauseAdRequests=0 })` |
| 3 · No personalizados | `<script>(adsbygoogle=window.adsbygoogle\|\|[]).requestNonPersonalizedAds=1;</script>` (sin pausa) | 22 s | — |
| 4 · Pausa larga | La de pausa | 35 s | — |

Cada escenario se ejecutó **dos veces en la portada (`/`) y dos en un artículo** (`/alimentacion-perros-senior/comida-casera-perros-mayores`): 20 corridas. Después, para medir una petición que solo apareció una vez, se añadieron 8 corridas base y 8 con pausa, de 12 s, alternando las dos páginas: 36 corridas en total.

## Resultados por escenario

Los tiempos están en milisegundos desde que empieza la navegación. Las dos repeticiones se separan con «/».

### Base · HTML sin cambios (verificado)

| Página | `/pagead/ads` | `npa` | `format` | Marco de anuncio |
| --- | --- | --- | --- | --- |
| Portada | 567 / 528 | ausente | `0x0` | `unfilled` |
| Artículo | 626 / 793 | ausente | `0x0` | `unfilled` |

Peticiones a Google en las cuatro corridas, en este orden:

1. `pagead2.googlesyndication.com/pagead/js/adsbygoogle.js`
2. `/getconfig/abg_config` y `/pagead/managed/js/adsense/…`
3. `googleads.g.doubleclick.net/…/zrt_lookup.html`
4. `/pagead/ads`
5. Sodar: `ep1.adtrafficquality.google/getconfig/sodar`, `ep2…/sodar/sodar2.js`, `ep2…/runner.html`, `www.google.com/recaptcha/api2/aframe`, `pagead2…/bg/…`, `pagead2…/pagead/sodar`, `ep2…/generate_204` y `ep1…/pagead/sodar`

También salen `fonts.googleapis.com` y `fonts.gstatic.com`, pero son las fuentes del sitio, no publicidad. Es el mismo resultado que en la pregunta 6 de I1.

### Escenario 1 · `pauseAdRequests=1` antes del cargador (verificado)

| Página | `/pagead/ads` | `zrt_lookup` | Sodar / reCAPTCHA | `ins.adsbygoogle` | Marcos de Google |
| --- | --- | --- | --- | --- | --- |
| Portada (×2) | **No sale** | No | No | 1, sin `data-ad-status` | Ninguno |
| Artículo (×2) | **No sale** | No | No | 1, sin `data-ad-status` | Ninguno |

El cargador sí se descarga e inicializa: `window.adsbygoogle` pasa de `array` a `object` con `loaded=true`. Los anuncios automáticos llegan a insertar un `ins.adsbygoogle` en la página, pero no piden anuncio. Sin variación entre repeticiones.

### Escenario 2 · Pausa y `pauseAdRequests=0` a los 8 s (verificado)

| Página | Reanudación ejecutada | `/pagead/ads` | Retraso | `npa` | Estado final |
| --- | --- | --- | --- | --- | --- |
| Portada, rep. 1 | 8009 | 8053 | 44 ms | ausente | `unfilled` |
| Portada, rep. 2 | 8005 | 8034 | 29 ms | ausente | `unfilled` |
| Artículo, rep. 1 | 8008 | 8034 | 26 ms | ausente | `unfilled` |
| Artículo, rep. 2 | 8007 | 8036 | 29 ms | ausente | `unfilled` |

Hasta los 8 s no hubo ninguna petición de anuncio. Tras la reanudación salieron en bloque `zrt_lookup` (+8 a +19 ms), `/pagead/ads` y toda la cadena de Sodar (de +30 a +870 ms). La asignación funciona aunque el cargador ya haya sustituido el array por su objeto. En cada repetición salió una sola petición `/pagead/ads`.

### Escenario 3 · `requestNonPersonalizedAds=1` sin pausa (verificado)

| Página | `/pagead/ads` | `npa` | Parámetros |
| --- | --- | --- | --- |
| Portada | 569 / 521 | **`1`** / **`1`** | 66 (base: 65) |
| Artículo | 432 / 600 | **`1`** / **`1`** | 66 (base: 65) |

La petición lleva `npa=1` en las cuatro corridas, que es la comprobación que pide Google: «looking for the parameter `&npa=1`» (<https://support.google.com/adsense/answer/7670312>). El resto de la cadena (zrt_lookup y Sodar) sale igual que en la base. Que Google sirva de verdad anuncios no personalizados con una cuenta aprobada es **sin verificar**: hoy no se sirve ninguno.

### Escenario 4 · Lo que sale con la pausa activa (verificado)

Datos de las 16 corridas con pausa: escenario 1 (×4), escenario 4 de 35 s (×4) y las corridas extra (×8).

| Dominio | Ruta | ¿Sale con pausa? |
| --- | --- | --- |
| `pagead2.googlesyndication.com` | `/pagead/js/adsbygoogle.js` (el cargador) | **Sí**, 16/16 |
| `pagead2.googlesyndication.com` | `/getconfig/abg_config` | **Sí**, 16/16 |
| `pagead2.googlesyndication.com` | `/pagead/managed/js/adsense/<versión>/…` (script del módulo) | **Sí**, 16/16 |
| `googleads.g.doubleclick.net` | `zrt_lookup.html` | No, 0/16 |
| `googleads.g.doubleclick.net` | `/pagead/ads` | No, 0/16 |
| `ep1` y `ep2.adtrafficquality.google`, `pagead2…/bg/`, `pagead2…/pagead/sodar` | Sodar | No, 0/16 |
| `www.google.com` | `recaptcha/api2/aframe` | No, 0/16 |
| `fundingchoicesmessages.google.com` | `/i/ca-pub-…` | No, 0/16 (ver abajo) |

Sobre cookies y almacenamiento, con la pausa:

- **`Set-Cookie`:** ninguno en ninguna respuesta (16/16).
- **Cookies en el navegador (`context.cookies()`), todos los dominios:** ninguna.
- **Almacenamiento:** no hay marcos de Google, así que no aparece la clave `rc::h` del reCAPTCHA de Sodar. El almacenamiento del sitio solo tiene `ctpv-assistant-v1-open` (del asistente, en `sessionStorage`).
- **Sin pausa (base, no personalizados y tras reanudar):** tampoco hubo `Set-Cookie` ni cookies. Sí aparecen, en el marco de `www.google.com`, `localStorage` `rc::h` y `sessionStorage` `rc::e`.

En la corrida de 35 s no apareció nada nuevo después del primer segundo, ni con los desplazamientos.

**Petición ocasional a `fundingchoicesmessages.google.com/i/ca-pub-5094917394495886`** (tipo `script`, sobre los 300-400 ms). Es el dominio del mensaje de «Privacidad y mensajes».

| Tipo de corrida | Corridas con la petición |
| --- | --- |
| Sin pausa (base ×12 y no personalizados ×4) | 2 de 16 (una base y una con no personalizados) |
| Con pausa | 0 de 16 |
| Reanudadas | 0 de 4 |

Ninguna de esas dos corridas dejó cookies ni `Set-Cookie`. Con estas muestras no se puede afirmar que la pausa la impida, ni saber por qué sale a veces. Podría ser el respaldo de «Maximize message coverage» de la sección «Hallazgo adicional» de I1, pero es **sin verificar**.

### Variabilidad

- **Resultado cualitativo:** idéntico en las dos repeticiones de cada escenario y en las dos páginas.
- **Tiempos:** `/pagead/ads` sale entre 432 y 793 ms sin pausa, y entre 26 y 44 ms después de reanudar.
- **Número de parámetros de `/pagead/ads`:** 63 a 66 según la corrida.
- **Diferencia no determinista:** solo la petición a `fundingchoicesmessages.google.com` (2 de 20 corridas sin pausa).

## Conclusión

1. **Verificado** (EE. UU., Chromium 158, cuenta sin aprobar; 16 de 16 corridas). Con `(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1` antes de la etiqueta, los anuncios automáticos **no envían `/pagead/ads`**, ni en la portada ni en un artículo, ni tras 35 s con desplazamiento. Google solo lo **documenta** para el código con `adsbygoogle.push` (<https://support.google.com/adsense/answer/7670312>). Lo observado amplía la página, pero no es una garantía contractual de Google para el modo automático.
2. **Verificado** (4 de 4). `(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=0`, ejecutado después de que cargue el cargador, reanuda la petición entre 26 y 44 ms después, una sola vez, seguida de `zrt_lookup` y Sodar.
3. **Verificado** (4 de 4). `requestNonPersonalizedAds=1` antes del cargador añade `npa=1` a `/pagead/ads` en modo automático, como describe la página de Google para el código asíncrono. **Documentado:** los no personalizados siguen usando cookies para limitar la frecuencia y para informes agregados (<https://support.google.com/adsense/answer/7670312>).
4. **Verificado.** Con la pausa, las únicas peticiones publicitarias a Google son tres, todas a `pagead2.googlesyndication.com`: el cargador, `getconfig/abg_config` y el script del módulo `pagead/managed/js/adsense/…`. **No** salen `zrt_lookup`, Sodar, reCAPTCHA ni `/pagead/ads`, y no hubo `Set-Cookie` ni cookies. Esto **corrige** la frase de I1 (sección «Comportamiento del cargador fuera del EEE») según la cual el cargador «hace sus propias peticiones (§6: Sodar, `zrt_lookup`)» en todos los estados: desde EE. UU., esas peticiones solo salen cuando hay petición de anuncio. **Documentado:** «various scripts are still loaded. While existing cookies on Google’s domains may be read, no new cookies will be set» (<https://support.google.com/adsense/answer/7670312>).
5. **Para GPC (V-F2), verificado desde EE. UU.:** con la pausa, siguen saliendo las tres peticiones a `pagead2.googlesyndication.com`. Por fuerza llevan la IP y el agente de usuario. Qué más envían (referer, parámetros de `abg_config`) no se registró: **sin verificar**. Es la única transmisión que no se evita sin quitar la etiqueta. Que en el EEE pase lo mismo es **sin verificar**.

## Lo que queda sin verificar

- **El comportamiento con una IP del EEE, el Reino Unido o Suiza.** Google puede tratar distinto la pausa, cargar su CMP o el respaldo de «Maximize message coverage», y dejar cookies. Esta sesión sale por EE. UU.
- **El comportamiento con una cuenta aprobada** que sirva anuncios. Hoy todo queda `unfilled`, y con relleno real podrían aparecer cookies (`__gads`, `__gpi`, `__eoi`, `IDE`) al reanudar o con `npa=1`.
- **Que la pausa siga funcionando con futuras versiones del cargador.** Google no la documenta para los anuncios automáticos. Conviene repetir esta prueba antes de cada fase que dependa de ella. El script del módulo probado era de la versión `m202612040101`.
- **Por qué se carga a veces `fundingchoicesmessages.google.com`** (2 de 20 sin pausa), y si la pausa lo impide siempre: 0 de 16 no basta para afirmarlo.
- **Que Google sirva realmente anuncios no personalizados** cuando recibe `npa=1`.
- **Navegadores reales.** Solo se probó Chromium de Playwright, sin interfaz y con cookies de terceros admitidas por defecto. Falta Safari, Firefox y Chrome con la protección de seguimiento activa.
- **La reanudación en un orden distinto.** Solo se probó `pauseAdRequests=0` tras la carga del cargador, a los 8 s. Falta probarla antes de que termine de cargar, o combinada con `requestNonPersonalizedAds=1` en el mismo momento.
- **La CSP.** La línea en línea, puesta en `BaseLayout.astro` con `is:inline`, debería recibir su hash en la cabecera `Content-Security-Policy-Report-Only` que genera la integración `csp-report-only` al compilar. No se comprobó, porque aquí se insertó en el navegador.
