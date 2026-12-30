/**
 * Mejoras de la portada (SDD §4). Sin este archivo el índice, los saltos y los
 * enlaces siguen funcionando con los controles nativos del navegador.
 */

/** «Expandir todos» / «Contraer todos»: sigue el estado real de los grupos. */
const initIndice = () => {
  const boton = document.querySelector<HTMLButtonElement>('[data-indice-todos]');
  const grupos = Array.from(document.querySelectorAll<HTMLDetailsElement>('#pilares details'));
  if (!boton || grupos.length === 0) return;

  const todosAbiertos = () => grupos.every((grupo) => grupo.open);
  const pintar = () => { boton.textContent = todosAbiertos() ? 'Contraer todos' : 'Expandir todos'; };

  boton.addEventListener('click', () => {
    const abrir = !todosAbiertos();
    grupos.forEach((grupo) => { grupo.open = abrir; });
    pintar();
  });
  // Los grupos abiertos viajan con la entrada del historial: al volver de leer un
  // artículo siguen abiertos y la posición que restaura el navegador es la buena.
  const guardados: unknown = history.state?.gruposAbiertos;
  if (Array.isArray(guardados)) guardados.forEach((i) => { if (grupos[i]) grupos[i].open = true; });
  grupos.forEach((grupo) => grupo.addEventListener('toggle', () => {
    pintar();
    const gruposAbiertos = grupos.flatMap(({ open }, i) => (open ? [i] : []));
    history.replaceState({ ...history.state, gruposAbiertos }, '');
  }));
  pintar();
  boton.hidden = false;
};

/** Lleva el foco al encabezado (o a la acción) del destino de un salto interno. */
const enfocarDestino = (hash: string) => {
  const id = hash.slice(1);
  if (!id) return;
  const destino = document.getElementById(id);
  const objetivo = destino?.matches('[data-destino]') ? destino : destino?.querySelector<HTMLElement>('[data-destino]');
  if (!objetivo) return;
  if (!(objetivo instanceof HTMLAnchorElement)) objetivo.tabIndex = -1;
  objetivo.focus({ preventScroll: true });
};

const initSaltos = () => {
  // El clic cubre también el caso de repetir el mismo salto, que no cambia el hash.
  document.addEventListener('click', (event) => {
    const enlace = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="#"]') : null;
    if (!enlace || enlace.origin !== location.origin || enlace.pathname !== location.pathname) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const { hash } = enlace;
    window.setTimeout(() => enfocarDestino(hash), 0);
  });
  window.addEventListener('hashchange', () => enfocarDestino(location.hash));
  // Al cargar, el navegador atiende el fragmento después de este módulo y quitaría el foco.
  if (location.hash) {
    const enfocar = () => window.setTimeout(() => enfocarDestino(location.hash), 0);
    if (document.readyState === 'complete') enfocar(); else window.addEventListener('load', enfocar, { once: true });
  }
};

initIndice();
initSaltos();
