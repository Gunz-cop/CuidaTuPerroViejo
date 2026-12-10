# Auditoría de la SDD 1.2 · Modo `'tcf'` (§9.6) y ajustes asociados

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| Auditor | Claude Code, sesión auditora independiente. No redactó la SDD ni la corrige |
| Objeto | `docs/visitas/SDD.md` 1.2 en `origin/claude/jolly-davinci-rfb2fi`, commit `10a79c2`. Diferencia revisada: `git diff origin/main -- docs/visitas/SDD.md` |
| Contrastado con | `docs/visitas/decisiones.md` (P2, P3, P4, P10–P14 e interpretaciones); `investigacion-adsense.md` (I1); `investigacion-adsense-vf1.md` (V-F1); auditorías previas de `auditorias/` (sobre todo `2026-12-09-auditoria-sdd-v1.1.md`, `2026-12-09-verificacion-sdd-v1.1.1.md`, `2026-12-09-verificacion-pr-207-fase-0b.md`); código en `10a79c2` (igual a `main` en `src/`, `tests/` y `scripts/`): `src/lib/visitas/config.ts`, `consentimiento.ts`, `consentimiento-cookie.ts`, `version-consentimiento.ts`, `src/scripts/visitas.ts`, `src/scripts/aviso-cookies.ts`, `src/components/AvisoCookies.astro`, `src/pages/api/consentimiento.ts`, `src/layouts/BaseLayout.astro`, `scripts/csp-report-only.mjs`, `src/lib/csp-report-only.mjs`, `astro.config.mjs`, `tests/csp-report-only.test.ts`, `tests/visitas-script.test.ts`, `docs/seguridad-aplicada.md` (H9 y §3b) |
| Fuentes externas | <https://developers.google.com/funding-choices/fc-api-docs>, <https://support.google.com/adsense/answer/7670312>, IAB CMP API v2 (<https://github.com/InteractiveAdvertisingBureau/GDPR-Transparency-and-Consent-Framework/blob/master/TCFv2/IAB%20Tech%20Lab%20-%20CMP%20API%20v2.md>), <https://support.google.com/admanager/answer/9882911>. Consultadas el 2026-12-09. No se envió ninguna petición a `cuidatuperroviejo.com` ni se tocó producción, AdSense o Cloudflare |

Las líneas citadas como `SDD:n` son de `docs/visitas/SDD.md` en `10a79c2`.

## Veredicto

**NO APTO para encargar la implementación de la 2b** tal como está. El enfoque (P13, pausa, región por la CMP de Google, tabla de estados, condiciones antes de fusionar) es correcto y está mucho mejor acotado que el esbozo de la 1.1. Pero hay tres bloqueantes **acotados, que no exigen rediseño**:

- la clave `CONSENT_DATA_READY` no sirve para decidir la región (B1);
- la fila «`tcloaded` sin cookie» se contradice con lo que hace `showRevocationMessage()` (B2);
- las condiciones C1–C3 no tienen un entorno de prueba ejecutable antes del merge (B3).

Con B1–B3 corregidos y los huecos de F1 cerrados, la SDD pasaría a APTO con observaciones mediante una verificación limitada.

## Problemas de fondo

### F1 · La tabla de estados tiene huecos en las transiciones tardías y en los fallos del puente

- **Ubicación.** `SDD:452`, `:456-469`, `:475-476`.
- **Evidencia.** La tabla recorre bien las combinaciones estáticas: región × `eventStatus` × cookie vigente × GPC. Pero no define:
  1. **Región que llega después del plazo de 5 s con `gdprApplies: false`.** «Aviso tardío» (`:476`) solo cubre la llegada tardía de `true`. Con `false` tardío no se dice si la página sigue en «sin CMP» (pausada «responda lo que responda», `:468`) o pasa a las filas «Fuera». En móviles lentos, quien tenga cookie vigente se quedaría sin anuncios en páginas en las que la CMP sí respondió.
  2. **`useractioncomplete` en el EEE cuyo `POST /api/consentimiento` falla.** El aviso propio tiene un error visible (§9.2), pero el mensaje de Google no. En la página siguiente:
     - sin GPC, llega `tcloaded` sin cookie, se llama a `showRevocationMessage()` (`:462`) y se borra la decisión que el lector acaba de dar;
     - con GPC, la fila `:463` deja las peticiones **pausadas en todas las páginas** sin ningún aviso, aunque el lector sí respondió (la cadena TC es una respuesta explícita, §6 paso 1). Es un caso de «sin anuncios para siempre» hasta que pulse «Preferencias».
  3. **Lo que llega en la llamada inmediata de `addEventListener`.** El estándar la exige al registrarse, «with the current TC data» (CMP API v2, verificado). La SDD no dice qué hacer si esa primera llamada llega con `useractioncomplete`, por ejemplo porque el puente se registró después de que el lector respondiera en esa misma página o porque la CMP repite el último estado. Si el puente hace `POST` en cada carga, renueva `ctpv_consent` sin respuesta, contra P4 y «No se renueva sola» (`:385`). Si nunca lo hace, cae en el bucle del punto 2.
