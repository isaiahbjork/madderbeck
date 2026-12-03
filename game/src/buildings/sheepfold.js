// The Sheep Fold: a ring of woven hurdles with a gate swung open to the south, a heap of hay, a water
// trough, and a small flock of cream sheep with dark faces that shuffle and graze. While the shepherd
// is at work (b.active) a sheep is being shorn: one stands thin and pale beside a heap of fleece.
import { P, box, disc, oval, line, shadowBox, shadowDisc, hash, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

// home spot, heading (radians, 0 = facing east), and phase of each sheep
const FLOCK = [
  [17, 18, 0.3, 0.0], [31, 13, 2.9, 1.3], [44, 22, -0.4, 2.1], [24, 31, 3.4, 3.0], [38, 35, 0.2, 4.4], [12, 33, -0.9, 5.2],
];

// A sheep from above, facing +x: a scalloped cream fleece, a dark face, two ears.
export function drawSheep(ctx, x, y, a, bob = 0, shorn = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = P.shadow;
  ctx.beginPath(); ctx.ellipse(1.2, 1.8, 5.2, 3.6, 0, 0, 6.2832); ctx.fill();
  const body = shorn ? P.linenDark : P.wool, rx = shorn ? 3.6 : 4.6, ry = shorn ? 2.5 : 3.4;
  if (!shorn) {
    for (let i = 0; i < 9; i++) {
      const k = i * 0.698;
      disc(ctx, Math.cos(k) * (rx - 0.6), Math.sin(k) * (ry - 0.6), 1.55, body, 0.7);
    }
    oval(ctx, 0, 0, rx - 0.4, ry - 0.4, body, 0);
    oval(ctx, -1.2, -1, 2, 1.2, P.linen, 0);
  } else {
    oval(ctx, 0, 0, rx, ry, body, 0.7);
  }
  const hx = rx + 1.5 + bob;
  oval(ctx, hx - 0.6, -1.4, 0.7, 1.1, P.ink, 0);
  oval(ctx, hx - 0.6, 1.4, 0.7, 1.1, P.ink, 0);
  oval(ctx, hx, 0, 1.9, 1.35, P.ink, 0);
  disc(ctx, hx + 0.6, -0.5, 0.3, P.linenDark, 0);
  ctx.restore();
}

function drawHurdles(ctx, x0, y0, x1, y1, gx0, gx1) {
  // the run of hurdles, with a gate gap on the south side between gx0 and gx1
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(gx0, y1); ctx.lineTo(x0, y1); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.lineTo(gx1, y1);
  };
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(1.2, 1.8); path(); ctx.strokeStyle = P.shadow; ctx.lineWidth = 3.4; ctx.stroke(); ctx.restore();
  path(); ctx.strokeStyle = P.ink; ctx.lineWidth = 3.4; ctx.stroke();
  path(); ctx.strokeStyle = P.woodLight; ctx.lineWidth = 2; ctx.stroke();
  // the weave
  ctx.setLineDash([1.2, 1.6]); path(); ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.9; ctx.stroke(); ctx.setLineDash([]);
  // stakes every hurdle's length
  const stakes = [];
  for (let x = x0; x <= x1 + 0.1; x += (x1 - x0) / 6) { stakes.push([x, y0]); if (x <= gx0 + 0.1 || x >= gx1 - 0.1) stakes.push([x, y1]); }
  for (let y = y0 + (y1 - y0) / 4; y < y1 - 0.1; y += (y1 - y0) / 4) { stakes.push([x0, y]); stakes.push([x1, y]); }
  for (const [sx, sy] of stakes) disc(ctx, sx, sy, 1.3, P.wood, 0.6);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, t = env.t || 0, s = env.season | 0, working = !!b.active;
  const x0 = 2.6, y0 = 2.6, x1 = W - 2.6, y1 = H - 2.6, gx0 = W / 2 - 6.8, gx1 = W / 2 + 6.8;

  // grazed ground inside: darker grass worn to earth by the gate and the trough
  box(ctx, x0, y0, x1 - x0, y1 - y0, P.meadowDab[s], 2, 0);
  ctx.fillStyle = rgba(P.earth, 0.45);
  ctx.beginPath(); ctx.ellipse(W / 2, y1 - 2, 11, 5, 0, 0, 6.2832); ctx.fill();
  ctx.beginPath(); ctx.ellipse(W - 12, 9, 10, 5, 0, 0, 6.2832); ctx.fill();
  for (let i = 0; i < 14; i++) {   // tufts
    const tx = x0 + 3 + hash(i, 3, 11) * (x1 - x0 - 6), ty = y0 + 3 + hash(i, 5, 11) * (y1 - y0 - 6);
    line(ctx, tx, ty, tx + 1.4, ty - 1, P.meadowLight[s], 0.8);
  }

  // the hay heap in the north-west
  shadowDisc(ctx, 11, 9, 5.6, 1.8);
  oval(ctx, 11, 9, 6.2, 4.4, P.straw, 0.9);
  for (let i = 0; i < 6; i++) line(ctx, 7 + i * 1.6, 7 + (i % 2), 8.6 + i * 1.6, 10.6 - (i % 3) * 0.6, P.strawDark, 0.6);
  oval(ctx, 9.4, 7.6, 2.2, 1.2, P.plankLight, 0);

  // the water trough in the north-east
  shadowBox(ctx, W - 20, 5, 13, 5.4, 1.8);
  box(ctx, W - 20, 5, 13, 5.4, P.wood, 1, 0.9);
  box(ctx, W - 18.8, 6.2, 10.6, 3, P.water, 0.8, 0.5);
  line(ctx, W - 17, 7.2, W - 13, 7.2, P.waterLight, 0.6);

  if (working) {   // the shearing: a fleece heap by the gate
    for (let i = 0; i < 5; i++) disc(ctx, W - 17 + (i % 3) * 2.2, H - 12 + Math.floor(i / 3) * 1.8, 1.7, P.wool, 0.6);
    oval(ctx, W - 15, H - 11.2, 2.6, 1.6, P.wool, 0);
  }

  // the flock
  const amp = working ? 1.8 : 1;
  FLOCK.forEach(([hx, hy, a, ph], i) => {
    const sx = hx * (W / 64) + Math.sin(t * 0.35 + ph) * 1.6 * amp;
    const sy = hy * (H / 48) + Math.cos(t * 0.27 + ph * 1.3) * 1.1 * amp;
    const heading = a + Math.sin(t * 0.2 + ph) * 0.25;
    const bob = Math.max(0, Math.sin(t * 2.2 + ph * 2)) * 0.7;
    drawSheep(ctx, sx, sy, heading, bob, working && i === 4);
  });

  drawHurdles(ctx, x0, y0, x1, y1, gx0, gx1);
  // the gate, swung open into the fold
  line(ctx, gx0, y1, gx0 + 4, y1 - 9, P.ink, 3.2);
  line(ctx, gx0, y1, gx0 + 4, y1 - 9, P.woodLight, 1.8);
  disc(ctx, gx0, y1, 1.5, P.woodDark, 0.6);
  disc(ctx, gx1, y1, 1.5, P.woodDark, 0.6);

  if (s === 3) {
    for (const [cx, cy] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) oval(ctx, cx, cy, 3.4, 2.2, P.meadowLight[3], 0);
    oval(ctx, 11, 7.6, 4.6, 2.2, P.meadowLight[3], 0);
  }
}
