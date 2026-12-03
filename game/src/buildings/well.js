// The Bank Well: a round stone well-head on a paved apron, a windlass across its mouth, and the water
// below coloured by whatever the beck carries past it, so a stained well SHOWS red, blue or purple.
// Working (b.active), the crank turns and the bucket rises and falls in the shaft; idle, the bucket
// stands full on the apron.
import { P, box, disc, oval, line, shadowBox, shadowDisc, waterColour, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

function drawBucket(ctx, x, y, r, wc) {
  shadowDisc(ctx, x, y, r, 1.2);
  disc(ctx, x, y, r, P.woodDark, 0.8);
  disc(ctx, x, y, r - 0.9, wc, 0.5);
  ctx.strokeStyle = P.iron; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.arc(x, y, r + 0.1, 3.6, 5.8); ctx.stroke();
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, t = env.t || 0, working = !!b.active;
  const dry = b.flag === 'nowater';
  const wc = dry ? P.soilDark : waterColour(b.water || {});
  const cx = W / 2, cy = H / 2 + 1;

  // the paved apron: a ring of flags
  disc(ctx, cx, cy, 14.6, P.flag, 0.8);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + 0.2;
    line(ctx, cx + Math.cos(a) * 10.4, cy + Math.sin(a) * 10.4, cx + Math.cos(a) * 14.4, cy + Math.sin(a) * 14.4, P.flagDark, 0.6);
  }
  ctx.strokeStyle = P.flagDark; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(cx, cy, 12.4, 0, 6.2832); ctx.stroke();
  // a splash of spilt water on the flags, stained as the well is
  if (!dry) { ctx.fillStyle = wc; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(cx + 7, cy + 9, 3.6, 1.8, 0.5, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1; }

  // the well-head
  shadowDisc(ctx, cx, cy, 9.6, 2.6);
  disc(ctx, cx, cy, 9.6, P.rock);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.6283;
    line(ctx, cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, cx + Math.cos(a) * 9.4, cy + Math.sin(a) * 9.4, P.rockDark, 0.6);
  }
  ctx.strokeStyle = P.rockLight; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(cx, cy, 8.3, 3.2, 4.9); ctx.stroke();
  disc(ctx, cx, cy, 7, P.rockDark, 0.8);
  disc(ctx, cx + 0.5, cy + 0.6, 6.2, wc, 0.6);
  ctx.fillStyle = rgba(P.ink, 0.22);      // the shaft's own shadow on the water
  ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.6, 6.2, 3.0, 5.2); ctx.arc(cx + 1.6, cy + 1.6, 5.4, 5.2, 3.0, true); ctx.fill();
  if (!dry) {
    ctx.strokeStyle = rgba(P.waterLight, 0.85); ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(cx + 0.5, cy + 0.6, 4.4, 0.3, 1.2); ctx.stroke();
  }

  // the windlass: two posts and a roller across the north of the mouth
  const ry = cy - 4.6;
  shadowBox(ctx, cx - 12.4, ry - 2.6, 3.2, 5.2, 1.4);
  box(ctx, cx - 12.4, ry - 2.6, 3.2, 5.2, P.wood, 0.6, 0.8);
  shadowBox(ctx, cx + 9.2, ry - 2.6, 3.2, 5.2, 1.4);
  box(ctx, cx + 9.2, ry - 2.6, 3.2, 5.2, P.wood, 0.6, 0.8);
  ctx.fillStyle = P.shadow; ctx.fillRect(cx - 9, ry + 1.6, 18, 1.6);
  box(ctx, cx - 10.4, ry - 1.5, 20.8, 3, P.woodLight, 1.4, 0.8);
  for (let i = 0; i < 5; i++) line(ctx, cx - 3 + i * 1.3, ry - 1.4, cx - 3.8 + i * 1.3, ry + 1.4, P.strawDark, 0.6);   // coiled rope

  // the crank on the east post: from above it swings north-south as it turns
  const ca = working ? t * 2.2 : 1.2;
  const ky = ry + Math.sin(ca) * 3.2;
  line(ctx, cx + 12.4, ry, cx + 13.6, ry, P.iron, 1);
  line(ctx, cx + 13.6, ry, cx + 13.6, ky, P.iron, 1);
  disc(ctx, cx + 13.6, ky, 1, P.woodDark, 0.5);

  // the bucket: in the shaft while drawing, else full on the apron
  if (working && !dry) {
    const lift = 0.5 + 0.5 * Math.sin(t * 1.1);
    line(ctx, cx, ry + 1, cx, cy + 1.5, P.strawDark, 0.7);
    drawBucket(ctx, cx, cy + 2, 1.9 + lift * 1.1, wc);
    if (lift < 0.25) {
      ctx.strokeStyle = rgba(P.waterLight, 0.8); ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(cx, cy + 2, 4.2 - lift * 4, 0, 6.2832); ctx.stroke();
    }
  } else {
    line(ctx, cx, ry + 1, cx, ry + 2.6, P.strawDark, 0.7);
    drawBucket(ctx, cx + 9.6, cy + 7.4, 2.6, wc);
  }

  if (env.season === 3) {
    ctx.strokeStyle = P.meadowLight[3]; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy, 8.6, 2.6, 4.6); ctx.stroke();
    oval(ctx, cx - 11, cy + 9, 3, 1.6, P.meadowLight[3], 0);
    line(ctx, cx - 10, ry - 1.1, cx + 10, ry - 1.1, P.meadowLight[3], 1);
  }
}
