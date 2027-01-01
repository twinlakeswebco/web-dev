#!/usr/bin/env python3
"""Genera las páginas en español de Lagos Gemelos Web a partir de templates/base.html.

Todas las páginas de /es/ se generan aquí para que el encabezado, el pie de
página, los metadatos y los iconos salgan de un solo lugar. El contenido está en
templates/pages/*.html y los metadatos en la lista PAGES de este archivo.

Ejecutar desde la raíz del repositorio:  python3 es/scripts/build_site.py
"""

from __future__ import annotations

import json
import html
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import brand  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
TEMPLATES = ROOT / "templates"
PAGES_DIR = TEMPLATES / "pages"


class Page:
    def __init__(
        self,
        source: str,
        output: str,
        url: str,
        title: str,
        description: str,
        nav_key: str = "",
        og_title: str | None = None,
        og_type: str = "website",
        schema: object | None = None,
        script: str | None = None,
        noindex: bool = False,
    ) -> None:
        self.source = source
        self.output = output
        self.url = url
        self.title = title
        self.description = description
        self.nav_key = nav_key
        self.og_title = og_title or title
        self.og_type = og_type
        self.schema = schema
        self.script = script
        self.noindex = noindex


def breadcrumb(items: list[tuple[str, str]]) -> dict:
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": index + 1,
                "name": name,
                "item": f"{brand.SITE_URL}{brand.BASE}{path}",
            }
            for index, (name, path) in enumerate(items)
        ],
    }


def case_study_schema(name: str, path: str, description: str) -> list[dict]:
    return [
        {
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            "name": f"Página web de {name}",
            "inLanguage": "es",
            "description": description,
            "url": f"{brand.SITE_URL}{brand.BASE}{path}",
            "creator": {"@id": brand.ORGANIZATION_ID},
        },
        breadcrumb([("Inicio", "/"), ("Proyectos", "/work/"), (name, path)]),
    ]


