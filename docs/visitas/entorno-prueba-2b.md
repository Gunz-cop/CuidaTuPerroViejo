# Entorno de prueba de la fase 2b · guía y lista de comprobación del propietario

| | |
| --- | --- |
| SDD | 1.2.4, §9.6, «Entorno de prueba antes del merge» y «Requisitos para fusionar la 2b» (puntos 2 a 4) |
| Quién | El propietario. La sesión implementadora no puede: hace falta el mensaje publicado y conexiones reales del EEE, el Reino Unido y Suiza |
| Cuándo | Solo **después** de la aprobación de AdSense y de hacer las cuatro opciones de «Configuración de la cuenta» (abajo) |
| Qué toca | Nada en producción. El HTML de `cuidatuperroviejo.com` se modifica **solo en tu navegador**. Todo `cuidatuperroviejo.com/api/*` y `*cloudflareinsights.com*` se cortan |

> **No pulses anuncios** y **no envíes ningún formulario** (contacto, valoraciones, asistente), ni en el ensayo ni en la prueba real. Pulsa solo lo que pide la lista.

## Antes de empezar

1. **Veredicto de aprobación** de AdSense.
2. **«Privacidad y mensajes» → mensaje europeo**, publicado con las cuatro opciones de la SDD §9.6:
   1. «uso propio de datos» con las finalidades **1, 8 y 9** y la base jurídica **consentimiento**, no interés legítimo;
   2. el botón **«No consentir»** visible en todos los países;
   3. **«Optimize consent message»** desactivado;
   4. **«Maximize message coverage»** desactivado (salvo que aceptes por escrito el caso límite del respaldo).

   No publiques ningún otro tipo de mensaje (estados de EE. UU., IDFA ni bloqueo de anuncios).
3. La rama del PR, compilada. En PowerShell, desde la raíz del repo, un comando por línea:

   ```powershell
   git switch feature/visitas-fase-2b
   git pull
   npm ci
   npx astro build
   ```

   Si el PR cambia tras la auditoría, vuelve a compilar.
4. Una **VPN** con salida en un país del EEE (por ejemplo, España o Alemania), en el **Reino Unido** y en **Suiza**. Tu conexión de Costa Rica sirve para C2.
5. Cada condición empieza con el navegador **limpio**: la vía A ya abre un perfil nuevo cada vez; con la vía B, usa una ventana de invitado o borra los datos del sitio y de Google antes.

**Vista previa de Google** (`?fc=alwaysshow&fctype=gdpr`). Muestra el mensaje sin tener en cuenta la región. Sirve **solo para ensayar** esta lista y revisar el diseño del mensaje. **Nunca** da por cumplida una condición: podría aprobar C1 en falso. En la vía A es `--vista-previa`.

## Vía A · Playwright (recomendada)

Hace todo solo: inserta las piezas, sirve los archivos `/_astro/` del PR desde `dist/`, corta **toda** petición a `cuidatuperroviejo.com/api/*` (de cualquier tipo: navegaciones, formularios, `sendBeacon` y `fetch`). Si una **página** redirige a `/api/*`, también se corta. **Límite:** si el servidor redirigiera hacia `/api/*` un `fetch`, un `sendBeacon` o una imagen, el destino **no** se cortaría, porque Playwright no intercepta la petición a la que lleva un 3xx que no sea de un documento. Producción no tiene ninguna redirección así; no lo des por cubierto si eso cambia y a Cloudflare Insights, anota cada `POST /api/consentimiento` cortado y **crea a mano** la cookie `ctpv_consent` que habría emitido el endpoint. Registra, sin valores de cookies ni cadenas TC, los eventos de `__tcfapi` (con el `eventStatus` de la primera llamada de cada página), las `/pagead/ads` (`npa`, `gdpr` y si llevan `gdpr_consent`), las peticiones a `fundingchoicesmessages.google.com` y los nombres de las cookies.

Todos los comandos son de **PowerShell** (Windows), desde la raíz del repo, uno por línea.

> **PowerShell 5.1:** si `npm` o `npx` fallan con un error de directiva de ejecución («la ejecución de scripts está deshabilitada en este sistema»), usa `npm.cmd` y `npx.cmd` en su lugar, o permite los scripts **solo en esa ventana** con `Set-ExecutionPolicy -Scope Process Bypass` (se deshace al cerrarla).

