// Stone & Alum Pit: a stepped quarry cut down into the pale rock, a tripod crane over it hauling a
// bucket up from the bottom, squared building stone stacked to one side, the heap of white-blue
// alum shale that fixes the colour, and a barrow loaded with it.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, hash, mix } from '../art/kit.js';

const ALUM = mix(P.ice, P.blue, 0.1);
const ALUM_SHADE = mix(P.ice, P.blue, 0.3);
const ALUM_LIGHT = P.meadowLight[3];

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * 16, H = (b.h || 3) * 16;
  const t = env.t || 0, season = env.season ?? 1, winter = season === 3;
  const active = !!b.active;

  // the worked apron of broken rock
  rr(ctx, 1, 1, W - 2, H - 2, 6);
  ctx.fillStyle = P.rockLight; ctx.fill();
  ctx.strokeStyle = P.rockDark; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = P.rock;
  for (let i = 0; i < 16; i++) ctx.fillRect(2 + hash(i, 4, 31) * (W - 5), 2 + hash(i, 6, 31) * (H - 5), 1.6, 1.1);

  drawQuarry(ctx, 3, 3, 31, 31, t, active, winter);
  drawStoneBlock(ctx, 36, 4, 10, 8, winter);
  drawStoneBlock(ctx, 36, 14.5, 10, 8, winter);
  drawStoneBlock(ctx, 37.5, 24.5, 7.5, 6, winter);
  drawShaleHeap(ctx, 38, 39.5, t, active, winter);
  drawBarrow(ctx, 3.5, 37);
  drawTripod(ctx, t, active);
}

// Three cut steps, each deeper and darker; the north face of each cut shows as a band with a seam
// of alum shale running through it. A puddle sits on the bottom.
function drawQuarry(ctx, x, y, w, h, t, active, winter) {
  const floors = [P.rock, mix(P.rock, P.rockDark, 0.7), mix(P.rockDark, P.ink, 0.28)];
  const faces = [mix(P.rockDark, P.ink, 0.18), mix(P.rockDark, P.ink, 0.36), mix(P.rockDark, P.ink, 0.52)];
  for (let i = 0; i < 3; i++) {
    const ix = x + i * 4.5, iy = y + i * 5.5, iw = w - i * 9, ih = h - i * 8.5;
    const rise = 4;
    const pts = cutEdge(ix, iy, iw, ih, i);
    traceCut(ctx, pts, -99);
    ctx.fillStyle = faces[i]; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
    // the alum seam in the cut face
    ctx.strokeStyle = ALUM; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(ix + 3, iy + 2); ctx.lineTo(ix + iw * 0.45, iy + 2.6); ctx.lineTo(ix + iw - 3, iy + 1.8); ctx.stroke();
    // this level's floor: the same ragged outline, its north edge cut back under the face
    traceCut(ctx, pts, iy + rise);
    ctx.fillStyle = floors[i]; ctx.fill();
    ctx.strokeStyle = mix(faces[i], P.ink, 0.3); ctx.lineWidth = 0.6; ctx.stroke();
  }
  // pick marks on the floors
  ctx.strokeStyle = mix(P.rockDark, P.ink, 0.3); ctx.lineWidth = 0.5;
  for (let i = 0; i < 9; i++) {
    const px = x + 3 + hash(i, 1, 41) * (w - 6), py = y + 6 + hash(i, 2, 41) * (h - 9);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 1.4, py + 0.6); ctx.stroke();
  }
  // a puddle in the bottom
  oval(ctx, x + w / 2 + 3.5, y + h - 6.5, 3, 1.5, winter ? P.ice : P.waterDeep, 0.6);
  if (active) {
    // dust from the pick at the bottom of the cut
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.8 + i / 3) % 1;
      ctx.globalAlpha = 0.6 * (1 - ph);
      disc(ctx, x + w / 2 - 5 + i * 2 + ph * 3, y + h - 8 - ph * 6, 1.2 + ph * 2, P.rockLight, 0);
    }
    ctx.globalAlpha = 1;
  }
  if (winter) {
    oval(ctx, x + 3, y + 1.8, 3, 1.2, P.meadowLight[3], 0);
    oval(ctx, x + w - 3, y + 2, 2.5, 1.1, P.meadowLight[3], 0);
  }
}

// The ragged outline of one cut in the rock: points every few px round a chamfered box, each nudged
// in or out a little. Kept per size, so every frame traces the same edge.
const CUTS = new Map();
function cutEdge(x, y, w, h, seed) {
  const key = `${x},${y},${w},${h}`;
  let pts = CUTS.get(key);
  if (pts) return pts;
  pts = [];
  const c = 3, j = 1.5;
  let i = 0;
  const jit = () => (hash(i++, seed, 77) - 0.5) * j;
  for (let px = x + c; px < x + w - c; px += 3.5) pts.push([px, y + jit() * 0.6]);
  for (let py = y + c; py < y + h - c; py += 3.5) pts.push([x + w + jit(), py]);
  for (let px = x + w - c; px > x + c; px -= 3.5) pts.push([px, y + h + jit()]);
  for (let py = y + h - c; py > y + c; py -= 3.5) pts.push([x + jit(), py]);
  CUTS.set(key, pts);
  return pts;
}
function traceCut(ctx, pts, minY) {
  ctx.beginPath();
  for (let k = 0; k < pts.length; k++) {
    const px = pts[k][0], py = Math.max(pts[k][1], minY);
    if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

// A squared block of building stone: a lit top and a shaded front face, chisel-dressed.
function drawStoneBlock(ctx, x, y, w, h, winter) {
  shadowBox(ctx, x, y, w, h, 2.5);
  box(ctx, x, y, w, h, P.rockDark, 1, 1);
  box(ctx, x, y, w, h - 2.6, P.rockLight, 1, 0.8);
  ctx.strokeStyle = P.rock; ctx.lineWidth = 0.5;
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 3, y + 1); ctx.lineTo(x + i * w / 3 - 1, y + h - 3.6); ctx.stroke(); }
  if (winter) box(ctx, x + 0.8, y + 0.5, w - 1.6, 2.2, P.meadowLight[3], 1, 0);
}

