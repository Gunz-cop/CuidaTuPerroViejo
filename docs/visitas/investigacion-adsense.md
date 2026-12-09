# Investigación I1 · AdSense y consentimiento (fase 0b)

| | |
| --- | --- |
| Encargo | [`relevos/fase-0b-investigacion-adsense.md`](relevos/fase-0b-investigacion-adsense.md) |
| Tipo | Solo lectura: no cambia código, configuración, AdSense ni Cloudflare |
| Fecha de consulta de todas las fuentes | **2026-12-09** |
| SDD de referencia | 1.0.3 (`origin/feature/visitas-fase-1`), §2 y §9; decisiones P2, P3, P4 y P10 |
| Auditoría | Claude Code, dueño de la SDD |
| Versión | 2 (2026-12-09): corrige la auditoría `auditorias/2026-12-09-auditoria-pr-207-fase-0b.md` (NO APTO). Bloqueantes C1, F1 y F2; además F3, F4, F5, C2, C3, C4, N1, N2, N3 y N4 |

## Cómo leer las marcas

- **Verificado:** comprobado en este repositorio o con un navegador en esta sesión.
- **Documentado:** lo dice una página oficial (Google o IAB), citada con su URL. No se ha comprobado en la cuenta de AdSense del sitio, a la que esta sesión no tiene acceso ni debe tenerlo.
- **Sin verificar:** inferencia propia o dato que no se pudo comprobar. Se dice por qué.

Las páginas de ayuda de Google no muestran fecha de actualización salvo donde se indica. Varias URL que suelen citarse ya devuelven 404 (por ejemplo `adsense/answer/10075997`, `adsense/answer/10113209` y `adsense/answer/13695607`); no se usan.

## Punto de partida en el código (verificado)

- `src/layouts/BaseLayout.astro:427` carga en **todas** las páginas, sin condición:
  `<script is:inline async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous">`.
  No hay `<ins class="adsbygoogle">` escritos a mano: los bloques los decide Anuncios automáticos.
- `public/ads.txt` existe: `google.com, pub-5094917394495886, DIRECT, f08c47fec0942fa0`.
- No hay `<meta name="google-adsense-account">`, ni CMP, ni `__tcfapi`, ni `googlefc` en `src/`.
- Las políticas dicen lo contrario de lo que hace el código:
  - `src/pages/politica-de-privacidad.astro:28`: «En esta versión no se sirven anuncios publicitarios».
  - `src/pages/politica-de-cookies.astro:14` y `:20`: «no se cargan proveedores publicitarios» y «no incorpora […] una plataforma publicitaria activa».
- `docs/seguridad-aplicada.md` (§3b, línea 82) exige que la etiqueta del cargador siga idéntica byte a byte a la de `main`, y una prueba (`tests/csp-report-only.test.ts`) lo comprueba. **Cualquier arquitectura que condicione o retire el cargador obliga a cambiar esa condición, la prueba y el registro de seguridad en la misma tarea.**
- `TODO.md`: tres rechazos, el último por «contenido de bajo valor» (2026-10-28). Ahí consta que «lo técnico de AdSense está bien» y la decisión de no volver a pedir revisión hasta que mejoren la indexación y el tráfico.

---

## 1. ¿Exige AdSense una CMP certificada (TCF) en el EEE, el Reino Unido y Suiza? ¿Desde cuándo? ¿Qué pasa sin ella?

**Respuesta.** Sí, pero solo para servir **anuncios personalizados**. Sin una CMP certificada, el tráfico de esas regiones puede recibir anuncios **no personalizados** o **limitados**. Las páginas sobre la CMP no hablan de la cuenta, pero la política de consentimiento de la UE de Google sí prevé sanciones contractuales si no se obtiene el consentimiento: «If you fail to comply with this policy, we may limit or suspend your use of the Google product and/or terminate your agreement».

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| «As of 16 January 2024, a certified CMP integrated with the TCF is required when serving personalized ads to users in the EEA and UK.» | Documentado | <https://support.google.com/adsense/answer/13554116> |
| Suiza: la misma exigencia desde el **31 de julio de 2024** | Documentado | ídem |
| «Traffic from a non-certified CMP may be eligible for non-personalized ads or limited ads (including programmatic limited ads) where supported.» | Documentado | ídem |
| «When these requirements are not met, you will not be eligible to serve personalized ads.» | Documentado | <https://support.google.com/adsense/answer/13554020> |
| Sin consentimiento para la finalidad 1 de TCF (almacenar o acceder a información del dispositivo): «Limited ads can serve». Pero también: «If you do not have consent for Google for Purpose 1 […], you should not call Google's ad tag.» | Documentado | <https://support.google.com/adsense/answer/9804260> |
| «We do not serve an ad if the TC string is invalid.» | Documentado | ídem |
| Los anuncios no personalizados **también usan cookies**: «the non-personalized ads that we serve on websites still require cookies to operate». Los limitados no: «Google does not access cookies, user identifiers, or equivalent local storage». | Documentado | <https://support.google.com/adsense/answer/11546682> |
| TCF v2.3 es obligatorio para las cadenas generadas desde el **1 de marzo de 2026**. Si no se cumple, la petición puede pasar a «Limited Ads». Con la CMP de Google no hay que hacer nada. | Documentado | <https://support.google.com/adsense/answer/9804260> |
| El mensaje de Google ya admite TCF v2.4. | Documentado | <https://support.google.com/adsense/answer/10961068> |
| La regla de «no se sirve ningún anuncio» sin CMP certificada solo afecta a los productos de búsqueda (AdSense para búsqueda, para dominios y Programmable Search), no a AdSense para contenido. | Documentado | <https://support.google.com/adsense/answer/13554116> |
| Efecto sobre la **cuenta** si no se cumple la política de consentimiento de la UE: «If you fail to comply with this policy, we may limit or suspend your use of the Google product and/or terminate your agreement» | Documentado | <https://www.google.com/about/company/user-consent-policy/> |
| Cómo se aplica eso a una cuenta **sin aprobar**, y si pesa en la **revisión** | Sin verificar | Ninguna página consultada lo trata |

