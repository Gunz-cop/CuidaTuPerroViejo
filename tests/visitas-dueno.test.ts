import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accionDispositivos, accionIps, cargarAjustes, nombreSugerido } from '../src/lib/visitas/ajustes';
import {
  CACHE_DUENO_MS,
  MAX_AGE_DUENO_S,
  cookieMarca,
  firmarMarca,
  invalidarCacheDueno,
  normalizarIp,
  renovarMarca,
  renovarMarcaAdmin,
  verificarMarca,
} from '../src/lib/visitas/dueno';
import { crearEntorno } from './helpers/visitas';

const SECRETO = 'secreto-de-prueba-de-32-bytes-o-mas!!';
const ID = 'DDDDDDDDDDDDDDDDDDDDDD';
const ultimaClase = (e: ReturnType<typeof crearEntorno>) => e.filas<{ clase: string }>('eventos').at(-1)?.clase;

const conDispositivo = (e: ReturnType<typeof crearEntorno>, id = ID, revocado: number | null = null) =>
  e.sqlite.prepare('INSERT INTO dueno_dispositivos (id, nombre, creado_ts, revocado_ts) VALUES (?, ?, ?, ?)').run(id, 'iPhone · Safari', 1, revocado);

test('criterio 6: firma v1.<id>.<emitido_s>.<firma> con HMAC-SHA256 en base64url', async () => {
  const valor = await firmarMarca(SECRETO, ID, 1_800_000_000);
  assert.match(valor, /^v1\.D{22}\.1800000000\.[A-Za-z0-9_-]{43}$/);
  assert.equal(await verificarMarca(SECRETO, valor, 1_800_000_000), ID);
  assert.equal(await verificarMarca('otro-secreto', valor, 1_800_000_000), null);
  const [v, id, emitido, firma] = valor.split('.');
  const alterada = `${v}.${id}.${emitido}.${firma.slice(0, -1)}${firma.endsWith('A') ? 'B' : 'A'}`;
  assert.equal(await verificarMarca(SECRETO, alterada, 1_800_000_000), null);
  assert.equal(await verificarMarca(SECRETO, `${v}.${id}.${Number(emitido) + 1}.${firma}`, 1_800_000_000), null);
  assert.equal(await verificarMarca(SECRETO, `${v}.EEEEEEEEEEEEEEEEEEEEEE.${emitido}.${firma}`, 1_800_000_000), null);
  // 400 días: válida un segundo antes, caducada al cumplirlos.
  assert.equal(await verificarMarca(SECRETO, valor, 1_800_000_000 + MAX_AGE_DUENO_S - 1), ID);
  assert.equal(await verificarMarca(SECRETO, valor, 1_800_000_000 + MAX_AGE_DUENO_S), null);
  assert.equal(cookieMarca(valor), `ctpv_dueno=${valor}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000`);
});

test('criterio 6: cookie válida → dueno; alterada, de más de 400 días o revocada → no se excluye', async () => {
  const e = crearEntorno();
  conDispositivo(e);
  const ahoraS = Math.floor(e.reloj.ahora / 1000);
  const valida = await firmarMarca(SECRETO, ID, ahoraS);
  await e.enviar({ cookie: `otra=1; ctpv_dueno=${valida}` });
  assert.equal(ultimaClase(e), 'dueno');

  const [v, id, emitido, firma] = valida.split('.');
  await e.enviar({ cookie: `ctpv_dueno=${v}.${id}.${emitido}.${firma.replace(/^./, (c) => (c === 'x' ? 'y' : 'x'))}` });
  assert.equal(ultimaClase(e), 'lector');
  await e.enviar({ cookie: `ctpv_dueno=${await firmarMarca(SECRETO, ID, ahoraS - MAX_AGE_DUENO_S - 1)}` });
  assert.equal(ultimaClase(e), 'lector');

  const revocada = crearEntorno();
  conDispositivo(revocada, ID, 5);
  await revocada.enviar({ cookie: `ctpv_dueno=${valida}` });
  assert.equal(ultimaClase(revocada), 'lector');
});

test('criterio 6: el dueño se filtra antes que la ruta, sin vid, con la ruta normalizada sin validar', async () => {
  const e = crearEntorno();
  conDispositivo(e);
  const cookie = `ctpv_dueno=${await firmarMarca(SECRETO, ID, Math.floor(e.reloj.ahora / 1000))}`;
  await e.enviar({ cookie, cuerpo: { v: 1, r: '/no-existe.html', ref: '', c: 'n' } });
  await e.enviar({ cookie, ua: 'curl/8', cuerpo: { v: 1, r: '/', ref: '', c: 'n' } });
  assert.deepEqual(e.filas<Record<string, unknown>>('eventos').map((f) => [f.clase, f.motivo, f.ruta, f.vid]), [
    ['dueno', null, '/no-existe', null],
    ['dueno', null, '/', null],
  ]);
});