PAGES = [
    Page(
        source="home.html",
        output="index.html",
        url="/",
        title="Diseño de páginas web en español en Kentucky | Lagos Gemelos Web",
        description=brand.DESCRIPTION,
        nav_key="home",
        script="home.script.html",
        og_title="Lagos Gemelos Web | Páginas web hechas aquí. Diseñadas para funcionar en cualquier lugar.",
        schema=[
            brand.organization_schema(),
            {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": brand.SITE_NAME,
                "inLanguage": "es",
                "url": f"{brand.SITE_URL}{brand.BASE}/",
                "publisher": {"@id": brand.ORGANIZATION_ID},
            },
        ],
    ),
    Page(
        source="services.html",
        output="services/index.html",
        url="/services/",
        title="Diseño web y SEO local en Kentucky | Lagos Gemelos Web",
        description=(
            "Diseño y desarrollo de páginas web, SEO local, alojamiento web y mantenimiento para negocios "
            "de Leitchfield, el condado de Grayson y todo el centro de Kentucky."
        ),
        nav_key="services",
        schema=breadcrumb([("Inicio", "/"), ("Servicios", "/services/")]),
    ),
    Page(
        source="work.html",
        output="work/index.html",
        url="/work/",
        title="Proyectos de diseño web | Lagos Gemelos Web",
        description=(
            "Páginas web y aplicaciones de Lagos Gemelos Web para negocios de Kentucky, "
            "organizaciones sin fines de lucro y proyectos comunitarios independientes."
        ),
        nav_key="work",
        schema=breadcrumb([("Inicio", "/"), ("Proyectos", "/work/")]),
    ),
    Page(
        source="about.html",
        output="about/index.html",
        url="/about/",
        title="Sobre mí | Lagos Gemelos Web",
        description=(
            "Casey Keown hace páginas web desde el condado de Grayson, Kentucky, para negocios y "
            "organizaciones cerca de Rough River Lake, Nolin Lake y el centro de Kentucky."
        ),
        nav_key="about",
        og_type="profile",
        schema=[
            {
                "@context": "https://schema.org",
                "@type": "AboutPage",
                "name": "Sobre Lagos Gemelos Web",
                "url": f"{brand.SITE_URL}{brand.BASE}/about/",
                "mainEntity": {
                    "@type": "Person",
                    "name": "Casey Keown",
                    "jobTitle": "Diseñador y desarrollador web",
                    "worksFor": {"@id": brand.ORGANIZATION_ID},
                    "email": f"mailto:{brand.EMAIL}",
                    "image": f"{brand.SITE_URL}{brand.BASE}/assets/headshot-960.jpg",
                },
            },
            breadcrumb([("Inicio", "/"), ("Sobre mí", "/about/")]),
        ],
    ),
    Page(
        source="contact.html",
        output="contact/index.html",
        url="/contact/",
        title="Cotización para tu página web | Lagos Gemelos Web",
        description=(
            "Solicita una cotización para tu página web. Trabajo con negocios de Leitchfield, Clarkson, Caneyville, "
            "las comunidades de Rough River Lake y Nolin Lake, y el centro de Kentucky."
        ),
        nav_key="contact",
        script="contact.script.html",
        schema=[
            {
                "@context": "https://schema.org",
                "@type": "ContactPage",
                "name": "Contacto de Lagos Gemelos Web",
                "url": f"{brand.SITE_URL}{brand.BASE}/contact/",
                "mainEntity": brand.organization_schema(),
            },
            breadcrumb([("Inicio", "/"), ("Contacto", "/contact/")]),
        ],
    ),
    Page(
        source="work/nalls-specialized-hauling.html",
        output="work/nalls-specialized-hauling/index.html",
        url="/work/nalls-specialized-hauling/",
        title="Proyecto: Nall's Specialized Hauling | Lagos Gemelos Web",
        description=(
            "Cómo una página web pensada para celular ayudó a un negocio de transporte de "
            "carga y maquinaria en Kentucky a que lo encuentren y lo llamen."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "Nall's Specialized Hauling",
            "/work/nalls-specialized-hauling/",
            "Una página web rápida y pensada para celular para un negocio de transporte de carga y maquinaria.",
        ),
    ),
    Page(
        source="work/isr-with-daphne.html",
        output="work/isr-with-daphne/index.html",
        url="/work/isr-with-daphne/",
        title="Proyecto: ISR with Daphne | Lagos Gemelos Web",
        description=(
            "Una página web clara y tranquila para una instructora de supervivencia acuática para bebés, "
            "hecha para que los papás entiendan las clases antes de llamar."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "ISR with Daphne",
            "/work/isr-with-daphne/",
            "Una página web que da confianza a los papás, sobre clases de supervivencia acuática para bebés.",
        ),
    ),
    Page(
        source="work/ground-pros.html",
        output="work/ground-pros/index.html",
        url="/work/ground-pros/",
        title="Proyecto: Ground Pros LLC | Lagos Gemelos Web",
        description=(
            "Una página web de servicios clara para una empresa de terrenos y propiedades en Kentucky, "
            "hecha para dar respuestas rápidas y facilitar la cotización."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "Ground Pros LLC",
            "/work/ground-pros/",
            "Una página web de servicios ordenada y fácil de usar en el celular para una empresa de terrenos y propiedades.",
        ),
    ),
    Page(
        source="work/hannah-keown-homes.html",
        output="work/hannah-keown-homes/index.html",
        url="/work/hannah-keown-homes/",
        title="Proyecto: Hannah Keown Homes | Lagos Gemelos Web",
        description=(
            "Una página de bienes raíces con búsqueda de propiedades, recursos para compradores y "
            "vendedores, y contacto fácil con Hannah Keown."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "Hannah Keown Homes",
            "/work/hannah-keown-homes/",
            "Una página de bienes raíces con búsqueda de propiedades y recursos para compradores y vendedores.",
        ),
    ),
    Page(
        source="work/ev-locator.html",
        output="work/ev-locator/index.html",
        url="/work/ev-locator/",
        title="Proyecto: EV Locator | Lagos Gemelos Web",
        description=(
            "Cómo Lagos Gemelos Web hizo EV Locator, un directorio de comida, vivienda, "
            "atención médica y otros servicios locales del condado de Grayson, Kentucky."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "EV Locator",
            "/work/ev-locator/",
            "Un directorio de recursos comunitarios con buscador para el condado de Grayson, Kentucky.",
        ),
    ),
    Page(
        source="work/next-gen-window-cleaning.html",
        output="work/next-gen-window-cleaning/index.html",
        url="/work/next-gen-window-cleaning/",
        title="Proyecto: Next Gen Window Cleaning | Lagos Gemelos Web",
        description=(
            "Del primer mensaje a publicarse en ocho días: una página de limpieza de ventanas para el "
            "emprendedor adolescente Cayden Settle, con fotos y cotizaciones gratis."
        ),
        nav_key="work",
        og_type="article",
        schema=case_study_schema(
            "Next Gen Window Cleaning",
            "/work/next-gen-window-cleaning/",
            "Una página web completa para el negocio de limpieza de ventanas residencial y comercial de Cayden Settle.",
        ),
    ),
    Page(
        source="services/bilingual-websites.html",
        output="services/bilingual-websites/index.html",
        url="/services/bilingual-websites/",
        title="Páginas web bilingües en español e inglés | Lagos Gemelos Web",
        description=(
            "Páginas web en español, inglés o ambos idiomas para restaurantes, contratistas, tiendas, iglesias y otros negocios del condado de Grayson y el centro de Kentucky."
        ),
        nav_key="services",
        schema=[
            breadcrumb([("Inicio", "/"), ("Servicios", "/services/"), ("Páginas web bilingües", "/services/bilingual-websites/")]),
            {
                "@context": "https://schema.org",
                "@type": "Service",
                "@id": f"{brand.SITE_URL}/es/services/bilingual-websites/#service",
                "name": "Diseño de páginas web bilingües en Kentucky",
                "serviceType": "Diseño y desarrollo de páginas web en español e inglés",
                "provider": {"@id": brand.ORGANIZATION_ID},
                "areaServed": {"@type": "State", "name": "Kentucky"},
                "url": f"{brand.SITE_URL}/es/services/bilingual-websites/",
            },
        ],
    ),
    Page(
        source="contact-details.html",
        output="contact/details/index.html",
        url="/contact/details/",
        title="Cuestionario de tu proyecto | Lagos Gemelos Web",
        description="El cuestionario completo para clientes de Lagos Gemelos Web.",
        nav_key="contact",
        script="contact-details.script.html",
        noindex=True,
    ),
    Page(
        source="privacy.html",
        output="privacy/index.html",
        url="/privacy/",
        title="Aviso de privacidad | Lagos Gemelos Web",
        description=(
            "Cómo maneja Lagos Gemelos Web la información y las imágenes que mandas por los formularios, y qué estadísticas registra la página."
        ),
        schema=breadcrumb([("Inicio", "/"), ("Privacidad", "/privacy/")]),
    ),
    Page(
        source="not-found.html",
        output="404.html",
        url="/404.html",
        title="Página no encontrada | Lagos Gemelos Web",
        description="No se encontró esa página. Usa estos enlaces para retomar el camino.",
        noindex=True,
    ),
]


