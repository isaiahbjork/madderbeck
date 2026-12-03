// The beck's centre line in world px, shared by the ground (its bed and banks) and the running water.
// A reach is a point on the centre line a tile apart; (dx, dy) is the way the water runs there.
// "side" is measured to the RIGHT of the flow: for a beck running west to east, + is the south bank.
import { TILE } from '../art/kit.js';

export const BECK_HALF = 1.35 * TILE;      // half the width of open water, world px
export const BANK_REACH = 2.5 * TILE;      // from the centre line to the grass, world px

const cache = new WeakMap();

// Points, right-hand normals and the midpoints between reaches, in world px. Cached per reaches array.
export function beckLine(reaches) {
  let g = cache.get(reaches);
  if (g) return g;
  const n = reaches.length;
  const x = new Float32Array(n), y = new Float32Array(n), nx = new Float32Array(n), ny = new Float32Array(n);
  const dx = new Float32Array(n), dy = new Float32Array(n), mx = new Float32Array(n), my = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = reaches[i];
    x[i] = r.x * TILE; y[i] = r.y * TILE; dx[i] = r.dx; dy[i] = r.dy;
    nx[i] = -r.dy; ny[i] = r.dx;
  }
  for (let i = 0; i < n - 1; i++) { mx[i] = (x[i] + x[i + 1]) / 2; my[i] = (y[i] + y[i + 1]) / 2; }
  if (n) { mx[n - 1] = x[n - 1]; my[n - 1] = y[n - 1]; }
  g = { n, x, y, nx, ny, dx, dy, mx, my };
  cache.set(reaches, g);
  return g;
}

// Paths a smooth curve through the reaches from..to, shifted `side` px to the right of the flow.
// The caller strokes it. It does not begin a new path, so several traces can share one stroke.
export function traceTheBeck(ctx, reaches, side = 0, from = 0, to = reaches.length - 1) {
  const g = beckLine(reaches);
  if (to - from < 1) return;
  const px = (i) => g.x[i] + g.nx[i] * side, py = (i) => g.y[i] + g.ny[i] * side;
  ctx.moveTo(px(from), py(from));
  for (let i = from + 1; i < to; i++) {
    ctx.quadraticCurveTo(px(i), py(i), (px(i) + px(i + 1)) / 2, (py(i) + py(i + 1)) / 2);
  }
  ctx.lineTo(px(to), py(to));
}

// A point `along` reaches downstream of the source (fractional), `side` px to the right of the flow.
export function pointOnBeck(reaches, along, side = 0) {
  const g = beckLine(reaches);
  const i = Math.max(0, Math.min(g.n - 2, Math.floor(along)));
  const f = Math.max(0, Math.min(1, along - i));
  const nx = g.nx[i] + (g.nx[i + 1] - g.nx[i]) * f, ny = g.ny[i] + (g.ny[i + 1] - g.ny[i]) * f;
  return {
    x: g.x[i] + (g.x[i + 1] - g.x[i]) * f + nx * side,
    y: g.y[i] + (g.y[i + 1] - g.y[i]) * f + ny * side,
    dx: g.dx[i], dy: g.dy[i], nx, ny,
  };
}