test('criterio 6: una revocación surte efecto en 5 minutos o menos (reloj simulado)', async () => {
  const e = crearEntorno();
  conDispositivo(e);
  const t0 = e.reloj.ahora;
  const cookie = `ctpv_dueno=${await firmarMarca(SECRETO, ID, Math.floor(t0 / 1000))}`;
  await e.enviar({ cookie });
  assert.equal(ultimaClase(e), 'dueno');
  // Revocada desde otro aislamiento: esta caché no se invalida.
  e.sqlite.prepare('UPDATE dueno_dispositivos SET revocado_ts = ? WHERE id = ?').run(t0 + 1000, ID);
  e.reloj.ahora = t0 + CACHE_DUENO_MS - 1;
  await e.enviar({ cookie });
  assert.equal(ultimaClase(e), 'dueno', 'antes de 5 minutos la caché aún lo da por válido');
  e.reloj.ahora = t0 + CACHE_DUENO_MS;
  await e.enviar({ cookie });
  assert.equal(ultimaClase(e), 'lector', 'a los 5 minutos ya no se excluye');
  assert.equal(CACHE_DUENO_MS, 5 * 60 * 1000);
});

test('criterio 6: IPs — IPv4 exacta, IPv6 por /64 y una IP fuera de la lista', async () => {
  assert.equal(normalizarIp('198.51.100.7'), '198.51.100.7');
  assert.equal(normalizarIp('2001:0db8:0001:0002:aaaa:bbbb:cccc:dddd'), '2001:db8:1:2::/64');
  assert.equal(normalizarIp('2001:db8:1:2::1'), '2001:db8:1:2::/64');
  assert.equal(normalizarIp('2001:DB8:1:2::/64'), '2001:db8:1:2::/64');
  assert.equal(normalizarIp('2001:db8::1'), '2001:db8:0:0::/64');
  assert.equal(normalizarIp('::ffff:198.51.100.7'), '198.51.100.7');
  for (const mala of ['', '256.1.1.1', '1.2.3', '01.2.3.4', 'abc', '2001:db8::1::2', '2001:db8:1:2::/48', '1:2:3:4:5:6:7:8:9']) {
    assert.equal(normalizarIp(mala), null, mala);
  }

  const e = crearEntorno();
  e.sqlite.prepare('INSERT INTO dueno_ips (ip, nota, creado_ts) VALUES (?, ?, 1), (?, ?, 1)').run('198.51.100.7', 'casa', '2001:db8:1:2::/64', 'casa v6');
  await e.enviar({ ip: '198.51.100.7' });
  assert.equal(ultimaClase(e), 'dueno');
  await e.enviar({ ip: '2001:db8:1:2:9999:8888:7777:6666' });
  assert.equal(ultimaClase(e), 'dueno');
  await e.enviar({ ip: '198.51.100.8' });
  assert.equal(ultimaClase(e), 'lector');
  await e.enviar({ ip: '2001:db8:1:3::1' });
  assert.equal(ultimaClase(e), 'lector');
});

test('criterio 6: sin VISITAS_OWNER_SECRET el endpoint sigue contando y los ajustes lo avisan', async () => {
  const e = crearEntorno({ secreto: undefined });
  conDispositivo(e);
  const cookie = `ctpv_dueno=${await firmarMarca(SECRETO, ID, Math.floor(e.reloj.ahora / 1000))}`;
  assert.equal((await e.enviar({ cookie })).status, 204);
  assert.equal(ultimaClase(e), 'lector');

  const datos = await cargarAjustes(new Request('https://cuidatuperroviejo.com/admin/visitas/ajustes', { headers: { cookie } }), e.db, undefined);
  assert.equal(datos.secretoConfigurado, false);
  assert.equal(datos.marca, 'sin_secreto');
  const marcar = await accionDispositivos(formulario('dispositivos', { accion: 'marcar', nombre: 'x' }), { db: e.db });
  assert.equal(marcar.headers.get('location'), '/admin/visitas/ajustes?resultado=sin_secreto');
  assert.equal(marcar.headers.get('set-cookie'), null);
  const { readFileSync } = await import('node:fs');
  assert.match(readFileSync('src/pages/admin/visitas/ajustes.astro', 'utf8'), /!datos\.secretoConfigurado[\s\S]*Exclusión de dispositivos no configurada/);
});

