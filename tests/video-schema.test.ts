// Datos estructurados de los videos (src/data/videos.ts).
//
// Cada video propio que sale en una página lleva su VideoObject. La primera
// parte revisa el registro contra los archivos de public/; la segunda, el HTML
// compilado, y el CI la exige con CTPV_REQUIERE_DIST=1.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import { parse } from 'parse5';
import { VIDEOS, VIDEOS_AJENOS, videosDePagina } from '../src/data/videos';

const SITE = 'https://cuidatuperroviejo.com';
const AYUDA = 'añade su ficha en src/data/videos.ts (o a VIDEOS_AJENOS si es de un vendedor)';

const archivosDe = (dir: string, extension: RegExp): string[] => readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? archivosDe(join(dir, e.name), extension) : extension.test(e.name) ? [join(dir, e.name)] : []));

/** Duración en segundos, leída de la cabecera `mvhd` del MP4. */
function duracionMp4(ruta: string): number {
  const bytes = readFileSync(ruta);
  const buscar = (nombre: string, desde: number, hasta: number): [number, number] => {
    for (let pos = desde; pos + 8 <= hasta;) {
      let tamano = bytes.readUInt32BE(pos);
      let cabecera = 8;
      if (tamano === 1) { tamano = Number(bytes.readBigUInt64BE(pos + 8)); cabecera = 16; }
      if (tamano === 0) tamano = hasta - pos;
      assert.ok(tamano >= cabecera, `${ruta}: MP4 dañado`);
      if (bytes.toString('latin1', pos + 4, pos + 8) === nombre) return [pos + cabecera, pos + tamano];
      pos += tamano;
    }
    throw new Error(`${ruta}: no tiene «${nombre}»; el video debe ser MP4`);
  };
  const [inicio] = buscar('mvhd', ...buscar('moov', 0, bytes.length));
  return bytes[inicio] === 1
    ? Number(bytes.readBigUInt64BE(inicio + 24)) / bytes.readUInt32BE(inicio + 20)
    : bytes.readUInt32BE(inicio + 16) / bytes.readUInt32BE(inicio + 12);
}

test('todo video de public/ tiene ficha o está marcado como ajeno', () => {
  const enPublic = archivosDe('public', /\.(mp4|webm|mov|m4v|ogv)$/i).map((ruta) => `/${relative('public', ruta).replaceAll('\\', '/')}`);
  const conocidos = new Set([...VIDEOS.map((v) => v.archivo), ...VIDEOS_AJENOS]);
  for (const ruta of enPublic) assert.ok(conocidos.has(ruta), `${ruta} no tiene datos estructurados: ${AYUDA}`);
  for (const ruta of conocidos) assert.ok(enPublic.includes(ruta), `${ruta} está en src/data/videos.ts pero no en public/`);
});

test('cada ficha está completa y coincide con su archivo', () => {
  for (const video of VIDEOS) {
    assert.ok(video.nombre.trim() && video.descripcion.trim(), `${video.archivo}: faltan nombre o descripción`);
    assert.match(video.publicado, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/, `${video.archivo}: la fecha necesita hora y zona horaria`);
    assert.ok(!Number.isNaN(Date.parse(video.publicado)), `${video.archivo}: fecha imposible`);
    assert.ok(existsSync(join('public', video.miniatura)), `${video.archivo}: no existe la miniatura ${video.miniatura}`);
    const real = duracionMp4(join('public', video.archivo));
    assert.ok(Number.isInteger(video.duracion) && Math.abs(video.duracion - real) < 1, `${video.archivo}: dura ${real.toFixed(1)} s y la ficha dice ${video.duracion}`);
  }
  for (const campo of ['nombre', 'descripcion', 'archivo'] as const) {
    assert.equal(new Set(VIDEOS.map((v) => v[campo])).size, VIDEOS.length, `hay un «${campo}» repetido`);
  }
});

test('el VideoObject lleva los campos que pide Google, con URLs absolutas', () => {
  for (const video of VIDEOS) {
    const nodo = videosDePagina(video.pagina).find((n) => n.contentUrl === `${SITE}${video.archivo}`);
    assert.ok(nodo, video.archivo);
    assert.equal(nodo['@type'], 'VideoObject');
    assert.equal(nodo.name, video.nombre);
    assert.deepEqual(nodo.thumbnailUrl, [`${SITE}${video.miniatura}`]);
    assert.equal(nodo.uploadDate, video.publicado);
    assert.equal(nodo.duration, `PT${video.duracion}S`);
  }
});

// ── HTML compilado ──────────────────────────────────────────────────────────

type Nodo = { tagName?: string; attrs?: { name: string; value: string }[]; childNodes?: Nodo[]; value?: string };
const buscarTodos = (nodo: Nodo, tag: string): Nodo[] => [
  ...(nodo.tagName === tag ? [nodo] : []),
  ...(nodo.childNodes ?? []).flatMap((hijo) => buscarTodos(hijo, tag)),
];
const atributo = (nodo: Nodo, nombre: string) => nodo.attrs?.find((a) => a.name === nombre)?.value;

/** Pares «video | miniatura» que se ven en la página y los que declara su JSON-LD. */
function videosDelHtml(html: string) {
  const documento = parse(html) as unknown as Nodo;
  const visibles = buscarTodos(documento, 'video').map((video) => {
    const src = atributo(video, 'src') ?? atributo(buscarTodos(video, 'source')[0] ?? {}, 'src');
    return { src: src ?? '', poster: atributo(video, 'poster') ?? '' };
  });
  const declarados = buscarTodos(documento, 'script')
    .filter((s) => atributo(s, 'type') === 'application/ld+json')
    .map((s) => JSON.parse(s.childNodes?.[0]?.value ?? ''))
    .flatMap((dato) => dato['@graph'] ?? [dato])
    .filter((dato) => dato['@type'] === 'VideoObject');
  return { visibles, declarados };
}

function comprobarHtml(html: string, pagina: string) {
  const { visibles, declarados } = videosDelHtml(html);
  const propios = visibles.filter((v) => !VIDEOS_AJENOS.includes(v.src));
  assert.deepEqual(
    declarados.map((d) => `${d.contentUrl} | ${d.thumbnailUrl[0]}`).sort(),
    propios.map((v) => `${SITE}${v.src} | ${SITE}${v.poster}`).sort(),
    `${pagina}: los videos que se ven y los del JSON-LD no coinciden; ${AYUDA}`,
  );
  return declarados.length;
}

test('la comprobación detecta un video sin datos estructurados', () => {
  const html = '<video poster="/p.webp"><source src="/videos/nuevo.mp4"></video>';
  assert.throws(() => comprobarHtml(html, 'ejemplo'), /src\/data\/videos\.ts/);
  assert.equal(comprobarHtml(`<video><source src="${VIDEOS_AJENOS[0]}"></video>`, 'vendedor'), 0);
});

const dist = 'dist/client';
const requiereDist = process.env.CTPV_REQUIERE_DIST === '1';
test('en dist/, cada video propio visible tiene su VideoObject y ninguno sobra', { skip: !existsSync(dist) && !requiereDist && 'sin dist/client (ejecuta astro build)' }, () => {
  assert.ok(existsSync(dist), 'CTPV_REQUIERE_DIST=1 y no hay dist/client: compila antes de este paso');
  let total = 0;
  for (const archivo of archivosDe(dist, /\.html$/)) total += comprobarHtml(readFileSync(archivo, 'utf8'), relative(dist, archivo));
  assert.equal(total, VIDEOS.length, 'hay fichas cuya página no muestra el video');
});
