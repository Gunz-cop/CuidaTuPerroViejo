# Contador propio de visitas

Panel de audiencia con datos propios. Sustituye a Cloudflare Web Analytics, que el propietario descartó el 2026-12-08.

| Documento | Para qué |
| --- | --- |
| [SDD.md](SDD.md) | Especificación vinculante: esquema, contratos, cookies, cron y panel. Dueño: Claude Code |
| [decisiones.md](decisiones.md) | Decisiones del propietario (P1–P10) y técnicas (T1–T12) |
| [relevos/](relevos/) | Un encargo por fase, listo para pegar en otra sesión |
| [cambios/](cambios/) | Solicitudes de cambio a la SDD |
| [auditorias/](auditorias/) | Informes de auditoría de la SDD y de cada PR |

## Estado

| Fase | Qué | Estado |
| --- | --- | --- |
| 0a | SDD 1.0.3 | Escrita, auditada dos veces (APTO con observaciones, incorporadas) y verificada: APTO sin bloqueantes (2026-12-08). 1.0.3 (2026-12-09): `CONTADOR_DESDE`, tras la auditoría del PR #204 |
| 0b | Investigación I1: AdSense y consentimiento | PR #207: auditado (no apto), versión 2 verificada: **APTO con observaciones** (2026-12-09). Pendiente de que el propietario elija la arquitectura del aviso |
| 1 | Recolección anónima, filtros y exclusión del dueño | **En producción desde el 2026-12-09** (PR #204, `3278607`). Auditado, corregido y verificado; `CONTADOR_DESDE = 2026-12-09` |
| 2 | Aviso de cookies y personas | Espera a la elección del propietario sobre I1 y a la SDD 1.1 |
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
