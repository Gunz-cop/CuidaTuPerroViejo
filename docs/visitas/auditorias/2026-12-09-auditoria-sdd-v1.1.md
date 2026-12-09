# Auditoría de la SDD 1.1 del contador de visitas (§9 según I1 y P11)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| Auditado | `git diff origin/main..082c900 -- docs/visitas/` en la rama `claude/jolly-davinci-rfb2fi`: `SDD.md` (1.0.3 → 1.1), `decisiones.md` (P11), `relevos/fase-2-aviso-personas.md` y `README.md`. Las líneas citadas son de `082c900` salvo que se indique otra cosa |
| Contrastado con | I1 versión 2 (`git show origin/investigacion/visitas-adsense:docs/visitas/investigacion-adsense.md`, `bb5b47c`, PR #207 sin fusionar); su verificación (`git show 1eefa2d:docs/visitas/auditorias/2026-12-09-verificacion-pr-207-fase-0b.md`: V-F1, V-F2, V-C1, V-N1, V-N2); `auditorias/2026-12-09-auditoria-pr-206-fase-3.md` (F1, F2, C1) y su verificación; código en `main`: `src/scripts/visitas.ts`, `src/lib/visitas/*.ts`, `src/pages/api/visita.ts`, `src/lib/request-origin.ts`, `src/layouts/BaseLayout.astro`, `tests/csp-report-only.test.ts`, `docs/seguridad-aplicada.md` (H9), `src/pages/politica-de-privacidad.astro` y `politica-de-cookies.astro` |
| Marco | `docs/metodologia-agentes.md` (contenido mínimo de las auditorías), P1–P11, T1–T12, invariantes I-1 a I-9 |
| Rol | Sesión auditora independiente. No corrige: este informe es el único archivo escrito. Sin commit, push, merge ni comentarios en GitHub |
| Veredicto | **APTO con observaciones**, con tres bloqueantes acotados a etapas concretas (§4). La SDD 1.1 puede fusionarse en `main` como documento. El relevo de la fase 2 **no** debe encargarse hasta corregir B1 |

## Qué se revisó

- El diff completo de las cuatro piezas y la SDD 1.1 entera (550 líneas), para ver cómo encaja §9 con §2, §4, §6, §7, §10, §11, §13 y §14.
- Cada afirmación sobre Google de la SDD 1.1, frente a la línea de I1 que la respalda y su marca («Documentado» o «Sin verificar»).
- Cada pedido de la verificación de I1 (V-*) y de la auditoría del PR #206 (F1, F2, C1), frente a lo que dice la SDD 1.1.
- Las invariantes y las decisiones P2, P3, P4 y P10, una por una, en cada modo (`null`, `'propio'`, `'tcf'`). La tabla está al final de la sección 3.
- Que el modo `null` no pueda cambiar el HTML público ni el cargador: SDD §4, §9.1, §9.2 y §9.4, el relevo (criterio 1 del PR A), la prueba de H9 (`tests/csp-report-only.test.ts:88-100`) y `docs/seguridad-aplicada.md:84-86`.
- La ejecutabilidad de cada criterio del relevo frente al código real: `src/lib/visitas/visita.ts:69-76` y `:160-165`, `config.ts` y `scripts/visitas/verificar-worker.mjs`.
- Dónde están de verdad los archivos que cita la SDD: `git ls-tree` sobre `origin/main`, `origin/investigacion/visitas-adsense` y `origin/auditoria/visitas-adsense-pr-207`.
- I-7: el diff no contiene cifras de audiencia ni de ingresos. Las únicas cifras son límites técnicos (395 días, 256 y 512 bytes, 3 KB y 2 KB, 300 vistas).

No se compiló ni se ejecutaron pruebas: el cambio es solo de documentación y el contenedor no tiene `node_modules` (ver «No verificado»).

---

## 1. Problemas de fondo

### F1 · Tras una aprobación, el modo `null` prolonga la opción A sin plazo y fuera de lo que decidió P11. Gravedad: alta. Bloqueante B2, para el día del veredicto

- **Evidencia.**
  - `SDD.md:329`: «Si AdSense aprueba […] Con `AVISO_MODO = null`, se espera que ese mensaje lo muestre el propio cargador y proteja al EEE mientras se construye la 2b […] Fuera del EEE no hay aviso hasta la 2b».
  - `SDD.md:323`: el modo `null` vale «hoy, y mientras dure la revisión de AdSense».
  - `decisiones.md:24` (P11): la opción A vale «mientras dure la revisión». Si aprueba, la decisión es la arquitectura 1, con aviso propio fuera del EEE.
  - `SDD.md:402-409`: la 2b necesita la SDD 1.2, y la SDD 1.2 exige seis requisitos, entre ellos una prueba desde una conexión del EEE.
- **Por qué importa.**
  - Entre la aprobación y la 2b, el cargador estará en todas las páginas de una cuenta que ya sirve anuncios.
  - Fuera del EEE: ni aviso ni rechazo posible (P2), y la señal GPC no se aplica a AdSense (P10). I1 espera cookies `__gads`, `__gpi` e `IDE` con una cuenta aprobada (I1:155, «sin verificar»), y la política de cookies ya las nombra (`politica-de-cookies.astro:24`).
  - En el EEE, la protección depende de algo marcado «sin verificar» en la propia SDD: que el mensaje se muestre con el cargador actual.
  - El plazo no está acotado: depende de seis requisitos, uno de ellos con una conexión europea que esta sesión no tiene.
  - P11 no autoriza ese estado. Es una prolongación de la opción A que el propietario no decidió.
- **Decisiones ocultas.** No se dice si el mensaje que se publica el día de la aprobación incluye ya el «uso propio» (finalidades 1, 8 y 9), cosa que cambia lo que la 2b tendrá que volver a preguntar. Tampoco se dice qué texto de las políticas deja de ser cierto: «El sitio está en proceso de aprobación» (`politica-de-privacidad.astro:30`, `politica-de-cookies.astro:23`). Eso contradice `SDD.md:388` («con `AVISO_MODO = null` siguen describiendo lo que hace el sitio»), que solo es cierto durante la revisión.
- **Corrección.**
  1. Pedir al propietario una decisión explícita (P12, o una ampliación de P11) sobre el intervalo entre la aprobación y la 2b. Puede aceptarlo como riesgo declarado con un plazo máximo, o pedir que la 2b esté lista antes del veredicto (punto 2).
  2. Separar en §9.6 los requisitos para **redactar** la SDD 1.2 de los requisitos para **fusionar** la 2b. I1 ya lo propone: «la SDD 1.1 puede escribirse con ellas como condición» (I1:289). El veredicto de aprobación pasa a ser requisito de fusión, no de redacción. Esto también resuelve C1.
  3. Fijar en §9.1 la configuración del mensaje que se publica el día de la aprobación (con o sin «uso propio») y añadir a §9.5 que ese día se actualiza el texto de las políticas. Es un cambio solo de texto, apto para la vía exprés.

### F2 · Una retirada o un cambio desde el pie que fallan se pierden sin aviso. Gravedad: media. Bloqueante B1, para encargar el PR A

- **Evidencia.**
  - `SDD.md:343`: «oculta el aviso aunque la llamada falle (I-5). Si falla, el aviso vuelve a aparecer en la página siguiente».
  - `SDD.md:334`: el aviso solo aparece «si no hay una `ctpv_consent` válida y vigente».
  - Relevo, `fase-2-aviso-personas.md:44`: «fallo del endpoint: el aviso se oculta y la navegación sigue».
- **Por qué importa.**
  - La segunda frase solo es cierta en la **primera** respuesta.
  - Si alguien que ya aceptó pulsa «Rechazar» desde «Preferencias de cookies» y la llamada falla, conserva su `ctpv_consent` con `m1` y su `ctpv_vid`. El aviso no vuelve, porque la cookie es válida. `visitas.ts` sigue enviando `c = 'a'`, el endpoint sigue asociando el `vid` (§7, paso 8) y el lector cree que retiró el consentimiento.
  - Es justo el caso que §9.3 trata con más cuidado: la retirada.
  - El relevo convierte ese comportamiento en criterio de aceptación.
- **Corrección.**
  - §9.2: si la llamada falla, el aviso **no** se oculta. Muestra en el propio aviso un mensaje breve («No se pudo guardar tu elección. Inténtalo de nuevo») y deja los botones activos. Sigue sin ser modal, así que I-5 se cumple: la navegación no se bloquea.
  - Relevo, criterio 2: añadir el caso «retirada desde el pie con el endpoint caído: el aviso sigue visible con el error, y tras reintentar con éxito `ctpv_vid` desaparece».

### F3 · `ctpv_consent` lleva la hora de emisión al segundo: identifica casi de forma única y contradice la nueva I-1. Gravedad: media

- **Evidencia.**
  - `SDD.md:31` (I-1 nueva): `ctpv_consent` «guarda la respuesta del propio lector, no lo identifica».
  - `SDD.md:356`: su valor es `v<N>.m<0|1>.p<0|1>.<emitido_s>`, con `Path=/` y 395 días.
- **Por qué importa.**
  - Con el tráfico de este sitio, un instante al segundo es prácticamente único por lector.
  - La cookie viaja en **cada** petición al sitio durante 13 meses, también la de quien rechazó.
  - Ningún apartado de la SDD usa `emitido_s`: la caducidad la da `Max-Age` (§9.3, «No se renueva sola») y la vigencia la da la versión (§6, paso 1).
  - La afirmación «no lo identifica» de I-1 es, por tanto, discutible. Además, I-1 es la invariante que P2 sostiene para quien rechaza.
- **Corrección.** Quitar `emitido_s` del formato, o reducirlo al día local (`AAAAMMDD`). Ajustar el formato en §6, paso 1, y en §9.3, y el criterio «versión» del relevo. Si se conserva, I-1 debe decir para qué se usa y dejar de afirmar que no identifica.

### F4 · `/api/consentimiento` puede escribir en D1 sin ningún límite. Gravedad: baja-media

- **Evidencia.**
  - `SDD.md:367`: «No hay límite de ráfagas propio: el endpoint no escribe en D1 salvo en la retirada, y la retirada solo afecta al `vid` de quien la pide».
  - `SDD.md:362-364`: la retirada se dispara con `medicion` falso y **cualquier** `ctpv_vid` de formato válido.
  - `src/lib/request-origin.ts:4-5`: `isSameOrigin` «No es una defensa contra quien fabrique peticiones a mano (para eso está la limitación por minuto)».
  - T7 (`decisiones.md:38`): «Proteger D1 ante abusos pesa más que contarlas».
- **Por qué importa.** Un cliente que no es un navegador fabrica el `Origin` y un `ctpv_vid` aleatorio con formato válido en cada petición. Cada una lanza un `batch` (`UPDATE` y `DELETE`) contra D1, sin límite. La frase de §9.3 protege la integridad (solo el propio `vid`), no el coste ni la disponibilidad de D1. Contradice el diseño declarado en el código.
- **Corrección.** Antes del `batch` de retirada, aplicar `VISITA_LIMIT` con una clave distinta (sufijo `':consentimiento'` sobre el mismo `hashIp`). Si se supera, se responde igual (204 con las cookies) y se omite la escritura, registrando `{"event":"consentimiento_rate_limited"}`. Usa un binding que ya existe, así que respeta `SDD.md:527` («no añade bindings»). Añadir el caso al criterio 3 del relevo.

## 2. Contradicciones

### C1 · Para volver a poner el cargador tras un rechazo hace falta la SDD 1.2, y la SDD 1.2 exige una aprobación. Gravedad: alta para la rama de rechazo. Bloqueante B3, para esa etapa

- **Evidencia.**
  - `SDD.md:377`: «Antes de pedir la siguiente revisión, el cargador vuelve. Hacerlo exige la SDD 1.2».
  - `SDD.md:402-404`: «Requisitos para escribir la SDD 1.2: 1. Veredicto de aprobación».
  - P11 (`decisiones.md:24`): «cargador retirado hasta antes de la siguiente solicitud».
- **Por qué importa.** Para aprobar hay que pedir otra revisión, para pedirla hay que reponer el cargador, para reponerlo hace falta la SDD 1.2 y para escribirla hace falta una aprobación. La rama de rechazo de P11 no tiene salida.
- **Corrección.** Dar a la reposición tras un rechazo su propio documento o su propia sección de la SDD 1.2, con requisitos que no incluyan la aprobación. Ese texto debe cubrir lo que pedía V-C1:
  - la arquitectura 2 **con** cargador, sin cuenta aprobada;
  - «Maximize message coverage»;
  - la subida de `CONSENTIMIENTO_VERSION` para pedir la publicidad (`SDD.md:359`);
  - H9 y las políticas.

  Añadir además una fila «Reposición del cargador antes de la siguiente solicitud» a la tabla de §4, que V-C1 pedía y no aparece (`SDD.md:57-74` y `:80-84`).

### C2 · Una afirmación sobre Google figura como hecho cuando I1 la marca «sin verificar», y otra no tiene fuente

- **Evidencia.**
  - `SDD.md:377`: «sin cuenta aprobada no hay mensaje de Google».
  - I1 lo deja abierto en tres sitios: «Pendiente: si "Privacidad y mensajes" está disponible antes de la aprobación (sin verificar)» (I1:234), «(a) si "Privacidad y mensajes" le deja crear el mensaje europeo antes de la aprobación» (I1:291) y la lista final (I1:319).
  - La frase viene de V-C1 (verificación:44), que la dio por cierta.
  - `SDD.md:329`, «o con la vista previa de la cuenta»: supone una función de vista previa en «Privacidad y mensajes» que I1 no documenta.
- **Corrección.** En `:377`, «probablemente no hay mensaje de Google (sin verificar: I1, "Lo que queda sin verificar")». En `:329`, quitar «vista previa» o marcarla «sin verificar».

### C3 · I-1 delega las cookies de Google en §9.4, y §9.4 no dice nada de cookies. En el modo `null`, I-1 no limita nada

- **Evidencia.**
  - `SDD.md:31`: «El sitio no emite cookies de publicidad: las de Google solo pueden aparecer donde el cargador de AdSense está presente, y eso lo rige §9.4».
  - `SDD.md:371-375`: §9.4 solo dice dónde está la etiqueta; para `null`, «La etiqueta actual».
  - Las cookies de Google en el dominio del sitio (`__gads`) las escribe el script de Google, no el servidor. Así lo dicen I1:155 y `politica-de-cookies.astro:24` («`__gads`, en el dominio del sitio»). «El sitio no emite cookies de publicidad» es cierto solo en sentido estricto, y engaña.
- **Por qué importa.** Era el punto que N4 pedía resolver (I1:219). La redacción nueva acota bien la parte del contador, pero la de publicidad queda vacía en el modo que está hoy en producción, y en el intervalo de F1.
- **Corrección.** Añadir a I-1, o a §9.4, una línea por modo:
  - `null`: el cargador puede escribir cookies de Google sin consentimiento; se acepta solo durante la revisión (P11), y las políticas lo declaran.
  - `'propio'`: ninguna.
  - `'tcf'`: solo según el TCF y la tabla de estados de la SDD 1.2.

  Y sustituir «El sitio no emite» por «El servidor del sitio no emite».

### C4 · `decisiones.md` atribuye al propietario interpretaciones que no constan en su decisión

- **Evidencia.**
  - `decisiones.md:24`: P11 termina con «Matiza P3: en el modo de rechazo, el aviso único solo pide la medición, porque no hay publicidad». La decisión del propietario, tal como la recoge el encargo de esta auditoría, no incluye esa matización.
  - `SDD.md:31`: la excepción de `ctpv_consent` en I-1 interpreta P2 («Quien rechaza no recibe cookies», `decisiones.md:10`). Quien rechaza recibe `ctpv_consent` con `m0` (`SDD.md:356`, «Siempre»; relevo:39).
- **Por qué importa.** Las dos interpretaciones son razonables y la segunda ya estaba en la SDD 1.0. Pero la tabla «Del propietario» solo debe recoger lo que el propietario decidió: si no, un auditor futuro no sabrá qué puede cambiar el dueño de la SDD y qué no.
- **Corrección.** Separar la matización de P3 como nota del dueño de la SDD, pendiente de ratificar, o pedir la ratificación. Anotar bajo P2 que la cookie que recuerda el rechazo es la única excepción (I-1), y que el propietario lo ratifica.

### C5 · «El HTML público no cambia» frente a «se explica cada diferencia de `dist/`»

- **Evidencia.**
  - `SDD.md:82`: «Con ese valor el sitio publicado no cambia […] Puede ser durante la revisión de AdSense, porque no cambia el HTML público». Relevo:12, igual.
  - Relevo:33: «Se adjunta la comparación de `dist/` frente a `main` y se explica cada diferencia».
  - El PR A cambia `visitas.ts` (`SDD.md:61` y `:186`), que Astro empaqueta en un `/_astro/*.js` con hash (`docs/seguridad-aplicada.md:86`). Así que el `src` de ese script cambia en todas las páginas.
  - Si `AvisoCookies.astro` lleva `<style>` y se importa en `BaseLayout` aunque no se renderice, Astro puede incluir su CSS en el paquete de la página. Es un riesgo **no verificado** (ver «No verificado»).
- **Por qué importa.** Las dos frases no pueden ser ciertas a la vez. El implementador tiene que decidir qué diferencias son aceptables, y esa es una decisión oculta.
- **Corrección.** Definir en §4 «sin cambios públicos» de forma comprobable:
  - el mismo HTML salvo los nombres con hash de `/_astro/`;
  - ningún elemento ni atributo nuevo;
  - ningún script en línea nuevo, y los hashes de Report-Only iguales;
  - la línea del cargador idéntica en **cada** HTML de `dist/`;
  - ningún `/_astro/*.js` que contenga `/api/consentimiento`;
  - y, para el CSS, una de dos: importar el componente solo si `AVISO_MODO !== null`, o aceptar el CSS de más como diferencia declarada.

### C6 · El relevo encarga en el PR A correcciones del panel que ya están en producción

- **Evidencia.**
  - Relevo:25: «Panel: F1 de la auditoría del PR #206 […] Recomendados: I1, I2 e I3 de esa auditoría».
  - Las cinco se resolvieron en `73a45b1` y se verificaron como **APTO** (`auditorias/2026-12-09-verificacion-pr-206-fase-3.md:10` y `:69-73`).
  - Están en `main` (`c29a5dc`): `src/pages/admin/visitas/index.astro:179` pinta `m.notas` en la tabla de personas, y `ultimos7Completos` está en `src/lib/visitas/panel.ts:377`.
- **Por qué importa.** El implementador tocaría el panel, que es código de la fase 3, sin motivo. Eso ensancha el PR A y su auditoría.
- **Corrección.** Quitar esa fila. Si el PR A debe tocar el panel, que sea por N1.

## 3. Incoherencias

### N1 · El primer día del aviso no se rotula como parcial, y el primer día del contador sí

- **Evidencia.**
  - `SDD.md:475`: `AVISO_COOKIES_DESDE` «se fija con la misma regla que `CONTADOR_DESDE`: el día local previsto del merge».
  - `SDD.md:477`: para el contador, un periodo que contiene el inicio, «incluido el propio día de inicio, se rotula "parcial"».
  - `SDD.md:471`: para el aviso, solo «Un periodo que lo cruza».
  - `src/lib/visitas/panel.ts:105-108`: el día igual a `avisoDesde` cuenta como completo (`inicio < avisoDesde` es falso).
- **Por qué importa.** El aviso se despliega a mitad del día del merge, así que ese día muestra menos personas, sin rótulo. Si se elige el día siguiente («ante la duda, un día posterior»), el endpoint ya acepta `vid` desde el merge (§7, paso 8, solo mira `!== null`). Las personas de ese día pasan entonces como recurrentes, no como nuevas, en el primer periodo visible.
- **Corrección.** Elegir una de dos:
  - (a) fijar siempre `AVISO_COOKIES_DESDE` al **día siguiente** del despliegue, y decir que las personas de las horas previas no se muestran;
  - (b) rotular también como parcial el día igual a `AVISO_COOKIES_DESDE`, igual que con el contador. Eso cambia `estadoAviso` y debe ir en el PR A, como única pieza de panel.

### N2 · La SDD cita como vinculantes archivos que no están en `main` ni en esta rama

- **Evidencia.**
  - `SDD.md:9` y `:315`: `docs/visitas/investigacion-adsense.md`. Solo existe en `origin/investigacion/visitas-adsense` (PR #207, sin fusionar; `README.md:18`: «Falta autorizar el merge del #207»).
  - `SDD.md:9`: `auditorias/2026-12-09-verificacion-pr-207-fase-0b.md`. Solo existe en `origin/auditoria/visitas-adsense-pr-207` (`1eefa2d`).
  - El encargo del relevo (relevo:70) explica dónde leer I1, pero no la verificación.
- **Corrección.** Fijar en la cabecera de la SDD los commits (`bb5b47c` para I1 y `1eefa2d` para su verificación) y la rama de cada uno, hasta que se fusionen. Añadir la verificación al encargo.

### N3 · `README.md` no está al día

- **Evidencia.**
  - `README.md:8`: «Decisiones del propietario (P1–P10)». Ahora hay P11.
  - `README.md:17`: con la etiqueta «SDD 1.1», la frase «Escrita, auditada dos veces […] y verificada: APTO sin bloqueantes (2026-12-08)» parece referirse a la 1.1, cuando describe la 1.0.x.
- **Corrección.** Cambiar a «P1–P11» y reescribir la celda en orden: «1.0.x: auditada y verificada (2026-12-08); 1.0.3: …; 1.1: en auditoría».

### N4 · Reglas del modo `'tcf'` dentro de secciones vinculantes, mientras se dice que no es vinculante y no se admite

- **Evidencia.**
  - `SDD.md:335` y `:339` (§9.2, vinculante): en el modo `'tcf'`, el aviso depende de `gdprApplies` y llama a `showRevocationMessage()`.
  - `SDD.md:390`: §9.6 es un «esbozo, no vinculante hasta la SDD 1.2».
  - `SDD.md:524`: `AVISO_MODO: null | 'propio' | 'tcf'` […] «El valor `'tcf'` no se admite hasta la SDD 1.2».
- **Decisión oculta.** ¿Implementa el PR A esas ramas de `'tcf'`? ¿Cómo se impide en la práctica el valor `'tcf'` si el tipo lo admite?
- **Corrección.**
  - Mover las dos frases a §9.6.
  - En §13, tipo `null | 'propio'` hasta la SDD 1.2, o bien una comprobación en el build que falle con `'tcf'`.
  - En el relevo: «el PR A no implementa nada del modo `'tcf'`».

### N5 · No se dice cómo se condiciona el cargador al modo, y la prueba de H9 no lo detectaría

- **Evidencia.**
  - `SDD.md:69`: «Cargador de AdSense según el modo (§9.4) | `BaseLayout.astro` | 2 (activación)».
  - Relevo:57: «Retirar la etiqueta». No queda claro si el PR B **borra** la línea o la **condiciona** a `AVISO_MODO`.
  - `tests/csp-report-only.test.ts:88-100` compara solo la línea del fuente que contiene `pagead2.googlesyndication.com`, y solo con `origin/main` si está disponible (`:93-99`). Un `{AVISO_MODO !== 'propio' && (` en la línea anterior pasaría la prueba sin cambios.
  - Relevo:34: «la prueba de H9 pasa sin cambios» es el único criterio automático sobre el cargador en el PR A.
- **Por qué importa.** En el modo `null`, la salida seguiría siendo idéntica aunque se condicionara la etiqueta, así que H9 no se rompe en `null`. Pero el criterio no permite ver, de forma automática, que el PR A no tocó el cargador, que es lo que dicen `SDD.md:82` y relevo:28.
- **Corrección.**
  - Decidir en §9.4 si el PR B borra la línea, que es lo más simple y lo coherente con «Retirado».
  - Añadir al criterio 1 del PR A: `git diff origin/main -- src/layouts/BaseLayout.astro` no toca `<head>` entre `<slot name="head" />` y `</head>`, y cada HTML de `dist/client` contiene exactamente una etiqueta del cargador, idéntica a la de `main`.

### N6 · Los criterios 2 y 4 del relevo no se pueden ejecutar tal como están escritos

- **Evidencia.**
  - Relevo:36: «Playwright contra `astro preview` o `wrangler dev`». I1 comprobó que `wrangler dev` no arranca sin token de Cloudflare (I1:135 y :327).
  - §7, paso 2 (`SDD.md:209`; código en `visita.ts:86`): con un host distinto de `cuidatuperroviejo.com`, `/api/visita` responde 204 **sin escribir**. Con el navegador en `localhost`, ningún beacon crea eventos ni personas.
  - Por eso no se cumplen la parte «en D1 local no queda ningún evento con ese `vid` ni fila en `personas`» del criterio 2 (relevo:40) ni el criterio 4 hecho desde el navegador (relevo:46).
  - Las cookies llevan `Secure` (`SDD.md:356-357`): sobre `http://` con otro nombre de host no se guardarían. Sobre `http://localhost`, los navegadores actuales suelen aceptarlas, pero no se ha comprobado.
  - El relevo no menciona `scripts/visitas/verificar-worker.mjs`, el arnés de la fase 1 que ya levanta workerd con D1 local sin los bindings remotos y envía peticiones con el host de producción (`verificar-worker.mjs:1-12`, `:24-28`).
- **Corrección.** Separar en el relevo:
  - **navegador** (Playwright en `localhost`): cookies, atributos, cuerpo del beacon (`c`), aviso, GPC, versión, foco;
  - **Worker** (arnés tipo `verificar-worker.mjs`, peticiones con `Host: cuidatuperroviejo.com` y las cookies puestas a mano): persona de punta a punta, retirada en D1, resumen cerrado intacto.

  Decir qué hacer si las cookies `Secure` no se guardan en `localhost`.

### N7 · Al esbozo de la SDD 1.2 le faltan dos requisitos que I1 deja abiertos

- **Evidencia.**
  - I1:214: con `'r'` o `publicidad = 0`, peticiones «Pausadas, o reanudadas con `requestNonPersonalizedAds=1`. Lo decide el propietario: los no personalizados también usan cookies». La segunda opción choca con P2.
  - I1:94: `gdprApplies: false` fuera del EEE es «sin verificar con la CMP de Google», y §9.6 basa en eso la región (`SDD.md:394`).
  - `SDD.md:402-409` no recoge ninguno de los dos.
- **Corrección.**
  - Añadir al requisito 4 la decisión sobre `'r'` y `publicidad = 0` frente a P2.
  - Añadir al requisito 6 `gdprApplies` con la CMP de Google.

### N8 · Retirada: dos casos límite sin resolver

- **Evidencia.**
  - `SDD.md:362`: la retirada exige una `ctpv_vid` «válida». Una cookie con formato inválido no se borra.
  - Un beacon con `c = 'a'` y el `vid` antiguo, enviado antes de la respuesta de la retirada pero procesado después del `batch`, vuelve a crear la fila en `personas` (`SDD.md:252-267`). No figura en las imprecisiones aceptadas (`SDD.md:269-273`).
- **Corrección.**
  - Con `medicion` falso, emitir siempre `ctpv_vid=; Max-Age=0` si llega cualquier `ctpv_vid`, y hacer el `batch` solo si el formato es válido.
  - Añadir la carrera a las imprecisiones aceptadas de §7.1, o hacer la retirada idempotente en el siguiente cron.

### N9 · Estado de V-N2 y de una parte de V-C1 sin registrar

- **Evidencia.** `SDD.md:549`, el historial de la 1.1, cita V-F1, V-F2, V-C1 y V-N1, pero no V-N2. La SDD no se apoya en «una cuenta rechazada no sirve anuncios»: justifica el modo `'propio'` por la retirada del cargador, y eso es correcto. La reposición del cargador en §4, que pedía V-C1, falta (C1).
- **Corrección.** Una línea en el historial: «V-N2: no aplica, la SDD no usa esa premisa».

### Tabla de cumplimiento por modo

| | `null` (hoy) | `'propio'` (rechazo) | `'tcf'` (aprobación, esbozo) |
| --- | --- | --- | --- |
| **H9 / HTML público** | Etiqueta igual (`SDD.md:373`). Cambia el *chunk* de `visitas.ts` y quizá el CSS (C5). La prueba no ve un condicional (N5) | La prueba nueva va en el PR B (`:374`) | SDD 1.2 |
| **I-1** | Contador: se cumple (sin aviso no hay `ctpv_vid`; endpoint 404, `:348`). Google: sin regla (C3) | Se cumple, con F3 | SDD 1.2 |
| **P2** | Nadie puede rechazar salvo con GPC; el cargador ignora el rechazo (opción A, P11) | Se cumple; `ctpv_consent` con `m0` como excepción (C4) | Pendiente: decisión sobre `'r'` (N7) |
| **P3** | Sin aviso (P11) | Un aviso, solo medición (P11, C4); sin cargador no hay respaldo de Google (I1:303) | Un aviso por región; `gdprApplies` sin verificar (N7) |
| **P4** | Sin cookie de persona | 395 días, sin renovación automática (`:360`) | `useractioncomplete` + `showRevocationMessage()` (`:395-397`), V-N1 sin verificar |
| **P10** | Contador: `'g'`. AdSense: no se aplica (opción A) | Se cumple (`:336`) | Pausa y sin CMP (`:398`); V-F1 y V-F2 en los requisitos 3 y 4 |
| **I-7** | Sin cifras en el diff | Capturas en local (relevo:47) | — |
| **Intervalo aprobación → 2b** | P2, P3 y P10 sin cumplir fuera del EEE y sin plazo (F1) | — | — |

## 4. Bloqueantes

- **B1 · Para encargar el relevo de la fase 2 (PR A): F2.** La especificación y el criterio de aceptación convierten en requisito que una retirada fallida se pierda sin avisar. Se corrige con dos líneas en §9.2 y una en el relevo.
- **B2 · Para el día del veredicto de aprobación, no para el PR A: F1.** Hace falta una decisión del propietario sobre el intervalo entre la aprobación y la 2b, y separar los requisitos de redacción y de fusión de la SDD 1.2. La revisión está en curso, y el veredicto puede llegar antes que la 2b.
- **B3 · Para reponer el cargador tras un rechazo: C1.** La rama de rechazo de P11 no tiene salida con la §9.6 actual.

No bloquean el merge de la SDD 1.1 en `main`, que es un cambio solo de documentación. Tampoco el PR B, que solo se fusiona tras un rechazo.

Antes de encargar el PR A conviene resolver también C6, N4, N5 y N6. Son cambios del relevo, de pocas líneas, y evitan decisiones ocultas del implementador. No se marcan como bloqueantes porque el implementador puede abrir una solicitud en `cambios/` sin romper nada.

Revisado para limitar los bloqueantes a estos tres: la tabla de cumplimiento por modo; el contrato de cookies de §9.3 frente a §6, paso 1, §7, paso 8, §7.1 y §10 (purga, `personas_nuevas` tras una retirada, I-9); los límites del PR A (relevo:28) frente a §4 y §13; y el encaje de §11 con la auditoría del PR #206.

---

## Estado de las observaciones anteriores

| Origen | # | Estado en la SDD 1.1 | Evidencia |
| --- | --- | --- | --- |
| Verificación de I1 | **V-F1** | **Resuelto** como requisito de la SDD 1.2 | `SDD.md:406` |
| | **V-F2** | **Resuelto** como decisión pendiente del propietario. El riesgo residual no se declara en la 1.1; vale porque `'tcf'` no es vinculante | `SDD.md:407` y `:398` |
| | **V-C1** | **Parcial.** Recoge la retirada y el aviso en el EEE (`:324`, `:374`), pero la reposición crea un bloqueo circular (C1), falta la fila de §4 y la frase sobre el mensaje no lleva marca (C2) | `SDD.md:377` |
| | **V-N1** | **Resuelto** | `SDD.md:395`, `:397` (`callbackQueue`) y `:409` |
| | **V-N2** | **No aplica**, sin registrar (N9) | — |
| I1 | **N4** (I-1) | **Parcial.** Resuelta para el contador; la publicidad queda sin regla (C3); la excepción de `ctpv_consent` no se sostiene con `emitido_s` (F3) | `SDD.md:31` |
| Auditoría del PR #206 | **F1** | **Resuelto**: es regla de §11 y ya está en producción. El relevo lo vuelve a encargar (C6) | `SDD.md:471`, `index.astro:179` |
| | **F2** | **Resuelto**: se acepta sin `batch`, con su motivo, y recurrentes con mínimo 0 | `SDD.md:273` y `:485` |
| | **C1** | **Resuelto**: las cuatro decisiones están ratificadas | `SDD.md:471`, `:472`, `:484` y `:485` |

## Veredicto

**APTO con observaciones.**

- **La SDD 1.1 se puede fusionar en `main`.** Refleja bien la decisión P11 en lo que P11 dice: el modo `null` durante la revisión, la arquitectura 1 si aprueba y la arquitectura 2 sin cargador si rechaza.
  - El modo `null` no cambia el cargador: la etiqueta, el 404 del endpoint, la renderización condicionada y la regla de no tocar `<head>` lo cubren. Le falta un criterio automático a nivel de `dist/` (N5) y una definición comprobable de «sin cambios» (C5).
  - El contrato de cookies es coherente con §6, §7 y §10, salvo F3 y N8.
  - No publica cifras (I-7).
- **El relevo de la fase 2 no se encarga** hasta corregir B1. Se recomienda corregir en la misma versión (1.1.1) C6, N4, N5 y N6.
- **Antes del veredicto de AdSense:** decisión del propietario sobre B2 (F1) y separación de los requisitos de la SDD 1.2, que también resuelve B3 (C1).
- **Correcciones menores** para la 1.1.1: F3, F4, C2, C3, C4, N1, N2, N3, N7, N8 y N9.

## No verificado

- **Compilación y pruebas.** El contenedor no tiene `node_modules` y el cambio es solo de documentación, así que no se ejecutaron `npx astro build`, `npm test` ni la prueba de H9.
- **El CSS de un componente importado pero no renderizado** (C5): no se comprobó si Astro 7 lo incluye en el paquete de la página.
- **Las cookies `Secure` emitidas sobre `http://localhost`** con el navegador de Playwright (N6).
- **Que el mensaje europeo funcione con el cargador actual y sin más código** (`SDD.md:329`), y **que «Privacidad y mensajes» exista sin una cuenta aprobada** (C2). Requiere la cuenta del propietario.
- **El comportamiento en el EEE.** Esta sesión no tiene salida europea.
- **Que P11, tal como está escrito en `decisiones.md:24`, sea literalmente lo que decidió el propietario.** No hay acta; se contrastó con el resumen del encargo de esta auditoría (C4).
- **Las fuentes de Google de I1.** No se volvieron a consultar: se dan por buenas según la verificación `1eefa2d`.
