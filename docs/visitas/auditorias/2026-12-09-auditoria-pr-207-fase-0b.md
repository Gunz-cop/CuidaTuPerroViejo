# Auditoría del PR #207 · Fase 0b, investigación I1 (AdSense y consentimiento)

| | |
| --- | --- |
| PR | [#207](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/207), rama `investigacion/visitas-adsense`, commit `bca438b` |
| Documento auditado | `docs/visitas/investigacion-adsense.md` (266 líneas) y `TODO.md` (líneas 26 y 27) |
| Encargo | `docs/visitas/relevos/fase-0b-investigacion-adsense.md` |
| Referencias vinculantes | SDD 1.0.3 (`origin/feature/visitas-fase-1:docs/visitas/SDD.md`), §2, §4, §6 y §9; `docs/visitas/decisiones.md`, P2, P3, P4 y P10 |
| Auditor | Claude Code, sesión independiente. No corrige el documento auditado |
| Fecha de consulta de todas las fuentes | 2026-12-09 |

**Método.** Se descargó cada URL citada (versión `hl=en` de la ayuda de Google) y se buscó la frase atribuida. Se comprobaron en el repositorio todas las referencias a archivo y línea. La prueba de la pregunta 6 se repitió con Playwright y Chromium contra `https://cuidatuperroviejo.com/`, en solo lectura, sin pulsar nada, con contexto `es-ES` y `Europe/Madrid`, y una espera de 17 s con desplazamiento. La IP de salida también era de EE. UU. Se consultó la lista global de proveedores de IAB (`vendor-list.consensu.org/v3/vendor-list.json`).

**Límites de la fase: se cumplen.** `git diff c103204 bca438b --stat` solo muestra `docs/visitas/investigacion-adsense.md` y `TODO.md`. No hay cambios de código, configuración ni políticas. El documento no publica cifras de audiencia ni de ingresos (I-7). La línea 54 de `TODO.md` contiene cifras de Search Console, pero estaban antes de este PR y no las toca.

---

## 1. Problemas de fondo

### F1 · El puente TCF → `/api/consentimiento` incumple P4: renueva el consentimiento sin volver a preguntar. **Bloqueante** para la SDD 1.1

- **Evidencia.** `investigacion-adsense.md:71-72`: el script llama a `POST /api/consentimiento` «solo si el resultado difiere de la cookie». SDD §9: `ctpv_consent` dura 395 días, «no se renueva» y al caducar «el aviso vuelve a aparecer» (P4). En la arquitectura 1, el aviso propio no aparece en el EEE (línea 245).
- **Fallo.** Cuando caduca `ctpv_consent`, la cadena TC de Google puede seguir siendo válida. Entonces `tcloaded` devuelve la decisión antigua, «difiere» de la cookie (que ya no existe) y el puente emite otra `ctpv_consent` y otra `ctpv_vid` por 395 días. El lector no ha vuelto a ver ningún aviso. La regla «que gane la más reciente» (línea 204) no define con qué marca de tiempo se compara.
- **Además.** P4 aparece en la cabecera (línea 8), pero ninguna de las tres arquitecturas dice cómo lo cumple. El encargo de esta auditoría lo exige expresamente.
- **Corrección pedida.** Añadir P4 a cada arquitectura. Para la 1 y la 3, definir cómo se alinea la caducidad de `ctpv_consent` con la de la cadena TC. Por ejemplo: derivar `Max-Age` de la fecha `LastUpdated` de la cadena TC, o no reemitir con `eventStatus = 'tcloaded'` y solo hacerlo con `useractioncomplete`. Documentar, con fuente o como «sin verificar», cuánto guarda Google la decisión.

### F2 · El plan para el caso de rechazo no se puede aplicar con el método de región recomendado y deja al EEE sin aviso. **Bloqueante** para la SDD 1.1

- **Evidencia.** `investigacion-adsense.md:239`: la región se decide con `__tcfapi('ping')`. Línea 253: «Si termina en rechazo, la fase 2 puede salir con el aviso propio solo fuera del EEE, sin cargar AdSense para el EEE». Líneas 92 y 247: el `ping` necesita el script de la CMP de Google, y probablemente no haya mensaje europeo sin una cuenta aprobada.
- **Fallo 1.** Sin CMP de Google no existe `__tcfapi`, así que el navegador no puede saber si está en el EEE. Esa rama obliga a usar `request.cf.country`, que el propio documento califica de menos fiable (línea 91) y que hoy no tiene un camino por el HTML estático.
- **Fallo 2.** Los lectores del EEE, entre ellos España, que es parte principal del público según el relevo, se quedarían sin aviso. No habría `'a'` ni personas en el EEE, en contra de P2 («aviso de cookies como en cualquier sitio»). La proporción de aceptación del panel quedaría sesgada. El documento no lo menciona.
- **Corrección pedida.** Para la rama de rechazo, decir qué mecanismo de región se usa y cuánto cuesta. Explicar por qué no basta con mostrar el aviso propio también en el EEE sin cargar AdSense (es la arquitectura 2 sin cargador). Declarar el efecto en P2 y en el panel como una decisión del propietario.

### F3 · La razón 3 de la recomendación depende de un estado sin definir: lo que se carga fuera del EEE antes de responder

- **No bloqueante. Evidencia.** Línea 243: «El rastreador de revisión ve el cargador». Línea 201: fuera del EEE, «si se rechaza la publicidad, el cargador no se carga o se carga sin personalización». No se dice qué pasa mientras no hay respuesta (`'n'`).
- **Fallo.** El rastreador de AdSense (Mediapartners-Google) no acepta avisos y, según la línea 129, Google decide la región por IP. Si rastrea desde fuera del EEE, cae en la rama del aviso propio. Si en esa rama el cargador espera a la aceptación, la razón 3 no se cumple. Si no espera, hay que decirlo y valorar su efecto en P2.
- **Corrección pedida.** Definir el comportamiento del cargador en `'n'`, en `'r'` y en `'g'` en las regiones fuera del EEE, y rehacer la razón 3 a partir de eso.

### F4 · Se subestima el riesgo de la opción A (dejar el cargador como está)

- **No bloqueante. Evidencia.** La política de consentimiento de la UE de Google, citada en la línea 83, dice: «If you fail to comply with this policy, we may limit or suspend your use of the Google product and/or terminate your agreement» (<https://www.google.com/about/company/user-consent-policy/>, consultada el 2026-12-09). La línea 36 dice «Ninguna página dice que se suspenda la cuenta», y la línea 50 dice «Ninguna página consultada lo trata».
- **Fallo.** La fila de riesgos de la opción A (línea 154) solo habla de ePrivacy. Falta el riesgo contractual con Google: hoy el cargador hace peticiones desde el EEE sin consentimiento (verificado en la línea 137 y por esta auditoría). Aun así, la recomendación A durante la revisión es razonable.
- **Corrección pedida.** Corregir las líneas 36 y 50 con la cita. Añadir ese riesgo a la opción A, con la aclaración de que no consta cómo se aplica a una cuenta sin aprobar (sin verificar).

### F5 · «Maximize message coverage» puede estar actuando ya hoy, y la arquitectura 1 no dice cómo dejarlo

- **No bloqueante. Evidencia.** <https://support.google.com/adsense/answer/18189118> (2026-09-11): el respaldo se activa cuando las peticiones del EEE, el Reino Unido o Suiza llegan «missing a TC string, such as when a CMP […] is not integrated with the TCF». Los mensajes de respaldo quedan dentro de «Optimize consent message», y la página añade: «we do not currently support disabling optimization at the individual message level when messages are served via fallback consent collection». Ese mensaje optimizado puede ser «a non-blocking limited message […] relying on legitimate interest».
- **Fallo 1.** Hoy el cargador está en todas las páginas, sin CMP. Un lector español podría estar viendo ya el aviso de respaldo de Google. El documento solo trata el hallazgo como un riesgo futuro (línea 184).
- **Fallo 2.** La razón 2 de la recomendación (línea 242), «neutraliza el riesgo», exagera. La arquitectura 1 desactiva «Optimize» en el mensaje propio (línea 199), pero no dice qué hacer con «Maximize message coverage». Mientras siga activo, cualquier petición sin cadena TC puede recibir un mensaje de interés legítimo, sin «Aceptar» y «Rechazar» igual de visibles (P3). Un ejemplo es una página donde falle el mensaje configurado.
- **Respuesta a la pregunta del encargo.** Para P3, la consecuencia es que, si el control está activo, ninguna arquitectura con cargador garantiza por sí sola un único aviso con botones equivalentes. La 2 debe desactivarlo. La 1 debe desactivarlo o justificar que no se activa nunca con el mensaje propio publicado.
- **Corrección pedida.** Añadir a la arquitectura 1 el estado exigido de «Maximize message coverage». Añadir a la lista final que el propietario compruebe, con una conexión desde España (sin compartir credenciales), si hoy aparece un aviso de Google.

---

## 2. Contradicciones

### C1 · La descripción del PR contradice la recomendación del documento. **Bloqueante** para autorizar el merge

- **Evidencia.** El cuerpo del PR #207 (`gh api repos/Gunz-cop/CuidaTuPerroViejo/pulls/207 --jq .body`) dice: «Mientras tanto, retirar el cargador y dejar la metaetiqueta `google-adsense-account`». Eso es la opción C. En cambio, `investigacion-adsense.md:160` dice «Recomendación: A mientras dure la revisión», y `TODO.md:26` dice «no tocar el cargador mientras dure la revisión».
- **Por qué bloquea.** La descripción quedó desfasada tras el commit `bca438b`. El propietario autoriza a partir de ella y podría aprobar justo lo que el documento desaconseja.
- **Corrección pedida.** Actualizar la descripción del PR: opción A mientras dure la revisión, sin retirar el cargador.

### C2 · El documento llama «gratuita» a la CMP de Google, pero marca su precio como «sin verificar»

- **No bloqueante. Evidencia.** La línea 241 dice «la única vía oficial, gratuita y certificada». Las líneas 205 y 264 dicen que el precio «no consta en las páginas consultadas (sin verificar)».
- **Corrección pedida.** Citar una fuente oficial del precio, o quitar «gratuita» de la razón 1 y dejarla como «sin verificar».

### C3 · La pregunta 1 niega lo que dice una fuente que cita el propio documento

- **No bloqueante.** Es el mismo hallazgo que F4. La línea 36 contradice <https://www.google.com/about/company/user-consent-policy/>, citada en la línea 83.
- **Corrección pedida.** La misma que en F4.

### C4 · La línea 85 atribuye a dos páginas algo que no dicen

- **No bloqueante. Evidencia.** La línea 85 dice: «La CMP de Google solo actualiza el consentimiento de quienes ven su mensaje. Fuera de esas regiones, los valores por defecto de Consent Mode los pone el sitio». Ni <https://support.google.com/adsense/answer/16053245> ni <https://support.google.com/adsense/answer/16088460> dicen eso. Solo describen las dos casillas de Consent Mode, desactivadas por defecto, para el EEE, el Reino Unido y Suiza.
- **Corrección pedida.** Marcar la afirmación como «sin verificar», o citar la página que la diga.

---

## 3. Incoherencias

### N1 · La propuesta coloca el puente en `visitas.ts` sin decir qué secciones de la SDD cambian

- **No bloqueante. Evidencia.** La línea 72 dice que «la SDD §9 no cambia en su contrato». Pero el puente (líneas 70-73) pone en `visitas.ts` un escuchador de `__tcfapi` y la llamada a `/api/consentimiento`. Según la SDD:
  - §6 limita `visitas.ts` a 2 KB y a leer `ctpv_consent` y enviar el beacon;
  - §4 asigna el aviso y el endpoint de consentimiento a la fase 2, en `AvisoCookies.astro`;
  - §9 dice que el aviso aparece «si no hay `ctpv_consent` y no hay GPC», y la línea 245 ya admite que eso cambia.
- **Corrección pedida.** Enumerar los cambios en §4, §6 y §9. Valorar poner el puente en la pieza de la fase 2 (`AvisoCookies.astro` o un script propio) y no en `visitas.ts`.

### N2 · La opción C también contradice la SDD §9, y solo se dice de la B

- **No bloqueante. Evidencia.** Línea 155: la opción B «contradice la regla de §9 (“AdSense queda como hoy”)». La opción C (línea 156) quita el cargador y choca con la misma regla, pero no se dice.
- **Corrección pedida.** Añadirlo a la fila de C.

### N3 · El identificador 755 está marcado «sin verificar», pero se puede comprobar

- **No bloqueante. Evidencia.** Líneas 71 y 262. En `https://vendor-list.consensu.org/v3/vendor-list.json` (consultada el 2026-12-09), el proveedor 755 es «Google Advertising Products».
- **Corrección pedida.** Pasarlo a «documentado» con esa URL y quitarlo de la lista final.

### N4 · I-1 de la SDD no se contrasta con ninguna arquitectura

- **No bloqueante. Evidencia.** SDD §2, I-1: «Ningún lector recibe cookies ni identificadores sin haber aceptado la medición». En la arquitectura 1, quien acepta la publicidad y rechaza la medición recibe las cookies publicitarias de Google (línea 147 y <https://support.google.com/adsense/answer/11546682>: los no personalizados «still require cookies»). Además, la CMP de Google guarda su propia decisión en el navegador (sin verificar).
- **Corrección pedida.** Señalarlo en la sección de arquitecturas como un punto que la SDD 1.1 debe resolver: I-1 tiene que referirse a las cookies de medición, o hay que vincular la publicidad a la medición. La redacción final corresponde al dueño de la SDD.

### Sin hallazgo

- Las referencias a archivo y línea coinciden: `BaseLayout.astro:427`, `politica-de-privacidad.astro:28`, `politica-de-cookies.astro:14` y `:20`, `public/ads.txt`, `docs/seguridad-aplicada.md:82` y la prueba `tests/csp-report-only.test.ts:88-92`.
- No hay `google-adsense-account`, `__tcfapi` ni `googlefc` en `src/`.
- La marca `[~]` de `TODO.md:26` sigue la convención del archivo, que se usa otras 5 veces.

---

## 4. Bloqueantes

| # | Qué | Etapa que bloquea |
| --- | --- | --- |
| C1 | La descripción del PR recomienda la opción C y el documento recomienda la A | Autorización del merge del PR #207 |
| F1 | El puente TCF renueva `ctpv_consent` sin volver a preguntar (P4), y ninguna arquitectura trata P4 | Aprobación de I1 como base de la SDD 1.1, §9 |
| F2 | La rama de rechazo no puede decidir la región con `__tcfapi('ping')` y deja al EEE sin aviso (P2) | Aprobación de I1 como base de la SDD 1.1, §9 |

Ninguno afecta a producción: el PR solo contiene documentación.

---

## Las siete preguntas

| # | Estado | Comentario |
| --- | --- | --- |
| 1 | Respondida, con un error | CMP certificada desde el 16-01-2024 en el EEE y el Reino Unido, y desde el 31-07-2024 en Suiza; sin ella, anuncios no personalizados o limitados. Coincide. El efecto sobre la cuenta está mal (F4, C3) |
| 2 | Respondida | Uso propio solo con finalidades IAB; las finalidades no IAB quedan bien marcadas «sin verificar». La lectura con `__tcfapi` está documentada. El diseño del puente tiene el fallo F1 |
| 3 | Respondida | No hay mensaje fuera del EEE, el Reino Unido y Suiza. Los dos métodos de región están bien descritos. Ver F2 |
| 4 | Respondida | Metaetiqueta y `ads.txt`, documentados. Lo que la revisión no garantiza está bien marcado «sin verificar» |
| 5 | Respondida | Consent Mode no es una alternativa al TCF para AdSense; coincide con las fuentes. La línea 85 no tiene fuente (C4) |
| 6 | **Verificada en navegador, solo desde EE. UU.** | Esta auditoría la reprodujo contra producción con el mismo resultado: ninguna cookie y ningún `Set-Cookie`; `localStorage` vacío; `__tcfapi` y `googlefc` no existen; `/pagead/ads` sin `gdpr`, `gdpr_consent`, `npa` ni `ltd`; bloque `unfilled`; los mismos 9 hosts. El caso del EEE queda «sin verificar», bien declarado. No es bloqueante, pero conviene comprobarlo desde España (F5) |
| 7 | Respondida | La opción A durante la revisión está bien razonada. Falta el riesgo contractual (F4) y la incoherencia N2 |

**Las arquitecturas, en resumen.** P3: la 1 lo cumple con `ping`, salvo por F5; la 2, con «Maximize» desactivado; la 3, por construcción. P10: las tres lo cumplen al no cargar nada con GPC, y la 3 depende del proveedor, como se declara. P4: **ninguna lo trata** (F1). `ctpv_vid` y el endpoint: las tres conservan T4, pero el puente necesita los cambios de N1. Coste y riesgo para AdSense: la estimación es realista, salvo F3 y el riesgo de F4. La recomendación se sigue de las fuentes, con las salvedades de C2 y F5.

---

## Verificación de fuentes

Consultadas el 2026-12-09. «Coincide» quiere decir que la página existe y contiene lo atribuido.

| Fuente | Afirmación del documento (línea) | Resultado |
| --- | --- | --- |
| adsense/answer/13554116 | EEE y Reino Unido desde el 16-01-2024; Suiza desde el 31-07-2024; no certificada → no personalizados o limitados; regla de búsqueda; «Only traffic from a certified CMP…» (40-42, 49, 120) | Coincide |
| adsense/answer/13554020 | «you will not be eligible to serve personalized ads» (43) | Coincide |
| adsense/answer/9804260 | «Limited ads can serve»; «should not call Google's ad tag»; cadena TC inválida; TCF v2.3 desde el 01-03-2026; con la CMP de Google, nada que hacer (44, 45, 47) | Coincide |
| adsense/answer/11546682 | Los no personalizados usan cookies; los limitados no acceden a cookies (46) | Coincide |
| adsense/answer/10961068 | Mensajes compatibles con TCF v2.4 (48) | Coincide |
| adsense/answer/10960671 | «purposes for your own use»; None/Consent/Legitimate interest; IAB policies; «Manage options» (60-62) | Coincide |
| IAB CMP API v2 (GitHub) | `publisher.consents`, `legitimateInterests`, `customPurpose`; `gdprApplies` falso → solo 4 campos; `tcloaded` y `useractioncomplete` (64, 71, 86) | Coincide |
| developers.google.com/funding-choices/fc-api-docs | `CONSENT_DATA_READY` + `addEventListener` 2.2, invocado de nuevo si cambia la elección; `getGoogleConsentModeValues` con NOT_CONFIGURED; `showRevocationMessage` (65, 66, 73) | Coincide |
| adsense/answer/10923959 | Cuatro tipos de mensaje; no hay LGPD (81, 82) | Coincide. «No hay mensaje para el resto del mundo» se deduce de la lista, no de una frase |
| google.com/about/company/user-consent-policy | Ámbito EEE, Reino Unido y Suiza (83) | Coincide; **además dice que Google puede limitar o suspender el servicio (F4)** |
| adsense/answer/7670312 | «can be set in any region globally»; `requestNonPersonalizedAds` (84, 201) | Coincide |
| adsense/answer/16053245 y adsense/answer/16088460 | Casillas de Consent Mode desactivadas por defecto, para otros productos (119) | Coincide |
| ídem | «Solo actualiza a quien ve su mensaje; fuera, los valores los pone el sitio» (85) | **No lo dice** (C4) |
| adsense/answer/15610002 | Botón «No consentir» configurable por país (87) | Coincide |
| adsense/answer/7584263 | Tres métodos; metaetiqueta; «If we can't confirm…»; 2-4 semanas; `robots.txt` (100, 103, 104) | Coincide |
| adsense/answer/12169212 | «if you don't want to place the AdSense code snippet on your homepage»; otro método (101, 102) | Coincide |
| developers.google.com/tag-platform/security/guides/consent | Cuatro señales; «updated in November, 2023» (117) | Coincide |
| developers.google.com/tag-platform/security/concepts/consent-mode | Lista de etiquetas con comprobaciones integradas, sin AdSense (118) | Coincide |
| adsense/answer/1348695 | Texto obligatorio sobre terceros, Configuración de anuncios y aboutads (166) | Coincide |
| adsense/answer/48182 | «required to adhere…»; desactivar el servicio o la cuenta; actualizada en agosto de 2026 (167) | Coincide |
| adsense/answer/18189118 | Respaldo sin cadena TC; activado por defecto en la mayoría de casos; control de cuenta; «Optimize» desde mayo de 2026; no se desactiva en el respaldo; fecha 11-09-2026 (179-181) | Coincide. La razón 2 de la recomendación **exagera** su alcance (F5) |
| adsense/answer/10961479 y admanager/answer/9598414 | No mencionan GPC (188) | Coincide: hablan de IAB **GPP**, no de GPC |
| adsense/answer/10075997, 10113209 y 13695607 | Devuelven 404 (17) | Coincide (404) |
| vendor-list.consensu.org/v3/vendor-list.json | Proveedor 755 = Google (71) | Coincide. El documento lo marcó «sin verificar» (N3) |

**Marcas.** Las marcas «verificado», «documentado» y «sin verificar» están bien puestas, salvo en tres casos:

- la línea 85, documentada sin fuente (C4);
- el identificador 755, que es verificable (N3);
- la línea 50, «sin verificar», cuando la fuente existe (F4).

---

## Veredicto

**NO APTO.** Las tres razones son C1, F1 y F2. La investigación es sólida: 23 de las 24 filas de la tabla de fuentes coinciden y la prueba en navegador se reproduce. Aun así, no puede servir de base para la SDD 1.1 tal como está. El puente recomendado incumple P4, la rama de rechazo no se puede aplicar tal como está escrita y la descripción del PR recomienda lo contrario que el documento. Son correcciones acotadas, que no requieren volver a investigar desde cero.

**Auditorías anteriores.** Esta es la primera auditoría de I1; no hay observaciones previas.

## No verificado

- El comportamiento del cargador y de «Maximize message coverage» con una IP del EEE. Esta auditoría también salió por EE. UU.
- La configuración real de la cuenta de AdSense: «Privacidad y mensajes», «Maximize» y las finalidades de uso propio. Ni esta sesión ni la investigadora tienen acceso.
- Cuánto guarda Google la decisión del mensaje europeo, y los nombres de sus cookies.
- El precio de la CMP de Google y de las CMP de terceros, y su soporte de GPC.
- La compilación local con `npx astro build`: no se repitió porque el PR no cambia código.
