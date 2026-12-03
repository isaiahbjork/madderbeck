// What any building looks like while it is going up (b.built < 1). A scraped plot of earth pegged
// out with string; then, as the work goes on, the stacked planks and stone are used up, the walls
// rise course by course round the plot (or, for yards and plots, a post fence goes in), and timber
// scaffolding poles stand round the walls near the end. 0.1, 0.5 and 0.9 read as three stages.
import { P, box, disc, oval, line, rr, shadowBox, hash, mix } from '../art/kit.js';

const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function drawSite(ctx, b, env = {}) {
  const w = (b.w || b.def?.w || 1) * 16, h = (b.h || b.def?.h || 1) * 16;
  const p = clamp(typeof b.built === 'number' ? b.built : 0);
  const t = env.t || 0, winter = env.season === 3;
  const walled = (b.def?.kind || 'room') === 'room';

  drawScrapedEarth(ctx, w, h, p, winter);
  drawMaterials(ctx, w, h, p, walled);
  if (walled) drawWallCourses(ctx, w, h, p, t, !!b.active);
  else drawFencePosts(ctx, w, h, p);
  drawStringAndPegs(ctx, w, h, p);
  if (walled && p > 0.55) drawScaffold(ctx, w, h, p);
}

// The plot, stripped to bare earth, with the foundation trench dug round it.
function drawScrapedEarth(ctx, w, h, p, winter) {
  rr(ctx, 0.5, 0.5, w - 1, h - 1, 2);
  ctx.fillStyle = P.earth; ctx.fill();
  ctx.strokeStyle = P.earthDark; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = P.earthDark;
  const n = Math.min(30, (w * h) / 40);
  for (let i = 0; i < n; i++) ctx.fillRect(2 + hash(i, 3, 91) * (w - 4), 2 + hash(i, 5, 91) * (h - 4), 1.4, 0.9);
  // the trench, dug round the line before any stone goes in
  ctx.strokeStyle = P.soilDark; ctx.lineWidth = 2; ctx.globalAlpha = p < 0.3 ? 0.75 : 0.35;
  ctx.strokeRect(3, 3, w - 6, h - 6);
  ctx.globalAlpha = 1;
  if (winter) { ctx.fillStyle = P.meadowLight[3]; ctx.fillRect(1, 1, 5, 1.4); ctx.fillRect(w - 6, h - 2.4, 5, 1.4); }
}

// Corner pegs and the string stretched between them.
function drawStringAndPegs(ctx, w, h, p) {
  const i = 1.8;
  ctx.strokeStyle = P.linen; ctx.lineWidth = 0.6; ctx.globalAlpha = p > 0.75 ? 0.5 : 0.95;
  ctx.strokeRect(i, i, w - 2 * i, h - 2 * i);
  ctx.globalAlpha = 1;
  const pegs = [[i, i], [w - i, i], [i, h - i], [w - i, h - i]];
  if (w >= 48) pegs.push([w / 2, i], [w / 2, h - i]);
  for (const [x, y] of pegs) {
    box(ctx, x - 1, y - 1.6, 2, 2.6, P.woodLight, 0.4, 0.6);
    ctx.fillStyle = P.red; ctx.fillRect(x - 1, y - 1.6, 2, 0.8);
  }
}

