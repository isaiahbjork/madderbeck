// The Madder Vat: a flagstone dye house where grey cloth simmers red in a great vat over a fire,
// and the spent liquor runs out through the wall into the beck. Fed blue water, the same vat dyes
// purple: the liquor and the stacked bolts always show what the next batch will be (b.makes).
import { P, TILE, room, box, disc, oval, line, rr, paint, shadowBox, shadowDisc, steam, fire, bolt, mix, sign, hash } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 3) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const liquor = GOODS[b.makes]?.color || P.red;

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });
  spillOnTheFlags(ctx, liquor);
  pourIntoTheBeck(ctx, b.beckSide, W, H, liquor, t, on);
  fireboxUnderTheVat(ctx, 16, 16, 14);
  madderVat(ctx, 16, 15, 10, liquor, t, on);
  fireMouth(ctx, 16, 28, t, on);
  rinseTub(ctx, 38, 10, 4.6, mix(liquor, P.waterLight, 0.45), t, on);
  boltsOnThePallet(ctx, 32, 20, liquor);
  logpileByTheFire(ctx, 3, 34);
  basketOfMadderRoots(ctx, 15, 38);
  if (on) { steam(ctx, 13, 9, t, 0); steam(ctx, 20, 11, t, 0.45); steam(ctx, 38, 6, t * 0.8, 0.2); }
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, dropOf(P.red));
}

function spillOnTheFlags(ctx, liquor) {
  ctx.globalAlpha = 0.3; ctx.fillStyle = liquor;
  const spots = [[30, 14, 2.2], [31, 31, 1.6], [7, 31, 1.4], [27, 36, 1.8], [36, 17, 1.2]];
  for (const [x, y, r] of spots) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1;
}

// A square stone firebox under the vat; its stones show round the rim.
function fireboxUnderTheVat(ctx, cx, cy, half) {
  shadowBox(ctx, cx - half, cy - half, half * 2, half * 2, 3);
  box(ctx, cx - half, cy - half, half * 2, half * 2, P.rock, 3, 1);
  for (let i = 0; i < 6; i++) {
    const k = -half + 3 + i * (half * 2 - 6) / 5;
    for (const [x, y] of [[cx + k, cy - half + 1.6], [cx - half + 1.6, cy + k], [cx + half - 1.6, cy + k]]) {
      ctx.fillStyle = hash(i, x | 0, y | 0) > 0.5 ? P.rockDark : P.rockLight;
      ctx.fillRect(x - 1, y - 0.8, 2, 1.6);
    }
  }
}

// The arched fire mouth on the firebox's south face: lit when the vat works.
function fireMouth(ctx, mx, my, t, on) {
  rr(ctx, mx - 4, my - 2.5, 8, 5, 2); paint(ctx, on ? P.ember : P.woodDark, 0.8);
  if (on) {
    ctx.fillStyle = 'rgba(242,163,58,0.35)'; ctx.beginPath(); ctx.ellipse(mx, my + 3, 8, 4, 0, 0, TAU); ctx.fill();
    fire(ctx, mx - 1.5, my, t, 0.7); fire(ctx, mx + 1.6, my + 0.3, t + 0.7, 0.6);
  } else {
    ctx.fillStyle = P.rockDark; ctx.fillRect(mx - 3, my, 6, 1.5);
    ctx.fillStyle = P.ember; ctx.fillRect(mx - 0.5, my, 1, 1);
  }
}

