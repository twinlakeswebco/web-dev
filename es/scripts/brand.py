#!/usr/bin/env python3
"""Constantes de marca y estructura común de Lagos Gemelos Web (versión en español).

build_site.py importa de aquí la identidad del sitio, la navegación, el
encabezado y el pie de página para que la marca se mantenga en un solo lugar.
"""

from __future__ import annotations

GOOGLE_TAG = """<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-69KZHWTBLQ"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-69KZHWTBLQ');
</script>"""

SITE_URL = "https://www.twinlakesweb.com"
BASE = "/es"  # carpeta donde se publica la versión en español
SITE_NAME = "Lagos Gemelos Web"
ORGANIZATION_ID = f"{SITE_URL}/#organization"  # el mismo ID que en inglés: una sola empresa
LEGAL_NAME = "Twin Lakes Web Co. LLC"
SHORT_NAME = "Lagos Gemelos Web"
TAGLINE = "Páginas web hechas aquí. Diseñadas para funcionar en cualquier lugar."
FOOTER_YEAR = "2027"

EMAIL = "casey@twinlakesweb.com"
FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61590846744430"
STORE_URL = "https://merch.twinlakesweb.com"

LOGO_WORDMARK = "/es/assets/lagos-gemelos-header.webp"
LOGO_SCHEMA = "/es/assets/lagos-gemelos-stacked.png"
OG_IMAGE = f"{SITE_URL}/es/assets/lagos-gemelos-social.jpg?v=20270101"

DESCRIPTION = (
    "Diseño de páginas web en español, inglés y ambos idiomas para pequeños negocios de Kentucky. "
    "SEO local, cotizaciones en español y trato directo con Casey Keown."
)

# key, href, label
NAV_ITEMS = [
    ("home", "/es/", "Inicio"),
    ("services", "/es/services/", "Servicios"),
    ("work", "/es/work/", "Proyectos"),
    ("about", "/es/about/", "Sobre mí"),
    ("blog", "/blog/", "Blog (en inglés)"),
    ("merch", "https://merch.twinlakesweb.com", "Tienda"),
    ("contact", "/es/contact/", "Contacto"),
]

SERVICE_AREA = [
    "Leitchfield",
    "Clarkson",
    "Caneyville",
    "Rough River Lake",
    "Nolin Lake",
    "Condado de Grayson",
    "Elizabethtown",
    "Central Kentucky",
    "Kentucky",
]

FONT_LINKS = """  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&amp;family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet">"""

ICON_LINKS = """  <link rel="icon" href="/es/assets/favicon.svg?v=20261017-waves" type="image/svg+xml">
  <link rel="icon" href="/es/assets/favicon-32x32.png?v=20261017-waves" sizes="32x32" type="image/png">
  <link rel="icon" href="/es/assets/favicon-96x96.png?v=20261017-waves" sizes="96x96" type="image/png">
  <link rel="shortcut icon" href="/es/assets/favicon.ico?v=20261017-waves">
  <link rel="apple-touch-icon" href="/es/assets/apple-touch-icon.png?v=20261017-waves">
  <link rel="manifest" href="/es/assets/site.webmanifest?v=20261017-waves">"""