// Stacked planks and dressed stone, used up as the work goes on.
function drawMaterials(ctx, w, h, p, walled) {
  const left = 1 - p * 0.8;
  const cx = w / 2, cy = h / 2 + (h > 16 ? 1 : 0.5);
  const small = w < 32 || h < 32;
  const s = small ? 0.6 : w >= 48 && h >= 48 ? 1.35 : 1;
  // a heap of lime and sand for the mortar, worked down to nothing
  if (!small && left > 0.3) {
    const r = 3.2 * s * left;
    oval(ctx, cx - 2, cy + 7 * s, r * 1.4, r, mix(P.straw, P.earth, 0.45), 0.7);
    oval(ctx, cx - 2.6, cy + 7 * s - r * 0.3, r * 0.7, r * 0.45, mix(P.straw, P.linen, 0.4), 0);
    line(ctx, cx - 2 + r * 0.9, cy + 7 * s - r * 0.6, cx - 2 + r * 2.2, cy + 7 * s - r * 1.6, P.woodDark, 0.9);
  }
  // planks: a stack whose height shrinks
  const pw = 13 * s, layers = Math.max(1, Math.round(4 * left * (small ? 0.6 : 1)));
  const px = cx - pw - 1, py = cy - 3 * s;
  shadowBox(ctx, px, py, pw, 3 + layers * 1.2, 1.5);
  box(ctx, px, py, pw, 3 + layers * 1.2, P.plankDark, 0.6, 0.8);
  ctx.fillStyle = P.plankLight; ctx.fillRect(px + 0.5, py + 0.5, pw - 1, 2.4);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.4;
  for (let k = 1; k < layers; k++) { ctx.beginPath(); ctx.moveTo(px + 0.5, py + 3 + k * 1.2); ctx.lineTo(px + pw - 0.5, py + 3 + k * 1.2); ctx.stroke(); }
  // stone (rooms) or logs (yards): a little pyramid of blocks
  const blocks = Math.max(1, Math.round((small ? 2 : 5) * left));
  const pos = [[0, 0], [4.6, 0], [2.3, -3.2], [9.2, 0], [6.9, -3.2]];
  for (let k = 0; k < blocks; k++) {
    const bx = cx + 1 + pos[k][0] * s, by = cy - 1 + pos[k][1] * s;
    if (walled) {
      shadowBox(ctx, bx, by, 4.2 * s, 3.6 * s, 1.2);
      box(ctx, bx, by, 4.2 * s, 3.6 * s, P.rockDark, 0.6, 0.7);
      box(ctx, bx, by, 4.2 * s, 2.4 * s, P.rockLight, 0.6, 0.6);
    } else {
      box(ctx, bx, by + 0.6, 4.4 * s, 2.4 * s, P.wood, 1.1, 0.7);
      disc(ctx, bx + 4.4 * s, by + 0.6 + 1.2 * s, 1.1 * s, P.plankLight, 0.5);
    }
  }
}

// The walls going up round the plot: a band of coursed stone that walks round from the north-west
// corner, its south face growing taller with the work. A mason's dust puffs at the working end.
function drawWallCourses(ctx, w, h, p, t, active) {
  const f = clamp((p - 0.18) / 0.47);
  if (f <= 0) return;
  const th = 3.4, face = 1.2 + clamp((p - 0.3) / 0.6) * 4;
  const x0 = 2, y0 = 2, x1 = w - 2, y1 = h - 2 - face;
  const sides = [
    { x: x0, y: y0, len: x1 - x0, dx: 1, dy: 0 },
    { x: x1, y: y0, len: y1 - y0, dx: 0, dy: 1 },
    { x: x1, y: y1, len: x1 - x0, dx: -1, dy: 0 },
    { x: x0, y: y1, len: y1 - y0, dx: 0, dy: -1 },
  ];
  let todo = f * sides.reduce((s, k) => s + k.len, 0);
  let endX = x0, endY = y0;
  for (const s of sides) {
    if (todo <= 0) break;
    const len = Math.min(s.len, todo); todo -= len;
    let rx, ry, rw, rh;
    if (s.dy === 0) { rw = len; rh = th; rx = s.dx > 0 ? s.x : s.x - len; ry = s.dx > 0 ? s.y : s.y - th; }
    else { rw = th; rh = len; ry = s.dy > 0 ? s.y : s.y - len; rx = s.dy > 0 ? s.x - th : s.x; }
    if (s.dy === 0) {
      // the face of an east-west run shows below it
      ctx.fillStyle = P.rockDark; ctx.fillRect(rx, ry + rh, rw, face);
      ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7; ctx.strokeRect(rx, ry, rw, rh + face);
      ctx.strokeStyle = mix(P.rockDark, P.ink, 0.3); ctx.lineWidth = 0.4;
      for (let cy = ry + rh + 1.3; cy < ry + rh + face - 0.3; cy += 1.3) { ctx.beginPath(); ctx.moveTo(rx, cy); ctx.lineTo(rx + rw, cy); ctx.stroke(); }
    }
    ctx.fillStyle = P.rock; ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7; ctx.strokeRect(rx, ry, rw, rh);
    ctx.strokeStyle = P.rockDark; ctx.lineWidth = 0.4;
    if (s.dy === 0) for (let x = rx + 3; x < rx + rw; x += 3.4) { ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x, ry + rh); ctx.stroke(); }
    else for (let y = ry + 3; y < ry + rh; y += 3.4) { ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + rw, y); ctx.stroke(); }
    endX = s.x + s.dx * len; endY = s.y + s.dy * len;
  }
  if (f < 1) {
    // a little heap of mortar at the working end, and dust while someone is laying stone
    oval(ctx, endX, endY + 1, 2, 1.3, P.linenDark, 0.6);
    if (active) {
      const ph = (t * 1.2) % 1;
      ctx.globalAlpha = 0.6 * (1 - ph);
      disc(ctx, endX + 1 + ph * 2, endY - 1 - ph * 4, 1 + ph * 1.8, P.linen, 0);
      ctx.globalAlpha = 1;
    }
  }
}

