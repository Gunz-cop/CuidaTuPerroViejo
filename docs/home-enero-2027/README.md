# Una portada para encontrar qué leer y qué hacer

**Enero de 2027 · Plan de producto y diseño · 20 de diciembre de 2026 · Pendiente de auditoría independiente**

La primera visita debería resolver tres preguntas de un vistazo. «¿Esto es para mi perro?», «¿dónde busco lo que le pasa?» y «¿qué puedo leer o usar ahora?». La prueba más sencilla será volver a encontrar el artículo de camas sin recordar su título, abrir el menú ni hablar con el asistente.

**Decisión propuesta.** Abrir con una frase, el buscador y artículos reales. Poner las tres herramientas a su lado en escritorio y justo debajo en móvil. Convertir el actual bloque de temas en un índice completo de artículos. Conservar la identidad cálida y reducir la cantidad de texto que hay que leer para elegir.

[Ver el diagnóstico y los referentes](investigacion.md) · [Revisar los recorridos y las pruebas](validacion.md) · [Encargo para la siguiente sesión](auditoria.md)

## Cómo se vería

Esquemas de lectura con ejemplos del catálogo actual. Las líneas marcan grupos. Los rótulos abreviados sirven para la portada. No se modifican los títulos de los artículos. Las alturas son objetivos pendientes de validar.

### Móvil · 390 × 844

~~~text
  Cuida tu Perro Viejo       🔍   ◐   ☰
  ─────────────────────────────────────
  Cuidados para perros mayores

  [ 🔍 Buscar artículos y herramientas ]
  Por ejemplo, camas o comida casera

  Todos los artículos    Herramientas
  Urgencias veterinarias
  ─────────────────────────────────────
  Lecturas para empezar

  ┌─────────┐  Movilidad y dolor
  │ foto de │  Cómo elegir una cama
  │ la guía │  ortopédica para tu perro
  └─────────┘
  ─────────────────────────────────────
  ¿Por qué tiembla mi perro mayor?    ›
  ─────────────────────────────────────
  Cómo bañarlo si le cuesta moverse   ›
  ─────────────────────────────────────
  Ver los 33 artículos por tema       →

  ═════════════════════════════════════
  Herramientas
  Calcular la edad de mi perro        →
  Evaluar su calidad de vida          →
  Elegir una ayuda de movilidad       →
  Todas las herramientas              →
~~~

La primera pantalla debe alcanzar al menos el primer título completo, incluso a 360 × 740 con texto estándar. A 390 × 844 se buscan dos títulos completos y el acceso superior a herramientas siempre visible al entrar. La línea de corte real dependerá del navegador. Si falta espacio, quitar el ejemplo y reducir la foto antes de reducir el cuerpo de letra. La marca puede ocupar dos líneas si hoy termina en «Vi…».

### Escritorio · 1366 × 900

~~~text
  Cuida tu Perro Viejo      Guías   Herramientas   Sobre nosotros   Asistente IA   Buscar   ◐
  ─────────────────────────────────────────────────────────────────────────────────────────
  Cuidados para perros mayores                                      Urgencias veterinarias
  [ 🔍 Buscar artículos y herramientas            ]   Todos los artículos    Herramientas
  Por ejemplo, camas o comida casera

  Lecturas para empezar                                      ┌───────────────────────────┐
  ┌────────────────────┐  Movilidad y dolor                  │ Herramientas              │
  │ Foto de la guía    │  Cómo elegir una cama ortopédica    │                           │
  │ con perro mayor    │  para tu perro                      │ Calcular la edad          │
  └────────────────────┘                                     │ Evaluar su calidad de vida│
  ¿Por qué tiembla mi perro mayor?                       ›   │ Elegir ayuda de movilidad │
  Cómo bañarlo si le cuesta moverse                      ›   │ Todas las herramientas →  │
  Ver los 33 artículos por tema                          →   └───────────────────────────┘
  ─────────────────────────────────────────────────────────────────────────────────────────
  Últimos artículos
  14 dic   Cómo refrescar a tu perro en casa                                      Salud
  11 dic   ¿Los perros pueden comer huevo?                                 Alimentación
   9 dic   Cómo preparar la casa si le asustan las visitas                Salud emocional
~~~

Cabecera global existente como contexto. En la franja de búsqueda se puede omitir el salto local a herramientas en escritorio si las tres ya quedan a la vista. El acceso global abre el centro de herramientas. El salto local baja al grupo de acciones de la propia portada.

## Cómo sigue la página

1. **Últimos artículos.** Tres filas compactas con fecha de publicación, título y tema. En móvil, fecha y tema juntos encima del título. Conservar los tres más recientes por fecha de publicación, aunque coincidan en tema. Desempatar por identificador estable. En temporada, la franja navideña aparece después de las novedades y antes del índice. El salto superior sigue llevando directamente al índice.
2. **Todos los artículos por tema.** Sustituye las grandes tarjetas de pilares. Una sola lista de seis grupos con cantidad, enlace a la guía general y control independiente para desplegar los títulos de ese tema. Mantener el destino histórico `/#pilares`. El enlace «Todos los artículos» llega aquí y sitúa el foco en el título. Mostrar «Expandir todos» y «Contraer todos» según estado. Permitir varios grupos abiertos. Sin scripts se deben poder consultar los seis grupos y sus artículos. Al volver de leer, recuperar el grupo y la posición siempre que el navegador lo permita.
3. **Seguimiento semanal y urgencias.** Conservar la lista interactiva, su progreso y reinicio. Dar a las señales de urgencia un encabezado propio y dejar visible el acceso a clínicas en el mismo destino. El enlace de arriba llega directamente a las señales, sin abrir un desplegable ni pasar por IA. Mantener el comportamiento por país.
4. **Quién escribe y cómo se revisan las guías.** Una línea de autoría real vinculada a Gonzalo, Luna y Dakota, política editorial y referencias. Conservar preguntas frecuentes útiles en formato compacto, con un solo encabezado. Cerrar con el pie habitual.

