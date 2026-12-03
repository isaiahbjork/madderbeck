// The beck, every frame: one smooth ribbon of water whose colour is whatever each reach carries, so
// the madder runs red below its vat, the woad blue below its own, and purple where they meet. Then
// its rim, its depth, the flow sliding downstream, wisps of dye where a plume begins, sparkles,
// gravel bars when it runs low, ice shelves in winter. And the launders that pour the liquor in.
import { P, TILE, hash, mix, waterColour } from '../art/kit.js';
import { beckLine, traceTheBeck, pointOnBeck, BECK_HALF } from './followTheBeck.js';

const TAU = Math.PI * 2;
const DYES = [['R', P.red], ['B', P.blue], ['Y', P.yellow]];

// Stain shows a little stronger than it is, and the strings are cached so a frame makes no garbage.
const colourCache = new Map();
function reachColour(water, i) {
  const q = (v) => Math.round(Math.min(1, (v || 0) * 1.35) * 40);
  const r = q(water.R?.[i]), b = q(water.B?.[i]), y = q(water.Y?.[i]), m = q(water.M?.[i]);
  const key = ((r * 41 + b) * 41 + y) * 41 + m;
  let c = colourCache.get(key);
  if (!c) {
    c = waterColour({ R: r / 40, B: b / 40, Y: y / 40, M: m / 40 });
    if (colourCache.size > 4000) colourCache.clear();
    colourCache.set(key, c);
  }
  return c;
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function drawBeck(ctx, world, water = {}, env = {}) {
  const reaches = world.reaches;
  if (!reaches?.length) return;
  const g = beckLine(reaches);
  const n = g.n, t = env.t || 0, season = env.season | 0;
  const flow = water.flow ?? 1;
  const low = clamp01((0.7 - flow) / 0.3), spate = clamp01((flow - 1.3) / 0.3);
  const half = BECK_HALF * (1 - 0.2 * low) + 2.5 * spate;

  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';

  // the dark wet rim where water meets the bank
  ctx.strokeStyle = P.ink; ctx.globalAlpha = 0.16; ctx.lineWidth = half * 2 + 6;
  ctx.beginPath(); traceTheBeck(ctx, reaches); ctx.stroke();
  ctx.globalAlpha = 0.62; ctx.lineWidth = half * 2 + 2.2;
  ctx.beginPath(); traceTheBeck(ctx, reaches); ctx.stroke();
  ctx.globalAlpha = 1;

  // the body, reach by reach, each in the colour that reach carries
  ctx.lineWidth = half * 2;
  for (let i = 0; i < n; i++) {
    ctx.strokeStyle = reachColour(water, i);
    ctx.beginPath();
    if (i === 0) ctx.moveTo(g.x[0], g.y[0]); else ctx.moveTo(g.mx[i - 1], g.my[i - 1]);
    if (i === n - 1) ctx.lineTo(g.x[i], g.y[i]); else ctx.quadraticCurveTo(g.x[i], g.y[i], g.mx[i], g.my[i]);
    ctx.stroke();
  }
  // spate: brown flood water over everything
  if (spate > 0) {
    ctx.strokeStyle = P.muck; ctx.globalAlpha = 0.22 * spate; ctx.lineWidth = half * 2;
    ctx.beginPath(); traceTheBeck(ctx, reaches); ctx.stroke();
  }
  // depth: the channel darkens toward the middle; the north bank's shadow lies on the water
  ctx.strokeStyle = P.ink;
  ctx.globalAlpha = 0.09; ctx.lineWidth = half * 1.25; ctx.beginPath(); traceTheBeck(ctx, reaches); ctx.stroke();
  ctx.globalAlpha = 0.07; ctx.lineWidth = half * 0.55; ctx.beginPath(); traceTheBeck(ctx, reaches); ctx.stroke();
  ctx.globalAlpha = 0.13; ctx.lineWidth = 4;
  ctx.beginPath(); traceTheBeck(ctx, reaches, -(half - 2.2)); ctx.stroke();
  // the sunlit shallows on the south edge
  ctx.strokeStyle = P.waterLight; ctx.globalAlpha = 0.5; ctx.lineWidth = 1.6;
  ctx.beginPath(); traceTheBeck(ctx, reaches, half - 2.6); ctx.stroke();
  ctx.globalAlpha = 1;

  if (low > 0) drawGravelBars(ctx, g, low, half, season);
  drawFlowStreaks(ctx, g, t, flow, spate, half);
  drawDyeWisps(ctx, reaches, g, water, t, flow, half);
  drawSparkles(ctx, g, t, half);
  if ((water.ice || 0) > 0.02) drawIceShelves(ctx, g, water.ice, half);
  ctx.restore();
}

// Low water: pale gravel bars break the surface on the inside of bends.
function drawGravelBars(ctx, g, low, half, season) {
  const bars = [];
  for (let i = 2; i < g.n - 2; i++) {
    if (hash(i, 0, 77) < 0.6) continue;
    const side = hash(i, 1, 77) > 0.5 ? 1 : -1;
    const d = side * half * (0.78 - 0.05 * low);
    bars.push({ x: g.x[i] + g.nx[i] * d, y: g.y[i] + g.ny[i] * d, rx: (8 + hash(i, 2, 77) * 9) * (0.5 + low * 0.6), ry: (3 + hash(i, 3, 77) * 2) * (0.5 + low * 0.5), rot: Math.atan2(g.dy[i], g.dx[i]) });
  }
  const layer = (col, grow, ox, oy, alpha = 1) => {
    ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath();
    for (const b of bars) { ctx.moveTo(b.x + ox + b.rx + grow, b.y + oy); ctx.ellipse(b.x + ox, b.y + oy, b.rx + grow, b.ry + grow, b.rot, 0, TAU); }
    ctx.fill(); ctx.globalAlpha = 1;
  };
  layer(P.ink, 0.9, 0.4, 0.6, 0.45);
  layer(mix(P.bank[season], P.soilDark, 0.25), 0, 0, 0);
  layer(P.bank[season], -1.2, -0.6, -0.6);
  ctx.fillStyle = P.rockDark; ctx.beginPath();
  for (let k = 0; k < bars.length; k++) {
    const b = bars[k];
    for (let j = 0; j < 4; j++) {
      const a = hash(k, j, 78) * TAU, rr = hash(k, j, 79) * 0.7;
      ctx.moveTo(b.x + Math.cos(a) * b.rx * rr, b.y + Math.sin(a) * b.ry * rr); ctx.arc(b.x + Math.cos(a) * b.rx * rr, b.y + Math.sin(a) * b.ry * rr, 0.7, 0, TAU);
    }
  }
  ctx.fill();
}

// Light streaks sliding downstream; longer, faster and more of them in spate.
function drawFlowStreaks(ctx, g, t, flow, spate, half) {
  const per = 3 + Math.round(spate * 2);
  const speed = 0.45 * flow;
  const bins = [[], [], []];
  for (let i = 0; i < g.n - 1; i++) {
    for (let k = 0; k < per; k++) {
      const ph = (hash(i, k, 200) + t * speed * (0.8 + hash(i, k, 201) * 0.4)) % 1;
      const fade = Math.sin(ph * Math.PI);
      const bin = fade > 0.75 ? 2 : fade > 0.4 ? 1 : fade > 0.12 ? 0 : -1;
      if (bin < 0) continue;
      const off = (hash(i, k, 202) - 0.5) * half * 1.55;
      const len = (3 + hash(i, k, 203) * 5) * (1 + spate * 0.8);
      const nx = g.nx[i] + (g.nx[i + 1] - g.nx[i]) * ph, ny = g.ny[i] + (g.ny[i + 1] - g.ny[i]) * ph;
      const x = g.x[i] + (g.x[i + 1] - g.x[i]) * ph + nx * off, y = g.y[i] + (g.y[i + 1] - g.y[i]) * ph + ny * off;
      bins[bin].push(x, y, g.dx[i] * len, g.dy[i] * len, nx);
    }
  }
  ctx.strokeStyle = P.waterLight;
  ctx.lineWidth = 1.1 + spate * 0.5;
  [0.22, 0.4, 0.62].forEach((a, bi) => {
    const b = bins[bi];
    ctx.globalAlpha = a; ctx.beginPath();
    for (let j = 0; j < b.length; j += 5) {
      ctx.moveTo(b[j], b[j + 1]);
      ctx.quadraticCurveTo(b[j] + b[j + 2] * 0.5 - b[j + 3] * 0.15, b[j + 1] + b[j + 3] * 0.5 + b[j + 2] * 0.15, b[j] + b[j + 2], b[j + 1] + b[j + 3]);
    }
    ctx.stroke();
  });
  ctx.globalAlpha = 1;
}

// Where a plume begins (the stain jumps from one reach to the next), curls of pure dye swirl out.
function drawDyeWisps(ctx, reaches, g, water, t, flow, half) {
  for (let i = 1; i < g.n - 1; i++) {
    for (const [key, col] of DYES) {
      const c = water[key];
      if (!c) continue;
      const jump = c[i] - c[i - 1];
      if (jump < 0.12 || c[i] < 0.18) continue;
      const strength = Math.min(1, jump * 2.2 + 0.3);
      const deep = mix(col, P.ink, 0.3), pale = mix(col, P.linen, 0.55);
      // marbled tendrils leaving the source and curling downstream, a dark core with a pale lip
      for (let k = 0; k < 6; k++) {
        const u = (hash(i, k, 210) + t * 0.13 * flow) % 1;
        const a0 = i - 0.4 + u * 2.4;
        const off0 = (hash(i, k, 211) - 0.5) * half * (0.35 + u * 1.0);
        const curl = (k % 2 ? 1 : -1) * (2.5 + hash(i, k, 212) * 2.5) * (0.5 + u);
        const pts = [];
        for (let s = 0; s <= 9; s++) {
          const p = pointOnBeck(reaches, a0 + s * 0.11, off0 + Math.sin(s * 0.75 + t * 1.4 + k * 1.7) * curl);
          pts.push(p.x, p.y);
        }
        // the tail curls back on itself
        const ex = pts[18], ey = pts[19], ang = Math.atan2(pts[19] - pts[17], pts[18] - pts[16]);
        for (let s = 1; s <= 5; s++) {
          const a = ang + s * 0.75 * (k % 2 ? 1 : -1), r = 3 * (1 - s / 7) * (0.6 + u);
          pts.push(ex + Math.cos(a) * r - Math.cos(ang) * 0.5, ey + Math.sin(a) * r);
        }
        const alpha = Math.sin(Math.min(1, u * 4) * Math.PI / 2) * (1 - u) * strength;
        for (const [c2, lw, sh] of [[pale, 2.6 - u * 1.2, -0.7], [deep, 1.7 - u * 0.9, 0.3]]) {
          ctx.strokeStyle = c2; ctx.globalAlpha = alpha * (sh < 0 ? 0.75 : 0.95); ctx.lineWidth = lw;
          ctx.beginPath(); ctx.moveTo(pts[0] + sh, pts[1] + sh);
          for (let j = 2; j < pts.length; j += 2) ctx.lineTo(pts[j] + sh, pts[j + 1] + sh);
          ctx.stroke();
        }
      }
      // the dye tongue: stronger colour hugging the water just below the source
      for (let k = 0; k < 3; k++) {
        const p = pointOnBeck(reaches, i - 0.1 + k * 0.7, Math.sin(t * 0.9 + k) * 2);
        ctx.globalAlpha = (0.22 - k * 0.06) * strength; ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, half * (0.45 + k * 0.15), half * (0.3 + k * 0.12), Math.atan2(p.dy, p.dx), 0, TAU); ctx.fill();
      }
    }
  }
  ctx.globalAlpha = 1;
}

