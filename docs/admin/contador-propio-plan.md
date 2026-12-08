# Contador propio de visitas: plan de ejecución

Fecha: 2026-12-08. Autor: Claude Code (consultor). Estado: **propuesta para decisión del propietario**. Auditada: APTO con observaciones
(`docs/admin/auditoria-contador-propio-plan.md`); las obs. 1 y 2 se corrigen aquí, el resto pasa a la SDD.
Todavía no hay implementación ni autorización. Según `docs/metodologia-agentes.md`, implementa otra
sesión (Codex), audita Claude Code y el propietario autoriza cada merge y cada operación en producción.

## 1. Por qué un contador propio

El escritorio actual (`/admin`, fases 1 y 2, archivos diario y mensual) lee Cloudflare Web Analytics (RUM)
por GraphQL. La evidencia del propio repositorio explica por qué no sirve para lo que pide el propietario:

| Lo que pide el propietario | Lo que da Cloudflare RUM | Evidencia |
| --- | --- | --- |
| Datos reales, no estimados | En la pasada B1, **162 de 170 días** tenían `sampleInterval > 1`: son estimaciones por muestreo | `b1-pasada-seco.md` |
| Quitar bots | `bot: 0` solo restó ~1 % y el panel dio lo mismo con y sin «Exclude Bots» | `investigacion-trafico-humano.md` §3; `TODO.md` |
| Visitantes únicos | El esquema RUM **no tiene** visitantes únicos | `web-analytics-propuesta.md` |
| No contar sus propias visitas | Imposible: RUM no sabe quién es el dueño | — |
| Ver hoy y ayer | «Hoy nunca entra»; el archivo diario espera cierre + 48 h | `audiencia-fase-2.md`, `archivo-diario.md` |
| Histórico duradero | Retención de 184 días; hay que archivar a D1 con cron, token y verificaciones | `archivo-diario.md` |

Conclusión: el problema no es de presentación sino de **fuente**. Hace falta medir con un contador
propio de primera parte, guardado en D1, con reglas que el propietario controle.

## 2. Qué se quiere ver (alcance de la v1)

- **Tarjetas:** Hoy (en curso), Ayer, Esta semana, Este mes. Cada una con visitantes únicos, visitas y
  páginas vistas, y la comparación con el periodo equivalente anterior.
- **¿Estamos creciendo?:** gráfico diario (30/90 días) con media móvil de 7 días; gráfico mensual del
  histórico; «últimos 28 días frente a los 28 anteriores»; mes hasta hoy frente al mismo tramo del mes anterior.
- **Qué se lee y de dónde llegan:** top de páginas, referidos (Google, directo, otros), países y tipo de dispositivo.
- **Transparencia:** cuántas cargas se descartaron como bot (por motivo) y cuántas visitas tuyas se excluyeron.
  Así puedes comprobar que el filtro funciona en vez de creerlo.
- **Ajustes:** dispositivos marcados como «del dueño» e IPs excluidas, editables desde el panel.

Fuera de la v1 (fase 4): tiempo de lectura, eventos de las herramientas, clics afiliados por 100 vistas,
entorno de laboratorio, exportación CSV.

## 3. Definiciones (se fijan antes de programar)

Todo en hora de Costa Rica (`America/Costa_Rica`, UTC−6 fijo). Un día va de 00:00 a 24:00 local
(06:00 a 06:00 UTC), igual que el archivo actual.

| Métrica | Definición |
| --- | --- |
| **Página vista** | Una carga de página de un navegador real que superó los filtros de bots y no es del dueño. |
| **Visitante único (día)** | Huella diaria = SHA-256(sal del día + IP + User-Agent + host). La sal es aleatoria, cambia cada día y se borra al cerrarlo: después no se puede reconstruir quién era. Sin cookies para el lector. |
| **Visita** | Serie de páginas vistas del mismo visitante-día sin pausas mayores de 30 minutos, o que empieza con un referido externo. |
| **Semana** | Lunes a domingo (decisión D2). |
| **Mes** | Mes natural de Costa Rica. |
| **Hoy** | Siempre marcado «en curso». Nunca se compara un día parcial con uno completo sin decirlo. |

**Límite honesto:** los únicos de semana y mes no salen de sumar únicos diarios (una persona que vuelve
tres días contaría tres). Ver decisión D1.