- **Qué debe cambiar.** Una fila o regla para cada uno de los tres casos. Además, entre las condiciones probadas desde el EEE, que el recorrido completo funcione: primera visita → mensaje → respuesta → `POST` único → página siguiente sin `POST` y sin volver a preguntar.

### F2 · El retroceso deja a quien rechazó con anuncios personalizados y reabre el intervalo de P12 sin decirlo

- **Ubicación.** `SDD:532`; §9.1 punto 4 (`:347`); §9.4 fila `null` (`:398`).
- **Evidencia.** Revertir la 2b vuelve al modo `null`: el cargador sin pausa y sin `requestNonPersonalizedAds`. Fuera del EEE, quien respondió «Rechazar» (`p0`) o envía GPC pasaría a recibir anuncios personalizados con cookies, contra su elección registrada y contra P2, P10 y P13. Además, el modo `null` con la cuenta aprobada es justo el riesgo que P12 limita a 30 días, y la SDD no dice si el plazo vuelve a contar, sigue corriendo o ya ha vencido.
- **Qué debe cambiar.** Declarar este efecto del retroceso y decidir:
  - si el retroceso deja una variante mínima, por ejemplo la línea de pausa sin puente, que deja todo sin anuncios, en vez del modo `null` puro;
  - o, si se mantiene la reversión pura, cómo se cuenta el plazo de P12 (decisión del propietario).

### F3 · La condición C1 tiene indicios en contra en V-F1 y no hay plan B preparado dentro del plazo de 30 días

- **Ubicación.** `SDD:445`, `:539`, `:549`; `investigacion-adsense-vf1.md:140-148`.
- **Evidencia.** En V-F1, la petición a `fundingchoicesmessages.google.com` (el script de la CMP) salió en 2 de 16 corridas sin pausa y en **0 de 16 con pausa**. Es una muestra pequeña y desde EE. UU., pero es el único dato disponible y apunta a que el cargador pausado quizá no cargue la CMP. C1, C2 y C3 solo se pueden probar con el mensaje publicado, es decir, tras la aprobación y ya dentro de los 30 días de P12. Si C1 falla, la SDD exige una versión nueva (`:421`), y la alternativa natural, la etiqueta independiente de Funding Choices, está prohibida expresamente (`:445`) sin preparar nada para ese caso: CSP, H9 ni pruebas. La SDD no relaciona C1 con este dato de V-F1.
- **Qué debe cambiar.** Citar V-F1 como riesgo de C1. Dejar redactada desde ya, como variante condicionada, la alternativa si C1 falla (qué etiqueta, dónde va, su efecto en H9 y en la Report-Only), para no gastar el plazo de P12 en redactarla.

### F4 · Riesgos para AdSense y para el lector que la SDD no declara

