# Auditoría independiente · Dividir lotes cuyo total no suma sus horas

- **Auditor:** Claude Code, en una sesión distinta de la que escribió el arreglo. No corrige código.
- **Objeto:** [PR #193](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/193), rama `fix/archivo-diario-dividir-lotes`, commit `148aef2`.
- **Fecha:** 2026-12-02.
- **Veredicto:** **APTO con observaciones.** El código es correcto y nada bloquea el merge. La observación 1 (documento de diseño desactualizado) debería resolverse en el mismo PR o justo después.

## Contexto

Entre el 12 y el 30 de noviembre, `audience_days` guardó solo cuatro días. El cron del 2026-12-01 08:00 UTC registró `requests: 7`: guardó el 22-nov y marcó del 23 al 28 como «Lote no guardado». El PR atribuye el fallo a que `queryHours()` lanzaba un `Error` común cuando el total de un lote de varios días no sumaba sus horas, y `runDays()` solo divide ante `SplitBatch`.

## Contra el encargo

| Requisito | Resultado |
|---|---|
| `TotalMismatch` en `queryHours()` | Cumple. Se lanza solo si el resultado **no** está truncado y `sameTotal()` falla, igual que el `Error` anterior. Hereda de `Error`, así que cualquier `catch` que no lo distinga se comporta como antes. |
| Conversión a `SplitBatch` solo si `days.length>1` | Cumple. El `try/catch` de `fetchDays()` envuelve únicamente la llamada inicial a `queryHours()`; cualquier otro error se relanza sin cambios. |
| Un día suelto sigue fallando con igualdad estricta | Cumple. Con `days.length===1` el `TotalMismatch` se relanza y `runDays()` marca el día `fallido`. El test existente «coherencia del lote y del día» con `mismatch:true` (desajuste en **todas** las consultas) ahora divide el lote de dos días y aun así termina con ambos días `fallido` y D1 vacía. |
| `completeHours()` sin cambios de comportamiento | Cumple. Llama a `queryHours()` con `days=[]`; un `TotalMismatch` ahí no se captura dentro de `completeHours()` y se propaga desde `fetchDays()` **fuera** del `try`, así que nunca se convierte en `SplitBatch`. `runDays()` lo trata como cualquier `Error`: `fallido`. Además `completeHours()` solo se alcanza con un día suelto truncado. |
| Truncamiento igual | Cumple. `truncated` se calcula antes y excluye el chequeo; la rama `if(r.truncated)` de `fetchDays()` no cambió. |
| `BudgetExhausted` igual | Cumple. Se lanza antes de consultar, no es `TotalMismatch` y el `catch` lo relanza; `runDays()` sigue dejándolo `pendiente`. |
| Peor caso para 7 días bajo `MAX_DAY_REQUESTS` | Cumple. `runDays()` parte por la mitad (`7 → 3+4 → 1+2, 2+2 → …`): árbol binario de 7 hojas = 2·7−1 = **13** consultas de datos, debajo de 32. El conteo es correcto porque `budget.requests++` ocurre antes de que se lance el `TotalMismatch`. Coincide con lo ya documentado en `archivo-diario.md` («hasta 13 peticiones de datos»). Con `maxPageSize` ≥ 24 un día suelto no se trunca, así que no se suman subdivisiones por horas. |
| El test nuevo falla sin el arreglo | Cumple. Con `src/lib/admin/audience-archive.ts` de `main` el test `batchTotalSkew` falla (`coverage.every(archivado)` es falso). |
| Tests | **47/47** con `npx tsx --test tests/admin-*.test.ts` en la rama del PR. |
| Build | `npx astro build` completo. En Windows hubo que pasar a LF `src/agent-skills/buscar-leer-citar/SKILL.md` y `public/robots.txt` en el árbol de trabajo; se restauraron sin commitear. |

## Reproducción del patrón de producción

El test del PR desajusta el total de **todo** lote de más de un día. Sin el arreglo produce 1 consulta y 0 días guardados, no las 7 consultas del log. Sigue siendo una regresión válida, pero no reproduce la secuencia exacta.

Para comprobar el diagnóstico se escribió un test temporal (no commiteado) con un fixture más fiel: lotes de tres o más días con total coherente pero aliases diarios desajustados (lo que ya se observó el 3–9 de noviembre, ver `archivo-diario.md`), y lotes de exactamente dos días con el total desajustado. Resultado:

| Código | Consultas | Guardados | Fallidos |
|---|---:|---|---|
| `main` | **7** | solo el primer día | los seis siguientes |
| PR #193 | 13 | los siete | ninguno |

La fila de `main` coincide exactamente con el log del 2026-12-01 (7 consultas, se guarda el primer día del lote, los seis siguientes «Lote no guardado»). Esto hace muy plausible el diagnóstico, aunque no lo demuestra: ver observación 2.

## Observaciones

1. **El documento de diseño contradice el nuevo comportamiento.** `docs/admin/archivo-diario.md`, línea 18: «Si las horas discrepan del total del lote, este falla sin escribir.». Tras el PR, eso solo vale para un día suelto; un lote de varios días se descarta y se divide, igual que con los aliases diarios. Hay que actualizar ese párrafo (y mencionar el incidente del 2026-12-01) para que la próxima auditoría no lo marque como desviación. No afecta al código.
2. **Diagnóstico inferido, no observado.** El motivo que registra `runDays()` es genérico («consulta, coherencia o escritura falló»), así que el log no distingue un `TotalMismatch` de, por ejemplo, «Agregado diario inválido» o un error GraphQL en los lotes de dos días. El fixture fiel de arriba reproduce el log exacto, y la escritura funciona (se guardó el 22-nov), pero la confirmación real es el próximo cron: esperar `requests` ≤ 13 y los días elegibles `archivado`. Si vuelven a fallar lotes de dos días, el arreglo no era la causa. Seguimiento sugerido, no bloqueante: incluir la clase del error en `reason` para que el log lo diga.
3. **El test del PR podría ser más fiel.** Añadir el patrón mixto (aliases desajustados en lotes ≥ 3 días, total desajustado en lotes de 2) dejaría como regresión la secuencia exacta de 7 consultas. Mejora opcional.
4. **Recuperación con desajuste persistente.** Si todos los lotes de varios días necesitan dividirse, cada lote de siete consume 13 de las 32 consultas: `recoverDays()` cubre unos dos lotes por llamada y el resto queda `pendiente`. Es el límite ya diseñado, no una regresión; para recuperar el 20, 21 y del 23 al 25 de noviembre (dos lotes contiguos: 2 + 3 días) alcanza de sobra.

## Fuera de alcance

No se fusionó, no se desplegó y no se tocó D1. La recuperación de los días que salieron de la ventana sigue su propio procedimiento (`docs/admin/recuperacion-diaria-procedimiento.md`) y su propia autorización.
