# Generar enlaces de afiliado de AliExpress

## Permisos de la aplicación

En AliExpress Open Platform, abre **App Overview** de «CuidaTuPerroViejo Affiliates». El 8 de diciembre de 2026 la consola mostró **App Status · Test** y **Standard API for Publishers** activo, con descripción **Aliexpress Affiliates API(Default)**. **Advanced API** figura como inactivo y su descripción destaca consultas de productos populares y smart match. Queda pendiente confirmar que esta aplicación puede ejecutar `aliexpress.affiliate.link.generate`. Si la llamada devuelve un rechazo de permisos, consulta a soporte por ese método exacto en **Standard API for Publishers** y adjunta el código que muestre **API Access Log**, sin credenciales. La consola ofrece **Apply Online** para el estado de la aplicación. Confirma con AliExpress si ese paso aplica al error recibido.

El generador hace un POST a `https://api-sg.aliexpress.com/sync` con `method=aliexpress.affiliate.link.generate`, `app_key`, `timestamp` en milisegundos, `sign_method=sha256`, `promotion_link_type=0`, `source_values` y `tracking_id`. Para firmar la llamada de negocio concatena los nombres y valores ordenados por nombre, incluido `method`, y aplica HMAC-SHA256 con el App Secret. Envía el resultado en hexadecimal en mayúsculas. [Referencia oficial del método y respuesta](https://developer.alibaba.com/doc2/apiDetail.htm?apiId=45804), [parámetros comunes](https://developer.alibaba.com/docs/doc.htm?articleId=120691&docType=1&treeId=727), [guía de llamadas de Open Platform](https://openservice.aliexpress.com/doc/doc.htm?nodeId=27493&docId=118729#/?docId=1389).

## Probar en PowerShell

En esta copia del repositorio, abre `.env.aliexpress.local` con un editor local. Git ya ignora los archivos `.env.*`. Completa estos tres valores en el archivo, fuera del chat.

```dotenv
ALIEXPRESS_APP_KEY=
ALIEXPRESS_APP_SECRET=
ALIEXPRESS_TRACKING_ID=
```

Los dos primeros valores están en **App Overview**. El tercero está en **Account → Tracking ID** de AliExpress Portals. Usa el ID que corresponda al sitio.

```powershell
node --env-file=.env.aliexpress.local scripts/aliexpress-link.mjs "https://es.aliexpress.com/item/1005009119696851.html"
```

El comando imprime el enlace cuando AliExpress lo devuelve. Puedes agregar `| Set-Clipboard` para copiarlo. El generador acepta fichas HTTPS directas en `aliexpress.com`, `www.aliexpress.com` y `es.aliexpress.com`. Envía la URL de la ficha sin parámetros de sesión, seguimiento ni fragmento. Antes de incorporar un enlace, sigue la revisión de país, variante, elegibilidad y destino de la [guía de afiliación](afiliacion-aliexpress.md).

## Usar el panel privado tras autorizar el despliegue

En Cloudflare, abre el Worker del sitio y ve a **Settings → Variables and Secrets**. Agrega los tres valores como **Secret** en el entorno que vaya a ejecutar el panel. Guarda el App Secret exclusivamente como secreto de ejecución. Esta configuración se realiza en Cloudflare, fuera de Git. En `/admin/monetizacion`, inicia sesión con Cloudflare Access, pega la URL directa del producto y pulsa **Generar enlace → Copiar enlace**. [Secretos en Cloudflare Workers](https://developers.cloudflare.com/workers/configuration/secrets/).

## Usar el comando en una sesión de nube

Abre este repositorio en la rama que contiene el generador. Configura `ALIEXPRESS_APP_KEY`, `ALIEXPRESS_APP_SECRET` y `ALIEXPRESS_TRACKING_ID` como variables de entorno privadas de esa sesión. El archivo local de credenciales se queda en tu equipo. Con las variables ya cargadas, ejecuta el comando desde la raíz del repositorio con Node 22.12 o posterior.

```sh
node scripts/aliexpress-link.mjs "https://es.aliexpress.com/item/1005009119696851.html"
```

La sesión necesita acceso HTTPS a `api-sg.aliexpress.com`. El comando usa módulos de Node y se puede ejecutar sin instalar las dependencias de Astro.