# Direcciones antiguas terminadas en .html y su carpeta actual. GitHub Pages no
# puede enviar redirecciones 301 desde el servidor, así que cada dirección conserva
# un archivo pequeño con enlace canónico y redirección inmediata.
REDIRECTS = {
    "about.html": "/es/about/",
    "services.html": "/es/services/",
    "work.html": "/es/work/",
    "leads.html": "/es/contact/",
    "projects.html": "/es/work/",
    "portfolio.html": "/es/work/",
    "contact.html": "/es/contact/",
}

REDIRECT_TEMPLATE = """<!doctype html>
<html lang="es">
<head>
{google_tag}
{icons}
  <meta charset="utf-8">
  <title>La página se movió | Lagos Gemelos Web</title>
  <link rel="canonical" href="{site}{target}">
  <meta name="robots" content="noindex, follow">
  <meta http-equiv="refresh" content="0; url={target}">
  <script>window.location.replace("{target}" + window.location.search + window.location.hash);</script>
</head>
<body>
  <p>Esta página se movió a <a href="{target}">{site}{target}</a>.</p>
</body>
</html>
"""


def write_redirects() -> None:
    for source, target in REDIRECTS.items():
        destination = ROOT / source
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(
            REDIRECT_TEMPLATE.format(site=brand.SITE_URL, target=target, google_tag=brand.GOOGLE_TAG, icons=brand.ICON_LINKS), encoding="utf-8"
        )
        print(f"redirección creada: {source} -> {target}")


