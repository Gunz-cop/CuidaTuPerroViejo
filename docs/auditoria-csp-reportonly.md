# Auditoría independiente: CSP Report-Only y endpoint `/api/csp-report`

- **Objeto:** rama `seguridad/ctpv-csp-reportonly`, commit `a92915e` (desde `main` en `b732939`).
- **Fecha:** 2026-11-30. Auditor: Claude Code (no implementó nada; este informe es el único cambio).
- **Método:** `git diff main...HEAD` leído completo, build propio de la rama y de `main` para comparar, `npm test`, `npm run check`, servidor `wrangler dev` sobre `dist/server/wrangler.json` y Chromium con Playwright.

## Veredicto: **APROBADA CON RESERVAS, NO desplegar todavía**

La parte de seguridad (Report-Only, endpoint, cabecera que bloquea) es correcta y no rompe nada que yo haya podido probar. Pero la rama contiene **un cambio de rendimiento no declarado y grande** (todo el CSS y buena parte del JS pasan a ir dentro de cada HTML) que viola «no alterar SEO/layout/rendimiento» y que el documento §3b no menciona. Además hay dos defectos del endpoint que reducen el valor de la medición. Se pide corregir H1 y H2 (y la documentación H3, H4, H5) en una sesión aparte y volver a auditar solo esos puntos.

## Resumen de hallazgos

| ID | Severidad | Hallazgo |
| --- | --- | --- |
| H1 | **Importante (bloquea el despliegue hasta resolver o decidir)** | `vite.build.assetsInlineLimit: 1 MiB` mete **todo el CSS** dentro de cada HTML: el HTML de la portada pasa de 127 575 a 310 542 bytes (gzip 23 492 → 50 528), el CSS deja de cachearse y el HTML total del sitio se multiplica por 3. No documentado. |
| H2 | **Importante** | Un lote de la Reporting API con más de 5 informes se recorta **antes** de filtrar el ruido propio: una violación real que vaya después de 5 de ruido se pierde. Reproducido. |
| H3 | Importante (documentación) | Falta la fila de **Historial** («pendiente de auditoría, sin desplegar») exigida en el encargo. |
| H4 | Importante (verificación) | Con la cabecera tal como se envía, en mi Chromium **no llegó ningún informe** (con `report-to` + `Reporting-Endpoints`, incluso esperando 70 s). Solo llegaron al quitar `report-to`. La afirmación de §3b de que se observaron informes por `report-uri` no la pude reproducir con la política publicada. |
| H5 | Menor (documentación) | §3b dice que Google admite «nonce o hash»; la página de Google solo da una política con **nonce**, y con `'unsafe-inline' 'unsafe-eval'` y `base-uri 'none'`. La política Report-Only no imita la de Google tal cual. |
| H6 | Menor | El límite `CSP_REPORT_LIMIT` (30/min) se consume sobre todo con ruido (≈6 POST por carga de página); basta con 4-5 páginas por minuto desde una IP (o una IP compartida) para empezar a recibir 429 y perder violaciones reales. |
| H7 | Menor | `isKnownFirstPartyNoise` compara el origen de `blockedURI` con el `documentURI` **del propio informe**: un informe falsificado (`blocked-uri` y `document-uri` en `https://evil.example/`) con ruta `/_astro/x.js` se descarta. Solo afecta a informes falsos; un informe real de un host atacante sí se registra. |
| H8 | Menor | `PUT`/`DELETE` sin tipo de contenido y `POST` con `text/plain` o formulario devuelven **403** (comprobación de origen de Astro), no 405/415 como dice §3b. Es inocuo (el navegador envía `application/csp-report`/`reports+json`). |
| H9 | Observación | El cargador de AdSense es equivalente en ejecución, pero pierde el descubrimiento temprano por el escáner de precarga y el verificador de código de AdSense puede no reconocer el fragmento. Riesgo ya señalado en §3b; no verificable aquí. |
| H10 | Observación | Con `'strict-dynamic'` seguirán informándose los `/_astro/*.js` de módulo, Turnstile y la analítica del borde; el criterio de paso a bloqueo ya lo reconoce, pero no menciona los `<script type=module src>` con importaciones compartidas (no se pueden hacer en línea). |
| H11 | Observación | Sin Report-Only para `/admin` ni `/api`; la cabecera de 1477 caracteres cabe con holgura (límite 2000, 17 reglas de 100). No hay `<base>`, `<object>`, `<embed>`, `<iframe>` ni `javascript:` en el sitio. |

## Evidencia y detalle

### H1. Inlining masivo de CSS por `assetsInlineLimit` (astro.config.mjs:93)

