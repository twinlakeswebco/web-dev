# Phase 4 owner review

Status: implementation review, not production-ready or migration approval. Updated 2026-12-10.

## Review locally

Checkout: `/Users/casey/Documents/web-dev/twinlakeswebco-2.0`, branch `twin-lakes-2.0`, continued from Claude `53e3a46`. The original shared asset directory was not a checkout and was not modified.

In `v2/`, run `npm ci && npm run dev`. Open http://localhost:4321/ for the complete local concept, /prototype/monogram/ for the animation, /design/ for components, and the three /work/ examples. All client screenshots remain available locally; only Hannah is approved for the public review URL. Do not publish the local development server.

## Changes to review

1. Chapter 3: four visibly separated layers and camera fit based on actual bounds.
2. Transformation: hinged plate to laptop, wire to keyboard, pin to phone. Texture readiness and error handling are tested.
3. Design preview: input/help/error/disabled states, focus on light and charcoal, mobile type/motion examples, optional play/pause samples.
4. Homepage: retained creative direction, responsive package comparison, semantic metadata and native navigation.
5. Public preview: approved Hannah captures on the devices; other client screenshots excluded. Verified USGS lake outlines included with attribution and an unobscured review SVG.

## Confirmed owner choices

Start a Project / Explore My Work; Starting at; Hannah screenshots approved for the isolated review URL on 2026-12-10, with Next Gen and Ground Pros still local-only. Existing source screenshots in the original public Git history do not confer publication rights; no history rewrite was attempted.

## Open gates

- Owner visual review of the verified USGS lake illustration; provenance is documented in LAKE_PROVENANCE.md.
- Permission for Next Gen and Ground Pros screenshot sets. Hannah is cleared for the review URL.
- Forced-software live performance misses target (71), despite about 60% lower blocking time; physical GPU/mobile performance remains unmeasured.
- Physical-device and screen-reader testing, Firefox/Edge, full memory/interaction profiling.
- Full migration parity and production release require separate explicit authorization.

## Isolation

No main changes, DNS changes, existing Worker/database modifications, live form submissions or production integration changes. Root asset filename collision is pre-existing in the Git tree and excluded from commits. Only v2, this documentation and AGENTS.md are intended change surfaces.

Isolated Cloudflare Pages review: https://twin-lakes-2-review.pages.dev

Project `twin-lakes-2-review` in the owner's original Cloudflare account. Git source is `twinlakeswebco/web-dev`, branch `twin-lakes-2.0`; other branch previews are disabled. Root `v2`, command `npm ci && npm run build && npm run verify:public`, output `dist`. No custom domains, Workers or database bindings. Only the new project's deployment settings were created. Initial deployment of `a42bd93` succeeded. The subsequent lifecycle checkpoint fixes canvas recreation and adds four passing built-output scene regressions. Automatic builds track this development branch only.

The review URL is public and noindex, not authenticated. Only approved Hannah screenshots and device posters are included; other client screenshots and posters are absent from its build. Local assets already present in the original Git history were not republished as new renders. The cloud build explicitly verifies asset exclusion before deployment. Review approval is not permission to migrate or release production.


## Latest continuation

Hannah Keown Homes replaces Next Gen as the single featured project under 05 / Selected work, including the case-study link and local animated device screens. High-resolution screenshots were captured directly from her live site on 2026-12-10. The owner subsequently explicitly approved publishing Hannah screenshots on the review URL. The high-resolution captures and device posters are committed and allowlisted; no other client permission was broadened. Run `npm run capture:hannah && npm run posters` with the dev server running to reproduce them in another checkout.

The performance checkpoint removes runtime SVG tessellation and room-light generation while preserving geometry and lighting, batches draw calls, and prevents repeated drawing-buffer allocation. See PERFORMANCE_REPORT.md for measured gains and remaining software-rendering limits. Verified lakes replace sketches in both local and public previews. Production remains untouched.
