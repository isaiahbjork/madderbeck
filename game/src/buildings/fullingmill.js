// The Fulling Mill: a waterwheel in a stone pit on the beck side turns a cam shaft, and the cams
// lift two great wooden hammers (the fulling stocks) and let them fall on the wet cloth in the
// trough. Wheel and hammers move only while the mill works.
import { P, TILE, room, box, disc, oval, line, rr, paint, shadowBox, shadowDisc, mix, sign, bolt, waterColour } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 3) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const side = b.beckSide || 'n';
  const east = side === 'e';
  const water = b.water ? waterColour(b.water) : P.water;
  const L = east
    ? { pit: 24, wheel: 35, shaftTo: 4, trough: 4, hammers: [8.8, 18.2], bolts: [31, 23], tub: [43, 37] }
    : { pit: 2, wheel: 13, shaftTo: 44, trough: 25, hammers: [29.8, 39.2], bolts: [3, 31], tub: [8, 25] };

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });
  wheelPit(ctx, L.pit, 2, 22, 18, water, side, W, t, on);
  camShaft(ctx, L.wheel, 9.5, L.shaftTo, L.hammers, on ? t : 0);
  stocksTrough(ctx, L.trough, 22, 19, 12);
  const turn = on ? t * 2.2 : 0;
  L.hammers.forEach((hx, i) => fullingHammer(ctx, hx, 12, 28, turn, i * 0.5, on));
  waterwheel(ctx, L.wheel, 9.5, 7, water, turn, on, t);
  fulledBolts(ctx, L.bolts[0], L.bolts[1]);
  fullersEarth(ctx, L.tub[0], L.tub[1]);
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, mallet);
}

// A stone-lined pit the beck runs through; it opens through the beck-side wall.
function wheelPit(ctx, x, y, w, h, water, side, W, t, on) {
  box(ctx, x, y, w, h, P.rock, 1.5, 1);
  box(ctx, x + 2, y + 2, w - 4, h - 4, water, 0.8, 0.8);
  // the opening through the wall to the beck
  ctx.fillStyle = water;
  if (side === 'w') { ctx.fillRect(-3, y + 4, 6, h - 8); line(ctx, -3, y + 4, 3, y + 4, P.ink, 0.8); line(ctx, -3, y + h - 4, 3, y + h - 4, P.ink, 0.8); }
  else if (side === 'e') { ctx.fillRect(W - 3, y + 4, 6, h - 8); line(ctx, W - 3, y + 4, W + 3, y + 4, P.ink, 0.8); line(ctx, W - 3, y + h - 4, W + 3, y + h - 4, P.ink, 0.8); }
  else { ctx.fillRect(x + 4, -3, w - 8, 6); line(ctx, x + 4, -3, x + 4, 3, P.ink, 0.8); line(ctx, x + w - 4, -3, x + w - 4, 3, P.ink, 0.8); }
  // the race streaks past
  const drift = (t * (on ? 9 : 3)) % 5;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.6;
  for (let i = 0; i < 4; i++) {
    const yy = y + 4 + i * 3, xx = x + 3 + ((drift + i * 2.3) % (w - 8));
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 2.5, yy); ctx.stroke();
  }
}

// The cam shaft from the wheel's hub along the north wall, with a cam turning over each hammer.
function camShaft(ctx, from, y, to, hammers, t) {
  line(ctx, from, y, to, y, P.ink, 3.2);
  line(ctx, from, y, to, y, P.woodDark, 2);
  line(ctx, Math.min(from, to), y - 0.5, Math.max(from, to), y - 0.5, P.wood, 0.6);
  for (const hx of hammers) {
    const a = t * 2.2;
    const ky = y + Math.sin(a) * 1.6;
    box(ctx, hx - 1.4, ky - 1, 2.8, 2, P.woodLight, 0.5, 0.6);
  }
}

function stocksTrough(ctx, x, y, w, h) {
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.wood, 1.5, 1);
  box(ctx, x + 1.8, y + 1.8, w - 3.6, h - 3.6, P.woodDark, 0.8, 0.6);
  // wet cloth bunched in the trough
  const cloth = mix(GOODS.cloth?.color || P.cloth, P.water, 0.15);
  ctx.beginPath();
  ctx.moveTo(x + 3, y + h - 3.5);
  ctx.quadraticCurveTo(x + w * 0.25, y + 3, x + w * 0.5, y + h * 0.45);
  ctx.quadraticCurveTo(x + w * 0.75, y + 2.5, x + w - 3, y + h - 3.5);
  ctx.closePath(); paint(ctx, cloth, 0.6);
}

