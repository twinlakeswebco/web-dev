/**
 * Story controller. Small, dependency-free, and runs everywhere.
 *
 * It turns native scroll position into one story value T (0..5, one unit per chapter),
 * publishes it as the CSS custom property --story-t and data-chapter on the stage (the SVG
 * landscape layer and the static fallback read those), and, only on a capable device without
 * a reduced-motion preference, downloads three.js and the monogram scene after the page has
 * loaded. Scrolling is never intercepted, smoothed, or locked.
 */
import { canRunScenes, prefersReducedMotion } from './gpu';
import type { SceneHandle } from './monogram-scene';

const CHAPTERS = 5;

export function initStory(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('[data-stage]');
  let canvas = root.querySelector<HTMLCanvasElement>('[data-stage-canvas]');
  const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-chapter]:not([data-stage])'));
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
  if (!stage || !canvas || chapters.length !== CHAPTERS) return;

  const debug = new URLSearchParams(location.search).has('debug');
  const pinned = new URLSearchParams(location.search).get('t'); // test hook: freeze T
  let starts: number[] = [];
  let end = 0;
  let T = 0;
  let scene: SceneHandle | null = null;
  let inView = true;
  let ticking = false;
  let generation = 0;
  let starting = false;
  let suspended = false;

  /** Chapter i begins when its top reaches 55% of the viewport (chapter 1 begins at 0). */
  function measure() {
    const vh = window.innerHeight;
    const y = window.scrollY;
    starts = chapters.map((el, i) => {
      const top = el.getBoundingClientRect().top + y;
      return i === 0 ? 0 : top - vh * 0.55;
    });
    const rootRect = root.getBoundingClientRect();
    end = rootRect.bottom + y - vh * 1.05;
    update();
  }

  function compute(): number {
    if (pinned !== null && Number.isFinite(Number(pinned))) return Math.min(5, Math.max(0, Number(pinned)));
    const y = window.scrollY;
    for (let i = CHAPTERS - 1; i >= 0; i--) {
      if (y >= starts[i]) {
        const next = i < CHAPTERS - 1 ? starts[i + 1] : end;
        const t = Math.min(1, Math.max(0, (y - starts[i]) / Math.max(1, next - starts[i])));
        return i + t;
      }
    }
    return 0;
  }

  function update() {
    ticking = false;
    T = compute();
    const chapter = Math.min(CHAPTERS, Math.floor(T) + 1);
    stage!.style.setProperty('--story-t', T.toFixed(4));
    if (stage!.dataset.chapter !== String(chapter)) {
      stage!.dataset.chapter = String(chapter);
      chapters.forEach((c, i) => c.toggleAttribute('data-current', i + 1 === chapter));
    }
    // Craftsmanship steps: four equal parts of chapter 3
    const step = T >= 2 && T < 3 ? Math.min(4, Math.floor((T - 2) * 4) + 1) : 0;
    steps.forEach((s, i) => s.toggleAttribute('data-current', i + 1 === step));
    scene?.setProgress(T);
  }

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  window.addEventListener('resize', measure, { passive: true });
  measure();

  // Header colour follows whether the charcoal story is under it.
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (header) {
    const io = new IntersectionObserver(
      ([e]) => header.toggleAttribute('data-on-stage', e.isIntersecting),
      { rootMargin: `0px 0px -${Math.max(0, window.innerHeight - 70)}px 0px` },
    );
    io.observe(root);
  }

  // ---- Progressive enhancement: the WebGL scene ----------------------------------
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = prefersReducedMotion();
  const capable = canRunScenes();
  stage.dataset.mode = reduced ? 'still' : capable ? 'loading' : 'static';


  const start = async () => {
    if (scene || starting || suspended || motion.matches || !capable) return;
    const ticket = ++generation;
    starting = true;
    stage.dataset.mode = 'loading';
    try {
      const mod = await import('./monogram-scene');
      if (ticket !== generation) return;
      // A disposed renderer deliberately loses its WebGL context. A fresh canvas
      // avoids trying to construct the next renderer on that permanently lost context.
      const freshCanvas = canvas!.cloneNode(false) as HTMLCanvasElement;
      canvas!.replaceWith(freshCanvas);
      canvas = freshCanvas;
      const mounted = await mod.mountMonogramScene(canvas, {
        svgUrl: '/assets/brand/twin-lakes-tlwc-monogram.svg',
        screens: {
          desktop: stage.dataset.clientScreens === 'true' && new URLSearchParams(location.search).get('screens') !== 'withheld' ? '/assets/work/next-gen-window-cleaning-desktop.webp' : '/assets/brand/review-desktop.svg',
          mobile: stage.dataset.clientScreens === 'true' && new URLSearchParams(location.search).get('screens') !== 'withheld' ? '/assets/work/next-gen-window-cleaning-mobile.webp' : '/assets/brand/review-mobile.svg',
        },
        debug,
        onFirstFrame: () => { if (ticket === generation) stage.dataset.mode = 'live'; },
        onFail: () => { if (ticket === generation) fail(); },
      });
      if (ticket !== generation) { mounted.dispose(); return; }
      scene = mounted;
      scene.setProgress(T);
      scene.jump();
      scene.setActive(inView && !document.hidden);
    } catch (err) {
      if (debug) console.warn('[story] scene unavailable', err);
      if (ticket === generation) fail();
    } finally {
      if (ticket === generation) starting = false;
    }
  };

  function fail() {
    generation++;
    starting = false;
    stage!.dataset.mode = motion.matches ? 'still' : 'static';
    scene?.dispose();
    scene = null;
  }

  // Pause when the stage is off screen or the tab is hidden.
  const vis = new IntersectionObserver(([e]) => {
    inView = e.isIntersecting;
    scene?.setActive(inView && !document.hidden);
  });
  vis.observe(stage);
  document.addEventListener('visibilitychange', () => scene?.setActive(inView && !document.hidden));

  // Pointer lean (fine pointers only)
  if (window.matchMedia('(pointer: fine)').matches) {
    stage.addEventListener(
      'pointermove',
      (e) => {
        const r = stage.getBoundingClientRect();
        scene?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      },
      { passive: true },
    );
    stage.addEventListener('pointerleave', () => scene?.setPointer(0, 0), { passive: true });
  }

  window.addEventListener('pagehide', () => { suspended = true; fail(); });
  window.addEventListener('pageshow', (event) => {
    suspended = false;
    if (event.persisted) { measure(); void start(); }
  });
  motion.addEventListener('change', () => {
    fail();
    if (!motion.matches) void start();
  });

  // Load after the page is interactive and idle, so the scene never competes with
  // the headline, navigation, or calls to action.
  const go = () => ('requestIdleCallback' in window ? requestIdleCallback(() => start(), { timeout: 2500 }) : setTimeout(start, 300));
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
