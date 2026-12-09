# Capturas · fase 2 (PR A, núcleo)

Aviso de cookies propio a 390 px y en escritorio, en claro y oscuro (SDD 1.1.3 §9.2; criterio 6 del relevo).

- Se tomaron con `scripts/visitas/verificar-aviso.mjs` en Chromium, contra `astro preview` de una compilación hecha con una **copia local** de `src/lib/visitas/config.ts` con `AVISO_MODO = 'propio'`, que no se sube. Lo que se fusiona tiene `AVISO_MODO = null`: el aviso no llega al HTML.
- Sin datos de audiencia (I-7): son la portada pública con el aviso recién mostrado.
- Tráfico a terceros bloqueado (anuncios incluidos). Las imágenes van reducidas a 256 colores para pesar menos.
