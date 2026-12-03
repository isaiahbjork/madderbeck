// The cloth barge, moored in the beck beside the staithe on its fourth-day call: a long low hull,
// a mast with a furled sail, bolts stacked amidships.
import { TILE, P, box, line, disc, shadowBox, bolt } from '../art/kit.js';

export function drawTheBarge(ctx, world, staithe, env) {
  const r = world.reaches[staithe.reach];
  if (!r) return;
  const x = r.x * TILE, y = r.y * TILE;
  const ang = Math.atan2(r.dy, r.dx);
  ctx.save();
  ctx.translate(x, y + Math.sin(env.t * 1.4) * 0.6);
  ctx.rotate(ang);
  shadowBox(ctx, -22, -6, 44, 12, 2);
  ctx.beginPath();
  ctx.moveTo(-22, -5); ctx.lineTo(18, -5); ctx.quadraticCurveTo(25, 0, 18, 5); ctx.lineTo(-22, 5); ctx.closePath();
  ctx.fillStyle = P.woodDark; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.stroke();
  box(ctx, -20, -3.5, 38, 7, P.wood, 1.5, 0.6);
  for (let i = -16; i < 16; i += 6) line(ctx, i, -3.5, i, 3.5, P.woodDark, 0.5);
  const cols = [P.red, P.purple, P.blue, P.green];
  cols.forEach((c, i) => bolt(ctx, -14 + i * 6.5, -1.5, c, 5));
  line(ctx, 10, 0, 10, -10, P.woodDark, 1.2);
  box(ctx, 7, -12, 6, 3, P.linen, 1, 0.8);
  disc(ctx, -21, 0, 1.4, P.iron, 0.5);
  ctx.restore();
}
