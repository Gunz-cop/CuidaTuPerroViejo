# Verificación del PR #204 tras el merge de `main` (#208) · Fase 1

| | |
| --- | --- |
| PR | [#204](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/204), commit `ad2548b` (merge de `main` en `004eb64` sobre `06acb6c`) |
| Alcance | Verificación limitada: alcance del diff `06acb6c..ad2548b`, políticas tras resolver el choque con #208, `CONTADOR_DESDE = '2026-12-09'`, build y pruebas, mergeabilidad |
| Auditor | Sesión auditora independiente (Claude Code). No corrige ni fusiona |
| Fecha | 2026-12-09, 02:40 hora de Costa Rica |
| Veredicto | **APTO con observaciones.** Condición operativa: el merge y el despliegue deben terminar **antes de las 23:59 del 2026-12-09 hora de Costa Rica** (05:59 UTC del 10) (O1). La autorización del merge es del propietario |

## Qué se ejecutó

- `npm ci`: código 0.
- `npx astro build`: código 0.
- `npx astro check`: 319 archivos, 0 errores, 0 avisos (77 *hints*).
- `npm test`: **271 pruebas, 271 pasan**, 0 fallan.
- HTML compilado (`dist/client/politica-de-privacidad.html`, `dist/client/politica-de-cookies.html`): las dos páginas llevan la sección «Publicidad», el párrafo de la medición propia y «Actualizada: 9 de diciembre de 2026». La de cookies menciona `ctpv_dueno`.
- `gh api …/pulls/204`: `mergeable: true`, `mergeable_state: clean` (a las 02:3x era `unstable` porque el CI estaba en curso).
- Checks de `ad2548b`: «Workers Builds: cuidatuperroviejo» `success`; «Criterios de aceptación» (GitHub Actions) `success`.

### Alcance del diff `06acb6c..ad2548b`

- `git log`: `ad2548b` tiene como padres `06acb6c` y `004eb64` (#208). La base común es `c103204`.
- `git diff --stat 06acb6c ad2548b`: 4 archivos. Son `TODO.md`, `src/lib/visitas/config.ts` y las dos páginas de políticas.
- #208 (`git show --stat 004eb64`) toca justo `TODO.md` y las dos políticas. Lo que llega a la rama coincide con #208 línea a línea, salvo la resolución descrita abajo.
- `git diff 06acb6c ad2548b -- src/lib src/pages/api migrations-visitas src/scripts wrangler.jsonc package.json`: **una sola línea**, `CONTADOR_DESDE` de `'2026-12-10'` a `'2026-12-09'` (`src/lib/visitas/config.ts:18`). El resto del código del contador está intacto.
- `git diff 004eb64 ad2548b` sobre las políticas: la rama solo añade, frente a `main`, el párrafo del contador en cada página. La resolución cambia una palabra frente a `06acb6c`: en cookies, «No usa cookies…» pasa a «**Esta medición** no usa cookies…». Con eso la negación se limita al contador y no choca con la nueva sección de AdSense. Es correcta.

## 1. Problemas de fondo

Ninguno encontrado. Se revisó:

- el diff completo `06acb6c..ad2548b`;
- las dos políticas completas en `ad2548b`;
- `src/lib/visitas/config.ts` y `periodosPendientes`/`visitasCron` en `src/lib/visitas/cron.ts:83-135`;
- la SDD 1.0.3, §10 (`docs/visitas/SDD.md:348-349`) y §11 (`:391`);
- el cron de `wrangler.jsonc:44` (`0 8 * * *` UTC, las 02:00 en Costa Rica).

## 2. Contradicciones

Ninguna encontrada. Se comprobó:

- **Sección «Publicidad» completa en las dos páginas.** La de privacidad (`politica-de-privacidad.astro:29-33`) es idéntica a #208: código cargado en todas las páginas, dominios de Google, cookies de terceros incluido Google, otras redes, Configuración de anuncios, aboutads/youronlinechoices, enlaces a políticas de Google y consentimiento para EEE, Reino Unido y Suiza. La de cookies (`politica-de-cookies.astro:22-25`) también es idéntica a #208: `__gads`, `IDE`, exclusiones y consentimiento.
- **Ninguna frase dice que no hay publicidad.** `git grep` y el HTML compilado no contienen «no se sirven anuncios», «no se cargan proveedores» ni «plataforma publicitaria». «No sirve anuncios» (`politica-de-privacidad.astro:23`) y «No es un servicio publicitario» (`politica-de-cookies.astro:19`) se refieren solo a Cloudflare Web Analytics.
- **Contador sin cookies de lector frente a AdSense.**
  - Privacidad: «no deja cookies ni datos en tu navegador» (`:22`) está dentro del párrafo de la medición propia y tiene como sujeto ese contador.
  - Cookies: «Esta medición no usa cookies…» (`:20`).
  - Ninguna de las dos afirma que el sitio no tenga cookies. Coherente con la SDD §7 (el script no emite `ctpv_vid` y `AVISO_COOKIES_DESDE = null`) y con `ctpv_dueno` reservada al dueño (§8).
- **Párrafos del contador frente a la SDD 1.0.3.** Coinciden:
  - endpoint `/api/visita`;
  - lo que se envía: página, procedencia y GPC;
  - lo que se guarda: fecha y hora, ruta, tipo y host de procedencia, país, dispositivo y navegador;
  - IP sin almacenar;
  - purga a los 395 días (§10, paso 3) y totales conservados;
  - la cookie `ctpv_dueno`, solo del dueño.
- **Fecha de actualización.** Las dos páginas dicen «9 de diciembre de 2026». #208 y el merge son de hoy.

## 3. Incoherencias

**O1. `CONTADOR_DESDE = '2026-12-09'` solo es seguro si el despliegue llega hoy, hora de Costa Rica.**
- El suelo del cron es `max(hoy − 35, CONTADOR_DESDE)` (`cron.ts:85-86`).
- Caso correcto, despliegue el 2026-12-09 local:
  - el primer cron útil es el del 2026-12-10 a las 08:00 UTC;
  - calcula solo el día 9, parcial como prevé §10, más la semana del 7 y diciembre;
  - no crea filas anteriores y no cierra nada.
  - Además resuelve la O1 de la verificación anterior: como no hay eventos anteriores al día 9, la semana y el mes coinciden con la suma de sus días.
- Caso a evitar, despliegue el 2026-12-10 local o después:
  - el día 9 se calcularía con 0 vistas;
  - se cerraría a los 3 días con ceros falsos, irreversibles por I-9;
  - es el mismo fallo que B1, limitado a un día.
- Hora de esta verificación: 02:40 del 2026-12-09 en Costa Rica. Hay margen.
- **Qué debe resolverse:**
  - fusionar y confirmar el despliegue de Workers Builds antes de las 23:59 locales de hoy;
  - si no da tiempo, cambiar `CONTADOR_DESDE` al día real en el mismo PR antes de fusionar (SDD §10, «ante la duda, un día posterior»).
- No bloquea si se cumple.

**O2. `TODO.md` queda desfasado (no bloquea).**
- `TODO.md:27` sigue diciendo que el PR #204 es «**no apto** por B1» y que «falta la corrección y una verificación limitada». Las dos cosas ya ocurrieron: `06acb6c` y la verificación APTO.
- `TODO.md:67` marca #208 como `[~] … pendiente de autorización del merge`, pero #208 ya está en `main` (`004eb64`). Esta línea llega de `main`, no del #204.
- **Qué debe resolverse:** actualizar ambas líneas al fusionar, con fecha y PR, según `AGENTS.md`. Puede ir en este PR o después.

**O3. Redacción menor en la política de privacidad (anterior al merge, no bloquea).**
- El párrafo del contador (`politica-de-privacidad.astro:22`) abre la sección «Medición de visitas y rendimiento» con «**Además** contamos…», pero va antes del párrafo de Cloudflare al que se suma.
- El mismo párrafo dice que el navegador envía la señal GPC, pero no la incluye en la lista de lo que el servidor guarda. El evento sí la guarda: columna `consent`.
- Las dos cosas vienen de `06acb6c`, que ya se auditó; el merge no las introduce.
- **Qué debe resolverse:**
  - quitar «Además» o reordenar los párrafos;
  - añadir «la señal de privacidad» a la lista de lo guardado.
- Puede hacerse en la fase 2, cuando se reescriban las políticas para el aviso de cookies.

### Fecha de inicio: comprobaciones

- `src/lib/visitas/config.ts:18`: `CONTADOR_DESDE = '2026-12-09'`. El comentario (`:12-17`) sigue siendo correcto.
- `git grep -n "2026-12-10" ad2548b` da cuatro resultados:
  - `docs/visitas/auditorias/2026-12-09-auditoria-pr-204-fase-1.md:98`: describe la reproducción histórica de B1;
  - `tests/visitas-cron.test.ts:149, 152, 158`: datos del escenario del criterio 7 («cron saltado 5 días»), que corre con `SIN_SUELO = '0000-01-01'` (`:31-34`).
  - Ninguno es una fecha de inicio escrita a mano.
- El resto lee la constante:
  - la prueba de suelo (`tests/visitas-cron.test.ts:206-247`) usa `CONTADOR_DESDE` importado;
  - `scripts/visitas/verificar-worker.mjs:170-171` la extrae de `config.ts` con una expresión regular.
- Base vacía:
  - `periodosPendientes` no devuelve ningún día anterior a `CONTADOR_DESDE`;
  - la prueba «criterio 7 (SDD 1.0.3)» lo comprueba a 0, 1, 3, 10 y 11 días, y pasa.

## 4. Bloqueantes

Ninguno encontrado. Se revisaron:

- build, check, pruebas y CI en verde;
- `mergeable_state: clean`;
- código del contador intacto salvo la constante;
- políticas completas y sin contradicciones.

O1 es una condición de calendario, no un defecto del código.

## No verificado

- El despliegue real en producción y que `VISITAS_DB` tenga aplicada `migrations-visitas/0001_esquema.sql`. Esta verificación no toca producción.
- `scripts/visitas/verificar-worker.mjs` y las capturas en workerd: no se ejecutaron en esta sesión.
- El texto de las políticas frente a los requisitos actuales de Google AdSense. Se comprobó solo que es idéntico a #208, que tiene su propia revisión.
- Que los enlaces externos de las secciones de publicidad respondan.
- La hora exacta a la que el propietario fusionará. O1 depende de ella.