## 4. Arquitectura propuesta

### 4.1 Recolección (navegador)

Las páginas públicas salen de `dist/` sin pasar por el Worker (`run_worker_first` solo cubre `/api/*` y
`/admin*`), así que se mide con un **script pequeño** (≈1 KB) en `BaseLayout.astro`, procesado por Astro
(archivo propio, no inline, compatible con la CSP). Al quedar la página visible envía
`navigator.sendBeacon('/api/visita', {ruta, referido})`.

- No lo ejecutan la mayoría de rastreadores (no corren JavaScript): primer filtro gratuito.
- No envía si `navigator.webdriver` es verdadero, si la página está en *prerender* (espera a
  `prerenderingchange`) o si nunca llega a estar visible.
- No bloquea nada ni afecta la navegación; si falla, solo se pierde el dato.
- Patrón ya probado en el sitio: `src/pages/api/affiliate-click.ts` y `src/scripts/affiliate-clicks.ts`.

### 4.2 Recepción (Worker, `/api/visita`)

Orden de comprobaciones; cada descarte suma a un contador por motivo y día:

1. Mismo origen (`isSameOrigin`), cuerpo pequeño, JSON válido, ruta que existe en el sitio.
2. Entorno por host: solo `cuidatuperroviejo.com` y `www.` cuentan como producción (como en monetización).
3. **Dueño:** marca de dispositivo válida o IP en la lista → se guarda como «del dueño», no como visita.
4. **User-Agent de bot/headless** (bot, crawler, spider, HeadlessChrome, Lighthouse, vistas previas de
   redes, curl, python…), con lista versionada en `src/lib/` (decisión D7).
5. **Centro de datos:** `request.cf.asn` / `asOrganization` (disponibles en todos los planes, verificado en
   la documentación de Cloudflare) contra una lista de ASN de nubes (AWS, Google Cloud, Azure, DigitalOcean,
   Hetzner, OVH, Linode, Oracle, Vultr…). Decisión D6.
6. **Ráfagas:** binding de límite nuevo (p. ej. 60/min por huella) y tope de páginas por visitante-día;
   lo que se pase se marca sospechoso.
7. Solo entonces se guarda la página vista.

`request.cf.botManagement` **no** está disponible en esta zona (requiere Bot Management Enterprise; Bot
Score ya fue denegado en la investigación). No se depende de él.

### 4.3 Exclusión de tus visitas (el punto clave)

La IP sola no basta: la de casa cambia, y la del iPhone con datos móviles es compartida (CGNAT) con
otros clientes del operador; excluirla podría borrar visitas reales. Por eso dos mecanismos:

**A. Marca de dispositivo (principal).** En una página nueva `/admin/visitas/ajustes`, protegida por
Cloudflare Access como el resto del panel, un botón «No contar este navegador» guarda una cookie
`HttpOnly; Secure; SameSite=Lax`, firmada con HMAC (secreto nuevo del Worker) y con nombre del dispositivo
(«iPhone Safari», «Aorus Chrome»…). Dura el máximo que permiten los navegadores (~400 días) y se renueva
cada vez que entras al panel. El Worker la verifica en cada página vista. Desde el panel ves la lista de
dispositivos marcados y puedes revocar uno.

- Hay que marcar **cada navegador** (Safari y Chrome del iPhone son distintos, igual en la laptop).
- No cubre modo privado ni navegadores internos de apps (abrir un enlace desde WhatsApp): para eso, B.
- La cookie solo existe en tus dispositivos; los lectores siguen sin cookies.

**B. Lista de IPs (respaldo).** En la misma página: «Tu IP actual es …» con botón «Excluir esta IP», y
lista editable con fecha y nota. IPv6 se compara por prefijo /64. El panel avisa si la IP parece móvil
(compartida). Útil para la Wi-Fi de casa mientras no cambie.

**C. Comprobación.** El panel muestra «tus cargas excluidas hoy». Si navegas el sitio y ese número no
sube, algo falla. Las visitas del dueño se guardan aparte (no se borran) para poder auditar.

### 4.4 Datos (D1) y retención

Decisión D5: base D1 nueva `cuidatuperroviejo-visitas` (recomendado: aísla la carga de escritura y se
puede borrar sin tocar contacto, asistente ni monetización) o tablas nuevas en `CONTACT_DB`.

