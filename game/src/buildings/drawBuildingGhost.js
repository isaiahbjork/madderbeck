// The placement preview: where the building would stand. A soft wash over its footprint (green if it
// can go here, madder red if not), the tile grid under it, a marching dashed outline, corner brackets
// that breathe with env.t, the door marked on the south edge of a room, and a cross when it cannot go.
import { P, line } from '../art/kit.js';

export function drawGhost(ctx, def, ok, env = {}) {
  const w = (def?.w || 1) * 16, h = (def?.h || 1) * 16;
  const t = env.t || 0;
  const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
  const col = ok ? P.green : P.red;

  ctx.save();
  // the wash
  ctx.globalAlpha = 0.2 + 0.1 * pulse;
  ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
  // the tiles it covers
  ctx.globalAlpha = 0.35; ctx.strokeStyle = col; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let x = 16; x < w; x += 16) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
  for (let y = 16; y < h; y += 16) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
  ctx.stroke();
  // the dashed outline, creeping round
  ctx.globalAlpha = 0.95; ctx.lineWidth = 1; ctx.strokeStyle = col;
  ctx.setLineDash([3, 2]); ctx.lineDashOffset = -t * 5;
  ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
  ctx.setLineDash([]);
  // the corner brackets, breathing outward a little
  const o = 0.5 + pulse * 1.2, L = Math.min(6, w / 3);
  const corners = [[-o, -o, 1, 1], [w + o, -o, -1, 1], [-o, h + o, 1, -1], [w + o, h + o, -1, -1]];
  for (const pass of [[P.ink, 2.6], [ok ? P.green : P.red, 1.3]]) {
    ctx.globalAlpha = 1; ctx.strokeStyle = pass[0]; ctx.lineWidth = pass[1]; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const [x, y, sx, sy] of corners) { ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); }
    ctx.stroke();
  }
  // a room's door on the south wall
  if (def?.kind === 'room' && def.door != null) {
    const dx = def.door * 16 + 8;
    ctx.globalAlpha = 0.9; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(dx - 3, h - 1); ctx.lineTo(dx + 3, h - 1); ctx.lineTo(dx, h - 4.5); ctx.closePath(); ctx.fill();
  }
  // cannot build here: a bold cross in the middle
  if (!ok) {
    const cx = w / 2, cy = h / 2, s = Math.min(4, w / 5);
    ctx.globalAlpha = 0.9;
    line(ctx, cx - s, cy - s, cx + s, cy + s, P.ink, 2.8); line(ctx, cx + s, cy - s, cx - s, cy + s, P.ink, 2.8);
    line(ctx, cx - s, cy - s, cx + s, cy + s, P.red, 1.4); line(ctx, cx + s, cy - s, cx - s, cy + s, P.red, 1.4);
  }
  ctx.restore();
}
