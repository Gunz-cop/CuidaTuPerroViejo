/**
 * Selección editorial de la portada (docs/home-enero-2027, SDD §3).
 *
 * `HOME_READINGS` es una lista ordenada: el primer puesto es la lectura con
 * foto. `id` es el identificador del artículo en la colección (el nombre del
 * archivo, sin ruta ni extensión) y `rotulo` el texto corto que se lee en la
 * portada; el título del artículo no cambia.
 *
 * El build falla si un artículo no existe, no está publicado o es una
 * comparativa comercial. Antes de cambiar la selección, anota el motivo:
 *
 * - Cama ortopédica: 2 clics y 56 impresiones (18 sep – 17 dic 2026). Se
 *   destaca por su baja visibilidad y porque costaba encontrarla.
 * - Comida casera: 373 clics en el mismo periodo.
 * - Incontinencia urinaria: 138 clics en el mismo periodo.
 */
export interface HomeReading {
  id: string;
  rotulo: string;
  /** Foto 3:2 en /images/home, con variantes `-400` y `-800`. Solo se usa en el primer puesto. */
  foto?: { base: string; width: number; height: number };
}

export const HOME_READINGS: readonly HomeReading[] = [
  {
    id: 'cama-ortopedica-perros-mayores-displasia-artrosis',
    rotulo: 'Cómo elegir una cama ortopédica para tu perro',
    foto: { base: '/images/home/perro-senior-hero-cama-ortopedica', width: 1200, height: 800 },
  },
  { id: 'comida-casera-perros-mayores', rotulo: 'Comida casera para perros mayores' },
  { id: 'incontinencia-urinaria-perros-mayores', rotulo: 'Incontinencia urinaria en perros mayores' },
];

/** Comparativas con enlaces de afiliado: nunca van en la selección. Actualízala al publicar otra. */
export const COMERCIALES: readonly string[] = ['camas-entrada-baja-perro-mayor-comparativa'];
