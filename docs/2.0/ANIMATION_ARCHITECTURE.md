# Animation architecture

Astro static HTML is primary. `Story.astro` owns semantic chapters, decorative stage, fallback pictures and metadata. `story.ts` maps document position to T, updates chapter/step state and lazily imports `monogram-scene.ts`. `gpu.ts` gates WebGL for capability, low-resource and save-data devices; reduced motion is an independent veto.

Scene hierarchy: root pointer rotation → assembly → hinged lid frame (shell, face, grid, screen, artwork, edges, search rings); deck pivot (base, keyboard, trackpad); phone. Geometry comes from the exact production SVG, mirrored with winding correction. No external model pipeline or framework runtime was introduced.

The camera starts with the original hero choreography, then blends toward the center and fitted distance of visible parts. Bounds include the artwork, rings, phone, lid and extending base, not the floor. All dimensions are stage-aspect aware. Chapter positions remain deterministic, supporting reverse scroll and pinned test poses.

Render scheduling: changes to progress, pointer, size, textures and active state request a frame. Frame time is measured between consecutive frames without resetting the clock on every scheduled continuation. DPR cap and shadow reduction are retained. GPU counters in debug mode include geometry/texture counts and texture readiness.

Lifecycle: generation tickets prevent an async mount from taking over after a preference or page transition; pagehide disposes and restores posters; persisted pageshow restarts on a fresh canvas, because a deliberately lost WebGL context cannot be reused. Reduced-motion listeners work when preference is initially enabled and when it changes. Texture callbacks after disposal release newly loaded resources. ResizeObserver and renderer resources are released by scene disposal.

Known limits: software-rendered test timing is not physical GPU evidence. Bounding boxes are conservative and may leave extra whitespace. Mobile posters preserve the existing portrait artwork ratio; exact live/poster pixel alignment at every aspect is not guaranteed. Artwork-load failures dispose renderer/material/environment resources before rethrowing. Profile repeated construction and teardown on real hardware before production.

Dependencies remain Astro, Three.js and the two font families at runtime. TypeScript 6 is used because the current Astro checker declares support for 5/6, not the handoff's TypeScript 7. No forced peer-dependency override.

## Live-performance checkpoint, 2026-12-10

The exact SVG tessellation now runs offline in `scripts/artwork-source.ts`, invoked by `npm run bake:scene` with the dev server running. Geometry retains every triangle, position and normal; the four charcoal glyphs share one draw batch, edge strokes share one batch, and closed outline loops become equivalent line segments. Indexed binary geometry is gzip-packed without numerical quantization. No animation chapter, bevel detail, shadow resolution, DPR ceiling or lighting intensity was reduced.

The original RoomEnvironment PMREM is also baked offline with Three r187. All six faces and all six roughness mip levels are retained as exact half-float samples. Its grayscale channels and opaque alpha permit lossless delta packing. The runtime uploads the restored cubemap, preserves render-target orientation, and bypasses runtime room rendering/filtering. Binary files intentionally use `.bin`, not `.gz`, to avoid servers automatically decoding the payload before DecompressionStream. Failed loads retain the static story.

The bake manifests pin the installed Three version, official SVG hash and payload hashes. `prebuild` verifies them. Re-bake after upgrading Three or changing the vector master; do not hand-edit the binaries. Asset transfer adds about 756 KB compressed in exchange for removing main-thread tessellation and runtime environment generation. Capability-gated, reduced-motion and no-JavaScript visitors do not download these scene assets.

Drawing-buffer size changes are deduplicated. Shader compilation uses compileAsync; synchronous shader diagnostic reads remain enabled during development and disabled in built previews. Anisotropy capability is queried before GPU uploads to avoid draining queued rendering on first texture arrival. Existing full disposal, native scrolling and adaptive quality behavior remain.

Featured project selection comes from the single launched content entry with `featured: true`. Story data attributes supply the corresponding laptop and phone textures; the renderer has no hardcoded client. Hannah's 2026-12-10 captures are 1920×1200 desktop and 780×1690 mobile, matching the device screen aspect ratios. `npm run capture:hannah` captures the live site at 2×/3× and writes the approved WebP derivatives to `public/assets/work/`. `npm run posters` writes approved Hannah stills as `public/assets/story/poster-hannah-*.webp`. The owner explicitly approved Hannah for the public review URL on 2026-12-10. Next Gen, Ground Pros and ignored local asset directories remain excluded.
