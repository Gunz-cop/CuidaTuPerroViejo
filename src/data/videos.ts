/**
 * Videos propios del sitio y sus datos estructurados (VideoObject).
 *
 * Cada video que se muestra en una página lleva aquí su ficha, y la plantilla
 * la escribe en el JSON-LD de esa página. `tests/video-schema.test.ts` falla si
 * un video no tiene ficha, si la duración no coincide con el archivo o si la
 * miniatura no es el `poster` del reproductor.
 *
 * Para un video nuevo:
 *  - `pagina`: ruta canónica donde se ve, sin barra final.
 *  - `nombre` y `descripcion`: únicos en el sitio, y dicen lo mismo que el pie
 *    visible. Si es ilustrativo o hecho con IA, se dice; nunca se presenta como
 *    grabación real ni como Luna o Dakota si no lo son.
 *  - `publicado`: cuándo salió en el sitio (la hora del merge a `main`), con
 *    zona horaria. No se cambia al editar el artículo.
 *  - `duracion`: segundos enteros, los mismos que dice el pie.
 *
 * Requisitos: https://developers.google.com/search/docs/appearance/structured-data/video
 */
export interface VideoPropio {
  pagina: string;
  archivo: string;
  miniatura: string;
  nombre: string;
  descripcion: string;
  publicado: string;
  duracion: number;
}

export const VIDEOS: VideoPropio[] = [
  {
    pagina: '/salud-perros-mayores/verrugas-perros-viejos',
    archivo: '/videos/blog/verrugas-perros-viejos/bultito-perro-mayor-que-hacer-v1.mp4',
    miniatura: '/images/blog/verrugas-perros-viejos/video-bultito-poster.webp',
    nombre: 'Qué hacer si a tu perro mayor le sale un bultito',
    descripcion: 'Ilustración animada hecha con IA, con voz y subtítulos: no se lo quites ni dejes que se lo muerda, sácale una foto y llévalo al veterinario. La perra es un dibujo.',
    publicado: '2026-12-25T17:52:54-06:00',
    duracion: 16,
  },
  {
    pagina: '/salud-perros-mayores/por-que-tiembla-mi-perro-viejo',
    archivo: '/videos/blog/por-que-tiembla-mi-perro-viejo/luna-tiembla-comiendo.mp4',
    miniatura: '/images/blog/por-que-tiembla-mi-perro-viejo/luna-tiembla-comiendo-poster.webp',
    nombre: 'A Luna, beagle de 11 años, le tiemblan las patas traseras mientras come',
    descripcion: 'Video real de Luna comiendo de pie el 30 de noviembre de 2026, sin sonido: primero de lado y después de cerca, las patas traseras.',
    publicado: '2026-11-30T11:07:20-06:00',
    duracion: 28,
  },
  {
    pagina: '/salud-perros-mayores/por-que-tiembla-mi-perro-viejo',
    archivo: '/videos/blog/por-que-tiembla-mi-perro-viejo/tiembla-dormido-observar-v1.mp4',
    miniatura: '/images/blog/por-que-tiembla-mi-perro-viejo/video-dormido-observar-poster.webp',
    nombre: 'Qué observar si tu perro tiembla dormido',
    descripcion: 'Video ilustrativo con voz: qué parte se mueve, cuánto dura, cómo despierta tu perro después y cuándo consultar pronto con el veterinario. Las escenas están generadas con IA.',
    publicado: '2026-11-30T11:07:20-06:00',
    duracion: 31,
  },
  {
    pagina: '/salud-perros-mayores/por-que-tiembla-mi-perro-viejo',
    archivo: '/videos/blog/por-que-tiembla-mi-perro-viejo/tiembla-como-grabar-v1.mp4',
    miniatura: '/images/blog/por-que-tiembla-mi-perro-viejo/video-como-grabar-poster.webp',
    nombre: 'Cómo grabar a tu perro si tiembla para mostrárselo al veterinario',
    descripcion: 'Video ilustrativo con voz: graba en horizontal y con el cuerpo entero, acércate a la parte que tiembla y anota cuándo pasó y qué lo detuvo. Las escenas están generadas con IA.',
    publicado: '2026-11-30T11:07:20-06:00',
    duracion: 35,
  },
  {
    pagina: '/alimentacion-perros-senior/los-perros-pueden-comer-huevo',
    archivo: '/videos/blog/los-perros-pueden-comer-huevo/huevo-al-agua-paso-a-paso-v1.mp4',
    miniatura: '/images/blog/los-perros-pueden-comer-huevo/video-huevo-al-agua-poster.webp',
    nombre: 'Huevo cocido al agua para las croquetas de tu perro, paso a paso',
    descripcion: 'Video real grabado en casa con Luna y Dakota: cómo cocer el huevo en una sartén con agua, sin aceite ni sal, desmenuzarlo y mezclarlo tibio con las croquetas. Solo la voz está generada con IA.',
    publicado: '2026-12-11T12:16:41-06:00',
    duracion: 55,
  },
  {
    pagina: '/movilidad-dolor-perros-mayores/perro-viejo-se-cree-cachorro',
    archivo: '/videos/blog/perro-viejo-se-cree-cachorro/reverencia-musculo-v2.mp4',
    miniatura: '/images/blog/perro-viejo-se-cree-cachorro/video-musculo-poster-v2.webp',
    nombre: 'Dónde suele notarse primero la pérdida de músculo en un perro mayor',
    descripcion: 'Animación ilustrativa sin sonido: una beagle mayor, a medio echarse, sueña con un cachorro que salta. El resaltado marca los músculos a ambos lados de la columna y, más tenue, la cadera y los muslos.',
    publicado: '2026-11-18T11:42:48-06:00',
    duracion: 8,
  },
  {
    pagina: '/higiene-hogar-perros-senior/incontinencia-urinaria-perros-mayores',
    archivo: '/images/blog/incontinencia-urinaria-perros-mayores/tutorial-descanso-seco-imagineart-v1.mp4',
    miniatura: '/images/blog/incontinencia-urinaria-perros-mayores/tutorial-poster-imagineart-v1.webp',
    nombre: 'Cómo preparar una cama fácil de mantener seca para tu perro mayor',
    descripcion: 'Tutorial sin sonido: protege el colchón, extiende la superficie lavable sin pliegues y revisa la humedad después de cada escape. Video ilustrativo generado con IA.',
    publicado: '2026-11-17T09:27:23-06:00',
    duracion: 18,
  },
  {
    pagina: '/movilidad-dolor-perros-mayores',
    archivo: '/images/pilares/movilidad-dolor-perros-mayores/collie-paseo-imagineart-v1.mp4',
    miniatura: '/images/pilares/movilidad-dolor-perros-mayores/collie-paseo-poster-v1.webp',
    nombre: 'Una pausa en el paseo: deja que tu perro mayor marque el ritmo',
    descripcion: 'Clip ilustrativo sin sonido, generado con IA: un perro camina por un sendero y se detiene. En el paseo, que pare, olfatee y continúe si está cómodo.',
    publicado: '2026-11-17T10:44:15-06:00',
    duracion: 6,
  },
  {
    pagina: '/asistente-ia',
    archivo: '/videos/asistente-ia/historieta-asistente-v1.mp4',
    miniatura: '/videos/asistente-ia/historieta-asistente-poster-v1.webp',
    nombre: 'Cómo usar el asistente con IA para perros mayores',
    descripcion: 'Historieta narrada, con Luna y Dakota como personajes: qué escribirle al asistente, qué te responde y cuándo llamar al veterinario. Ilustraciones y voz generadas con IA.',
    publicado: '2026-12-19T02:10:37-06:00',
    duracion: 20,
  },
];

