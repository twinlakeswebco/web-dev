# Motion storyboard

Native page scroll controls T from 0 to 5. No scroll interception, autoplay or vertex morphing.

| T | Chapter | Visible action | Still mode |
|---|---|---|---|
| 0–1 | Arrival | Official extruded monogram on a cream plate, soft pointer lean | Poster 1 |
| 1–2 | Roots | Assembly rotates; contour study becomes circuit lines | Poster 1 plus landscape |
| 2–3 | Craftsmanship | Design, Development, Search visibility and Infrastructure separate | Poster 3 |
| 3–4 | Transformation | Plate hinges into lid; base extends; wire settles into keyboard; art enters screen; search pin becomes phone | Device poster |
| 4–5 | Proof | Laptop and phone settle beside featured case-study copy | Device poster |

Chapter 3 now uses 1.65 / 3.3 / 4.95 scene-unit offsets, yaw 1.18 radians, and camera fitting against visible object bounds. The camera projects all bounding-box corners onto its view axes and includes depth, horizontal/vertical aspect, and edge margins. Shadow floor is excluded from fit. Pointer lean is included before measuring.

Textures schedule their own render and declare sRGB. Texture failures return to a poster; callbacks after disposal free their textures. The wire follows the keyboard in lid-local coordinates. The transformation remains an assembly of real parts, with the monogram occluded by the screen, not crossfaded into unrelated geometry.

Reduced motion downloads no scene module. Runtime preference changes dispose/restart the scene. Context loss restores stills. Offscreen/hidden tabs pause. No-JavaScript content retains navigation, headline, prose and proof imagery locally.

Owner review: inspect T=2.92 for separation, 3.3/3.55/3.8 for assembly and 4.7 for device composition. Confirm pacing during native scrolling in both directions, not just pinned screenshots.

Client-bearing regenerated device posters go to ignored local test results. Public device posters show neutral screens explicitly labeled pending approval. Verified lake silhouettes remain outstanding; provisional lake strokes are shown only in development and omitted from the public review build. Contours are an artistic study, not survey data.
