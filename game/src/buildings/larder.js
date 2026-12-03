// The Stone Larder: cold stone shelves along the north and east walls laden with cheese rounds and
// crocks, two hams hanging from a beam, and sacks on the flags. How full it is (b.fill) decides how
// much stands on the shelves. Someone inside (b.active) lights a candle and sets the hams swinging.
import { P, room, box, disc, oval, line, shadowBox, shadowDisc, sack, sign, mix, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const HAM = mix(P.tile, P.linen, 0.22);

function cheeseGlyph(ctx, x, y) {
  ctx.beginPath(); ctx.moveTo(x - 2.8, y + 2); ctx.lineTo(x + 2.8, y + 2); ctx.lineTo(x + 2.8, y - 2.2); ctx.closePath();
  ctx.fillStyle = P.straw; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  disc(ctx, x + 1.4, y + 0.6, 0.6, P.strawDark, 0);
  disc(ctx, x - 0.2, y + 1.3, 0.45, P.strawDark, 0);
}

function drawCheese(ctx, x, y, r, cut) {
  shadowDisc(ctx, x, y, r, 1.2);
  disc(ctx, x, y, r, P.strawDark, 0.8);
  disc(ctx, x - 0.3, y - 0.3, r - 1, P.straw, 0);
  if (cut) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -0.2, 0.9); ctx.closePath();
    ctx.fillStyle = P.linen; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  }
}

function drawCrock(ctx, x, y) {
  shadowDisc(ctx, x, y, 2.2, 1.2);
  disc(ctx, x, y, 2.2, P.tile, 0.8);
  disc(ctx, x, y, 1.3, P.tileDark, 0.5);
  disc(ctx, x - 0.4, y - 0.4, 0.4, P.linen, 0);
}

function drawHam(ctx, x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  line(ctx, 0, -3.2, 0, -1.6, P.strawDark, 0.6);                     // the string to the beam
  shadowDisc(ctx, 0.3, 2.6, 2.6, 1.6);
  ctx.beginPath(); ctx.moveTo(0, -1.4);
  ctx.quadraticCurveTo(3.4, 0.6, 2.6, 3.6); ctx.quadraticCurveTo(0, 6.2, -2.6, 3.6); ctx.quadraticCurveTo(-3.4, 0.6, 0, -1.4);
  ctx.fillStyle = HAM; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
  oval(ctx, -0.8, 2.6, 1, 1.6, rgba(P.linen, 0.45), 0);
  disc(ctx, 0, -1.2, 0.9, P.linen, 0.5);                              // the bone end
  ctx.restore();
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 0;
  const t = env.t || 0, inside = !!b.active;
  const fill = b.fill == null ? 0.7 : Math.max(0, Math.min(1, b.fill));
  room(ctx, 0, 0, W, H, { floorType: 'flag', door });

  // the stone shelves
  shadowBox(ctx, 2.6, 2.6, 26.8, 6.6, 1.8);
  box(ctx, 2.6, 2.6, 26.8, 6.6, P.rockLight, 0.8, 0.9);
  line(ctx, 3.2, 8.6, 28.8, 8.6, P.rockDark, 0.8);
  shadowBox(ctx, 22.6, 9.4, 6.8, 9.6, 1.8);
  box(ctx, 22.6, 9.4, 6.8, 9.6, P.rockLight, 0.8, 0.9);
  line(ctx, 23.2, 18.4, 28.8, 18.4, P.rockDark, 0.8);

  // what stands on them: more the fuller the larder
  const north = [[6.4, 'cheese'], [12, 'cheese'], [17.4, 'crock'], [22, 'cheese'], [26.4, 'crock']];
  north.forEach(([x, kind], i) => {
    if (fill < i * 0.15) return;
    if (kind === 'cheese') drawCheese(ctx, x, 5.8, 2.6, i === 0); else drawCrock(ctx, x, 5.8);
  });
  if (fill > 0.35) drawCheese(ctx, 26, 12.4, 2.4, false);
  if (fill > 0.55) drawCrock(ctx, 26, 16.6);

  // the ham beam
  line(ctx, 2.6, 12, 20.6, 12, P.ink, 2.4);
  line(ctx, 2.6, 12, 20.6, 12, P.wood, 1.4);
  const swing = inside ? Math.sin(t * 2) * 0.18 : 0;
  if (fill > 0.1) drawHam(ctx, 7.6, 15, swing);
  if (fill > 0.45) drawHam(ctx, 15, 15, -swing * 0.8);

  // sacks on the floor
  if (fill > 0.25) sack(ctx, 26, 23, P.straw);
  if (fill > 0.65) sack(ctx, 24.4, 20.6, P.linenDark);

  if (inside) {   // a candle in a dish
    const g = ctx.createRadialGradient(13.4, 22, 0.5, 13.4, 22, 7);
    g.addColorStop(0, rgba(P.fireHot, 0.5)); g.addColorStop(1, rgba(P.fireHot, 0));
    ctx.fillStyle = g; ctx.fillRect(6.4, 15, 14, 14);
    disc(ctx, 13.4, 22.4, 1.4, P.iron, 0.6);
    disc(ctx, 13.4, 22.2, 0.7, P.fireHot, 0);
  }

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, cheeseGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
