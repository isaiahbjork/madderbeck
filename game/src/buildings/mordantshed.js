// The Alum Mordant Shed: two tubs of pale alum water, a white heap of alum crystal by the wall,
// grey cloth soaking so the colour will bite. When someone works it the tubs steam and ripple.
import { P, TILE, room, box, disc, oval, line, paint, shadowBox, shadowDisc, steam, mix, sign } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const alumWater = mix(P.waterLight, P.linen, 0.45);

  room(ctx, 0, 0, W, H, { floorType: 'plank', door });
  tub(ctx, 10, 12.5, 6.6, alumWater, t, on, false);
  tub(ctx, 27, 12.5, 6.6, alumWater, t, on, true);
  heapOfAlum(ctx, 40.5, 11, t, on);
  greyClothFolded(ctx, 3, 20);
  alumSack(ctx, 16, 23);
  if (on) { steam(ctx, 25, 8, t, 0.1); steam(ctx, 9, 8, t * 0.8, 0.6); }
  sign(ctx, (door + 1) * TILE + 3, H - 9, mix(P.waterLight, P.blue, 0.25), alumCrystal);
}

function tub(ctx, cx, cy, r, water, t, on, withCloth) {
  shadowDisc(ctx, cx, cy, r + 2, 2.5);
  disc(ctx, cx, cy, r + 2.2, P.wood, 1);
  ctx.beginPath(); ctx.arc(cx, cy, r + 1.1, 0, TAU); ctx.strokeStyle = P.iron; ctx.lineWidth = 0.7; ctx.stroke();
  disc(ctx, cx, cy, r, mix(water, P.water, 0.5), 0.8);
  ctx.fillStyle = water; ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.6, r - 1.1, 0, TAU); ctx.fill();
  if (withCloth) {
    // grey cloth half under: a few folds and one corner hung over the rim
    const bob = on ? Math.sin(t * 2.4) * 0.5 : 0;
    const cloth = GOODS.cloth?.color || P.cloth;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 1 + bob); ctx.quadraticCurveTo(cx - 1, cy - 4 + bob, cx + 3, cy - 2 + bob);
    ctx.quadraticCurveTo(cx + 5, cy + 1, cx + 2, cy + 3.5 + bob); ctx.quadraticCurveTo(cx - 2, cy + 4.5, cx - 4, cy - 1 + bob);
    ctx.closePath(); paint(ctx, cloth, 0.7);
    line(ctx, cx - 2, cy + bob, cx + 2.5, cy - 0.8 + bob, mix(cloth, P.ink, 0.3), 0.6);
    line(ctx, cx - 1.5, cy + 2.2 + bob, cx + 2, cy + 1.6 + bob, mix(cloth, P.ink, 0.3), 0.6);
    ctx.beginPath();
    ctx.moveTo(cx + r - 2, cy - 2); ctx.lineTo(cx + r + 3.2, cy - 3); ctx.lineTo(cx + r + 3.6, cy + 1.6); ctx.lineTo(cx + r - 1.2, cy + 1.2);
    ctx.closePath(); paint(ctx, cloth, 0.7);
  } else {
    // a long-handled dipper floats in this one
    line(ctx, cx - 1, cy + 1, cx - r - 4, cy + r + 1, P.ink, 2.2);
    line(ctx, cx - 1, cy + 1, cx - r - 4, cy + r + 1, P.plankLight, 1);
    disc(ctx, cx, cy, 2, P.woodLight, 0.7);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(cx, cy, r - 2, 3.4, 4.4); ctx.stroke();
  if (on) {
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.6 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(110,140,170,${0.55 * (1 - ph)})`; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.6, 1 + ph * (r - 2), 0, TAU); ctx.stroke();
    }
  }
}

// A heap of white alum crystal, faceted, glinting when the shed is busy.
function heapOfAlum(ctx, cx, cy, t, on) {
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(cx + 1.5, cy + 3.5, 6, 2.6, 0, 0, TAU); ctx.fill();
  const alum = GOODS.alum?.color || P.linen;
  ctx.beginPath();
  ctx.moveTo(cx - 5.5, cy + 3); ctx.lineTo(cx - 4, cy - 1); ctx.lineTo(cx - 2, cy - 2); ctx.lineTo(cx - 0.5, cy - 5);
  ctx.lineTo(cx + 2, cy - 3); ctx.lineTo(cx + 3.5, cy - 4); ctx.lineTo(cx + 5.5, cy + 0.5); ctx.lineTo(cx + 4.5, cy + 3.5);
  ctx.closePath(); paint(ctx, alum, 0.9);
  ctx.fillStyle = P.linen;
  ctx.beginPath(); ctx.moveTo(cx - 4, cy - 1); ctx.lineTo(cx - 0.5, cy - 5); ctx.lineTo(cx, cy); ctx.lineTo(cx - 3, cy + 1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(alum, P.blue, 0.18);
  ctx.beginPath(); ctx.moveTo(cx + 2, cy - 3); ctx.lineTo(cx + 5.5, cy + 0.5); ctx.lineTo(cx + 4.5, cy + 3.5); ctx.lineTo(cx + 1, cy + 2.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.4;
  ctx.beginPath(); ctx.moveTo(cx - 0.5, cy - 5); ctx.lineTo(cx, cy); ctx.lineTo(cx + 2, cy - 3); ctx.moveTo(cx, cy); ctx.lineTo(cx + 1, cy + 2.5); ctx.stroke();
  for (const [dx, dy] of [[-6.5, 4.2], [6, 3.6], [3, 5]]) disc(ctx, cx + dx, cy + dy, 0.8, alum, 0.4);
  if (on) {
    const g = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.strokeStyle = `rgba(255,255,255,${g})`; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(cx - 2, cy - 4.5); ctx.lineTo(cx - 2, cy - 1.5); ctx.moveTo(cx - 3.5, cy - 3); ctx.lineTo(cx - 0.5, cy - 3); ctx.stroke();
  }
}

function greyClothFolded(ctx, x, y) {
  const cloth = GOODS.cloth?.color || P.cloth;
  shadowBox(ctx, x, y, 10, 6, 1.5);
  box(ctx, x, y + 2.6, 10, 3.2, mix(cloth, P.ink, 0.12), 1, 0.7);
  box(ctx, x + 0.5, y, 9.5, 3.2, cloth, 1, 0.7);
  line(ctx, x + 2, y + 0.8, x + 2, y + 2.4, 'rgba(255,255,255,0.6)', 0.6);
}

function alumSack(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 3, 1.5);
  oval(ctx, cx, cy, 3, 2.5, P.wool, 0.8);
  disc(ctx, cx, cy - 0.6, 1.2, GOODS.alum?.color || P.linen, 0.4);
  line(ctx, cx - 1, cy - 2.2, cx + 1, cy - 2.8, P.ink, 0.6);
}

function alumCrystal(ctx, x, y) {
  ctx.beginPath(); ctx.moveTo(x, y - 2.8); ctx.lineTo(x + 2.2, y); ctx.lineTo(x, y + 2.8); ctx.lineTo(x - 2.2, y); ctx.closePath();
  paint(ctx, P.linen, 0.6);
  line(ctx, x, y - 2.8, x, y + 2.8, P.inkSoft, 0.4);
}