// The heap of alum shale, white with a blue cast, glinting when it is being dug.
function drawShaleHeap(ctx, cx, cy, t, active, winter) {
  shadowDisc(ctx, cx + 0.5, cy + 2, 8, 2.5);
  // a mound of lumps, laid back to front: the bottom course in shade, the crown in light
  const lumps = [
    [-5.2, 3.2, 2.6, ALUM_SHADE], [-1.6, 3.8, 2.8, ALUM_SHADE], [2.2, 3.6, 2.7, ALUM_SHADE], [5.6, 2.8, 2.4, ALUM_SHADE],
    [-3.6, 0.6, 2.9, ALUM], [0.4, 0.8, 3.1, ALUM], [4, 0.2, 2.6, ALUM],
    [-1.6, -2.4, 2.8, ALUM_LIGHT], [1.9, -2.2, 2.4, ALUM],
    [0.1, -4.8, 2.2, ALUM_LIGHT],
  ];
  for (let i = lumps.length - 1; i >= 0; i--) {
    const [dx, dy, r, c] = lumps[i];
    disc(ctx, cx + dx, cy + dy, r, c, 0.7);
  }
  for (const [dx, dy, r] of lumps) {
    ctx.fillStyle = ALUM_LIGHT; ctx.globalAlpha = 0.8;
    ctx.fillRect(cx + dx - r * 0.5, cy + dy - r * 0.55, r * 0.5, r * 0.3);
  }
  ctx.globalAlpha = 1;
  // a glint
  const g = active ? 0.6 + 0.4 * Math.sin(t * 5) : 0.6;
  ctx.globalAlpha = g; ctx.strokeStyle = ALUM_LIGHT; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(cx - 3, cy - 4.5); ctx.lineTo(cx - 3, cy - 1.5); ctx.moveTo(cx - 4.5, cy - 3); ctx.lineTo(cx - 1.5, cy - 3); ctx.stroke();
  ctx.globalAlpha = 1;
  if (winter) oval(ctx, cx - 1, cy - 2.5, 4.5, 2, P.meadowLight[3], 0);
}

// A wooden barrow, wheel to the west, loaded with shale.
function drawBarrow(ctx, x, y) {
  shadowBox(ctx, x + 2, y + 1, 12, 7, 1.5);
  // handles running back to the east
  for (const [y1, y2] of [[y + 1.2, y + 0.4], [y + 6.3, y + 7.1]]) {
    line(ctx, x + 10, y1, x + 17.5, y2, P.ink, 2);
    line(ctx, x + 10, y1, x + 17.5, y2, P.woodLight, 0.9);
  }
  // the wheel at the nose
  disc(ctx, x + 1.8, y + 3.75, 2.2, P.woodDark, 0.9);
  disc(ctx, x + 1.8, y + 3.75, 0.7, P.iron, 0);
  // the tray, wide at the back, piled with shale
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 1.4); ctx.lineTo(x + 12, y); ctx.lineTo(x + 12, y + 7.5); ctx.lineTo(x + 3, y + 6.1); ctx.closePath();
  ctx.fillStyle = P.wood; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
  disc(ctx, x + 6, y + 4.4, 1.8, ALUM_SHADE, 0.6);
  disc(ctx, x + 9.2, y + 4.6, 1.9, ALUM, 0.6);
  disc(ctx, x + 7.6, y + 2.6, 1.8, ALUM_LIGHT, 0.6);
}

// The tripod crane over the cut: three poles to an apex, a rope and a bucket that climbs and drops.
function drawTripod(ctx, t, active) {
  const ax = 18.5, ay = 7.5;
  const feet = [[6, 14], [31.5, 13], [20, 33]];
  for (const [fx, fy] of feet) shadowDisc(ctx, fx, fy, 1.2, 1.5);
  const lift = active ? 0.5 - 0.5 * Math.cos(t * 1.1) : 0.3;
  const by = 25 - lift * 9;
  line(ctx, ax, ay, ax, by, P.ink, 0.7);
  box(ctx, ax - 2.2, by, 4.4, 3.6, P.wood, 1, 0.8);
  oval(ctx, ax, by + 0.9, 1.6, 0.8, ALUM, 0.3);
  for (const [fx, fy] of feet) { line(ctx, ax, ay, fx, fy, P.ink, 2.4); line(ctx, ax, ay, fx, fy, P.woodLight, 1.1); }
  disc(ctx, ax, ay, 1.6, P.woodDark, 0.8);
}
