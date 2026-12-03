// The Spinning Shed: two great spoked wheels that turn fleece into yarn, a basket of fleece,
// a basket of yarn balls, skeins hung on the wall. The wheels turn while someone spins.
import { P, TILE, room, box, disc, oval, line, shadowBox, shadowDisc, mix, sign } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const yarn = GOODS.yarn?.color || P.wool;

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });
  spinningWheel(ctx, 14.5, 11, 7, on ? t * 3.2 : 0.3, yarn);
  spinningWheel(ctx, 35, 11, 7, on ? t * 3.2 + 1.1 : 1.2, yarn);
  skeinsOnTheWall(ctx, 40.5, 19, yarn);
  fleeceBasket(ctx, 6.5, 23.5);
  yarnBasket(ctx, 15, 23.5, yarn);
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, wheelGlyph);
}

// A wheel standing on its bench, seen from the front and above: legs, a treadle, the big spoked
// wheel, the drive band running to the flyer and its bobbin of yarn.
function spinningWheel(ctx, cx, cy, r, turn, yarn) {
  // bench
  shadowBox(ctx, cx - 9, cy + 3, 18, 5, 2);
  box(ctx, cx - 9, cy + 3, 18, 5, P.wood, 1.2, 0.9);
  ctx.fillStyle = P.woodLight; ctx.fillRect(cx - 8, cy + 3.8, 16, 0.9);
  // treadle
  box(ctx, cx - 3, cy + 8.5, 6, 2.2, P.woodDark, 0.6, 0.7);
  // uprights
  line(ctx, cx, cy + 4, cx, cy, P.ink, 2.2); line(ctx, cx, cy + 4, cx, cy, P.woodDark, 1.1);
  // the wheel
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(cx + 1.5, cy + 2, r, r * 0.9, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.strokeStyle = P.woodLight; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.strokeStyle = P.wood; ctx.lineWidth = 0.8;
  for (let i = 0; i < 6; i++) {
    const a = turn + i * TAU / 6;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * (r - 0.6), cy + Math.sin(a) * (r - 0.6)); ctx.stroke();
  }
  disc(ctx, cx, cy, 1.4, P.woodDark, 0.7);
  // a pale mark on the rim so the turning shows even at a glance
  const ma = turn * 1;
  disc(ctx, cx + Math.cos(ma) * r, cy + Math.sin(ma) * r, 0.9, P.linen, 0.4);
  // the flyer and bobbin at the bench's end, joined to the wheel by the drive band
  const fx = cx - 9.5, fy = cy + 1;
  line(ctx, cx - r + 0.5, cy - 1.5, fx + 1, fy - 1, P.inkSoft, 0.5);
  line(ctx, cx - r + 0.5, cy + 1.5, fx + 1, fy + 1, P.inkSoft, 0.5);
  box(ctx, fx - 2.4, fy - 1.8, 4.2, 3.6, yarn, 1.4, 0.7);
  line(ctx, fx - 1.6, fy - 1, fx - 1.6, fy + 1, mix(yarn, P.ink, 0.3), 0.5);
  line(ctx, fx + 0.2, fy - 1, fx + 0.2, fy + 1, mix(yarn, P.ink, 0.3), 0.5);
}

function lumps(ctx, cx, cy, list, fill) {
  ctx.fillStyle = P.ink;
  for (const [dx, dy, r] of list) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r + 0.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = fill;
  for (const [dx, dy, r] of list) { ctx.beginPath(); ctx.arc(cx + dx, cy + dy, r, 0, TAU); ctx.fill(); }
}

function fleeceBasket(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 4, 1.5);
  oval(ctx, cx, cy, 4.4, 3.6, P.strawDark, 0.9);
  lumps(ctx, cx, cy - 0.8, [[0, 0, 2], [-1.8, 0.4, 1.5], [1.8, 0.3, 1.5], [0, -1.4, 1.4]], P.wool);
}

function yarnBasket(ctx, cx, cy, yarn) {
  shadowDisc(ctx, cx, cy, 4, 1.5);
  oval(ctx, cx, cy, 4.2, 3.4, P.strawDark, 0.9);
  for (const [dx, dy, c] of [[-1.7, -0.6, yarn], [1.6, -0.8, P.cloth], [0, 0.6, yarn]]) {
    disc(ctx, cx + dx, cy + dy, 1.6, c, 0.6);
    ctx.strokeStyle = mix(c, P.ink, 0.35); ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 0.9, 0.5, 3.6); ctx.stroke();
  }
}

// Skeins of finished yarn hung on a peg rail by the east wall.
function skeinsOnTheWall(ctx, x, y, yarn) {
  line(ctx, x + 2.5, y, x + 2.5, y + 6.5, P.woodDark, 1.2);
  for (let i = 0; i < 2; i++) {
    const yy = y + 0.5 + i * 3.6;
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(x + 3.3, yy + 1.4, 2.4, 1.6, 0, 0, TAU); ctx.fill();
    oval(ctx, x + 2.5, yy + 0.8, 2.3, 1.6, i === 1 ? P.cloth : yarn, 0.7);
    ctx.strokeStyle = mix(yarn, P.ink, 0.3); ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.ellipse(x + 2.5, yy + 0.8, 1.2, 0.7, 0, 0, TAU); ctx.stroke();
  }
}

function wheelGlyph(ctx, x, y) {
  ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.stroke();
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI / 3;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4); ctx.lineTo(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4); ctx.stroke();
  }
}
