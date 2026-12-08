# Verificación de los ajustes de la SDD 1.0.2

- **Fecha:** 2026-12-08
- **Auditor:** Claude Code (verificación independiente de la SDD 1.0.2)
- **Objeto:** commit `297a428` (`docs/visitas/SDD.md`, relevos de las fases 1, 2 y 3, `docs/visitas/README.md`, `TODO.md`) frente a `auditorias/2026-12-08-auditoria-sdd-v1.0.1.md`.
- **Alcance:** acotado a bloqueantes por instrucción del propietario del 2026-12-08.

## Veredicto

**APTO** para entregar los relevos 0b, 1 y 3 y para fusionar la SDD 1.0.2 en `main`. Ningún ajuste impide fusionar después la fase 1 o la fase 3. Los bloqueantes B1–B3 de la reauditoría quedan levantados.

## Problemas de fondo

Fuera del alcance de esta verificación (instrucción del propietario del 2026-12-08).

## Contradicciones

Fuera del alcance de esta verificación (instrucción del propietario del 2026-12-08).

## Incoherencias

Fuera del alcance de esta verificación (instrucción del propietario del 2026-12-08).

## Bloqueantes

Ninguno encontrado. Se revisó:

- **SQL de la §5 y de la §7.1**, ejecutado en SQLite 3.53.1 local con `python3`: el esquema se crea sin errores; el *upsert* con `primera_ts = MIN(personas.primera_ts, ?2)` devuelve `primera_ts` 100 y, tras un evento anterior con ts 50, devuelve 50 sin mover `visita_inicio_ts` (`SDD.md:238-247`).
- **Sentencia de la §10** (`SDD.md:343`): un `INSERT … SELECT … WHERE true ON CONFLICT (tipo, inicio) DO UPDATE … WHERE resumenes.estado = 'provisional'` sobre un día cerrado y un día sin eventos (con `LEFT JOIN` y `COALESCE`) no dispara el trigger de I-9, deja intacta la fila cerrada e inserta la fila nueva con contadores a 0.
- **Recálculo de 35 días y cierre condicionado** (`SDD.md:340-351`): es ejecutable, porque solo toca filas ausentes o `provisional` y solo cierra lo recalculado en la misma ejecución. Los eventos se conservan 395 días (`SDD.md:352`), así que una semana o un mes que contenga los 35 días sigue teniendo sus eventos. No contradice I-9 (`SDD.md:38`).
- **Dueño antes de ruta** (`SDD.md:196-197`): el evento `dueno` guarda la ruta normalizada sin validar, o `NULL` si la normalización falla, con `motivo` `NULL` y `vid` `NULL`. Cumple los tres CHECK de `eventos` (`SDD.md:79-95`): `ruta` admite `NULL`, la rama `ELSE motivo IS NULL` y `vid IS NULL`.
- **`AVISO_COOKIES_DESDE`**: la fase 1 la crea con `null` (`relevos/fase-1-recoleccion.md:17`), la fase 2 la fija (`relevos/fase-2-aviso-personas.md:27`) y la fase 3 la respeta (`relevos/fase-3-panel.md:44`). Coincide con `SDD.md:381-387`.
- **Código real citado:** `scheduled(controller, env)` y `runArchiveSchedule(controller, env, transport)` en `src/lib/admin/audience-archive.ts:30,33` cuadran con `SDD.md:330-333`; el patrón `CONTACT_IP_HASH_SALT || '…'` de `src/pages/api/affiliate-click.ts:44` cuadra con `SDD.md:195`; `countryFromRequest` existe en `src/lib/affiliate/clicks.ts:84`. El formato `v1.<id>.<emitido_s>.<firma>` de `ctpv_dueno` (`SDD.md:262`) es nuevo y no tiene código previo con el que chocar.
- **Relevos:** el relevo 1 ya no nombra `archiveRum` (`relevos/fase-1-recoleccion.md:65,69`); los relevos remiten a la versión vigente de la SDD; el relevo 0b no cambió y no depende de los ajustes.

## Verificación de ajustes

| Id | Estado | Motivo |
| --- | --- | --- |
| F1 | correcto | Recalcula hasta 35 días ausentes o provisionales y solo cierra lo recalculado con éxito (`SDD.md:340-351`); la caída de más de 35 días queda para una solicitud de cambio. |
| F2 | correcto | Una fila con ceros significa «calculado» y la ausencia de fila, «No disponible» (`SDD.md:342`); también en el relevo 3 (`:45`). |
| F3 | correcto | `AVISO_COOKIES_DESDE` está repartida entre las fases 1, 2 y 3 sin solaparse, e incluye la regla de periodo parcial y la de «Sin respuestas al aviso». |
| F4 | correcto | El texto dice «bots identificables» (`SDD.md:18`) y el panel lo rotula así (`SDD.md:376`). |
| F5 | correcto | Queda fuera de alcance en `SDD.md:26` y anotado en `TODO.md`. |
| C1 | correcto | El relevo 1 usa `scheduledRum`, igual que la §10. |
| C2 | correcto | El dueño se filtra en el paso 4, antes que la ruta; cumple los CHECK. |
| C3 | correcto | Las etiquetas de `dispositivo` coinciden con su CHECK; `navegador` no tiene CHECK. |
| I1 | correcto | Los relevos 1 y 2 remiten a la versión vigente o a la 1.0.2, y el relevo 3 a la SDD «en `main`». |
| I2 | correcto | La retirada de RUM remite ya a la §12. |
| I3 | correcto | El fin de periodo es el inicio del periodo siguiente, exclusivo (`SDD.md:338`). |
| I4 | correcto | El historial 1.0.1 recoge las obs. 9 y 10. |
| I5 | correcto | `MIN(primera_ts)` verificado en SQLite, con la limitación de I-9 declarada. |
| I6 | correcto | Mide `byteLength`, usa una sal por defecto y recorta a 200 y 250 caracteres: el JSON cabe en 512 bytes incluso con escapes `%XX`. |
| I7 | correcto | El relevo 3 fija 395 días. |
| I8 | correcto | `WHERE true` está documentado. Con `GROUP BY` no hace falta, pero tampoco molesta. |
| I9 | correcto | El README enlaza `auditorias/` como «SDD y cada PR». |

## No verificado

- Comportamiento real en D1 (solo se probó en SQLite local) y en producción o Cloudflare: no se ejecutó nada contra ellos.
- La regla de Linkzip (`/home/user/linkzip.uk/src/lib/analytics.ts`): no se releyó; las etiquetas de la SDD se evaluaron por sí mismas.
- Detección de un iPad que se presenta como Macintosh y orden de detección de navegadores con User-Agent reales.
- El tamaño de 512 bytes se razonó sobre la codificación, sin medirlo con un navegador real.
