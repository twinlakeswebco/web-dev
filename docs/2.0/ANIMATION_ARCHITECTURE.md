# Animation architecture

Astro static HTML is primary. `Story.astro` owns semantic chapters, decorative stage, fallback pictures and metadata. `story.ts` maps document position to T, updates chapter/step state and lazily imports `monogram-scene.ts`. `gpu.ts` gates WebGL for capability, low-resource and save-data devices; reduced motion is an independent veto.

Scene hierarchy: root pointer rotation → assembly → hinged lid frame (shell, face, grid, screen, artwork, edges, search rings); deck pivot (base, keyboard, trackpad); phone. Geometry comes from the exact production SVG, mirrored with winding correction. No external model pipeline or framework runtime was introduced.

The camera starts with the original hero choreography, then blends toward the center and fitted distance of visible parts. Bounds include the artwork, rings, phone, lid and extending base, not the floor. All dimensions are stage-aspect aware. Chapter positions remain deterministic, supporting reverse scroll and pinned test poses.

Render scheduling: changes to progress, pointer, size, textures and active state request a frame. Frame time is measured between consecutive frames without resetting the clock on every scheduled continuation. DPR cap and shadow reduction are retained. GPU counters in debug mode include geometry/texture counts and texture readiness.

Lifecycle: generation tickets prevent an async mount from taking over after a preference or page transition; pagehide disposes and restores posters; persisted pageshow restarts on a fresh canvas, because a deliberately lost WebGL context cannot be reused. Reduced-motion listeners work when preference is initially enabled and when it changes. Texture callbacks after disposal release newly loaded resources. ResizeObserver and renderer resources are released by scene disposal.

Known limits: software-rendered test timing is not physical GPU evidence. Bounding boxes are conservative and may leave extra whitespace. Mobile posters preserve the existing portrait artwork ratio; exact live/poster pixel alignment at every aspect is not guaranteed. Artwork-load failures dispose renderer/material/environment resources before rethrowing. Profile repeated construction and teardown on real hardware before production.

Dependencies remain Astro, Three.js and the two font families at runtime. TypeScript 6 is used because the current Astro checker declares support for 5/6, not the handoff's TypeScript 7. No forced peer-dependency override.
