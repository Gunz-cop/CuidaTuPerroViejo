# Verificación de la SDD 1.1.1 del contador de visitas

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| Tipo | Verificación limitada de las correcciones pedidas en `auditorias/2026-12-09-auditoria-sdd-v1.1.md` (APTO con observaciones; bloqueantes B1, B2 y B3) |
| Verificado | `git diff 082c900..52ff662 -- docs/visitas/` en la rama `claude/jolly-davinci-rfb2fi`: `SDD.md` (1.1 → 1.1.1), `decisiones.md`, `README.md` y `relevos/fase-2-aviso-personas.md`. Las líneas citadas son de `52ff662` salvo que se indique otra cosa |
| Contrastado con | I1 versión 2 (`git show bb5b47c:docs/visitas/investigacion-adsense.md`); su verificación (`git show 1eefa2d:docs/visitas/auditorias/2026-12-09-verificacion-pr-207-fase-0b.md`); código en producción: `src/lib/visitas/*.ts` (sobre todo `config.ts`, `visita.ts` y `panel.ts`), `src/pages/api/visita.ts`, `src/scripts/visitas.ts`, `src/lib/request-origin.ts`, `src/layouts/BaseLayout.astro`, `tests/csp-report-only.test.ts`, `scripts/visitas/verificar-worker.mjs`; `docs/seguridad-aplicada.md` (H9) y las dos políticas |
| Marco | `docs/metodologia-agentes.md` (contenido mínimo de las auditorías); decisión del propietario del 2026-12-09, tal como la recoge el encargo: «aprobar la recomendación de I1: opción A mientras dure la revisión; arquitectura 1 si aprueba; arquitectura 2 sin cargador si rechaza» |
| Rol | Sesión auditora independiente. No corrige: este informe es el único archivo escrito. Sin commit, push, merge ni comentarios en GitHub |
| Veredicto | **APTO con observaciones.** B1 y B3 están levantados. B2 queda resuelto en el documento, pero sigue abierto hasta que el propietario decida P12; no afecta al PR A. **El relevo del PR A se puede encargar ya.** Antes conviene aplicar X-N1, que es un cambio de una o dos líneas |

## Qué se revisó

- Cada uno de los 20 hallazgos de la auditoría de la 1.1 (F1–F4, C1–C6, N1–N9, con B1–B3) frente al diff y frente a la SDD 1.1.1 entera (582 líneas).
- Las piezas nuevas (§4 «Sin cambios públicos», el párrafo de P12 en §9.1, §9.2 en caso de fallo, §9.3 sobre retirada y ráfagas, la columna de cookies de §9.4, §9.6 dividida en redactar y fusionar, y §9.7) frente a §2, §6, §7, §7.1, §10, §11 y §13.
- Lo que dice la SDD de Google frente a la línea de I1 que lo respalda y a su marca.
- Cada criterio del relevo del PR A, para ver si se puede ejecutar con el código actual y el arnés existente, y si deja alguna decisión al implementador.
- La tabla «Del propietario» de `decisiones.md` frente a la decisión literal del propietario y al texto de la «Recomendación» de I1 (I1:268-312).
- I-7: el diff no contiene cifras de audiencia ni de ingresos. Las únicas cifras son límites técnicos y plazos (395 días, 10 s, 30 días, 60 por 60 s).

No se compiló ni se ejecutaron pruebas: el cambio es solo de documentación y el contenedor no tiene `node_modules` (ver «No verificado»).

---

## 1. Problemas de fondo

Ninguno encontrado.

Qué se revisó para afirmarlo:

- **Opción A y P11.** El modo `null` solo vale durante la revisión (`SDD.md:332`, `:338`). El intervalo posterior a una aprobación queda declarado y pendiente de decisión (P12, `decisiones.md:25`). Ya no se presenta como algo autorizado.
- **Retirada.** Si la llamada falla, el aviso se queda visible con un error (`SDD.md:358`), así que una retirada desde el pie ya no se pierde en silencio. I-5 se sigue cumpliendo, porque el aviso no es modal (`:353`).
- **Rama de rechazo.** Ya no hay bloqueo circular: la 1.2-R no exige una aprobación (`SDD.md:433`, `:441`).
- **Privacidad de `ctpv_consent`.** Sin marca de tiempo (`SDD.md:371`), la cookie ya no identifica a nadie. La caducidad la da `Max-Age` (`:375`). Ningún apartado usaba `emitido_s`, y la regla de I1 tampoco (I1:81, «no hace falta comparar marcas de tiempo»).
- **Coste de D1.** La retirada pasa por `VISITA_LIMIT` con una clave propia (`SDD.md:382`). Usa un binding que ya existe (`:559`) y sigue el patrón de `visita.ts:100-111`.
- **Código en producción.** `visita.ts:163-164` solo comprueba `AVISO_COOKIES_DESDE !== null`, y `panel.ts:105-108` deja el día de inicio como completo. La SDD asigna los dos cambios al PR A (`SDD.md:240` y `:503`; relevo:25-26), así que no contradice lo que está desplegado.

