// Temporadas del sitio (skins). Cada temporada es una capa encima del diseño
// base: no cambia el diseño, solo añade adornos que se activan por fecha.
//
// El sitio se compila como estático, así que la fecha se evalúa en el
// navegador del visitante con un script en línea en <head>: la skin se enciende
// y se apaga sola el día que toca, sin volver a desplegar. El script marca
// <html data-season="navidad"> antes del primer pintado, así no hay saltos.
//
// Para previsualizar fuera de fecha: ?temporada=navidad (o ?temporada=off para
// apagarla). La elección dura la pestaña (sessionStorage).
//
// Documentación: docs/temporadas/README.md

/** Ventanas inclusivas. `to` anterior a `from` cruza el año nuevo. */
export const SEASONS = [
  { id: 'navidad', from: { month: 12, day: 1 }, to: { month: 1, day: 6 } },
];

/** Devuelve el id de la temporada activa en `date`, o null. */
export function activeSeason(date = new Date(), seasons = SEASONS) {
  const value = (date.getMonth() + 1) * 100 + date.getDate();
  for (const season of seasons) {
    const from = season.from.month * 100 + season.from.day;
    const to = season.to.month * 100 + season.to.day;
    const inside = from <= to ? value >= from && value <= to : value >= from || value <= to;
    if (inside) return season.id;
  }
  return null;
}

export const SEASON_SCRIPT = `(function () {
  try {
    var seasons = ${JSON.stringify(SEASONS)};
    var ids = seasons.map(function (s) { return s.id; });
    var param = new URLSearchParams(location.search).get('temporada');
    if (param && (param === 'off' || ids.indexOf(param) !== -1)) sessionStorage.setItem('temporada', param);
    var forced = sessionStorage.getItem('temporada');
    var active = null;
    if (forced) {
      active = forced === 'off' ? null : forced;
    } else {
      var now = new Date();
      var value = (now.getMonth() + 1) * 100 + now.getDate();
      for (var i = 0; i < seasons.length; i++) {
        var from = seasons[i].from.month * 100 + seasons[i].from.day;
        var to = seasons[i].to.month * 100 + seasons[i].to.day;
        if (from <= to ? value >= from && value <= to : value >= from || value <= to) { active = seasons[i].id; break; }
      }
    }
    if (active) document.documentElement.setAttribute('data-season', active);
  } catch (e) {}
})();`;
