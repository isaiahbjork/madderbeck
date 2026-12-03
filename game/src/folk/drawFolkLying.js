// A colonist lying down on a straw pallet: asleep (eyes shut, z's drifting up) or sick (a pale
// green face, a sweat drop, a queasy squiggle). Drawn from the feet point the folk stands on.
import { P, mix, rr, paint, disc, oval, line } from '../art/kit.js';

const TAU = Math.PI * 2;

export function drawLyingFolk(ctx, f, look, skin, t, sick) {
  ctx.save();
  if ((f.dir | 0) === 2) ctx.scale(-1, 1);
  // pallet
  ctx.fillStyle = P.shadow; rr(ctx, -6.6, -4, 14, 6, 2); ctx.fill();
  rr(ctx, -7.4, -5, 14, 6, 2); paint(ctx, P.straw, 0.8);
  ctx.strokeStyle = P.strawDark; ctx.lineWidth = 0.4;
  for (let x = -6; x < 6; x += 2) { ctx.beginPath(); ctx.moveTo(x, -4.6); ctx.lineTo(x + 0.8, 0.6); ctx.stroke(); }
  // pillow and head
  oval(ctx, -5, -2, 2.4, 2.2, P.linen, 0.6);
  const breathe = Math.sin(t * (sick ? 3 : 1.6)) * 0.25;
  const face = sick ? mix(skin, P.green, 0.38) : skin;
  disc(ctx, -5.3, -2.6, 2.6, look.hair || P.woodDark, 0.8);
  disc(ctx, -4.3, -2.6, 2.3, face, 0.7);
  // shut eyes
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5;
  for (const dy of [-3.5, -1.7]) { ctx.beginPath(); ctx.arc(-3.5, dy, 0.55, 0.2, 2.9); ctx.stroke(); }
  // blanket in the folk's own colour, rising with each breath
  const cover = sick ? mix(look.tunic || P.cloth, P.linen, 0.45) : look.tunic || P.cloth;
  ctx.beginPath();
  ctx.moveTo(-2, -4.6 - breathe); ctx.quadraticCurveTo(2, -5.4 - breathe, 6, -4.2);
  ctx.lineTo(6.2, 0.2); ctx.quadraticCurveTo(2, 0.8, -2, 0.4); ctx.closePath();
  paint(ctx, cover, 0.8);
  line(ctx, -1.4, -4.2 - breathe, -1.4, 0, mix(cover, P.linen, 0.5), 0.9);
  ctx.restore();
  // above the head (not mirrored, so the letters read the right way round)
  const hx = (f.dir | 0) === 2 ? 4.6 : -4.6;
  if (sick) {
    const ph = (t * 0.8) % 1;
    ctx.fillStyle = P.water; ctx.strokeStyle = P.ink; ctx.lineWidth = 0.4;
    ctx.beginPath(); ctx.moveTo(hx + 2.4, -6 + ph * 1.5); ctx.quadraticCurveTo(hx + 3.4, -4.6 + ph * 1.5, hx + 2.4, -4.2 + ph * 1.5);
    ctx.quadraticCurveTo(hx + 1.4, -4.6 + ph * 1.5, hx + 2.4, -6 + ph * 1.5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.green; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const x = hx - 2 + i * 0.6, y = -8.4 + Math.sin(i * 1.4 + t * 4) * 0.7;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else {
    for (let i = 0; i < 2; i++) {
      const ph = (t * 0.45 + i * 0.5) % 1;
      const s = 0.8 + ph * 0.9;
      const x = hx + 1.5 + ph * 3, y = -6.5 - ph * 7;
      ctx.globalAlpha = Math.min(1, (1 - ph) * 1.6);
      ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.lineTo(x + s, y + s);
      ctx.strokeStyle = P.linen; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}
