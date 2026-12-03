// Bell Cote: one bronze bell under a little tiled timber frame on a stone plinth, its rope hanging
// down. Rung (b.active), the bell swings on its beam and rings out in rings of sound.
import { P, box, disc, line, shadowBox, mix } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const t = env.t || 0, winter = env.season === 3;
  const active = !!b.active;

  // the plinth: a lit top and a shaded south face
  shadowBox(ctx, 1.5, 9, 13, 6.5, 2.5);
  box(ctx, 1.5, 9, 13, 6.5, P.rockDark, 1, 1);
  box(ctx, 1.5, 9, 13, 4.4, P.rockLight, 1, 0.8);
  line(ctx, 8, 13.4, 8, 15.4, mix(P.rockDark, P.ink, 0.3), 0.5);
  if (winter) box(ctx, 2.2, 9.4, 11.6, 1.8, P.meadowLight[3], 0.8, 0);

  // the two posts
  box(ctx, 2.6, 3, 2, 9, P.wood, 0.5, 0.8);
  box(ctx, 11.4, 3, 2, 9, P.wood, 0.5, 0.8);

  // the bell, swinging from the middle of the beam
  const swing = active ? Math.sin(t * 5) * 0.42 : 0;
  ctx.save();
  ctx.translate(8, 4.2);
  ctx.rotate(swing);
  line(ctx, 0, 0, 0, 1.4, P.ink, 1);
  ctx.beginPath();
  ctx.moveTo(-1.8, 1.2);
  ctx.quadraticCurveTo(-2.4, 1.2, -2.6, 3.4);
  ctx.quadraticCurveTo(-2.8, 6, -4, 7);
  ctx.lineTo(4, 7);
  ctx.quadraticCurveTo(2.8, 6, 2.6, 3.4);
  ctx.quadraticCurveTo(2.4, 1.2, 1.8, 1.2);
  ctx.closePath();
  ctx.fillStyle = P.copper; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = mix(P.copper, P.linen, 0.45); ctx.fillRect(-1.7, 2.2, 0.9, 3.6);
  ctx.fillStyle = mix(P.copper, P.ink, 0.3); ctx.fillRect(1.3, 2.4, 0.8, 3.6);
  ctx.beginPath(); ctx.ellipse(0, 7, 4, 0.9, 0, 0, Math.PI); ctx.fillStyle = mix(P.copper, P.ink, 0.45); ctx.fill();
  disc(ctx, -swing * 4, 7.6, 0.8, P.iron, 0.5);
  // the rope down to the plinth
  line(ctx, 3.4, 6.5, 4.5 - swing * 6, 10.5, P.straw, 0.8);
  ctx.restore();

  // the beam and its little tiled cap
  box(ctx, 1.5, 2.6, 13, 2, P.woodDark, 0.6, 0.8);
  ctx.beginPath(); ctx.moveTo(0.5, 3); ctx.lineTo(3.5, 0.2); ctx.lineTo(12.5, 0.2); ctx.lineTo(15.5, 3); ctx.closePath();
  ctx.fillStyle = P.tile; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.strokeStyle = P.tileDark; ctx.lineWidth = 0.5;
  for (let x = 4; x < 13; x += 2.2) { ctx.beginPath(); ctx.moveTo(x, 0.6); ctx.lineTo(x - 0.6, 2.6); ctx.stroke(); }
  if (winter) { ctx.fillStyle = P.meadowLight[3]; ctx.fillRect(3.6, 0.4, 8.8, 1.2); }

  if (active) {
    // the sound going out on both sides
    ctx.strokeStyle = P.copper; ctx.lineWidth = 0.8;
    for (let i = 0; i < 2; i++) {
      const ph = (t * 1.6 + i * 0.5) % 1;
      const r = 6 + ph * 5;
      ctx.globalAlpha = 0.9 * (1 - ph);
      ctx.beginPath(); ctx.arc(8, 8, r, -0.55, 0.55); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, 8, r, Math.PI - 0.55, Math.PI + 0.55); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}
