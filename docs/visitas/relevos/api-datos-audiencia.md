# Relevo · API y MCP de datos de audiencia (propuesta del propietario, 2026-12-13)

- **Origen:** el propietario quiere que las sesiones que trabajan en mejorar el sitio consulten los datos reales del contador propio. Search Console y Ubersuggest ya se pueden consultar, pero ninguno da lo que da el panel `/admin/visitas`.
- **Estado:** idea aprobada para diseñar. **No hay nada que implementar todavía.**
- **Vía:** normal. Primero, una versión nueva de la SDD (§16, «API de datos») auditada por otra sesión. Después, la implementación, auditada aparte. `main` despliega a producción: nada se fusiona sin autorización del propietario.

## Lo que ya hay

- **Panel:** `/admin/visitas` y las consultas de `src/lib/visitas/panel.ts`, que leen los resúmenes de `VISITAS_DB` (SDD §10 y §11).
- **Acceso:** Cloudflare Access protege `/admin/*` y `/api/admin/*` a través de `guardAdmin` (I-8). No existe ningún *service token*: el propietario lo descartó el 2026-11-30, y la guarda no los acepta porque no traen `sub` (`docs/seguridad-aplicada.md`, decisión del dueño).
- **MCP público:** `src/lib/agent-mcp/runtime.ts`, servido por `src/worker.ts`, para el contenido editorial. **No** debe exponer datos de audiencia.

## Arquitectura recomendada (a validar en la SDD)

1. **API de solo lectura.** `GET /api/admin/visitas/datos` (o varias rutas), que devuelve en JSON los mismos agregados que el panel: periodos, páginas, procedencias, países, dispositivos, navegadores, personas y comparaciones, con los mismos rótulos (`parcial`, «Antes del aviso», «No disponible»; I-4).
   - Nunca `vid`, IP, User-Agent ni eventos sueltos (I-2, I-6).
   - Detrás de Access, con un **service token** propio y una política que solo dé lectura a estas rutas. `guardAdmin` se amplía para aceptarlo solo en ellas.
   - Las sesiones lo usan sin ver el secreto: el propietario lo guarda con `request_credential` y el proxy inyecta las cabeceras `CF-Access-Client-Id` y `CF-Access-Client-Secret`. Nunca en el chat ni en el repositorio.
   - Límite de ráfagas, `Cache-Control: private, no-store`, registro de uso sin datos personales, y rotación y revocación documentadas.
2. **MCP con OAuth, después y si se aprueba.** Un servidor MCP remoto encima de la misma API, con OAuth y Cloudflare Access como proveedor de identidad. El propietario lo añadiría como conector personalizado en Claude, también desde el celular.
   - Va separado del MCP público.
   - Sus herramientas son solo de lectura y devuelven lo mismo que la API.

## Tiempo en página y rebote (anotado: 2026-12-13)

- **Pedido del propietario:** además de visitas por página, saber cuánto tiempo pasa la gente en cada página y cuánto rebote hay de verdad (visitas de un segundo que se van), para medir la retención. En sus palabras: «son datos reales. Ni Search Console, ni Ubersuggest, ni otra herramienta nos está dando lo que tenemos aquí».
- **Hoy el contador no lo mide:** registra una vista por carga (`eventos`), sin duración ni señal de interacción.
- **A estudiar en la SDD (no es compromiso de implementar):** si es posible y con qué coste, por ejemplo un latido o un evento al salir de la página (`visibilitychange`/`pagehide` con `sendBeacon`), tiempo activo frente a pestaña abierta, umbral de «rebote» (p. ej. menos de 10 s sin scroll), profundidad de scroll, y cómo encaja con el consentimiento (I-2, I-6) y con los agregados sin eventos sueltos. Si sale, la API y el MCP lo exponen igual que el resto.

## Reglas que la SDD debe resolver

- **I-7.** Hoy no se publican cifras absolutas de audiencia en el repositorio, los PR, las capturas ni los documentos. Las sesiones podrán leerlas y usarlas en el chat para decidir, pero **no versionarlas**. La SDD fija cómo se citan en briefs, informes o PR (por ejemplo, solo variaciones relativas o rangos).
- **Seguridad.** La API y el MCP amplían la superficie de `/api/admin/*`: modelo de amenazas, alcance del token, qué pasa si se filtra, y su registro en `docs/seguridad-aplicada.md`.
- **Decisiones del propietario.** Crear el service token en Cloudflare (lo hace él, con «⌄ → Save» y sin compartir el valor), si quiere el MCP con OAuth (paso 2) y la regla de I-7.

## Encargo para pegar en otra sesión

> Repositorio `Gunz-cop/CuidaTuPerroViejo`. Lee `AGENTS.md`, `docs/metodologia-agentes.md`, `docs/visitas/SDD.md` (1.2.4), `docs/visitas/decisiones.md`, `docs/seguridad-aplicada.md` y `docs/visitas/relevos/api-datos-audiencia.md`.
>
> **Tarea: diseño, no implementación.**
>
> 1. Redacta la propuesta de SDD 1.3, «§16 · API de datos de audiencia», en `docs/visitas/cambios/` (no edites `SDD.md`; su dueño la incorpora tras la auditoría). Parte de la arquitectura recomendada del relevo y valídala contra el código real (`src/lib/visitas/panel.ts`, `guardAdmin`, `src/worker.ts` y `src/lib/agent-mcp/`) y contra la documentación oficial de Cloudflare Access (service tokens) y de MCP con OAuth en Workers.
> 2. La propuesta incluye:
>    - el contrato JSON;
>    - las rutas;
>    - la autenticación;
>    - el modelo de amenazas;
>    - los límites;
>    - cómo se aplica I-7;
>    - las pruebas;
>    - las decisiones que necesita el propietario;
>    - el paso 2 (MCP con OAuth) como opcional.
> 3. Abre un PR solo de documentación, en borrador, con la línea `LISTO PARA AUDITORÍA`.
>
> **Prohibido:**
>
> - tocar código, Cloudflare o producción;
> - pedir o imprimir secretos;
> - incluir cifras reales de audiencia (I-7).
>
> No fusiones nada: audita otra sesión y autoriza el propietario.
