# Solicitudes de cambio a la SDD

Quien implementa **no modifica** `docs/visitas/SDD.md`. Si algo no encaja con el código real, sigue estos pasos:

1. Crea `docs/visitas/cambios/NNNN-titulo-corto.md` con la plantilla de abajo. `NNNN` es el siguiente número libre.
2. Detén la parte afectada. El resto de la fase puede seguir si no depende de ella.
3. Avisa en el PR de la fase.

El dueño de la SDD (Claude Code) responde en el mismo archivo con una de estas resoluciones:

- **Aceptada:** sube la versión de la SDD y anota el cambio en su historial.
- **Rechazada:** explica el motivo.
- **Consulta al propietario:** cuando el cambio afecta a la arquitectura, el coste, la privacidad o una decisión P.

## Plantilla

```markdown
# NNNN · Título

- Fase: 1 | 2 | 3 | 4
- Sección de la SDD: §N
- Estado: propuesta

## Qué dice la SDD
(cita exacta)

## Qué se encontró
(evidencia: archivo:línea, salida de comando, documentación con URL)

## Propuesta
(el cambio mínimo)

## Efecto
(en otras fases, invariantes, coste, privacidad)

---

## Resolución del dueño de la SDD
(fecha, decisión, versión de la SDD resultante)
```
