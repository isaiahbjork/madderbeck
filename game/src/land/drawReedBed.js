// The reed bed: a shallow lagoon off the bank, thick with tall reeds and their brown heads, swaying.
// It takes near half the colour out of the water. In winter it stands dead and straw-coloured.
import { P, TILE, hash, mix, rr } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const t = env.t || 0, winter = (env.season | 0) === 3;

  // the shallow water, a muddy margin, a few open pools
  rr(ctx, 0.5, 0.5, W - 1, H - 1, 6);
  ctx.fillStyle = mix(P.bank[env.season | 0], P.soilDark, 0.35); ctx.fill();
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.8; ctx.stroke();
  rr(ctx, 2.5, 2.5, W - 5, H - 5, 5);
  ctx.fillStyle = winter ? P.ice : mix(P.waterDeep, P.soil, 0.25); ctx.fill();
  ctx.fillStyle = winter ? P.linen : P.waterLight; ctx.globalAlpha = 0.55;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath(); ctx.ellipse(6 + hash(k, 1, 600) * (W - 12), 5 + hash(k, 2, 600) * (H - 10), 2.5, 1, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // reeds in rows, back to front
  const stem = winter ? P.strawDark : P.canopyDark[env.season | 0];
  const stemLight = winter ? P.straw : P.canopy[env.season | 0];
  const head = winter ? P.trunk : P.woodDark;
  ctx.lineCap = 'round';
  const clumps = [];
  for (let y = 7; y < H - 1; y += 4.2) {
    for (let x = 3.5 + (Math.round(y) % 2) * 2.5; x < W - 3; x += 4.6) {
      const k = Math.round(x * 7 + y * 13);
      clumps.push([x + (hash(k, 1, 610) - 0.5) * 2.4, y + (hash(k, 2, 610) - 0.5) * 1.6, k]);
    }
  }
  for (const [x, y, k] of clumps) {
    const sway = Math.sin(t * 1.5 + x * 0.25 + y * 0.1) * 1.1;
    const tall = 8 + hash(k, 3, 610) * 5;
    ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(x + 2, y + 0.6, 2.4, 1, 0, 0, Math.PI * 2); ctx.fill();
    // leaves and stems
    ctx.strokeStyle = stem; ctx.lineWidth = 1; ctx.beginPath();
    for (let j = -1; j <= 1; j++) {
      const broken = winter && hash(k, j + 5, 611) > 0.7;
      const tx = x + j * 1.6 + sway * (1 + j * 0.2), ty = y - tall * (broken ? 0.5 : 1) + Math.abs(j) * 1.5;
      ctx.moveTo(x + j * 0.5, y); ctx.quadraticCurveTo(x + j, y - tall * 0.5, broken ? tx + 3 : tx, broken ? ty + 2 : ty);
    }
    ctx.stroke();
    ctx.strokeStyle = stemLight; ctx.lineWidth = 0.5; ctx.beginPath();
    ctx.moveTo(x - 0.3, y - 0.5); ctx.quadraticCurveTo(x - 0.8, y - tall * 0.5, x - 1.6 + sway, y - tall + 1.5);
    ctx.stroke();
    // a long leaf bowed sideways
    ctx.strokeStyle = stemLight; ctx.lineWidth = 0.8; ctx.beginPath();
    const side = hash(k, 4, 610) > 0.5 ? 1 : -1;
    ctx.moveTo(x, y - 1); ctx.quadraticCurveTo(x + side * 3, y - tall * 0.6, x + side * 5 + sway, y - tall * 0.35); ctx.stroke();
    // the brown cigar heads
    if (hash(k, 6, 610) > 0.25) {
      const hx = x + sway, hy = y - tall + 1.5;
      ctx.fillStyle = P.ink; ctx.beginPath(); ctx.ellipse(hx, hy, 1.25, 2.5, 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = head; ctx.beginPath(); ctx.ellipse(hx - 0.1, hy, 0.85, 2.1, 0.12, 0, Math.PI * 2); ctx.fill();
      if (winter) { ctx.fillStyle = P.linen; ctx.beginPath(); ctx.arc(hx - 0.4, hy - 1.5, 0.8, 0, Math.PI * 2); ctx.fill(); }
    }
  }
}