## 2. Contradicciones

### X-C1 · Publicar el mensaje con «uso propio» el día de la aprobación no evita volver a preguntar en la 2b. Gravedad: media-baja. No afecta al PR A

- **Evidencia.**
  - `SDD.md:341`: el propietario publica el mensaje «ya con el "uso propio" (finalidades 1, 8 y 9), para no tener que volver a preguntar en la 2b».
  - `SDD.md:409`: el puente «**solo** llama a `POST /api/consentimiento` con `eventStatus === 'useractioncomplete'`. Con `tcloaded` nunca emite cookies».
  - `SDD.md:412`: «si llega `tcloaded` sin `ctpv_consent` vigente, se llama a `googlefc.showRevocationMessage()`». Lo mismo dicen I1:77-78.
  - La verificación de I1 cita la fuente: `showRevocationMessage()` «Clears the current EU regulations consent record» (1eefa2d, línea 51).
- **Por qué importa.** Quien responde al mensaje de Google durante el intervalo no recibe `ctpv_consent`, porque no hay puente. Cuando se fusione la 2b, su navegador dará `tcloaded` sin cookie, y la regla de `:412` borrará su decisión y le volverá a preguntar, también por la publicidad. La razón que da el punto 2 no se cumple con el diseño de la propia §9.6. Además, el argumento forma parte de lo que se presenta al propietario para decidir P12.
- **Corrección.** Una de dos:
  - quitar «para no tener que volver a preguntar en la 2b» y declarar que la 2b volverá a preguntar a quien respondió en el intervalo;
  - o añadir a los requisitos de redacción de la SDD 1.2 (`:418-422`) una regla para ese caso, por ejemplo aceptar una sola vez `tcloaded` como respuesta. Esa regla debe contrastarse con P4.

### X-C2 · Lo que se recomienda para P12 lleva el PR B a una aprobación, y el PR B solo se fusiona tras un rechazo. Gravedad: baja. Solo cuenta si el propietario lo elige

- **Evidencia.**
  - `SDD.md:343`: «si se superan [30 días] sin la 2b, se pasa al modo `'propio'` con el PR B, aunque eso retire los anuncios».
  - `SDD.md:84`: el PR B se fusiona «Solo si la revisión de AdSense termina en **rechazo**».
  - Relevo:13 y :70: el borrador lleva el aviso «No fusionar salvo rechazo de AdSense».
  - P11 (`decisiones.md:24`): «Si la revisión aprueba: arquitectura 1».
- **Por qué importa.** La recomendación es legítima, pero adoptarla cambia una rama de P11 y la condición de fusión del PR B. El texto no lo dice, así que el propietario podría aceptarla sin ver que deja sin efecto parte de P11.
- **Corrección.** En `:343`, añadir: «Si el propietario elige esta salida, modifica P11 en la rama de aprobación, y §4 y el relevo del PR B se actualizan en ese momento».

### X-C3 · §9.4 da por aceptado el intervalo de P12, que está pendiente. Gravedad: baja

- **Evidencia.** `SDD.md:388` (sección vinculante), modo `null`: «Se acepta solo durante la revisión (P11) y el intervalo de P12». En cambio, `decisiones.md:25` y `SDD.md:343` dejan P12 pendiente.
- **Corrección.** «Se acepta durante la revisión (P11) y, si el propietario lo acepta en P12, en el intervalo hasta la 2b». No afecta al PR A.

## 3. Incoherencias

### X-N1 · «Sin cambios públicos» no dice qué pasa con lo que Astro empaqueta del componente aunque no lo pinte. Gravedad: media-baja. Se recomienda corregir antes de encargar el PR A

- **Evidencia.**
  - `SDD.md:89`: solo admite como diferencia «el CSS global si el aviso añade clases de utilidad».
  - `SDD.md:92`: «ningún `/_astro/*.js` contiene `/api/consentimiento`».
  - `SDD.md:347`: el componente solo se pinta si `AVISO_MODO !== null`.
  - `BaseLayout.astro` importa los componentes en el *frontmatter* (líneas 2-12). Un `AvisoCookies.astro` importado ahí entra en el grafo de módulos de cada página aunque no se pinte.
