// The things a colonist holds while working: paddle, hammer, axe, saw, spade, sickle, rod, mug,
// bowl, the bucket yoke, and whatever good they carry over their head. All in world px, drawn
// relative to the folk's feet, with the same indigo ink as everything else.
import { P, mix, rr, paint, line, disc, oval } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

// a stick with an ink edge: the handle of nearly every tool
function haft(ctx, x1, y1, x2, y2, fill = P.woodLight, w = 1.1) {
  line(ctx, x1, y1, x2, y2, P.ink, w + 1.1);
  line(ctx, x1, y1, x2, y2, fill, w);
}

export function drawPaddle(ctx, top, tip) {
  haft(ctx, top[0], top[1], tip[0], tip[1], P.plankLight, 1.1);
  const a = Math.atan2(tip[1] - top[1], tip[0] - top[0]);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a);
  rr(ctx, -1.6, -1.3, 3.4, 2.6, 1); paint(ctx, P.plank, 0.7);
  ctx.restore();
}

// A hammer whose handle runs from the hand along angle a (radians, canvas convention).
export function drawHammer(ctx, hand, a, len = 3.4) {
  const hx = hand[0] + Math.cos(a) * len, hy = hand[1] + Math.sin(a) * len;
  haft(ctx, hand[0] - Math.cos(a) * 0.6, hand[1] - Math.sin(a) * 0.6, hx, hy, P.woodLight, 0.9);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  rr(ctx, -1.2, -1.9, 2.4, 3.8, 0.5); paint(ctx, P.iron, 0.7);
  ctx.fillStyle = P.rockLight; ctx.fillRect(-0.6, -1.4, 0.7, 2.8);
  ctx.restore();
}

export function drawAxe(ctx, hand, a, len = 4.4) {
  const hx = hand[0] + Math.cos(a) * len, hy = hand[1] + Math.sin(a) * len;
  haft(ctx, hand[0] - Math.cos(a) * 1, hand[1] - Math.sin(a) * 1, hx, hy, P.woodLight, 1);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(-1, -0.6); ctx.lineTo(-1.6, 2.9); ctx.quadraticCurveTo(0.4, 3.4, 1.4, 2.6); ctx.lineTo(0.8, -0.6); ctx.closePath();
  paint(ctx, P.iron, 0.7);
  line(ctx, -1.4, 2.7, 1.2, 2.5, P.rockLight, 0.6);
  ctx.restore();
}

// A two-handed saw: handle at the hand, blade running along angle a.
export function drawSaw(ctx, hand, a, len = 7) {
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(a);
  ctx.beginPath(); ctx.moveTo(0, -1.1); ctx.lineTo(len, -0.5); ctx.lineTo(len, 0.9); ctx.lineTo(0, 1.4); ctx.closePath();
  paint(ctx, P.rockLight, 0.6);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.4; ctx.beginPath();
  for (let x = 0.6; x < len; x += 1.1) { ctx.moveTo(x, 1.3 - x * 0.06); ctx.lineTo(x + 0.55, 1.9 - x * 0.06); ctx.lineTo(x + 1.1, 1.3 - x * 0.06); }
  ctx.stroke();
  rr(ctx, -1.8, -1.4, 2.2, 2.8, 0.6); paint(ctx, P.wood, 0.6);
  ctx.restore();
}

export function drawSpade(ctx, top, tip) {
  haft(ctx, top[0], top[1], tip[0], tip[1], P.woodLight, 1);
  line(ctx, top[0] - 1.1, top[1], top[0] + 1.1, top[1], P.ink, 1.6);
  const a = Math.atan2(tip[1] - top[1], tip[0] - top[0]);
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a - Math.PI / 2);
  rr(ctx, -1.5, -0.6, 3, 3, 0.8); paint(ctx, P.iron, 0.6);
  ctx.fillStyle = P.rockLight; ctx.fillRect(-1, 1.6, 2, 0.6);
  ctx.restore();
}