def render(page: Page) -> str:
    template = (TEMPLATES / "base.html").read_text(encoding="utf-8")
    content = (PAGES_DIR / page.source).read_text(encoding="utf-8").rstrip("\n")

    head_extra: list[str] = []
    if page.source in ("contact.html", "contact-details.html"):
        head_extra.append('  <link rel="stylesheet" href="/es/css/contact.css?v=20270101-v3">')
    if page.noindex:
        head_extra.append('  <meta name="robots" content="noindex, follow">')
    else:
        # Relaciona esta página con su versión en inglés para los buscadores.
        for lang, prefix in (("es", brand.BASE), ("en", ""), ("x-default", "")):
            head_extra.append(f'  <link rel="alternate" hreflang="{lang}" href="{brand.SITE_URL}{prefix}{page.url}">')
    payload = list(page.schema) if isinstance(page.schema, list) else [page.schema] if page.schema is not None else []
    if page.source in ("services.html", "services/bilingual-websites.html"):
        # Derive structured FAQ answers directly from the visible HTML to prevent drift.
        def plain(value: str) -> str:
            return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", value)).split())
        questions = []
        for question, answer in re.findall(r"<summary>(.*?)</summary>(.*?)</details>", content, flags=re.S):
            questions.append({"@type": "Question", "name": plain(question),
                              "acceptedAnswer": {"@type": "Answer", "text": plain(answer)}})
        if questions:
            payload.append({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": questions})
    if payload:
        for block in payload:
            head_extra.append(
                '  <script type="application/ld+json">'
                + json.dumps(block, separators=(",", ":"), ensure_ascii=False)
                + "</script>"
            )

    body_extra = ""
    if page.script:
        body_extra = (PAGES_DIR / page.script).read_text(encoding="utf-8").rstrip("\n")

    replacements = {
        "{{google_tag}}": brand.GOOGLE_TAG,
        "{{title}}": page.title,
        "{{description}}": page.description,
        "{{canonical}}": f"{brand.SITE_URL}{brand.BASE}{page.url}",
        "{{og_title}}": page.og_title,
        "{{og_type}}": page.og_type,
        "{{og_image}}": brand.OG_IMAGE,
        "{{icons}}": brand.ICON_LINKS,
        "{{fonts}}": brand.FONT_LINKS,
        "{{head_extra}}": "\n".join(head_extra),
        "{{header}}": brand.header_html(page.nav_key, "/" if page.source == "not-found.html" else page.url),
        "{{content}}": content,
        "{{footer}}": brand.footer_html(),
        "{{body_extra}}": body_extra,
    }
    output = template
    for key, value in replacements.items():
        output = output.replace(key, value)
    return output


def write_sitemap() -> None:
    urls = "".join(
        f"  <url><loc>{brand.SITE_URL}{brand.BASE}{page.url}</loc></url>\n"
        for page in PAGES
        if not page.noindex
    )
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + "</urlset>\n",
        encoding="utf-8",
    )
    print("creado es/sitemap.xml")


def main() -> None:
    for page in PAGES:
        destination = ROOT / page.output
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(render(page), encoding="utf-8")
        print(f"creada es/{page.output}")
    write_redirects()
    write_sitemap()


if __name__ == "__main__":
    main()
