// The Cot: a one-room home for two. Two straw pallets under dyed blankets and a small hearth in the
// corner. When folk are home (b.active) their heads are on the pillows and the hearth is lit.
// It also lends its straw bed to Weavers' Row and the Herb Infirmary.
import { P, room, box, disc, line, shadowBox, shadowDisc, fire, sign, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

// A straw pallet seen from above, head to the north: wooden frame, straw tick, linen pillow, and a
// dyed blanket over the lower half. `sleeper` = { skin: 0..3, hair: colour } puts someone in it.
export function drawStrawBed(ctx, x, y, w, h, blanket, sleeper = null) {
  shadowBox(ctx, x, y, w, h, 2.2);
  box(ctx, x, y, w, h, P.woodDark, 1.6);
  box(ctx, x + 1, y + 1, w - 2, h - 2, P.straw, 1.2, 0.5);
  box(ctx, x + 1.7, y + 1.6, w - 3.4, 3.8, P.linen, 1.4, 0.7);
  const by = y + h * 0.42, bh = y + h - 0.9 - by;
  if (sleeper) {
    const hx = x + w / 2, hy = y + 3.7;
    disc(ctx, hx, hy, 2.1, P.skin[sleeper.skin | 0], 0.6);
    ctx.fillStyle = sleeper.hair;
    ctx.beginPath(); ctx.arc(hx, hy, 2.1, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
  }
  box(ctx, x + 0.5, by, w - 1, bh, blanket, 1.3, 0.8);
  ctx.fillStyle = rgba(P.linen, 0.4); ctx.fillRect(x + 1.1, by + 0.7, w - 2.2, 1.4);        // the turned-down fold
  line(ctx, x + 1.3, y + h - 3.4, x + w - 1.3, y + h - 3.4, rgba(P.linen, 0.6), 0.8);      // a woven stripe
  if (sleeper) {                                                                          // the body under it
    ctx.fillStyle = rgba(P.ink, 0.17);
    ctx.beginPath(); ctx.ellipse(x + w / 2 + 0.7, by + bh * 0.52, w * 0.27, bh * 0.36, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = rgba(P.linen, 0.25);
    ctx.beginPath(); ctx.ellipse(x + w / 2 - 0.6, by + bh * 0.44, w * 0.16, bh * 0.28, 0, 0, 6.2832); ctx.fill();
  }
}

// A small round hearth of stones with a pot beside it; lit, it throws a warm pool of light.
function drawCotHearth(ctx, cx, cy, lit, t, night) {
  if (lit) {
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 13);
    g.addColorStop(0, rgba(P.fire, 0.34 + night * 0.3)); g.addColorStop(1, rgba(P.fire, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - 13, cy - 13, 26, 26);
  }
  shadowDisc(ctx, cx, cy, 4.3, 1.6);
  disc(ctx, cx, cy, 4.3, P.rock);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.047 + 0.3;
    line(ctx, cx + Math.cos(a) * 2.8, cy + Math.sin(a) * 2.8, cx + Math.cos(a) * 4.2, cy + Math.sin(a) * 4.2, P.rockDark, 0.6);
  }
  disc(ctx, cx, cy, 2.7, P.soilDark, 0.6);
  if (lit) fire(ctx, cx, cy, t, 0.8);
  else { disc(ctx, cx - 0.6, cy + 0.4, 0.7, P.ember, 0); disc(ctx, cx + 0.8, cy - 0.3, 0.5, P.ember, 0); }
}

function houseGlyph(ctx, x, y) {
  ctx.beginPath(); ctx.moveTo(x - 2.6, y + 0.1); ctx.lineTo(x, y - 2.4); ctx.lineTo(x + 2.6, y + 0.1); ctx.closePath();
  ctx.fillStyle = P.tile; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  box(ctx, x - 1.8, y + 0.1, 3.6, 2.3, P.wall, 0.2, 0.5);
  ctx.fillStyle = P.ink; ctx.fillRect(x - 0.5, y + 0.9, 1, 1.5);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 0;
  const t = env.t || 0, night = env.night || 0;
  const home = !!b.active;
  room(ctx, 0, 0, W, H, { floorType: 'earth', door });
  // a rag rug between the beds
  box(ctx, 3.5, 19.6, 10.5, 4.6, P.linenDark, 1.5, 0.5);
  line(ctx, 5, 21.9, 12.5, 21.9, rgba(P.red, 0.6), 0.9);
  drawCotHearth(ctx, 25.6, 8.6, home || night > 0.45, t, night);
  drawStrawBed(ctx, 3, 3, 9, 15, P.red, home ? { skin: 1, hair: P.woodDark } : null);
  drawStrawBed(ctx, 13, 3, 8.6, 15, P.blue, home ? { skin: 0, hair: P.strawDark } : null);
  // an iron pot by the hearth and a chest against the east wall
  disc(ctx, 25.6, 15.3, 1.9, P.iron, 0.7);
  disc(ctx, 25.3, 15, 1.1, P.inkSoft, 0);
  shadowBox(ctx, 24, 19, 5, 5.6, 1.5);
  box(ctx, 24, 19, 5, 5.6, P.wood, 0.8, 0.8);
  line(ctx, 24, 21.8, 29, 21.8, P.woodDark, 0.7);
  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, houseGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
