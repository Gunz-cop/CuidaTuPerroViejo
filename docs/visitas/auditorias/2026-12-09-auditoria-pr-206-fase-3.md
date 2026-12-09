# Auditoría del PR #206 · fase 3 del contador de visitas (panel)

| | |
| --- | --- |
| Fecha | 2026-12-09 |
| PR | #206, rama `feature/visitas-fase-3` (`d516ce7`), base `feature/visitas-fase-1` en `06acb6c` (PR #204, ya auditado) |
| Marco | SDD 1.0.3 (§3, §5, §10, §11, §14; I-4, I-6, I-7, I-8), relevo `relevos/fase-3-panel.md` (criterios 1 a 8), `decisiones.md` y `docs/metodologia-agentes.md` |
| Rol | Sesión auditora independiente. No corrige: no se tocó código del PR ni hubo push a su rama, comentarios en GitHub ni operaciones en producción |
| Veredicto | **APTO con observaciones.** No hay bloqueantes para fusionar la fase 3 detrás del #204. Hay dos observaciones (F1 y C1) que deben corregirse **antes de que la fase 2 fije `AVISO_COOKIES_DESDE`**, porque solo se manifiestan con el aviso activo |

## Qué se revisó

- **Diff completo** `git diff 06acb6c..origin/feature/visitas-fase-3`: 28 archivos, +1892 −1. Código: `src/lib/visitas/panel.ts`, `graficos.ts`, `formato.ts`, `src/components/visitas/TarjetasVisitas.astro` y `ListaBarras.astro`, `src/pages/admin/visitas/index.astro`, `src/pages/admin/index.astro`, `src/pages/admin/visitas/ajustes.astro`, `tests/visitas-panel.test.ts`, `scripts/visitas/verificar-panel.ts` y `docs/seguridad-aplicada.md`. Además, las 16 capturas y su README.
- **Comparación de SQL**: las consultas vivas de `panel.ts:133-168` frente a `RESUMEN` y `desglose()` de `cron.ts:22-63`.
- **Comandos ejecutados por esta sesión** (contenedor en la nube, 2026-12-09):

| Comando | Resultado |
| --- | --- |
| `npm ci` | Correcto: 493 paquetes. Avisa de 15 vulnerabilidades, que vienen de la base porque el PR no toca `package.json` ni `package-lock.json` |
| `npx astro build` | Correcto («Complete!») |
| `npx astro check` | 0 errores, 0 avisos, 77 *hints*, todos anteriores al PR |
| `npm test` | **294 de 294 pasan**, 0 fallan |
| `npm run types:worker` | Correcto; `git status` queda limpio, sin diferencias |
| `npx tsx scripts/visitas/verificar-panel.ts` (config real) | **5 comprobaciones superadas.** Con `CONTADOR_DESDE = '2026-12-10'` y hoy 2026-12-09 hay **0 eventos ficticios**, así que este build no prueba el rendimiento con 13 meses (ver I1) |
| Mismo script sobre una **copia aparte**, sin commit, con `CONTADOR_DESDE = '2025-11-10'` y capturas en el *scratchpad* | **9 comprobaciones superadas.** 58 066 eventos ficticios en 395 días; `/admin/visitas?dias=90` con mediana de 46 ms y máximo de 71 ms; sin desbordamiento horizontal en 390 y 1280 px, en claro y oscuro |
| Pruebas propias de la auditoría (`tsx --test`, archivo fuera del repo, datos ficticios) | **7 de 7 pasan** (detalle abajo) |

**Pruebas propias de la auditoría, con SQLite real y el esquema de §5:**

1. **Semana y mes.** Una persona vuelve tres días distintos de la semana. Las métricas vivas coinciden con las que escribe `sentenciasRecalculo` en `vistas`, `vistas_a`, `vistas_r`, `personas`, `personas_nuevas` y `visitas`:
   - semana: 2 personas y 2 nuevas;
   - mes: 3 personas y 2 nuevas.

   Los desgloses en vivo con `json_each` coinciden fila a fila con los que guarda el cron.
2. **Top 10 con «Otros».** 13 rutas dan 10 filas más «Otros» con la suma exacta del resto (91 vistas en total). `ref_host` NULL queda fuera, igual que en el cron, y los bots no entran.
3. **Límite del día.** 05:59:59.999 UTC pertenece al día anterior; 06:00 UTC abre «hoy».
4. **Personas nuevas.** `personas_nuevas` puede superar a `personas`, y el panel muestra entonces 0 recurrentes (ver F2).
5. **Sin aviso de cookies.** Con `AVISO_COOKIES_DESDE = null`, con datos y sin ellos, ningún valor de personas, visitas, nuevas, recurrentes o aceptación de tarjetas o meses es numérico: todos son texto. Además, «Ayer» sin fila da «No disponible».
6. **Inicio del contador.** El propio día de `CONTADOR_DESDE` lleva «parcial: contador activo desde 10 mar 2027». El día anterior da «Antes del contador». Las bases de hoy, semana y mes dicen «Sin base de comparación», y al día siguiente la base parcial también.
7. **I-4.** Con la tabla `resumenes` borrada:
   - las tarjetas en vivo siguen funcionando;
   - «Ayer», los meses pasados y los 28 días dan «No disponible»;
   - la transparencia del mes en curso sigue disponible;
   - nada lanza excepciones.