Reproducir (build de `main` en una copia aparte y de la rama):

```
npx astro build            # en la rama y en main
wc -c dist/client/index.html
find dist/client -name '*.html' | xargs cat | wc -c
ls dist/client/_astro | wc -l
```

| Medida | `main` | rama |
| --- | --- | --- |
| `index.html` | 127 575 B (gzip 23 492) | 310 542 B (gzip 50 528) |
| `herramientas.html` | 63 487 B | 246 469 B |
| Suma de todos los HTML | 4 344 689 B | 13 306 415 B |
| Archivos en `dist/client/_astro` | 34 (incluye `BaseLayout.*.css` de 182 KB y los CSS por página) | 15 (ningún `.css`) |
| `dist/client` en disco | 56 MB | 64 MB |

`main` servía `<link rel="stylesheet" href="/_astro/BaseLayout.DXNS5Xk7.css">` con `Cache-Control: immutable` (`public/_headers`). La rama lo mete en un `<style>` dentro de cada página; el HTML se sirve con `max-age=0, must-revalidate`, así que en cada navegación se vuelven a descargar ~180 KB de CSS sin comprimir (~27 KB más por página tras gzip). Es un cambio de rendimiento visible en navegación repetida (peor) y en la primera carga (menos peticiones, pero HTML 2,4× mayor), con efecto potencial en Core Web Vitals, SEO y viewability de anuncios. El §3b solo dice que «Astro deja en línea los scripts de página sin importaciones», lo que oculta que cambia el CSS.

Además el objetivo declarado no se cumple: tras el build siguen quedando 4 `<script type="module" src="/_astro/…">` en la portada (los que importan chunks compartidos) más Turnstile; el propio build avisa de ello. La opción solo logra inlinar los scripts sin importaciones.

**Cómo corregir (sin hacerlo aquí):** quitar `assetsInlineLimit` global y conseguir los hashes por otra vía: o bien aceptar que esos scripts sin importaciones se informen como ruido (ya hay filtro) y dejar `vite.build` intacto; o, si se quiere inlinar solo scripts, usar `build.inlineStylesheets: 'never'` (Astro) junto con el límite, y medir que el HTML y los CSS de `main` quedan iguales (`index.html` ≈ 127 KB, `_astro/*.css` presentes). Criterio de aceptación: el diff de `dist/client` frente a `main` solo debe mostrar los scripts hasheados, `_headers` y el endpoint.

### H2. Recorte a 5 antes del filtro de ruido (src/lib/csp-report.ts:84, src/pages/api/csp-report.ts:48)

`parseCspReports` hace `payload.slice(0, MAX_REPORTS_PER_REQUEST)` antes de que `isKnownFirstPartyNoise` descarte nada. Chrome agrupa en un solo POST (`application/reports+json`) los informes de una carga, y cada carga produce ≈6-10 de ruido de `/_astro/` y `/pagefind/`. Reproducción (con `wrangler dev` activo):

```
python3 -c "import json;n={'type':'csp-violation','body':{'effectiveDirective':'script-src-elem','blockedURL':'https://cuidatuperroviejo.com/_astro/a.js','documentURL':'https://cuidatuperroviejo.com/'}};r={'type':'csp-violation','body':{'effectiveDirective':'script-src-elem','blockedURL':'https://evil.example/x.js','documentURL':'https://cuidatuperroviejo.com/'}};print(json.dumps([n]*5+[r]))" > batch.json
curl -X POST -H 'content-type: application/reports+json' localhost:4322/api/csp-report --data-binary @batch.json   # 204
```

Resultado: ninguna línea `csp_violation` en el registro del Worker; la violación real (sexta) se perdió. Las pruebas del repo no cubren este caso (prueban el recorte y el ruido por separado).

**Corregir:** filtrar el ruido antes de acotar y acotar después (p. ej. recorrer hasta N=20 elementos, descartar ruido y registrar como máximo 5), manteniendo el límite de 8 KB. Añadir prueba «5 de ruido + 1 real → se registra la real».

### H3. Falta la fila de Historial

`git diff main...HEAD -- docs/seguridad-aplicada.md` no toca la tabla `## Historial` (línea 216 en adelante). El encargo la exigía («pendiente de auditoría, sin desplegar»). Añadirla con fecha 2026-11-30; tras esta auditoría, anotar el resultado.

### H4. Entrega real de informes no reproducida

Con un proxy local (`prox.cjs` en mi scratchpad, delante de `wrangler dev`) que inyecta en `/contacto` un `<script>` en línea y un `<script src="https://evil.example.com/_astro/x.js?secret=1">`:

