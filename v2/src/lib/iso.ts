/**
 * Tiny isometric drawing kit for the package illustrations. Build time only: output is
 * plain SVG polygons, no runtime JavaScript. All five scenes share one light direction
 * (upper left, matching the 3D key light) and one palette.
 */
type P3 = [number, number, number];
export interface Poly { pts: string; fill: string; stroke?: string; sw?: number; depth: number; cls?: string }

const C = Math.cos(Math.PI / 6);
const S = 0.5;
const U = 9; // px per unit

export const PAL = {
  ground: '#ede6d9',
  groundSide: '#d9d1c1',
  water: '#728468',
  waterLine: '#e9e4d6',
  wood: '#c9b79a',
  charcoal: '#2e2d2b',
  orange: '#F47A3C',
  cream: '#fbf8f3',
  gray: '#d9d6d0',
  green: '#64745A',
};

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export const proj = ([x, y, z]: P3): [number, number] => [(x - y) * C * U, (x + y) * S * U - z * U];
const pts = (ps: P3[]) => ps.map((p) => proj(p).map((v) => v.toFixed(1)).join(',')).join(' ');

export class Iso {
  polys: Poly[] = [];

  box(x: number, y: number, z: number, w: number, d: number, h: number, color: string, cls?: string) {
    const depth = x + y + z + (w + d) / 2;
    const line = shade(color, 0.62);
    this.polys.push({ pts: pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]), fill: shade(color, 0.86), stroke: line, sw: 0.6, depth, cls });
    this.polys.push({ pts: pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]), fill: shade(color, 0.72), stroke: line, sw: 0.6, depth, cls });
    this.polys.push({ pts: pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]), fill: color, stroke: line, sw: 0.6, depth: depth + 0.01, cls });
    return this;
  }

  /** Gable roof running along x. */
  roof(x: number, y: number, z: number, w: number, d: number, rh: number, color: string) {
    const depth = x + y + z + (w + d) / 2 + 0.5;
    const line = shade(color, 0.6);
    const m = y + d / 2;
    this.polys.push({ pts: pts([[x, m, z + rh], [x + w, m, z + rh], [x + w, y + d, z], [x, y + d, z]]), fill: shade(color, 0.9), stroke: line, sw: 0.6, depth });
    this.polys.push({ pts: pts([[x + w, y, z], [x + w, y + d, z], [x + w, m, z + rh]]), fill: shade(color, 0.7), stroke: line, sw: 0.6, depth });
    return this;
  }

  /** Flat horizontal polygon (ground or water), drawn first. */
  flat(ps: [number, number][], z: number, color: string, depth = -100, stroke?: string) {
    this.polys.push({ pts: pts(ps.map(([x, y]) => [x, y, z] as P3)), fill: color, stroke, sw: 0.6, depth });
    return this;
  }

  /** Sloped quad, used for the boat ramp. */
  quad(ps: P3[], color: string, depth: number) {
    this.polys.push({ pts: pts(ps), fill: color, stroke: shade(color, 0.6), sw: 0.6, depth });
    return this;
  }

  /** Short water lines. */
  ripples(list: [number, number, number][], z: number) {
    for (const [x, y, len] of list) {
      this.polys.push({ pts: pts([[x, y, z], [x + len, y, z]]), fill: 'none', stroke: PAL.waterLine, sw: 1, depth: -50, cls: 'ripple' });
    }
    return this;
  }

  svg(label: string): { viewBox: string; body: string; label: string } {
    const sorted = [...this.polys].sort((a, b) => a.depth - b.depth);
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of sorted)
      for (const pair of p.pts.split(' ')) {
        const [x, y] = pair.split(',').map(Number);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    const pad = 8;
    const body = sorted
      .map((p) =>
        p.fill === 'none'
          ? `<polyline points="${p.pts}" fill="none" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linecap="round"/>`
          : `<polygon points="${p.pts}" fill="${p.fill}"${p.stroke ? ` stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linejoin="round"` : ''}/>`,
      )
      .join('');
    return { viewBox: `${(minX - pad).toFixed(0)} ${(minY - pad).toFixed(0)} ${(maxX - minX + pad * 2).toFixed(0)} ${(maxY - minY + pad * 2).toFixed(0)}`, body, label };
  }
}

/** Ground slab with visible thickness, plus a water body cut along the front. */
function base(iso: Iso, w: number, d: number) {
  iso.polys.push(
    { pts: pts([[0, d, -1], [w, d, -1], [w, d, 0], [0, d, 0]]), fill: PAL.groundSide, depth: -200 },
    { pts: pts([[w, 0, -1], [w, d, -1], [w, d, 0], [w, 0, 0]]), fill: shade(PAL.groundSide, 0.85), depth: -200 },
  );
  iso.flat([[0, 0], [w, 0], [w, d], [0, d]], 0, PAL.ground, -150);
}

