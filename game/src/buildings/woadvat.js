// The Woad Vat: a sunk, fermenting vat of blue under a coppery froth (the dyers call it the
// "flower"), a barrel of ash lye to feed it, blue bolts on the rack, and a reek that drifts.
// Fed red water it dyes purple: liquor and bolts show b.makes when it is set.
import { P, TILE, room, box, disc, oval, line, paint, shadowBox, shadowDisc, steam, bolt, mix, sign, hash } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 3) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const liquor = GOODS[b.makes]?.color || P.blue;

  room(ctx, 0, 0, W, H, { floorType: 'earth', door });
  spillOnTheFloor(ctx, liquor);
  pourIntoTheBeck(ctx, b.beckSide, W, H, liquor, t, on);
  stoneCurb(ctx, 17, 18, 15.5);
  woadVat(ctx, 17, 18, 11, liquor, t, on);
  lyeBarrels(ctx);
  boltRack(ctx, 32, 20, liquor);
  basketOfWoadBalls(ctx, 9, 37);
  if (on) { reek(ctx, 9, 6, t); reek(ctx, 26, 8, t + 0.5); steam(ctx, 15, 11, t * 0.7, 0.3); }
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, dropOf(P.blue));
}

function spillOnTheFloor(ctx, liquor) {
  ctx.globalAlpha = 0.3; ctx.fillStyle = liquor;
  for (const [x, y, r] of [[34, 15, 1.8], [5, 30, 1.6], [30, 36, 2], [21, 38, 1.3]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// The vat is sunk in the floor inside a ring of dressed stones.
function stoneCurb(ctx, cx, cy, r) {
  shadowDisc(ctx, cx, cy, r, 2.5);
  disc(ctx, cx, cy, r, P.rock, 1);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * TAU + 0.2;
    ctx.save(); ctx.translate(cx + Math.cos(a) * (r - 1.8), cy + Math.sin(a) * (r - 1.8)); ctx.rotate(a);
    ctx.fillStyle = hash(i, 5) > 0.5 ? P.rockLight : P.rockDark;
    ctx.fillRect(-1, -2, 2, 4);
    ctx.restore();
  }
}

function woadVat(ctx, cx, cy, r, liquor, t, on) {
  disc(ctx, cx, cy, r + 2.2, P.woodDark, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r + 1.2, 0, TAU); ctx.strokeStyle = P.iron; ctx.lineWidth = 0.8; ctx.stroke();
  disc(ctx, cx, cy, r, mix(liquor, P.ink, 0.35), 0.8);
  ctx.fillStyle = liquor; ctx.beginPath(); ctx.arc(cx + 0.6, cy + 0.8, r - 1.4, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2.3, 3.4, 4.5); ctx.stroke();
  // the flower: a coppery froth that rides the middle of the vat and turns with the stirring
  const spin = on ? t * 0.9 : 0.4;
  const froth = mix(P.linen, P.copper, 0.25);
  for (let i = 0; i < 7; i++) {
    const a = spin + i * 0.9, d = i === 0 ? 0 : 2.4 + (i % 2) * 1.1;
    const bx = cx + 0.6 + Math.cos(a) * d, by = cy + 0.4 + Math.sin(a) * d;
    const rr2 = (i === 0 ? 2.6 : 1.7) + (on ? Math.sin(t * 3 + i) * 0.25 : 0);
    disc(ctx, bx, by, rr2, i % 3 ? froth : P.linen, 0.45);
  }
  ctx.fillStyle = 'rgba(201,130,63,0.45)';
  ctx.beginPath(); ctx.arc(cx + 1.6, cy + 1.4, 1.3, 0, TAU); ctx.fill();
  if (on) {
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.7 + i * 0.29) % 1, a = i * 1.7 + 0.5;
      ctx.strokeStyle = `rgba(255,255,255,${0.65 * (1 - ph)})`; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72, 0.5 + ph * 1.3, 0, TAU); ctx.stroke();
    }
  }
  // a dyer's rake hooked over the rim
  line(ctx, cx - 4, cy + 3, cx - r - 6, cy + r + 3, P.ink, 2.4);
  line(ctx, cx - 4, cy + 3, cx - r - 6, cy + r + 3, P.plankLight, 1.2);
  line(ctx, cx - 5.5, cy + 1.4, cx - 2.4, cy + 4.6, P.ink, 2.6);
  line(ctx, cx - 5.5, cy + 1.4, cx - 2.4, cy + 4.6, P.wood, 1.4);
}