- Cabecera como se envía (`report-uri` + `report-to` + `Reporting-Endpoints`): violaciones visibles en la consola y por `securitypolicyviolation`, **0 POST** al endpoint en 70 s.
- Sin `Reporting-Endpoints`: 0 POST (Chrome da prioridad a `report-to` y el grupo no existe).
- Quitando `; report-to csp-endpoint` de la política (solo `report-uri`): 6 POST `application/csp-report`; el endpoint registró 3 líneas (Turnstile, `inline` con `line` 78, `https://evil.example.com/_astro/x.js` **sin** `?secret=1`) y descartó 3 de ruido propio.

La prueba corre sobre `http://localhost`, donde la Reporting API puede no operar; en producción (HTTPS) probablemente sí. Pero es justo el camino que usará producción y nadie lo ha visto funcionar. Antes de depender de esto: tras desplegar, comprobar en Observability que aparecen líneas `csp_violation` en las primeras horas y, si no, probar sin `report-to` (solo `report-uri`) o con el grupo `default`. El §3b ya lo lista en «No verificado», pero su texto sobre el informe provocado afirma que llegó «por `report-uri`» con la política publicada, cosa que yo solo pude reproducir sin `report-to`: matizarlo.

### H5. Política de Google vs. la implementada

La página citada (consultada con WebFetch) da solo una política **nonce**: `object-src 'none'; script-src 'nonce-{random}' 'unsafe-inline' 'unsafe-eval' 'strict-dynamic' https: http:; base-uri 'none'; report-uri …`; dice que solo se admite CSP estricta (no listas de dominios) y que se pruebe con Report-Only. La rama usa hashes, sin `'unsafe-inline'` ni `'unsafe-eval'`, y `base-uri 'self'`. Consecuencia: si el código de AdSense usa `eval`, la medición informará violaciones que la política de Google no produciría; y la afirmación «Google admite hash» no consta en esa página (no pude ver otras versiones). Reescribir §3b con la política literal de Google y explicar la diferencia, o añadir `'unsafe-eval'` al Report-Only para medir como Google. La cabecera que bloquea (`base-uri 'self'`) es más estricta que la de Google (`'none'`) pero el sitio no usa `<base>`; no es un riesgo.

### H6, H7, H8 (endpoint)

Probado con `curl` contra `wrangler dev`:

| Caso | Resultado |
| --- | --- |
| GET/OPTIONS/HEAD | 405 |
| PUT sin tipo; POST sin tipo, `text/plain`, formulario | 403 (origen, no 415) |
| JSON roto / cuerpo vacío | 400 |
| 9 000 B; `Content-Length: 5` falso; troceado de 9 000 B | 413 / 400 (cuerpo truncado) / 413 |
| JSON anidado 3 500 niveles | 204, sin registro, sin caída |
| URL con credenciales, query, fragmento y salto de línea | 204; registro: `https://evil.example/a/b` sin credenciales ni query; el salto de línea en `sourceFile` sale como `\n` escapado dentro de una sola línea JSON (sin inyección de líneas) |
| 8 informes en un lote | solo 5 procesados |
| Claves duplicadas, valores no string, `line-number` como texto | sin error; campos vacíos o 0 |
| Tipo `Application/CSP-Report; charset=utf-8` | aceptado |
| 40 POST seguidos | 204 los 20 primeros, luego 429 |

No hay fuga de IP/query/muestra de código. La clave de límite es un hash con sal (si falta `CONTACT_IP_HASH_SALT` usa un valor fijo público, pero la clave nunca se registra). `CSP_REPORT_LIMIT` con `namespace_id` 1006 no colisiona (1001-1005 existentes) y `worker-configuration.d.ts` lo declara. Observé **una vez** un cierre del proceso `wrangler dev` con un bloque `ERROR` vacío mientras corría mi primera tanda de ataques y un 500 en un `POST` con JSON roto; no se repitió en tres ejecuciones posteriores idénticas (siempre 400), por lo que lo trato como un fallo del servidor de desarrollo, no demostrado del código.

### Revisiones sin hallazgo

