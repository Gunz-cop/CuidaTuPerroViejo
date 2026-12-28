// Mejoras progresivas. El servidor entrega las cifras, enlaces, gráficos y tablas.
const dialogo = document.querySelector('dialog')!;
const contenido = dialogo.querySelector<HTMLElement>('.contenido-dialog')!;
/** Teléfono: ahí el gráfico ampliado se ve siempre apaisado (los mismos límites que en panel-visitas.css). */
const telefono = matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 500px)');
const elementos = (s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(s));
function abrir(titulo: string, nodo: HTMLElement, amplio = false) {
  const origen = document.activeElement;
  const sitio = document.createComment('posición');
  nodo.parentNode!.insertBefore(sitio, nodo);
  contenido.appendChild(nodo);
  dialogo.classList.toggle('amplio', amplio);
  dialogo.querySelector('strong')!.textContent = titulo;
  dialogo.showModal();
  dialogo.addEventListener(
    'close',
    () => {
      sitio.replaceWith(nodo);
      if (origen instanceof HTMLElement) origen.focus({ preventScroll: true });
    },
    { once: true },
  );
}
dialogo.querySelector('button')!.onclick = () => dialogo.close();
for (const b of elementos('[data-detail]')) {
  b.hidden = false;
  b.onclick = () => {
    const tarjeta = b.closest<HTMLElement>('[data-card]')!;
    const copia = tarjeta.cloneNode(true) as HTMLElement;
    copia.querySelector('button')?.remove();
    copia.querySelector('h3')?.removeAttribute('id');
    copia.removeAttribute('aria-labelledby');
    b.parentNode!.insertBefore(copia, b.nextSibling);
    abrir(tarjeta.dataset.card!, copia);
    dialogo.addEventListener('close', () => copia.remove(), { once: true });
  };
}
/** «fecha · cifra · detalles»: la cifra destaca y las variaciones llevan flecha y color. */
function pintarSalida(salida: HTMLElement, texto: string) {
  salida.replaceChildren(
    ...texto.split(' · ').flatMap((parte, i) => {
      const el = document.createElement(i === 1 ? 'b' : 'span');
      const sube = /^\+\d/.test(parte);
      const baja = /^−\d/.test(parte);
      el.textContent = (sube ? '↗ ' : baja ? '↘ ' : '') + parte;
      if (sube || baja) el.className = sube ? 'sube' : 'baja';
      return i ? [' ', el] : [el];
    }),
  );
}
for (const el of elementos('[data-tools]')) el.hidden = false;
for (const visor of elementos('[data-chart]')) {
  const area = visor.querySelector<HTMLElement>('.grafico')!;
  const svg = area.querySelector('svg')!;
  const puntos = Array.from(svg.querySelectorAll<SVGRectElement>('[data-punto]'));
  if (!puntos.length) continue;
  const zoom = visor.querySelector('select')!;
  const diario = svg.querySelector('pattern')?.id === 'dias';
  const salida = visor.querySelector('output')!;
  const ultimo = puntos.length - 1;
  let indice = ultimo;
  let paso = 0;
  const fin = visor.querySelector<HTMLElement>('[data-end]')!;
  const eje = document.createElementNS(svg.namespaceURI, 'svg') as SVGSVGElement;
  eje.setAttribute('viewBox', '0 0 44 292');
  eje.setAttribute('preserveAspectRatio', 'none');
  eje.setAttribute('aria-hidden', 'true');
  eje.classList.add('fijo');
  svg.querySelectorAll('text.eje:not([text-anchor="middle"])').forEach((t) => eje.appendChild(t.cloneNode(true)));
  svg.setAttribute('preserveAspectRatio', 'none');
  area.parentNode!.insertBefore(eje, area);
  function elegir(i: number, mover = false) {
    puntos[indice].classList.remove('activo');
    indice = Math.max(0, Math.min(ultimo, i));
    const punto = puntos[indice];
    punto.classList.add('activo');
    pintarSalida(salida, punto.textContent ?? '');
    if (mover) {
      // Medidas propias del gráfico, no de la pantalla: ampliado en el teléfono está girado.
      // El área va de derecha a izquierda, así que su posición 0 es el final.
      const centro = 44 + paso * (indice + 0.5);
      area.scrollLeft = centro - area.clientWidth / 2 - 22 - (area.scrollWidth - area.clientWidth);
    }
  }
  // El SVG del servidor puede venir rotado. Recuperar el centro real antes de medir.
  const cifras = Array.from(svg.querySelectorAll<SVGTextElement>('text.valor'));
  for (const t of cifras) {
    if (t.dataset.centro) t.setAttribute('x', t.dataset.centro);
    t.removeAttribute('transform');
  }
  const alturas = cifras.map((t) => Number(t.getAttribute('y')));
  const medias = cifras.map((t) => (t.dataset.media ? Number(t.dataset.media) : null));
  /** Altura de una cifra girada: si la línea de la media la cruzaría, sube justo por encima. */
  function alturaGirada(i: number, fy: number) {
    const m = medias[i];
    if (m === null) return alturas[i];
    // La línea llega inclinada: contar también su altura en los bordes de la cifra.
    const cruces = [m, ...[medias[i - 1], medias[i + 1]].map((v) => (v == null ? m : m + (v - m) * 0.4))];
    const alta = Math.min(...cruces);
    const fin = alturas[i] - cifras[i].getComputedTextLength() * fy;
    return Math.max(...cruces) > fin - 3 * fy && alta < alturas[i] + 3 * fy ? Math.min(alturas[i], alta - 3 * fy) : alturas[i];
  }
  function escala() {
    // Ampliado en el teléfono cabe el período entero, hasta 90 días, sin deslizar.
    const entero = telefono.matches && dialogo.contains(visor);
    const visibles = Math.min(puntos.length, Number(zoom.value));
    const minimo = diario
      ? Number(zoom.value) <= 7
        ? 38
        : Number(zoom.value) <= 14
          ? 25
          : Number(zoom.value) <= 30
            ? 18
            : 12
      : 68;
    // Ajustar un número entero de barras para que el eje no corte la primera cifra.
    const disponible = Math.max(1, area.clientWidth - 44);
    const caben = Math.max(1, Math.floor(disponible / (entero ? 6 : Math.max(17, minimo - 1))));
    paso = disponible / Math.min(visibles, caben);
    const w = 44 + paso * puntos.length;
    // Dejar exactamente 44 px para el eje incluso al comprimir 90 columnas.
    const base = Number(svg.getAttribute('width')) - 44;
    const margen = (44 * base) / (w - 44);
    svg.style.width = w + 'px';
    const alto = svg.clientHeight || 292;
    const factor = (base + margen) / w;
    // Con columnas muy estrechas, la cifra girada se ajusta a su columna para no pisar la de al lado.
    const letra = Math.min(11, Math.max(8, paso * 1.12));
    for (const t of cifras) {
      t.style.fontSize = letra + 'px';
      t.style.strokeWidth = letra < 11 ? '2' : '';
    }
    const largo = Math.max(0, ...cifras.map((t) => t.getComputedTextLength()));
    const vertical = largo + 5 > paso;
    // Reservar espacio sobre la barra más alta y mantener la misma escala en el eje fijo.
    const reserva = vertical ? largo + 9 : 18;
    const extra = Math.max(0, (292 * reserva - 18 * alto) / Math.max(1, alto - reserva));
    const fy = (292 + extra) / alto;
    svg.setAttribute('viewBox', [44 - margen, -extra, base + margen, 292 + extra].join(' '));
    eje.setAttribute('viewBox', [0, -extra, 44, 292 + extra].join(' '));
    eje.style.height = alto + 'px';
    for (const texto of eje.querySelectorAll('text')) {
      texto.style.transformOrigin = '0px ' + texto.getAttribute('y') + 'px';
      texto.style.transform = 'scaleY(' + fy + ')';
    }
    svg.querySelectorAll('circle').forEach((p) => {
      p.style.transformOrigin = p.getAttribute('cx') + 'px ' + p.getAttribute('cy') + 'px';
      p.style.transform = 'scale(' + factor + ',' + fy + ')';
    });
    cifras.forEach((t, i) => t.setAttribute('y', String(vertical ? alturaGirada(i, fy) : alturas[i])));
    svg.querySelectorAll('text').forEach((t) => {
      const x = Number(t.getAttribute('x'));
      if (t.classList.contains('valor')) {
        t.setAttribute('text-anchor', vertical ? 'start' : 'middle');
        t.style.transformOrigin = x + 'px ' + t.getAttribute('y') + 'px';
        t.style.transform = `scale(${factor}, ${fy})` + (vertical ? ` translateX(${letra * 0.32}px) rotate(-90deg)` : '');
        return;
      }
      if (t.getAttribute('text-anchor') === 'end') {
        t.style.visibility = 'hidden';
        return;
      }
      t.style.transformOrigin = x + 'px ' + t.getAttribute('y') + 'px';
      // Las iniciales del día solo caben a partir de unos 11 px; las fechas de los lunes siguen.
      if (t.classList.contains('inicial')) t.style.visibility = paso < 11 ? 'hidden' : '';
      const rotulo = t.classList.contains('eje') && !t.classList.contains('inicial');
      const px = (x - 44) / factor;
      const dx = rotulo ? Math.max(24 - px, Math.min(0, w - 44 - px - 24)) : 0;
      t.style.transform = 'translateX(' + dx * factor + 'px) scale(' + factor + ',' + fy + ')';
    });
    // Con el período entero comprimido, dos fechas pueden pisarse en los extremos: queda la más reciente.
    let siguiente = Infinity;
    for (const t of Array.from(svg.querySelectorAll<SVGTextElement>('text.eje[text-anchor="middle"]:not(.inicial)')).reverse()) {
      const px = (Number(t.getAttribute('x')) - 44) / factor;
      const centro = Math.max(24, Math.min(w - 44 - 24, px));
      const cabe = !entero || siguiente - centro >= 36;
      t.style.visibility = cabe ? '' : 'hidden';
      if (cabe) siguiente = centro;
    }
    fin.hidden = entero && area.scrollWidth <= area.clientWidth + 1;
    elegir(indice, true);
  }
  for (const option of zoom.options) {
    option.disabled =
      Number(option.value) > puntos.length &&
      option.index > 0 &&
      Number(zoom.options[option.index - 1].value) >= puntos.length;
  }
  zoom.value = diario ? (innerWidth <= 760 ? '7' : '30') : innerWidth <= 760 ? '3' : '12';
  if (zoom.selectedOptions[0].disabled)
    zoom.value = Array.from(zoom.options)
      .filter((o) => !o.disabled)
      .at(-1)!.value;
  zoom.onchange = escala;
  new ResizeObserver(escala).observe(area);
  area.onkeydown = (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    elegir(e.key === 'Home' ? 0 : e.key === 'End' ? ultimo : indice + (e.key === 'ArrowLeft' ? -1 : 1), true);
  };
  puntos.forEach((p, i) => {
    p.onclick = () => elegir(i);
    p.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') elegir(i);
    };
  });
  fin.onclick = () => elegir(ultimo, true);
  const media = visor.querySelector<HTMLInputElement>('[data-mean]');
  if (media) media.onchange = () => area.classList.toggle('sin-media', !media.checked);
  const ampliar = visor.querySelector<HTMLButtonElement>('[data-expand]')!;
  ampliar.hidden = false;
  ampliar.onclick = () => {
    const previo = zoom.value;
    abrir(visor.querySelector('h3')!.innerText, visor, true);
    if (telefono.matches) {
      zoom.value = Array.from(zoom.options)
        .filter((o) => !o.disabled)
        .at(-1)!.value;
      dialogo.addEventListener(
        'close',
        () => {
          zoom.value = previo;
          escala();
        },
        { once: true },
      );
    }
    escala();
  };
  escala();
}
function csv(tabla: HTMLTableElement, nombre: string) {
  const lineas = Array.from(tabla.rows)
    .filter((r) => !r.hidden)
    .map((r) =>
      Array.from(r.cells)
        .map((c) => {
          const texto = ((c.dataset.exporta ?? c.innerText) + (c.querySelector('a') ? ' ' + c.querySelector('a')!.pathname : ''))
            .trim()
            .replace(/\s+/g, ' ');
          const seguro = /^[=+@\-]/.test(texto) ? "'" + texto : texto;
          return '"' + seguro.replaceAll('"', '""') + '"';
        })
        .join(','),
    );
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff' + lineas.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  link.download = nombre + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
for (const tabla of document.querySelectorAll('table')) {
  const nombre =
    tabla.closest('details')?.querySelector('summary')?.textContent ||
    tabla.closest('section')!.querySelector('h3,h2')!.textContent!;
  const controles = document.createElement('div');
  controles.className = 'filtros';
  controles.hidden = true;
  const buscar = document.createElement('input');
  buscar.type = 'search';
  buscar.placeholder = 'Buscar en la tabla';
  buscar.setAttribute('aria-label', 'Buscar en ' + nombre);
  const filas = Array.from(tabla.tBodies[0].rows);
  const mensaje = document.createElement('span');
  mensaje.role = 'status';
  buscar.oninput = () => {
    for (const f of filas)
      f.hidden = !(f.textContent + ' ' + (f.querySelector('a')?.pathname ?? ''))
        .toLowerCase()
        .includes(buscar.value.toLowerCase().trim());
    mensaje.textContent = buscar.value ? filas.filter((f) => !f.hidden).length + ' resultados' : '';
  };
  const boton = document.createElement('button');
  boton.textContent = '↓ CSV';
  boton.dataset.csv = '';
  boton.setAttribute('aria-label', 'Exportar ' + nombre + ' a CSV');
  boton.onclick = () => csv(tabla, nombre);
  const acciones = document.createElement('div');
  acciones.className = 'acciones';
  // En una tabla que se lee de un vistazo, el buscador solo estorba.
  if (filas.length > 7) {
    const lupa = document.createElement('button');
    lupa.dataset.buscar = '';
    lupa.setAttribute('aria-label', 'Buscar en ' + nombre);
    lupa.setAttribute('aria-expanded', 'false');
    lupa.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
    lupa.onclick = () => {
      controles.hidden = !controles.hidden;
      lupa.setAttribute('aria-expanded', String(!controles.hidden));
      if (controles.hidden) {
        // Cerrar el buscador nunca deja filas ocultas sin que se note.
        buscar.value = '';
        buscar.dispatchEvent(new Event('input'));
      } else buscar.focus();
    };
    acciones.appendChild(lupa);
  }
  acciones.appendChild(boton);
  for (const el of [buscar, mensaje]) controles.appendChild(el);
  const contenedor = tabla.closest('.con-anillo') || tabla.closest('.tabla') || tabla;
  const cabecera = tabla.closest('.lista')?.querySelector('.cab-lista');
  if (cabecera) cabecera.appendChild(acciones);
  else contenedor.parentNode!.insertBefore(acciones, contenedor);
  contenedor.parentNode!.insertBefore(controles, contenedor);
  const orden = new Intl.Collator('es', { numeric: true });
  Array.from(tabla.tHead!.rows[0].cells).forEach((th, i) => {
    const b = document.createElement('button');
    b.textContent = th.textContent;
    const valor = (f: HTMLTableRowElement) => f.cells[i]?.dataset.number ?? f.cells[i]?.innerText.trim() ?? '';
    b.onclick = () => {
      const asc = th.ariaSort !== 'ascending';
      for (const c of tabla.tHead!.rows[0].cells) c.removeAttribute('aria-sort');
      th.ariaSort = asc ? 'ascending' : 'descending';
      filas.sort((a, b) => orden.compare(valor(a), valor(b)) * (asc ? 1 : -1));
      for (const fila of filas) tabla.tBodies[0].appendChild(fila);
    };
    th.replaceChildren(b);
  });
}
// Listas hermanas en pestañas. Sin JavaScript se ven todas, una debajo de otra.
elementos('[data-tabs]').forEach((grupo, g) => {
  const paneles = Array.from(grupo.children) as HTMLElement[];
  const barra = document.createElement('div');
  barra.className = 'pestanas';
  barra.setAttribute('role', 'tablist');
  barra.setAttribute('aria-label', grupo.dataset.tabs!);
  const botones = paneles.map((panel, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = `pestana-${g}-${i}`;
    b.textContent = panel.querySelector('h3')!.textContent;
    b.setAttribute('role', 'tab');
    panel.id = `panel-${g}-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', b.id);
    panel.removeAttribute('aria-label');
    b.setAttribute('aria-controls', panel.id);
    b.onclick = () => activar(i);
    barra.appendChild(b);
    return b;
  });
  const activar = (i: number) => {
    paneles.forEach((panel, k) => (panel.hidden = k !== i));
    botones.forEach((b, k) => {
      b.setAttribute('aria-selected', String(k === i));
      b.tabIndex = k === i ? 0 : -1;
    });
  };
  barra.onkeydown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = (botones.indexOf(document.activeElement as HTMLButtonElement) + (e.key === 'ArrowRight' ? 1 : -1) + botones.length) % botones.length;
    activar(i);
    botones[i].focus();
  };
  activar(0);
  grupo.insertBefore(barra, grupo.firstChild);
});
const refresco = Array.from(document.getElementsByTagName('select')).find((s) => s.id === 'refresh')!;
let timer = 0;
function programar() {
  clearTimeout(timer);
  if (!Number(refresco.value)) return;
  timer = window.setTimeout(
    () => {
      if (
        document.hidden ||
        dialogo.open ||
        document.querySelector('details[open],input:focus,select:focus,input[type=search]:not(:placeholder-shown)')
      )
        programar();
      else location.reload();
    },
    Number(refresco.value) * 60000,
  );
}
try {
  refresco.value = sessionStorage.getItem('panel-minutos') || '0';
} catch {}
refresco.onchange = () => {
  try {
    sessionStorage.setItem('panel-minutos', refresco.value);
  } catch {}
  programar();
};
programar();
export {};