function drawSparkles(ctx, g, t, half) {
  ctx.strokeStyle = P.linen; ctx.lineWidth = 0.8; ctx.beginPath();
  for (let i = 0; i < g.n; i++) {
    for (let k = 0; k < 2; k++) {
      const tw = Math.sin(t * 2.3 + hash(i, k, 220) * 40);
      if (tw < 0.6) continue;
      const off = (hash(i, k, 221) - 0.5) * half * 1.5, along = hash(i, k, 222) * 16 - 8;
      const x = g.x[i] + g.dx[i] * along + g.nx[i] * off, y = g.y[i] + g.dy[i] * along + g.ny[i] * off, r = 2.6 * (tw - 0.45);
      ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r);
    }
  }
  ctx.stroke();
}

// Winter: pale ice creeping in from both banks; at ice 1 the shelves nearly meet.
function drawIceShelves(ctx, g, ice, half) {
  const shelves = [];
  for (let i = 0; i < g.n; i++) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const h = hash(i * 2 + k, side + 2, 230);
        const r = ice * half * (0.45 + h * 0.45) + 1.5;
        const f = k * 0.5;
        const bx = g.x[i] + (g.mx[i] - g.x[i]) * f * 2, by = g.y[i] + (g.my[i] - g.y[i]) * f * 2;
        const d = side * (half - r * 0.62);
        shelves.push(bx + g.nx[i] * d, by + g.ny[i] * d, r);
      }
    }
  }
  const layer = (col, grow, ox, oy, alpha) => {
    ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath();
    for (let j = 0; j < shelves.length; j += 3) {
      const r = shelves[j + 2] + grow;
      if (r <= 0) continue;
      ctx.moveTo(shelves[j] + ox + r, shelves[j + 1] + oy); ctx.arc(shelves[j] + ox, shelves[j + 1] + oy, r, 0, TAU);
    }
    ctx.fill();
  };
  layer(P.ink, 0.9, 0.3, 0.6, 0.45);
  layer(P.ice, 0, 0, 0, 1);
  layer(P.linen, -2.2, -0.8, -1, 0.75);
  ctx.globalAlpha = 0.35; ctx.strokeStyle = P.waterDeep; ctx.lineWidth = 0.6; ctx.beginPath();
  for (let j = 0; j < shelves.length; j += 9) {
    const x = shelves[j], y = shelves[j + 1], r = shelves[j + 2];
    ctx.moveTo(x - r * 0.5, y - r * 0.2); ctx.lineTo(x, y + r * 0.1); ctx.lineTo(x + r * 0.4, y - r * 0.3);
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// A wooden launder from a building's edge (world px) down to the beck at `reachIndex`, the spent
// liquor running along it in `colour` and fanning out downstream where it falls in.
export function drawOutfall(ctx, fromX, fromY, reachIndex, world, colour = P.water, env = {}) {
  const reaches = world.reaches;
  if (!reaches?.length) return;
  const ri = Math.max(0, Math.min(reaches.length - 1, reachIndex | 0));
  const r = reaches[ri], t = env.t || 0;
  const cx = r.x * TILE, cy = r.y * TILE;
  let vx = cx - fromX, vy = cy - fromY;
  const d = Math.hypot(vx, vy) || 1;
  vx /= d; vy /= d;
  const reach = Math.max(0, d - BECK_HALF * 0.72);
  const ex = fromX + vx * reach, ey = fromY + vy * reach;
  ctx.save();
  ctx.lineCap = 'butt';
  if (reach > 1) {
    // trestles, the trough's shadow, the trough, its liquor
    for (let s = 4; s < reach - 2; s += 7) {
      const px = fromX + vx * s, py = fromY + vy * s;
      ctx.fillStyle = P.woodDark; ctx.fillRect(px - vy * 3.6 - 0.8, py + vx * 3.6 - 0.8, 1.6, 1.6); ctx.fillRect(px + vy * 3.6 - 0.8, py - vx * 3.6 - 0.8, 1.6, 1.6);
    }
    ctx.globalAlpha = 1; ctx.strokeStyle = P.shadow; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(fromX + 1.5, fromY + 2.2); ctx.lineTo(ex + 1.5, ey + 2.2); ctx.stroke();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.moveTo(fromX, fromY); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = P.plankDark; ctx.lineWidth = 4.6; ctx.stroke();
    ctx.strokeStyle = colour; ctx.lineWidth = 2.4; ctx.stroke();
    // ripples running down the trough
    ctx.strokeStyle = P.waterLight; ctx.globalAlpha = 0.55; ctx.lineWidth = 0.8; ctx.beginPath();
    for (let s = (t * 14) % 6; s < reach; s += 6) {
      const px = fromX + vx * s, py = fromY + vy * s;
      ctx.moveTo(px - vy * 0.9, py + vx * 0.9); ctx.lineTo(px + vx * 1.6, py + vy * 1.6);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  // the fan of liquor where it falls into the beck, pushed downstream
  const fx = r.dx, fy = r.dy, rot = Math.atan2(fy, fx);
  for (let k = 3; k >= 0; k--) {
    const along = 2 + k * 5.5 + Math.sin(t * 2 + k) * 0.8, toward = k * 1.6;
    ctx.globalAlpha = 0.62 - k * 0.12; ctx.fillStyle = colour;
    ctx.beginPath(); ctx.ellipse(ex + fx * along + vx * toward, ey + fy * along + vy * toward, 3 + k * 3.2, 2 + k * 1.5, rot, 0, TAU); ctx.fill();
  }
  // the splash and a spreading ring
  const ph = (t * 0.9) % 1;
  ctx.globalAlpha = 0.7 * (1 - ph); ctx.strokeStyle = P.linen; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.ellipse(ex + fx * 2, ey + fy * 2, 2 + ph * 7, 1.5 + ph * 4.5, rot, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 0.9; ctx.fillStyle = P.linen;
  for (let k = 0; k < 3; k++) {
    const a = t * 5 + k * 2.1;
    ctx.beginPath(); ctx.arc(ex + Math.cos(a) * 1.8, ey + Math.sin(a) * 1.2 - 0.5, 0.6, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
