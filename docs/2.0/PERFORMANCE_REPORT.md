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