- **Ubicación.** §9.6 en general; `:466-467`, `:504-509`.
- **Evidencia y efecto.**
  1. **Ingresos fuera del EEE.** Sin muro y con un aviso no modal, quien no responde nunca recibe anuncios (`:466`). Tampoco quien envía GPC (`:467`) ni quien tenga bloqueada solo la CMP (`:469`). Es coherente con P13, pero la SDD no lo presenta como coste ni define cómo se medirá. El contador ya da la proporción `'n'`/`'g'` por país, pero el panel no la cruza con la región.
  2. **Cookies de la CMP fuera del EEE.** La región exige que la CMP de Google se cargue en todo el mundo (C2). La tabla «Cookies de Google» (`:507`) cita V-F1 («Ninguna»), pero en V-F1 no se cargó ninguna CMP. Que la CMP no escriba sus propias cookies o almacenamiento (`FCCDCF`, `FCNEC` u otras) a quien no ha respondido fuera del EEE está **sin verificar**, y C2 no pide observarlo.
  3. **Anuncios automáticos encima del aviso.** Con las peticiones ya reanudadas, «Preferencias de cookies» vuelve a mostrar el aviso propio (`:479`), que puede quedar tapado por un anuncio ancla o una viñeta de los anuncios automáticos. §9.2 solo protege el botón del asistente (`SDD:364`).
- **Qué debe cambiar.** Declarar los tres puntos. Añadir a C2 el registro de cookies y almacenamiento con la CMP cargada. Exigir en la 2b una captura de «Preferencias» con un anuncio ancla activo, o aceptar el riesgo por escrito.

## Contradicciones

### C1 · Fila «EEE, `tcloaded` sin cookie vigente y sin GPC»: «Reanudar con la cadena TC guardada» frente a `showRevocationMessage()`, que la borra

- **Ubicación.** `SDD:462`.
- **Evidencia.** La documentación de Google dice que `showRevocationMessage` «Clears the consent record and reloads the `googlefc` script to show the consent message» (fc-api-docs, verificado). La verificación de la 1.1.1 ya lo había citado (`verificacion-sdd-v1.1.1.md:47`). La misma fila ordena reanudar «con la cadena TC guardada», que la llamada acaba de borrar. El resultado depende del orden en que se ejecuten las dos cosas: la petición puede salir con la cadena antigua, sin cadena (y activar el respaldo de «Maximize message coverage», I1 `:187`) o mientras se muestra `cmpuishown`, lo que contradice la fila `:459`, que pide pausa con el mensaje a la vista. Como el puente reanuda una sola vez por página (`:475`), no hay forma de corregirlo después.
- **Qué debe cambiar.** Elegir una de dos opciones: mantener la pausa hasta el `useractioncomplete` que provoca la llamada, o no llamar a `showRevocationMessage()` en esa página y reanudar. Recomiendo la primera, que coincide con la fila `cmpuishown` y con P4. Es el bloqueante B2.

### C2 · P13 dice «con GPC, peticiones pausadas»; la tabla reanuda con GPC si hay una respuesta explícita

- **Ubicación.** `SDD:460` («con o sin GPC»), `:464-465` y `:481`, frente a P13 en `decisiones.md` («Con GPC, o mientras el lector no responde, … pausadas»).
- **Evidencia.** Que una respuesta explícita prevalezca sobre GPC es una regla antigua de la SDD (§6, paso 1; §9.2) y es razonable, pero P13 no la recoge, y la SDD la aplica a los anuncios sin anotarla como interpretación.
- **Qué debe cambiar.** Anotarla en `decisiones.md` como interpretación del dueño de la SDD sobre P13 y hacerla ratificar, como se hizo con P2 y P11.

## Incoherencias

### I1 · Requisito de fusión 2 más corto que la configuración que exige

- **Ubicación.** `SDD:511-518` frente a `:537`.
- **Evidencia.** La configuración pide cuatro cosas: las finalidades 1, 8 y 9 en «uso propio», «No consentir» visible, «Optimize consent message» desactivado y «Maximize message coverage» desactivado. El requisito 2 resume (a)–(c) y omite «No consentir» y «Optimize». Ninguno de los dos dice que las finalidades 8 y 9 deben ir con **consentimiento** como base jurídica, no con interés legítimo. El estándar separa `publisher.consents` de `publisher.legitimateInterests` (CMP API v2, verificado). Si se configuran con interés legítimo, `medicion` (`:473`) saldría siempre falsa.
- **Qué debe cambiar.** Que el requisito 2 enumere las cuatro opciones y exija la base jurídica «consentimiento» para 1, 8 y 9.

### I2 · Una comprobación de fusión sin número de condición y condiciones que faltan

