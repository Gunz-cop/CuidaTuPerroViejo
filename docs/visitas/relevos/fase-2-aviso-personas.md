# Relevo · Fase 2: aviso de cookies y personas

- **Rama:** `feature/visitas-fase-2`.
- **Vía:** normal.
- **Requisitos antes de encargarla:**
  - la fase 1 está fusionada;
  - la investigación I1 está aprobada;
  - la SDD tiene la versión 1.1, que ajusta la §9 según I1.
- **Implementa:** otra sesión.
- **Audita:** Claude Code.

> **No encargar todavía.** Este relevo se completará cuando la SDD 1.1 incorpore la conclusión de I1, sobre todo en la parte de AdSense y en si en el EEE se usa la CMP de Google. Lo que sigue es lo que ya es estable.

## Objetivo

Mostrar el aviso de cookies, emitir `ctpv_vid` a quien acepte la medición y contar personas, visitas, personas nuevas y aceptación. Las políticas tienen que quedar alineadas con lo que hace el sitio.

## Alcance estable (SDD 1.0.2)

| Pieza | SDD |
| --- | --- |
| `AvisoCookies.astro`: dos botones igual de visibles, enlace del pie y caso GPC | §9 |
| `POST /api/consentimiento`: `ctpv_consent` y `ctpv_vid` emitidas por el servidor, sin renovación | §9 |
| Retirada del consentimiento: borrar la cookie, anonimizar los eventos y borrar la persona | §9 |
| El script lee `ctpv_consent` para calcular `c` | §6 |
| El endpoint aplica el *upsert* de persona (§7.1, ya probado en la fase 1) cuando `c = 'a'` | §7 |
| Fijar `AVISO_COOKIES_DESDE` en `src/lib/visitas/config.ts` con el día local del despliegue | §11 |
| Políticas: categorías, cookies (nombre, finalidad y duración), retirada y AdSense | §4 |

## Criterios de aceptación ya fijados

1. **Antes de aceptar** (Playwright): ninguna cookie del sitio salvo la de Access en `/admin`, y nada en `localStorage`.
2. **Al aceptar:**
   - aparecen `ctpv_consent`, legible por JavaScript, y `ctpv_vid`, `HttpOnly`, con los atributos de la §9;
   - el siguiente beacon cuenta como persona.
3. **Al rechazar:** aparece solo `ctpv_consent` con `m0` y las vistas siguen siendo anónimas con `r`.
4. **Retirada:**
   - `ctpv_vid` desaparece del navegador;
   - en D1 no queda ningún evento con ese `vid` ni ninguna fila de `personas` para él;
   - los resúmenes cerrados no cambian.
5. **GPC:** sin aviso y con `c = 'g'`. Si el lector acepta desde el pie, la aceptación explícita prevalece.
6. **Aviso:** accesible por teclado, con foco visible, sin desbordar a 390 px y sin tapar el botón flotante de opiniones, que ya tiene ese problema anotado en `TODO.md`.
7. Además, los criterios comunes de la SDD §14.

## Encargo para pegar en otra sesión

Se escribirá cuando exista la SDD 1.1.
