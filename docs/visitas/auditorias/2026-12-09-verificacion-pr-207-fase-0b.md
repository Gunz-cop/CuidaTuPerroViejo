# Verificación del PR #207 · Fase 0b, investigación I1 (versión 2)

| | |
| --- | --- |
| PR | [#207](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/207), rama `investigacion/visitas-adsense`, versión 2 en `de7e0bc`, merge de `main` en `234a36e`, `TODO.md` en `bb5b47c` |
| Auditoría que se verifica | `docs/visitas/auditorias/2026-12-09-auditoria-pr-207-fase-0b.md` (NO APTO) |
| Documento verificado | `docs/visitas/investigacion-adsense.md` en `bb5b47c` (327 líneas) y `TODO.md` |
| Referencias | SDD 1.0.3 (`origin/feature/visitas-fase-1:docs/visitas/SDD.md`), §2, §4, §6 y §9; `docs/visitas/decisiones.md` |
| Auditor | Claude Code, sesión independiente. No corrige el documento |
| Fecha de consulta de todas las fuentes | 2026-12-09 |

**Alcance.** Verificación limitada: solo las correcciones pedidas en la primera auditoría y las afirmaciones o URL nuevas o modificadas. Las líneas citadas son de `investigacion-adsense.md` en `bb5b47c`, salvo que se indique otro archivo.

**Método.** `git diff bca438b origin/investigacion/visitas-adsense -- docs/visitas/investigacion-adsense.md TODO.md`, lectura del cuerpo del PR con `gh api repos/Gunz-cop/CuidaTuPerroViejo/pulls/207 --jq .body`, descarga con `curl` (versión `hl=en`) de cada URL nueva o con atribución nueva y búsqueda de la frase atribuida.

**Límites de la fase: se cumplen.** `git diff --stat origin/main origin/investigacion/visitas-adsense` solo muestra `TODO.md` (4 líneas) y `docs/visitas/investigacion-adsense.md`. El merge `234a36e` solo trae lo ya fusionado (#208, `004eb64`, presente en `origin/main`). Sin cifras de audiencia ni de ingresos (I-7): las únicas cifras de `TODO.md` (línea 53, Search Console) ya estaban en `main` y el PR no las toca.

---

## 1. Problemas de fondo

### V-F1 · La tabla de estados del cargador depende de que `pauseAdRequests` pause los anuncios automáticos, y eso no está documentado. No bloqueante

- **Evidencia.** Líneas 208-217: la tabla de estados para `'n'`, `'r'` y `'g'` se basa en `pauseAdRequests=1`. El sitio no tiene bloques `<ins class="adsbygoogle">`: el único uso es el cargador de `src/layouts/BaseLayout.astro:427`, con `?client=`, es decir, anuncios automáticos. La petición `/pagead/ads` que se vio en la prueba de la pregunta 6 la origina ese modo.
- **Lo que dice la fuente.** <https://support.google.com/adsense/answer/7670312> (2026-12-09) describe `pauseAdRequests` para el «AdSense asynchronous ad code»: «You must do this before triggering any ad requests by using adsbygoogle.push(...)». No menciona los anuncios automáticos.
- **Por qué importa.** Si los anuncios automáticos no respetan la pausa, en `'n'` y en `'g'` se piden anuncios sin respuesta. Eso rompe P2 y P10 en esa tabla, y también la razón 3 de la recomendación (línea 274).
- **Qué debe resolverse.** Marcar como «sin verificar» que la pausa cubra los anuncios automáticos y añadirlo a la lista final. Antes de la fase 2, hay que comprobarlo en el navegador: con `pauseAdRequests=1`, no debe aparecer `/pagead/ads`.

### V-F2 · Con GPC en el EEE, la arquitectura 1 deja el cargador sin CMP y sin decir qué pasa. No bloqueante

- **Evidencia.** Línea 229: «Con GPC no se carga la CMP de Google, las peticiones de anuncio quedan pausadas». Línea 217: «Para el EEE manda el TCF». Pero con GPC no se carga la CMP, así que en el EEE no hay TCF. Lo que queda es la etiqueta estática, que se descarga en todos los estados (línea 215: `'g'` → «Se descarga») y hace sus propias peticiones (Sodar, `zrt_lookup`).
- **Cambio de criterio.** En la versión 1 decía: «Con GPC no se carga ni la CMP ni el cargador». Ahora el cargador se descarga también con GPC. La fuente lo atenúa: «no new cookies will be set» (<https://support.google.com/adsense/answer/7670312>, 2026-12-09). Así que P2 («quien rechaza no recibe cookies») queda cubierto en lo que respecta a cookies nuevas. Aun así, siguen saliendo peticiones a Google sin consentimiento desde el EEE. Es el mismo riesgo de ePrivacy que la opción A (línea 162), que ya no sería temporal.
- **Qué debe resolverse.** Decir de forma explícita que la tabla de estados se aplica también en el EEE con `'g'` y declarar ese riesgo residual. Es una decisión del propietario, igual que la variante estricta de la línea 217.

## 2. Contradicciones

### V-C1 · La rama de rechazo aplica la opción C, pero no se enumera su cambio en la SDD. No bloqueante

- **Evidencia.** Líneas 299-310: tras un rechazo, «arquitectura 2 sin cargador», es decir, retirar el cargador y dejar la metaetiqueta. Eso es la opción C (línea 164), de la que el propio documento dice ahora: «contradice la regla de §9 (“AdSense queda como hoy”)». La lista «Cambios que implica en la SDD» (líneas 278-286) solo cubre la arquitectura 1. La SDD §9 (`origin/feature/visitas-fase-1:docs/visitas/SDD.md:324`) dice: «Hasta que I1 se apruebe, la fase 2 no se encarga y AdSense queda como hoy».
- **Por qué no bloquea.** Después de un rechazo no hay ninguna revisión que arriesgar, y el documento sí declara el coste de H9 (línea 308).
- **Qué debe resolverse.** Añadir los cambios de la rama de rechazo:
  - §9: aviso propio también en el EEE y retirada temporal del cargador;
  - §4: reposición del cargador antes de la siguiente solicitud;
  - el estado del cargador en el EEE cuando vuelva antes de la aprobación. Hasta que haya cuenta aprobada no hay mensaje de Google, así que es la arquitectura 2 con cargador, la de mayor riesgo con «Maximize message coverage» (línea 196).

## 3. Incoherencias

### V-N1 · `showRevocationMessage()` se usa de forma automática al cargar, y la documentación solo la muestra tras un clic. No bloqueante

- **Evidencia.** Líneas 78 y 230: si caduca `ctpv_consent` y llega `tcloaded`, la pieza llama a `googlefc.showRevocationMessage()` sin que el lector haga nada.
- **Lo que dice la fuente.** <https://developers.google.com/funding-choices/fc-api-docs> (2026-12-09) dice: «Clears the current EU regulations consent record, if present, and shows the EU regulations message again to allow the user to change their consent decision». Eso respalda que se vuelva a preguntar de verdad (P4). Pero su único ejemplo es un enlace que se pulsa, y la página añade: «The only supported way to invoke any function is by adding it to the callbackQueue».
- **Qué debe resolverse.** Marcar como «sin verificar» que la llamada automática al cargar funcione sin conflicto con el mensaje que Google pueda mostrar por su cuenta. Indicar que se invoca a través de `googlefc.callbackQueue`.

### V-N2 · «Una cuenta rechazada no sirve anuncios» no lleva marca ni fuente. Nit

- **Evidencia.** Línea 301. Es la premisa de «Por qué basta» en la rama de rechazo.
- **Qué debe resolverse.** Citar una fuente o marcarla «sin verificar». Es razonable, y la conclusión no cambia.

## 4. Bloqueantes

Ninguno encontrado.

Qué se revisó para afirmarlo:

- **C1.** Comprobado en el cuerpo del PR.
- **F1.** Comprobados sus cuatro puntos en las líneas 76-81, 230, 246, 262 y 275.
- **F2.** Comprobados sus tres puntos en las líneas 299-310.
- **Nuevos hallazgos.** V-F1, V-F2, V-C1, V-N1 y V-N2 afectan a la fase 2 o a la SDD 1.1, no a la aprobación de I1 como base, y ninguno contradice la recomendación A mientras dure la revisión.

---

## Estado de las observaciones anteriores

| # | Pedido | Estado | Evidencia |
| --- | --- | --- | --- |
| **C1** (bloq.) | La descripción del PR debe recomendar la opción A | **Resuelto** | Cuerpo del PR, sección «Recomendación»: «Mientras dure la revisión de AdSense en curso: opción A. El cargador no se toca». Ya no menciona retirar el cargador durante la revisión |
| **F1** (bloq.) | P4 en cada arquitectura | **Resuelto** | Arquitectura 1, línea 230; arquitectura 2, línea 246; arquitectura 3, línea 262 |
| | Caducidad de `ctpv_consent` alineada con la cadena TC | **Resuelto** | Líneas 77-81: no se compara con la cadena. La cookie solo nace de `useractioncomplete` y dura 395 días. Si Google vuelve a preguntar antes, llega otro `useractioncomplete`. La alternativa con `LastUpdated` se descarta con motivo |
| | Solo cookies tras `useractioncomplete`; al caducar, se vuelve a preguntar | **Resuelto**, con V-N1 | Líneas 77-78: con `tcloaded`, «nunca» llama al endpoint; al caducar, `showRevocationMessage()`. La fuente confirma que borra el registro y vuelve a mostrar el mensaje |
| | Plazo de Google: con fuente o «sin verificar» | **Resuelto** | Línea 72, marca «Sin verificar», y lista final, línea 321 |
| **F2** (bloq.) | Mecanismo de región y coste | **Resuelto** | Líneas 300-305: con el mismo aviso en todo el mundo no hace falta decidir la región. El coste de la alternativa `request.cf.country` (`GET /api/region`) queda explicado |
| | Por qué basta el aviso propio en el EEE | **Resuelto**, con V-N2 | Líneas 301-304: sin cargador no hay peticiones a Google ni respaldo de «Maximize» |
| | P2 y el panel como decisión del propietario | **Resuelto** | Línea 306: P2 se cumple; ruptura de serie en el panel al pasar a la arquitectura 1, «Es una decisión del propietario» |
| F3 | Cargador en `'n'`, `'r'` y `'g'` fuera del EEE; rehacer la razón 3 | **Resuelto**, con V-F1 y V-F2 | Tabla en las líneas 210-215; razón 3 condicionada en la línea 274. Citas de `pauseAdRequests` comprobadas |
| F4 | Riesgo contractual de la opción A | **Resuelto** | Líneas 37, 51-52 y 162; cita comprobada |
| F5 | «Maximize» hoy y en la arquitectura 1; comprobación desde España | **Resuelto** | Líneas 192-196, 227, 273, 295 y 322 |
| C2 | «Gratuita» sin fuente | **Resuelto** | Línea 272: «sin pagar a otro proveedor (el precio […] no consta: sin verificar)». La línea 233 ya no dice «Gratis» |
| C3 | Pregunta 1 frente a la política de la UE | **Resuelto** | Igual que F4 |
| C4 | La línea 85 atribuía algo que las fuentes no dicen | **Resuelto** | Línea 93, ahora «Sin verificar», con la razón |
| N1 | Cambios en §4, §6 y §9; puente fuera de `visitas.ts` | **Resuelto**, con V-C1 para la rama de rechazo | Líneas 74 y 278-286. Comprobado contra la SDD §6: `visitas.ts` sigue leyendo solo `ctpv_consent` y envía `'n'` sin cookie |
| N2 | La opción C también contradice §9 | **Resuelto** | Línea 164 |
| N3 | Proveedor 755, documentado | **Resuelto** | Línea 71; se quitó de la lista final |
| N4 | I-1 frente a las arquitecturas | **Resuelto** | Línea 219, que deja la redacción al dueño de la SDD; línea 286 |

## Fuentes nuevas o con atribución nueva

Consultadas el 2026-12-09.

| Fuente | Afirmación (línea) | Resultado |
| --- | --- | --- |
| <https://www.google.com/about/company/user-consent-policy/> | «If you fail to comply with this policy, we may limit or suspend your use of the Google product and/or terminate your agreement» (37, 51, 162) | Coincide, literal |
| <https://vendor-list.consensu.org/v3/vendor-list.json> | Proveedor 755 = «Google Advertising Products» (71) | Coincide (`lastUpdated` 2026-12-03) |
| <https://developers.google.com/funding-choices/fc-api-docs> | `showRevocationMessage()` vuelve a mostrar el mensaje (78, 230) | Coincide: «Clears the current EU regulations consent record, if present, and shows the EU regulations message again». Ejemplo solo con clic (V-N1) |
| <https://support.google.com/adsense/answer/10961068> | El mensaje tiene «Consentir», «No consentir» y «Gestionar opciones» (78) | Coincide en el formato de tres botones («Do not consent, Consent, Manage options»). El formato de dos botones no lleva «No consentir»: la línea 225 exige configurarlo |
| <https://support.google.com/adsense/answer/7670312> | «This technique blocks ad requests from being sent, but various scripts are still loaded» y «If you don't set `pauseAdRequests=0`, no ads will appear» (208) | Coincide, literal. Solo para el código asíncrono con `adsbygoogle.push` (V-F1) |
| ídem | Los no personalizados también usan cookies (214) | Coincide: «they do use cookies to allow for frequency capping and aggregated ad reporting» |
| <https://support.google.com/adsense/answer/18189118> | «Optimize» no se desactiva en el respaldo (192-196) | Coincide (ya comprobada en la primera auditoría) |
| [PR #208](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/208) | Fusionado el 2026-12-09 (162, 179; `TODO.md:66`) | Coincide: `004eb64` está en `origin/main` |

**Marcas.** Están bien puestas en todo lo cambiado, con tres excepciones:

- la llamada automática a `showRevocationMessage()` (V-N1);
- `pauseAdRequests` con anuncios automáticos (V-F1);
- «Una cuenta rechazada no sirve anuncios» (V-N2).

Las marcas corregidas a petición de la primera auditoría (líneas 51-52, 71, 72 y 93) son correctas.

## Veredicto

**APTO con observaciones.** Los tres bloqueantes (C1, F1 y F2) están resueltos, y las diez observaciones no bloqueantes también. Las fuentes nuevas dicen lo que se les atribuye. Las observaciones nuevas (V-F1, V-F2, V-C1, V-N1 y V-N2) se pueden resolver al redactar la SDD 1.1 o en una versión 3 del documento, sin volver a auditar I1 entera. El merge sigue necesitando la autorización del propietario.

## No verificado

- Si `pauseAdRequests=1` pausa los anuncios automáticos (V-F1). No se probó en el navegador porque requiere cambiar el HTML.
- El comportamiento en el EEE: esta sesión también sale por EE. UU.
- La configuración de la cuenta de AdSense.
- Lo que la versión 2 sigue marcando «sin verificar» (líneas 314-327): no se volvió a investigar.
- La compilación con `npx astro build`: no se repitió porque el PR no cambia código.
- Las fuentes que la versión 2 no tocó: se dan por buenas según la primera auditoría.
