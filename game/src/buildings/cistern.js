// The Rain Cistern: a big round stone tank on a square plinth, fed by a stone gutter. Its clear water
// sits as high as it is full (b.fill): a low tank shows a wide band of dark inner wall and a small
// pool; a full one brims to the rim. Rain rings and a dipping ladle tell it is in use.
import { P, box, disc, oval, line, shadowBox, shadowDisc, hash, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, t = env.t || 0;
  const fill = b.fill == null ? 0.6 : Math.max(0, Math.min(1, b.fill));
  const cx = W / 2, cy = H / 2, R = 13.4, inner = 10.6;

  // the plinth: four corner flags round the tank
  shadowBox(ctx, 1.2, 1.2, W - 2.4, H - 2.4, 1.6);
  box(ctx, 1.2, 1.2, W - 2.4, H - 2.4, P.flag, 2.4, 0.8);
  line(ctx, cx, 1.4, cx, 4, P.flagDark, 0.6); line(ctx, cx, H - 4, cx, H - 1.4, P.flagDark, 0.6);
  line(ctx, 1.4, cy, 4, cy, P.flagDark, 0.6); line(ctx, W - 4, cy, W - 1.4, cy, P.flagDark, 0.6);

  // the stone gutter coming in from the north-west corner
  line(ctx, 1.6, 1.6, cx - 7.6, cy - 7.6, P.ink, 4.2);
  line(ctx, 1.6, 1.6, cx - 7.6, cy - 7.6, P.rockLight, 2.8);
  line(ctx, 2.4, 2.4, cx - 7.6, cy - 7.6, P.waterLight, 1);

  // the tank wall
  shadowDisc(ctx, cx, cy, R, 2.6);
  disc(ctx, cx, cy, R, P.rock);
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + 0.26;
    line(ctx, cx + Math.cos(a) * (inner + 0.4), cy + Math.sin(a) * (inner + 0.4), cx + Math.cos(a) * (R - 0.2), cy + Math.sin(a) * (R - 0.2), P.rockDark, 0.6);
  }
  ctx.strokeStyle = P.rockLight; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.arc(cx, cy, R - 1.3, 3.1, 4.9); ctx.stroke();

  // inside: dark wet wall, then the water as high as it stands
  disc(ctx, cx, cy, inner, P.rockDark, 0.8);
  ctx.strokeStyle = rgba(P.ink, 0.2); ctx.lineWidth = 0.5;
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, inner - k * 1.6, 0, 6.2832); ctx.stroke(); }
  const wr = 3.2 + (inner - 3.6) * fill;
  if (fill > 0.02) {
    disc(ctx, cx + 0.3, cy + 0.4, wr, P.water, 0.6);
    disc(ctx, cx + 0.8, cy + 0.9, wr * 0.55, P.waterDeep, 0);
    ctx.fillStyle = rgba(P.ink, 0.18);   // the rim's shadow falls on the north-west of the water
    ctx.beginPath(); ctx.arc(cx + 0.3, cy + 0.4, wr, 3.1, 5.0); ctx.arc(cx + 1.4, cy + 1.5, wr - 0.6, 5.0, 3.1, true); ctx.fill();
    // rain or a dipper: rings spreading
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.45 + i / 3) % 1;
      const rx = cx + (hash(i, Math.floor(t * 0.45 + i / 3), 7) - 0.5) * wr;
      const ry = cy + (hash(i, Math.floor(t * 0.45 + i / 3), 9) - 0.5) * wr;
      ctx.strokeStyle = rgba(P.waterLight, 0.9 * (1 - ph)); ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.arc(rx, ry, 0.5 + ph * 2.6, 0, 6.2832); ctx.stroke();
    }
    line(ctx, cx - wr * 0.3, cy + wr * 0.45, cx + wr * 0.25, cy + wr * 0.45, rgba(P.waterLight, 0.8), 0.7);
  }

  // the ladle hooked over the east rim
  const lx = cx + R - 1.6, ly = cy + 3.6;
  line(ctx, lx - 4.4, ly, lx + 1.4, ly, P.ink, 1.8);
  line(ctx, lx - 4.4, ly, lx + 1.4, ly, P.woodLight, 0.9);
  disc(ctx, lx - 5.6, ly, 1.6, P.wood, 0.6);

  if (b.active) {   // a full bucket set on the plinth
    shadowDisc(ctx, W - 4.4, H - 4.4, 2.4, 1);
    disc(ctx, W - 4.4, H - 4.4, 2.4, P.woodDark, 0.7);
    disc(ctx, W - 4.4, H - 4.4, 1.5, P.water, 0.4);
  }

  if (env.season === 3) {
    ctx.strokeStyle = P.meadowLight[3]; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.2, 2.4, 4.4); ctx.stroke();
    oval(ctx, W - 4, 3.6, 2.4, 1.4, P.meadowLight[3], 0);
    oval(ctx, 3.6, H - 3.6, 2.4, 1.4, P.meadowLight[3], 0);
  }
}
