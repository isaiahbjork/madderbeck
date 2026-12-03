// The Settling Pond: a square clay-lined pond inside an earth kerb. Spent vat liquor pours in down a
// wooden flume on the west, snakes round two plank baffles, and leaves over a stone lip on the east.
// The water wears the colour of what it holds (waterColour(b.water)); the dye sludge settles thick and
// dark at the inlet end and the outflow runs paler. Working, ripples travel the channel.
import { P, box, disc, oval, line, shadowBox, rr, waterColour, mix, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

function drawBaffle(ctx, x, y0, y1) {
  shadowBox(ctx, x - 1.3, y0, 2.6, y1 - y0, 1.6);
  box(ctx, x - 1.3, y0, 2.6, y1 - y0, P.plank, 0.8, 0.8);
  for (let y = y0 + 3; y < y1 - 1; y += 5) line(ctx, x - 1.1, y, x + 1.1, y, P.plankDark, 0.5);
  disc(ctx, x, y0 + 0.8, 0.9, P.woodDark, 0.5);
  disc(ctx, x, y1 - 0.8, 0.9, P.woodDark, 0.5);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, t = env.t || 0, s = env.season | 0, working = !!b.active;
  const fill = b.fill == null ? 0.85 : Math.max(0, Math.min(1, b.fill));
  const wc = waterColour(b.water || { R: 0.6 });
  const sludge = mix(wc, P.mud, 0.55);
  const outflow = mix(wc, P.water, 0.45);

  // the earth kerb and the clay lining
  shadowBox(ctx, 1.6, 1.6, W - 3.2, H - 3.2, 2);
  box(ctx, 1.6, 1.6, W - 3.2, H - 3.2, P.earth, 4, 1);
  line(ctx, 3.2, 2.8, W - 3.2, 2.8, P.soilLight, 1);
  box(ctx, 4.8, 4.8, W - 9.6, H - 9.6, P.soil, 3, 0.7);

  // the water, as high as the pond is full
  const m = 6.4 + (1 - fill) * 3.2, wx = m, wy = m, ww = W - 2 * m, wh = H - 2 * m;
  ctx.save();
  rr(ctx, wx, wy, ww, wh, 2.6); ctx.clip();
  ctx.fillStyle = wc; ctx.fillRect(wx, wy, ww, wh);
  // sludge banked at the inlet (west) end, paler water toward the outlet (east)
  ctx.fillStyle = sludge;
  ctx.beginPath(); ctx.ellipse(wx + 2, wy + wh * 0.55, 10, wh * 0.62, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = rgba(P.mud, 0.35);
  ctx.beginPath(); ctx.ellipse(wx, wy + wh * 0.55, 5.5, wh * 0.5, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = outflow; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.ellipse(wx + ww + 1, wy + wh * 0.45, 9, wh * 0.6, 0, 0, 6.2832); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = rgba(P.ink, 0.16); ctx.fillRect(wx, wy, ww, 1.6); ctx.fillRect(wx, wy, 1.6, wh);
  ctx.restore();
  rr(ctx, wx, wy, ww, wh, 2.6); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7; ctx.stroke();

  // ripples following the channel: south under the first baffle, north over the second
  const bx1 = wx + ww * 0.36, bx2 = wx + ww * 0.68;
  for (let i = 0; i < 4; i++) {
    const ph = ((working ? t * 0.18 : 0.1) + i / 4) % 1;
    let rx, ry;
    if (ph < 0.33) { rx = wx + 4 + ph / 0.33 * (bx1 - wx - 2); ry = wy + wh - 5; }
    else if (ph < 0.66) { rx = bx1 + 2 + (ph - 0.33) / 0.33 * (bx2 - bx1 - 4); ry = wy + wh * 0.5 + Math.sin(ph * 12) * 4; }
    else { rx = bx2 + 2 + (ph - 0.66) / 0.34 * (wx + ww - bx2 - 5); ry = wy + 5; }
    line(ctx, rx - 1.6, ry, rx + 1.6, ry, rgba(P.waterLight, working ? 0.8 : 0.45), 0.7);
  }

  // two baffles make the liquor snake, dropping its sludge
  drawBaffle(ctx, bx1, wy - 1, wy + wh * 0.72);
  drawBaffle(ctx, bx2, wy + wh * 0.28, wy + wh + 1);

  // the inlet flume on the west and the stone outlet lip on the east
  const fy = H * 0.5;
  shadowBox(ctx, 0, fy - 3, 9, 6, 1.5);
  box(ctx, 0.2, fy - 3, 8.8, 6, P.wood, 0.8, 0.9);
  box(ctx, 0.4, fy - 1.6, 8.6, 3.2, working ? sludge : P.woodDark, 0.6, 0.5);
  if (working) { const p = (t * 1.5) % 1; disc(ctx, 9.4 + p * 2, fy, 0.9 * (1 - p) + 0.3, sludge, 0); }
  box(ctx, W - 8.4, fy - 3.4, 8.6, 6.8, P.rockLight, 1, 0.9);
  box(ctx, W - 8, fy - 1.5, 8, 3, outflow, 0.6, 0.5);

  if (s === 3) {
    for (const [cx, cy] of [[4, 4], [W - 4, 4], [4, H - 4], [W - 4, H - 4]]) oval(ctx, cx, cy, 3.6, 2.2, P.meadowLight[3], 0);
  }
}
