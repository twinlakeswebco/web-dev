# Production parity

Read-only production source inventory captured from the branch, 2026-12-10. This is not a fresh live-site crawl. `production-url-inventory.csv` records HTML paths, titles, descriptions, canonicals, OG images and JSON-LD counts. No production output was regenerated.

| Surface | Production | 2.0 review | Status |
|---|---|---|---|
| Homepage | `/` | `/` concept | Design preview only |
| Services / About / Contact | Existing directory URLs | Links to production | Not migrated |
| Portfolio | `/work/` | Homepage selected work | Index not migrated |
| Case studies | `/work/<slug>/` | Three examples with production canonicals | Template review |
| Blog | `/blog/`, `/blog/articles/<slug>/` | Three local image teasers; links to production | Not migrated |
| Feeds / sitemap | `/blog/feed.xml`, `/sitemap.xml` | Not generated | Preserve in Phase 5 |
| Legacy redirects | Root HTML stubs | Not ported | Root REDIRECTS.md holds mapping |
| Reader / commerce | Existing Stripe/Worker/D1 | No bindings or API calls added | Untouched |
| Merch / Store | Existing separate destinations | Existing links retained | Untouched |

Preview retains factual title/description, production canonical, Open Graph and Twitter card fields. Basic Organization JSON-LD adds no invented address, telephone, reviews or outcomes. Per-page schema and sitemap parity require the later migration. Design/prototype remain noindex, not production landing pages.

Every preview response must retain X-Robots-Tag noindex/nofollow; robots disallows all and HTML repeats noindex. Do not remove restrictions to improve a score. Default build removes client images and device posters; the safe review posters contain neutral screens.

The existing build workflow triggers on main and was read but not edited. Use a separate Cloudflare project and twin-lakes-2.0 branch, without custom domains, DNS, existing Workers, intake, reader, database or commerce bindings.