// For yards and plots: fence posts driven round the line, then the rails between them.
function drawFencePosts(ctx, w, h, p) {
  const f = clamp((p - 0.15) / 0.55);
  if (f <= 0) return;
  const pts = [];
  const step = 8;
  for (let x = 2; x <= w - 2; x += step) pts.push([x, 2]);
  for (let y = 2 + step; y <= h - 2; y += step) pts.push([w - 2, y]);
  for (let x = w - 2 - step; x >= 2; x -= step) pts.push([x, h - 2]);
  for (let y = h - 2 - step; y > 2; y -= step) pts.push([2, y]);
  const n = Math.round(pts.length * f);
  if (p > 0.6) {
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2; ctx.beginPath();
    for (let k = 0; k < n; k++) { const [x, y] = pts[k]; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    if (n === pts.length) ctx.closePath();
    ctx.stroke(); ctx.strokeStyle = P.plank; ctx.lineWidth = 0.9; ctx.stroke();
  }
  for (let k = 0; k < n; k++) { const [x, y] = pts[k]; disc(ctx, x, y, 1.3, P.woodDark, 0.7); }
}

// Scaffolding: poles at the corners and along the long walls, ledgers lashed between them,
// a plank walk along the south and a ladder up it.
function drawScaffold(ctx, w, h, p) {
  const a = clamp((p - 0.55) / 0.25);
  const xs = [1];
  for (let x = 16; x < w - 8; x += 16) xs.push(x);
  xs.push(w - 1);
  ctx.globalAlpha = 0.5 + a * 0.5;
  // ledgers along the north and south, and down the ends
  for (const y of [1, h - 2.5]) { line(ctx, 1, y, w - 1, y, P.ink, 2.4); line(ctx, 1, y, w - 1, y, P.woodLight, 1.2); }
  for (const x of [1, w - 1]) { line(ctx, x, 1, x, h - 2.5, P.ink, 2.4); line(ctx, x, 1, x, h - 2.5, P.woodLight, 1.2); }
  // the plank walk on the south side
  if (a > 0.3) box(ctx, 3, h - 5, w - 6, 2.6, P.plank, 0.4, 0.7);
  // the poles, lashed at the joints
  for (const x of xs) {
    for (const y of [1, h - 2.5]) { disc(ctx, x, y, 1.7, P.woodDark, 0.8); disc(ctx, x - 0.4, y - 0.4, 0.6, P.woodLight, 0); }
  }
  // a ladder up the south wall
  if (a > 0.6 && w >= 32) {
    const lx = w - 12, ly = h - 13;
    line(ctx, lx, ly, lx, h - 2, P.woodDark, 0.9); line(ctx, lx + 3, ly, lx + 3, h - 2, P.woodDark, 0.9);
    for (let y = ly + 1.5; y < h - 2; y += 2) line(ctx, lx, y, lx + 3, y, P.woodLight, 0.6);
  }
  ctx.globalAlpha = 1;
}