- **Por qué importa.** Astro empaqueta lo que se importa, no lo que se pinta (no verificado en Astro 7; ver «No verificado»). Si es así:
  - el `<script>` del componente genera igualmente un `/_astro/*.js` con `/api/consentimiento`, y el criterio de `:92` falla con la implementación más natural;
  - un `<style>` propio del componente cambia un CSS que no es «de utilidad».

  En los dos casos, el implementador tendría que elegir una técnica que la SDD no menciona (importación dinámica, componente sin `<style>`, etc.) o abrir una solicitud en `cambios/`. Es una decisión oculta, la que C5 pedía cerrar.
- **Corrección.** En `:92`, decir «ningún `/_astro/*.js` **referenciado desde un HTML de `dist/`** contiene `/api/consentimiento`». Un archivo que ningún HTML carga no cambia lo que recibe el lector. En `:89`, una de dos: «`AvisoCookies.astro` sin `<style>` propio, solo clases de utilidad», o «cualquier cambio de CSS, declarado».

### X-N2 · P12 solo pregunta por el punto 4. Los puntos 1 a 3 de §9.1 y la fila 2b de §4 parecen ya decididos. Gravedad: baja-media. No afecta al PR A

- **Evidencia.**
  - `decisiones.md:25`: P12 solo pregunta si se acepta el intervalo y con qué plazo.
  - `SDD.md:340`: «La SDD 1.2 y la 2b se **redactan e implementan antes del veredicto**», repetido en la fila vinculante de §4 (`:85`).
  - `SDD.md:341-342`: encargan al propietario dos acciones el día de la aprobación: publicar el mensaje con «uso propio» y autorizar un PR de la vía exprés.
  - I1:58 y :235: la correspondencia entre la medición y las finalidades 1, 8 y 9 «debe validarla el propietario».
- **Por qué importa.** El propietario decide el alcance y autoriza cada implementación (`metodologia-agentes.md:7`). Implementar la 2b antes del veredicto es trabajo que se pierde si AdSense rechaza. I1 decía «implantada después del veredicto» (I1:270). Esto no contradice el punto 1, porque se fusiona después, pero es una decisión de alcance. P12 tal como está no la recoge, ni tampoco la configuración del mensaje.
- **Corrección.** Ampliar P12 a cuatro preguntas: (a) adelantar la SDD 1.2 y la 2b; (b) publicar el mensaje con «uso propio» y validar las finalidades 1, 8 y 9; (c) actualizar las políticas por la vía exprés el mismo día; (d) aceptar el intervalo, su plazo y la salida. O marcar `:340-342` como «propuesta del dueño de la SDD, sujeta a P12».

### X-N3 · La fila P11 todavía añade dos matices a la decisión literal, y P12 está en la tabla de decisiones aunque no se ha decidido. Gravedad: baja

- **Evidencia.**
  - Decisión literal: «aprobar la recomendación de I1: opción A mientras dure la revisión; arquitectura 1 si aprueba; arquitectura 2 sin cargador si rechaza».
  - `decisiones.md:24` añade:
    - **«y no hay aviso»**: se deduce de I1, porque la opción A es «Dejarlo como está hasta la fase 2» (I1:162) y la arquitectura 1 se implanta «después del veredicto» (I1:270). Es coherente con lo aprobado.
    - **«hasta antes de la siguiente solicitud»**: I1 dice dos cosas distintas. En I1:299 pone «arquitectura 2 sin cargador **hasta la aprobación siguiente**»; en I1:309-310, que el cargador vuelve «antes de la siguiente solicitud de revisión». P11 elige la segunda lectura, y toda la §9.7 se apoya en ella (`SDD.md:433`).
  - `decisiones.md:25`: P12 figura en la tabla «Del propietario» aunque es una pregunta abierta. Está rotulada «Pendiente».
  - `decisiones.md:27`: la subsección «Interpretaciones del dueño de la SDD» cuelga del encabezado «Del propietario (2026-12-09)».
  - `README.md:8`: «Decisiones del propietario (P1–P12)».
