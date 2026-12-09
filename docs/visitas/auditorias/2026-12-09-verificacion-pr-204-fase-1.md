# Verificación del PR #204 tras las correcciones · Fase 1

| | |
| --- | --- |
| PR | [#204](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/204), commit `06acb6c` |
| Alcance | Solo B1, F2 e I3 de `2026-12-09-auditoria-pr-204-fase-1.md`, contra la SDD 1.0.3 |
| Auditor | Claude Code, dueño de la SDD |
| Fecha | 2026-12-09 |
| Veredicto | **APTO para merge**, con una observación sobre el día del merge (O1). La autorización del merge es del propietario |

## Qué se ejecutó

- `npm ci` y `npx astro build`: código 0.
- `npx astro check`: 0 errores.
- `npm test`: **271 pruebas, 271 pasan**.
- CI del PR en `06acb6c`: Workers Builds correcto.
- Diferencias entre `docs/visitas` y `TODO.md` de la rama y los de la rama auditora: solo las capturas de la fase 1, que son del PR. La SDD 1.0.3 y el informe de auditoría entran tal cual.

## 1. Problemas de fondo

Ninguno nuevo. Se revisó el diff `d1d8841..06acb6c` completo:

- `config.ts`;
- `cron.ts`;
- `visita.ts`;
- la política de privacidad;
- las pruebas del cron y del endpoint;
- `scripts/visitas/verificar-worker.mjs`.

## 2. Contradicciones

Ninguna. El código corregido coincide con la SDD 1.0.3 en tres puntos: §10 (`CONTADOR_DESDE`), §7, paso 8 (F2) y la redacción de I3.

## 3. Incoherencias

**O1. Día del merge frente a `CONTADOR_DESDE = '2026-12-10'`.**
- Si el merge se hace antes del 2026-12-10 local, los eventos de esos días quedan en `eventos`.
- Ningún día anterior tendrá fila: B1 queda resuelto.
- Pero la semana del 2026-12-07 y el mes de diciembre suman todos los eventos de su rango, también los de antes de `CONTADOR_DESDE`. Esa semana y ese mes saldrían algo mayores que la suma de sus días.
- No da ceros falsos ni bloquea.
- **Cómo evitarlo:**
  - fusionar el 2026-12-10 hora de Costa Rica (desde las 06:00 UTC); o
  - cambiar `CONTADOR_DESDE` al día real del merge en el mismo PR antes de fusionar, como manda la SDD §10.

## 4. Bloqueantes

**Ninguno.**

## Estado de las observaciones de la auditoría

| Id | Estado | Evidencia |
| --- | --- | --- |
| **B1** | **Resuelto** | Ver el detalle debajo |
| **F2** | **Resuelto** | Ver el detalle debajo |
| **I3** | **Resuelto** | La política dice ahora que la IP se compara, sin guardarse, con la lista de direcciones del responsable |
| C1 | Resuelto en la SDD 1.0.3 | Sin cambio de código, como se pidió |
| F3, I1, I2 | Sin cambio, según lo previsto | — |

Detalle de B1:

- `CONTADOR_DESDE = '2026-12-10'` en `config.ts`.
- `periodosPendientes` usa como suelo el mayor entre la ventana de 35 días y `CONTADOR_DESDE`.
- `visitasCron` y `periodosPendientes` aceptan el día como parámetro para las pruebas.
- Prueba nueva:
  - el mismo día del inicio no hay filas;
  - el día siguiente solo hay ese día, su semana y su mes, provisionales;
  - diez días después no hay ningún día anterior ni ningún cierre anterior al contador.
- El script de workerd ahora espera 5 días y ninguno anterior.

Detalle de F2:

- `clasificarVisita` solo lee `ctpv_vid` si `c = 'a'` y el aviso está activo.
- Prueba con el valor real `AVISO_COOKIES_DESDE = null`: dos peticiones con `c = 'a'` y cookie quedan como `lector/a` sin `vid`, y no crean filas en `personas`.
- La prueba del *upsert* y del tope de 300 pasa a simular el aviso activo.

## No verificado

- Lo mismo que en la auditoría:
  - `waitUntil`, `VISITA_LIMIT` y `visitasCron` en Cloudflare;
  - Safari e iOS.
- Las operaciones de producción A–C.
