// Coppice Lodge: the woodcutters' clearing at the hazel wood's edge. A plank lean-to over a neat cord
// of log ends, the chopping block (the axe bitten into it while idle; a log mid-split with chips
// flying while it is worked), and two cut hazel stools sending up next year's poles.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, hash, mix } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 2) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, season = env.season ?? 1, winter = season === 3;
  const active = !!b.active;

  drawClearing(ctx, W, H, season, winter);
  drawHazelStool(ctx, 5.5, 27, season, 0);
  drawHazelStool(ctx, 28, 27.5, season, 1);
  drawWoodshed(ctx, 3, 1.5, 26, winter);
  drawChoppingBlock(ctx, 16.5, 25, t, active);
}

// Trodden earth with wood chips on it, soft-edged against the wood.
function drawClearing(ctx, W, H, season, winter) {
  rr(ctx, 1, 1, W - 2, H - 2, 7);
  ctx.fillStyle = mix(P.earth, P.meadow[season], 0.3); ctx.fill();
  ctx.strokeStyle = P.earthDark; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = P.plankLight;
  for (let i = 0; i < 12; i++) {
    const x = 4 + hash(i, 3, 11) * (W - 8), y = 19 + hash(i, 5, 11) * (H - 22);
    ctx.fillRect(x, y, 1.4, 0.8);
  }
  if (winter) {
    ctx.fillStyle = P.meadowLight[3];
    oval(ctx, 4, H - 4, 4, 2.2, P.meadowLight[3], 0);
    oval(ctx, W - 4, H - 3.5, 3.5, 2, P.meadowLight[3], 0);
  }
}

// A plank lean-to with two rows of log ends stacked tight beneath its eave.
function drawWoodshed(ctx, x, y, w, winter) {
  const top = y + 5;
  shadowBox(ctx, x, top, w, 14, 3);
  box(ctx, x, top, w, 14, P.woodDark, 1, 1);
  const rows = [
    { cy: top + 4.2, n: 5, off: 0 },
    { cy: top + 9.6, n: 5, off: 0 },
  ];
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const cx = x + 3 + row.off + i * 5;
      disc(ctx, cx, row.cy, 2.5, P.wood, 0.7);
      disc(ctx, cx, row.cy, 1.8, P.plankLight, 0);
      ctx.strokeStyle = P.plankDark; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.arc(cx, row.cy, 0.9, 0, 6.2832); ctx.stroke();
    }
  }
  // the roof: boards running down the slope, a pale ridge at the back, a dark eave at the front
  shadowBox(ctx, x - 1.5, y, w + 3, 7, 2);
  box(ctx, x - 1.5, y, w + 3, 7, P.wood, 1, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x - 1, y + 0.5, w + 2, 1.6);
  ctx.fillStyle = P.woodDark; ctx.fillRect(x - 1, y + 5, w + 2, 1.5);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.6;
  for (let bx = x + 2; bx < x + w; bx += 3.5) { ctx.beginPath(); ctx.moveTo(bx, y + 2); ctx.lineTo(bx, y + 5); ctx.stroke(); }
  if (winter) {
    rr(ctx, x - 1.5, y - 0.5, w + 3, 3.6, 1.6);
    ctx.fillStyle = P.meadowLight[3]; ctx.fill(); ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.6; ctx.stroke();
  }
  // the two front posts
  box(ctx, x - 1.5, y + 6, 1.8, 13, P.woodDark, 0.5, 0.7);
  box(ctx, x + w - 0.3, y + 6, 1.8, 13, P.woodDark, 0.5, 0.7);
}

// A cut hazel stool: the old stump with its pale cut tops and a spray of straight young poles.
function drawHazelStool(ctx, cx, cy, season, seed) {
  shadowDisc(ctx, cx, cy, 3, 1.5);
  oval(ctx, cx, cy, 3.2, 2.4, P.trunk, 0.8);
  disc(ctx, cx - 1.2, cy - 0.4, 0.9, P.plankLight, 0.4);
  disc(ctx, cx + 1.1, cy + 0.2, 0.8, P.plankLight, 0.4);
  const leaf = season === 3 ? null : P.canopy[season];
  const stem = season === 3 ? P.woodDark : P.canopyDark[season];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.36 + (hash(i, seed, 5) - 0.5) * 0.2;
    const len = 5 + hash(i, seed, 9) * 2.5;
    const x2 = cx + Math.cos(a) * len, y2 = cy - 0.5 + Math.sin(a) * len;
    line(ctx, cx + (i - 2.5) * 0.4, cy - 0.5, x2, y2, stem, 0.9);
    if (leaf) oval(ctx, x2, y2, 1.4, 1.1, leaf, 0.5);
  }
  if (season === 3) oval(ctx, cx, cy - 0.6, 2.4, 1.2, P.meadowLight[3], 0);
}

// The chopping block. Idle: the axe bitten into it. Worked: a log split in two and chips flying.
function drawChoppingBlock(ctx, cx, cy, t, active) {
  shadowDisc(ctx, cx, cy + 1, 5, 2.5);
  box(ctx, cx - 4.6, cy - 1, 9.2, 4.6, P.woodDark, 2.2, 1);
  oval(ctx, cx, cy - 1, 4.6, 3.6, P.plankLight, 1);
  ctx.strokeStyle = P.plankDark; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.ellipse(cx, cy - 1, 2.8, 2.1, 0, 0, 6.2832); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, cy - 1, 1.2, 0.9, 0, 0, 6.2832); ctx.stroke();
  if (!active) {
    line(ctx, cx + 0.5, cy - 2, cx + 7.5, cy + 4, P.ink, 2.6);
    line(ctx, cx + 0.5, cy - 2, cx + 7.5, cy + 4, P.woodLight, 1.3);
    ctx.beginPath();
    ctx.moveTo(cx - 2.8, cy - 4); ctx.lineTo(cx + 1.6, cy - 3.3); ctx.lineTo(cx + 1.2, cy - 0.4); ctx.lineTo(cx - 2.4, cy + 0.1);
    ctx.closePath(); ctx.fillStyle = P.iron; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
    line(ctx, cx - 2.6, cy - 3.6, cx - 2.3, cy - 0.3, P.rockLight, 0.7);
    return;
  }
  // a log stood on end and split: the two halves spring apart once a stroke
  const ph = (t * 1.3) % 1;
  const gap = ph < 0.2 ? 0.2 : Math.min(2.2, 0.2 + (ph - 0.2) * 8);
  for (const s of [-1, 1]) {
    const hx = cx + s * gap * 0.5;
    ctx.beginPath();
    ctx.arc(hx, cy - 3, 2.8, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2);
    ctx.closePath(); ctx.fillStyle = P.plankLight; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
    line(ctx, hx, cy - 5.4, hx, cy - 0.6, P.plankDark, 0.6);
  }
  // chips burst out on the stroke and fall away
  ctx.globalAlpha = Math.max(0, 1 - ph * 1.2);
  ctx.fillStyle = P.plankLight; ctx.strokeStyle = P.ink; ctx.lineWidth = 0.4;
  for (let i = 0; i < 5; i++) {
    const a = -2.6 + i * 1.15, d = 4 + ph * 8;
    const x = cx + Math.cos(a) * d, y = cy - 3 + Math.sin(a) * d * 0.7 + ph * ph * 4;
    ctx.fillRect(x - 0.8, y - 0.5, 1.6, 1); ctx.strokeRect(x - 0.8, y - 0.5, 1.6, 1);
  }
  ctx.globalAlpha = 1;
}