El corte de `/api/*` de la vía A tiene su propia comprobación automática, contra un servidor local y sin producción: `node scripts/visitas/verificar-entorno-2b.mjs` (con la rama compilada). Playwright no es dependencia del repo: se instala sin tocar `package.json` ni `package-lock.json`.

```powershell
npm install --no-save playwright@1.63.0
npx playwright install chromium
node scripts/visitas/entorno-prueba-2b.mjs --salida c1-espana.json /
```

Para usar tu Chrome en vez del de Playwright (no hace falta `npx playwright install chromium`):

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
node scripts/visitas/entorno-prueba-2b.mjs --salida c1-espana.json /
```

Para volver al de Playwright en la misma ventana: `Remove-Item Env:CHROME`.

- Se abre una ventana. Navega con normalidad y sigue la lista. **Cierra la ventana** para terminar: el registro se guarda en el archivo de `--salida`.
- En la consola sale cada evento. Si aparece **`DETENER`**, la prueba no vale: una petición a `/api/*` no se cortó o el HTML de producción no es el esperado.
- **La cookie creada a mano es «de dominio»** (en el registro `final` sale con el dominio `cuidatuperroviejo.com`), mientras que la del endpoint real no lleva `Domain`. No afecta: los scripts la leen igual con `document.cookie`. Es solo para que no te extrañe al revisar el registro.
- Para C1-B: `--c1b etiqueta.html`, con la etiqueta de «Ad blocking recovery → Tagging» pegada **sin cambios** en ese archivo.

## Vía B · Chrome DevTools, sin instalar nada

1. Con la rama compilada, genera lo que vas a pegar: `node scripts/visitas/fragmentos-entorno-2b.mjs --carpeta fragmentos-2b` (no hace ninguna petición). Salen tres archivos: `cabeza.html`, `pie.html` y `cuerpo.html`. Los scripts del PR van **en línea** (en producción, los `/_astro/` del PR dan 404) y la hoja de estilos del PR también.
2. Abre Chrome (ventana de invitado) y las DevTools (F12) **antes** de entrar al sitio.
3. **Network request blocking** (menú ⋮ → More tools → Network request blocking): activa *Enable network request blocking* y añade dos patrones:
   - `cuidatuperroviejo.com/api/*`
   - `*cloudflareinsights.com*`
4. **Local overrides** (Sources → Overrides → *Select folder for overrides*, acepta el permiso). Entra en `https://cuidatuperroviejo.com/`. En Network, clic derecho en el documento `cuidatuperroviejo.com` → *Override content*.
5. Edita el archivo guardado. Elige una de dos:
   - **Automático:** cierra el editor y ejecuta `node scripts/visitas/fragmentos-entorno-2b.mjs --parchear "<carpeta de overrides>/cuidatuperroviejo.com/index.html"` (añade `--c1b etiqueta.html` para C1-B). Si dice que no encuentra el cargador o que ya hay una línea de pausa, **detente**.
   - **A mano:** pega `cabeza.html` justo **antes** de `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5094917394495886" crossorigin="anonymous"></script>` (sin tocar esa etiqueta), `pie.html` justo **después** de `<a href="/politica-de-cookies" …>Cookies</a>` y `cuerpo.html` justo **antes** de `</body>`. Guarda (Ctrl+S).
6. Repite el paso 4 y 5 en cada página que vayas a visitar en la prueba (por ejemplo, `/herramientas`): cada URL tiene su propio archivo.
7. Recarga. En **Network**, confirma que `visita` (`/api/visita`, enviado con `sendBeacon`) aparece **bloqueado** (rojo, *blocked:devtools*). Durante toda la prueba, **cualquier** petición a `cuidatuperroviejo.com/api/*` (por ejemplo `geo`, `visita`, `consentimiento` o `csp-report`) debe salir así, bloqueada; escribe `api/` en el filtro de Network para verlas juntas. **Si alguna no aparece bloqueada, detén la prueba.** No envíes ningún formulario.
8. Cuando el aviso o el puente intenten `POST /api/consentimiento`, sale bloqueado. Ábrelo en Network → *Payload* y anota el cuerpo. Crea a mano la cookie que habría emitido el endpoint: en **Application → Cookies → https://cuidatuperroviejo.com**, añade `ctpv_consent` con el valor `v2.m<0|1>.p<0|1>` (`m` = `medicion`, `p` = `publicidad` del cuerpo), *Path* `/`, *Secure* marcado, *SameSite* `Lax`, caducidad dentro de 395 días. No crees `ctpv_vid`.
9. La Report-Only de producción no bloquea: los scripts en línea pegados solo generan informes, y esos informes van a `/api/csp-report`, que también está cortado.
10. Para los eventos de `__tcfapi` (C8), pega esto en la consola **después** de que cargue la página y antes de responder; anota lo que imprime:

    ```js
    __tcfapi('addEventListener', 2.2, (d, ok) => console.log('tcf', ok, d?.gdprApplies, d?.eventStatus, d?.publisher?.consents));
    ```

    La vía A registra la **primera** llamada de cada página de forma fiable; con la consola, la primera que ves puede llegar más tarde.

## Lista de comprobación

**Da las condiciones por cumplidas preferiblemente con la vía A.** La vía A sirve los archivos de `dist/` tal cual, que son los auditados. La vía B compila los mismos fuentes con esbuild: hace lo mismo, pero no es byte a byte el artefacto auditado. Úsala para ensayar o si la A no funciona, y entonces anótalo.

**Al responder al aviso propio**, el endpoint está cortado: el aviso muestra «No se pudo guardar tu elección. Inténtalo de nuevo» y se queda abierto, y en **esa** página no se piden anuncios (sin un 204, el aviso no avisa al puente). Es lo esperado en el entorno, no un fallo. La vía A crea la cookie a mano en ese momento (en la vía B, créala tú, paso 8); los anuncios se comprueban en la **página siguiente**.

Anota para cada condición: fecha, **vía usada (A o B)**, país de salida, navegador, resultado y, si falla, qué viste. Adjunta el registro de la vía A. **Sin valores de cookies, cadenas TC ni identificadores** y sin cifras de audiencia.

Comprobación previa, en **todas** las condiciones: `/api/visita` sale **bloqueado** (vía A: entrada `api-visita-bloqueada` y ninguna `DETENER`).

### C1 · El mensaje europeo aparece con la línea de pausa (EEE)

- Navegador limpio, VPN del EEE, `https://cuidatuperroviejo.com/`.
- **Cumple si:** el mensaje de Google aparece. Sale una petición a `fundingchoicesmessages.google.com` (vía A: entrada `fundingchoices`).
- **Si no aparece en 10 s** con varias recargas: C1 falla. Pide al dueño de la SDD la variante **C1-B** (abajo) y repite **todas** las condiciones de la CMP con `--c1b`.

### C7 · `gdprApplies: true` en el EEE, el Reino Unido y Suiza

- Repite C1 con salida en el **EEE**, el **Reino Unido** y **Suiza** (tres navegadores limpios).
- **Cumple si:** en las tres, el registro de `tcfapi` trae `gdprApplies: true` y no aparece el aviso propio del sitio.

### C3 · `showRevocationMessage()` y `publisher.consents` (EEE)

1. Navegador limpio, EEE. Responde **«Consentir»** en el mensaje de Google.
2. **Cumple si:** el `useractioncomplete` trae `publisherConsents_1_8_9: [true, true, true]` (vía A) y el cuerpo cortado lleva `"medicion":true`.
3. Borra **solo** la cookie `ctpv_consent` (Application → Cookies) y recarga, sin borrar la decisión de Google.
4. **Cumple si:** llega `tcloaded`, el mensaje de Google **vuelve a abrirse solo**, una sola vez, y no salen `/pagead/ads` hasta que respondes.

### C6 · Tras un rechazo en el EEE, las peticiones se reanudan con la cadena TC

1. Navegador limpio, EEE. Responde **«No consentir»**.
2. **Cumple si:** sale al menos una `/pagead/ads` con `gdpr: "1"` y `conGdprConsent: true`, y el cuerpo cortado lleva `"medicion":false,"publicidad":false`.

### C8 · Recorrido completo (EEE)

1. Navegador limpio, EEE. Primera visita → mensaje → responde.
2. **Un solo `POST` por respuesta.** En el entorno el endpoint está cortado, así que verás el intento y **su reintento a los 3 s, con el mismo cuerpo**: dos entradas `consentimiento-cortado` iguales, separadas unos 3 s. (La vía A crea la cookie con el primero.)
3. Ve a otra página. **Cumple si:** `tcloaded`, ningún `POST`, el mensaje no vuelve a preguntar y salen `/pagead/ads`.
4. Anota qué `eventStatus` trae la **primera llamada** de `addEventListener` en cada página (`primeraLlamada: true`). **Si alguna vez es `useractioncomplete` sin cookie vigente**, el puente renovaría una cookie caducada sin preguntar (P4): **avisa al dueño de la SDD antes del merge.**

### C9 · Los dos recorridos de `showRevocationMessage()` (EEE)

- **(a) Automático.** Como en C3: con `tcloaded` y sin cookie, el mensaje vuelve **una sola vez**. Responde. **Cumple si:** sale un `POST` (`consentimiento-cortado`), también después de que Google recargue su script (en la vía A, una nueva entrada `tcfapi-definida` tras pulsar o tras la revocación automática).
- **(b) «Preferencias de cookies».** Con la cookie vigente `v2.m1.p1` (de una aceptación), pulsa «Preferencias de cookies» en el pie. Se abre el mensaje de Google. Retira el «uso propio de datos» (medición). **Cumple si:** sale un `POST` con `"medicion":false`.

### C2 · Fuera del EEE: la CMP carga y responde `gdprApplies: false` antes del plazo

- Navegador limpio, conexión de **Costa Rica** (sin VPN).
- **Cumple si:** antes de 5 s el registro trae `gdprApplies: false` (`ping` o `addEventListener`) y aparece el **aviso propio** del sitio enseguida, sin esperar al plazo.
- **Registra** las cookies y el almacenamiento que aparezcan antes de responder (vía A: entradas `set-cookie` y `final`). Solo nombres y dominios.
- Responde **«Rechazar»**. En **esa** página verás el error del aviso («No se pudo guardar tu elección», porque el endpoint está cortado) y **ninguna** `/pagead/ads`: es lo esperado. Comprueba que el cuerpo cortado es `{"v":1,"medicion":false,"publicidad":false}` y que existe la cookie `v2.m0.p0` (vía A: entrada `cookie-creada-a-mano`; vía B: créala tú). Ve a **otra página**: deben salir `/pagead/ads` con `npa: "1"` y ningún aviso.
- En otra sesión limpia, responde **«Aceptar»** (cookie `v2.m1.p1`) y ve a otra página: `/pagead/ads` **sin** `npa`.
- **Si no llega `gdprApplies` en 5 s**, el aviso propio sale igual (sin región) y los anuncios quedan pausados: C2 falla. Avisa al dueño de la SDD.

### C1-B · Solo si C1 falla

1. Copia de la cuenta la etiqueta de **«Ad blocking recovery → Tagging»**, sin cambios, a un archivo (`etiqueta.html`). No publiques el mensaje de bloqueo de anuncios: sigue prohibido.
2. Repite **C1, C2, C3, C6, C7, C8 y C9** con `--c1b etiqueta.html` (vía A) o `--parchear … --c1b etiqueta.html` (vía B).
3. **Cumple si:** con la etiqueta y el cargador pausado, el mensaje europeo aparece (C1-B) y el resto también cumple. Registra la petición de la etiqueta y lo que escriba (cookies o almacenamiento), en todas las regiones.
4. Activarla es un PR pequeño con auditoría (`CMP_ETIQUETA_PROPIA = true` y la etiqueta en `CMP_ETIQUETA_PROPIA_HTML`), con los cambios de políticas.

### Anuncio ancla y «Preferencias» (riesgo declarado, §9.6)

Con anuncios reales, en móvil (390 px) y fuera del EEE: intenta una captura de «Preferencias de cookies» con un **anuncio ancla** visible, para ver si el aviso queda por encima. Si no lo consigues, el riesgo se acepta **por escrito** antes del merge.

## Qué entregar

- La tabla de resultados de arriba, condición por condición.
- Los registros de la vía A (`*.json`): no llevan valores de cookies ni cadenas TC; revísalos antes de subirlos.
- Si alguna condición falla: no se fusiona. La SDD dice qué sigue (§9.6, «Si una condición falla…»).