export function drawSickle(ctx, hand, a) {
  const hx = hand[0] + Math.cos(a) * 1.6, hy = hand[1] + Math.sin(a) * 1.6;
  haft(ctx, hand[0], hand[1], hx, hy, P.woodLight, 0.9);
  const cx = hx + Math.cos(a) * 1.6, cy = hy + Math.sin(a) * 1.6;
  ctx.beginPath(); ctx.arc(cx, cy, 2, a + Math.PI * 0.9, a + Math.PI * 2.4);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = P.rockLight; ctx.lineWidth = 0.9; ctx.stroke();
}

// A small handful of straw stalks, gripped at the bottom.
export function drawStalks(ctx, hand) {
  for (let i = -1; i <= 1; i++) line(ctx, hand[0], hand[1], hand[0] + i * 1.1, hand[1] - 3.2, P.strawDark, 0.7);
  disc(ctx, hand[0], hand[1] - 3.4, 0.7, P.straw, 0.3);
}

// Seed flung from the hand: dots flying out along dx and fading.
export function drawSeedFling(ctx, hand, dx, t) {
  for (let i = 0; i < 4; i++) {
    const ph = (t * 1.6 + i * 0.25) % 1;
    ctx.fillStyle = ph < 0.8 ? P.soilDark : 'rgba(125,94,66,0.4)';
    ctx.beginPath(); ctx.arc(hand[0] + dx * (1 + ph * 6), hand[1] - 1 + ph * ph * 6 - ph * 2.5 + i * 0.3, 0.45, 0, TAU); ctx.fill();
  }
}

export function drawSeedBag(ctx, x, y) {
  oval(ctx, x, y, 1.8, 2.2, P.straw, 0.7);
  line(ctx, x - 0.8, y - 1.8, x + 0.8, y - 2.2, P.strawDark, 0.6);
}

export function drawRod(ctx, hand, tip, bob) {
  ctx.beginPath(); ctx.moveTo(hand[0], hand[1]);
  ctx.quadraticCurveTo((hand[0] + tip[0]) / 2 - 0.5, (hand[1] + tip[1]) / 2 - 1.4, tip[0], tip[1]);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = P.woodLight; ctx.lineWidth = 0.7; ctx.stroke();
  line(ctx, tip[0], tip[1], bob[0], bob[1], P.inkSoft, 0.4);
  disc(ctx, bob[0], bob[1], 0.9, P.linen, 0.45);
  ctx.fillStyle = P.red; ctx.beginPath(); ctx.arc(bob[0], bob[1], 0.9, Math.PI, TAU); ctx.fill();
}

export function drawMug(ctx, hand) {
  rr(ctx, hand[0] - 1, hand[1] - 1.6, 2.1, 2.5, 0.4); paint(ctx, P.woodLight, 0.6);
  ctx.fillStyle = GOODS.ale?.color || P.copper; ctx.fillRect(hand[0] - 0.6, hand[1] - 1.3, 1.3, 0.6);
}

export function drawBowl(ctx, x, y) {
  oval(ctx, x, y, 2.3, 1.3, P.wood, 0.7);
  oval(ctx, x, y - 0.3, 1.6, 0.7, P.straw, 0);
}

export function drawSpoon(ctx, hand) {
  line(ctx, hand[0], hand[1], hand[0] - 0.6, hand[1] - 1.6, P.woodLight, 0.6);
  disc(ctx, hand[0] - 0.7, hand[1] - 1.8, 0.5, P.woodLight, 0.3);
}

// A yoke across the shoulders with a bucket hanging at each end, swaying with the walk.
export function drawYoke(ctx, sway, waterCol = P.water) {
  ctx.beginPath(); ctx.moveTo(-6.6, -8); ctx.quadraticCurveTo(0, -9.8, 6.6, -8);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.1; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = P.woodLight; ctx.lineWidth = 1.1; ctx.stroke();
  for (const sx of [-6.4, 6.4]) {
    const bx = sx + sway * (sx > 0 ? 1 : -1);
    line(ctx, sx, -8, bx, -4.6, P.inkSoft, 0.45);
    rr(ctx, bx - 1.7, -4.8, 3.4, 3.4, 0.7); paint(ctx, P.wood, 0.7);
    ctx.fillStyle = waterCol; ctx.fillRect(bx - 1.1, -4.3, 2.2, 0.9);
  }
}

