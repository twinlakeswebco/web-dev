# Twin Lakes Web Co. 2.0: Codex handoff

> Continuation note, 2026-12-10: this document preserves Claude's original handoff. Current verified status, owner decisions, testing gaps and preview details are in [REVIEW_CHECKPOINT.md](REVIEW_CHECKPOINT.md). Start there after reading this historical baseline. Codex continuation checkpoints begin at `c40d514` and `a42bd93`.

Single entry point for resuming the 2.0 design prototype. Written 2026-12-10 when Claude development stopped (owner's usage limit). Continue from this implementation; do not restart, swap frameworks, or redesign finished components without a documented technical reason.

## 1. Project information

| Item | Value |
|---|---|
| Repository | https://github.com/twinlakeswebco/web-dev |
| Local path (Claude container) | `/home/user/web-dev` (ephemeral; clone fresh) |
| Active branch | `twin-lakes-2.0` (also pushed as `claude/project-thread-z1h492`, same commit) |
| Commit | the commit titled `WIP: Twin Lakes Web Co. 2.0 — Claude design prototype handoff` on `twin-lakes-2.0` (run `git log -1 twin-lakes-2.0`) |
| Astro project | `v2/` (Astro 7.5.0, static output) |
| Production | repository root on `main`: Python-generated static HTML, GitHub Pages, `CNAME` www.twinlakesweb.com. Untouched. Pushing other branches does not deploy. |

Commands (run in `v2/`, Node 22.12+):

```sh
npm install
npm run dev        # http://localhost:4321  (predev copies 3 blog images)
npm run build      # dist/  (prebuild copies the same images)
npm run preview    # http://localhost:4321 serving dist/
```

Preview routes: `/` homepage concept, `/prototype/monogram/` standalone animation, `/design/` design system, `/work/next-gen-window-cleaning/`, `/work/ground-pros/`, `/work/hannah-keown-homes/` case study template.

URL test hooks (dev only, not linked): `?scene=force` run WebGL even on software renderers; `?scene=off` force the static fallback; `?t=2.5` freeze the story at T=2.5; `?debug` frame HUD on the prototype route and `window.__tlDebug`.

Test helper scripts in `v2/tests/` (need `astro preview` running on :4321; they use the globally installed Playwright through `createRequire`):
- `shoot.mjs <path> <outPrefix> <w> <h> <T,T,..>` viewport shots of the story at given T values
- `full.mjs <path> <out.png> <w> <h> [query] [dark]` full-page shot, logs failed requests
- `posters.mjs` re-renders the three static fallback posters from the live scene into `/tmp/posters/` (then convert, see section 6)

Cloudflare preview: **not configured, not deployed.** The Cloudflare connector's sign-in had expired and no Wrangler credentials exist. Preparation already in place: `v2/public/_headers` sends `X-Robots-Tag: noindex, nofollow`; `v2/public/robots.txt` disallows all; every page has `<meta name="robots" content="noindex, nofollow">`.

## 2. Original assignment (summary)

Owner brief (Casey Keown, 2026-12-10): build the next generation of twinlakesweb.com as a significant evolution of the brand, using Astro Orbit (https://astro.build/themes/details/astro-orbit/, repo https://github.com/hansmartensdev/Astro-Orbit, MIT) as a technical starting point only. It must feel unmistakably Twin Lakes Web Co., between an independent Kentucky developer and a boutique digital engineering studio. Internal concept: "Built at the Lakes. Engineered for the Web." Headline: "Websites built here. Built to work everywhere."

Brand: keep the eight production colors (`--brand-orange #f47a3c`, `--brand-orange-dark #d6602a`, `--brand-charcoal #242424`, `--brand-cream #f6f1e8`, `--brand-cream-soft #fbf8f3`, `--brand-green #64745a`, `--brand-gray #d9d6d0`, `--color-white`). Matte charcoal, oversized editorial type, cream, restrained orange, olive secondary, topographic contours, architectural drawing details. No generic startup look, purple, heavy gradients, glassmorphism, rounded-card grids, stock imagery. Use the real monogram and wordmark unchanged. Light and dark modes. Brand guide: `TWIN-LAKES-WEB-CO-BRAND-GUIDE.md` (no em dashes in copy, no CWA references, first person "I", never invent testimonials or outcomes).

Production isolation (mandatory, still in force): work only on `twin-lakes-2.0`; never commit to or merge into `main`; do not touch DNS, custom domains, env vars, Workers (`backend/intake`, `backend/reader`), databases, or deploy settings; no test submissions to live forms; previews must be noindex. Phase 5 (full migration) and Phase 6 (production release) are **not authorized**; stop at the Phase 4 owner review.

Five-chapter monogram story (scroll driven, progressive enhancement):
1. Arrival: charcoal hero, copy left (eyebrow INDEPENDENT DIGITAL STUDIO · KENTUCKY, headline, CTAs Start a Project / Explore My Work), large 3D monogram right with matte orange and olive materials, bevels, studio light, pointer response, topo lines.
2. Roots: monogram rotates, Rough River Lake and Nolin Lake silhouettes and contours appear, landscape turns into circuit or grid lines.
3. Craftsmanship: monogram separates into four layers (Design, Development, Search visibility, Infrastructure) like an exploded engineering model; editorial text per layer.
4. Transformation: layers reorganize into a laptop and phone showing real client screenshots; no vertex morph, no plain crossfade.
5. Proof: devices settle into a featured case study; more real projects below.

Homepage sections 01 to 10: Hero, Local roots, Craftsmanship, Selected work, Services, Find your fit (packages), The person behind the work, Insights, Start a project, Footer. Quality targets: mobile Lighthouse Performance 95+, Accessibility/SEO/Best Practices 100 (SEO only meaningful on production, previews are noindex), LCP < 2.5 s, CLS < 0.1, INP < 200 ms, WCAG 2.2 AA. Required docs in `docs/2.0/`: PROJECT_PLAN, DESIGN_SYSTEM, MOTION_STORYBOARD, ANIMATION_ARCHITECTURE, PRODUCTION_PARITY, PERFORMANCE_REPORT, DECISIONS, REVIEW_CHECKPOINT (none written yet; this file holds their content in condensed form).

## 3. Status

### Completed
- **Repository audit.** Production = static HTML generated by `scripts/build_site.py` and `scripts/build_blog.py` from `templates/` and `blog/*.md`; GitHub Pages from `main`; `_redirects`/`_headers` exist for a future Cloudflare host; `REDIRECTS.md` documents legacy URL stubs; contact intake uses a Cloudflare Worker `https://twinlakes-intake.caseykeown.workers.dev` with Turnstile (`scripts/contact-intake.js`, `backend/intake/`). Live homepage was compared with the repo and matches (note: footer links Store `store.twinlakesweb.com`, nav links Merch `merch.twinlakesweb.com`).
- **Astro Orbit audit.** Astro 7.4, Tailwind 4, React, three ^0.170, motion, lenis, satori, Resend; MIT. Its hero is a raymarched SDF shader (droplets), not mesh geometry, so the shader was not reusable. Reused ideas: GPU capability gate (`gpu.ts`, adapted with credit), lazy import of three only on capable devices, poster fallback, pause off-screen/hidden tab, DPR cap, quality governor, reduced-motion still pose. Rejected: Tailwind, React, lenis smooth scrolling (would hijack scroll), i18n, Resend.
- **Brand asset discovery** (section 5).
- **Design tokens** `v2/src/styles/tokens.css` (brand, derived accessible inks with measured contrast, semantic light/dark, `.theme-stage` scope, fluid type, space, radius, shadow, motion) and base styles `v2/src/styles/global.css`.
- **3D monogram geometry** generated at runtime from the production SVG (exact outlines, proportions, colors).
- **All five chapters animate** end to end in `monogram-scene.ts` (see section 4 and references).
- **Screen textures** load and display (laptop: NGWC desktop; phone: NGWC mobile).
- **Static posters** for fallback rendered from the scene: `v2/public/assets/story/poster-{1,3,5}-{720,1200}.webp` (1200x1256 / 720x753, transparent).
- **Homepage concept** `v2/src/pages/index.astro` with all ten sections; real copy from production; package prices verified.
- **Case study system**: content collection schema `v2/src/content.config.ts`, 7 entries in `v2/src/content/projects/`, template `v2/src/pages/work/[slug].astro`.
- **Design system preview** `v2/src/pages/design/index.astro`.
- Responsive layouts for desktop (two-column sticky story) and mobile (hero, then sticky stage at 56svh with chapters scrolling beneath).

### Partially completed
- **Camera framing in chapter 3 (exploded view):** works but crowded (section 6, issue 1).
- **Lake silhouettes:** schematic placeholders only (issue 2).
- **Accessibility:** Lighthouse 100 and semantic structure done; no manual screen reader, keyboard walkthrough, or axe run yet.
- **Performance:** Lighthouse lab numbers good, but those runs used the static fallback (software GPU); live-scene performance on real devices unmeasured.
- **Documentation:** this handoff only; the eight required docs are not written.

### Not started
- Cloudflare preview deployment.
- Cross-browser testing (Safari, Firefox, Edge), real-device mobile testing, slow-network testing, memory profiling.
- Playwright regression suite (only ad hoc scripts exist).
- `PRODUCTION_PARITY.md` URL/metadata inventory, `AGENTS.md` update.
- Owner review checkpoint package.

## 4. Technical architecture

Versions: astro 7.5.0, three 0.187.0, @fontsource-variable/archivo 5.3.1 (wdth axis), @fontsource-variable/inter 5.3.1, dev: @types/three, typescript 7.0.2. No other runtime dependencies. GSAP, Lenis, React, Tailwind deliberately not added: one scroll value drives everything and native CSS covers the rest.

Key files (all under `v2/`):

| Path | Role |
|---|---|
| `astro.config.mjs` | static, `trailingSlash: 'always'`, directory URLs (matches production URL shape) |
| `src/layouts/Base.astro` | head, noindex, canonical to production URL, theme init script (`tl-theme` in localStorage) |
| `src/components/Header.astro`, `Footer.astro`, `ThemeToggle.astro` | wordmark via `<use href="/assets/brand/wordmark-sprite.svg#wordmark">` so its letters take `currentColor` |
| `src/components/Story.astro` | chapters 01 to 05 in semantic HTML + the sticky stage (posters, SVG landscape, canvas, FIG captions) |
| `src/scripts/scene/story.ts` | scroll to T mapping, CSS var `--story-t`, `data-chapter`, step highlighting, lazy scene loading, pause/resume, pointer |
| `src/scripts/scene/gpu.ts` | capability gate (adapted from Orbit, MIT) |
| `src/scripts/scene/monogram-scene.ts` | the three.js scene; `mountMonogramScene()` returns `{setProgress, setPointer, setActive, jump, dispose}` |
| `src/lib/landscape.ts` | schematic lakes, marching-squares contours, orthogonal "circuit" traces (build time) |
| `src/pages/assets/generated/topo.svg.ts` | static contour SVG endpoint |
| `src/lib/iso.ts`, `src/components/PackageArt.astro` | build-time isometric SVG package illustrations |
| `src/lib/blog.ts`, `scripts/sync-blog-images.ts` | reads `../blog/*.md` front matter, latest 3 published website articles, copies their images |
| `src/data/site.ts` | identity and `LINKS`; un-migrated pages point at production URLs (change to local paths during Phase 5) |
| `src/data/packages.ts` | package names, kinds, prices |
| `THIRD_PARTY_NOTICES.md` | Orbit MIT notice, three, fonts |

**Scroll mapping (`story.ts`).** Five elements with `[data-chapter]` (excluding the stage). Chapter i>0 starts when its top reaches 55% of viewport height; chapter 1 starts at scroll 0; the end is the story's bottom minus 1.05 viewport. T = i + local fraction, 0..5. Updated in one rAF per scroll event (passive listener). `?t=` pins T. Chapter 3 is split into four equal steps; `[data-step][data-current]` gets an orange rule.

**Scene (`monogram-scene.ts`).** Hierarchy: `root` (pointer lean) > `assembly` (story yaw/x) > `lidPivot` (hinge at plate bottom, tilts) > `lidFrame` > shell (RoundedBox 3.9x2.55x0.09, charcoal metal), face plane (cream, becomes dark screen), grid plane (Infrastructure), screen plane (desktop screenshot), `design` (extruded monogram), `wire` (EdgesGeometry, Development), `search` (flat outlines + dashed range rings, Search visibility). `deckPivot` (laptop base, grows via scale.z, keyboard CanvasTexture, trackpad). `phone` (starts as the orange pin over the C, grows into the phone). Shadow-only floor.

Geometry: fetch `/assets/brand/twin-lakes-tlwc-monogram.svg`, `SVGLoader.parse`, group paths by fill (#64745A, #F47A3C, #242424), `path.toShapes(true)`, `ExtrudeGeometry` (depth 0.12, bevel 0.012/0.006, 2 segments), then `mirrorY()` flips Y and fixes winding. viewBox constants (120 94 1323 840) are hard-coded in `buildArtwork`; update them if the master SVG changes. ~41k triangles at T=0.

Timeline (`pose(T)`), eased segments: roots yaw 1.0 to 1.9; layers separate one per step at 2.00/2.24/2.48/2.72 (offsets `EXPLODE = {search 0.72, wire 1.44, design 2.16}`); 3.0 to 3.45 lid tilts back 0.24 rad and base slides out, wire layer lies down onto the keyboard (position computed via `worldToLocal` of the keyboard) and fades as the keyboard texture fades in; 3.25 to 3.75 monogram dives through the screen plane while scaling to 0.32 (controlled occlusion; the face turns dark 3.32 to 3.56 and the screenshot fades in 3.45 to 3.68); 3.4 to 3.9 rings contract and the pin travels and grows into the phone, its color goes orange to charcoal; phone screen 3.72 to 3.95; 4.0 to 4.7 settle (slight dolly). Current T damps toward target (lambda 9).

Camera: fov 30; distance from `fitDistance(width, height)` so framing adapts to stage aspect (mobile stages are wide and short); width targets 4.6 (plate) to 6.4 (exploded) to 6.6 (devices); pitch 0.05 to 0.3 to 0.2; target shifts to x 0.85, z 0.6 in chapter 3 and x 0.35, y -0.25, z 0.9 for devices.

Materials and light: MeshStandardMaterial, matte (roughness 0.56 to 0.62) for orange/green, satin charcoal (0.4) so letters read on charcoal; RoomEnvironment PMREM at 0.55 intensity; warm key DirectionalLight with 1024 shadow map, cool rim light, low ambient; NeutralToneMapping to keep brand hues; PCFShadowMap (PCFSoft was removed in r187).

Textures: screenshots load with TextureLoader after the first frame (sRGB, anisotropy up to 4) and trigger a re-render. Keyboard and grid are CanvasTextures. No GLB/Blender assets: runtime extrusion from the vector master was enough and keeps the logo exact.

Budget: renders only when T or pointer changes or after a texture loads; IntersectionObserver and `visibilitychange` pause; DPR cap 1.75 (1.5 narrow); governor lowers DPR then disables shadows when average frame time > 30 ms; `dispose()` frees geometry, materials, textures, renderer, on `pagehide`; `webglcontextlost` falls back to posters. three chunk ~619 KB raw (about 150 KB gzip), loaded only after `load` + idle on capable devices.

Fallbacks: stage `data-mode` = `static` (no WebGL, software renderer, low memory or cores, Save-Data, or no JS: poster per chapter group, CSS crossfade), `still` (reduced motion: posters, no transitions), `loading`, `live`. The SVG landscape is CSS-driven from `--story-t` in every mode. All copy is server-rendered HTML; the stage is `aria-hidden`.

## 5. Brand assets

| Asset | Path |
|---|---|
| Brand guide | `TWIN-LAKES-WEB-CO-BRAND-GUIDE.md` (repo root); older copy in project files `twinlakeswebco/assets/BRAND-GUIDE.md` |
| Monogram (official, schema.org logo) | `assets/twin-lakes-tlwc-monogram.svg` / `.png`; copied to `v2/public/assets/brand/` |
| Primary horizontal logo | `assets/twin-lakes-primary.svg` (same file in project files `assets/logo/`) |
| Wordmark sprite (derived, letters as currentColor) | `v2/public/assets/brand/wordmark-sprite.svg` |
| Stacked wordmark | `assets/twin-lakes-stacked-wordmark.svg` |
| Favicons | `assets/favicon.svg`, `assets/twin-lakes-favicon.svg` |
| TL monogram variant (not used) | `assets/TWIN-LAKES-MONOGRAM-1000.png` |
| Headshots | `assets/headshot-*.{jpg,webp}` copied to `v2/public/assets/people/` |
| Client screenshots (captured 2026-12-10 via Firecrawl from live sites) | `v2/public/assets/work/next-gen-window-cleaning-{desktop,desktop-960,mobile}.webp`, `ground-pros-desktop*.webp`, `hannah-keown-homes-desktop*.webp` |
| Story posters (generated) | `v2/public/assets/story/` |
| Lake silhouettes | **none exist** in repo or project files; placeholders in `v2/src/lib/landscape.ts` |
| Existing 3D model (production workspace) | `assets/models/twin-lakes-web-co.glb` (not used) |

Client permission to publish screenshots is required (`assets/work/README.md`) and has not been confirmed; entries carry `permission: pending`.

## 6. Unfinished work and known issues

1. **Chapter 3 framing is crowded.** Files: `monogram-scene.ts`, `pose()` (yaw, pitch, `camTarget`, `widthNeeded`, `EXPLODE`). Observed: layers overlap in depth and the monogram sits toward the right edge; see `docs/2.0/references/story-chapters-desktop.png` (frames 3 and 4) and `posters-exploded-and-devices.png`. Expected: four clearly separated, readable layers, centered, like an exploded axonometric. Cause: camera looks too close to the explode axis. Tried: assembly yaw 0.66 to 0.92, target x 0 to 0.85, widths 5.4 to 6.4, larger offsets; improved but not solved. Next: use a near-side elevation (yaw around 1.15) or add a small per-layer x/y stagger, and frame on the bounding box of the four layers each frame. Regenerate posters afterwards (`tests/posters.mjs`, then the Pillow resize used: save native size at 1200 and 720 width, keep aspect, WebP q82).
2. **Lake silhouettes are placeholders.** `src/lib/landscape.ts` `LAKES`. Schematic, positioned correctly relative to Leitchfield but not traced from survey data; captions read "schematic". Next: get the verified silhouettes from Casey (or OSM-derived outlines with attribution) and replace `main`/`arms` with traced paths. Do not ship placeholders.
3. **Screen textures (fixed, verify on device).** Bug was textures loaded without scheduling a render, so screens stayed white. Fixed by calling `schedule()` in `loadTex`. Verified in headless SwiftShader only.
4. **Poster vs. live framing mismatch.** Posters are rendered at a 0.96 aspect; live framing adapts to the stage aspect, so the swap on load can shift slightly. Next: render posters per breakpoint or crossfade longer.
5. **Mobile.** Chapter blocks use min-height (46 to 88svh) for scroll room; on very short phones the stage covers half the screen. Real-device check needed; consider static mode below 360 px wide.
6. **Lighthouse runs used the static path.** Lighthouse's SwiftShader is rejected by `gpu.ts`, so its scores reflect the fallback. Measure the live scene separately with `?scene=force` (CPU/GPU traces, memory) and on real hardware.
7. **SEO 66 to 69 in Lighthouse** is only `is-crawlable`, caused by the intentional preview noindex. Production metadata (titles, descriptions, OG, JSON-LD, sitemap) is not yet ported; `Base.astro` lacks JSON-LD.
8. **Package prices**: brief says "Starting at"; production says "starter price". The concept uses "starting at" except The Dock. Confirm with Casey.
9. **CTAs**: brief uses Start a Project / Explore My Work; brand guide approves Request a Quote / View My Work. Concept follows the brief; record the decision.
10. Featured project choice: Next Gen Window Cleaning (launched, has case study and real phone/desktop screenshots, shows "serving anywhere"). Caney Creek Trucking & Garage, Kentucky Catholic, and Tiara Tally were in the brief but have no status or assets in the repo; excluded until verified.

## 7. Design intent

- Feel: a physical, machined brand sculpture under studio light on a matte charcoal stage, with architectural drawing details (corner ticks, FIG. captions, mono index marks, coordinates "37.48° N / 86.29° W" for Leitchfield). Calm, precise, scroll-linked only; no autoplay spectacle.
- Intentional: the monogram is mounted on a cream plate because charcoal letters need a light ground to read, and the plate *is* the laptop lid later (16:10-ish proportions chosen for that). The slash from the wordmark is the system's index mark ("05 / Services"). Square corners everywhere except buttons (6px) and device glass. Orange text uses `--orange-ink` on cream for contrast; button text is charcoal on orange (white fails).
- Layer meanings: Design = the colored artwork; Development = its edges (wireframe), which become the keyboard; Search visibility = outline plus range rings with a pin that becomes the phone; Infrastructure = the plate and its grid, which becomes the laptop.
- Transition into portfolio: chapter 5 copy is the featured case study while the stage holds the devices; when the sticky stage releases, "04 / More work" continues with screenshot cards and an index list.
- Must not be redesigned: the logo and wordmark artwork, brand colors, headline, package names and prices, the five-chapter structure.
- Placeholders: lake shapes, featured-project choice pending permission, blog images copied at build.
- Rejected: Orbit's raymarched droplet shader (wrong geometry model), vertex morphing between monogram and devices (brief forbids; incompatible topology), GLB/Blender pipeline (unnecessary), GSAP/Lenis (scroll hijack, extra weight), Tailwind (token CSS is enough), dimming inactive craftsmanship steps (failed contrast; replaced by an orange rule).

## 8. Roadmap (prioritized)

1. Fix chapter 3 framing (issue 1); regenerate posters.
2. Replace lake placeholders with verified silhouettes (issue 2).
3. Polish chapters: verify on Chrome, Safari, Firefox, Edge and a real phone; tune mobile framing; consider DOM leader labels for the four layers.
4. Finish `/design/` (form fields, focus states, dark-mode stage samples) and write `DESIGN_SYSTEM.md`.
5. Homepage: add JSON-LD and production metadata, confirm copy decisions (issues 8, 9), client screenshot permissions.
6. Tests: Playwright suite (routes, links, console errors, reduced motion, `?scene=off`, keyboard), axe-core, Lighthouse mobile on static and `?scene=force`, CLS/INP, memory.
7. Cloudflare Pages preview from `v2/` (build `npm run build`, output `v2/dist`), separate project, no custom domain, keep noindex; needs Casey to reconnect Cloudflare.
8. Write the eight `docs/2.0/*.md` files and `REVIEW_CHECKPOINT.md`; update `AGENTS.md`; stop for owner approval. Phase 5 and 6 remain unauthorized.

## 9. Validation actually performed

- `astro build`: passes, 7 routes, no errors (one harmless Vite note was removed).
- Headless Chromium + SwiftShader with `?scene=force`: all five chapters render; screenshots in `docs/2.0/references/`. No page errors; remaining console noise is SwiftShader "GPU stall due to ReadPixels" from `preserveDrawingBuffer` in debug mode.
- Full-page screenshots desktop 1440 and mobile 390, light and dark (design page): no failed requests after blog images were made local.
- Lighthouse 13 (mobile default, local preview, static fallback path):

| Route | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 69 | 0.9 s | 0 | 40 ms |
| `/prototype/monogram/` | 100 | 100 | 100 | 66 | 0.9 s | 0 | 20 ms |
| `/work/next-gen-window-cleaning/` | 100 | 100 | 100 | 69 | 0.8 s | 0.032 | 0 ms |
| `/design/` | 100 | 100 | 100 | 66 | 0.8 s | 0.029 | 30 ms |

  SEO failures are only `is-crawlable` (intentional noindex).
- **Not run:** axe-core, screen readers, keyboard walkthrough, other browsers, real devices, slow network, memory profiling, live-scene Lighthouse/INP, `scripts/check_brand.py` against v2.

## 10. Visual references

`docs/2.0/references/`: `story-chapters-desktop.png` (T = 0, 1.6, 2.5, 2.9, 3.3, 3.55, 3.8, 4.6), `posters-exploded-and-devices.png`, `home-desktop-top.png`, `home-packages.png`, `home-mobile-strip.png`, `case-study-desktop.png`, `design-system-dark.png`.
