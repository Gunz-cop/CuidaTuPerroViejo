// Verificación y capturas del panel de visitas (fase 3) sobre el Worker COMPILADO
// (dist/server) con workerd local, D1 local creada con migrations-visitas/ y 13 meses
// (395 días) de DATOS FICTICIOS (I-7). Nada sale a la red: las claves de Access las sirve
// `outboundService` con un par RSA generado aquí. Mismo arranque que verificar-worker.mjs.
//
//   npx astro build && npx tsx scripts/visitas/verificar-panel.ts [carpeta-capturas] [sufijo]
//
// Los datos ficticios empiezan en VISITAS_DATOS_DESDE (YYYY-MM-DD), independiente de
// CONTADOR_DESDE. Por defecto, hoy − 394 días: 13 meses, así el criterio 7 se mide siempre con
// datos aunque CONTADOR_DESDE sea futuro. Los resúmenes ficticios se calculan desde esa fecha
// (el cron real nunca calcula días anteriores a CONTADOR_DESDE: aquí solo importa el volumen).
// El script falla si no genera ningún evento.
//
// Comprueba el criterio 6 (403 sin JWT en /admin/visitas y /admin; `private, no-store`) y el
// 7 (tiempo de respuesta en local) y, si se da una carpeta, guarda capturas a 390 px y
// 1280 px, en claro y oscuro, con una franja «DATOS FICTICIOS».
//
// Para que las capturas muestren 13 meses, compila con CONTADOR_DESDE adelantado (y, para
// ver personas, con AVISO_COOKIES_DESDE fijado) SOLO en una copia local que no se guarda:
// el procedimiento está en docs/visitas/capturas-fase-3/README.md.
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { unstable_splitSqlQuery, unstable_startWorker } from 'wrangler';
import { sentenciasRecalculo } from '../../src/lib/visitas/cron';
import { AVISO_COOKIES_DESDE, CONTADOR_DESDE } from '../../src/lib/visitas/config';
import { diaLocal, inicioDiaTs, inicioMes, inicioSemana, siguientePeriodo, sumarDias, type TipoPeriodo } from '../../src/lib/visitas/dia';

const TEAM = 'https://equipo-prueba.cloudflareaccess.com';
const AUD = 'aud-de-prueba-visitas';
const PROD = 'https://cuidatuperroviejo.com';
const [SALIDA, SUFIJO = ''] = process.argv.slice(2);
const CONFIG = 'dist/server/wrangler.verificacion-panel.json';
const { ai, send_email, ...generada } = JSON.parse(readFileSync('dist/server/wrangler.json', 'utf8'));
writeFileSync(CONFIG, JSON.stringify(generada));
const PERSIST = mkdtempSync(join(tmpdir(), 'visitas-panel-'));

const { publicKey, privateKey } = await generateKeyPair('RS256');
const jwks = { keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] };
const token = await new SignJWT({}).setProtectedHeader({ alg: 'RS256', kid: 'k1' }).setIssuer(TEAM).setAudience(AUD)
  .setSubject('usuario-de-prueba').setIssuedAt().setNotBefore('-1m').setExpirationTime('1h').sign(privateKey);

