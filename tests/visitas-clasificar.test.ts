import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ASN_CENTROS_DATOS, esCentroDatos } from '../src/lib/visitas/asn-centros-datos';
import { dispositivo, esBotPorUa, navegador, normalizarRuta, procedencia } from '../src/lib/visitas/clasificar';
import { diaLocal, finPeriodoTs, inicioDiaTs, inicioMes, inicioSemana, siguientePeriodo } from '../src/lib/visitas/dia';
import { rutaValida, tamanoMemoriaRutas, vaciarMemoriaRutas } from '../src/lib/visitas/rutas';

const UA = {
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  ipadEscritorio: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  androidMovil: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  androidTableta: 'Mozilla/5.0 (Linux; Android 13; SM-X700) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  samsung: 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
  windowsEdge: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  windowsChrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  opera: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 OPR/116.0.0.0',
  linuxFirefox: 'Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
  iosChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1',
  iosFirefox: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15',
  chromebook: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  googlebot: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  headless: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
  curl: 'curl/8.10.1',
};

test('dispositivo: etiquetas de la SDD sobre la regla de Linkzip', () => {
  assert.equal(dispositivo(UA.iphone), 'movil');
  assert.equal(dispositivo(UA.androidMovil), 'movil');
  assert.equal(dispositivo(UA.ipad), 'tableta');
  assert.equal(dispositivo(UA.androidTableta), 'tableta');
  assert.equal(dispositivo(UA.ipadEscritorio), 'escritorio'); // imprecisión aceptada
  assert.equal(dispositivo(UA.windowsChrome), 'escritorio');
  assert.equal(dispositivo(UA.linuxFirefox), 'escritorio');
  assert.equal(dispositivo(UA.chromebook), 'escritorio');
  assert.equal(dispositivo(UA.curl), 'otro');
  assert.equal(dispositivo(null), 'otro');
  assert.equal(dispositivo('Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1) Mobile Edge/15'), 'movil');
});

test('navegador: nombres propios en el orden de detección de la SDD', () => {
  assert.equal(navegador(UA.windowsEdge), 'Edge');
  assert.equal(navegador(UA.opera), 'Opera');
  assert.equal(navegador(UA.samsung), 'Samsung Internet');
  assert.equal(navegador(UA.windowsChrome), 'Chrome');
  assert.equal(navegador(UA.iosChrome), 'Chrome');
  assert.equal(navegador(UA.linuxFirefox), 'Firefox');
  assert.equal(navegador(UA.iosFirefox), 'Firefox');
  assert.equal(navegador(UA.iphone), 'Safari');
  assert.equal(navegador(UA.curl), 'Otro');
  assert.equal(navegador(undefined), 'Otro');
});

test('bots por User-Agent con isbot, y User-Agent ausente', () => {
  assert.equal(esBotPorUa(UA.googlebot), true);
  assert.equal(esBotPorUa(UA.headless), true);
  assert.equal(esBotPorUa(UA.curl), true);
  assert.equal(esBotPorUa(null), true);
  assert.equal(esBotPorUa(''), true);
  assert.equal(esBotPorUa(UA.iphone), false);
  assert.equal(esBotPorUa(UA.windowsChrome), false);
});

test('ASN de centros de datos: lista T6 sin Akamai, Cloudflare ni Fastly', () => {
  for (const asn of [16509, 14618, 15169, 396982, 8075, 14061, 24940, 16276, 63949, 31898, 20473, 51167, 45102, 132203, 12876, 60781]) {
    assert.equal(esCentroDatos(asn), true, String(asn));
  }
  assert.equal(ASN_CENTROS_DATOS.size, 16);
  for (const excluido of [20940, 16625, 13335, 209242, 54113]) assert.equal(esCentroDatos(excluido), false, String(excluido));
  assert.equal(esCentroDatos('16509'), false);
  assert.equal(esCentroDatos(undefined), false);
});

test('procedencia: solo host, en minúsculas y sin www.', () => {
  assert.deepEqual(procedencia(''), { tipo: 'directo', host: null });
  assert.deepEqual(procedencia('no es url'), { tipo: 'directo', host: null });
  assert.deepEqual(procedencia(undefined), { tipo: 'directo', host: null });
  assert.deepEqual(procedencia('https://cuidatuperroviejo.com/salud?x=1'), { tipo: 'interno', host: 'cuidatuperroviejo.com' });
  assert.deepEqual(procedencia('https://www.cuidatuperroviejo.com/'), { tipo: 'interno', host: 'cuidatuperroviejo.com' });
  assert.deepEqual(procedencia('https://www.Google.co.cr/'), { tipo: 'buscador', host: 'google.co.cr' });
  assert.deepEqual(procedencia('https://www.bing.com/search?q=perro'), { tipo: 'buscador', host: 'bing.com' });
  assert.deepEqual(procedencia('https://duckduckgo.com/'), { tipo: 'buscador', host: 'duckduckgo.com' });
  assert.deepEqual(procedencia('https://search.yahoo.com/'), { tipo: 'buscador', host: 'search.yahoo.com' });
  assert.deepEqual(procedencia('https://www.ecosia.org/'), { tipo: 'buscador', host: 'ecosia.org' });
  assert.deepEqual(procedencia('https://yandex.ru/'), { tipo: 'buscador', host: 'yandex.ru' });
  assert.deepEqual(procedencia('https://search.brave.com/'), { tipo: 'buscador', host: 'search.brave.com' });
  assert.deepEqual(procedencia('https://l.facebook.com/l.php?u=x'), { tipo: 'social', host: 'l.facebook.com' });
  assert.deepEqual(procedencia('https://t.co/abc'), { tipo: 'social', host: 't.co' });
  assert.deepEqual(procedencia('https://es.pinterest.com/'), { tipo: 'otro', host: 'es.pinterest.com' });
  assert.deepEqual(procedencia('https://pinterest.es/pin/1'), { tipo: 'social', host: 'pinterest.es' });
  assert.deepEqual(procedencia('https://www.youtube.com/watch?v=1'), { tipo: 'social', host: 'youtube.com' });
  assert.deepEqual(procedencia('https://chatgpt.com/'), { tipo: 'otro', host: 'chatgpt.com' });
});

