# Contador propio de visitas

Panel de audiencia con datos propios. Sustituye a Cloudflare Web Analytics, que el propietario descartó el 2026-12-08.

| Documento | Para qué |
| --- | --- |
| [SDD.md](SDD.md) | Especificación vinculante: esquema, contratos, cookies, cron y panel. Dueño: Claude Code |
| [decisiones.md](decisiones.md) | Decisiones del propietario (P1–P12) y técnicas (T1–T12) |
| [relevos/](relevos/) | Un encargo por fase, listo para pegar en otra sesión |
| [cambios/](cambios/) | Solicitudes de cambio a la SDD |
| [auditorias/](auditorias/) | Informes de auditoría de la SDD y de cada PR |

## Estado

| Fase | Qué | Estado |
| --- | --- | --- |
| 0a | SDD 1.2.3 | 1.0 a 1.0.2: auditada dos veces y verificada, APTO sin bloqueantes (2026-12-08). 1.0.3 (2026-12-09): `CONTADOR_DESDE`, tras la auditoría del PR #204. 1.1 (2026-12-09): §9 según I1 y la decisión P11; auditada, APTO con observaciones y tres bloqueantes acotados. 1.1.1: correcciones de esa auditoría, verificada APTO con observaciones. 1.1.2: observaciones de la verificación. 1.1.3: decisión P12 y ratificaciones del propietario. 1.1.4 y 1.1.5: aclaraciones tras la auditoría y la verificación del PR #211. 1.2 (2026-12-09): modo `'tcf'` vinculante con P13 y la verificación V-F1; auditada, NO APTO con tres bloqueantes acotados. 1.2.1: correcciones de esa auditoría, verificada APTO con observaciones y un bloqueante para la fusión. 1.2.2: correcciones de esa verificación, verificada APTO con observaciones. 1.2.3: ratificaciones y esas observaciones |
| 0b | Investigación I1: AdSense y consentimiento | PR #207: auditado (no apto), versión 2 verificada: **APTO con observaciones** (2026-12-09). El propietario eligió la recomendación (P11) y autorizó el merge (2026-12-09) |
| 1 | Recolección anónima, filtros y exclusión del dueño | **En producción desde el 2026-12-09** (PR #204, `3278607`). Auditado, corregido y verificado; `CONTADOR_DESDE = 2026-12-09` |
| 2 | Aviso de cookies y personas | Tres PR (SDD §4). **PR A (#211), núcleo con `AVISO_MODO = null`: en producción desde el 2026-12-09** (`de38ce3`), auditado y verificado dos veces; comprobado en producción (aviso ausente, cargador igual, `/api/consentimiento` 404 sin cookies). PR B (#212), activación propia: borrador, solo si AdSense rechaza; correcciones verificadas (APTO con observaciones) y rebasado sobre `main`. 2b: solo si aprueba; interpretaciones de P12 y P13 ratificadas el 2026-12-10; relevo `relevos/fase-2b-tcf.md`. **Implementada en la rama `feature/visitas-fase-2b` (PR en borrador, 2026-12-10), pendiente de auditoría**: evidencias en [evidencias-fase-2b.md](evidencias-fase-2b.md) y prueba del propietario tras la aprobación en [entorno-prueba-2b.md](entorno-prueba-2b.md) |
| 3 | Panel | **En producción desde el 2026-12-09** (PR #206, `c29a5dc`). Auditado (APTO con observaciones) y correcciones verificadas |
| 4 | Retirada de Cloudflare | Lista para encargar cuando el panel propio tenga unos días de datos |

## Roles

Según `docs/metodologia-agentes.md`:

- **Otras sesiones** implementan.
- **Claude Code** es dueño de la SDD y audita cada PR contra ella. No corrige código.
- **El propietario** decide, autoriza cada merge y aplica las bases, migraciones y secretos antes del merge.

## Antecedentes

- Plan: `docs/admin/contador-propio-plan.md`.
- Auditorías del plan: `docs/admin/auditoria-contador-propio-plan.md` y `docs/admin/auditoria-contador-propio-plan-v2.md`.