const texto = (value: string) => ({ type: 'plain_text' as const, value });
const externas: string[] = [];
const worker = await unstable_startWorker({
  config: CONFIG,
  bindings: {
    ACCESS_TEAM_DOMAIN: texto(TEAM),
    ACCESS_AUD: texto(AUD),
    VISITAS_OWNER_SECRET: texto('secreto-local-de-prueba-0123456789abcdef'),
    CONTACT_IP_HASH_SALT: texto('sal-local'),
  },
  dev: {
    persist: PERSIST,
    server: { hostname: '127.0.0.1', port: 0 },
    inspector: false,
    watch: false,
    origin: { hostname: 'cuidatuperroviejo.com', secure: true },
    outboundService: (request: Request) => {
      externas.push(new URL(request.url).origin + new URL(request.url).pathname);
      if (request.url === `${TEAM}/cdn-cgi/access/certs`) return Response.json(jwks);
      return new Response('sin red en la verificación', { status: 599 });
    },
  },
} as Parameters<typeof unstable_startWorker>[0]);
await worker.ready;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let mfLocal: any;
for (let i = 0; i < 100 && !mfLocal; i += 1) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mfLocal = (worker as any).raw.runtimes.find((r: any) => r.mf)?.mf;
  if (!mfLocal) await new Promise((r) => setTimeout(r, 100));
}
const db: D1Database = await mfLocal.getD1Database('VISITAS_DB', 'cuidatuperroviejo');
await db.batch(unstable_splitSqlQuery(readFileSync('migrations-visitas/0001_esquema.sql', 'utf8')).map((sql: string) => db.prepare(sql)));

// ---------------------------------------------------------------------------
// Datos ficticios: 395 días hasta ahora, con crecimiento suave y fines de semana flojos.
// ---------------------------------------------------------------------------
const ahora = Date.now();
const hoy = diaLocal(ahora);
const primerDia = sumarDias(hoy, -394);
const desdeDatos = process.env.VISITAS_DATOS_DESDE ?? primerDia;
assert.match(desdeDatos, /^\d{4}-\d{2}-\d{2}$/, 'VISITAS_DATOS_DESDE debe ser YYYY-MM-DD');
let semilla = 20261209;
const azar = () => ((semilla = (semilla * 48271) % 2147483647) / 2147483647);
const elegir = <T>(pesos: [T, number][]): T => {
  let r = azar() * pesos.reduce((s, [, p]) => s + p, 0);
  for (const [v, p] of pesos) { if ((r -= p) <= 0) return v; }
  return pesos[0][0];
};
const RUTAS: [string, number][] = [
  ['/', 9], ['/herramientas/calculadora-edad-perro', 8], ['/alimentacion-perros-senior', 6], ['/salud-perros-mayores', 6],
  ['/herramientas/calidad-de-vida-perro', 5], ['/blog/artrosis-perro-mayor', 5], ['/blog/golpe-de-calor-perro-senior', 4],
  ['/blog/cama-ortopedica-perro-mayor', 4], ['/blog/bano-perro-senior', 3], ['/herramientas/selector-movilidad', 3],
  ['/blog/demencia-canina', 3], ['/blog/perro-mayor-no-come', 2], ['/acerca-de', 1], ['/blog/dientes-perro-viejo', 2], ['/contacto', 1],
];
const REFS: [[string, string | null], number][] = [
  [['buscador', 'google.com'], 48], [['directo', null], 22], [['interno', 'cuidatuperroviejo.com'], 14], [['buscador', 'bing.com'], 4],
  [['social', 'facebook.com'], 5], [['social', 'pinterest.com'], 2], [['otro', 'foro-ficticio.example'], 2], [['buscador', 'duckduckgo.com'], 2], [['social', 't.co'], 1],
];
const PAISES: [string, number][] = [['MX', 30], ['ES', 18], ['CR', 10], ['CO', 10], ['AR', 9], ['US', 7], ['CL', 5], ['PE', 4], ['VE', 2], ['EC', 2], ['GT', 1], ['UY', 1], ['XX', 1]];
const DISPOSITIVOS: [string, number][] = [['movil', 68], ['escritorio', 26], ['tableta', 5], ['otro', 1]];
const NAVEGADORES: [string, number][] = [['Chrome', 52], ['Safari', 30], ['Samsung Internet', 6], ['Edge', 5], ['Firefox', 4], ['Opera', 2], ['Otro', 1]];
const q = (v: string | null) => (v === null ? 'NULL' : `'${v.replace(/'/g, "''")}'`);

