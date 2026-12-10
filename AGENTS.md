# Twin Lakes Web Co. 2.0

Read `docs/2.0/CODEX_HANDOFF.md` and `docs/2.0/REVIEW_CHECKPOINT.md` before continuing.

- Work on `twin-lakes-2.0`, in `v2/`. Preserve Claude's five-chapter story, official vector artwork, eight brand colors, typefaces, headline, package names and prices.
- Read the root brand guide. Use first person singular; no invented outcomes, retired branding, or em dashes in public copy.
- Never modify `main`, root generated production files, DNS, existing Workers, databases, integrations, or production deployment settings. Never submit test inquiries to live forms.
- Phase 5 migration and Phase 6 production release require explicit owner approval. The current deliverable stops at Phase 4 review.
- The owner approved Start a Project / Explore My Work and Starting at on 2026-12-10.
- The owner approved Hannah Keown Homes screenshots for the isolated public review URL on 2026-12-10. Next Gen and Ground Pros remain local-only. Default `npm run build` allows only the three Hannah screenshot files and approved Hannah posters; other client assets are removed. Never deploy an `INCLUDE_CLIENT_SCREENSHOTS=1` build without new permission. Existing screenshot files in the original public Git history do not establish permission to publish them on the preview.
- Preview must retain noindex metadata, robots disallow, and X-Robots-Tag. No custom domains or production resource bindings.
- Baked scene assets are checked before builds. With the dev server running, npm run bake:scene regenerates exact geometry and studio lighting after SVG or Three upgrades. See docs/2.0/ANIMATION_ARCHITECTURE.md.
- Node 24 recommended. In `v2/`: `npm ci`, `npm run check`, `npm run build`. Run `npx playwright install` once; `npm run test:e2e` needs the server on :4321. `npm run posters` regenerates approved Hannah and neutral posters. `npm run capture:hannah` regenerates the approved high-resolution desktop/mobile captures. Ignored local asset directories are always stripped from output.
- Commit only intentional scoped paths. This repository has both `assets/TWIN-LAKES-WORDMARK.png` and `assets/twin-lakes-wordmark.png`; a case-insensitive Mac clone shows a dirty production asset immediately. Do not stage or attempt to repair that unrelated collision.
- Files in a ChatGPT project's synced `sources/` are read-only references.