def header_html(current: str = "", path: str = "/") -> str:
    """Encabezado con el logotipo LAGOS GEMELOS / WEB y la navegación principal."""
    items = []
    for key, href, label in NAV_ITEMS:
        aria = ' aria-current="page"' if key == current else ""
        lang = ' hreflang="en"' if key == "blog" else ""  # el blog solo existe en inglés
        items.append(f'<li><a href="{href}"{lang}{aria}>{label}</a></li>')
    items.append('<li><a class="btn btn-primary" href="/es/contact/">Solicita una cotización</a></li>')
    links = "".join(items)
    # La misma página en inglés, en la raíz del sitio.
    other = path
    return f'''<header class="site-header">
  <div class="wrap header-bar">
    <a class="brand-mark" href="/es/" aria-label="Inicio de {SITE_NAME}">
      <picture>
        <source srcset="{LOGO_WORDMARK}" type="image/webp">
        <img class="brand-logo" src="/es/assets/lagos-gemelos-header.png" alt="Lagos Gemelos Web" width="1000" height="167" fetchpriority="high" decoding="async">
      </picture>
    </a>
    <nav class="main-nav" aria-label="Navegación principal">
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" data-nav-toggle>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
        <span class="sr-only">Abrir menú</span>
      </button>
      <ul class="nav-links" id="nav-links" data-open="false" data-nav-links>{links}</ul>
    </nav>
    <a class="lang-toggle" href="{other}" lang="en" hreflang="en"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg><span>English</span></a>
  </div>
</header>'''


def footer_html() -> str:
    """Pie de página, con la línea de derechos de autor y el enlace de contacto obligatorios."""
    return f'''<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="footer-brand" href="/es/" aria-label="Inicio de {SITE_NAME}">
        <picture>
          <source srcset="{LOGO_WORDMARK}" type="image/webp">
          <img src="/es/assets/lagos-gemelos-header.png" alt="Lagos Gemelos Web" width="1000" height="167" loading="lazy" decoding="async">
        </picture>
      </a>
      <p>{TAGLINE}</p>
      <p>Diseño y desarrollo de páginas web en el condado de Grayson, Kentucky, para las comunidades cerca de Rough River Lake y Nolin Lake.</p>
    </div>
    <div>
      <h2>Páginas</h2>
      <ul class="footer-links">
        <li><a href="/es/services/">Servicios</a></li>
        <li><a href="/es/services/bilingual-websites/">Páginas web bilingües</a></li>
        <li><a href="/es/work/">Proyectos</a></li>
        <li><a href="/es/about/">Sobre mí</a></li>
        <li><a hreflang="en" href="/blog/">Blog (en inglés)</a></li>
        <li><a href="{STORE_URL}">Tienda</a></li>
        <li><a href="/es/contact/">Contacto</a></li>
      </ul>
    </div>
    <div>
      <h2>Contacto</h2>
      <ul class="footer-links">
        <li><a href="mailto:{EMAIL}">Escríbeme</a></li>
        <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        <li><a href="/es/contact/">Solicita una cotización</a></li>
        <li><a href="{FACEBOOK_URL}" target="_blank" rel="noopener">Facebook</a></li>
      </ul>
    </div>
    <div>
      <h2>Zona de servicio</h2>
      <p>Leitchfield, Clarkson, Caneyville, Rough River Lake, Nolin Lake y el condado de Grayson, además de negocios de todo el centro de Kentucky.</p>
    </div>
  </div>
  <div class="wrap footer-bottom">
    <span>&copy; {FOOTER_YEAR} {LEGAL_NAME}. Todos los derechos reservados.</span>
    <span><a href="/es/privacy/">Privacidad</a></span>
    <span><a href="mailto:{EMAIL}">Escríbeme</a></span>
  </div>
</footer>'''


def organization_schema() -> dict:
    return {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": ORGANIZATION_ID,
        "name": "Twin Lakes Web Co.",
        "alternateName": SITE_NAME,
        "legalName": LEGAL_NAME,
        "url": f"{SITE_URL}/",
        "logo": f"{SITE_URL}{LOGO_SCHEMA}",
        "image": OG_IMAGE,
        "email": f"mailto:{EMAIL}",
        "description": DESCRIPTION,
        "slogan": TAGLINE,
        "founder": {"@type": "Person", "name": "Casey Keown"},
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Leitchfield",
            "addressRegion": "KY",
            "addressCountry": "US",
        },
        "areaServed": [{"@type": "Place", "name": name} for name in SERVICE_AREA],
        "sameAs": [FACEBOOK_URL],
    }