const filas: string[] = [];
const personas = new Map<string, { primera: number; ultima: number }>();
let siguienteVid = 0;
const recurrentes: string[] = [];
for (let d = desdeDatos; d <= hoy; d = sumarDias(d, 1)) {
  const progreso = (inicioDiaTs(d) - inicioDiaTs(primerDia)) / (395 * 86_400_000);
  const finde = [0, 6].includes(new Date(`${d}T12:00:00Z`).getUTCDay());
  const n = Math.round((60 + 140 * progreso) * (finde ? 0.75 : 1) * (0.85 + azar() * 0.3));
  for (let i = 0; i < n; i += 1) {
    const ts = inicioDiaTs(d) + Math.floor(azar() * 86_400_000);
    if (ts >= ahora) continue;
    const [refTipo, refHost] = elegir(REFS);
    let consent = azar() < 0.1 ? 'g' : 'n';
    let vid: string | null = null;
    let visitaNueva = 0;
    if (AVISO_COOKIES_DESDE && d >= AVISO_COOKIES_DESDE) {
      consent = elegir([['a', 55], ['r', 30], ['g', 10], ['n', 5]]);
      if (consent === 'a') {
        vid = recurrentes.length && azar() < 0.45 ? recurrentes[Math.floor(azar() * recurrentes.length)] : `vid-ficticio-${(siguienteVid += 1)}`;
        const p = personas.get(vid);
        visitaNueva = !p || ts - p.ultima > 1_800_000 ? 1 : 0;
        personas.set(vid, { primera: Math.min(p?.primera ?? ts, ts), ultima: Math.max(p?.ultima ?? ts, ts) });
        if (!p) recurrentes.push(vid);
      }
    }
    filas.push(`(${ts},'${d}',${q(elegir(RUTAS))},'${refTipo}',${q(refHost)},'${elegir(PAISES)}','${elegir(DISPOSITIVOS)}','${elegir(NAVEGADORES)}','${consent}','lector',NULL,${q(vid)},${visitaNueva})`);
  }
  // Tráfico que no se cuenta, para la transparencia.
  const extra: [string, string | null, number][] = [['bot', 'ua', 18], ['bot', 'centro_datos', 7], ['bot', 'tope_persona', 0.2], ['invalido', 'ruta', 2], ['dueno', null, 3]];
  for (const [clase, motivo, media] of extra) {
    const k = Math.floor(media * (0.5 + azar()));
    for (let i = 0; i < k; i += 1) {
      const ts = inicioDiaTs(d) + Math.floor(azar() * 86_400_000);
      if (ts < ahora) filas.push(`(${ts},'${d}',${clase === 'invalido' ? 'NULL' : "'/'"},'directo',NULL,'US','escritorio','Chrome','n','${clase}',${q(motivo)},NULL,0)`);
    }
  }
}
const COLUMNAS = 'INSERT INTO eventos (ts, dia, ruta, ref_tipo, ref_host, pais, dispositivo, navegador, consent, clase, motivo, vid, visita_nueva) VALUES ';
for (let i = 0; i < filas.length; i += 400) await db.prepare(COLUMNAS + filas.slice(i, i + 400).join(',')).run();
const personasFilas = [...personas].map(([vid, p]) => `(${q(vid)},${p.primera},${p.ultima},${p.ultima},'${diaLocal(p.ultima)}',1)`);
for (let i = 0; i < personasFilas.length; i += 400) await db.prepare(`INSERT INTO personas VALUES ${personasFilas.slice(i, i + 400).join(',')}`).run();