- **Hashes (`scripts/csp-report-only.mjs`):** la regex de `<script>` y el filtro de tipos calculan los hashes de los 24 scripts en línea de las 48 páginas; la prueba de build y mis comprobaciones coinciden. Límite: un `>` dentro de un valor de atributo rompería la regex (no ocurre hoy). Si Cloudflare reescribe el HTML (Rocket Loader, minificación de JS) los hashes dejarían de coincidir: no verificable aquí.
- **Cabecera en `_headers`:** `dist/client/_headers` contiene el bloque `/*` con `Content-Security-Policy-Report-Only` y `Reporting-Endpoints` (línea máxima 1477 caracteres; límites de Cloudflare: 2000 por línea y 100 reglas; hay ~19). `wrangler dev` parseó 17 reglas y sirvió ambas cabeceras en `/`. Si se supera el límite, el build omite la cabecera con aviso (no rompe).
- **Cabecera que bloquea:** `frame-ancestors 'self'; base-uri 'self'; object-src 'none'` en `public/_headers` y middleware. No hay `<base>`, `<object>`, `<embed>`, `<iframe>` ni `window.frames` en `src/` ni `public/`; la doble vía no duplica cabeceras (`run_worker_first` solo `/api/*` y `/admin*`).
- **Cargador AdSense:** en 28 cargas (14 páginas a 1280 y 390 px) con la red de Google simulada, exactamente una etiqueta `adsbygoogle.js?client=ca-pub-5094917394495886`, `async`, `crossorigin="anonymous"`, hija de `<head>`, una petición al stub por página. En `main` era `<script is:inline async src=… crossorigin="anonymous">` en la misma posición.
- **`onload`/`onsubmit`:** las hojas de fuentes quedan en `media="all"` tras cargar; el envío del formulario de la calculadora de edad se previene (`defaultPrevented` verdadero, la URL no cambia) y no quedan atributos `on*=` en el HTML construido ni en `src/`.
- **Funcionamiento:** menú móvil, buscador y calculadora de edad con clic sin errores de página ni peticiones propias fallidas; sin desbordamiento horizontal.
- **Contenido, SEO, enlazado y layout:** el diff no toca contenido ni enlaces; solo cambios de ficheros listados arriba. (El layout visual no se comparó píxel a píxel; ver H1.)

## Resultados de ejecución

- `npx astro build`: correcto (48 páginas, 24 hashes, cabecera de 1477 caracteres, aviso esperado sobre 10 `<script src>`).
- `npm test`: 202 pruebas, 202 correctas, 0 fallos.
- `npm run check`: 0 errores, 0 advertencias, 80 sugerencias (preexistentes).

## Honestidad de la documentación §3b

Exacto y comprobado: nombre y valor de la cabecera que bloquea, formato del endpoint, límites (8 KB, 5 informes, 30/min), observability activada en `wrangler.jsonc`, ausencia de `<base>`/iframes, reversión del cargador en una línea, cabecera en `_headers` de una sola línea. **Inexacto o incompleto:** H1 (omite el inlining de CSS), H3 (sin Historial), H4/H5 (entrega por `report-uri` y política de Google), H8 (403 en lugar de 405/415 en algunos casos). **Criterio de paso a bloqueo y riesgos:** honestos en lo esencial (monetización, abuso, límite de línea, 14 días, comparación de ingresos, ruido de `strict-dynamic`). Les falta: reconocer H2/H6 (la medición puede perder violaciones reales por ruido y límite), que los módulos con importaciones no se pueden hacer en línea (H10) y que pasar a bloqueo exigirá nonce o `integrity` en scripts externos, lo que el HTML estático no da; es probable que el bloqueo estricto no sea viable con este sitio estático y que Report-Only sea el destino final.

## Qué NO pude verificar

- Anuncios reales de AdSense, ingresos, impresiones y el verificador del código de AdSense (el entorno no alcanza a Google; se usó un stub).
- Entrega de informes por `report-to` sobre HTTPS y en el borde de Cloudflare; aplicación real de `_headers` en Workers Assets (solo `wrangler dev`).
- Firefox y Safari; inyección del script de analítica de Cloudflare; efecto de Rocket Loader o minificadores sobre los hashes.
- Medidas de rendimiento reales (solo tamaños de archivo); no se midió LCP/CLS.

## Instrucciones para quien corrija (sesión aparte)

1. H1: revertir `assetsInlineLimit` o restringirlo; demostrar con build de `main` vs rama que `index.html` y `_astro/*.css` son equivalentes salvo los scripts hasheados.
2. H2: filtrar el ruido antes del recorte y añadir la prueba descrita.
3. H3-H5, H8: completar Historial; matizar §3b (política de Google, `report-to`, códigos 403); documentar H6.
4. H4: decidir si se mantiene `report-to` o se deja solo `report-uri`, y fijar en el criterio la comprobación de que llegan líneas `csp_violation` en las primeras 24 h.
5. Volver a auditar solo H1-H5 antes de la autorización de merge del propietario.
