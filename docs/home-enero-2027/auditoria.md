# Encargo para la sesión independiente

**Segunda revisión tras «Requiere cambios» · GPT-6.2 Sol bajo, según indicación del propietario.** Auditar únicamente el plan. No corregir sus documentos, redactar la SDD, programar ni fusionar. Guardar el informe en esta rama bajo `docs/home-enero-2027/auditoria-plan-r2.md`, indicando el commit revisado.

Leer el [plan](README.md), la [investigación](investigacion.md), la [validación](validacion.md), las instrucciones del proyecto y el estado de la portada en la base indicada. Verificar las referencias originales. Separar hechos, interpretación y metas pendientes de prueba.

1. ¿Se entiende en un vistazo para quién es el sitio, qué se puede leer, qué se puede usar y cómo buscar? Comprobar si el espacio propuesto resulta creíble con títulos reales en español.
2. ¿Se puede encontrar una lectura anterior sin buscador y sin conocer el pilar? ¿Es clara la diferencia entre desplegar títulos y navegar a la guía? Intentar refutar el índice integrado frente al archivo independiente.
3. ¿Se protege la utilidad de la calculadora al retirar el formulario de inicio? ¿Hay algún acceso, ancla, comportamiento de temporada, señal de urgencia o recurso editorial sin destino?
4. ¿Son comprobables los recuentos, enlaces, precedencia de las novedades, selección y suplencias? ¿Se distingue entre patrones observados, opiniones y evidencia de usabilidad?
5. ¿Son suficientes las pruebas propuestas para detectar saturación, pérdida de accesibilidad, confusión y regresiones? Distinguir lo que debe decidir el plan de lo que solo podrá medirse en una interfaz posterior.

6. Contrastar la línea base con las decisiones editoriales y el orden de las cuatro acciones. Distinguir demanda orgánica, uso y decisiones del dueño. Verificar que ninguna métrica requiera conocer la ruta de origen y que la prueba móvil sea viable.
7. Revisar la condición de publicación por AdSense, las exclusiones de anuncios automáticos, la voz propia, las variantes de imagen, la retirada de `hero-badge-dot`, la permanencia de `#calculadora`, el límite de 60 días y el alcance posterior en pilares.

**Informe esperado.** Veredicto «Pasa a SDD» o «Requiere cambios», hallazgos ordenados por gravedad, evidencia con ubicación, impacto, condición concreta para resolver cada bloqueo y límites de lo comprobado. No dar por ejecutadas pruebas futuras.

**Secuencia acordada.** Si requiere cambios, devolver el informe a otra sesión para corregir el plan y someterlo de nuevo a revisión. Si pasa, redactar en otra sesión la especificación de diseño de software (SDD) basada en el plan aprobado. Otra sesión independiente de GPT-6.2 Sol bajo auditará esa especificación. Solo con ambas aprobaciones se entrega la programación a una sesión diferente. El propietario conserva la decisión sobre fusión y despliegue.
