// Cloth Hall: the colony's store. A rack along the north wall stacked with bolts in every colour the
// beck can make, a side rack of more, sacks and barrels and crates, and the counting table with its
// open ledger and stacks of coin. b.fill (0..1) decides how much of it is there.
import { P, room, sign, box, disc, oval, line, shadowBox, shadowDisc, barrel, crate, sack, mix } from '../art/kit.js';

const RAINBOW = [P.red, P.orange, P.yellow, P.green, P.blue, P.purple];

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * 16, H = (b.h || 3) * 16;
  const t = env.t || 0, winter = env.season === 3, night = env.night || 0;
  const door = b.def?.door ?? 1;
  const fill = typeof b.fill === 'number' ? Math.max(0, Math.min(1, b.fill)) : 0.7;
  const active = !!b.active;

  room(ctx, 0, 0, W, H, { floorType: 'plank', door });

  drawNorthRack(ctx, 3.5, 2.5, W - 7, fill);
  drawSideRack(ctx, 3, 16.5, fill);
  // provisions down the east wall
  const goods = [
    () => barrel(ctx, 41.5, 19.5, 3.3, P.wood),
    () => barrel(ctx, 41.5, 27, 3.3, P.woodLight),
    () => sack(ctx, 42, 33.6, P.linenDark),
    () => sack(ctx, 41.8, 38.6, P.straw),
    () => crate(ctx, 12.5, 35, 6, P.plank),
    () => crate(ctx, 12.5, 29, 5.5, P.plankLight),
  ];
  const nGoods = Math.round(fill * goods.length);
  for (let i = 0; i < nGoods; i++) goods[i]();

  drawCountingTable(ctx, 18, 19, t, active);

  if (night > 0.05) {
    ctx.globalAlpha = night * 0.2;
    disc(ctx, 26, 24, 13, P.fire, 0); disc(ctx, 26, 24, 7, P.fireHot, 0);
    ctx.globalAlpha = 1;
  }
  if (winter) snowOnWalls(ctx, W, H);

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, (c, x, y) => {
    box(c, x - 2.7, y - 1.7, 5.4, 3.4, P.purple, 1.4, 0.6);
    line(c, x - 1.5, y - 1, x - 1.5, y + 1, P.linen, 0.6);
  });
}

// One bolt of dyed cloth on a shelf, its rolled end towards you.
function drawBolt(ctx, x, y, w, h, colour) {
  box(ctx, x, y, w, h, colour, 1.6, 0.7);
  ctx.globalAlpha = 0.45; ctx.fillStyle = P.linen; ctx.fillRect(x + 0.9, y + 0.8, 1, h - 1.6); ctx.globalAlpha = 1;
  ctx.fillStyle = mix(colour, P.ink, 0.25); ctx.fillRect(x + w - 1.4, y + 0.8, 0.7, h - 1.6);
}

// The great rack on the north wall: two shelves, six bolts a shelf, red through purple.
function drawNorthRack(ctx, x, y, w, fill) {
  const h = 12;
  shadowBox(ctx, x, y, w, h, 2.5);
  box(ctx, x, y, w, h, P.woodDark, 1, 1);
  const n = 6, gap = 0.8, bw = (w - 2 - gap * (n - 1)) / n;
  const shown = Math.round(fill * 12 + 0.49);
  for (let row = 0; row < 2; row++) {
    const ry = y + 1 + row * 5.5;
    ctx.fillStyle = P.wood; ctx.fillRect(x + 0.6, ry + 4.4, w - 1.2, 1);
    for (let i = 0; i < n; i++) {
      const k = row * n + i;
      if (k >= shown) continue;
      drawBolt(ctx, x + 1 + i * (bw + gap), ry, bw, 4.6, RAINBOW[(i + row * 3) % 6]);
    }
  }
}

// A side rack on the west wall with bolts laid lengthwise, one above another.
function drawSideRack(ctx, x, y, fill) {
  const w = 8, h = 22;
  shadowBox(ctx, x, y, w, h, 2);
  box(ctx, x, y, w, h, P.woodDark, 1, 1);
  const order = [P.purple, P.blue, P.red, P.green, P.yellow];
  const shown = Math.round(fill * order.length + 0.3);
  for (let i = 0; i < order.length; i++) {
    if (i >= shown) continue;
    const by = y + 1 + i * 4.2;
    box(ctx, x + 0.8, by, w - 1.6, 3.6, order[i], 1.5, 0.7);
    ctx.globalAlpha = 0.45; ctx.fillStyle = P.linen; ctx.fillRect(x + 1.6, by + 0.8, w - 3.2, 0.8); ctx.globalAlpha = 1;
  }
}

// The counting table: an open ledger, coin in stacks, a quill. Worked, a candle burns on it.
function drawCountingTable(ctx, x, y, t, active) {
  const w = 17, h = 10;
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.woodLight, 1.5, 1);
  line(ctx, x + 1, y + 1.2, x + w - 1, y + 1.2, P.plankLight, 0.8);
  // stool
  shadowDisc(ctx, x + 7.5, y + h + 3.5, 2.2, 1.2);
  disc(ctx, x + 7.5, y + h + 3.5, 2.2, P.wood, 0.8);
  // the ledger, open
  box(ctx, x + 2, y + 2, 5, 6.5, P.linen, 0.6, 0.7);
  box(ctx, x + 7, y + 2, 5, 6.5, P.linen, 0.6, 0.7);
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.4;
  for (let i = 0; i < 4; i++) {
    const ly = y + 3.4 + i * 1.3;
    ctx.beginPath(); ctx.moveTo(x + 2.8, ly); ctx.lineTo(x + 6.2, ly); ctx.moveTo(x + 7.8, ly); ctx.lineTo(x + 11.2, ly); ctx.stroke();
  }
  // coin
  for (const [cx, cy, n] of [[x + 14.2, y + 3.4, 3], [x + 14.6, y + 7, 2]]) {
    for (let i = 0; i < n; i++) disc(ctx, cx, cy - i * 0.8, 1.6, i === n - 1 ? P.yellow : P.strawDark, 0.5);
  }
  // quill
  const qa = active ? Math.sin(t * 6) * 0.6 : 0;
  line(ctx, x + 10 + qa, y + 6.5, x + 13 + qa, y + 3.5, P.linen, 1);
  line(ctx, x + 10 + qa, y + 6.5, x + 10.8 + qa, y + 5.7, P.ink, 0.6);
  if (active) {
    disc(ctx, x + 1.2, y + 8.6, 1.3, P.linenDark, 0.6);
    ctx.globalAlpha = 0.3; disc(ctx, x + 1.2, y + 7.2, 4, P.fire, 0); ctx.globalAlpha = 1;
    oval(ctx, x + 1.2, y + 7 + Math.sin(t * 9) * 0.15, 0.7, 1.2, P.fire, 0);
    oval(ctx, x + 1.2, y + 7.3, 0.35, 0.6, P.fireHot, 0);
  }
}

function snowOnWalls(ctx, W, H) {
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(1, 0, 9, 1.4); ctx.fillRect(W - 12, 0, 11, 1.4);
  ctx.fillRect(0, 1, 1.4, 8); ctx.fillRect(W - 1.4, 2, 1.4, 6);
  ctx.fillRect(2, H - 5, 10, 1.2); ctx.fillRect(W - 10, H - 5, 8, 1.2);
}