- **Ubicación.** `SDD:421`, `:538-545`.
- **Evidencia.**
  - «Tras reanudar con un rechazo, `/pagead/ads` lleva `gdpr=1` y `gdpr_consent`» (`:541`) no tiene número, aunque `:421` dice que lo no verificado lleva la marca «condición Cn».
  - Tampoco hay condición para:
    - `gdprApplies: true` en el Reino Unido y Suiza (el principio de `:425` los incluye);
    - el recorrido completo y la ausencia de `POST` en la segunda página (F1);
    - las cookies de la CMP fuera del EEE (F4).
- **Qué debe cambiar.** Numerarlas todas (C6 y siguientes) o explicar por qué alguna no es condición.

### I3 · ¿Quién atiende «Preferencias de cookies» en el modo `'tcf'`?

- **Ubicación.** `SDD:477-479` y `:486`; `src/scripts/aviso-cookies.ts:84-86`.
- **Evidencia.** Hoy `aviso-cookies.ts` enlaza `[data-preferencias-cookies]` a `mostrar()`. En el EEE, §9.6 manda que ese botón llame solo a `showRevocationMessage`. La SDD dice que, con `'tcf'`, `aviso-cookies.ts` «no decide por sí mismo si aparece», pero no dice quién atiende el clic ni cómo se comunican el aviso y el puente («Al recibir 204, el puente aplica la fila», `:492`, cuando el `fetch` lo hace el aviso). Si los dos escuchan el clic, en el EEE se abrirían los dos avisos (P3).
- **Qué debe cambiar.** Asignar el clic a una sola pieza y definir la interfaz entre aviso y puente, por ejemplo un evento del DOM con el resultado.

### I4 · `CONSENTIMIENTO_VERSION = 2` choca con la 1.2-R y su motivo no aplica viniendo de `null`

- **Ubicación.** `SDD:384`, `:522`, `:524`, `:557`, `:677`.
- **Evidencia.**
  - Viniendo del modo `null` no existe ninguna cookie `v1`: el endpoint responde 404 (`src/lib/visitas/consentimiento.ts:59`). Así que «para que vuelva a preguntar a quien tenga una cookie `v1`» solo aplica viniendo de `'propio'`, y ese caso ya exige otra versión de la SDD (`:524`).
  - La 1.2-R (§9.7) también sube a `2`, con otro significado. En el camino rechazo → 1.2-R → aprobación, una cookie `v2` de la 1.2-R contaría como vigente en el modo `'tcf'`, porque la comprobación es `>=` (`consentimiento-cookie.ts:28`, `visitas.ts:22`).
- **Qué debe cambiar.** Reservar números distintos por modo o declarar que la versión que lleve de `'propio'` a `'tcf'` fija la numeración.

### I5 · La cifra de valores de `ctpv_consent` sigue sin cuadrar (X-N4 sin resolver)

- **Ubicación.** `SDD:32` (I-1: «cuatro valores posibles por versión») frente a `:381` («solo hay ocho valores posibles»).
- **Evidencia.** X-N4 (`verificacion-sdd-v1.1.1.md:111-113`) pidió corregirlo. La 1.2 conserva las dos cifras.

## Bloqueantes

### B1 · `CONSENT_DATA_READY` no da la región a tiempo. Bloquea el relevo y la implementación de la 2b

- **Ubicación.** `SDD:450`, `:452`, `:459`, `:468`.
- **Evidencia (verificada en fc-api-docs).**
  - Las funciones con `CONSENT_DATA_READY` se ejecutan «when user consent gathered under a supported consent framework is known (either from a prior execution or once the user interacts with the consent message)» y «only when user consent is collected and accessible using the IAB TCF v2 API».
  - La clave que avisa de que la API existe es `CONSENT_API_READY`: «executed when the APIs for supported consent frameworks are defined and callable». Es la que usa el propio ejemplo de Google para mostrar u ocultar el enlace según `gdprApplies`.
- **Efectos.**
  1. **Primera visita en el EEE.** El mensaje de Google está a la vista, pero no hay datos de consentimiento hasta que el lector responde. El puente no recibe región, vence el plazo de 5 s (`:452`) y aplica «sin CMP» (`:468`): muestra el **aviso propio encima del mensaje de Google**. Son dos avisos para casi todo el público europeo, contra P3. Además, la fila `cmpuishown` (`:459`) no se puede observar.
  2. **Fuera del EEE.** Si la CMP no ejecuta `CONSENT_DATA_READY` cuando el TCF no se aplica («as long as TCF v2 applies to this user»; **sin verificar**), no llega nunca `gdprApplies: false`. Todo el tráfico de fuera caería en «sin CMP», con las peticiones pausadas en todas las páginas. C2 lo detectaría, pero después de la aprobación y dentro del plazo de P12.
