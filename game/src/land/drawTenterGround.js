// The tenter ground: rows of timber frames on mown grass, each dyed bolt stretched on its hooks to
// dry, billowing a little in the wind. Red, blue, purple, green and yellow cloth laid out in the
// meadow is the picture of what Madderbeck is for.
import { P, TILE, hash, mix, shadowBox, box } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const ROWS = 4, PER_ROW = 2;

export function draw(ctx, b, env = {}) {
  const W = (b.w || 4) * TILE, H = (b.h || 3) * TILE;
  const t = env.t || 0, season = env.season | 0;
  const drying = b.drying || [];

  // mown grass in stripes, with a worn edge
  ctx.fillStyle = mix(P.meadow[season], P.meadowLight[season], 0.55);
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0.5, 0.5, W - 1, H - 1, 4) : ctx.rect(0.5, 0.5, W - 1, H - 1); ctx.fill();
  ctx.fillStyle = P.meadowDab[season]; ctx.globalAlpha = 0.6;
  for (let x = 2; x < W - 2; x += 8) ctx.fillRect(x, 1.5, 4, H - 3);
  ctx.globalAlpha = 1;

  const rowGap = (H - 4) / ROWS;
  const frameW = (W - 6) / PER_ROW;
  for (let r = 0; r < ROWS; r++) {
    const y0 = 3 + r * rowGap;               // the top rail of this row
    const ch = rowGap - 4.2;                 // cloth height between the rails
    for (let k = 0; k < PER_ROW; k++) {
      const x0 = 3 + k * frameW + 1, fw = frameW - 2;
      const id = drying[r * PER_ROW + k];
      const colour = id ? (GOODS[id]?.color || P.cloth) : null;
      // posts' shadows, then the bolt's shadow on the grass
      if (colour) { ctx.fillStyle = P.shadow; ctx.fillRect(x0 + 2.2, y0 + 2.4, fw, ch + 0.6); }
      // rails
      ctx.strokeStyle = P.ink; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + fw, y0); ctx.moveTo(x0, y0 + ch); ctx.lineTo(x0 + fw, y0 + ch); ctx.stroke();
      ctx.strokeStyle = P.woodLight; ctx.lineWidth = 0.9; ctx.stroke();
      if (colour) drawBolt(ctx, x0 + 0.8, y0, fw - 1.6, ch, colour, t, r * 3 + k, season);
      // posts at each end and the middle
      for (const px of [x0, x0 + fw / 2, x0 + fw]) {
        shadowBox(ctx, px - 1.1, y0 - 1.2, 2.2, ch + 2.4, 1.6);
        box(ctx, px - 1.1, y0 - 1.6, 2.2, 2.4, P.woodDark, 0.6, 0.6);
        box(ctx, px - 1.1, y0 + ch - 1, 2.2, 2.4, P.woodDark, 0.6, 0.6);
      }
    }
  }
}

// A wet bolt stretched between two rails: bright, with soft folds that ripple along it.
function drawBolt(ctx, x, y, w, h, colour, t, seed, season) {
  const bill = (u) => Math.sin(t * 2.2 + u * 9 + seed) * 0.7;
  ctx.beginPath();
  ctx.moveTo(x, y + 0.4);
  for (let u = 0; u <= 1.0001; u += 0.125) ctx.lineTo(x + u * w, y + 0.4 + Math.max(0, bill(u)) * 0.4);
  for (let u = 1; u >= -0.0001; u -= 0.125) ctx.lineTo(x + u * w, y + h - 0.2 + bill(u + 0.3) * 0.6);
  ctx.closePath();
  ctx.fillStyle = colour; ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke();
  // folds: light and shade bands running across the cloth, drifting with the wind
  ctx.save(); ctx.clip();
  for (let k = 0; k < 5; k++) {
    const u = ((k / 5 + t * 0.05 + hash(seed, k, 500) * 0.05) % 1);
    const fx = x + u * w;
    ctx.fillStyle = k % 2 ? P.ink : P.linen; ctx.globalAlpha = k % 2 ? 0.16 : 0.28;
    ctx.fillRect(fx, y, 1.6 + (k % 3), h + 1);
  }
  ctx.globalAlpha = 0.3; ctx.fillStyle = P.linen; ctx.fillRect(x, y + 0.6, w, 1);
  ctx.restore();
  // tenterhooks along the top rail
  ctx.fillStyle = P.iron;
  for (let hx = x + 2; hx < x + w - 1; hx += 3.2) ctx.fillRect(hx, y - 0.2, 0.7, 0.9);
  // frost whitens a bolt left out in winter
  if (season === 3) { ctx.fillStyle = P.linen; ctx.globalAlpha = 0.25; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; }
}
