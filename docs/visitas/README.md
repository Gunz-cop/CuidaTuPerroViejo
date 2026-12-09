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
| 0b | Investigación I1: AdSense y consentimiento | Lista para encargar |
| 1 | Recolección anónima, filtros y exclusión del dueño | PR #204 auditado el 2026-12-09: **no apto** por un bloqueante (B1, días anteriores al contador cerrados con ceros). Pendiente de corrección y verificación |
| 2 | Aviso de cookies y personas | Espera a la fase 1, a I1 y a la SDD 1.1 |
| 3 | Panel | Lista para encargar (en paralelo con la fase 1; se fusiona después) |
| 4 | Retirada de Cloudflare | Espera a las fases 1 a 3 en producción |

## Roles

Según `docs/metodologia-agentes.md`:

- **Otras sesiones** implementan.
- **Claude Code** es dueño de la SDD y audita cada PR contra ella. No corrige código.
- **El propietario** decide, autoriza cada merge y aplica las bases, migraciones y secretos antes del merge.

## Antecedentes

- Plan: `docs/admin/contador-propio-plan.md`.
- Auditorías del plan: `docs/admin/auditoria-contador-propio-plan.md` y `docs/admin/auditoria-contador-propio-plan-v2.md`.