- **Qué debe cambiar.** Decidir la región con `CONSENT_API_READY` y `addEventListener` o `ping`, que se llaman de inmediato. Reservar `CONSENT_DATA_READY`, si hace falta, para leer decisiones. Revisar el plazo de 5 s en función de esa clave.

### B2 · Contradicción de la fila `:462`. Bloquea el relevo y la implementación de la 2b

Es C1. El implementador no puede cumplir a la vez «Reanudar con la cadena TC guardada» y `showRevocationMessage()`.

### B3 · Las condiciones C1–C3 no tienen un entorno ejecutable antes del merge. Bloquea la fusión de la 2b y conviene resolverlo antes del relevo

- **Ubicación.** `SDD:421`, `:538-545`; §7, paso 2 (`SDD:221`: «las vistas previas están apagadas»).
- **Evidencia.**
  - C1 y C3 se prueban «desde una conexión del EEE», y C2 «sobre una compilación local», pero la 2b sin fusionar no está publicada en ningún sitio con el dominio `cuidatuperroviejo.com`.
  - El mensaje de «Privacidad y mensajes» se configura por sitio. Que la CMP sirva el mensaje o responda `gdprApplies` en `localhost` está **sin verificar**. V-F1 vio la petición `fundingchoicesmessages.google.com/i/ca-pub-…` desde `localhost`, pero sin mensaje publicado.
  - Sin un entorno definido, las condiciones solo se podrían comprobar en producción, es decir, después del merge, contra `:421`.
- **Qué debe cambiar.** Definir el entorno: por ejemplo, la técnica de V-F1 (interceptar el documento de producción en el navegador e insertar la línea de pausa y el puente compilado), sin desplegar nada. Decir quién lo prepara (la sesión implementadora entrega el script y la lista) y quién lo ejecuta desde el EEE (el propietario). Si se descarta, declarar que C1–C3 se comprueban en producción y que el retroceso (F2) es la red de seguridad.

## Observaciones menores

- **N1 · El puente podría quedar en línea.** `astro.config.mjs:98` solo saca como archivo los JS que contienen `/api/visita` o `/api/consentimiento` (`seguridad-aplicada.md:86`). Si `puente-tcf.ts` delega el `POST` en el aviso y pesa menos de 4 KB, Astro lo metería en línea, contra «no en línea» (`SDD:434`), y añadiría otro hash a la Report-Only. La SDD debe pedir que se amplíe la excepción o que una prueba lo compruebe.
- **N2 · Longitud de la Report-Only.** La línea de pausa añade un hash a una cabecera limitada a 2000 caracteres. Si se supera, el build **omite** la cabecera (`scripts/csp-report-only.mjs:68-71`). La prueba H9 (`SDD:530`) dice «si la cabecera está en el build», así que una omisión pasaría sin fallo. Debe exigirse que la cabecera esté presente.
- **N3 · Versión del API TCF.** La página de AdSense ya remite a TCF v2.3 (support.google.com/adsense/answer/7670312, verificado). I1 usa `addEventListener` con `2.2`. La SDD no fija el parámetro de versión: conviene usar `0` («la última», como el ejemplo de Google) o declararlo.
- **N4 · Anuncios limitados.** `SDD:425` y `:506` los dan por hechos para quien rechaza en el EEE. Google los condiciona a la transparencia de los fines especiales y de Google como proveedor (support.google.com/admanager/answer/9882911, verificado; la página de AdSense equivalente no se pudo consultar). Quien además se opone al interés legítimo puede no recibir ningún anuncio. Basta declararlo.
- **N5 · Pruebas propias desde el EEE.** Las pruebas con anuncios reanudados generan impresiones en la cuenta del propietario. La lista de comprobación debe recordar que no se hace clic y que, si existe, se usa la vista previa de Google.
- **N6 · Interpretación sin ratificar.** «Sobre P2, con P13» se añadió en `decisiones.md` bajo «ratificadas por el propietario (2026-12-09)» sin constancia de esa ratificación en el diff. Si P13 la incluye, decirlo; si no, ratificarla.
- **N7 · Documentos que no siguen a la SDD.** `docs/visitas/README.md:17` y `:20` siguen en «SDD 1.1.5». Tampoco hay relevo de la 2b en `relevos/`: `fase-2-aviso-personas.md:8` solo la anuncia. Hace falta un relevo antes de encargarla.
- **N8 · Fila de políticas.** La fila «Políticas: consentimiento, personas y estado de AdSense» de §4 (`SDD:76`) solo nombra la fase «2 (activación)». La 2b también las cambia (`:546`).