- **Capturas.** Se miraron una a una `panel-escritorio-claro`, `ajustes-escritorio-claro` y `panel-con-aviso-movil-390-oscuro`, esta última con recortes ampliados. Del resto se revisaron los nombres y el procedimiento del README.

## 1. Problemas de fondo

### F1. La tabla de personas no rotula el mes que cruza el aviso como parcial (no bloqueante ahora; corregir antes de la fase 2)

- **Evidencia.** `src/pages/admin/visitas/index.astro:175-178` pinta cada mes solo con `mesCorto(m.inicio)` y el chip «en curso». Nunca muestra `m.notas`, aunque `serieMensual` (`panel.ts:444-446`) sí calcula `parcial: aviso activo desde …`.
- **Consecuencia.** En la captura `panel-con-aviso-movil-390-oscuro.png`, «jun 2026» (aviso ficticio desde el 15 de junio) muestra sus personas sin el rótulo de parcial. La nota solo aparece en la tabla de páginas vistas por mes (`:164`), que no tiene columna de personas.
- **Regla incumplida.** SDD §11: «Un periodo que lo cruza se rotula "parcial: aviso activo desde …"».
- **Impacto hoy.** Ninguno: con `AVISO_COOKIES_DESDE = null`, la sección muestra solo el texto de aviso pendiente.
- **Corrección.** En la fila de la tabla de personas, añade `m.notas` tras el mes, por ejemplo en un `<span class="nota">` o un `<small>`. Así se ven a la vez «parcial: aviso activo desde …» y «parcial: contador activo desde …». Añade una prueba de render o de datos que compruebe que el mes del aviso lleva la nota.

### F2. `personas_nuevas` puede superar a `personas`; el mínimo 0 lo oculta sin decirlo (no bloqueante)

**Por qué ocurre.** En `src/lib/visitas/visita.ts:186-203` (fase 1), el *upsert* de la persona y la inserción del evento son **dos sentencias separadas**. Si la primera se aplica y la segunda falla, la fila de `personas` tiene su `primera_ts` en el periodo, pero no hay ningún evento con ese `vid`.

**Qué pasa en los resúmenes.**
- `personas_nuevas` sale de `personas.primera_ts`.
- `personas` sale de `COUNT(DISTINCT vid)` sobre `eventos`.
- La prueba 4 de esta auditoría reproduce el resultado: `personas = 0` y `personas_nuevas = 1`.

**Lo que no lo provoca.** Los otros caminos no generan la desigualdad:
- **Retirada del consentimiento:** baja los dos contadores.
- **Tope de 300 vistas:** no afecta a una persona nueva, que empieza con `vistas_dia = 1`.
- **Evento desordenado:** su evento existe.
- **Purga:** solo afecta a periodos ya cerrados.

**Valoración.** «Recurrentes = personas − nuevas, con mínimo 0» (`panel.ts:459`) es una salida aceptable, porque no inventa personas (I-6). El comentario de `:458`, sin embargo, atribuye el caso a «retiradas o purgas», que no son la causa real.

**Corrección:**
- en esta fase, cambia el comentario para que cite el caso real, es decir, el *upsert* aplicado con el evento perdido;
- para el dueño de la SDD: valorar en 1.0.4 si el *upsert* y el evento deben ir en un `batch` en la fase 1. Queda fuera del alcance de esta fase.

## 2. Contradicciones

### C1. Los cuatro rótulos y reglas propios del PR frente a la SDD (no bloqueante; ratificación del dueño de la SDD)

| Decisión del PR | Valoración |
| --- | --- |
| **«Antes del aviso de cookies»** para un periodo que termina antes de `AVISO_COOKIES_DESDE` (`panel.ts:74`, `:269`, `:447`) | La SDD §11 dice que las métricas «solo se muestran para periodos que empiezan ese día o más tarde», pero no fija el texto. El rótulo cumple I-4 e I-6, porque nunca da 0. **Encaja**; conviene ratificarlo en la SDD 1.0.4 |
| **«Sin base de comparación»** cuando la base cruza el aviso (`panel.ts:278`) | Aplica a personas y visitas la regla que §11 da para `CONTADOR_DESDE`. Comparar personas de un tramo con aviso contra otro sin aviso sería engañoso. **Encaja**; conviene ratificarlo en la SDD |
| **Desgloses por mes** elegidos con enlaces (6 meses) | §11 no fija el periodo de los desgloses. Usa `desgloses` con `tipo = 'mes'` (§5) y el mes en curso en vivo (§10). **Encaja** |
| **Recurrentes = personas − nuevas, con mínimo 0** | §11 pide nuevas y recurrentes por separado sin definir «recurrente». La definición es la natural y no extrapola. **Encaja**, con el comentario corregido de F2 |

