/**
 * The Twin Lakes monogram story: one three.js scene driven by one number.
 *
 *   T = 0..1  Arrival         the monogram, mounted on its plate, under studio light
 *   T = 1..2  Roots           the sculpture turns; lakes and contours draw behind it (SVG layer)
 *   T = 2..3  Craftsmanship   four layers separate along the plate's axis, one per step:
 *                             Design (the artwork), Development (its edges),
 *                             Search visibility (its outline and range rings),
 *                             Infrastructure (the plate and its grid)
 *   T = 3..4  Transformation  the plate tilts back into a laptop lid while the base slides out
 *                             of its hinge; the edge layer lies down as the keyboard; the artwork
 *                             dives through the screen as the client site lights up; the search
 *                             pin grows into a phone
 *   T = 4..5  Proof           the devices settle on the featured project
 *
 * The geometry is generated at runtime from the production vector artwork
 * (/assets/brand/twin-lakes-tlwc-monogram.svg), so the sculpture keeps the logo's exact
 * outlines, proportions, orientation, and colors. Nothing is traced or redrawn.
 *
 * Budget: renders only while the stage is on screen and the tab is visible, and only when
 * something moved. Device pixel ratio is capped and a governor lowers it, then drops shadows,
 * when frames run long. Everything is disposed by the returned teardown.
 */
import {
  AmbientLight,
  BufferGeometry,
  Box3,
  CanvasTexture,
  CircleGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineDashedMaterial,
  LineLoop,
  LineSegments,
  Material,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
  type BufferAttribute,
} from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';


export interface SceneOptions {
  svgUrl: string;
  screens: { desktop: string; mobile: string };
  onFirstFrame?: () => void;
  onFail?: (reason: string) => void;
  debug?: boolean;
}

export interface SceneHandle {
  setProgress(t: number): void;
  setPointer(x: number, y: number): void;
  setActive(active: boolean): void;
  jump(): void;
  dispose(): void;
}

// ---------------------------------------------------------------------------
// Small math helpers
// ---------------------------------------------------------------------------
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = MathUtils.lerp;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Eased 0..1 progress of T through [a, b]. */
const seg = (T: number, a: number, b: number) => ease(clamp((T - a) / (b - a)));
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  lerp(cur, target, 1 - Math.exp(-lambda * dt));

// ---------------------------------------------------------------------------
// Dimensions (scene units). The plate doubles as the laptop lid, so it is 16:10-ish.
// ---------------------------------------------------------------------------
const LID_W = 3.9;
const LID_H = 2.55;
const LID_D = 0.09;
const FACE_Z = LID_D / 2 + 0.0015;
const SCREEN_W = 3.52;
const SCREEN_H = 2.2; // 16:10, matches the 1440x900 screenshots
const MONO_W = 3.0;
const MONO_DEPTH = 0.12;
const MONO_Z = FACE_Z + 0.035; // standoff from the plate, so it casts a real shadow
const HINGE_Y = -LID_H / 2;
const PHONE_W = 0.92;
const PHONE_H = 1.94;
const PHONE_D = 0.085;

const EXPLODE = { search: 1.65, wire: 3.3, design: 4.95 };

const BRAND = {
  green: '#64745A',
  orange: '#F47A3C',
  charcoal: '#242424',
  cream: '#F6F1E8',
  greenLight: '#9FB08F',
};

// ---------------------------------------------------------------------------
// Geometry from the vector artwork
// ---------------------------------------------------------------------------
interface Artwork {
  meshes: Mesh[];
  edges: LineSegments[];
  outlines: LineLoop[];
  height: number;
}

/** Mirror geometry in Y in place and keep faces outward-facing. */
function mirrorY(geo: BufferGeometry, scale: number) {
  geo.applyMatrix4(new Matrix4().makeScale(scale, -scale, scale));
  // A mirror reverses triangle winding; swap the 2nd and 3rd vertex of every triangle.
  for (const name of Object.keys(geo.attributes)) {
    const attr = geo.attributes[name] as BufferAttribute;
    const n = attr.itemSize;
    const a = attr.array as Float32Array;
    for (let i = 0; i < attr.count; i += 3) {
      for (let k = 0; k < n; k++) {
        const j1 = (i + 1) * n + k;
        const j2 = (i + 2) * n + k;
        const tmp = a[j1];
        a[j1] = a[j2];
        a[j2] = tmp;
      }
    }
    attr.needsUpdate = true;
  }
}