test('criterio 5: normalización de la ruta en el orden de la SDD', () => {
  assert.equal(normalizarRuta('/'), '/');
  assert.equal(normalizarRuta('/salud-perros-mayores.html'), '/salud-perros-mayores');
  assert.equal(normalizarRuta('/salud-perros-mayores/'), '/salud-perros-mayores');
  assert.equal(normalizarRuta('/salud-perros-mayores?utm_source=x#faq'), '/salud-perros-mayores');
  assert.equal(normalizarRuta('/salud-perros-mayores.html?x=1'), '/salud-perros-mayores');
  assert.equal(normalizarRuta('/se%C3%B1ales-de-dolor'), '/señales-de-dolor');
  assert.equal(normalizarRuta('/roto%E0%A4%A'), null); // decodeURI falla
  assert.equal(normalizarRuta('/' + 'a'.repeat(199)), '/' + 'a'.repeat(199));
  assert.equal(normalizarRuta('/' + 'a'.repeat(200)), null);
  assert.equal(normalizarRuta('/admin'), null);
  assert.equal(normalizarRuta('/admin/'), null);
  assert.equal(normalizarRuta('/admin/visitas/ajustes'), null);
  assert.equal(normalizarRuta('/api/visita'), null);
  assert.equal(normalizarRuta('/administrar'), '/administrar');
  assert.equal(normalizarRuta('sin-barra'), null);
});

test('criterio 5: validez por ASSETS (HEAD → 200), memoizada; las inválidas caducan a los 10 minutos', async () => {
  vaciarMemoriaRutas();
  const llamadas: string[] = [];
  const assets = {
    async fetch(request: Request) {
      assert.equal(request.method, 'HEAD');
      const { pathname } = new URL(request.url);
      llamadas.push(pathname);
      if (pathname === '/existe') return new Response(null, { status: 200 });
      if (pathname === '/redirige') return new Response(null, { status: 307 });
      return new Response(null, { status: 404 });
    },
  };
  const t0 = 1_000_000;
  assert.equal(await rutaValida('/existe', assets, t0), true);
  assert.equal(await rutaValida('/existe', assets, t0 + 10 * 24 * 3600_000), true); // las válidas no caducan
  assert.equal(await rutaValida('/no-existe', assets, t0), false);
  assert.equal(await rutaValida('/no-existe', assets, t0 + 9 * 60_000), false);
  const avisos: string[] = [];
  const warn = console.warn;
  console.warn = (linea: string) => avisos.push(linea);
  try {
    assert.equal(await rutaValida('/redirige', assets, t0), false);
  } finally {
    console.warn = warn;
  }
  assert.match(avisos[0], /visita_ruta_redirige/);
  assert.deepEqual(llamadas, ['/existe', '/no-existe', '/redirige']);
  assert.equal(await rutaValida('/no-existe', assets, t0 + 10 * 60_000), false);
  assert.deepEqual(llamadas.at(-1), '/no-existe'); // caducó y se volvió a consultar
  assert.equal(llamadas.length, 4);
});

test('criterio 5: la memoria no pasa de 2000 entradas', async () => {
  vaciarMemoriaRutas();
  const assets = { fetch: async () => new Response(null, { status: 404 }) };
  for (let i = 0; i < 2100; i += 1) await rutaValida(`/r${i}`, assets, 1);
  assert.equal(tamanoMemoriaRutas(), 2000);
});

test('día local de Costa Rica: de 06:00 a 06:00 UTC; semana desde el lunes; mes natural', () => {
  assert.equal(diaLocal(Date.parse('2026-12-08T05:59:59.999Z')), '2026-12-07');
  assert.equal(diaLocal(Date.parse('2026-12-08T06:00:00.000Z')), '2026-12-08');
  assert.equal(inicioDiaTs('2026-12-08'), Date.parse('2026-12-08T06:00:00Z'));
  assert.equal(inicioSemana('2026-12-07'), '2026-12-07'); // lunes
  assert.equal(inicioSemana('2026-12-13'), '2026-12-07'); // domingo
  assert.equal(inicioSemana('2026-12-14'), '2026-12-14');
  assert.equal(inicioSemana('2027-01-01'), '2026-12-28');
  assert.equal(inicioMes('2026-12-31'), '2026-12-01');
  assert.equal(siguientePeriodo('mes', '2026-12-01'), '2027-01-01');
  assert.equal(siguientePeriodo('mes', '2027-02-01'), '2027-03-01');
  assert.equal(siguientePeriodo('semana', '2026-12-28'), '2027-01-04');
  assert.equal(finPeriodoTs('dia', '2026-12-31'), Date.parse('2027-01-01T06:00:00Z'));
});