**Qué significa aquí.** Un aviso propio que no sea una CMP certificada con TCF no puede «transmitir» a Google el consentimiento. Para Google, ese visitante del EEE no tiene cadena TC: como mucho recibirá anuncios limitados, y Google desaconseja llamar a la etiqueta sin consentimiento de la finalidad 1.

## 2. ¿Puede el mensaje de Google («Privacidad y mensajes») cubrir también la medición propia? ¿Cómo la leería el script?

**Respuesta.** Sí, con un límite. El mensaje europeo de Google permite pedir consentimiento para el **uso propio de datos del editor**, pero eligiendo entre las **finalidades IAB** estándar. No consta que admita finalidades personalizadas fuera de la lista IAB. La medición del contador encaja en las finalidades IAB 1 (almacenar o acceder a información del dispositivo), 8 (medir el rendimiento del contenido) y 9 (entender a las audiencias mediante estadísticas). La correspondencia es una propuesta de esta investigación y debe validarla el propietario.

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| Función «Request consent for your own use of data»: «you can ask your users to consent to the use of data for different purposes by your own site (also called "purposes for your own use")» | Documentado | <https://support.google.com/adsense/answer/10960671> |
| Cada finalidad se marca «None», «Consent» o «Legitimate interest»; «Your selections must adhere to the IAB policies document»; el ejemplo pide «the appropriate IAB TCF v2.3 purpose» | Documentado | ídem |
| Va en el **mismo mensaje**: «the "Manage options" portion of the consent message includes the list of purposes you've selected» | Documentado | ídem |
| Finalidades personalizadas (no IAB) en el mensaje de Google | Sin verificar | No aparecen en ninguna página de Google consultada. El estándar TCF sí define `publisher.customPurpose`, pero no consta que la CMP de Google lo rellene |
| La API de la CMP expone `publisher.consents`, `publisher.legitimateInterests` y `publisher.customPurpose.consents` en el objeto TCData | Documentado | [IAB Tech Lab, CMP API v2](https://github.com/InteractiveAdvertisingBureau/GDPR-Transparency-and-Consent-Framework/blob/master/TCFv2/IAB%20Tech%20Lab%20-%20CMP%20API%20v2.md) |
| Patrón oficial de Google para leer la decisión: `googlefc.callbackQueue.push({'CONSENT_DATA_READY': () => __tcfapi('addEventListener', 2.2, (data, success) => {…})})`, que se vuelve a llamar si el usuario cambia su elección | Documentado | <https://developers.google.com/funding-choices/fc-api-docs> |
| `googlefc.getGoogleConsentModeValues()` devuelve las cuatro señales de Consent Mode (GRANTED, DENIED, NOT_APPLICABLE o NOT_CONFIGURED) | Documentado | ídem |
| Que la CMP de Google rellene `publisher.consents[1]`, `[8]` y `[9]` con lo elegido en «uso propio» | Sin verificar | Solo se puede comprobar con un mensaje publicado desde la cuenta |

| El proveedor 755 de la lista global de proveedores es «Google Advertising Products» | Documentado | <https://vendor-list.consensu.org/v3/vendor-list.json> (dato de la auditoría del PR #207, 2026-12-09) |
| Cuánto guarda Google la decisión del mensaje europeo y cuándo vuelve a preguntar por sí solo | Sin verificar | Ninguna página oficial leída da un plazo. No se puede contar con que coincida con los 395 días de `ctpv_consent` |

**Cómo se leería la decisión (propuesta, sin implementar).** El puente va en la pieza de la fase 2 (`AvisoCookies.astro` o un script propio de esa fase), **no** en `visitas.ts`. Así `visitas.ts` conserva el contrato de §6: menos de 2 KB y solo leer `ctpv_consent`.

1. Si `gdprApplies === true`, la pieza de la fase 2 escucha `__tcfapi('addEventListener')`. Calcula `medicion = publisher.consents[1] && publisher.consents[8]` (y `[9]` si se pide) y `publicidad = purpose.consents[1] && vendor.consents[755]`.
2. **Solo reemite con `eventStatus === 'useractioncomplete'`**, es decir, cuando el lector acaba de pulsar un botón del mensaje de Google. Con `tcloaded` (una decisión antigua que se vuelve a leer) **nunca** llama a `POST /api/consentimiento`. Así ninguna cookie se emite ni se renueva sin una respuesta real.
3. **P4.** `ctpv_consent` dura 395 días y no se renueva (§9). Cuando caduca y la cadena TC sigue vigente (llega `tcloaded`, pero no hay cookie), la pieza llama a `googlefc.showRevocationMessage()`: el mensaje de Google vuelve a aparecer con «Consentir», «No consentir» y «Gestionar opciones» (<https://developers.google.com/funding-choices/fc-api-docs>, <https://support.google.com/adsense/answer/10961068>). Su respuesta llega como `useractioncomplete` y emite cookies nuevas. Mientras no responde, `visitas.ts` envía `'n'`. Si Google vuelve a preguntar antes por su cuenta (por ejemplo, por proveedores nuevos), también llega `useractioncomplete`: es una pregunta real y cumple P4.
4. **Retirada.** Si se revoca desde «Preferencias de cookies» (que en el EEE llama a `googlefc.showRevocationMessage()`), el mismo escuchador recibe `useractioncomplete` con `medicion:false`. Eso activa la retirada de §9.

Con esta regla no hace falta comparar marcas de tiempo: la cookie solo nace de un `useractioncomplete` y caduca a los 395 días, como en §9. La alternativa (derivar `Max-Age` de `LastUpdated` de la cadena TC) obliga a decodificar la cadena en el navegador y renueva sin preguntar si Google reescribe la fecha. Se descarta.

## 3. ¿Qué muestra el mensaje de Google fuera del EEE, el Reino Unido y Suiza? ¿Aviso propio allí y el de Google solo en el EEE?

**Respuesta.** En América Latina, nada: Google no tiene mensaje de consentimiento para esa región, y el mensaje europeo está pensado solo para el EEE, el Reino Unido y Suiza. Es viable usar el aviso propio fuera de esas regiones y el de Google dentro, **siempre que el aviso propio no aparezca donde aparece el de Google**. Eso exige decidir la región antes de pintar el aviso propio.

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| Tipos de mensaje: «European regulations» (visitantes del EEE, el Reino Unido y Suiza), «US state regulations», «Ad blocking recovery» y «Offerwall (Beta)» | Documentado | <https://support.google.com/adsense/answer/10923959> |
| «While you can't create LGPD messages in Privacy & messaging…»: no hay mensaje para Brasil ni para el «resto del mundo» | Documentado | ídem |
| La política de consentimiento de la UE de Google se aplica a «end users in the European Economic Area, the UK and Switzerland» | Documentado | <https://www.google.com/about/company/user-consent-policy/> |
| La personalización de anuncios se puede desactivar en cualquier región: «Ads personalization settings in Google's publisher ad tags can be set in any region globally» | Documentado | <https://support.google.com/adsense/answer/7670312> |
| La CMP de Google solo actualiza el consentimiento de quienes ven su mensaje. Fuera de esas regiones, los valores por defecto de Consent Mode los pone el sitio | Sin verificar | Las páginas <https://support.google.com/adsense/answer/16053245> y <https://support.google.com/adsense/answer/16088460> no lo dicen (auditoría C4). No afecta a la recomendación, porque el sitio no usa Consent Mode |
| Fuera de esas regiones, `__tcfapi` devuelve `gdprApplies: false` y solo `tcfPolicyVersion`, `cmpId` y `cmpVersion` | Documentado (regla general del estándar); sin verificar con la CMP de Google | [CMP API v2](https://github.com/InteractiveAdvertisingBureau/GDPR-Transparency-and-Consent-Framework/blob/master/TCFv2/IAB%20Tech%20Lab%20-%20CMP%20API%20v2.md) |
| Que el mensaje europeo se pueda mostrar en países de fuera (Costa Rica, México) | Sin verificar | Las páginas no lo dicen; el botón «No consentir» sí se configura por país (<https://support.google.com/adsense/answer/15610002>) |

**Cómo evitar dos avisos.** Hay dos maneras de saber la región antes de pintar el aviso propio:

- **Servidor:** el Worker lee `request.cf.country` (Cloudflare) y marca la página o una cookie técnica de región. Es fiable y rápido, pero las páginas son estáticas y hoy no pasan por middleware de HTML. Además, Google y Cloudflare pueden no coincidir en casos límite (VPN, Private Relay): el riesgo de dos avisos o de ninguno es **sin verificar**.
- **Navegador:** esperar a `__tcfapi('ping')` y pintar el aviso propio solo si `gdprApplies === false`. Coincide exactamente con el criterio de Google, pero obliga a cargar el script de la CMP de Google en todo el mundo y retrasa el aviso propio.

## 4. Si el script de AdSense se carga solo tras aceptar, ¿siguen funcionando la verificación y la revisión? ¿Hay alternativa con metaetiqueta o `ads.txt`?

**Respuesta.** Para **conectar o verificar** el sitio hay tres métodos oficiales, y dos no necesitan el script: el fragmento de `ads.txt` y la metaetiqueta. Lo que no se pudo confirmar es que la **revisión de contenido** se complete sin que el rastreador encuentre el código de anuncios. Google no dice que deba estar presente durante la revisión, pero tampoco lo descarta.

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| Tres métodos: fragmento de código, fragmento de `ads.txt` y metaetiqueta `<meta name="google-adsense-account" content="ca-pub-…">` | Documentado | <https://support.google.com/adsense/answer/7584263> y <https://support.google.com/adsense/answer/12169212> |
| Metaetiqueta: «You might want to use this method if you don't want to place the AdSense code snippet on your homepage» | Documentado | ídem |
| Si falla la verificación, «you can try a different verification method» | Documentado | <https://support.google.com/adsense/answer/12169212> |
| «If we can't confirm the code is placed correctly on your site you'll see a message on your AdSense homepage» | Documentado | <https://support.google.com/adsense/answer/7584263> |
| La revisión tarda unos días, a veces de 2 a 4 semanas; el rastreador debe poder acceder (no bloquearlo en `robots.txt`) | Documentado | ídem |
| `ads.txt` publicado y correcto | Verificado (`public/ads.txt`) | — |
| Que el rastreador de revisión ejecute el script tras un clic de «Aceptar» | Sin verificar; **muy improbable** (un rastreador no acepta avisos) | Inferencia |
| Que una revisión con solo metaetiqueta y `ads.txt`, sin cargador, termine en aprobación | Sin verificar | Ninguna página lo afirma ni lo niega |

**Consecuencia.** Con el aviso propio delante, el rastreador no vería el cargador: hay que añadir la metaetiqueta, que es estática, va en `<head>` y no depende del consentimiento. Con la CMP de Google el problema no existe, porque el cargador está siempre en el HTML y es Google quien decide si consulta o no el dispositivo.

## 5. ¿Qué es Consent Mode v2 y aplica a AdSense sin Google Analytics?

**Respuesta.** Consent Mode es el mecanismo de las etiquetas de Google (`gtag`) para ajustar su comportamiento según cuatro señales. La versión 2 (noviembre de 2023) añadió `ad_user_data` y `ad_personalization`. **AdSense no se rige por Consent Mode en el EEE: se rige por la cadena TC del TCF.** En la cuenta de AdSense, Consent Mode solo sirve para que la CMP de Google pase las elecciones a **otros** productos de Google, como Analytics o Google Ads. Este sitio no usa ninguno.

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| Señales: `ad_storage`, `ad_user_data`, `ad_personalization` y `analytics_storage`; «Consent mode was updated in November, 2023 and now contains two additional parameters» | Documentado | <https://developers.google.com/tag-platform/security/guides/consent> y <https://developers.google.com/tag-platform/security/concepts/consent-mode> |
| Etiquetas con comprobaciones de consentimiento integradas: Google tag, Google Analytics, Google Ads, Floodlight y Conversion Linker. **AdSense no aparece** | Documentado | ídem (concepts) |
| Ajuste en AdSense: permite que la CMP de Google pase las elecciones del EEE, el Reino Unido y Suiza «to allow other Google products you deploy on your sites and apps (such as Google Ads and Google Analytics)». Viene desactivado por defecto | Documentado | <https://support.google.com/adsense/answer/16053245> y <https://support.google.com/adsense/answer/16088460> |
| Para AdSense en el EEE manda la CMP certificada con TCF («Only traffic from a certified CMP is eligible for personalized ads») | Documentado | <https://support.google.com/adsense/answer/13554116> |
| Que AdSense ignore por completo un `gtag('consent', …)` del sitio | Sin verificar | La página que lo trataba (`answer/13695607`) da 404 |

**Consecuencia.** El sitio no necesita Consent Mode mientras no use Analytics ni Google Ads. No es una alternativa al TCF para AdSense.

## 6. ¿Qué cookies o almacenamiento usa hoy `adsbygoogle.js` en este sitio?

**Método (verificado).** Se compiló con `npx astro build`. `npx wrangler dev` no arranca en este entorno: el binding `AI` es remoto y pide `CLOUDFLARE_API_TOKEN`, que no se usó. Se sirvió con `npx astro preview` en `http://localhost:4321/`. Se abrió con Playwright y Chromium sin interfaz, contexto nuevo, `locale es-ES` y zona `Europe/Madrid`, sin pulsar nada; se esperaron 16 s y se hizo un desplazamiento. Se repitió **solo lectura** contra `https://cuidatuperroviejo.com/` y `/blog/`, como un visitante más, sin aceptar nada. Se registraron dominios, `Set-Cookie`, `context.cookies()`, `localStorage` y `sessionStorage` de la página y de los iframes. No se guardaron identificadores ni valores.

**Limitación importante.** La IP de salida del contenedor está en **EE. UU.** (`ipinfo.io/country` → `US`). Google decide por IP si aplica el régimen europeo, así que **no se observó el comportamiento con un visitante del EEE**. No se intentó cambiar la IP. La red sí alcanzaba los dominios de Google.

**Resultados (verificado, desde EE. UU., 2026-12-09; iguales en local y en producción):**

| Qué | Resultado |
| --- | --- |
| Dominios de terceros contactados por la publicidad | `pagead2.googlesyndication.com` (cargador y `/pagead/sodar`), `googleads.g.doubleclick.net` (`/pagead/ads` y `zrt_lookup`), `ep1.adtrafficquality.google` y `ep2.adtrafficquality.google` (Sodar, control de tráfico no válido), `www.google.com` (iframe `recaptcha/api2/aframe` cargado por Sodar) |
| Otros terceros (no publicitarios) | `fonts.googleapis.com` y `fonts.gstatic.com`; en producción, además, `static.cloudflareinsights.com` (RUM, se retira en la fase 4) |
| Petición de anuncio | `/pagead/ads` con `format=0x0` (Anuncios automáticos), **sin** parámetros `gdpr`, `gdpr_consent`, `npa` ni `ltd`. El bloque insertado queda `data-ad-status=unfilled`: no se sirve ningún anuncio |
| `Set-Cookie` en respuestas | **Ninguno** |
| Cookies en el navegador (todos los dominios) | **Ninguna** |
| `localStorage` del sitio | Vacío |
| `sessionStorage` del sitio | Solo `ctpv-assistant-v1-open` (propio del asistente, no de Google) |
| Almacenamiento en iframes | `www.google.com` (iframe reCAPTCHA de Sodar): `localStorage` con la clave `rc::h`. `googleads.g.doubleclick.net`: vacío |
| `__tcfapi` y `googlefc` | No existen (no hay CMP) |

**Lectura.**
- Aunque no deje cookies, el cargador hace hoy peticiones a Google con datos del navegador (resolución, zona horaria, URL) en cada página, y un iframe de Google guarda una clave en su almacenamiento. Las políticas del sitio dicen que no hay proveedor publicitario. **Verificado.**
- No haber visto cookies puede deberse a que la cuenta no sirve anuncios (`unfilled`) o a la IP de EE. UU. Con una cuenta aprobada, o con un visitante del EEE, el resultado puede ser otro: se esperarían cookies como `__gads`, `__gpi` o `__eoi` en el dominio del sitio, e `IDE` en `doubleclick.net`. **Sin verificar.**
- Chromium de Playwright admite cookies de terceros por defecto. Que no haya influido el modo sin interfaz es **sin verificar**.

## 7. ¿Qué hacer mientras tanto con el script actual?

| Opción | Efecto en la revisión de AdSense | Riesgos |
| --- | --- | --- |
| **A. Dejarlo como está** hasta la fase 2 | Ninguno: es la situación de las tres revisiones anteriores | Peticiones a Google sin consentimiento de visitantes del EEE: hoy son ePrivacy discutible aunque no se vean cookies; con anuncios servidos, el incumplimiento sería claro. **Riesgo contractual:** la política de consentimiento de la UE permite a Google «limit or suspend your use of the Google product and/or terminate your agreement» (<https://www.google.com/about/company/user-consent-policy/>). No consta cómo se aplica a una cuenta sin aprobar (sin verificar). Hoy no aporta ingresos (`unfilled`). La incoherencia con las políticas quedó resuelta con el PR #208 (fusionado el 2026-12-09) |
| **B. Condicionarlo ya** a un aviso | El rastreador probablemente no vería el cargador (§4) | Adelanta la fase 2 sin SDD 1.1 ni auditoría. Contradice la regla de §9 («la fase 2 no se encarga y AdSense queda como hoy») |
| **C. Quitar el cargador y poner la metaetiqueta** `google-adsense-account` hasta tener el aviso definitivo | El sitio sigue conectado por la metaetiqueta y `ads.txt`, métodos oficiales (§4). No se sabe si una revisión sin cargador aprueba: **sin verificar** | Hay que cambiar la condición H9 de `docs/seguridad-aplicada.md` y su prueba. Al volver a ponerlo hay que comprobar que AdSense reconoce el código. **Arriesga la revisión en curso.** Como la B, contradice la regla de §9 («AdSense queda como hoy») |

**Dato del propietario (2026-12-09), posterior a la primera versión de este documento:** el sitio **está en revisión ahora mismo** (cuarta solicitud) y el resultado puede ser otro rechazo. Esto corrige lo que dice `TODO.md` («no volver a solicitar la revisión…») y cambia la recomendación.

**Recomendación: A mientras dure la revisión.** No se toca el cargador: quitarlo o condicionarlo a mitad de la revisión es justo lo que no conviene. La opción C solo se reconsidera si la revisión termina en rechazo y se decide esperar al aviso definitivo antes de la quinta.

**Lo que sí conviene revisar ya: las políticas del sitio contradicen un requisito de AdSense.**

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| La política de privacidad debe informar de que «Third party vendors, including Google, use cookies to serve ads based on a user's prior visits to your website or other websites», de que las cookies publicitarias de Google permiten servir anuncios, y de que el usuario puede desactivar la personalización en la Configuración de anuncios (o en aboutads.info) | Documentado | <https://support.google.com/adsense/answer/1348695> |
| «All publishers are required to adhere to the Google Publisher Policies and the following policies»; si no se cumplen, Google puede «disable ad serving to your site and/or disable your AdSense account». Página actualizada el 4 de agosto de 2026 | Documentado | <https://support.google.com/adsense/answer/48182> |
| Las políticas del sitio dicen hoy lo contrario: «no se sirven anuncios» y «no se cargan proveedores publicitarios» | Verificado (`politica-de-privacidad.astro:28`, `politica-de-cookies.astro:14` y `:20`) | — |
| Que esta contradicción haya pesado en los rechazos anteriores | Sin verificar | Google no detalla los motivos más allá de «contenido de bajo valor» |

Corregir el texto de las dos políticas para declarar AdSense, con lo que pide Google, es un cambio solo de textos y no toca el cargador. Esta investigación no lo implementa. **Actualización:** el propietario lo autorizó y se hizo en el [PR #208](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/208), fusionado y desplegado el 2026-12-09, con auditoría posterior pendiente.

---

## Hallazgo adicional: Google puede mostrar su propio aviso aunque el sitio no lo haya pedido

| Afirmación | Marca | Fuente |
| --- | --- | --- |
| «Maximize message coverage»: «When enabled, Google CMP provides fallback consent collection and automatic consent message creation» cuando las peticiones de anuncios del EEE, el Reino Unido o Suiza llegan sin cadena TC, por ejemplo cuando una CMP falla o no está integrada con TCF. Página fechada el 11 de septiembre de 2026 | Documentado | <https://support.google.com/adsense/answer/18189118> |
| «in the majority of cases both of these controls are enabled by default»; es un control de la cuenta y se puede desactivar | Documentado | ídem |
| «Optimize consent message» (mayo de 2026): muestra el mensaje estándar o un mensaje limitado, no bloqueante, basado en interés legítimo, según el rendimiento esperado. Se desactiva por mensaje, pero no en los mensajes de respaldo | Documentado | ídem |
| Que esté activo en la cuenta de este sitio, y que aplique a una cuenta todavía no aprobada | Sin verificar | Requiere mirar la cuenta, cosa que el propietario hace sin esta sesión |

**Por qué importa.**
- **Hoy mismo.** El cargador está en todas las páginas, sin CMP. Si el control está activo y aplica a una cuenta sin aprobar, un lector español **podría estar viendo ya** un aviso de Google, quizá el limitado, basado en interés legítimo y sin botones equivalentes. Esta sesión no puede comprobarlo (IP de EE. UU.): queda para el propietario, desde España.
- **Con aviso propio.** Con un aviso propio que no sea TCF y el cargador presente, un visitante del EEE podría ver **dos avisos**: el propio y el de respaldo. Eso rompe P3.
- **Con el mensaje de Google configurado.** Si falla el mensaje configurado en alguna página, el respaldo puede salir con «Optimize» activo, que no se puede desactivar en los mensajes de respaldo.
- **Conclusión.** Mientras el control esté activo, ninguna arquitectura con cargador garantiza por sí sola un único aviso con botones equivalentes. La 2 debe desactivarlo. La 1 debe desactivarlo o aceptar ese caso límite como riesgo declarado.

## GPC (P10) y Google

Ninguna página de Google consultada menciona Global Privacy Control: ni el mensaje europeo, ni el de estados de EE. UU. (que usa IAB GPP), ni el tratamiento restringido de datos (<https://support.google.com/adsense/answer/10961479>, <https://support.google.com/admanager/answer/9598414>, <https://developers.google.com/funding-choices/fc-api-docs>). **Documentado por ausencia.** Por tanto, la CMP de Google **no** aplicará P10 sola: con GPC, el sitio debe actuar **antes** de cargar la CMP o el cargador.

---

## Arquitecturas del aviso

Todas conservan el contrato de la SDD §9: `ctpv_consent` y `ctpv_vid` solo las emite `POST /api/consentimiento`, con `fetch` (T4). `ctpv_vid` solo existe con `medicion = true`, y la retirada borra la persona.

**Comportamiento del cargador fuera del EEE, común a las arquitecturas 1 y 2 (F3).** La etiqueta estática se queda en el HTML, byte a byte (H9), y delante va una línea en línea que pausa las peticiones: `(adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1`. Google documenta: «This technique blocks ad requests from being sent, but various scripts are still loaded» y «If you don't set `pauseAdRequests=0`, no ads will appear» (<https://support.google.com/adsense/answer/7670312>).

| Estado | Cargador | Peticiones de anuncio |
| --- | --- | --- |
| `'n'` (sin respuesta) | Se descarga: está en el HTML | Pausadas |
| `'a'` con `publicidad = 1` | Se descarga | Se reanudan (`pauseAdRequests=0`) |
| `'a'` con `publicidad = 0`, o `'r'` | Se descarga | Pausadas, o reanudadas con `requestNonPersonalizedAds=1`. Lo decide el propietario: los no personalizados también usan cookies (<https://support.google.com/adsense/answer/7670312>) |
| `'g'` (GPC) | Se descarga | Pausadas (P10) |

Así el rastreador, que no acepta avisos y queda en `'n'`, ve el cargador en el HTML. El precio es que el cargador **se sigue descargando** en todos los estados y hace sus propias peticiones (§6: Sodar, `zrt_lookup`). Si el propietario no lo acepta, la alternativa es no incluir la etiqueta hasta `'a'`. Eso incumple H9 y el rastreador no la vería. Para el EEE manda el TCF (arquitecturas 1 y 3) o la tabla anterior (arquitectura 2).

**I-1 debe resolverse en la SDD 1.1 (N4).** La I-1 dice que «ningún lector recibe cookies ni identificadores sin haber aceptado la medición». Pero quien acepte la publicidad y rechace la medición recibirá cookies de Google, porque incluso los anuncios no personalizados las usan. Además, la CMP de Google guarda su propia decisión en el navegador (nombres sin verificar). El dueño de la SDD debe redactar I-1 de una de dos formas: referida solo a las cookies de **medición**, o vinculando la publicidad a la aceptación de la medición.

### Arquitectura 1 · Mensaje de Google en el EEE, el Reino Unido y Suiza, y aviso propio en el resto

- **Funcionamiento.**
  - En el EEE, el Reino Unido y Suiza, la CMP de Google muestra su mensaje europeo. Se configura con «uso propio de datos» para las finalidades IAB 1, 8 y 9, con el botón «No consentir» en todos los países y sin «Optimize consent message», para que los dos botones pesen igual.
  - La pieza de la fase 2 lee la decisión por `__tcfapi` y la replica en `POST /api/consentimiento`, solo con `useractioncomplete` (§2).
  - En el resto del mundo aparece `AvisoCookies.astro` (SDD §9) con medición y publicidad. El cargador sigue la tabla de estados de arriba.
  - **«Maximize message coverage»: desactivado**, salvo que el propietario acepte el caso límite del respaldo (ver «Hallazgo adicional»). Con el mensaje propio publicado, el respaldo solo debería actuar si ese mensaje falla, pero que no actúe nunca está sin verificar.
- **P3.** Cada visitante ve un solo aviso, siempre que la región se decida igual en los dos lados. Con `__tcfapi('ping')` coincide con Google por construcción; con `request.cf.country` puede fallar en casos límite (sin verificar).
- **P10.** Con GPC no se carga la CMP de Google, las peticiones de anuncio quedan pausadas y se aplica el rechazo (`'g'`). La aceptación explícita desde «Preferencias de cookies» carga la CMP de Google en el EEE o el aviso propio fuera.
- **P4.** Fuera del EEE, igual que en §9: la cookie caduca y el aviso propio vuelve. En el EEE, con la regla de §2: solo `useractioncomplete` emite cookies, y al caducar `ctpv_consent` se llama a `googlefc.showRevocationMessage()` para volver a preguntar.
- **`ctpv_vid` y el endpoint.** El contrato del endpoint no cambia. En el EEE, la fuente de la decisión pasa a ser la cadena TC, pero solo a través de `useractioncomplete`, así que no hace falta una regla de «la más reciente». El cuerpo es el mismo `{v:1, medicion, publicidad}`.
- **Región.** Se decide con `__tcfapi('ping')`: la CMP de Google se carga en todo el mundo y el aviso propio solo aparece si `gdprApplies === false`. Su coste es el script de la CMP en cada página y un pequeño retraso del aviso propio. No hace falta código de servidor.
- **Coste.** Medio. Configuración en la cuenta (la hace el propietario), lógica de región, puente `__tcfapi` → endpoint, pruebas con IP europea (que esta sesión no tiene). Mantenimiento bajo en lo legal: Google mantiene la certificación y las versiones de TCF (v2.3, v2.4). Añade el script `fundingchoicesmessages.google.com` a la CSP Report-Only. **El precio no consta en las páginas consultadas (sin verificar)**.
- **Riesgo para AdSense.** El más bajo: es la vía oficial, y el cargador sigue en el HTML para el rastreador. Pendiente: si «Privacidad y mensajes» está disponible antes de la aprobación (sin verificar).
- **Qué decide el propietario.** Aceptar que en el EEE el aviso tenga el diseño y los textos de Google (personalización limitada). Aprobar la correspondencia medición ↔ finalidades IAB 1, 8 y 9. Elegir cómo se determina la región.

### Arquitectura 2 · Aviso propio único en todo el mundo, sin CMP certificada (anuncios limitados en el EEE)

- **Funcionamiento.**
  - `AvisoCookies.astro` en todo el mundo.
  - En el EEE, el Reino Unido y Suiza, aunque se acepte la publicidad, Google no recibe cadena TC: como mucho, anuncios limitados o no personalizados.
  - Hay que **desactivar «Maximize message coverage»** y no cargar el cargador sin aceptación, porque Google desaconseja llamar a la etiqueta sin la finalidad 1 (§1).
  - Se añade la metaetiqueta para la verificación.
- **P3.** Un único aviso, con la condición de que el control de respaldo de Google esté desactivado. Si se reactiva solo, aparecerían dos.
- **P10.** Directo: la SDD §9 ya lo cubre.
- **P4.** Directo: `ctpv_consent` caduca a los 395 días y el aviso vuelve (§9).
- **`ctpv_vid` y el endpoint.** Exactamente la SDD §9 actual, sin puentes.
- **Región.** No hace falta: el mismo aviso aparece en todo el mundo.
- **Coste.** El menor de implementar, porque ya está especificado. Mantenimiento: vigilar que Google no cambie los controles de respaldo.
- **Riesgo para AdSense.** El más alto:
  - el rastreador probablemente no vería el cargador (§4);
  - los ingresos del EEE (España) serían los de anuncios limitados;
  - si el respaldo se reactiva, habría dos avisos;
  - no hay certificación que proteja si Google endurece la regla.
- **Qué decide el propietario.** Renunciar a los anuncios personalizados en el EEE y asumir la incertidumbre de la revisión.

### Arquitectura 3 · CMP certificada de terceros, un solo aviso mundial

- **Funcionamiento.** Una CMP de la lista certificada por Google ([answer/13554116](https://support.google.com/adsense/answer/13554116)) sustituye a `AvisoCookies.astro`. Hace TCF en el EEE y su propio régimen fuera, y admite finalidades personalizadas para la medición. `visitas.ts` lee su API (`__tcfapi` o la propia de la CMP) y llama al endpoint.
- **P3.** Un único aviso en todo el mundo, porque la misma pieza decide la región.
- **P10.** Depende del proveedor: algunas CMP respetan GPC y otras no (sin verificar por proveedor). Si no lo hace, el sitio debe impedir que se cargue con GPC, igual que en la arquitectura 1.
- **P4.** La CMP guarda la decisión con su propio plazo (sin verificar por proveedor). Se aplica la regla de la arquitectura 1: solo la acción del lector emite cookies, y al caducar `ctpv_consent` se vuelve a abrir el aviso de la CMP con su API. Si el proveedor permite fijar la caducidad en 395 días, mejor.
- **`ctpv_vid` y el endpoint.** Igual que en la arquitectura 1, con la API del proveedor.
- **Coste.** Implementación media. Coste recurrente: suscripción según el tráfico y los dominios (precio sin verificar). Un tercero más en todas las páginas, con su CSP y su peso. Dependencia de un proveedor.
- **Riesgo para AdSense.** Bajo, siempre que la CMP esté certificada y lleve a Google como proveedor.
- **Qué decide el propietario.** Pagar un servicio, ceder el diseño del aviso y aceptar un tercero que también trata datos.

## Recomendación

**Arquitectura 1**, con la región decidida por `__tcfapi('ping')` en el navegador, implantada **después del veredicto de la revisión en curso**. Hasta entonces, el cargador se queda como está (pregunta 7). Motivos:

1. Es la vía oficial y certificada para que España reciba anuncios personalizados, sin pagar a otro proveedor (el precio de la CMP de Google no consta: sin verificar). Google mantiene el TCF, que ya ha pasado de v2.2 a v2.4, sin trabajo del sitio.
2. Reduce el riesgo de «Maximize message coverage», pero no lo elimina: además hay que desactivar ese control o aceptar el caso límite del respaldo (ver «Hallazgo adicional»).
3. El rastreador de revisión ve el cargador en el HTML en todas las regiones: fuera del EEE queda en `'n'`, con el cargador descargado y las peticiones pausadas (tabla de estados). Eso solo se cumple si el propietario acepta que el cargador se descargue antes de la respuesta. Si elige la variante estricta, esta razón desaparece y queda la metaetiqueta.
4. P3 se cumple por construcción si la región la decide la propia CMP. P4, con la regla de `useractioncomplete` y `showRevocationMessage()`. P10, pausando todo con GPC.
5. El contrato del endpoint no cambia. Los cambios en la SDD se enumeran abajo.

**Cambios que implica en la SDD (N1), para el dueño de la SDD:**
- **§4.** La pieza de la fase 2 incluye el puente TCF → `/api/consentimiento`, la llamada a `showRevocationMessage()` y la línea de `pauseAdRequests`. La etiqueta del cargador sigue en `BaseLayout.astro`.
- **§6.** Sin cambios: `visitas.ts` sigue leyendo solo `ctpv_consent`. Mientras el lector del EEE no responde, envía `'n'`.
- **§9.**
  - El aviso propio aparece si no hay `ctpv_consent`, no hay GPC **y** `gdprApplies === false`.
  - En el EEE, «Preferencias de cookies» abre `googlefc.showRevocationMessage()`.
  - Las cookies solo se emiten tras `useractioncomplete`.
  - Se añade la tabla de estados del cargador.
  - El párrafo de AdSense pasa a citar esta investigación ya aprobada.
- **§2 (I-1).** Nueva redacción (N4).

**Cuando haya veredicto, y no antes, el propietario comprueba en su cuenta** (sin compartir credenciales). Con la cuenta sin aprobar, es probable que estas opciones ni aparezcan, así que la SDD 1.1 puede escribirse con ellas como condición:

- (a) si «Privacidad y mensajes» le deja crear el mensaje europeo antes de la aprobación;
- (b) si «Maximize message coverage» está activo;
- (c) si «uso propio de datos» ofrece las finalidades 1, 8 y 9.

Además, el propietario comprueba **ya**, desde una conexión en España (sin compartir credenciales), si hoy aparece algún aviso de Google en el sitio (F5).

**Si la revisión termina en aprobación,** se configura el mensaje europeo y la fase 2 implanta la arquitectura 1.

**Si termina en rechazo:** **arquitectura 2 sin cargador** hasta la aprobación siguiente.
- **Funcionamiento.** El aviso propio aparece en todo el mundo, también en el EEE. El cargador se retira y quedan la metaetiqueta `google-adsense-account` y `ads.txt`.
- **Por qué basta.** Una cuenta rechazada no sirve anuncios, así que el cargador no aporta nada. Sin cargador:
  - no hay peticiones a Google;
  - no salta el respaldo de «Maximize message coverage»;
  - **no hace falta decidir la región**, porque el aviso es el mismo para todos.
  - Así se evita el problema de la versión anterior de este documento: sin CMP de Google no existe `__tcfapi('ping')`, y la otra vía, `request.cf.country`, exigiría un endpoint o middleware nuevo (por ejemplo, `GET /api/region` sin caché, que añade una petición al Worker en la primera visita y no siempre coincide con el criterio de Google).
- **P2 y el panel.** El EEE, incluida España, recibe el aviso como cualquier región, así que P2 se cumple y el panel cuenta personas del EEE con el mismo aviso en todas partes. Al pasar más tarde a la arquitectura 1, las personas del EEE vendrán del mensaje de Google. La tasa de aceptación del EEE puede cambiar por el cambio de aviso: el panel debe marcar esa fecha como **ruptura de serie**. Es una decisión del propietario.
- **Coste.**
  - Cambiar H9 de `docs/seguridad-aplicada.md` y su prueba.
  - Volver a poner el cargador, con la tabla de estados, antes de la siguiente solicitud de revisión.
  - Riesgo para AdSense: que una revisión sin cargador no apruebe, que sigue sin verificar. Por eso el cargador vuelve antes de pedir la siguiente revisión.

El contador no depende de AdSense en ninguna de las dos ramas.

## Lo que queda sin verificar

- El comportamiento del cargador con un visitante del **EEE** (cookies, mensaje de respaldo): la IP de esta sesión es de EE. UU.
- El comportamiento con una cuenta **aprobada** que sirve anuncios: hoy los bloques quedan `unfilled`.
- Que una **revisión** apruebe con solo la metaetiqueta y `ads.txt`, sin cargador.
- Si «Privacidad y mensajes» y «Maximize message coverage» están disponibles o activos en esta cuenta antes de la aprobación.
- Que la CMP de Google rellene `publisher.consents` con las finalidades de «uso propio», y que no admita finalidades personalizadas no IAB.
- Cuánto guarda Google la decisión de su mensaje europeo, cuándo vuelve a preguntar por sí solo y los nombres de sus cookies.
- Si hoy, desde España, aparece algún aviso de respaldo de Google en el sitio. Lo comprueba el propietario.
- Que el respaldo de «Maximize message coverage» no actúe nunca cuando ya hay un mensaje propio de Google publicado.
- Que AdSense ignore por completo Consent Mode (`gtag`): la página oficial que lo trataba da 404.
- El precio de la CMP de Google y el de las de terceros, y el soporte de GPC de cada CMP de terceros.
- Que Google y Cloudflare coincidan al asignar la región, si se elige `request.cf.country`.
- `npx wrangler dev`: no arrancó sin token de Cloudflare (binding `AI` remoto). La prueba se hizo con `astro preview` y contra producción en modo de solo lectura.