// Resúmenes con las sentencias del propio cron, y cierre de lo que tiene más de 3 días.
const periodos = new Map<string, { tipo: TipoPeriodo; inicio: string }>();
for (let d = desdeDatos; d < hoy; d = sumarDias(d, 1)) {
  periodos.set(`dia:${d}`, { tipo: 'dia', inicio: d });
  periodos.set(`semana:${inicioSemana(d)}`, { tipo: 'semana', inicio: inicioSemana(d) });
  periodos.set(`mes:${inicioMes(d)}`, { tipo: 'mes', inicio: inicioMes(d) });
}
const lista = [...periodos.values()];
for (let i = 0; i < lista.length; i += 20) await db.batch(lista.slice(i, i + 20).flatMap((p) => sentenciasRecalculo(db, p, ahora)));
for (const p of lista) {
  if (inicioDiaTs(siguientePeriodo(p.tipo, p.inicio)) + 3 * 86_400_000 < ahora) {
    await db.prepare(`UPDATE resumenes SET estado = 'cerrado' WHERE tipo = ?1 AND inicio = ?2`).bind(p.tipo, p.inicio).run();
  }
}
const [{ eventos }] = (await db.prepare('SELECT COUNT(*) AS eventos FROM eventos').all<{ eventos: number }>()).results;
if (!eventos) {
  await worker.dispose();
  throw new Error(`0 eventos ficticios desde ${desdeDatos}: el criterio 7 no se mediría. Revisa VISITAS_DATOS_DESDE.`);
}
console.log(`Datos ficticios: ${eventos} eventos desde ${desdeDatos}, ${lista.length} periodos resumidos. CONTADOR_DESDE=${CONTADOR_DESDE}, AVISO_COOKIES_DESDE=${AVISO_COOKIES_DESDE}`);

const conJwt = { 'Cf-Access-Jwt-Assertion': token };
const resultados: string[] = [];
const ok = (t: string) => { resultados.push(t); console.log(`PASS ${t}`); };

