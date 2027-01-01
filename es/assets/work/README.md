# Capturas de pantalla de los proyectos

Las tarjetas de `/es/work/` y de la página principal usan miniaturas de texto en
los colores aprobados. La guía de marca prefiere capturas reales de trabajos
terminados, así que reemplácelas conforme tenga las imágenes.

## Cómo agregar una captura

1. Capture la página principal del cliente a 1440 píxeles de ancho y recórtela a
   una proporción de 16:10 o 3:2 que muestre la página real. No use marcos de
   dispositivos ni estire o simule el diseño.
2. Guarde aquí dos archivos con el nombre del proyecto que aparece en la URL:
   - `<proyecto>.webp` de 800 píxeles de ancho, calidad 82
   - `<proyecto>.jpg` de 800 píxeles de ancho, calidad 82, como respaldo

   Nombres actuales: `nalls-specialized-hauling`, `isr-with-daphne`,
   `ground-pros`, `caneyville`, `twin-lakes-skatepark`, `blush-brass-vintage`,
   `hannah-keown-homes`, `pure-can-cleaning`.
3. En `es/templates/pages/work.html` y `es/templates/pages/home.html`, reemplace
   `<div class="project-thumb" aria-hidden="true">...</div>` de la tarjeta con:

   ```html
   <picture>
     <source type="image/webp" srcset="/es/assets/work/<proyecto>.webp">
     <img class="project-thumb-img" src="/es/assets/work/<proyecto>.jpg"
          alt="Página principal del sitio web de <Cliente>" width="800" height="500"
          loading="lazy" decoding="async">
   </picture>
   ```

4. La primera vez que use una miniatura con imagen, agregue esta regla a
   `es/css/styles.css`:

   ```css
   .project-thumb-img { width: 100%; display: block; aspect-ratio: 8 / 5; object-fit: cover; object-position: top; }
   ```

5. Ejecute `python3 es/scripts/build_site.py` y suba los cambios.

El texto alternativo debe describir lo que muestra la captura, no repetir solo el
nombre del cliente. Pida permiso al cliente antes de publicar una captura de su
sitio.
