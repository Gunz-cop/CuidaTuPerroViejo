# Buscar y comparar productos de AliExpress con IA

Usa este flujo cuando el dueño dé un tema y pida buscar, comparar o preparar opciones afiliadas. La búsqueda se hace en las fichas de AliExpress y en sus resultados de búsqueda. La API se usa al final para generar enlaces de las opciones que el dueño elija o de la selección que haya delegado explícitamente.

## 1. Definir la compra

- Identifica el tema, el uso y el país de entrega. Usa el país indicado. Si falta, empieza a buscar candidatos y deja pendientes los datos comerciales dependientes del destino. Confirma el mercado antes de cerrar esa comparación.
- Lee la [guía de afiliación](../seo/afiliacion-aliexpress.md) y el [listado de prospectos](prospectos-afiliados.md). Consulta la guía editorial del sitio que corresponda al uso. Si el encargo se convierte en un briefing de artículo, aplica la [skill de briefing de afiliados](../../.agents/skills/generar-briefing-afiliados/SKILL.md).
- Define criterios de compra antes de ver comisiones. Para «arnés para perro senior», distingue un arnés de paseo de un arnés de elevación o soporte trasero. La guía editorial deja fuera del programa los soportes que requieren ajuste individual. Para un arnés de paseo, comprueba cómo se coloca, qué ajustes ofrece y qué rango de contorno indica la tabla para cada talla. Registra la medida tal como la publica el vendedor.

## 2. Buscar y contrastar fichas

1. Busca por uso y características en AliExpress. Abre la ficha de cada candidato y conserva la URL HTTPS directa `/item/ID.html`. Descarta duplicados por ID y verifica quién vende cada variante.
2. Selecciona el destino de envío y la variante que compararías. Anota la fecha, vendedor, variante, medidas verificadas, precio habitual y moneda, costo de envío, fecha estimada, devoluciones y quién paga el retorno cuando conste. Registra cualquier promoción de comprador nuevo aparte.
3. Compara las especificaciones contra la ficha y su tabla de tallas. Distingue lo declarado por el vendedor de la experiencia propia documentada. Si la ficha está bloqueada, el destino es ambiguo o una talla no se puede comprobar, marca ese campo como `pendiente`. Usa resultados del buscador para descubrir fichas. Verifica los datos decisivos en la ficha del producto.
4. Presenta hasta tres candidatos cuando haya evidencia suficiente. Incluye por qué encaja cada opción, su limitación principal y qué falta verificar. Si no hay ninguno adecuado, di qué dato impidió recomendarlo. Prioriza encaje, claridad de las medidas y condiciones de compra al ordenar la selección.

| Producto y URL directa | País, variante y fecha | Qué encaja y qué limita | Precio habitual, envío y devolución | Elegibilidad |
| --- | --- | --- | --- | --- |
| Nombre, vendedor e ID | Destino y talla exactos | Datos respaldados por la ficha y pendientes | Costos y condiciones observados | Verificada, pendiente o no elegible |

## 3. Generar y entregar enlaces

- Confirma la elegibilidad del producto para el canal y mercado en AliExpress Portals o SiteStripe. Si el portal aún no permite verificarla, entrega la opción con su URL directa y registra la verificación pendiente antes de sugerir su publicación.
- Usa el [generador privado o el comando de la sesión](../seo/generador-enlaces-aliexpress.md) para las fichas elegidas. Registra la URL de origen, el enlace emitido, el Tracking ID y la fecha en la [ficha de relevo](../seo/afiliacion-aliexpress.md#ficha-de-relevo-por-ubicación). Conserva el enlace de afiliado tal como salió.
- Comprueba el destino según la guía de afiliación antes de incorporarlo a un artículo. La generación exitosa acredita la emisión del enlace. La variante, el envío, la elegibilidad y la atribución se comprueban por separado.
- El encargo de investigar y generar enlaces se entrega como selección revisable. Para incorporar una ficha en un artículo, sigue el flujo editorial de afiliación cuando el dueño pida ese cambio.

## Encargo breve para una sesión

> Busca arneses de paseo para perro senior con entrega en México. Aplica el flujo de afiliación del repo. Muéstrame hasta tres fichas con sus variantes, medidas, forma de colocación y condiciones de compra verificadas. Genera enlaces para las que elija.
