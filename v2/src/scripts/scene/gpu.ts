/**
 * Whether this device should run the WebGL story at all.
 *
 * Adapted from Astro Orbit's `src/scripts/gpu.ts`
 * (https://github.com/hansmartensdev/Astro-Orbit, MIT License,
 * Copyright (c) 2026 Southwell Media, Copyright (c) 2026 Hans Martens).
 * The full notice is in v2/THIRD_PARTY_NOTICES.md.
 *
 * WebGL alone is not enough: without a real graphics chip the browser renders
 * in software (SwiftShader, llvmpipe), which blocks the main thread on every
 * frame. Those devices, and devices that report very little memory or very few
 * cores, get the static story instead. This is a capability check for real
 * visitors on weak hardware; it does not look for Lighthouse or any test agent.
 */
let answer: boolean | undefined;

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export function canRunScenes(): boolean {
  if (answer !== undefined) return answer;
  answer = false;
  try {
    const params = new URLSearchParams(location.search);
    // Development override, used by the test suite to measure the animated path
    // under software rendering. Never linked from the site.
    if (params.get('scene') === 'force') return (answer = true);
    if (params.get('scene') === 'off') return answer;

    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return answer;
    if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 2) return answer;
    if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return answer;

    const canvas = document.createElement('canvas');
    const options = { failIfMajorPerformanceCaveat: true };
    const gl = (canvas.getContext('webgl2', options) ?? canvas.getContext('webgl', options)) as
      | WebGLRenderingContext
      | null;
    if (!gl) return answer;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    answer = !SOFTWARE.test(renderer);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    answer = false;
  }
  return answer;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
