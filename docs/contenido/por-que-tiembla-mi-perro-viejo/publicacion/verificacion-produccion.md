# Verificación en producción (2026-11-30)

- PR #190 fusionado en `main` (`5790361`) por autorización del propietario («Envíalo a main»). CI: «Workers Builds: cuidatuperroviejo» y «Criterios de aceptación» en verde.
- URL: https://cuidatuperroviejo.com/salud-perros-mayores/por-que-tiembla-mi-perro-viejo → HTTP 200, `<title>` «¿Por qué mi perro tiembla? Guía para perros mayores». En el sitemap.
- Recursos (HTTP 200 y tipo correcto): 3 ilustraciones `image/webp` (la portada dio 404 en la primera petición, durante el despliegue, y 200 a los pocos segundos); 3 videos `video/mp4`; 2 subtítulos `text/vtt`; PDF `application/pdf`. `og:image` apunta a la portada.
- Playwright (Chromium, 390 px): los 3 videos cargan sus metadatos (29, 31 y 35 s); los dos narrados con pista de subtítulos; las 3 imágenes decodifican; enlace de descarga del PDF presente; sin scroll horizontal. Captura: `prod-390.png`.
- Peticiones de rango: el servidor responde 200 (no 206) a `Range`, igual que el video ya publicado de `perro-viejo-se-cree-cachorro`. **Sin verificar en iPhone real:** que el propietario reproduzca los videos en su iPhone.
- Pendiente del propietario: mirar en el móvil que el temblor se aprecia en el video de Luna.
