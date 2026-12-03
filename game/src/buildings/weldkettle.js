// The Weld Kettle: a bright copper of weld-yellow over a fire, a sheaf of weld stalks waiting,
// yellow bolts folded by the wall. Fed blue water it dyes green, fed red it dyes marigold:
// the liquor and bolts show b.makes when it is set.
import { P, TILE, room, box, disc, line, rr, paint, shadowBox, steam, fire, bolt, mix, sign, hash } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const liquor = GOODS[b.makes]?.color || P.yellow;

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });
  spillOnTheFlags(ctx, liquor);
  pourIntoTheBeck(ctx, b.beckSide, W, H, liquor, t, on);
  stoneHearth(ctx, 3, 3, 23, 22);
  copperKettle(ctx, 14.5, 12.5, 7.6, liquor, t, on);
  fireMouth(ctx, 14.5, 23, t, on);
  sheafOfWeld(ctx, 29, 4);
  foldedBolts(ctx, 30, 11, liquor);
  if (on) { steam(ctx, 12, 7, t, 0); steam(ctx, 18, 8, t, 0.5); }
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, dropOf(P.yellow));
}

function spillOnTheFlags(ctx, liquor) {
  ctx.globalAlpha = 0.32; ctx.fillStyle = liquor;
  for (const [x, y, r] of [[28, 23, 1.8], [40, 22, 1.4], [5, 26, 1.2]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, 0, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// A squat stone hearth under the copper, its stones showing along the north and south edges.
function stoneHearth(ctx, x, y, w, h) {
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.rock, 3, 1);
  ctx.fillStyle = P.rockDark;
  for (let i = 0; i < 10; i++) {
    const px = x + 2 + hash(i, 2) * (w - 5), py = y + 1.5 + (i % 2 ? h - 4 : 0) + hash(i, 4);
    ctx.fillRect(px, py, 2.2, 1.2);
  }
}

// The arched fire mouth on the hearth's south face, drawn over the copper: lit when the kettle works.
function fireMouth(ctx, mx, my, t, on) {
  rr(ctx, mx - 4, my - 2.4, 8, 4.8, 2); paint(ctx, on ? P.ember : P.woodDark, 0.8);
  if (on) {
    ctx.fillStyle = 'rgba(242,163,58,0.35)'; ctx.beginPath(); ctx.ellipse(mx, my + 2.5, 8, 3.5, 0, 0, TAU); ctx.fill();
    fire(ctx, mx - 1.4, my, t, 0.65); fire(ctx, mx + 1.5, my + 0.3, t + 0.6, 0.55);
  } else {
    ctx.fillStyle = P.rockDark; ctx.fillRect(mx - 3, my, 6, 1.4);
    ctx.fillStyle = P.ember; ctx.fillRect(mx + 0.5, my, 1, 1);
  }
}

function copperKettle(ctx, cx, cy, r, liquor, t, on) {
  disc(ctx, cx, cy, r + 2.8, P.copper, 1);
  ctx.strokeStyle = mix(P.copper, P.ink, 0.35); ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.arc(cx, cy, r + 1.4, 0, TAU); ctx.stroke();
  ctx.strokeStyle = P.fireHot; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, r + 2, 3.3, 4.6); ctx.stroke();
  ctx.fillStyle = mix(P.copper, P.ink, 0.3);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + 0.4;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (r + 2), cy + Math.sin(a) * (r + 2), 0.45, 0, TAU); ctx.fill();
  }
  disc(ctx, cx, cy, r, mix(liquor, P.ink, 0.25), 0.8);
  ctx.fillStyle = liquor; ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.7, r - 1.3, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2.2, 3.4, 4.5); ctx.stroke();
  const s = on ? t * 2 : 1;
  ctx.strokeStyle = on ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.7, r * 0.55, s, s + 2); ctx.stroke();
  if (on) {
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.1 + i * 0.33) % 1, a = i * 2.2 + 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - ph)})`; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r * 0.45, cy + Math.sin(a) * r * 0.45, 0.5 + ph * 1.2, 0, TAU); ctx.stroke();
    }
  }
  // two lugs on the copper
  disc(ctx, cx - r - 3, cy, 1.2, P.copper, 0.7);
  disc(ctx, cx + r + 3, cy, 1.2, P.copper, 0.7);
}

// Weld: long green stalks topped with yellow spikes, tied in a sheaf.
function sheafOfWeld(ctx, x, y) {
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(x + 9, y + 4.5, 8, 2, 0, 0, TAU); ctx.fill();
  ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const y0 = y + 1 + i * 0.7, y1 = y - 0.5 + i * 1.3;
    line(ctx, x, y0 + 1, x + 13, y1, P.ink, 1.8);
  }
  for (let i = 0; i < 6; i++) {
    const y0 = y + 1 + i * 0.7, y1 = y - 0.5 + i * 1.3;
    line(ctx, x, y0 + 1, x + 13, y1, P.green, 0.9);
    ctx.fillStyle = GOODS.weld?.color || P.yellow;
    ctx.beginPath(); ctx.ellipse(x + 14, y1, 2, 0.9, -0.15 + i * 0.05, 0, TAU); ctx.fill();
  }
  box(ctx, x + 4.5, y + 0.5, 1.6, 5.5, P.strawDark, 0.4, 0.5);
}

function foldedBolts(ctx, x, y, colour) {
  shadowBox(ctx, x, y, 14, 8, 2);
  box(ctx, x, y, 14, 8, P.plankDark, 1, 0.8);
  bolt(ctx, x + 1.5, y + 1, colour, 11);
  bolt(ctx, x + 1.5, y + 4.2, colour, 11);
}

function pourIntoTheBeck(ctx, side = 'n', W, H, liquor, t, on) {
  let x, y, w, h;
  if (side === 'e') { x = W - 3; y = 10; w = 6; h = 3; }
  else if (side === 'w') { x = -3; y = 10; w = 6; h = 3; }
  else if (side === 's') { x = 40; y = H - 3; w = 3; h = 6; }
  else { x = 26; y = -3; w = 3; h = 6; }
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