// Whatever good is being carried, held up over the head: its shape says what kind of thing it is,
// its colour says which.
export function drawLoad(ctx, good, x, y) {
  const g = GOODS[good];
  const col = g?.color || P.cloth;
  const group = g?.group || '';
  if (group === 'bolt' || good === 'cloth') {
    ctx.fillStyle = P.shadow; rr(ctx, x - 4.2, y - 0.6, 9, 3.6, 1.6); ctx.fill();
    rr(ctx, x - 4.6, y - 1.8, 9.2, 3.6, 1.6); paint(ctx, col, 0.8);
    oval(ctx, x + 4.4, y, 1, 1.7, mix(col, P.linen, 0.35), 0.6);
    line(ctx, x - 3, y - 1.1, x + 2.6, y - 1.1, 'rgba(255,255,255,0.5)', 0.6);
  } else if (good === 'logs') {
    for (let i = 0; i < 2; i++) {
      rr(ctx, x - 4.4, y - 2.6 + i * 2.2, 8.4, 2.2, 1); paint(ctx, i ? P.wood : P.woodLight, 0.7);
      disc(ctx, x + 4, y - 1.5 + i * 2.2, 1.1, P.plankLight, 0.5);
    }
  } else if (good === 'planks') {
    rr(ctx, x - 5, y - 1.6, 10, 1.6, 0.3); paint(ctx, P.plankLight, 0.6);
    rr(ctx, x - 4.6, y - 0.1, 10, 1.6, 0.3); paint(ctx, P.plank, 0.6);
  } else if (good === 'water' || good === 'ale') {
    rr(ctx, x - 2.4, y - 2.8, 4.8, 4.4, 1); paint(ctx, P.wood, 0.8);
    oval(ctx, x, y - 2.6, 2, 0.8, col, 0.5);
    line(ctx, x - 2.4, y - 0.6, x + 2.4, y - 0.6, P.iron, 0.5);
  } else if (good === 'wool' || good === 'yarn') {
    const lumps = [[0, -1, 2.2], [-2, 0, 1.6], [2, 0, 1.6], [0, 0.6, 1.8]];
    ctx.fillStyle = P.ink;
    for (const [dx, dy, r] of lumps) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r + 0.5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = col;
    for (const [dx, dy, r] of lumps) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, TAU); ctx.fill(); }
  } else if (group === 'food') {
    oval(ctx, x, y, 3.8, 2.2, P.strawDark, 0.8);
    for (const dx of [-1.6, 0.2, 1.8]) disc(ctx, x + dx, y - 1, 1.2, col, 0.45);
  } else if (good === 'stone') {
    disc(ctx, x - 1.3, y, 2, col, 0.7); disc(ctx, x + 1.5, y - 0.4, 1.7, mix(col, P.linen, 0.3), 0.7);
  } else if (good === 'coin') {
    rr(ctx, x - 3, y - 2, 6, 4, 0.8); paint(ctx, P.wood, 0.8);
    ctx.fillStyle = col; ctx.fillRect(x - 2, y - 2.4, 4, 1.2);
  } else {
    // a sack, tied at the neck, in the good's own colour
    oval(ctx, x, y, 3.4, 2.6, mix(P.straw, col, 0.55), 0.8);
    disc(ctx, x + 0.4, y + 0.2, 1.2, col, 0);
    line(ctx, x - 1.2, y - 2.3, x + 1.2, y - 2.9, P.ink, 0.6);
  }
}

// Bright little flecks: sparks off a hammer, chips off an axe.
export function drawFlecks(ctx, x, y, colour, n = 3, spread = 2.4) {
  ctx.fillStyle = colour;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.9;
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * spread, y + Math.sin(a) * spread, 0.55, 0, TAU); ctx.fill();
  }
}