try {
  // Criterio 6: 403 sin JWT; con JWT, 200 y respuesta privada.
  for (const ruta of ['/admin/visitas', '/admin', '/admin/visitas?dias=90&mes=2026-01']) {
    const sin = await worker.fetch(`${PROD}${ruta}`);
    assert.equal(sin.status, 403, ruta);
    assert.equal(sin.headers.get('cache-control'), 'private, no-store');
    await sin.text();
    const con = await worker.fetch(`${PROD}${ruta}`, { headers: conJwt });
    assert.equal(con.status, 200, ruta);
    assert.equal(con.headers.get('cache-control'), 'private, no-store');
    const html = await con.text();
    assert.match(html, /sin bots identificables/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/i, 'sin scripts inline');
    ok(`${ruta}: 403 sin JWT; 200 con JWT; Cache-Control private, no-store; sin scripts inline`);
  }

  // Criterio 7: tiempo de respuesta en local con 13 meses de datos ficticios.
  const tiempos: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    const t0 = performance.now();
    const r = await worker.fetch(`${PROD}/admin/visitas?dias=90`, { headers: conJwt });
    await r.text();
    tiempos.push(performance.now() - t0);
  }
  const medidos = tiempos.slice(1).sort((a, b) => a - b);
  const mediana = medidos[Math.floor(medidos.length / 2)];
  console.log('tiempos /admin/visitas?dias=90 (ms):', tiempos.map((t) => t.toFixed(0)).join(', '));
  assert.ok(Math.max(...medidos) < 1000, `máximo ${Math.max(...medidos).toFixed(0)} ms`);
  ok(`/admin/visitas con ${eventos} eventos ficticios: mediana ${mediana.toFixed(0)} ms, máximo ${Math.max(...medidos).toFixed(0)} ms (< 1 s; la primera petición, en frío, fue ${tiempos[0].toFixed(0)} ms)`);

  if (SALIDA) {
    mkdirSync(SALIDA, { recursive: true });
    // playwright no es dependencia del repo: se resuelve con `require` (NODE_PATH) donde esté instalado.
    // Sin tipos de playwright en el repo: interfaz mínima de lo que se usa.
    interface Ruta { request(): { allHeaders(): Promise<Record<string, string>> }; continue(o: { headers: Record<string, string> }): Promise<void>; abort(motivo: string): Promise<void> }
    interface Pagina { waitForEvent(event:'download'):Promise<{suggestedFilename():string}>; click(s:string):Promise<void>; keyboard:{press(k:string):Promise<void>}; waitForSelector(s:string,o?:object):Promise<unknown>; selectOption(s:string,v:string):Promise<unknown>; fill(s:string,v:string):Promise<void>; goto(u: string, o: object): Promise<unknown>; evaluate<T>(expresion: string): Promise<T>; screenshot(o: object): Promise<unknown> }
    interface Contexto { route(patron: string | ((u: URL) => boolean), fn: (r: Ruta) => Promise<void>): Promise<void>; newPage(): Promise<Pagina>; close(): Promise<void> }
    const { chromium } = createRequire(import.meta.url)('playwright') as { chromium: { launch(options?: object): Promise<{ newContext(o: object): Promise<Contexto>; close(): Promise<void> }> } };
    const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
    const url = String(await worker.url).replace(/\/$/, '');
    const variantes = [
      { nombre: 'movil-390-claro', ancho: 390, alto: 844, esquema: 'light' as const },
      { nombre: 'movil-390-oscuro', ancho: 390, alto: 844, esquema: 'dark' as const },
      { nombre: 'horizontal', ancho: 844, alto: 390, esquema: 'dark' as const },
      { nombre: 'escritorio-claro', ancho: 1280, alto: 900, esquema: 'light' as const },
      { nombre: 'escritorio-oscuro', ancho: 1280, alto: 900, esquema: 'dark' as const },
    ];
    const paginas = [
      { nombre: 'panel', ruta: '/admin/visitas', completa: true },
      { nombre: 'portada', ruta: '/admin', completa: false },
      { nombre: 'ajustes', ruta: '/admin/visitas/ajustes', completa: true },
    ];
    // ADMIN_LIMIT admite 20 navegaciones por minuto. Respetar la ventana del Worker local.
    const probarRangos = desdeDatos <= sumarDias(hoy, -89) && CONTADOR_DESDE <= sumarDias(hoy, -89);
    const paginasPorVista = SUFIJO ? 1 : paginas.length;
    let solicitudes = 0;
    let inicioVentana = Date.now();
    for (const v of variantes) {
      const verificarRango = probarRangos && (v.nombre === 'movil-390-oscuro' || v.nombre === 'escritorio-claro');
      const porVista = paginasPorVista + (verificarRango ? 6 : 0);
      if (solicitudes + porVista > 20) {
        const espera = inicioVentana + 61_000 - Date.now();
        if (espera > 0) await new Promise(resolve => setTimeout(resolve, espera));
        inicioVentana = Date.now();
        solicitudes = 0;
      }
      solicitudes += porVista;
      const context = await browser.newContext({ viewport: { width: v.ancho, height: v.alto }, colorScheme: v.esquema, deviceScaleFactor: 1, extraHTTPHeaders: { 'cf-connecting-ip': '203.0.113.24' } });
      await context.route((u) => u.origin !== url, (r) => r.abort('blockedbyclient'));
      await context.route('**/admin**', async (route) => {
        await route.continue({ headers: { ...(await route.request().allHeaders()), 'cf-access-jwt-assertion': token } });
      });
      const page = await context.newPage();
      for (const p of paginas) {
        if (SUFIJO && p.nombre !== 'panel') continue;
        await page.goto(`${url}${p.ruta}`, { waitUntil: 'load' });
        // Rótulo visible en la propia captura (I-7).
        await page.evaluate(`(() => {
          const franja = document.createElement('div');
          franja.textContent = 'DATOS FICTICIOS · captura de prueba en local, no son cifras reales';
          franja.setAttribute('style', 'position:sticky;top:0;z-index:9;background:#7a1f14;color:#fff;font:700 13px/1.4 system-ui;padding:8px 16px;text-align:center;letter-spacing:.03em');
          document.body.prepend(franja);
        })()`);
        if(p.nombre==='panel') await page.waitForSelector('[data-expand]:not([hidden])');
        const ancho = await page.evaluate<number>('document.documentElement.scrollWidth');
        assert.ok(ancho <= v.ancho, `${p.nombre} ${v.nombre}: desbordamiento horizontal (${ancho} px)`);
        await page.screenshot({ path: `${SALIDA}/${p.nombre}${SUFIJO}-${v.nombre}.png`, fullPage: p.completa });
        if(p.nombre==='panel'){
          const cerrar = async () => {
            await page.keyboard.press('Escape');
            await page.waitForSelector('dialog',{state:'hidden'});
          };
          if(v.ancho<=600){
            const alto = await page.evaluate<number>('document.querySelector(".tarjetas").offsetHeight');
            await page.click('[data-detail]');
            await page.waitForSelector('dialog[open] .secundarias');
            await page.evaluate('document.querySelector("dialog strong").prepend("DATOS FICTICIOS · ")');
            await page.screenshot({path:`${SALIDA}/tarjeta-${v.nombre}.png`});
            assert.equal(await page.evaluate('document.querySelector(".tarjetas").offsetHeight'),alto);
            await cerrar();
          }
          await page.click('#diario [data-expand]');
          await page.waitForSelector('dialog[open] .grafico');
          if(await page.evaluate('!document.querySelector("dialog [data-zoom] option[value=\\"14\\"]").disabled')) await page.selectOption('dialog [data-zoom]','14');
          await page.click('dialog [data-end]');
          await page.click('dialog .grafico [data-punto="0"]');
          await page.keyboard.press('End');
          await page.click('dialog [data-end]');
          await page.evaluate('document.querySelector("dialog strong").prepend("DATOS FICTICIOS · ")');
          assert.equal(await page.evaluate('document.querySelector("dialog .fijo").clientHeight === document.querySelector("dialog .grafico svg").clientHeight'),true,'altura de eje y gráfico');
          await page.screenshot({path:`${SALIDA}/ampliado-${v.nombre}.png`});
          await cerrar();
          await page.click('.lista [data-buscar]');
          await page.fill('.lista input[type=search]','zzz-inexistente');
          assert.equal(await page.evaluate('document.querySelector(".lista").querySelectorAll("tbody tr:not([hidden])").length'),0);
          await page.click('.lista [data-buscar]');
          assert.ok(await page.evaluate<number>('document.querySelector(".lista").querySelectorAll("tbody tr:not([hidden])").length')>0,'cerrar el buscador devuelve las filas');
          const visibles = '[...document.querySelectorAll("[data-tabs] > .lista")].filter(l=>!l.hidden).map(l=>l.querySelector("h3").textContent)';
          assert.deepEqual(await page.evaluate(visibles),['Procedencia','Dispositivo']);
          await page.click('#pestana-0-0');
          await page.keyboard.press('ArrowRight');
          assert.deepEqual(await page.evaluate(visibles),['Sitios de procedencia','Dispositivo'],'pestañas con teclado');
          const archivo = page.waitForEvent('download');
          await page.click('.lista [data-csv]');
          assert.match((await archivo).suggestedFilename(),/\.csv$/);
          // El CSV de países es igual con banderas (iPhone) y con códigos (Windows).
          assert.match(await page.evaluate<string>('[...document.querySelectorAll(".lista")].find(l=>l.querySelector("h3").textContent==="Países").querySelector("tbody th").dataset.exporta'),/^.+ \([A-Z]{2}\)$/);
          await page.click('.lista th.num button');
          assert.equal(await page.evaluate('document.querySelector(".lista th.num").ariaSort'),'ascending');
          // Con histórico suficiente, exigir rotación y cambiar de mes por ambas vías.
          if (verificarRango) {
            const anterior = inicioMes(sumarDias(inicioMes(hoy), -1)).slice(0, 7);
            const actual = hoy.slice(0, 7);
            const verificar = async (desde: string, hasta: string, mes: string | null, n: number) => {
              await page.waitForSelector('#diario [data-expand]:not([hidden])');
              assert.deepEqual(await page.evaluate(`[
                document.querySelector('#diario input[name=desde]').value,
                document.querySelector('#diario input[name=hasta]').value,
                new URL(location.href).searchParams.get('mes'),
                document.querySelectorAll('#diario .grafico')[0].querySelectorAll('[data-punto]').length
              ]`), [desde, hasta, mes, n]);
            };
            const elegirMes = async (mes: string) => {
              await page.selectOption('#desgloses select[name=mes]', mes);
              await page.click('#desgloses form button');
            };
            await page.click('#diario nav a[href*="dias=90"]');
            await verificar(sumarDias(hoy, -89), hoy, null, 90);
            await page.selectOption('#diario [data-zoom]', '90');
            const comprobarCifras = async (selector: string) => {
              const resultado = await page.evaluate<number[]>(`(() => {
                const svg = document.querySelector('${selector} .grafico svg');
                const cifras = [...svg.querySelectorAll('.valor')];
                const caja = svg.getBoundingClientRect();
                return [cifras.length, cifras.filter(t => {
                  const r = t.getBoundingClientRect();
                  return getComputedStyle(t).visibility === 'visible' && r.width > 0 &&
                    r.height > 0 && t.style.transform.includes('rotate(-90deg)') && r.top >= caja.top && r.bottom <= caja.bottom;
                }).length];
              })()`);
              assert.deepEqual(resultado, [90,90], '90 cifras visibles en vertical y sin recorte');
              for (const escala of ['7','14','30','90']) {
                await page.selectOption(`${selector} [data-zoom]`, escala);
                assert.deepEqual(await page.evaluate(`(() => {
                  const svg = document.querySelector('${selector} .grafico svg');
                  const linea = svg.querySelector('.linea');
                  const m = linea.getScreenCTM(), n = 4000, largo = linea.getTotalLength();
                  const puntos = Array.from({length:n+1}, (_,i) => linea.getPointAtLength(largo*i/n).matrixTransform(m));
                  return [...svg.querySelectorAll('.valor')].filter(t => {
                    const r = t.getBoundingClientRect();
                    return puntos.some(p => p.x > r.left+2 && p.x < r.right-2 && p.y > r.top+2 && p.y < r.bottom-2);
                  }).map(t => t.textContent);
                })()`), [], `la media no tacha cifras (${selector}, ${escala} días)`);
              }
            };
            await comprobarCifras('#diario');
            await page.click('#diario [data-expand]');
            await page.waitForSelector('dialog[open] .grafico');
            await comprobarCifras('dialog');
            await page.evaluate('document.querySelector("dialog strong").prepend("DATOS FICTICIOS · ")');
            await page.screenshot({path:`${SALIDA}/noventa-${v.nombre}.png`});
            await cerrar();
            await page.click(`#desgloses nav a[href*="mes=${anterior}"]`);
            await verificar(sumarDias(hoy,-89), hoy, anterior, 90);
            await elegirMes(actual);
            await verificar(sumarDias(hoy,-89), hoy, actual, 90);
            const desde = sumarDias(hoy,-45), hasta = sumarDias(hoy,-15);
            await page.click('#diario .fechas summary');
            await page.fill('#diario input[name=desde]', desde);
            await page.fill('#diario input[name=hasta]', hasta);
            await page.click('#diario form button');
            await verificar(desde, hasta, null, 31);
            await elegirMes(anterior);
            await verificar(desde, hasta, anterior, 31);
            await page.click(`#desgloses nav a[href*="mes=${actual}"]`);
            await verificar(desde, hasta, actual, 31);
            ok(`${v.nombre}: 90 cifras, enlaces y selector con rango rápido y personalizado`);
          }
        }
      }
      await context.close();
      ok(`capturas ${v.nombre} sin desbordamiento horizontal`);
    }
    await browser.close();
  }
  assert.deepEqual([...new Set(externas)], [`${TEAM}/cdn-cgi/access/certs`]);
  ok('ninguna petición externa salvo las claves de Access ficticias');
} finally {
  await worker.dispose();
}
console.log(`\n${resultados.length} comprobaciones superadas.`);
