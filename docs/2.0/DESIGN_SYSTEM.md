# Design system

The incumbent implementation is authoritative: `v2/src/styles/tokens.css`, `global.css`, and `/design/`. The original brand guide remains unchanged.

## Foundations

Eight brand values: orange #F47A3C, deep orange #D6602A, charcoal #242424, cream #F6F1E8, soft cream #FBF8F3, green #64745A, gray #D9D6D0, white #FFFFFF. Derived orange and green inks are used for small text on cream; semantic surface/ink/line/focus tokens switch in dark mode. `.theme-stage` maintains an always-charcoal specimen.

Archivo variable carries editorial headings. Inter variable carries copy and controls. System monospace is reserved for indices and figure labels. Preserve the official wordmark sprite and master monogram outlines. The 3D object is an explicit exception to the flat-logo rotation rule.

Fluid typography and gutter; 4px spacing foundation. Mostly square frames, 6px controls, rounded device glass. Architectural tick marks and slash indices remain intentional identity features. Package art is deterministic vector geometry.

## Components and behavior

The preview demonstrates primary/secondary/text buttons, default inputs, helper text, invalid email and recovery text, disabled controls, select, textarea, stage controls, typography, palette, spacing, package art and motion. Demo fields never submit data or call customer integrations. Focus is a visible contrasting 2px outline; fields inherit typography and semantic colors. Invalid fields use `aria-invalid` and an associated explanation.

Motion samples start paused and have a play/pause control. Reduced motion disables spatial transitions and the WebGL story, while retaining readable still content. No global 0.01ms animation override. Header menu works as native details without JavaScript and closes on Escape when enhanced. Theme control is hidden without JavaScript.

## Responsive rules

Story switches to two columns at 56rem; navigation at 64rem. Package comparison rows require 80rem to accommodate actual content; below that they stack. Case-study columns cannot exceed the container and long domains wrap. Type and motion specimens stack below 40rem. Short mobile stages use 38svh instead of 56svh.

## Verification

Chromium and WebKit layouts checked at 320, 390, 768, 1024 and 1440px. Axe checks run on all six HTML routes in both appearances, including the open mobile menu. Impeccable detector returned no findings on changed UI targets. These checks do not replace manual screen-reader and physical-device testing.
