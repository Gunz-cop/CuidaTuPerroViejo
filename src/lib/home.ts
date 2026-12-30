/**
 * Datos de la portada: catálogo, selección, novedades e índice por tema.
 * Funciones puras, sin `astro:content`, para poder probarlas (tests/home.test.ts).
 * Diseño: docs/home-enero-2027 (SDD §3 a §5).
 */
import type { HomeReading } from '../data/home-readings';

export interface HomeEntry {
  id: string;
  data: { title: string; pilar: string; status: string; datePublished: string; perros?: readonly string[] };
}

/** Los seis temas editoriales, en su orden fijo. `herramientas` no es un tema del índice. */
export const TEMAS = [
  { pilar: 'salud-perros-mayores', nombre: 'Salud', guia: 'Guía de salud', foto: 'tema-salud', alt: 'Luna, beagle de cara blanca, panza arriba y mirando a la cámara' },
  { pilar: 'alimentacion-perros-senior', nombre: 'Alimentación', guia: 'Guía de alimentación', foto: 'tema-alimentacion', alt: 'Dakota sentada espera mientras Luna come de su plato' },
  { pilar: 'movilidad-dolor-perros-mayores', nombre: 'Movilidad y dolor', guia: 'Guía de movilidad', foto: 'tema-movilidad', alt: 'Dakota echada en el piso, junto al sillón' },
  { pilar: 'salud-mental-emocional-perros', nombre: 'Salud mental y emocional', guia: 'Guía de salud emocional', foto: 'tema-mental', alt: 'Una mano acaricia la cabeza de Dakota, que cierra los ojos' },
  { pilar: 'higiene-hogar-perros-senior', nombre: 'Higiene y hogar', guia: 'Guía de higiene y hogar', foto: 'tema-hogar', alt: 'Luna y Dakota dormidas sobre una alfombra, vistas desde arriba' },
  { pilar: 'cuidados-paliativos-perros', nombre: 'Cuidados paliativos', guia: 'Guía de cuidados paliativos', foto: 'tema-paliativos', alt: 'Primer plano de Luna con la cabeza apoyada en la cama y Dakota dormida detrás' },
] as const;

export const nombreDeTema = (pilar: string): string =>
  TEMAS.find((tema) => tema.pilar === pilar)?.nombre ?? 'Herramientas';

export const hrefDe = (entry: HomeEntry): string => `/${entry.data.pilar}/${entry.id}`;

const estaPublicado = (entry: HomeEntry): boolean => entry.data.status === 'Publicado';

const DIA_MS = 86_400_000;
const FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;

const diaUtc = (fecha: string): number | null => {
  const partes = FECHA.exec(fecha);
  if (!partes) return null;
  const [anio, mes, dia] = partes.slice(1).map(Number) as [number, number, number];
  const valor = Date.UTC(anio, mes - 1, dia);
  return new Date(valor).toISOString().startsWith(fecha) ? valor : null;
};

/**
 * Artículos publicados, del más reciente al más antiguo; a igualdad de día, por
 * identificador. Una fecha inválida o futura detiene el build. Se admite un día
 * de margen porque quien publica y quien compila pueden estar en husos distintos.
 */
export function catalogo<T extends HomeEntry>(entries: readonly T[], ahora: Date = new Date()): T[] {
  const publicados = entries.filter(estaPublicado);
  for (const entry of publicados) {
    const dia = diaUtc(entry.data.datePublished);
    if (dia === null) throw new Error(`Portada: el artículo «${entry.id}» tiene una fecha de publicación inválida («${entry.data.datePublished}»).`);
    if (dia > ahora.getTime() + DIA_MS) throw new Error(`Portada: el artículo «${entry.id}» tiene una fecha de publicación futura («${entry.data.datePublished}»).`);
  }
  return publicados.sort((a, b) =>
    b.data.datePublished.localeCompare(a.data.datePublished) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Resuelve la selección editorial contra la colección completa. Falla con la entrada y el motivo. */
export function resolverLecturas<T extends HomeEntry>(
  entries: readonly T[],
  lecturas: readonly HomeReading[],
  comerciales: readonly string[],
): Array<HomeReading & { entry: T }> {
  return lecturas.map((lectura) => {
    const fallo = (motivo: string) => new Error(`Selección de la portada (src/data/home-readings.ts): «${lectura.id}» ${motivo}.`);
    const entry = entries.find((candidata) => candidata.id === lectura.id);
    if (!entry) throw fallo('no existe en la colección');
    if (!estaPublicado(entry)) throw fallo(`no está publicado (estado «${entry.data.status}»)`);
    if (comerciales.includes(lectura.id)) throw fallo('es una comparativa comercial');
    return { ...lectura, entry };
  });
}

/** Un grupo por tema, siempre los seis, aunque alguno quede sin artículos. */
export function indicePorTema<T extends HomeEntry>(ordenados: readonly T[]) {
  const grupos = TEMAS.map((tema) => ({
    ...tema,
    articulos: ordenados.filter((entry) => entry.data.pilar === tema.pilar),
  }));
  return { grupos, total: grupos.reduce((suma, grupo) => suma + grupo.articulos.length, 0) };
}

/** Criterio de /luna-y-dakota: publicado y con la experiencia de al menos una de las dos. */
export const cuentaConLasPerras = (entry: HomeEntry): boolean =>
  estaPublicado(entry) && (entry.data.perros?.length ?? 0) > 0;

export function enlaceLunaYDakota(total: number): string {
  if (total === 0) return 'Conoce a Luna y Dakota';
  if (total === 1) return 'La guía que escribimos con Luna y Dakota';
  return `Las ${total} guías que escribimos con Luna y Dakota`;
}

/* ------------------------------- Novedades ------------------------------- */

/** El bloque se ve hasta el día 60 incluido y desaparece el 61. */
export const DIAS_NOVEDADES = 60;

/**
 * Script en línea para <head>: marca <html data-novedades> antes del primer
 * pintado si la publicación más reciente sigue vigente en la fecha local de
 * quien visita. Mismo mecanismo que SEASON_SCRIPT, con atributo propio. Al
 * volver a la pestaña o restaurar la página, vuelve a calcularlo.
 */
export function novedadesScript(fechaMasReciente: string | undefined): string {
  const dia = fechaMasReciente === undefined ? null : diaUtc(fechaMasReciente);
  if (dia === null) return '';
  return `(function () {
  var publicado = ${dia};
  function revisar() {
    var hoy = new Date();
    var dias = Math.round((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - publicado) / ${DIA_MS});
    document.documentElement.toggleAttribute('data-novedades', dias <= ${DIAS_NOVEDADES});
  }
  revisar();
  addEventListener('pageshow', revisar);
  document.addEventListener('visibilitychange', revisar);
})();`;
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** «2026-12-25» → «25 dic 2026». */
export function fechaLegible(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number) as [number, number, number];
  return `${dia} ${MESES[mes - 1]} ${anio}`;
}

/** Años cumplidos en la fecha de compilación, para las fichas de Luna y Dakota. */
export function edadEnAnios(nacimiento: { anio: number; mes: number }, hoy: Date = new Date()): number {
  return hoy.getFullYear() - nacimiento.anio - (hoy.getMonth() + 1 < nacimiento.mes ? 1 : 0);
}