const ORIGEN = 'https://cuidatuperroviejo.com';
function formulario(ruta: 'dispositivos' | 'ips', campos: Record<string, string>, extra: Record<string, string> = {}) {
  return new Request(`${ORIGEN}/api/admin/visitas/${ruta}`, {
    method: 'POST',
    headers: { origin: ORIGEN, 'content-type': 'application/x-www-form-urlencoded', 'cf-connecting-ip': '198.51.100.7', ...extra },
    body: new URLSearchParams(campos),
  });
}

test('marcar crea la fila y emite la cookie; revocar la anula y borra la cookie si es este navegador', async () => {
  const e = crearEntorno();
  invalidarCacheDueno();
  const marcar = await accionDispositivos(formulario('dispositivos', { accion: 'marcar', nombre: '  iPhone · Safari\u0000 ' }), { db: e.db, secreto: SECRETO });
  assert.equal(marcar.status, 303);
  assert.equal(marcar.headers.get('location'), '/admin/visitas/ajustes?resultado=marcado');
  assert.equal(marcar.headers.get('cache-control'), 'private, no-store');
  const setCookie = marcar.headers.get('set-cookie')!;
  assert.match(setCookie, /^ctpv_dueno=v1\.[A-Za-z0-9_-]{22}\.\d+\.[A-Za-z0-9_-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax; Max-Age=34560000$/);
  assert.doesNotMatch(setCookie, /Domain=/i);
  const [fila] = e.filas<{ id: string; nombre: string; revocado_ts: number | null }>('dueno_dispositivos');
  assert.equal(fila.nombre, 'iPhone · Safari');
  assert.equal(fila.revocado_ts, null);
  assert.equal(setCookie.split('.')[1], fila.id);

  // La marca recién emitida excluye en el acto en este aislamiento (caché invalidada).
  const cookie = setCookie.split(';')[0];
  await e.enviar({ cookie });
  assert.equal(ultimaClase(e), 'dueno');

  const revocar = await accionDispositivos(formulario('dispositivos', { accion: 'revocar', id: fila.id }, { cookie }), { db: e.db, secreto: SECRETO });
  assert.equal(revocar.headers.get('location'), '/admin/visitas/ajustes?resultado=revocado');
  assert.equal(revocar.headers.get('set-cookie'), 'ctpv_dueno=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
  assert.notEqual(e.filas<{ revocado_ts: number | null }>('dueno_dispositivos')[0].revocado_ts, null);
  await e.enviar({ cookie });
  assert.equal(ultimaClase(e), 'lector');

  // Revocar otro dispositivo no toca la cookie de este navegador; JSON también se acepta.
  conDispositivo(e, 'FFFFFFFFFFFFFFFFFFFFFF');
  const json = await accionDispositivos(new Request(`${ORIGEN}/api/admin/visitas/dispositivos`, {
    method: 'POST', headers: { origin: ORIGEN, 'content-type': 'application/json', cookie }, body: JSON.stringify({ accion: 'revocar', id: 'FFFFFFFFFFFFFFFFFFFFFF' }),
  }), { db: e.db, secreto: SECRETO });
  assert.equal(json.status, 200);
  assert.deepEqual(await json.json(), { ok: true, resultado: 'revocado' });
  assert.equal(json.headers.get('set-cookie'), null);
});

test('IPs: sin ip usa cf-connecting-ip normalizada; quitar la borra; mismo origen obligatorio', async () => {
  const e = crearEntorno();
  const anadir = await accionIps(formulario('ips', { accion: 'anadir', nota: 'Wifi de casa' }, { 'cf-connecting-ip': '2001:db8:1:2::abcd' }), { db: e.db });
  assert.equal(anadir.headers.get('location'), '/admin/visitas/ajustes?resultado=ip_anadida');
  assert.deepEqual(e.filas<Record<string, unknown>>('dueno_ips').map((f) => [f.ip, f.nota]), [['2001:db8:1:2::/64', 'Wifi de casa']]);
  await accionIps(formulario('ips', { accion: 'anadir', ip: '198.51.100.9' }), { db: e.db });
  assert.equal(e.filas('dueno_ips').length, 2);
  const mala = await accionIps(formulario('ips', { accion: 'anadir', ip: '999.1.1.1' }), { db: e.db });
  assert.equal(mala.headers.get('location'), '/admin/visitas/ajustes?resultado=ip_invalida');
  const quitar = await accionIps(formulario('ips', { accion: 'quitar', ip: '2001:db8:1:2::/64' }), { db: e.db });
  assert.equal(quitar.headers.get('location'), '/admin/visitas/ajustes?resultado=ip_quitada');
  assert.deepEqual(e.filas<{ ip: string }>('dueno_ips').map((f) => f.ip), ['198.51.100.9']);

  for (const accion of [accionIps, accionDispositivos]) {
    const ajena = await accion(formulario('ips', { accion: 'anadir' }, { origin: 'https://otro.example' }), { db: e.db, secreto: SECRETO });
    assert.equal(ajena.status, 403);
    const get = await accion(new Request(`${ORIGEN}/api/admin/visitas/ips`), { db: e.db, secreto: SECRETO });
    assert.equal(get.status, 405);
  }
  assert.equal(e.filas('dueno_ips').length, 1);
});

test('renovación: una marca válida en un GET a /admin* se vuelve a emitir con emitido_s actual', async () => {
  const e = crearEntorno();
  conDispositivo(e);
  const antes = Math.floor(e.reloj.ahora / 1000) - 30 * 86400;
  const cookie = `ctpv_dueno=${await firmarMarca(SECRETO, ID, antes)}`;
  const ahora = e.reloj.ahora;
  const renovada = await renovarMarca(e.db, { cookie: cookie.split('=')[1], ip: null, secreto: SECRETO }, ahora);
  assert.equal(renovada, cookieMarca(await firmarMarca(SECRETO, ID, Math.floor(ahora / 1000))));

  const cabeceras = new Headers();
  await renovarMarcaAdmin(new Request(`${ORIGEN}/admin`, { headers: { cookie } }), cabeceras, { VISITAS_DB: e.db, VISITAS_OWNER_SECRET: SECRETO }, ahora);
  assert.equal(cabeceras.get('set-cookie'), renovada);
  const post = new Headers();
  await renovarMarcaAdmin(new Request(`${ORIGEN}/admin`, { method: 'POST', headers: { cookie } }), post, { VISITAS_DB: e.db, VISITAS_OWNER_SECRET: SECRETO }, ahora);
  assert.equal(post.get('set-cookie'), null);
  // Sin marca, revocada o sin secreto: no se emite nada.
  assert.equal(await renovarMarca(e.db, { cookie: null, ip: null, secreto: SECRETO }, ahora), null);
  assert.equal(await renovarMarca(e.db, { cookie: cookie.split('=')[1], ip: null }, ahora), null);
});

test('todas las páginas /admin renuevan la marca después de guardAdmin', async () => {
  const { readFileSync, readdirSync, statSync } = await import('node:fs');
  const { join } = await import('node:path');
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
  const paginas = walk('src/pages/admin').filter((f) => f.endsWith('.astro'));
  assert.ok(paginas.length >= 5);
  for (const pagina of paginas) {
    const codigo = readFileSync(pagina, 'utf8');
    const guarda = codigo.indexOf('if (denied) return denied;');
    const renueva = codigo.indexOf('await renovarMarcaAdmin(Astro.request, Astro.response.headers, env);');
    assert.ok(guarda > 0 && renueva > guarda, `${pagina}: renueva tras la guarda`);
  }
});

test('ajustes: estado de este navegador, IP actual y vistas excluidas hoy (I-4 si falla)', async () => {
  const e = crearEntorno();
  conDispositivo(e);
  e.sqlite.prepare('INSERT INTO dueno_ips (ip, nota, creado_ts) VALUES (?, ?, 1)').run('198.51.100.7', 'casa');
  const cookie = `ctpv_dueno=${await firmarMarca(SECRETO, ID, Math.floor(e.reloj.ahora / 1000))}`;
  await e.enviar({ cookie });
  await e.enviar({ cookie });
  const peticion = new Request(`${ORIGEN}/admin/visitas/ajustes`, { headers: { cookie, 'cf-connecting-ip': '198.51.100.7' } });
  const datos = await cargarAjustes(peticion, e.db, SECRETO, e.reloj.ahora);
  assert.equal(datos.marca, 'activa');
  assert.equal(datos.idMarca, ID);
  assert.equal(datos.ipActual, '198.51.100.7');
  assert.equal(datos.ipExcluida, true);
  assert.deepEqual(datos.excluidasHoy, { ok: true, valor: 2 });
  assert.equal(datos.hoy, '2026-12-08');

  e.fallarSi('FROM eventos');
  const conFallo = await cargarAjustes(peticion, e.db, SECRETO, e.reloj.ahora);
  assert.deepEqual(conFallo.excluidasHoy, { ok: false });
  const sinBase = await cargarAjustes(peticion, undefined, SECRETO, e.reloj.ahora);
  assert.deepEqual([sinBase.dispositivos, sinBase.ips, sinBase.excluidasHoy], [{ ok: false }, { ok: false }, { ok: false }]);
  assert.equal(nombreSugerido('Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1'), 'iPhone · Safari');
});