No hace falta una solicitud de cambio en `cambios/`: ninguna de las cuatro contradice una regla **DEBE** de la SDD, y todas rellenan un hueco. El dueño de la SDD debería recogerlas en la próxima versión, para que la fase 2 no las reinterprete.

Además se contrastó, **sin encontrar contradicción**:
- métricas vivas frente a cron;
- límites de 06:00 UTC;
- «hasta la misma hora»;
- I-4 e I-8;
- `Cache-Control`;
- textos «Disponible cuando se active el aviso de cookies», «Antes del contador», «parcial: contador activo desde …», «Sin base de comparación», «Sin cambio» y «Sin respuestas al aviso», todos frente a §11.

## 3. Incoherencias

### I1. Con la configuración entregada, el verificador no ejercita el criterio 7 (no bloqueante)

`scripts/visitas/verificar-panel.ts:89` genera datos solo desde `CONTADOR_DESDE`. Con `'2026-12-10'`, posterior a la fecha actual, la ejecución dice «0 eventos». Su comprobación de rendimiento pasa entonces sobre una base vacía.

La tabla del PR («58 000 eventos, mediana de 33 ms») solo se reproduce con la copia local que adelanta `CONTADOR_DESDE`, tal como dice el README de las capturas. Esta auditoría la reprodujo: 58 066 eventos, mediana de 46 ms y máximo de 71 ms. La prueba de `npm test` (`tests/visitas-panel.test.ts:398`) sí cubre los 395 días con su propio `contadorDesde`.

**Corrección.** Permite que el script reciba la fecha de inicio de los datos ficticios por argumento o variable, separada de la constante compilada, o que falle si genera 0 eventos. Hazlo en esta fase o en la siguiente que toque el script.

### I2. «Últimos 7 días completos» no se marca como parcial durante la primera semana (no bloqueante)

`index.astro:55-56` suma los 7 días cerrados más recientes aunque uno sea el propio `CONTADOR_DESDE`, que es parcial. No añade la nota que sí llevan los 28 días (`panel.ts:408`) y la media de 7 días (`panel.ts:368`, que la excluye).

**Corrección.** Si `ultimos7` contiene `p.contadorDesde`, muestra `parcialContador(...)` debajo de la cifra.

### I3. La tabla de personas a 390 px corta las cifras sin indicar desplazamiento (no bloqueante)

En `panel-con-aviso-movil-390-oscuro.png` solo se ven «Mes» y parte de «Personas», con cifras cortadas a mitad. Las columnas Nuevas, Recurrentes y Aceptación quedan detrás de `overflow-x: auto` (`index.astro:265`), sin ninguna señal visual.

El verificador no lo detecta porque solo mide el desbordamiento del documento, no el de los contenedores.

**Corrección.** A ≤ 650 px:
- apila la tabla en tarjetas por mes;
- o reduce el `padding` y la fuente y da a `.tabla` una sombra o un degradado lateral que indique el desplazamiento.

Revisa la captura después.

### I4. Detalles menores (no bloqueantes; opcionales)

- **Sin «Antes del contador» en la serie mensual.** `serieMensual` empieza en el mes de `CONTADOR_DESDE`, así que nunca muestra ese rótulo en la serie mensual. Es coherente con «los gráficos no dibujan días anteriores», sin más.
- **Mes base en los días 29 a 31.** El tramo base se corta al final del mes anterior (`panel.ts:232`): el 31 de mayo compara 31 días con los 30 de abril. Es una interpretación razonable, está probada (`tests/visitas-panel.test.ts:97-115`) y el PR la declara. El rótulo «mismo tramo del mes anterior» no lo aclara; un `title` o una nota al pie bastaría.
- **Rutas largas a 390 px.** En `ListaBarras.astro:20` se cortan con puntos suspensivos y no llevan `title`, así que en móvil no se puede leer la ruta completa.

## 4. Bloqueantes

**Ninguno encontrado** para fusionar la fase 3 en `main` después del #204.

Se revisó:
- los criterios 1 a 8 del relevo, en la tabla siguiente;
- I-4, I-6, I-7 e I-8;
- los límites de la fase;
- los resultados de `npm ci`, `astro build`, `astro check`, `npm test`, `types:worker` y el verificador, en las dos configuraciones.

