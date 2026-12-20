# Una portada para encontrar qué leer y qué hacer

**Enero de 2027 · Plan de producto y diseño · 20 de diciembre de 2026 · Segunda versión · Pasa a SDD según la segunda auditoría de 80eef71**

La primera visita debería resolver tres preguntas de un vistazo. «¿Esto es para mi perro?», «¿dónde busco lo que le pasa?» y «¿qué puedo leer o usar ahora?». La prueba más sencilla será volver a encontrar el artículo de camas sin recordar su título, abrir el menú ni hablar con el asistente.

**Decisión propuesta.** Abrir con una frase, el buscador y artículos reales. Poner las cuatro herramientas a su lado en escritorio y justo debajo en móvil. Convertir el actual bloque de temas en un índice completo de artículos. Conservar la identidad cálida y reducir la cantidad de texto que hay que leer para elegir.

[Ver el diagnóstico y los referentes](investigacion.md) · [Revisar los recorridos y las pruebas](validacion.md) · [SDD pendiente de auditoría independiente](SDD.md)

**Prioridad móvil.** El móvil reúne el 81 % de los clics en Google y el 69 % de las vistas del panel. La portada recibe 22 de 2.295 clics y 9 de 322 vistas en los respectivos periodos. El objetivo es facilitar la orientación de quienes llegan y aprender qué se puede reutilizar en los pilares. [Línea base y límites](investigacion.md#línea-base).

**Publicación condicionada.** Esperar el veredicto de AdSense sobre el envío del 20 de diciembre de 2026, salvo decisión expresa del dueño. Enero es el horizonte de diseño. El veredicto por sí solo no autoriza publicar.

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
  │ perro en│  Cómo elegir una cama
  │ su cama │  ortopédica para tu perro
  └─────────┘
  ─────────────────────────────────────
  Comida casera para perros mayores   ›
  ─────────────────────────────────────
  Incontinencia urinaria en perros    ›
  ─────────────────────────────────────
  Ver los 33 artículos por tema       →

  ═════════════════════════════════════
  Herramientas
  Evaluar su calidad de vida          →
  Calcular la edad de mi perro        →
  Elegir una ayuda de movilidad       →
  Consultar al asistente IA           →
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
  │ Perro mayor en su  │  Cómo elegir una cama ortopédica    │ Evaluar su calidad de vida│
  │ cama               │  para tu perro                      │ Calcular la edad          │
  └────────────────────┘                                     │ Elegir ayuda de movilidad │
  Comida casera para perros mayores                       ›  │ Consultar al asistente IA │
  Incontinencia urinaria en perros mayores                ›  └───────────────────────────┘
  Ver los 33 artículos por tema                           →
  ─────────────────────────────────────────────────────────────────────────────────────────
  Últimos artículos
  14 dic   Cómo refrescar a tu perro en casa                                      Salud
  11 dic   ¿Los perros pueden comer huevo?                                 Alimentación
   9 dic   Cómo preparar la casa si le asustan las visitas                Salud emocional
~~~

Cabecera global existente como contexto. En la franja de búsqueda se puede omitir el salto local a herramientas en escritorio si las cuatro ya quedan a la vista. El acceso global abre el centro de herramientas. El salto local baja al grupo de acciones de la propia portada.

## Cómo sigue la página

1. **Últimos artículos.** Tres filas compactas con fecha de publicación, título y tema. En móvil, fecha y tema juntos encima del título. Conservar los tres más recientes por fecha de publicación, aunque coincidan en tema. Desempatar por identificador estable. Si la publicación más nueva supera los 60 días naturales, ocultar el bloque completo y liberar sus títulos para la selección. El día 60 se mantiene y el 61 desaparece, aunque no se haya publicado nada nuevo. Volverá con una publicación reciente. La franja navideña va inmediatamente antes del índice, después de novedades o, si faltan, del panel de herramientas. El salto superior sigue llevando directamente al índice.
2. **Todos los artículos por tema.** Sustituye las grandes tarjetas de pilares. Una sola lista de seis grupos con cantidad, enlace a la guía general y control independiente para desplegar los títulos de ese tema. Mantener el destino histórico `/#pilares`. El enlace «Todos los artículos» llega aquí y sitúa el foco en el título. Mostrar «Expandir todos» y «Contraer todos» según estado. Permitir varios grupos abiertos. Sin scripts se deben poder consultar los seis grupos y sus artículos. Al volver de leer, recuperar el grupo y la posición siempre que el navegador lo permita.
3. **En casa con Luna y Dakota.** Conservar después del índice una nota propia de Gonzalo con una observación concreta y una idea útil. Borrador pendiente de aprobación o reescritura por el dueño antes de implementar, basado en [la experiencia publicada](../../src/content/blog/cama-ortopedica-perros-mayores-displasia-artrosis.mdx), sin atribuirle una cita literal.

   *Soy Gonzalo. Compramos una cama para Luna y otra para Dakota. Las camas son más grandes que ellas y se tumban enteras sin tocar el suelo. A veces las encontramos a las dos apretujadas en una sola, con la otra vacía. Si estás eligiendo una cama, fíjate en cuánto espacio ocupa tu perro cuando se tumba.*

   Debajo de la nota, enlazar a [Las 11 guías que escribimos con Luna y Dakota →](https://cuidatuperroviejo.com/luna-y-dakota). Calcular la cifra con el mismo criterio de publicaciones con `perros` del centro. Sin foto nueva ni grupo adicional en el índice. La nota permanece legible aunque cambie el destacado y aunque no se siga ningún enlace.

4. **Seguimiento semanal y urgencias.** Conservar la lista interactiva, su progreso y reinicio. Dar a las señales de urgencia un encabezado propio y dejar visible el acceso a clínicas en el mismo destino. El enlace de arriba llega directamente a las señales, sin abrir un desplegable ni pasar por IA. Mantener el comportamiento por país.
5. **Quién escribe y cómo se revisan las guías.** Política editorial, autoría verificable y referencias. Conservar preguntas frecuentes útiles en formato compacto, con un solo encabezado. Cerrar con el pie habitual.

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

Las cifras son clics de Search Console del 18 de septiembre al 17 de diciembre de 2026. Orientan la prioridad por demanda de entrada. No miden cálculos terminados ni consultas al asistente.

| Puesto y destino | Motivo |
|---|---|
| Lectura destacada · [Cama ortopédica](https://cuidatuperroviejo.com/movilidad-dolor-perros-mayores/cama-ortopedica-perros-mayores-displasia-artrosis) | 2 clics y 56 impresiones. Search Console la marcaba «rastreada, no indexada» desde el 7 de octubre. La [inspección posterior](investigacion.md#línea-base) ya confirma «Enviada e indexada» tras el rastreo del 19 de diciembre. Un enlace directo podría ayudar al descubrimiento si volviera a perder indexación. Hoy se destaca por su baja visibilidad y porque al dueño le costó encontrarla. Excluir la comparativa comercial. |
| Lectura 2 · [Comida casera](https://cuidatuperroviejo.com/alimentacion-perros-senior/comida-casera-perros-mayores) | 373 clics. Es la lectura con mayor demanda entre las tres y debe verse pronto en móvil. |
| Lectura 3 · [Incontinencia urinaria](https://cuidatuperroviejo.com/higiene-hogar-perros-senior/incontinencia-urinaria-perros-mayores) | 138 clics. Ofrece una segunda consulta probada de otro tema. |
| Herramienta 1 · [Evaluar calidad de vida](https://cuidatuperroviejo.com/herramientas/calculadora-calidad-vida-perros) | 575 clics y CTR del 10,8 %. Primera por demanda observada. |
| Herramienta 2 · [Calcular edad](https://cuidatuperroviejo.com/herramientas/calculadora-edad-perro) | 54 clics y 20.251 impresiones. El CTR del 0,27 % corresponde al resultado en Google y queda fuera del rediseño. Mantener `/#calculadora` en esta acción. |
| Herramienta 3 · [Elegir ayuda de movilidad](https://cuidatuperroviejo.com/herramientas/selector-movilidad-perros-mayores) | 6 clics y 185 impresiones. Tercera entre las cuatro por clics orgánicos. |
| Herramienta 4 · [Consultar al asistente IA](https://cuidatuperroviejo.com/asistente-ia) | 0 clics y 31 impresiones. Cuarto lugar por decisión del dueño del 20 de diciembre. Abre la página del asistente sin enviar una consulta. |

El menú global conserva [Herramientas](https://cuidatuperroviejo.com/herramientas). El panel local muestra cuatro destinos directos, sin exigir que el centro incluya al asistente. El seguimiento semanal sigue en portada.

**Mantenimiento.** Reservar primero las novedades visibles. Excluir de la selección duplicados, bajas y comparativas comerciales. Mantener al menos una lectura con demanda documentada y una oportunidad editorial justificada. Antes de renovar la selección, revisar si la guía de cama sigue necesitando visibilidad y si los participantes la encuentran desde el índice. Si falta un título, elegir otro publicado de tema distinto con evidencia del mismo tipo y anotar su cifra. Sin suplente respaldado, mostrar menos puestos. Revisar en cada cambio de temporada o de disponibilidad. El índice sí repite todos los títulos.

## AdSense y espacio publicitario

El [layout](../../src/layouts/BaseLayout.astro) incluye la meta de cuenta de AdSense. No hay huecos publicitarios definidos. El último rechazo fue por «contenido de bajo valor». Se conserva la nota propia y el seguimiento por su utilidad para el lector. Ninguna de estas decisiones garantiza aprobación.

- **Único espacio candidato**, entre el cierre de preguntas y fuentes y el pie, después de todo el contenido útil. Solo si se autoriza publicidad. Identificarlo como «Publicidad», separado de enlaces. Reservar antes de la carga la altura del formato previsto para cada ancho. Si no llega anuncio, evitar colapsar el espacio durante la lectura. Sin publicidad prevista, no dejar huecos vacíos.
- **Nunca** en la primera pantalla, entre buscador y lecturas, dentro del panel o del índice, interrumpiendo la nota o el seguimiento, junto a urgencias ni cubriendo el foco o los controles.
- **Automáticos.** Antes de activarlos revisar la vista previa en móvil y escritorio, excluir zonas protegidas y desactivar formatos superpuestos que interfieran. Si no se puede garantizar la ubicación, excluir la portada de los automáticos. Comprobar con carga tardía y sin anuncio. Mantener las decisiones de consentimiento vigentes. Este plan no activa anuncios.

## Dirección visual

Mantener el verde, el fondo cálido y la tipografía de la marca. Una sola foto editorial junto a la lectura principal, sin texto encima. Una columna de lectura de aproximadamente dos tercios y un panel de acciones de un tercio. Pasar a una columna en cuanto un título o acción quede apretado. Orden de lectura idéntico con teclado.

| Elemento | Tratamiento de partida | Función |
|---|---|---|
| Propósito | H1 de 30–34 px en móvil y 44–48 en escritorio, máximo dos líneas a escala normal | Identificar al público |
| Búsqueda | Control ancho, borde reconocible, lupa y texto fijo, ejemplo fuera | Una acción principal |
| Artículos | H2 de 24–30 px, destacado de 22–26, demás enlaces de 17–19, filetes finos | Comparar títulos sin leer entradillas |
| Herramientas | Un fondo verde suave compartido, verbos y flechas, sin fotos por acción | Separar acciones de lectura |
| Índice | Fondo base, grupos con límites y cantidad, indicador de apertura | Ver la cobertura de un vistazo |
| Urgencias | Señal textual y acento ámbar reservado, también en oscuro | Reconocer una ruta rápida |

Separar secciones con 32–48 px y una línea o cambio de superficie. Dentro de un grupo, 12–16 px. Evitar la sucesión de antetítulo, titular en cursiva, párrafo y tarjeta con sombra en cada bloque. Conservar la fotografía cercana donde explica el artículo. Sin carrusel ni movimiento obligatorio para descubrir contenido.

La [ficha de validación](validacion.md#temporada-imagen-y-anclas) fija la foto de apertura, sus tamaños y la prueba de precarga, la imagen social y los ganchos que se conservan, mueven o retiran.

## Alcance y orden para enero

**Primero**, resolver propósito, búsqueda, acceso urgente, lectura destacada y cuatro herramientas. **En la misma entrega**, novedades, índice completo y simplificación de la parte inferior. Verificar el conjunto antes de publicar. Subir solo las tres novedades dejaría pendiente el problema de encontrar artículos anteriores.

**Fase posterior en pilares.** La estimación inicial de diez veces procedía de la auditoría. Search Console (18 sep – 17 dic 2026) registra ≈760 clics a pilares frente a 22 de portada (≈35 veces). El panel propio (9–19 dic 2026) muestra ≈69 vistas frente a 9 (≈8 veces). Probar primero en paliativos (296 clics), alimentación (180) y salud mental (148). Reutilizar el patrón de títulos compactos y cantidades para los artículos del propio pilar, con un salto al índice completo de portada. Evitar duplicar una lista que ya exista. Comprobar si se encuentra un artículo desde una entrada directa de Google sin pasar por la portada. Queda fuera de la entrega de enero.

**Después de medir**, considerar cambios en la navegación global o un archivo independiente si la lista crece y cuesta recorrerla. Quedan fuera de esta entrega un buscador nuevo, otro motor de recomendaciones, rediseñar las herramientas, cambiar las URL y producir animaciones de scroll. La idea de animación sigue registrada por separado. El objetivo de enero es que se pueda elegir una lectura desde el primer vistazo.

Este plan no autoriza implementación ni despliegue. La siguiente revisión independiente corresponde a la [SDD](SDD.md).
