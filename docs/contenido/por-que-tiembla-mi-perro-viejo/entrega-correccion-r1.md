# Corrección tras la auditoría R1 del artículo (2026-11-30)

Corrige `src/content/blog/por-que-tiembla-mi-perro-viejo.mdx` (desde `1a67cb2`) según `auditoria-articulo-r1.md`. Corrige quien redactó, no el auditor. Solo P1-1 a P1-6, P2-1 a P2-5 y la parte de P2-8 indicada. Sin hechos nuevos.

| Hallazgo | Cambio |
|---|---|
| P1-1 | «tres de los momentos… explicación bastante clara» → «En dos de los momentos… en casa creemos saber por qué; el tercero nos hizo dudar». «Todo apunta a las ganas» → «En casa creemos que son las ganas de comer». |
| P1-2 | Quitado «donde está calentita»; añadido «No lo comprobamos tapándola, pero ese patrón nos hizo dudar de que fuera frío». |
| P1-3 | «Aparece en reposo o dormido, como nos pasó con Luna» → «Aparece cuando está echado y quieto, o dormido (a Luna le pasa echada y dormida)». |
| P1-4 | «lo más probable es que estuviera soñando» → «Unas sacudidas breves, de segundos, pueden ser solo un sueño. Si se repiten, duran más o son un temblor parejo, apúntalo y grábalo». |
| P1-5 | H2 5: añadido «Que se le pase no nos dice qué es: no sabemos cuál es el caso de Luna, y por eso la vamos a llevar aunque no sea urgente». |
| P1-6 | Mills: «se sospechó un problema doloroso en entre un 28 y un 82 % de los perros, según el año y la clínica». |
| P1-7 | Gate, sin cambio de texto: la frase sobre los videos se retira si el clip de caricias no entra antes de publicar. |
| P2-1 | Las cinco palabras clave citadas como búsquedas se integran en frases normales, sin comillas ni «buscas». |
| P2-2 | Principal en el H2 1: «Cuando nos preguntamos por qué mi perro tiembla así…». |
| P2-3 | Ítem de Shell acortado (~45 palabras) y con «Ese pronóstico es de ese cuadro, no de cualquier perro que tiemble de atrás». |
| P2-4 | «casi siempre» → «Según el consenso del ECVN y la ponencia de Shell, los temblores verdaderos desaparecen al dormir. En la práctica, no siempre». |
| P2-5 | Quitado «y ella lo sabe de sobra»; «a otra habitación o al cuarto de pilas (el lavadero)»; «se les sacuden los músculos»; quitado «mirándote»; cierre: «Fuera del sueño, se le pasa al cambiar la situación»; cambio de lectura en intro y cierre según el expediente (comiendo de pie y dormida; las caricias, después); tabla «21 nov 2026». |
| P2-8 | Párrafo de 55 palabras partido en dos; «un minuto» → «medio minuto» para coincidir con «20 a 30 segundos». Cierre sin ampliar (excepción por no rellenar). |
| P2-6, P2-7 | Pendientes de decisión del propietario (título de la caja de peligro; si ya hay cita para Luna). |

Comprobación: `tono.py` 0 muletillas/1000; `npx astro build` correcto. La R2 la hace otra sesión.