| Tabla | Contenido | Retención |
| --- | --- | --- |
| `visitas_eventos` | Una fila por página vista aceptada: instante, día local, ruta, host del referido, país, tipo de dispositivo, huella diaria, n.º de visita | 35 días (D4); sirve para recalcular |
| `visitas_visitante_dia` | Huella diaria, primera/última vista, páginas, visitas | Hasta el cierre y resumen del día |
| `visitas_dias` | Resumen por día: únicos, visitas, páginas vistas, del dueño, descartes por motivo | **Para siempre** (histórico) |
| `visitas_dias_desglose` | Por día y dimensión (ruta, referido, país, dispositivo): páginas vistas y únicos | Para siempre |
| `visitas_ajustes_ip`, `visitas_dispositivos` | IPs excluidas y dispositivos marcados (revocables) | Mientras estén activos |

Sin IP de lectores en claro. La sal diaria **no** va en KV: su consistencia eventual permitiría dos sales
distintas el mismo día y contar dos veces al mismo lector (auditoría, obs. 1). Se guarda en D1, la crea la
primera vista del día con `INSERT … ON CONFLICT DO NOTHING` seguido de lectura, y se borra al cerrar el día.
La huella de `visitas_eventos` se anula al resumir el día (decisión D10).

**Cron:** se reutiliza el único `0 8 * * *` (02:00 en Costa Rica, el día anterior ya cerrado): resume
el día, borra la tabla de visitante-día y la sal, y purga eventos de más de 35 días. Idempotente
(`INSERT … ON CONFLICT DO NOTHING`), como el archivo actual.

**Hoy** se calcula en vivo desde `visitas_eventos`; el resto, desde los resúmenes.

**Coste:** con Workers Paid, el volumen actual del sitio queda muy por debajo de lo incluido
(peticiones de Worker y filas escritas de D1 por mes). Dos o tres escrituras por página vista.

### 4.5 Panel

Propuesta (D8): sección «Visitas» al principio de `/admin` con las cuatro tarjetas y el gráfico; página
`/admin/visitas` con el detalle (tops, descartes, mensual); `/admin/visitas/ajustes` para dispositivos e IPs.
Mismo estilo del panel actual (crema/verde, modo oscuro, SVG generado en el servidor, sin dependencias de
gráficos). La tarjeta de Cloudflare se queda debajo como «Cloudflare (referencia)» mientras dure la validación.

**Histórico:** la serie propia empieza el día que se active. No se pega a la serie de Cloudflare (otra
fuente, otra definición). El gráfico mensual puede mostrar los meses de Cloudflare antes de esa fecha en
otro tono y rotulados «Cloudflare, estimado».

## 5. Fases

Cada fase: rama propia, PR, evidencias, auditoría independiente, autorización de merge. Migraciones y
secretos se aplican **antes** del merge (merge = despliegue).

### Fase 0 — decisiones (ahora)
El propietario responde las decisiones de la §6 y autoriza la fase 1. Claude Code puede redactar el encargo para Codex.

### Fase 1 — recolección y exclusión del dueño
- Migración nueva, script del navegador, `/api/visita` con todos los filtros, sal diaria, límite de ráfagas.
- `/admin/visitas/ajustes` con marca de dispositivo e IPs; contador mínimo «Hoy» para comprobar.
- Políticas de privacidad y cookies actualizadas (qué se mide, sin cookies para lectores, huella diaria no reversible).
- Pruebas: SQLite real con el esquema; filtros de UA/ASN/webdriver/prerender; HMAC válido, falsificado,
  revocado y caducado; IPv4/IPv6 /64; entorno de pruebas; Playwright confirma que el beacon sale en un
  navegador normal y **no** cuenta un navegador marcado (y que el propio Playwright headless se descarta).
- **Prerrequisitos del dueño antes del merge:** crear la base (si D5 = nueva), aplicar la migración en
  remoto, guardar el secreto HMAC con «⌄ → Save» (nunca «Add variable and deploy»).
- **Tras desplegar:** marcar iPhone y laptop (cada navegador que uses) y la IP de casa.

### Fase 2 — panel
- Tarjetas Hoy/Ayer/Semana/Mes con comparativas, gráfico diario con media móvil, mensual, tops, descartes.
- Cron de resumen y purga dentro del cron existente, con fallos aislados del archivo de Cloudflare.
- Capturas 390 px y escritorio, claro/oscuro, con datos de prueba (nunca cifras reales en el repo).