/** Videos de un vendedor: no son nuestros y no se declaran como propios. */
export const VIDEOS_AJENOS = ['/images/blog/cama-ortopedica/hicarer-demostracion.mp4'];

/**
 * Videos de nuestro canal de YouTube. El archivo no está en `public/`: la página
 * muestra la portada (propia) y `VideoYoutube.astro` carga el reproductor solo al
 * pulsarla. Aquí `publicado` es la fecha en que salió en YouTube.
 */
export interface VideoYoutube extends Omit<VideoPropio, 'archivo'> {
  youtubeId: string;
}

export const VIDEOS_YOUTUBE: VideoYoutube[] = [
  {
    pagina: '/herramientas/calculadora-edad-perro',
    youtubeId: 'VejqEACOhho',
    miniatura: '/images/herramientas/calculadora-edad-perro-video-portada.webp',
    nombre: '¿Cuántos años tiene tu perro en edad humana? No multipliques por 7',
    descripcion: 'Animación hecha con IA e inspirada en Luna, nuestra beagle: a cuántos años humanos equivalen el primer y el segundo año de un perro, y por qué a los 10 años depende de su tamaño.',
    publicado: '2027-01-02T00:16:47Z',
    duracion: 30,
  },
];

/** Reproductor de YouTube en su modo de privacidad mejorada. */
export const reproductorYoutube = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;

/** Nodos VideoObject de una página: primero los propios, en el orden de `VIDEOS`, y luego los de YouTube. */
export function videosDePagina(pagina: string, site: URL | string = 'https://cuidatuperroviejo.com/') {
  const absoluta = (ruta: string) => new URL(ruta, site).href;
  const comun = (video: Omit<VideoPropio, 'archivo'>, id: string) => ({
    '@type': 'VideoObject',
    '@id': `${absoluta(pagina)}#video-${id}`,
    name: video.nombre,
    description: video.descripcion,
    thumbnailUrl: [absoluta(video.miniatura)],
    uploadDate: video.publicado,
    duration: `PT${video.duracion}S`,
    creator: { '@type': 'Organization', name: 'Cuida tu Perro Viejo', url: absoluta('/') },
  });
  return [
    ...VIDEOS.filter((video) => video.pagina === pagina).map((video) => ({
      ...comun(video, video.archivo.split('/').pop()!.replace(/\.\w+$/, '')),
      contentUrl: absoluta(video.archivo),
    })),
    ...VIDEOS_YOUTUBE.filter((video) => video.pagina === pagina).map((video) => ({
      ...comun(video, video.youtubeId),
      embedUrl: reproductorYoutube(video.youtubeId),
    })),
  ];
}