function madderVat(ctx, cx, cy, r, liquor, t, on) {
  disc(ctx, cx, cy, r + 2.8, P.wood, 1);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.5;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, c = Math.cos(a), s = Math.sin(a);
    ctx.beginPath(); ctx.moveTo(cx + c * (r + 0.3), cy + s * (r + 0.3)); ctx.lineTo(cx + c * (r + 2.6), cy + s * (r + 2.6)); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(cx, cy, r + 1.7, 0, TAU); ctx.strokeStyle = P.iron; ctx.lineWidth = 0.8; ctx.stroke();
  disc(ctx, cx, cy, r, mix(liquor, P.ink, 0.35), 0.8);
  ctx.fillStyle = liquor; ctx.beginPath(); ctx.arc(cx + 0.6, cy + 0.8, r - 1.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2.4, 3.4, 4.5); ctx.stroke();
  const s = on ? t * 1.8 : 0.9;
  ctx.strokeStyle = on ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.22)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(cx + 0.6, cy + 0.8, r * 0.62, s, s + 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 0.6, cy + 0.8, r * 0.34, s + 3, s + 4.5); ctx.stroke();
  if (on) {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.9 + i * 0.37) % 1, a = i * 2.1 + t * 0.3;
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ph)})`; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5, 0.6 + ph * 1.4, 0, TAU); ctx.stroke();
    }
  }
  // the stirring pole resting on the rim
  line(ctx, cx + 3, cy - 2, cx + r + 7, cy - r - 4, P.ink, 2.4);
  line(ctx, cx + 3, cy - 2, cx + r + 7, cy - r - 4, P.plankLight, 1.2);
}

function rinseTub(ctx, cx, cy, r, water, t, on) {
  shadowDisc(ctx, cx, cy, r + 1.6, 2);
  disc(ctx, cx, cy, r + 1.6, P.woodLight, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r + 0.8, 0, TAU); ctx.strokeStyle = P.iron; ctx.lineWidth = 0.6; ctx.stroke();
  disc(ctx, cx, cy, r, water, 0.7);
  const s = on ? t * 1.2 : 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, s + 3.4, s + 4.6); ctx.stroke();
}

function boltsOnThePallet(ctx, x, y, colour) {
  shadowBox(ctx, x, y, 13, 11, 2);
  box(ctx, x, y, 13, 11, P.plankDark, 1, 0.8);
  bolt(ctx, x + 1, y + 1, colour, 11);
  bolt(ctx, x + 1, y + 4, colour, 11);
  bolt(ctx, x + 1, y + 7, colour, 11);
  bolt(ctx, x + 2.5, y - 1.6, mix(colour, P.ink, 0.15), 8);
}

function logpileByTheFire(ctx, x, y) {
  for (let i = 0; i < 3; i++) {
    const yy = y + i * 2.6;
    shadowBox(ctx, x, yy, 9, 2.4, 1);
    box(ctx, x, yy, 9, 2.4, i % 2 ? P.wood : P.woodLight, 1, 0.8);
    disc(ctx, x + 9, yy + 1.2, 1.2, P.plankLight, 0.5);
  }
}

function basketOfMadderRoots(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 4, 1.5);
  oval(ctx, cx, cy, 4.2, 3.4, P.strawDark, 0.9);
  oval(ctx, cx, cy - 0.3, 3.2, 2.4, P.soilDark, 0.5);
  const root = GOODS.madder?.color || P.red;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + 0.4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 2.4, cy - 0.3 + Math.sin(a) * 1.7);
    ctx.quadraticCurveTo(cx, cy - 1.6, cx - Math.cos(a) * 2, cy - 0.3 - Math.sin(a) * 1.4);
    ctx.strokeStyle = root; ctx.lineWidth = 1.1; ctx.stroke();
  }
  ctx.strokeStyle = P.straw; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, 3.7, 2.9, 0, 0.2, 2.9); ctx.stroke();
}

// The outfall: a wooden spout through the beck-side wall, dribbling liquor when the vat works.
function pourIntoTheBeck(ctx, side = 'n', W, H, liquor, t, on) {
  let x, y, w, h;
  if (side === 'e') { x = W - 3; y = 15; w = 6; h = 3; }
  else if (side === 'w') { x = -3; y = 15; w = 6; h = 3; }
  else if (side === 's') { x = 7; y = H - 3; w = 3; h = 6; }
  else { x = 6; y = -3; w = 3; h = 6; }
  box(ctx, x, y, w, h, P.woodDark, 0.6, 0.7);
  ctx.fillStyle = liquor; ctx.fillRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
  if (on) {
    const ph = (t * 2) % 1;
    ctx.fillStyle = liquor;
    const dx = side === 'e' ? 3 + ph * 2 : side === 'w' ? -2 - ph * 2 : w / 2;
    const dy = side === 'n' ? -1 - ph * 2.5 : side === 's' ? h + ph * 2.5 : h / 2;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, 0.9, 0, TAU); ctx.fill();
  }
}

function dropOf(colour) {
  return (ctx, x, y) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 2.6);
    ctx.bezierCurveTo(x + 0.6, y - 1.3, x + 2.1, y - 0.3, x + 2.1, y + 0.8);
    ctx.arc(x, y + 0.8, 2.1, 0, Math.PI);
    ctx.bezierCurveTo(x - 2.1, y - 0.3, x - 0.6, y - 1.3, x, y - 2.6);
    ctx.closePath(); paint(ctx, colour, 0.6);
  };
}