function lyeBarrels(ctx) {
  const lye = GOODS.lye?.color || P.rockDark;
  shadowDisc(ctx, 38.5, 9, 5, 2);
  disc(ctx, 38.5, 9, 5.2, P.woodDark, 1);
  ctx.beginPath(); ctx.arc(38.5, 9, 4.3, 0, TAU); ctx.strokeStyle = P.iron; ctx.lineWidth = 0.6; ctx.stroke();
  disc(ctx, 38.5, 9, 3.6, lye, 0.6);
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(37.3, 7.8, 1.3, 0, TAU); ctx.fill();
  shadowDisc(ctx, 43, 15.5, 2.6, 1.5);
  disc(ctx, 43, 15.5, 2.7, P.wood, 0.9);
  disc(ctx, 43, 15.5, 1.7, P.woodLight, 0.5);
}

function boltRack(ctx, x, y, colour) {
  shadowBox(ctx, x, y, 13, 11, 2);
  box(ctx, x, y, 13, 11, P.woodDark, 1, 0.8);
  line(ctx, x + 1, y + 5.5, x + 12, y + 5.5, P.wood, 0.8);
  bolt(ctx, x + 1, y + 1, colour, 11);
  bolt(ctx, x + 1, y + 4, colour, 11);
  bolt(ctx, x + 1, y + 7, colour, 11);
}

function basketOfWoadBalls(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 4.4, 1.5);
  oval(ctx, cx, cy, 4.6, 3.6, P.strawDark, 0.9);
  oval(ctx, cx, cy - 0.3, 3.6, 2.6, P.soilDark, 0.5);
  const ball = mix(P.green, GOODS.woad?.color || P.blue, 0.55);
  for (const [dx, dy] of [[-1.6, -0.8], [1.4, -1], [0, 0.6], [-2.2, 0.9], [2.1, 0.8]]) disc(ctx, cx + dx, cy + dy - 0.3, 1.3, ball, 0.5);
  ctx.strokeStyle = P.straw; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.ellipse(cx, cy, 4.1, 3.1, 0, 0.2, 2.9); ctx.stroke();
}

// A wavering stink line off the fermenting vat.
function reek(ctx, x, y, t) {
  const ph = (t * 0.4) % 1;
  ctx.strokeStyle = `rgba(95,154,87,${0.55 * (1 - ph)})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const yy = y - ph * 5 - i * 1.2, xx = x + Math.sin(i * 1.3 + t * 3) * 1.1;
    if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
  }
  ctx.stroke();
}

function pourIntoTheBeck(ctx, side = 'n', W, H, liquor, t, on) {
  let x, y, w, h;
  if (side === 'e') { x = W - 3; y = 15; w = 6; h = 3; }
  else if (side === 'w') { x = -3; y = 15; w = 6; h = 3; }
  else if (side === 's') { x = 7; y = H - 3; w = 3; h = 6; }
  else { x = 33; y = -3; w = 3; h = 6; }
  box(ctx, x, y, w, h, P.woodDark, 0.6, 0.7);
  ctx.fillStyle = liquor; ctx.fillRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
  if (on) {
    const ph = (t * 2) % 1;
    const dx = side === 'e' ? 3 + ph * 2 : side === 'w' ? -2 - ph * 2 : w / 2;
    const dy = side === 'n' ? -1 - ph * 2.5 : side === 's' ? h + ph * 2.5 : h / 2;
    ctx.fillStyle = liquor; ctx.beginPath(); ctx.arc(x + dx, y + dy, 0.9, 0, TAU); ctx.fill();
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