// A fulling hammer: a long helve from its pivot by the cam shaft to a heavy head that lifts toward
// you (grows, its shadow drops away) and falls on the cloth.
function fullingHammer(ctx, hx, pivotY, restY, turn, phase, on) {
  const p = ((turn / TAU) * 1.4 + phase) % 1;
  const lift = on ? (p < 0.72 ? p / 0.72 : 1 - (p - 0.72) / 0.28) : 0;
  const headY = restY - lift * 4;
  const s = 1 + lift * 0.22;
  ctx.fillStyle = P.shadow; rr(ctx, hx - 3.5 + 1, restY - 2.5 + 2, 7, 6, 1.5); ctx.fill();
  line(ctx, hx, pivotY, hx, headY, P.ink, 2.8);
  line(ctx, hx, pivotY, hx, headY, P.woodLight, 1.6);
  const hw = 7.4 * s, hh = 6.2 * s;
  box(ctx, hx - hw / 2, headY - hh / 2, hw, hh, P.wood, 1.2, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(hx - hw / 2 + 1, headY - hh / 2 + 0.8, hw - 2, 1.1);
  // the stepped teeth on the head's face
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.5;
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(hx - hw / 2 + 1, headY - hh / 2 + i * hh / 3); ctx.lineTo(hx + hw / 2 - 1, headY - hh / 2 + i * hh / 3); ctx.stroke(); }
  if (on && lift < 0.12) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const a = i * 1.6 + 0.3;
      ctx.beginPath(); ctx.arc(hx + Math.cos(a) * 5.5, restY + 2 + Math.sin(a) * 2.2, 0.7, 0, TAU); ctx.fill();
    }
  }
}

function waterwheel(ctx, cx, cy, r, water, turn, on, t) {
  if (on) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 5; i++) {
      const ph = (t * 1.5 + i * 0.2) % 1;
      ctx.beginPath(); ctx.arc(cx - 6 + i * 3 + ph * 2, cy + r - 0.5 - ph * 1.5, 0.6 + ph * 0.6, 0, TAU); ctx.fill();
    }
  }
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(cx + 1.5, cy + 2, r + 1, r * 0.9, 0, 0, TAU); ctx.fill();
  // paddles round the rim
  for (let i = 0; i < 10; i++) {
    const a = -turn + i * TAU / 10;
    ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.rotate(a);
    rr(ctx, -1.6, -1.7, 3.6, 3.4, 0.5); paint(ctx, P.plank, 0.7);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, TAU); ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - 1, 0, TAU); ctx.strokeStyle = P.woodLight; ctx.lineWidth = 1.4; ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = -turn + i * Math.PI / 4;
    line(ctx, cx - Math.cos(a) * (r - 1.5), cy - Math.sin(a) * (r - 1.5), cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5), P.ink, 1.8);
    line(ctx, cx - Math.cos(a) * (r - 1.5), cy - Math.sin(a) * (r - 1.5), cx + Math.cos(a) * (r - 1.5), cy + Math.sin(a) * (r - 1.5), P.wood, 0.9);
  }
  disc(ctx, cx, cy, 2, P.woodDark, 0.8);
  disc(ctx, cx - 0.4, cy - 0.4, 0.7, P.woodLight, 0);
}

function fulledBolts(ctx, x, y) {
  const fulled = mix(GOODS.cloth?.color || P.cloth, P.wool, 0.3);
  shadowBox(ctx, x, y, 12, 10, 2);
  box(ctx, x, y, 12, 10, P.plankDark, 1, 0.8);
  bolt(ctx, x + 0.8, y + 0.8, fulled, 10.4);
  bolt(ctx, x + 0.8, y + 3.9, fulled, 10.4);
  bolt(ctx, x + 0.8, y + 7, fulled, 10.4);
}

// A tub of fuller's earth, the grey clay that draws the grease out.
function fullersEarth(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 3.6, 1.5);
  disc(ctx, cx, cy, 3.6, P.woodDark, 0.9);
  disc(ctx, cx, cy, 2.5, mix(P.earth, P.rock, 0.5), 0.5);
  oval(ctx, cx - 0.6, cy - 0.5, 1, 0.6, P.rockLight, 0);
}

function mallet(ctx, x, y) {
  line(ctx, x - 2, y + 2.4, x + 0.6, y - 0.6, P.ink, 1.8);
  line(ctx, x - 2, y + 2.4, x + 0.6, y - 0.6, P.woodLight, 0.8);
  ctx.save(); ctx.translate(x + 0.8, y - 0.8); ctx.rotate(-0.85);
  rr(ctx, -2.6, -1.4, 5.2, 2.8, 0.6); paint(ctx, P.wood, 0.6);
  ctx.restore();
}