### Ejemplo del índice, con un grupo abierto

~~~text
  Todos los artículos por tema (33)                   Expandir todos

  + Salud (13)                                        Guía de salud →
  − Alimentación (3)                           Guía de alimentación →
      ¿Los perros pueden comer huevo?
      Alimentación para perros mayores sin dientes
      Comida casera para perros mayores
  + Movilidad y dolor (4)                         Guía de movilidad →
  + Salud mental y emocional (6)            Guía de salud emocional →
  + Higiene y hogar (5)                     Guía de higiene y hogar →
  + Cuidados paliativos (2)              Guía de cuidados paliativos →
~~~

En móvil, colocar el enlace a la guía en su propia línea, visible incluso con el grupo cerrado. El nombre con su cantidad abre la lista. El enlace «Guía de…» navega al pilar. Son dos controles distinguibles por texto, forma y foco. Si las pruebas muestran confusión, ensayar listas abiertas con un índice de saltos al principio. Los totales proceden del catálogo publicado. Los 33 de hoy cambiarán.

## Qué merece destacar

- **Selección inicial.** [Cama ortopédica](https://cuidatuperroviejo.com/movilidad-dolor-perros-mayores/cama-ortopedica-perros-mayores-displasia-artrosis), [temblores](https://cuidatuperroviejo.com/salud-perros-mayores/por-que-tiembla-mi-perro-viejo) y [baño con movilidad reducida](https://cuidatuperroviejo.com/higiene-hogar-perros-senior/banar-perro-viejo-movilidad-reducida). Cubren una elección, una duda y una tarea cotidiana. La cama responde a una búsqueda frustrada registrada por el dueño. Distinguir la guía de la comparativa comercial. Ningún puesto se vende o se atribuye a popularidad sin datos.
- **Mantenimiento.** El responsable editorial revisa la selección al cambiar de temporada o retirar un artículo. Reservar primero las novedades. Para los tres puestos de selección excluir novedades, duplicados, destinos retirados y comparativas comerciales. Suplentes iniciales en orden de preferencia, comida casera, prevención de caídas y chequeo geriátrico. Priorizar temas distintos. Si faltan candidatos, mostrar menos. La repetición en el índice completo sí es necesaria.
- **Acciones.** [Calcular edad](https://cuidatuperroviejo.com/herramientas/calculadora-edad-perro), [evaluar calidad de vida](https://cuidatuperroviejo.com/herramientas/calculadora-calidad-vida-perros) y [elegir ayuda de movilidad](https://cuidatuperroviejo.com/herramientas/selector-movilidad-perros-mayores) llevan al inicio de cada herramienta. [Todas las herramientas](https://cuidatuperroviejo.com/herramientas) abre el centro. La lista semanal se mantiene como recurso propio de la portada.

## Dirección visual

Mantener el verde, el fondo cálido y la tipografía de la marca. Una sola foto editorial junto a la lectura principal, sin texto encima. Una columna de lectura de aproximadamente dos tercios y un panel de acciones de un tercio. Pasar a una columna en cuanto un título o acción quede apretado. Orden de lectura idéntico con teclado.

| Elemento | Tratamiento de partida | Función |
|---|---|---|
| Propósito | H1 de 30–34 px en móvil y 44–48 en escritorio, máximo dos líneas a escala normal | Identificar al público |
| Búsqueda | Control ancho, borde reconocible, lupa y texto fijo, ejemplo fuera | Una acción principal |
| Artículos | H2 de 24–30 px, destacado de 22–26, demás enlaces de 17–19, filetes finos | Comparar títulos sin leer entradillas |
| Herramientas | Un fondo verde suave compartido, verbos y flechas, sin tres fotos | Separar acciones de lectura |
| Índice | Fondo base, grupos con límites y cantidad, indicador de apertura | Ver la cobertura de un vistazo |
| Urgencias | Señal textual y acento ámbar reservado, también en oscuro | Reconocer una ruta rápida |

Separar secciones con 32–48 px y una línea o cambio de superficie. Dentro de un grupo, 12–16 px. Evitar la sucesión de antetítulo, titular en cursiva, párrafo y tarjeta con sombra en cada bloque. Conservar la fotografía cercana donde explica el artículo. Sin carrusel ni movimiento obligatorio para descubrir contenido.

## Alcance y orden para enero

**Primero**, resolver propósito, búsqueda, acceso urgente, lectura destacada y tres herramientas. **En la misma entrega**, novedades, índice completo y simplificación de la parte inferior. Verificar el conjunto antes de publicar. Subir solo las tres novedades dejaría pendiente el problema de encontrar artículos anteriores.

**Después de medir**, considerar cambios en la navegación global o un archivo independiente si la lista crece y cuesta recorrerla. Quedan fuera de esta entrega un buscador nuevo, otro motor de recomendaciones, rediseñar las herramientas, cambiar las URL y producir animaciones de scroll. La idea de animación sigue registrada por separado. El objetivo de enero es que se pueda elegir una lectura desde el primer vistazo.

Este plan no autoriza implementación ni despliegue. La [siguiente sesión](auditoria.md) decidirá si puede pasar a especificación.