export function packageArt(id: string) {
  const iso = new Iso();
  const W = 16, D = 12;
  base(iso, W, D);
  switch (id) {
    case 'dock': {
      iso.flat([[7, 0], [W, 0], [W, D], [9, D], [8, 6]], 0.02, PAL.water, -120);
      iso.ripples([[11, 3, 2], [13, 8, 1.6], [10.5, 10, 1.4]], 0.03);
      iso.box(5, 4.6, 0.25, 7, 1.6, 0.25, PAL.wood);
      for (const x of [7, 9, 11]) iso.box(x, 4.4, -0.6, 0.35, 0.35, 0.85, PAL.charcoal);
      iso.box(11.2, 4.8, 0.5, 0.4, 0.4, 0.5, PAL.orange);
      break;
    }
    case 'boat-ramp': {
      iso.flat([[8, 0], [W, 0], [W, D], [10, D], [9, 6]], 0.02, PAL.water, -120);
      iso.ripples([[12, 2.5, 2], [13, 9, 1.6]], 0.03);
      iso.quad([[4, 4, 0.6], [10, 4, -0.3], [10, 7, -0.3], [4, 7, 0.6]], PAL.gray, 1);
      iso.box(2, 4.5, 0, 2, 2, 0.6, PAL.gray);
      iso.box(6.2, 4.8, 0.45, 2.6, 1.4, 0.55, PAL.orange);
      iso.box(6.6, 5.1, 1.0, 1.0, 0.8, 0.45, PAL.cream);
      break;
    }
    case 'nolin': {
      iso.flat([[9, 0], [W, 0], [W, D], [11, D], [10, 5]], 0.02, PAL.water, -120);
      iso.ripples([[13, 3, 1.8], [13.5, 9, 1.5]], 0.03);
      iso.box(2.5, 3, 0, 4.5, 3.5, 2.2, PAL.cream);
      iso.roof(2.5, 3, 2.2, 4.5, 3.5, 1.6, PAL.charcoal);
      iso.box(5.4, 6.5, 0, 0.9, 0.12, 1.2, PAL.orange);
      iso.box(9, 7, 0.25, 4, 1.3, 0.22, PAL.wood);
      iso.box(2, 8.5, 0, 1.2, 1.2, 1.4, PAL.green);
      break;
    }
    case 'rough-river': {
      iso.flat([[6, 0], [W, 0], [W, D], [7, D], [6.5, 6]], 0.02, PAL.water, -120);
      iso.ripples([[14, 1.5, 1.4], [14.5, 10.5, 1.2]], 0.03);
      iso.box(0.8, 2, 0, 3.5, 3, 2.6, PAL.cream);
      iso.roof(0.8, 2, 2.6, 3.5, 3, 1.4, PAL.charcoal);
      iso.box(1.2, 6.5, 0, 3, 2.4, 1.6, PAL.gray);
      iso.box(7, 3, 0.25, 7.5, 0.9, 0.2, PAL.wood);
      iso.box(7, 7.5, 0.25, 7.5, 0.9, 0.2, PAL.wood);
      for (const y of [3, 7.5]) {
        for (const x of [7.6, 10.2, 12.8]) iso.box(x, y + 1.1, 0.05, 1.6, 0.8, 0.35, x === 10.2 && y === 3 ? PAL.orange : PAL.cream);
        iso.box(7, y - 0.2, 1.9, 7.5, 1.4, 0.15, PAL.charcoal);
        for (const x of [7.1, 14.2]) iso.box(x, y + 0.3, 0.3, 0.2, 0.2, 1.6, PAL.charcoal);
      }
      break;
    }
    case 'custom': {
      iso.flat([[1, 1], [6, 0.5], [7, 4], [5.5, 6.5], [1.5, 5.5]], 0.02, PAL.water, -120);
      iso.flat([[9, 6], [14.5, 5.5], [15, 10.5], [10.5, 11.5], [8.5, 9.5]], 0.02, PAL.water, -120);
      iso.flat([[6, 4.6], [6.8, 4.2], [10.2, 6.8], [9.6, 7.4]], 0.02, PAL.water, -119);
      iso.ripples([[2.5, 3, 1.6], [11, 8.5, 1.8]], 0.03);
      iso.box(7.5, 4.6, 0.2, 1.8, 0.9, 0.25, PAL.orange);
      iso.box(1.5, 7.5, 0, 2.2, 2, 1.6, PAL.cream);
      iso.roof(1.5, 7.5, 1.6, 2.2, 2, 1.1, PAL.charcoal);
      iso.box(10.5, 1.5, 0, 2.6, 2.2, 1.9, PAL.cream);
      iso.roof(10.5, 1.5, 1.9, 2.6, 2.2, 1.2, PAL.charcoal);
      iso.box(13.2, 2.2, 0, 1.2, 1.2, 1.1, PAL.green);
      break;
    }
  }
  return iso.svg(id);
}
