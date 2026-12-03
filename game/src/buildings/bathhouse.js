// The Wash House: a long stone trough filled from the beck (so it shows whatever colour the beck
// brings), a wooden wash-tub, and a line of white linen drying by the east wall. Working, the trough
// froths with suds and the tub steams.
import { P, room, box, disc, oval, line, shadowBox, steam, sign, barrel, waterColour, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

function dropGlyph(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y - 2.8);
  ctx.quadraticCurveTo(x + 2.6, y + 0.4, x + 1.8, y + 1.8);
  ctx.arc(x, y + 1, 2, 0.4, Math.PI - 0.4);
  ctx.quadraticCurveTo(x - 2.6, y + 0.4, x, y - 2.8);
  ctx.fillStyle = P.waterDeep; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  disc(ctx, x - 0.7, y + 0.8, 0.6, P.waterLight, 0);
}

function drawSuds(ctx, x, y, w, t, n, seed) {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.35 + i / n + seed) % 1;
    const bx = x + ((i * 0.618 + seed) % 1) * w, by = y + Math.sin(ph * 6.28 + i) * 1.1;
    disc(ctx, bx, by, 0.8 + 0.7 * Math.sin(ph * 3.14), P.linen, 0.4);
  }
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, busy = !!b.active;
  const wc = b.flag === 'nowater' ? P.soilDark : waterColour(b.water || {});
  room(ctx, 0, 0, W, H, { floorType: 'flag', door });

  // a wet patch on the flags in front of the trough
  ctx.fillStyle = rgba(P.waterDeep, 0.18);
  ctx.beginPath(); ctx.ellipse(18, 15.5, 14, 3, 0, 0, 6.2832); ctx.fill();

  // the long stone trough along the north wall
  shadowBox(ctx, 3.5, 3.2, 30, 10.6, 2.4);
  box(ctx, 3.5, 3.2, 30, 10.6, P.rock, 2, 1);
  line(ctx, 4.5, 4.3, 32.5, 4.3, P.rockLight, 1);
  for (const sx of [13.5, 23.5]) line(ctx, sx, 3.4, sx, 5.4, P.rockDark, 0.6);
  box(ctx, 5.8, 5.6, 25.4, 6, wc, 1.2, 0.7);
  ctx.fillStyle = rgba(P.ink, 0.16); ctx.fillRect(6.3, 6.1, 24.4, 1.4);          // the trough lip's shade
  line(ctx, 9, 9.6, 15, 9.6, rgba(P.waterLight, 0.8), 0.8);
  line(ctx, 20, 10.3, 24, 10.3, rgba(P.waterLight, 0.6), 0.7);
  if (busy) drawSuds(ctx, 7.5, 8.6, 22, t, 9, 0.1);
  // the beck runs in through a spout at the west end
  box(ctx, 1.2, 7, 5, 2.6, P.woodDark, 0.6, 0.7);

  // the wash-tub and a pail of lye
  const tx = 10.5, ty = 21.2;
  barrel(ctx, tx, ty, 5.2, P.woodDark);
  disc(ctx, tx, ty, 3.9, wc, 0.6);
  line(ctx, tx - 2, ty + 1.4, tx + 1.5, ty + 1.4, rgba(P.waterLight, 0.7), 0.7);
  if (busy) { drawSuds(ctx, tx - 3, ty - 0.5, 6, t, 5, 0.4); steam(ctx, tx, ty - 2, t, 0.2); }
  else { disc(ctx, tx + 1.2, ty - 1.2, 1, P.linen, 0.4); }
  barrel(ctx, 18.4, 24, 2.4, P.rockDark);
  disc(ctx, 18.4, 24, 1.4, P.linenDark, 0);

  // the drying line by the east wall, white linen stirring in the draught
  const lx = 41.2;
  box(ctx, lx - 1.3, 2.8, 2.6, 2.6, P.wood, 0.6, 0.7);
  box(ctx, lx - 1.3, 23.4, 2.6, 2.6, P.wood, 0.6, 0.7);
  line(ctx, lx, 4, lx, 24.6, P.inkSoft, 0.6);
  const sheets = [[5.6, 6.4], [12.6, 5], [18.4, 4.4]];
  sheets.forEach(([sy, sh], i) => {
    const sway = Math.sin(t * 1.6 + i * 1.3) * 0.7;
    shadowBox(ctx, lx - 3.3 + sway, sy, 6.6, sh, 2);
    box(ctx, lx - 3.3 + sway, sy, 6.6, sh, P.linen, 0.6, 0.8);
    ctx.fillStyle = P.linenDark; ctx.fillRect(lx + 1.6 + sway, sy + 0.5, 1.2, sh - 1);
    line(ctx, lx - 3.3, sy + 0.3, lx + 3.3, sy + 0.3, P.inkSoft, 0.5);
  });

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, dropGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