- **Por qué importa.** La tabla debe recoger solo lo que el propietario decidió (C4). Los dos matices están dentro de la recomendación de I1 que el propietario aprobó, pero el segundo resuelve una ambigüedad de I1 a favor de una lectura.
- **Corrección.**
  - Citar I1:310 en la fila P11, o pasar ese matiz a «Interpretaciones… pendientes de ratificar».
  - Mover P12 a una lista «Pendientes del propietario», fuera de la tabla.
  - Subir «Interpretaciones del dueño de la SDD» a un encabezado de nivel 2.
  - En el README, «P1–P11, P12 pendiente».

### X-N4 · `ctpv_consent` no tiene «ocho valores posibles». Gravedad: nit

- **Evidencia.** `SDD.md:31` y `:371`. Con `CONSENTIMIENTO_VERSION = 1`, el formato `v1.m<0|1>.p<0|1>` da cuatro valores. En el modo `'propio'` son dos, porque siempre se guarda `p0` (`:365`).
- **Corrección.** «Cuatro valores posibles por versión», o simplemente «sin marca de tiempo ni identificador». La conclusión de I-1 no cambia.

### X-N5 · A los requisitos de la 1.2-R les faltan las decisiones que I1 hace comunes a las arquitecturas 1 y 2. Gravedad: baja (es un esbozo no vinculante y no afecta al PR A)

- **Evidencia.**
  - I1:208-217: la línea de `pauseAdRequests`, la variante estricta y la decisión sobre `'r'` o `publicidad = 0` (`requestNonPersonalizedAds=1`, que usa cookies) son «comunes a las arquitecturas 1 y 2».
  - I1:242: en la arquitectura 2, «no cargar el cargador sin aceptación».
  - `SDD.md:421` las exige para la 1.2, pero `SDD.md:441` no las exige para la 1.2-R.
- **Corrección.** Añadir a los requisitos de la 1.2-R las mismas decisiones del propietario que tiene la 1.2 en su requisito 2, y la descarga del cargador en el EEE antes de la respuesta (I1:242 frente a I1:208).

### X-N6 · Nits del README y de §4

- `README.md:20`: la fila de la fase 2 sigue diciendo «SDD 1.1 §4» y «Se encarga cuando la SDD 1.1 pase la auditoría».
- `SDD.md:62`: el endpoint de páginas vistas figura solo como fase 1, aunque el PR A cambia `visita.ts` (`:240`; relevo:25). Lo mismo pasa con el panel (`:74` frente a relevo:26).

### X-N7 · La parte de D1 de una retirada es de mejor esfuerzo y no se dice. Gravedad: nit

- **Evidencia.**
  - `SDD.md:382`: si se supera el límite, se responde 204 con las cookies y se omite la escritura.
  - `SDD.md:381`: si D1 falla, solo se registra.
  - `decisiones.md:48` (T11): «Al retirar el consentimiento se anonimizan los eventos y se borra la persona», sin matiz.
- **Por qué importa.** No se contradice con §9.2. Allí la retirada que «no se pierde» es la cookie, y la cookie se borra igual. Pero en los dos casos los eventos conservan el `vid` hasta la purga de los 395 días, y la SDD no lo declara.
- **Corrección.** Una línea en §9.3 o en §7.1: la anonimización en D1 no se reintenta; si falla o se limita, los eventos con ese `vid` se purgan a los 395 días.

### X-N8 · El entorno «Worker» del relevo no dice que la compilación del arnés necesita `'propio'`. Gravedad: nit

- **Evidencia.**
  - Relevo:36 y criterio 4 (:49): «aceptar… retirar» sobre el arnés.
  - `verificar-worker.mjs:1-6` prueba el Worker **compilado**, donde `AVISO_MODO` y `AVISO_COOKIES_DESDE` son constantes de compilación (`config.ts:10`).
  - Con `null`, `/api/consentimiento` responde 404 (`SDD.md:363`).
- **Corrección.** En relevo:36, añadir «compilado con la misma copia local de `config.ts` (`'propio'` y `AVISO_COOKIES_DESDE` de prueba)». Para el caso del día anterior, vale una prueba unitaria con `avisoCookiesDesde` (`visita.ts:47-48`).

## 4. Bloqueantes

**Para encargar el PR A: ninguno.**

Qué se revisó para afirmarlo:

- **Los criterios 1 a 8 del relevo (:38-53) se pueden ejecutar y comprobar.**
  - Navegador: Playwright contra `astro preview` en `localhost`, con una salida si las cookies `Secure` no se guardan (:35).
  - Worker: el arnés existente, con el host de producción (`verificar-worker.mjs:24`, `:53`).
  - Pruebas unitarias sobre D1 local (§14).
