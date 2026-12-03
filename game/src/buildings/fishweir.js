// The Trout Weir: a staked pool cut into the bank with a V of wattle fencing that herds trout into a
// wicker trap at its point; on the plank staging above, a slatted rack of silver trout drying and a
// creel. Working (b.active), a trout flicks toward the trap. A tainted beck leaves the rack bare.
import { P, box, disc, oval, line, shadowBox, shadowDisc, waterColour, mix, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const SILVER = mix(P.iron, P.linen, 0.55);

// A trout lying flat, nose toward +x, centred at (x, y), about 6 px long.
function drawTrout(ctx, x, y, a = 0, len = 6) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const h = len / 2;
  ctx.beginPath(); ctx.moveTo(-h + 0.8, 0); ctx.lineTo(-h - 0.9, -1.4); ctx.lineTo(-h - 0.9, 1.4); ctx.closePath();
  ctx.fillStyle = SILVER; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  oval(ctx, 0.2, 0, h - 0.2, len * 0.2, SILVER, 0.6);
  line(ctx, -h + 1.4, 0.35, h - 1, 0.35, P.linen, 0.5);
  disc(ctx, h - 1.1, -0.3, 0.35, P.ink, 0);
  ctx.restore();
}

function drawWattle(ctx, x1, y1, x2, y2) {
  line(ctx, x1, y1, x2, y2, P.ink, 2.8);
  line(ctx, x1, y1, x2, y2, P.woodLight, 1.6);
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 2.4);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = x1 + (x2 - x1) * k, y = y1 + (y2 - y1) * k;
    if (i % 2 === 0) disc(ctx, x, y, 0.9, P.woodDark, 0.4);
  }
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, t = env.t || 0;
  const working = !!b.active, tainted = b.flag === 'tainted';
  const wc = waterColour(b.water || {});

  // the pool cut into the bank, lined with stakes
  const px = 1.6, py = 14, pw = W - 3.2, ph = H - 15.4;
  box(ctx, px - 0.6, py - 0.6, pw + 1.2, ph + 1.2, P.earthDark, 4, 0.8);
  box(ctx, px + 0.8, py + 0.8, pw - 1.6, ph - 1.6, wc, 3.4, 0.6);
  ctx.fillStyle = rgba(P.ink, 0.14); ctx.fillRect(px + 1.4, py + 1.2, pw - 2.8, 1.6);
  line(ctx, px + 4, py + 9, px + 9, py + 9, rgba(P.waterLight, 0.8), 0.7);
  line(ctx, px + 20, py + 12.6, px + 25, py + 12.6, rgba(P.waterLight, 0.8), 0.7);

  // the wattle V and the trap at its point
  const tx = W / 2, ty = py + 11.6;
  drawWattle(ctx, px + 2.4, py + 2.6, tx - 1.6, ty - 1.4);
  drawWattle(ctx, px + pw - 2.4, py + 2.6, tx + 1.6, ty - 1.4);
  shadowDisc(ctx, tx, ty, 2.8, 1.2);
  disc(ctx, tx, ty, 2.8, P.strawDark, 0.8);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.arc(tx, ty, 1.7, 0, 6.2832); ctx.stroke();
  line(ctx, tx - 2.4, ty, tx + 2.4, ty, P.woodDark, 0.5);
  line(ctx, tx, ty - 2.4, tx, ty + 2.4, P.woodDark, 0.5);

  if (working && !tainted) {   // a trout nosing down the V toward the trap, and a ring where it broke water
    const ph = (t * 0.25) % 1;
    const fx = px + 6 + ph * (tx - px - 8), fy = py + 4 + ph * (ty - py - 6);
    drawTrout(ctx, fx, fy, 0.75, 5);
    const rp = (t * 0.6) % 1;
    ctx.strokeStyle = rgba(P.waterLight, 1 - rp); ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(tx + 6, ty - 3, 1 + rp * 3, 0, 6.2832); ctx.stroke();
  }

  // the plank staging
  shadowBox(ctx, 1.6, 1.6, W - 3.2, 11.4, 1.5);
  box(ctx, 1.6, 1.6, W - 3.2, 11.4, P.plank, 1.2, 0.9);
  for (let y = 4.4; y < 12.6; y += 2.8) line(ctx, 2.2, y, W - 2.2, y, P.plankDark, 0.5);

  // the drying rack of slats, with trout laid along it
  shadowBox(ctx, 3, 2.8, 17, 8.8, 1.2);
  box(ctx, 3, 2.8, 17, 8.8, P.woodLight, 0.8, 0.8);
  for (let x = 6; x < 20; x += 3.4) line(ctx, x, 3.2, x, 11.2, P.woodDark, 0.6);
  if (!tainted) {
    for (let i = 0; i < 3; i++) drawTrout(ctx, 6.6 + i * 5, 5.2, 0, 4.6);
    for (let i = 0; i < 3; i++) drawTrout(ctx, 6.6 + i * 5, 9.2, 0, 4.6);
  }

  // the creel, with a catch in it
  const cx = 25.8, cy = 7.2;
  shadowDisc(ctx, cx, cy, 3.8, 1.5);
  disc(ctx, cx, cy, 3.8, P.strawDark);
  disc(ctx, cx, cy, 2.7, P.woodDark, 0.5);
  if (!tainted) { drawTrout(ctx, cx - 0.2, cy - 0.6, -0.4, 4.2); drawTrout(ctx, cx + 0.3, cy + 0.9, 2.8, 3.8); }

  if (env.season === 3) {
    ctx.fillStyle = P.meadowLight[3];
    ctx.fillRect(1.6, 1.6, W - 3.2, 1.4);
    oval(ctx, 3, H - 2.2, 2.6, 1.4, P.meadowLight[3], 0);
    oval(ctx, W - 3, H - 2.2, 2.6, 1.4, P.meadowLight[3], 0);
  }
}
