# Sitio web de Lagos Gemelos Web en español

Versión en español de [twinlakesweb.com](https://www.twinlakesweb.com/), el sitio
de Twin Lakes Web Co. LLC, una empresa de diseño y desarrollo web en el condado de
Grayson, Kentucky. Es HTML y CSS estático. La vista 3D de la página principal
carga su visor solo cuando alguien la solicita.

## Instalación

Copie la carpeta `es/` completa en la raíz del repositorio `web-dev`, junto a
`about/`, `assets/` y `services/`. GitHub Pages la publicará en
`https://www.twinlakesweb.com/es/`. Todas las rutas empiezan con `/es/`, así que
la carpeta no funciona con otro nombre ni al abrir los archivos directamente.

## Estructura

```
es/                      página principal
es/about/                sobre Casey y su proceso
es/services/             servicios y preguntas sobre precios
es/work/                 índice de proyectos
es/work/<proyecto>/      casos de estudio
es/contact/              formulario corto y paquetes
es/contact/details/      cuestionario completo (no aparece en Google)
es/services/bilingual-websites/  servicio de páginas bilingües
es/privacy/              aviso de privacidad
es/assets/               imágenes, logotipos e iconos
es/css/                  estilos
es/scripts/              JavaScript del sitio y generador en Python
es/templates/            plantillas, contenido de las páginas y guía de marca
```

El blog no está incluido. Los enlaces al blog llevan a la versión en inglés,
en `/blog/`.

## Cómo generar las páginas

No edite a mano los archivos `index.html`; se reemplazan en cada generación.
Edite las plantillas y luego ejecute, desde la raíz del repositorio:

```sh
python3 es/scripts/build_site.py   # páginas, 404, redirecciones y sitemap de es/
python3 scripts/check_brand.py     # también revisa los archivos de es/
```

El flujo automático de GitHub Actions también genera `es/` cuando cambia una
plantilla o un script en español.

- **Textos de las páginas:** `es/templates/pages/*.html`.
- **Títulos, descripciones y datos estructurados:** lista `PAGES` en
  `es/scripts/build_site.py`.
- **Navegación, encabezado y pie de página:** `es/scripts/brand.py`.

## Formulario de contacto

Toda la comunicación en español es por escrito, así que el formulario no pide
teléfono y no hay enlaces al calendario de citas. Usa el mismo servicio de solicitudes que el sitio en inglés. Las opciones del
menú desplegable se muestran en español, pero se envían en inglés para que los
correos conserven el mismo formato. Las respuestas escritas llegan en el idioma
del visitante. Los mensajes de error del servicio se traducen en
`es/scripts/contact-intake.js`.

Las solicitudes hechas en español llevan `[ES]` antes del nombre del negocio, así que
la etiqueta aparece en el asunto del correo. `quick-inquiry.js` y `analytics.js`
son iguales en `scripts/` y `es/scripts/`; si cambias uno, copia el cambio al otro.

## Vista 3D

`es/scripts/workspace.js` carga el visor y el modelo
`es/assets/models/twin-lakes-web-co.glb` solo cuando alguien elige **Explorar en
3D**. Sin JavaScript se muestra la imagen fija. El visor es
[model-viewer 4.1.0](https://github.com/google/model-viewer) de Google, incluido
en `es/scripts/vendor/` con su licencia Apache 2.0.

## Cambio de idioma

El botón **English / Español** del encabezado lleva a la misma página en el otro
idioma. El blog y la página 404 no tienen versión en español, así que llevan a la
página principal. Cada página incluye etiquetas `hreflang` que apuntan a las dos
versiones. Si agregas una página, créala con la misma ruta en los dos idiomas.