**Condición para la fase 2:** F1 debe estar corregido antes de fusionar el PR que fije `AVISO_COOKIES_DESDE`. Ahí pasa a ser bloqueante, porque se incumpliría el rótulo de §11 con datos reales.

| Criterio del relevo | Evidencia propia | Estado |
| --- | --- | --- |
| **1. Comparaciones** | Tramos de `panel.ts:216-234`: [06:00 UTC, ahora) frente a [ayer 06:00, ahora − 24 h). UTC−6 es fijo y no hay cambio de hora. Las pruebas del PR, de `:44` a `:176`, pasan. Las de esta auditoría añaden la semana y el mes con `COUNT(DISTINCT vid)`, los desgloses y el límite de 06:00 | Cumple |
| **2. Errores y ceros** | `variacion` (`panel.ts:113-117`); `intentar` (`:182-189`) convierte cualquier excepción en `{ok:false}`. Binding ausente: `cargarTarjetas` y `cargarPanel` no consultan nada (`:312`, `:571`). Tabla ausente: prueba propia 7 | Cumple |
| **3. Personas e inicio** | Prueba propia 5 (aviso `null`) y 6 (contador). Fila con ceros → 0; sin fila → «No disponible» (`tests/visitas-panel.test.ts:305`) | Cumple. F1 queda pendiente para la fase 2 |
| **4. Meses provisionales y hoy** | `index.astro:47` y `:64`; captura de escritorio: mes en curso y hoy rayados, huecos con raya discontinua (`graficos.ts:63-69`) y nunca una barra a 0 | Cumple |
| **5. Presentación** | Sin cambios en `package.json`. SVG en el servidor; tabla por gráfico (`<details>` de días y de meses; `ListaBarras` es lista y tabla a la vez); sin `<script>` (lo comprueba el verificador). 390 y 1280 px, claro y oscuro, sin desbordamiento del documento | Cumple, con I3 |
| **6. Accesos** | `guardAdmin` es lo primero en `visitas/index.astro:15-16` y en `admin/index.astro:11-12`, antes de `cargarPanel` y `cargarTarjetas`. Verificador: 403 sin JWT y 200 con JWT, `private, no-store` en los dos casos, en tres URL | Cumple |
| **7. Rendimiento** | Cuatro consultas, todas de solo `SELECT` (`tests/visitas-panel.test.ts:398-437`). En workerd, 58 066 eventos: mediana de 46 ms y máximo de 71 ms | Cumple, con I1 |
| **8. Comunes §14 e I-7** | Comandos en verde. `seguridad-aplicada.md` actualizado. Sin scripts en línea. En las capturas: franja «DATOS FICTICIOS», cifras de un generador con semilla fija y la IP `203.0.113.24`, del bloque de documentación TEST-NET-3 (RFC 5737) | Cumple |

**Límites de la fase.** `git diff 06acb6c..HEAD` no toca:
- `migrations-visitas/`;
- `src/pages/api/`;
- `src/lib/visitas/cron.ts`, `visita.ts` ni `config.ts`;
- `src/scripts/`;
- `wrangler.jsonc`, `src/worker.ts` ni `package*.json`.

Además, `config.ts` conserva `CONTADOR_DESDE = '2026-12-10'` y `AVISO_COOKIES_DESDE = null`, y `panel.ts` solo emite `SELECT`.

## Estado de observaciones anteriores

- La auditoría del #204 (`2026-12-09-auditoria-pr-204-fase-1.md`) introdujo `CONTADOR_DESDE` (B1, SDD 1.0.3). Esta fase aplica sus rótulos de §11 correctamente; ver la prueba propia 6.
- El fallo de `scripts/visitas/verificar-worker.mjs` en entornos en la nube, que declara el PR, pertenece a la fase 1. Esta auditoría no lo reprodujo.

## Veredicto

**APTO con observaciones.**

**Correcciones pedidas:**
- **Antes de fusionar la fase 2:** F1.
- **Recomendadas, no bloqueantes:** F2 (comentario), I1, I2 e I3.
- **Para el dueño de la SDD:** ratificar las cuatro decisiones de C1 en la versión 1.0.4 y valorar el `batch` del *upsert* de F2.

**Qué se verificó:** todo lo listado en «Qué se revisó» y en la tabla de criterios, con ejecución propia de cada comando.

## No verificado

- Comportamiento y rendimiento con D1 remota en Cloudflare: solo se usó workerd y SQLite local.
- Inicio de sesión real con Access y vista en el iPhone del propietario.
- La validación de la paleta con el validador de dataviz (ΔE 21,2 y 19,6, según el PR). Los colores se comprobaron solo a ojo en las capturas.
- Las 13 capturas no abiertas una a una. Se generaron otra vez con el mismo procedimiento y se revisaron 3 a fondo.
- `verificar-worker.mjs` (fase 1).
- Lectores de pantalla reales.
