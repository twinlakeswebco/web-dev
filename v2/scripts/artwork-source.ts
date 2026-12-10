// Authoring-only: preserve the production SVG tessellation and bevels exactly.
import { BufferGeometry, EdgesGeometry, ExtrudeGeometry, Float32BufferAttribute, LineLoop, LineSegments, Matrix4, Mesh, MeshStandardMaterial, LineBasicMaterial, type BufferAttribute } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
const MONO_W = 3.0, MONO_DEPTH = 0.12;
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

export async function buildArtwork(svgUrl: string, materials: Record<string, MeshStandardMaterial>, lineMat: LineBasicMaterial, outlineMat: LineBasicMaterial): Promise<Artwork> {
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
