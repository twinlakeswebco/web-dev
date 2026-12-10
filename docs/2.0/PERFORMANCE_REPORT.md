# Verification report

Date: 2026-12-10. Independent continuation from `53e3a46`. Tests ran on this Mac; browser automation is not physical-device testing.

## Lighthouse navigation runs

Default mobile throttling, built static output at localhost:4322, Lighthouse installed in package lock. `node tests/performance.mjs` reproduces the static and forced SwiftShader runs.

| Path | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|---:|
| scene=off | 100 | 100 | 100 | 69 | 0.909s | 0 | 0ms |
| scene=force, SwiftShader | 69 | 100 | 100 | 69 | 0.903s | 0 | 5723ms |

The forced software path **does not meet** the 95+ performance target. The production capability gate rejects software renderers; forced mode exists to expose its cost. These results do not prove 95+ on supported physical GPUs. No field INP claim is made; TBT is not INP. No sustained real-device thermal, GPU memory or battery profiling was performed. Keep this as an owner-review limitation, not a passed release gate.

SEO remains 69 because this preview intentionally blocks indexing. Preserve noindex. Full production metadata parity is separate work, documented in PRODUCTION_PARITY.

## Functional and accessibility checks

- Astro build independently passes. Astro checking exposed and fixed two inherited Three.js typing/API mismatches.
- 22 distinct Chromium/WebKit checks passed across the route/accessibility suite and targeted built-output scene regressions, with WebKit WebGL-specific tests deliberately skipped: six routes at 320, 390, 768, 1024 and 1440px; one h1; noindex; loaded image errors; horizontal overflow; axe WCAG tags in light/dark; open mobile menu; keyboard skip link; appearance toggle; no JavaScript; reduced motion; live texture readiness, runtime preference switching and context-loss fallback.
- Four built-output Chromium scene regressions passed after the final lifecycle correction: texture readiness/runtime reduced motion/context loss; native reverse scroll; simulated persisted pagehide/pageshow restoration; failed texture fallback. Persisted lifecycle simulation is not a claim of physical-browser bfcache verification.
- The separate native-scroll regression passed through chapters 5, 3 and 1, returned T to zero, and checked a bounded geometry count. This is not a heap leak proof.
- Real defects corrected: light-on-light stage dropdown, tablet package overflow, case-study minimum column width, long domain overflow, infinite motion samples without pause, static mode after page lifecycle changes (a built-output retest exposed a lost-context reuse bug; corrected by replacing the canvas before remount), invalid pinned timeline inputs, late texture callbacks and frame clock reset.
- WebKit uses Option-Tab for link focus in the macOS keyboard-navigation convention.
- Firefox download completed but process launch failed with “Could not find profile folder.” A second attempt with a different temporary directory also failed. Firefox remains unverified, not a pass. Edge and physical Safari/Chrome are untested.
- Impeccable detector returned `[]` for the changed UI targets. Independent visual inspection retained the incumbent editorial system and verified more legible separation in chapter 3. Deterministic detector success is not visual or WCAG certification.

## Dependency audit

`npm audit` reports four moderate findings through Astro → svgo → css-select → css-what, relating to CSS selector parsing/serialization. The suggested automatic fix downgrades Astro across major versions; it was not applied. No visitor-supplied SVG is processed by this static preview. Track upstream compatible remediation before release.

## Remaining manual release gates

Screen reader (VoiceOver/NVDA), physical phones, browser Back cache behavior, Firefox/Edge, 200%/400% zoom, slow-network interaction during the whole animation, real GPU frame/memory traces and field INP remain unverified. The automated suite and frame counters do not replace these checks.

## Deployed preview checks

The isolated Pages deployment served homepage, design system, prototype and case study with HTTP 200 and X-Robots-Tag noindex/nofollow. robots.txt disallows all. A client screenshot URL and client-bearing device poster URL both returned 404, while the neutral review poster returned 200 image/webp. The public build guard passed.

## Follow-up: live performance, verified lakes and Hannah, 2026-12-10

A fresh isolated baseline build of commit `51e088b` at localhost:4323 was compared with the revised built output at :4322 using the same Lighthouse script, default mobile throttling and SwiftShader. Runs were sequential, with no other browser benchmark running.

| Build / path | Performance | Accessibility / best practices | SEO | LCP | CLS | TBT |
|---|---:|---:|---:|---:|---:|---:|
| Fresh 51e088b / off | 100 | 100 / 100 | 69 | 0.906s | 0 | 0ms |
| Fresh 51e088b / force | 69 | 100 / 100 | 69 | 0.903s | 0 | 5515ms |
| Revised / off | 100 | 100 / 100 | 69 | 1.053s | 0 | 0ms |
| Revised / force | 70 | 100 / 100 | 69 | 1.052s | 0 | 2763ms |
| Final / off | 100 | 100 / 100 | 69 | 1.054s | 0 | 0ms |
| Final / force | 71 | 100 / 100 | 69 | 1.052s | 0 | 2174ms |

Forced live TBT fell about 61% in the final run (about 50% in the earlier run); the 95+ target is still unmet. The five chapters, original triangle detail and lighting were preserved. Hero draw calls fell 18 → 12 with the same 41,168 rendered triangles including the shadow pass. Geometry allocations observed after the scroll sweep fell 33 → 20. These are structural wins, not evidence of 60fps on phones.

The seven-second, 4× CPU-throttled software scroll sample varied substantially (initial baseline median 33.4ms / p95 183.3ms; optimized sample 50ms / 300ms). Sustained frame-rate improvement is **not established**. Native WebGL context creation and software-driver synchronization remain significant. Use physical GPU and thermal tests for the next performance decision; do not lower animation detail to make a software score look better. Raw Lighthouse, profile and visual captures are retained locally under `v2/.artifacts/review-2026-12-10/` (ignored).

Revised built output: 25 Chromium/WebKit tests passed, five WebKit-specific WebGL tests intentionally skipped. Added checks cover Hannah as the single featured entry, closed lake polygons, and baked-lighting failure fallback. Existing reverse-scroll, texture failure, runtime reduced-motion, context-loss, persisted lifecycle, keyboard, six-route/five-width and light/dark axe checks passed. Astro check returned zero errors, warnings or hints. Public asset exclusion and noindex checks passed.

Visual review covered T=0, 1.65, 2.92, 3.55, 4.7 at 1440×900 and 390×844. Hannah's actual screenshots fit both screens with matching aspect ratios. No page errors were recorded. Lake provenance and an unobscured review SVG are documented in LAKE_PROVENANCE.md. No physical-device, screen-reader, Firefox or Edge pass is implied.


### Approved Hannah publication checkpoint

The owner explicitly approved Hannah screenshots for the review URL. Content records `permission: review-only`; this does not grant production release or permission for other clients. The public-output guard now requires exactly Hannah's three screenshot files and her two approved device posters, rejects other client assets and all local directories, and retains noindex. The full built-output suite again passed 25 tests with five WebKit WebGL skips after enabling the real images. A subsequent Lighthouse run with Hannah's actual textures measured static 100 / live 71, live TBT 2199ms, LCP 1.052s and CLS 0; accessibility and best practices remained 100.
