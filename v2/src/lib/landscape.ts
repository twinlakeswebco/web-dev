/** Verified USGS shorelines; the surrounding contours are decorative, not survey data. */
import data from '@/data/lakes.json';
type Pt = [number, number];
export const VIEW = { w: 1000, h: 700 };
export const LEITCHFIELD = data.leitchfield as Pt;
export const LAKES = data.lakes.map(lake => ({ ...lake, rings: lake.rings as Pt[][] }));
export const lakePath = (rings: Pt[][]) => rings.map(r => 'M' + r.map(p => p.join(' ')).join('L') + 'Z').join('');

function polylineLength(pts: Pt[]) {
  let l = 0;
  for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return l;
}
export const pathLength = (pts: Pt[]) => Math.ceil(polylineLength(pts) * 1.08);

/** Decorative rolling contours. These are not measured elevation contours. */
function height(x: number, y: number): number {
  const knobs: [number, number, number, number][] = [
    [470, 230, 150, 1.0], [600, 300, 120, 0.8], [330, 420, 170, 0.9], [860, 360, 160, 0.95],
    [180, 560, 140, 0.7], [520, 560, 130, 0.75], [880, 140, 150, 0.8], [90, 120, 120, 0.6],
  ];
  let h = 0;
  for (const [kx, ky, r, a] of knobs) h += a * Math.exp(-((x - kx) ** 2 + (y - ky) ** 2) / (2 * r * r));
  h += 0.08 * Math.sin(x / 61) * Math.cos(y / 47);
  return h;
}

/** Marching squares contours, chained into polylines and returned as SVG path data. */
export function contourPaths(levels = 11, cell = 9): string[] {
  const cols = Math.ceil(VIEW.w / cell) + 1;
  const rows = Math.ceil(VIEW.h / cell) + 1;
  const f: number[] = [];
  let min = Infinity, max = -Infinity;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const v = height(i * cell, j * cell);
      f.push(v);
      min = Math.min(min, v);
      max = Math.max(max, v);
    }
  const at = (i: number, j: number) => f[j * cols + i];
  const out: string[] = [];

  for (let L = 1; L <= levels; L++) {
    const iso = min + ((max - min) * L) / (levels + 1);
    const segs: [Pt, Pt][] = [];
    for (let j = 0; j < rows - 1; j++)
      for (let i = 0; i < cols - 1; i++) {
        const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1);
        const code = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
        if (code === 0 || code === 15) continue;
        const x = i * cell, y = j * cell;
        const lerpE = (v1: number, v2: number) => (iso - v1) / (v2 - v1);
        const top: Pt = [x + cell * lerpE(a, b), y];
        const right: Pt = [x + cell, y + cell * lerpE(b, c)];
        const bottom: Pt = [x + cell * lerpE(d, c), y + cell];
        const left: Pt = [x, y + cell * lerpE(a, d)];
        const table: Record<number, [Pt, Pt][]> = {
          1: [[left, bottom]], 2: [[bottom, right]], 3: [[left, right]], 4: [[top, right]],
          5: [[left, top], [bottom, right]], 6: [[top, bottom]], 7: [[left, top]], 8: [[left, top]],
          9: [[top, bottom]], 10: [[left, bottom], [top, right]], 11: [[top, right]], 12: [[left, right]],
          13: [[bottom, right]], 14: [[left, bottom]],
        };
        for (const s of table[code]) segs.push(s);
      }
    // chain segments
    const key = (p: Pt) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`;
    const ends = new Map<string, number[]>();
    segs.forEach((s, idx) => {
      for (const p of s) {
        const k = key(p);
        const list = ends.get(k) ?? [];
        list.push(idx);
        ends.set(k, list);
      }
    });
    const used = new Uint8Array(segs.length);
    let d = '';
    for (let s0 = 0; s0 < segs.length; s0++) {
      if (used[s0]) continue;
      used[s0] = 1;
      const line: Pt[] = [segs[s0][0], segs[s0][1]];
      for (const dir of [1, -1]) {
        for (;;) {
          const tail = dir === 1 ? line[line.length - 1] : line[0];
          const next = (ends.get(key(tail)) ?? []).find((n) => !used[n]);
          if (next === undefined) break;
          used[next] = 1;
          const [p, q] = segs[next];
          const add = key(p) === key(tail) ? q : p;
          if (dir === 1) line.push(add);
          else line.unshift(add);
        }
      }
      if (line.length < 6) continue;
      // light decimation
      const keep = line.filter((_, k) => k % 2 === 0 || k === line.length - 1);
      d += 'M' + keep.map((p) => `${Math.round(p[0])} ${Math.round(p[1])}`).join('L');
    }
    out.push(d);
  }
  return out;
}

/** Orthogonal routes from Leitchfield to each lake: the landscape turning into circuitry. */
export function traces(): { d: string; len: number }[] {
  const [lx, ly] = LEITCHFIELD;
  const shore = LAKES.map(lake => lake.rings[0].reduce((a, b) =>
    Math.hypot(a[0] - lx, a[1] - ly) < Math.hypot(b[0] - lx, b[1] - ly) ? a : b));
  const routes: Pt[][] = [
    [[lx, ly], [shore[0][0], ly], shore[0]],
    [[lx, ly], [shore[1][0], ly], shore[1]],
    [[lx, ly], [lx + 160, ly], [lx + 160, 230], [880, 230]],
    [[lx, ly], [lx - 60, ly], [lx - 60, 520], [300, 520]],
  ];
  return routes.map((r) => ({ d: 'M' + r.map((p) => p.join(' ')).join('L'), len: Math.ceil(polylineLength(r)) }));
}