- **El PR A no deja decisiones ocultas, salvo X-N1.** El implementador puede resolverla abriendo una solicitud en `cambios/` sin romper nada, así que no bloquea. Se recomienda corregirla antes por ahorro.
- **Nada vinculante del PR A depende de P12.** El PR A se fusiona con `null`, que no cambia nada público (`SDD.md:83`). No toca el cargador, las políticas ni `AVISO_COOKIES_DESDE` (relevo:29), y no implementa nada del modo `'tcf'` (relevo:8, `SDD.md:556`). P12 solo afecta al intervalo entre una aprobación y la 2b (§9.1) y al texto de §9.4 (X-C3).
- **Los límites del PR A frente al código.** `visita.ts`, con la comparación por día, y `panel.ts`, con `estadoAviso`, son los dos únicos cambios fuera de las piezas nuevas. Están listados (relevo:25-26), y el resto del panel queda fuera (:29).

**B2 sigue abierto, ahora como decisión del propietario y no como defecto del documento.** P12 tiene que decidirse antes del veredicto de AdSense, que puede llegar cualquier día: la revisión tarda «unos días, a veces de 2 a 4 semanas» (I1:112). Conviene planteárselo al propietario ya, con X-C1, X-C2 y X-N2 corregidos, para que decida con el argumento correcto. No bloquea el PR A ni el merge de la SDD 1.1.1 como documento.

---

## Estado de las observaciones anteriores

| Origen | # | Estado en la 1.1.1 | Evidencia |
| --- | --- | --- | --- |
| Auditoría de la 1.1 | **B1 / F2** | **Resuelto.** Si la llamada falla, el aviso no se oculta: muestra el error y deja los botones activos. Criterios para la retirada y para la primera respuesta con el endpoint caído | `SDD.md:356-358`; relevo:20, :44-45 |
| | **B2 / F1** | **Parcial.** Lo que pedía al documento está hecho: P12 registrada, requisitos de la 1.2 separados en redactar y fusionar, mensaje y políticas del día de la aprobación. La decisión del propietario sigue pendiente, el punto 2 se justifica con un argumento que no se cumple (X-C1) y P12 solo cubre el punto 4 (X-N2) | `SDD.md:338-343`, `:401`, `:418-429`; `decisiones.md:25` |
| | **B3 / C1** | **Resuelto.** La 1.2-R se redacta sin aprobación y hay fila en §4. Le faltan requisitos (X-N5) | `SDD.md:71`, `:431-441` |
| | **F3** | **Resuelto.** Sin `emitido_s`; I-1 y el relevo, ajustados. Cifra mal contada (X-N4) | `SDD.md:31`, `:371`; relevo:41-42 |
| | **F4** | **Resuelto.** `VISITA_LIMIT` con `':consentimiento'`, el log y el criterio 3. Falta declarar que la parte de D1 es de mejor esfuerzo (X-N7) | `SDD.md:382`; relevo:48 |
| | **C2** | **Resuelto.** Marca «sin verificar» con la cita de I1; «vista previa» eliminada | `SDD.md:341`, `:435` |
| | **C3** | **Resuelto.** «El servidor del sitio no emite» y la columna de cookies por modo. Da por aceptado el intervalo de P12 (X-C3) | `SDD.md:31`, `:386-390` |
| | **C4** | **Resuelto.** La matización de P3 y la excepción de P2 pasan a «Interpretaciones… pendientes de ratificar». Quedan dos matices en P11 y P12 dentro de la tabla (X-N3) | `decisiones.md:24-30` |
| | **C5** | **Parcial.** La definición de «sin cambios públicos» ya se puede comprobar, pero no cubre lo que Astro empaqueta aunque no se pinte (X-N1) | `SDD.md:87-92`; relevo:38 |
| | **C6** | **Resuelto.** Se quitó la fila; el relevo dice que esas correcciones ya están en producción | relevo:29 |
| | **N1** | **Resuelto.** El día de `AVISO_COOKIES_DESDE` se rotula como parcial (`estadoAviso`, PR A) y el endpoint ignora `ctpv_vid` antes de ese día. Con eso, elegir un día posterior ya no convierte a nadie en recurrente | `SDD.md:240`, `:503`, `:507`; relevo:25-26, :49-50 |
| | **N2** | **Resuelto.** Commits y ramas en la cabecera; el encargo incluye la verificación | `SDD.md:9`; relevo:74 |
| | **N3** | **Resuelto.** Nits nuevos en la fila 2 y en «P1–P12» (X-N6, X-N3) | `README.md:8`, `:17` |
| | **N4** | **Resuelto.** §9.2 ya no tiene ramas `'tcf'`; el tipo es `null \| 'propio'`; el relevo excluye el modo `'tcf'` | `SDD.md:83`, `:334`, `:347-358`, `:556`; relevo:8, :19 |
| | **N5** | **Resuelto.** El PR B borra la línea. El PR A comprueba `<head>` y una sola etiqueta idéntica en cada HTML | `SDD.md:91`, `:389`; relevo:61 |
| | **N6** | **Resuelto.** Dos entornos (navegador y Worker) y una salida si las cookies `Secure` no se guardan en `localhost`. Nit sobre la compilación del arnés (X-N8) | relevo:33-36 |
| | **N7** | **Resuelto.** `'r'` y `publicidad = 0` frente a P2, y `gdprApplies` con la CMP de Google | `SDD.md:421-422` |
| | **N8** | **Resuelto.** `Max-Age=0` con cualquier `ctpv_vid`, `batch` solo si el formato es válido, y la carrera aceptada con su motivo | `SDD.md:378-379`, `:281`; relevo:48 |
| | **N9** | **Resuelto** | `SDD.md:582` |
| Verificación de I1 | **V-C1** | **Resuelto** (era Parcial en la 1.1): §9.7 cubre la arquitectura 2 con cargador, «Maximize», la versión 2, H9 y las políticas; fila en §4 | `SDD.md:71`, `:433-439` |
| | **V-N2** | **Resuelto**: «no aplica», ya registrado | `SDD.md:582` |
| | V-F1, V-F2, V-N1 | Siguen **resueltos**, ahora como requisitos de redacción de la 1.2 | `SDD.md:420-422` |
| I1 | **N4** (I-1) | **Resuelto** (era Parcial) | `SDD.md:31`, `:388-390` |