### Fase 3 — validación en paralelo (2–4 semanas)
- Comparar tendencias (no cifras exactas) con Cloudflare RUM y con los clics de Search Console.
  Se espera que el propio sea algo menor (más filtros, sin tus visitas) y que las curvas se muevan juntas.
- Revisar descartes por motivo: si «centro de datos» se come visitas reales (VPN), ajustar.
- Decidir si se retira la tarjeta de Cloudflare y el archivo RUM (su cron y token).

### Fase 4 — más adelante
Tiempo de lectura (segundo aviso al salir), uso de herramientas, clics afiliados por 100 vistas en
`/admin/monetizacion`, entorno de laboratorio con su propio host (ya cuenta como «prueba»), exportar CSV.

## 6. Decisiones que necesito de ti

| # | Pregunta | Recomendación |
| --- | --- | --- |
| D1 | Únicos de semana y mes. (a) Solo únicos diarios; para semana/mes se muestran visitas y páginas vistas. (b) Sal mensual: únicos reales del mes, a cambio de conservar la huella un mes. (c) Identificador en el navegador del lector: exige banner de consentimiento. | **(a)** para la v1; (b) si echas de menos el dato. (c) no. |
| D2 | Semana = lunes a domingo, o «últimos 7 días». | Lunes–domingo en la tarjeta; 7 días móviles en el gráfico. |
| D3 | ¿Respetar Global Privacy Control (no contar a quien lo active)? | Sí: pierde muy poco y es coherente con las políticas. |
| D4 | Retención de eventos detallados: 35 o 90 días. | 35. Los resúmenes se guardan siempre. |
| D5 | D1 nueva o la de contacto. | Nueva (`cuidatuperroviejo-visitas`). |
| D6 | Descartar centros de datos (ASN de nubes). | Sí, con contador visible para vigilar VPNs. |
| D7 | Lista de bots: dependencia `isbot` (mantenida) o lista propia. | `isbot`, que cambia `package.json` y por eso va por la vía normal. |
| D8 | Dónde va: arriba en `/admin` + `/admin/visitas`. | Sí. |
| D9 | Cloudflare RUM durante la validación. | Mantenerlo como referencia y decidir en la fase 3. |
| D10 | Consentimiento: medir sin banner con huella diaria (anulada al cerrar el día, sal borrada), explicado en la política; o condicionar el script a un consentimiento. | Sin banner, con huella solo durante el día y GPC respetado (D3). Decisión explícita tuya, no heredada de monetización. |

## 7. Riesgos y cómo se mitigan

- **Bloqueadores de anuncios** pueden bloquear el aviso: el contador queda algo por debajo de la
  realidad. No se disfraza el endpoint; se acepta y se documenta.
- **Bots que ejecutan JavaScript** desde IPs residenciales pasarán algunos: por eso se muestran los
  descartes y se vigila el tope por visitante.
- **Consentimiento:** **no** es el mismo caso que los clics afiliados (corregido tras la auditoría, obs. 2).
  Allí el aviso solo sale cuando el lector pulsa y no se guarda ningún identificador; aquí se envía en cada
  carga y se calcula una huella diaria a partir de IP y User-Agent, que es un dato seudónimo. Sin cookies ni
  almacenamiento en el lector, pero el riesgo es mayor que en monetización: lo decides tú en D10.
- **Escrituras en D1 por cada página vista:** si fallan, se responde 204 y se registra; el sitio no se entera.
- **Tus visitas sin marca** (modo privado, apps): la IP de casa como respaldo, y el contador «excluidas»
  para detectarlo.

## 8. Recursos que debe leer quien implemente

`AGENTS.md`, `docs/metodologia-agentes.md`, `docs/seguridad-aplicada.md` (§4b, Access), este documento,
`docs/seo/panel-monetizacion.md`, `src/pages/api/affiliate-click.ts`, `src/lib/affiliate/clicks.ts`,
`src/scripts/affiliate-clicks.ts`, `src/lib/admin/access.ts`, `src/lib/admin/audience-archive.ts` (cron
idempotente), `src/components/AdminEvolution.astro` (gráficos SVG), `wrangler.jsonc` y
`docs/migracion-stack/README.md` antes de tocar configuración.
