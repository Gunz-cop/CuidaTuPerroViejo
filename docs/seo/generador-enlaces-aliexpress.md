# Consumir la API de enlaces de afiliado de AliExpress

Usa este generador después de elegir fichas directas de producto con el [flujo editorial de búsqueda y comparación](../afiliacion/flujo-aliexpress-con-ia.md). El generador convierte una URL en un enlace promocional. La búsqueda de catálogo, la comparación por variante y la comprobación de elegibilidad se hacen en el flujo editorial.

## Elegir cómo llamarlo

| Entorno | Entrada | Credenciales |
| --- | --- | --- |
| Producción | [Panel privado de monetización](https://cuidatuperroviejo.com/admin/monetizacion) → **Generar enlace de AliExpress** | Configuración de ejecución del Worker `cuidatuperroviejo` |
| Equipo local | `node --env-file=.env.aliexpress.local scripts/aliexpress-link.mjs "URL"` | Archivo local ignorado por Git |
| Sesión de nube | `node scripts/aliexpress-link.mjs "URL"` | Variables privadas de esa sesión |

En el panel inicia sesión con Cloudflare Access, pega la URL y pulsa **Generar enlace → Copiar enlace**. Una sesión de nube con acceso autenticado al panel puede usar esta misma ruta cuando no tenga las variables del comando.

Los tres valores son `ALIEXPRESS_APP_KEY`, `ALIEXPRESS_APP_SECRET` y `ALIEXPRESS_TRACKING_ID`. El App Key y el App Secret salen de **AliExpress Open Platform → App Overview**. El Tracking ID sale de **AliExpress Portals → Account → Tracking ID**. En producción quedó configurado `default`. El Worker tiene el App Key y el App Secret como secretos y el Tracking ID como variable de ejecución. Los cambios de configuración deben estar activos en una versión desplegada. Mantén las credenciales fuera del código, Git, los comandos con valores literales, el navegador del lector y los logs. [Secretos de Cloudflare Workers](https://developers.cloudflare.com/workers/configuration/secrets/).

Para crear el archivo local, usa un editor y completa los tres valores fuera del chat.

```dotenv
ALIEXPRESS_APP_KEY=
ALIEXPRESS_APP_SECRET=
ALIEXPRESS_TRACKING_ID=
```

Ejemplo en una sesión con variables privadas ya cargadas desde la raíz del repositorio.

```sh
node scripts/aliexpress-link.mjs "https://es.aliexpress.com/item/1005009119696851.html"
```

El comando usa Node 22.12 o posterior, tiene salida estándar con un enlace por llamada exitosa y devuelve código de salida 1 ante un error. No requiere instalar Astro. Necesita salida HTTPS a `api-sg.aliexpress.com`. En PowerShell puedes añadir `| Set-Clipboard` al comando para copiar el resultado.

## Contrato de la integración

Reutiliza [el módulo del servidor](../../src/lib/affiliate/aliexpress.ts), que exporta `generateAliExpressLink(input, env)` y devuelve una promesa con la URL emitida. [El comando](../../scripts/aliexpress-link.mjs) lo llama con las variables del proceso. [El panel de monetización](../../src/pages/admin/monetizacion.astro) lo llama en el servidor después de validar Cloudflare Access.

- **Entrada.** Una URL HTTPS directa `/item/ID.html` en `aliexpress.com`, `www.aliexpress.com` o `es.aliexpress.com`. La integración conserva el dominio y la ruta y elimina la consulta y el fragmento antes de enviar la ficha.
- **Transporte.** POST con formulario URL-encoded a `https://api-sg.aliexpress.com/sync`. Envía `method=aliexpress.affiliate.link.generate`, `app_key`, `timestamp` en milisegundos, `sign_method=sha256`, `promotion_link_type=0`, `source_values` con la URL limpia y `tracking_id`. Usa redirección manual y trata todo estado HTTP fuera de 2xx como error.
- **Firma.** Ordena los parámetros por nombre ASCII, concatena cada nombre con su valor sin separadores, calcula HMAC-SHA256 con el App Secret sobre UTF-8 y añade el hexadecimal en mayúsculas como `sign`. El secreto se usa como clave local de la firma.
- **Respuesta.** Lee `aliexpress_affiliate_link_generate_response.resp_result.result.promotion_links.promotion_link[0].promotion_link` y comprueba que sea HTTPS en `s.click.aliexpress.com/e/…`. Entrega la URL emitida para copiar.

[Referencia oficial del método](https://developer.alibaba.com/doc2/apiDetail.htm?apiId=45804) · [Parámetros comunes](https://developer.alibaba.com/docs/doc.htm?articleId=120691&docType=1&treeId=727) · [Guía de llamadas de Open Platform](https://openservice.aliexpress.com/doc/doc.htm?nodeId=27493&docId=118729#/?docId=1389).

## Verificación y diagnóstico

El 8 de diciembre de 2026 se verificó en producción la emisión de un enlace HTTPS para el producto `1005009119696851` con `default` y el botón **Copiar enlace**. La consola mostraba **Standard API for Publishers** activo, con descripción **Aliexpress Affiliates API(Default)**. La llamada del Worker funcionó con la solicitud firmada usando esas tres variables. Esa prueba cubre el método de generación, no otros permisos de la aplicación. [Integración #200](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/200) · [Corrección para el runtime de Workers #201](https://github.com/Gunz-cop/CuidaTuPerroViejo/pull/201).

| Si ocurre | Comprueba |
| --- | --- |
| URL inválida | Pide la ficha directa del producto. El formulario recibe el enlace de la tienda, no un enlace corto ni una página de búsqueda. |
| Falta configurar variables | Verifica los nombres y que estén cargados en ese entorno. En Cloudflare, comprueba la versión que está sirviendo tráfico. |
| Fallo de conexión o tiempo de espera | Verifica el acceso HTTPS al endpoint desde el entorno de ejecución. En Workers, conserva el manejo manual de redirecciones del módulo. |
| AliExpress rechaza la solicitud | Revisa estado de la app, grupo **Standard API for Publishers**, Tracking ID y el código de **API Access Log**. Si es un problema de permisos, consulta por `aliexpress.affiliate.link.generate` y comparte con soporte únicamente el diagnóstico depurado. |
| No hay enlace válido en la respuesta | Revisa la ficha y su elegibilidad en Portals. Mantén el enlace pendiente hasta contar con una URL emitida y verificada. |
