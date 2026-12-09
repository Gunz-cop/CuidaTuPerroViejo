# Segunda verificación del PR #211 · Fase 2, PR A (núcleo)

| | |
| --- | --- |
| PR | [#211](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/211), rama `feature/visitas-fase-2`, de `4af9e8c` a `38c90bb` |
| Verificación anterior | `2026-12-09-verificacion-pr-211-fase-2a.md` (APTO con observaciones: V-I1, V-I2, V-I3) |
| SDD | 1.1.5 |
| Auditor | Claude Code, dueño de la SDD. No implementó el PR. La sesión verificadora independiente se cortó por el límite de uso antes de escribir nada; el propietario autorizó el merge condicionado a esta verificación, y el cambio es pequeño |
| Fecha | 2026-12-09 |

## Qué se revisó

- `git diff 4af9e8c 38c90bb`: 13 archivos y 23 líneas añadidas. Son citas de la SDD (1.1.3 → 1.1.5), un comentario, una línea de `docs/seguridad-aplicada.md`, el README de capturas y dos aserciones nuevas en `tests/visitas-script.test.ts`. El código ejecutable no cambia.
- En un worktree de `38c90bb`, con `npm ci`:
  - `npx tsx --test tests/visitas-script.test.ts`: la aserción V-I1 pasa.
  - Con `import { x } from "./y";` añadido a `src/scripts/visitas.ts` en local (sin subirlo), la misma prueba **falla**, como debe.
  - `npm test`: 310 pruebas, 307 pasan, 0 fallan y 3 se omiten porque necesitan `dist/`.
- CI de `38c90bb`: «Criterios de aceptación» y «Workers Builds» correctos. Este último incluye la compilación.
- Cuerpo del PR: cita la SDD 1.1.5 y explica que `main` avanzó solo en documentación; la fila sobre `ctpv_consent` ya no dice que `visitas.ts` comparta el lector.
- GitHub: `mergeable_state = clean` frente a `main` (`daa312f`).

## 1. Problemas de fondo

Ninguno.

## 2. Contradicciones

Ninguna nueva. El cuerpo conserva en el historial de cambios la línea «I5: las citas pasan a "SDD 1.1.3"», que refleja la ronda anterior.

## 3. Incoherencias

Ninguna que afecte al merge.

## 4. Bloqueantes

Ninguno.

## Estado de las observaciones anteriores

| # | Estado | Evidencia |
| --- | --- | --- |
| V-I1 | Resuelto | `tests/visitas-script.test.ts`: prueba sin `dist/`, que el CI ejecuta siempre; falla con un import inyectado |
| V-I2 | Resuelto | `consentimiento-cookie.ts:5-7` y el cuerpo del PR |
| V-I3 | Resuelto | `docs/seguridad-aplicada.md`: excepciones de `astro.config.mjs` declaradas |

## Veredicto

**APTO.** Se puede fusionar con `AVISO_MODO = null`.

## No verificado

- No se repitieron la compilación local ni la comparación de `dist/`: el código ejecutable no cambió desde `4af9e8c`, donde ya se verificaron, y el CI compila `38c90bb`.
- Nada en producción.