## Respuesta a las preguntas del encargo

1. **Tabla de estados.** Las combinaciones estáticas están completas y cumplen P13, P10, P4 y P3 sobre el papel. Fallan:
   - la clave de región (B1), que provoca dos avisos en el EEE y anuncios perdidos fuera;
   - la fila `:462` (C1);
   - las transiciones tardías y los fallos del `POST` (F1).

   Ningún estado emite cookies del contador sin respuesta: lo garantiza «solo el lector emite cookies» (`:471`), con la salvedad de F1.3. Hay estados de «sin anuncios para siempre»: la cadena TC con GPC y sin cookie, y la CMP bloqueada.
2. **Uso del API.** `ping` y `addEventListener` como fuente de `gdprApplies` son correctos; el estándar admite `undefined` en `ping` y llamadas inmediatas (CMP API v2, verificado). `CONSENT_DATA_READY` es incorrecto para decidir la región (B1). `publisher.consents` y el proveedor 755 están bien marcados como condición, pero falta la base jurídica (I1).
3. **Condiciones y requisitos.** Están asignados de forma razonable, pero:
   - no se pueden ejecutar antes del merge sin un entorno definido (B3);
   - falta numerar una condición y añadir otras (I2);
   - el requisito 2 está incompleto (I1).
4. **Contradicciones.** Con P13 en el tratamiento de GPC (C2), con la 1.2-R en la versión de la cookie (I4) y en I-1 frente a §9.3 (I5). Con H9 y la CSP no hay contradicción; solo los riesgos de N1 y N2.
5. **Riesgos no declarados.** Los de F2, F3 y F4.

## Estado de observaciones anteriores

| Origen | Observación | Estado en la 1.2 |
| --- | --- | --- |
| Verificación de I1 | V-F1 (pausa con anuncios automáticos) | **Resuelto** con `investigacion-adsense-vf1.md` y C5 (`:446`, `:545`) |
| | V-F2 (GPC en el EEE) | **Resuelto** con P13 y su riesgo residual declarado (`:482`) |
| | V-N1 (`showRevocationMessage()` automático) | **Resuelto** como condición C3, pero su fila es incoherente (C1) |
| Auditoría 1.1 / verificación 1.1.1 | Requisitos de redacción de la 1.2 (V-F1, decisiones, condiciones) | **Resueltos**: P13 y las marcas Cn |
| | Responder durante el intervalo de P12 y que la 2b vuelva a preguntar | **Resuelto**: se acepta y se declara (`:345`) |
| | X-N4 (número de valores de `ctpv_consent`) | **Sin resolver** (I5) |

## Lo que no se pudo verificar

- Nada del comportamiento real de la CMP de Google: si se carga con la línea de pausa (C1), si responde `gdprApplies: false` fuera del EEE o en `localhost` (C2, B3), si `CONSENT_DATA_READY` se ejecuta para quien no está sujeto al TCF, y qué cookies escribe fuera del EEE (F4). Esta sesión no tiene salida europea ni acceso a la cuenta.
- Qué `eventStatus` trae la llamada inmediata de `addEventListener` en la CMP de Google tras una respuesta en la misma página o en cargas posteriores (F1.3).
- Que la CMP de Google rellene `publisher.consents` y con qué base jurídica configura «uso propio» por defecto (I1).
- `gdprApplies: true` en el Reino Unido y Suiza con la CMP de Google.
- La página de AdSense sobre anuncios limitados (`answer/10105877` devolvió 404). Se usó la de Ad Manager.
- La longitud actual de la cabecera Report-Only: no se compiló el sitio en esta auditoría (N2).