async function buildArtwork(svgUrl: string, materials: Record<string, MeshStandardMaterial>, lineMat: LineBasicMaterial, outlineMat: LineBasicMaterial): Promise<Artwork> {
  const res = await fetch(svgUrl);
  if (!res.ok) throw new Error(`monogram svg ${res.status}`);
  const data = new SVGLoader().parse(await res.text());

  // viewBox of the production file: 120 94 1323 840
  const vb = { x: 120, y: 94, w: 1323, h: 840 };
  const s = MONO_W / vb.w;
  const cx = vb.x + vb.w / 2;
  const cy = vb.y + vb.h / 2;

  const meshes: Mesh[] = [];
  const edges: LineSegments[] = [];
  const outlines: LineLoop[] = [];

  for (const path of data.paths) {
    const fill = String((path.userData?.style as { fill?: string } | undefined)?.fill ?? '').toUpperCase();
    const mat = materials[fill];
    if (!mat) continue;
    const shapes = path.toShapes();
    const depthSvg = MONO_DEPTH / s;
    const geo = new ExtrudeGeometry(shapes, {
      depth: depthSvg,
      curveSegments: 4,
      bevelEnabled: true,
      bevelThickness: 0.012 / s,
      bevelSize: 0.006 / s,
      bevelSegments: 2,
    });
    geo.translate(-cx, -cy, 0);
    mirrorY(geo, s);
    geo.computeBoundingBox();
    const mesh = new Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    meshes.push(mesh);

    const edgeGeo = new EdgesGeometry(geo, 28);
    edges.push(new LineSegments(edgeGeo, lineMat));

    for (const shape of shapes) {
      const loops = [shape.getPoints(6), ...shape.holes.map((h) => h.getPoints(6))];
      for (const pts of loops) {
        const g = new BufferGeometry();
        const arr: number[] = [];
        for (const p of pts) arr.push((p.x - cx) * s, -(p.y - cy) * s, 0);
        g.setAttribute('position', new Float32BufferAttribute(arr, 3));
        outlines.push(new LineLoop(g, outlineMat));
      }
    }
  }
  if (meshes.length === 0) throw new Error('monogram svg had no brand-colored paths');
  return { meshes, edges, outlines, height: vb.h * s };
}

// ---------------------------------------------------------------------------
// Procedural textures (no image downloads)
// ---------------------------------------------------------------------------
function keyboardTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 400;
  const g = c.getContext('2d')!;
  g.fillStyle = '#2b2a28';
  g.fillRect(0, 0, c.width, c.height);
  const rows = [14, 14, 13, 12, 11];
  const pad = 26;
  const gap = 9;
  const rowH = (c.height - pad * 2 - gap * 5) / 6;
  rows.forEach((count, r) => {
    const w = (c.width - pad * 2 - gap * (count - 1)) / count;
    for (let i = 0; i < count; i++) {
      const x = pad + i * (w + gap);
      const y = pad + r * (rowH + gap);
      g.fillStyle = '#171716';
      g.beginPath();
      g.roundRect(x, y, w, rowH, 7);
      g.fill();
    }
  });
  // space bar row
  const y = pad + 5 * (rowH + gap);
  const unit = (c.width - pad * 2 - gap * 8) / 11;
  let x = pad;
  [1, 1, 1, 1.4, 4.2, 1.4, 1, 1, 1].forEach((u) => {
    g.fillStyle = '#171716';
    g.beginPath();
    g.roundRect(x, y, unit * u, rowH, 7);
    g.fill();
    x += unit * u + gap;
  });
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

function gridTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 640;
  const g = c.getContext('2d')!;
  g.clearRect(0, 0, c.width, c.height);
  const step = 32;
  for (let x = 0; x <= c.width; x += step) {
    g.fillStyle = x % (step * 4) === 0 ? 'rgba(214,96,42,0.55)' : 'rgba(214,96,42,0.22)';
    g.fillRect(x, 0, x % (step * 4) === 0 ? 2 : 1, c.height);
  }
  for (let y = 0; y <= c.height; y += step) {
    g.fillStyle = y % (step * 4) === 0 ? 'rgba(214,96,42,0.55)' : 'rgba(214,96,42,0.22)';
    g.fillRect(0, y, c.width, y % (step * 4) === 0 ? 2 : 1);
  }
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// The scene
// ---------------------------------------------------------------------------
export async function mountMonogramScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<SceneHandle> {
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !!opts.debug,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const narrow = () => (canvas.parentElement?.clientWidth ?? 800) < 560;
  let dprCap = Math.min(window.devicePixelRatio || 1, narrow() ? 1.5 : 1.75);
  renderer.setPixelRatio(dprCap);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 100);

  // Studio light: a soft room for reflections, a warm key from upper left that casts the
  // shadows, a cool rim from behind right to separate charcoal from charcoal.
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;
  room.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose?.();
    (m.material as Material | undefined)?.dispose?.();
  });
  pmrem.dispose();
  track(envRT);

  scene.add(new AmbientLight(0xffffff, 0.12));
  const key = new DirectionalLight(new Color('#fff1e0'), 2.4);
  key.position.set(-4.5, 6, 7.5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -4;
  key.shadow.camera.right = 4;
  key.shadow.camera.top = 4;
  key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 25;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.015;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new DirectionalLight(new Color('#dfe6ff'), 1.1);
  rim.position.set(5, 3, -6);
  scene.add(rim);

  // Materials. Brand colors are authored in sRGB and converted by three's color management.
  const mats = {
    green: track(new MeshStandardMaterial({ color: BRAND.green, roughness: 0.62, metalness: 0 })),
    orange: track(new MeshStandardMaterial({ color: BRAND.orange, roughness: 0.56, metalness: 0 })),
    charcoal: track(new MeshStandardMaterial({ color: BRAND.charcoal, roughness: 0.4, metalness: 0.08 })),
    shell: track(new MeshStandardMaterial({ color: '#33322f', roughness: 0.36, metalness: 0.72 })),
    face: track(new MeshStandardMaterial({ color: BRAND.cream, roughness: 0.86, metalness: 0 })),
    phone: track(new MeshStandardMaterial({ color: BRAND.orange, roughness: 0.4, metalness: 0.4 })),
  };
  const byFill: Record<string, MeshStandardMaterial> = {
    '#64745A': mats.green,
    '#F47A3C': mats.orange,
    '#242424': mats.charcoal,
  };
  const wireMat = track(new LineBasicMaterial({ color: BRAND.cream, transparent: true, opacity: 0, depthWrite: false }));
  const outlineMat = track(new LineBasicMaterial({ color: BRAND.greenLight, transparent: true, opacity: 0, depthWrite: false }));
  const ringMat = track(
    new LineDashedMaterial({ color: BRAND.greenLight, dashSize: 0.06, gapSize: 0.05, transparent: true, opacity: 0, depthWrite: false }),
  );

  let art: Artwork;
  try {
    art = await buildArtwork(opts.svgUrl, byFill, wireMat, outlineMat);
  } catch (error) {
    for (const resource of disposables) resource.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }

  // ---- Hierarchy --------------------------------------------------------------
  //   root (pointer tilt) > assembly (story yaw/position)
  //     lidPivot (hinge) > lidFrame > shell, face, grid, screen, design, wire, search
  //     deckPivot (hinge) > deck, keyboard, trackpad
  //     phone
  const root = new Group();
  const assembly = new Group();
  root.add(assembly);
  scene.add(root);

  const lidPivot = new Group();
  lidPivot.position.set(0, HINGE_Y, 0);
  assembly.add(lidPivot);
  const lidFrame = new Group();
  lidFrame.position.set(0, -HINGE_Y, 0);
  lidPivot.add(lidFrame);

  const shellGeo = track(new RoundedBoxGeometry(LID_W, LID_H, LID_D, 4, 0.045));
  const shell = new Mesh(shellGeo, mats.shell);
  shell.castShadow = true;
  shell.receiveShadow = true;
  lidFrame.add(shell);

  const faceGeo = track(new PlaneGeometry(LID_W - 0.14, LID_H - 0.14));
  const face = new Mesh(faceGeo, mats.face);
  face.position.z = FACE_Z;
  face.receiveShadow = true;
  lidFrame.add(face);

  const gridTex = track(gridTexture());
  const gridMat = track(new MeshBasicMaterial({ map: gridTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
  const grid = new Mesh(track(new PlaneGeometry(LID_W - 0.14, LID_H - 0.14)), gridMat);
  grid.position.z = FACE_Z + 0.0008;
  lidFrame.add(grid);

  const screenMat = track(new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false }));
  const screen = new Mesh(track(new PlaneGeometry(SCREEN_W, SCREEN_H)), screenMat);
  screen.position.set(0, 0.06, FACE_Z + 0.0012);
  lidFrame.add(screen);

  // Layer 1, Design: the artwork itself
  const design = new Group();
  art.meshes.forEach((m) => design.add(m));
  design.position.z = MONO_Z;
  lidFrame.add(design);

  // Layer 2, Development: the artwork's edges
  const wire = new Group();
  art.edges.forEach((e) => wire.add(e));
  wire.position.z = MONO_Z;
  lidFrame.add(wire);

  // Layer 3, Search visibility: flat outlines, range rings, and a pin (the phone seed)
  const search = new Group();
  art.outlines.forEach((o) => search.add(o));
  const rings = new Group();
  for (let i = 1; i <= 5; i++) {
    const circle = new CircleGeometry(0.32 * i, 96);
    const posAttr = circle.getAttribute('position');
    const pts: number[] = [];
    for (let k = 1; k < posAttr.count; k++) pts.push(posAttr.getX(k), posAttr.getY(k), 0);
    circle.dispose();
    const g = track(new BufferGeometry());
    g.setAttribute('position', new Float32BufferAttribute(pts, 3));
    const loop = new LineLoop(g, ringMat);
    loop.computeLineDistances();
    rings.add(loop);
  }
  const PIN = new Vector3(0.95, -0.2, 0); // over the C, where the search "result" lands
  rings.position.copy(PIN);
  search.add(rings);
  search.position.z = MONO_Z;
  lidFrame.add(search);

  // Laptop base: hinged at the plate's bottom edge, starts with zero depth
  const deckPivot = new Group();
  deckPivot.position.set(0, HINGE_Y, 0);
  deckPivot.scale.z = 0.0001;
  assembly.add(deckPivot);
  const deck = new Mesh(track(new RoundedBoxGeometry(LID_W, 0.08, LID_H, 4, 0.04)), mats.shell);
  deck.position.set(0, -0.045, LID_H / 2 + 0.02);
  deck.castShadow = true;
  deck.receiveShadow = true;
  deckPivot.add(deck);
  const kbTex = track(keyboardTexture());
  const kbMat = track(new MeshStandardMaterial({ map: kbTex, roughness: 0.7, transparent: true, opacity: 0 }));
  const keyboard = new Mesh(track(new PlaneGeometry(3.3, 1.29)), kbMat);
  keyboard.rotation.x = -Math.PI / 2;
  keyboard.position.set(0, 0.0, 0.86);
  deckPivot.add(keyboard);
  const padMat = track(new MeshStandardMaterial({ color: '#2b2a28', roughness: 0.5, metalness: 0.3, transparent: true, opacity: 0 }));
  const trackpad = new Mesh(track(new PlaneGeometry(1.3, 0.72)), padMat);
  trackpad.rotation.x = -Math.PI / 2;
  trackpad.position.set(0, 0.001, 1.98);
  deckPivot.add(trackpad);

  // Phone: starts as the orange pin in the search layer
  const phone = new Group();
  const phoneBody = new Mesh(track(new RoundedBoxGeometry(PHONE_W, PHONE_H, PHONE_D, 4, 0.12)), mats.phone);
  phoneBody.castShadow = true;
  phone.add(phoneBody);
  const phoneScreenMat = track(new MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false }));
  const phoneScreen = new Mesh(track(new PlaneGeometry(0.84, 1.82)), phoneScreenMat);
  phoneScreen.position.z = PHONE_D / 2 + 0.002;
  phone.add(phoneScreen);
  assembly.add(phone);

  // Floor: only the shadow is drawn, over the CSS background
  const floorMat = track(new ShadowMaterial({ opacity: 0.32 }));
  const floor = new Mesh(track(new PlaneGeometry(30, 30)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = HINGE_Y - 0.09;
  floor.receiveShadow = true;
  assembly.add(floor);

  // Geometry created inside buildArtwork
  art.meshes.forEach((m) => track(m.geometry));
  art.edges.forEach((e) => track(e.geometry));
  art.outlines.forEach((o) => track(o.geometry));

  // ---- Screens load after the first frame ------------------------------------------
  const loader = new TextureLoader();
  const loadTex = (url: string, onDone: (t: Texture) => void) =>
    loader.load(url, (t) => {
      if (disposed) { t.dispose(); return; }
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      track(t);
      onDone(t);
      dirty = true;
      schedule();
    }, undefined, () => { if (!disposed) opts.onFail?.('screen texture unavailable'); });

  // ---- State --------------------------------------------------------------------
  let target = 0;
  let current = 0;
  let px = 0, py = 0, cpx = 0, cpy = 0;
  let active = true;
  let dirty = true;
  let raf = 0;
  let last = performance.now();
  let firstFrame = false;
  let disposed = false;
  const frameTimes: number[] = [];
  let shadowsOn = true;

  const tmp = new Vector3();
  const camTarget = new Vector3();
  const pinWorld = new Vector3();
  const bounds = new Box3();
  const partBounds = new Box3();
  const boundsCenter = new Vector3();
  const corner = new Vector3();
  const cameraUp = new Vector3();
  const cameraBack = new Vector3();

  function size() {
    const el = canvas.parentElement!;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  }
  const ro = new ResizeObserver(size);
  ro.observe(canvas.parentElement!);
  size();

  /** Distance that fits `width` scene units across the frame at the current aspect. */
  function fitDistance(width: number, height: number) {
    const vfov = MathUtils.degToRad(camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
    return Math.max(height / 2 / Math.tan(vfov / 2), width / 2 / Math.tan(hfov / 2));
  }

  // ---- The timeline ---------------------------------------------------------------
  function pose(T: number) {
    // Chapter weights
    const roots = seg(T, 1.0, 1.9);
    const explode1 = seg(T, 2.0, 2.24); // Design lifts
    const explode2 = seg(T, 2.24, 2.48); // Development rises
    const explode3 = seg(T, 2.48, 2.72); // Search rises
    const explode4 = seg(T, 2.72, 2.95); // Infrastructure grid
    const tilt = seg(T, 3.0, 3.42);
    const deckOut = seg(T, 3.02, 3.42);
    const wireDown = seg(T, 3.05, 3.45);
    const dive = seg(T, 3.25, 3.75);
    const screenOn = seg(T, 3.45, 3.68);
    const faceDark = seg(T, 3.32, 3.56);
    const phoneGrow = seg(T, 3.4, 3.9);
    const phoneScreenOn = seg(T, 3.72, 3.95);
    const settle = seg(T, 4.0, 4.7);

    // Assembly: turns during Roots, opens to three-quarter for the exploded model,
    // comes back toward the viewer to present the devices.
    const yaw = lerp(lerp(lerp(0, 0.42, roots), 1.18, seg(T, 1.9, 2.25)), 0.32, seg(T, 2.95, 3.6));
    assembly.rotation.y = yaw - 0.06 * settle;
    assembly.position.x = lerp(0, -0.55, seg(T, 3.0, 3.6));

    // Lid tilt (hinge) and deck
    const lidTilt = -0.24 * tilt;
    lidPivot.rotation.x = lidTilt;
    deckPivot.scale.z = Math.max(0.0001, deckOut);
    deckPivot.visible = deckOut > 0.001;
    kbMat.opacity = seg(T, 3.3, 3.55);
    padMat.opacity = kbMat.opacity;

    // Layer 4, Infrastructure: grid on the plate
    gridMat.opacity = 0.9 * explode4 * (1 - seg(T, 3.0, 3.2));

    // Layer 1, Design
    const dz = lerp(MONO_Z + EXPLODE.design * explode1, -0.03, dive);
    design.position.z = dz;
    const ds = lerp(1, 0.32, dive);
    design.scale.set(ds, ds, ds);
    design.position.y = lerp(0, 0.06, dive);
    design.visible = T < 3.78;

    // Layer 2, Development: rises, then lies down onto the keyboard
    wireMat.opacity = 0.85 * explode2 * (1 - seg(T, 3.3, 3.55));
    wire.visible = wireMat.opacity > 0.005;
    if (wire.visible) {
      const zUp = MONO_Z + EXPLODE.wire * explode2;
      if (wireDown > 0) {
        // keyboard centre in lidFrame space
        keyboard.getWorldPosition(tmp);
        lidFrame.worldToLocal(tmp);
        wire.position.set(lerp(0, tmp.x, wireDown), lerp(0, tmp.y, wireDown), lerp(zUp, tmp.z + 0.02, wireDown));
        wire.rotation.x = lerp(0, -Math.PI / 2 - lidTilt, wireDown);
        wire.scale.set(lerp(1, 1.08, wireDown), lerp(1, 0.66, wireDown), lerp(1, 0.02, wireDown));
      } else {
        wire.position.set(0, 0, zUp);
        wire.rotation.set(0, 0, 0);
        wire.scale.set(1, 1, 1);
      }
    }

    // Layer 3, Search visibility
    const searchShow = explode3 * (1 - seg(T, 3.35, 3.7));
    outlineMat.opacity = 0.9 * searchShow;
    ringMat.opacity = 0.75 * searchShow;
    search.position.z = MONO_Z + EXPLODE.search * explode3;
    const ringScale = lerp(0.2, 1, explode3) * lerp(1, 0.05, phoneGrow);
    rings.scale.set(ringScale, ringScale, 1);
    search.visible = searchShow > 0.005;

    // Plate face: cream sign plate, then a dark screen with the client site
    mats.face.color.set(BRAND.cream).lerp(tmpColor.set('#0d0d0d'), faceDark);
    mats.face.roughness = lerp(0.86, 0.25, faceDark);
    screenMat.opacity = screenOn;

    // Phone: the pin, then the device
    search.updateWorldMatrix(true, false);
    pinWorld.copy(PIN).setZ(0.02);
    search.localToWorld(pinWorld);
    assembly.worldToLocal(pinWorld);
    const phoneFinal = tmp.set(2.55, HINGE_Y + PHONE_H / 2 - 0.09, 1.55);
    const pg = phoneGrow;
    phone.visible = explode3 > 0.02 || T > 3.3;
    phone.position.set(lerp(pinWorld.x, phoneFinal.x, pg), lerp(pinWorld.y, phoneFinal.y, pg), lerp(pinWorld.z, phoneFinal.z, pg));
    const pinScale = 0.2 * explode3;
    const psc = lerp(pinScale, 1, pg);
    phone.scale.set(psc, psc, lerp(pinScale, 1, pg));
    phone.rotation.set(lerp(lidTilt, -0.06, pg), lerp(0, -0.42, pg), 0);
    mats.phone.color.set(BRAND.orange).lerp(tmpColor.set('#2a2927'), seg(T, 3.45, 3.75));
    mats.phone.metalness = lerp(0.1, 0.7, pg);
    phoneScreenMat.opacity = phoneScreenOn;

    // Pointer is applied before measuring bounds, including at extreme lean.
    const lean = 1 - 0.6 * settle;
    root.rotation.y = cpx * 0.12 * lean;
    root.rotation.x = cpy * 0.06 * lean;

    // Camera choreography
    const pitch = lerp(lerp(lerp(0.05, 0.14, roots), 0.3, seg(T, 1.9, 2.3)), 0.2, seg(T, 2.95, 3.6));
    const camYaw = 0;
    // Frame the plate first, the exploded stack next, then laptop and phone together.
    const widthNeeded = lerp(lerp(4.6, 6.4, seg(T, 1.9, 2.3)), 6.6, seg(T, 2.95, 3.6));
    const heightNeeded = lerp(lerp(3.3, 4.6, seg(T, 1.9, 2.3)), 3.9, seg(T, 2.95, 3.6));
    let dist = fitDistance(widthNeeded, heightNeeded) * lerp(1, 0.94, settle);
    dist = Math.max(dist, 7.5);
    camTarget.set(
      lerp(lerp(0, 0.85, seg(T, 1.9, 2.3)), 0.35, seg(T, 2.95, 3.6)),
      lerp(lerp(0, 0.15, seg(T, 1.9, 2.3)), -0.25, seg(T, 2.95, 3.6)),
      lerp(lerp(0, 0.6, seg(T, 1.9, 2.3)), 0.9, seg(T, 2.95, 3.6)),
    );
    // Fit the actual visible parts, excluding the unbounded shadow floor. Project
    // world-box corners onto the camera axes so wide, short mobile stages also fit.
    root.updateWorldMatrix(true, true);
    bounds.makeEmpty();
    for (const part of [shell, design, wire, search, deckPivot, phone]) {
      if (part.visible) bounds.union(partBounds.setFromObject(part));
    }
    bounds.getCenter(boundsCenter);
    const fitWeight = seg(T, 1.9, 2.3);
    camTarget.lerp(boundsCenter, fitWeight);
    cameraUp.set(0, Math.cos(pitch), -Math.sin(pitch));
    cameraBack.set(0, Math.sin(pitch), Math.cos(pitch));
    const tanV = Math.tan(MathUtils.degToRad(camera.fov) / 2);
    let fitted = 0;
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z]) {
          corner.set(x, y, z).sub(camTarget);
          const depth = corner.dot(cameraBack);
          fitted = Math.max(fitted,
            depth + Math.abs(corner.x) / (tanV * camera.aspect * 0.84),
            depth + Math.abs(corner.dot(cameraUp)) / (tanV * 0.82));
        }
    dist = lerp(dist, fitted, fitWeight);
    camera.position.set(
      camTarget.x + Math.sin(camYaw) * Math.cos(pitch) * dist,
      camTarget.y + Math.sin(pitch) * dist,
      camTarget.z + Math.cos(camYaw) * Math.cos(pitch) * dist,
    );
    camera.lookAt(camTarget);
  }
  const tmpColor = new Color();

  // ---- Frame loop ----------------------------------------------------------------
  function frame(now: number) {
    raf = 0;
    if (disposed || !active) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    const prev = current;
    current = Math.abs(target - current) < 0.0005 ? target : damp(current, target, 9, dt);
    cpx = damp(cpx, px, 4, dt);
    cpy = damp(cpy, py, 4, dt);
    const moving = Math.abs(current - prev) > 1e-5 || Math.abs(cpx - px) + Math.abs(cpy - py) > 1e-5;

    if (moving || dirty || current !== prev) {
      const t0 = performance.now();
      pose(current);
      renderer.render(scene, camera);
      dirty = false;
      governor(performance.now() - t0, dt);
      if (!firstFrame) {
        firstFrame = true;
        opts.onFirstFrame?.();
        loadTex(opts.screens.desktop, (t) => (screenMat.map = t, screenMat.needsUpdate = true));
        loadTex(opts.screens.mobile, (t) => (phoneScreenMat.map = t, phoneScreenMat.needsUpdate = true));
      }
      if (opts.debug) (window as unknown as { __tlDebug: object }).__tlDebug = { T: current, dpr: renderer.getPixelRatio(), shadows: shadowsOn, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, texturesReady: !!screenMat.map && !!phoneScreenMat.map, memory: { ...renderer.info.memory } };
    }
    if (moving || dirty) schedule(true);
  }

  /** Steps quality down when frames run long while animating. */
  function governor(cpuMs: number, dt: number) {
    frameTimes.push(dt * 1000);
    if (frameTimes.length < 40) return;
    const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
    frameTimes.length = 0;
    void cpuMs;
    if (avg > 30) {
      if (dprCap > 1) {
        dprCap = Math.max(1, dprCap - 0.25);
        renderer.setPixelRatio(dprCap);
        size();
      } else if (shadowsOn) {
        shadowsOn = false;
        renderer.shadowMap.enabled = false;
        scene.traverse((o) => {
          const m = (o as Mesh).material as Material | undefined;
          if (m) m.needsUpdate = true;
        });
      }
    }
  }

  function schedule(continuing = false) {
    if (!raf && active && !disposed) {
      if (!continuing) last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    opts.onFail?.('webgl context lost');
  };
  canvas.addEventListener('webglcontextlost', onLost);

  // First pose and frame
  pose(0);
  schedule();

  return {
    setProgress(t: number) {
      target = t;
      schedule();
    },
    setPointer(x: number, y: number) {
      px = x;
      py = y;
      schedule();
    },
    setActive(a: boolean) {
      active = a;
      if (a) {
        dirty = true;
        schedule();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    jump() {
      current = target;
      dirty = true;
      schedule();
    },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('webglcontextlost', onLost);
      scene.traverse((o: Object3D) => {
        const m = o as Mesh;
        if (m.isMesh || (o as LineSegments).isLineSegments || (o as LineLoop).isLine) {
          m.geometry?.dispose();
        }
      });
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
