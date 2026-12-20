export const W = 1200;
export const H = 1000;

// Spiral: radius grows SPIRAL px per radian, stretched ASPECT times wider than tall.
const SPIRAL = 2.2;
const ASPECT = W / H;
// Far enough that the spiral's ellipse reaches the canvas corners (half-height * √2).
const T_MAX = ((H / 2) * Math.SQRT2) / SPIRAL + 10;

/** Small seeded PRNG (mulberry32) so a layout is repeatable for a given seed. */
export function rngFrom(s) {
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Place words on a spiral, biggest first, using a coarse occupancy grid.
 * Returns placed items: { text, count, size, x, y, bw, bh, tw, asc, desc, rot, ci }.
 */
export function layout(words, { font, orient, shape, seed }) {
  const cell = 4;
  const gw = Math.ceil(W / cell);
  const gh = Math.ceil(H / cell);
  const grid = new Uint8Array(gw * gh);
  const rnd = rngFrom(seed);
  const crnd = rngFrom(seed + 99);

  if (shape === 'ellipse') {
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const nx = ((x + 0.5) / gw) * 2 - 1;
        const ny = ((y + 0.5) / gh) * 2 - 1;
        if (nx * nx + ny * ny > 1) grid[y * gw + x] = 1;
      }
    }
  }

  const free = (x0, y0, x1, y1) => {
    const cx0 = Math.floor(x0 / cell), cy0 = Math.floor(y0 / cell);
    const cx1 = Math.floor(x1 / cell), cy1 = Math.floor(y1 / cell);
    if (cx0 < 0 || cy0 < 0 || cx1 >= gw || cy1 >= gh) return false;
    for (let y = cy0; y <= cy1; y++) {
      const r = y * gw;
      for (let x = cx0; x <= cx1; x++) if (grid[r + x]) return false;
    }
    return true;
  };
  const mark = (x0, y0, x1, y1) => {
    for (let y = Math.floor(y0 / cell); y <= Math.floor(y1 / cell); y++)
      for (let x = Math.floor(x0 / cell); x <= Math.floor(x1 / cell); x++) grid[y * gw + x] = 1;
  };

  const m = document.createElement('canvas').getContext('2d');
  const cmax = words.length ? words[0].count : 1;
  const cmin = words.length ? words[words.length - 1].count : 1;
  const maxS = shape === 'ellipse' ? 120 : 150;
  const minS = 15;
  const out = [];

  words.forEach((w, i) => {
    const f = cmax === cmin ? 0.5 : (w.count - cmin) / (cmax - cmin);
    let size = minS + (maxS - minS) * Math.pow(f, 0.75);
    const rot = orient === 'mixed' && i > 1 && rnd() < 0.3;
    const ci = i === 0 ? 0 : Math.floor(crnd() * 1000);

    for (let attempt = 0; attempt < 6; attempt++) {
      m.font = `700 ${size}px "${font}"`;
      const tm = m.measureText(w.text);
      const asc = tm.actualBoundingBoxAscent;
      const desc = tm.actualBoundingBoxDescent;
      const tw = tm.width;
      const pad = 5;
      const bw = (rot ? asc + desc : tw) + pad * 2;
      const bh = (rot ? tw : asc + desc) + pad * 2;
      // Walk an elliptical spiral outward in roughly constant ~3px steps until it
      // has swept past the canvas corners, so every free spot can be found.
      const phase = rnd() * 6.28;
      let t = 0;
      let placed = false;

      while (t < T_MAX) {
        const a = t + phase;
        const px = W / 2 + SPIRAL * t * Math.cos(a) * ASPECT;
        const py = H / 2 + SPIRAL * t * Math.sin(a);
        const x0 = px - bw / 2, y0 = py - bh / 2, x1 = px + bw / 2, y1 = py + bh / 2;
        if (free(x0, y0, x1, y1)) {
          mark(x0, y0, x1, y1);
          out.push({ ...w, size, x: px, y: py, bw, bh, tw, asc, desc, rot, ci });
          placed = true;
          break;
        }
        t += 3 / (SPIRAL * t + 3);
      }
      if (placed) break;
      size *= 0.88;
      if (size < 9) break;
    }
  });
  return out;
}