## Veredicto

**APTO con observaciones.**

- **La SDD 1.1.1 se puede fusionar en `main` como documento.** Resuelve B1 y B3 y todas las observaciones menores pedidas. Lo nuevo no contradice el código en producción ni I1 en nada que afecte al PR A.
- **El relevo del PR A se puede encargar ya.**
  - Los criterios se pueden comprobar.
  - Los dos cambios fuera de las piezas nuevas (`visita.ts` y `estadoAviso`) están asignados.
  - Nada del PR A depende de P12.
  - Se recomienda aplicar antes X-N1, un cambio de una o dos líneas en §4. Si no, el implementador puede encontrarse con que el criterio de «ningún `/_astro/*.js`» no se puede cumplir y tener que parar.
- **B2 sigue abierto como decisión del propietario (P12), antes del veredicto de AdSense.** Antes de planteársela, conviene corregir X-C1, X-C2 y X-N2, para que decida con los argumentos correctos.
- **Correcciones menores**, para una 1.1.2 o junto a la siguiente versión: X-C3, X-N3, X-N4, X-N5, X-N6, X-N7 y X-N8.
- **Ratificaciones pendientes** (`decisiones.md:29-30`): la cookie `m0` de quien rechaza (P2) y el aviso solo con medición (P3). No las necesita el PR A, porque con `null` no se emite nada. Sí las necesita el PR B antes de fusionarse. Conviene pedirlas ya, para no rehacer el aviso del PR A.

## No verificado

- **Compilación y pruebas.** El contenedor no tiene `node_modules`: no se ejecutaron `npx astro build`, `npm test` ni la prueba de H9.
- **Si Astro 7 emite el *chunk* del script y el CSS de un componente importado pero no pintado** (X-N1). Es el comportamiento que se espera de Vite y Astro, pero no se comprobó.
- **Si `astro preview` atiende los endpoints del Worker** (`/api/consentimiento`) con el adaptador de Cloudflare. I1 solo lo usó para servir páginas (I1:135).
- **Las cookies `Secure` en `http://localhost` con el Chromium de Playwright.** El relevo lo da por hecho y prevé una salida si no se guardan.
- **Todo lo de Google que I1 marca «sin verificar»**: el mensaje europeo sin más código, «Privacidad y mensajes» antes de la aprobación, `publisher.consents`, `gdprApplies` y `showRevocationMessage()` automático. Tampoco el comportamiento en el EEE, porque esta sesión no tiene salida europea.
- **La decisión literal del propietario.** Se tomó del encargo de esta verificación; no hay acta en el repositorio.
- **Las fuentes de Google de I1.** No se volvieron a consultar: se dan por buenas según la verificación `1eefa2d`.
