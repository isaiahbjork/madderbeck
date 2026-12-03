// Netherby, the village below: where the beck leaves the map, the edge of a few roofs, the stones
// where its women wash in whatever we send them, and a signpost flying their temper as a pennant
// (green content, yellow grumbling, red angry). mood 0..1, 1 = content.
import { P, TILE, hash, mix, box, line, shadowBox, steam } from '../art/kit.js';
import { BECK_HALF } from './followTheBeck.js';

export function drawNetherby(ctx, world, mood = 0.5, env = {}) {
  const reaches = world.reaches;
  if (!reaches?.length) return;
  const W = world.W * TILE, H = world.H * TILE, t = env.t || 0, season = env.season | 0;
  let last = reaches.length - 1;
  while (last > 1 && (reaches[last].x * TILE > W - 6 || reaches[last].y * TILE > H - 6)) last--;
  const r = reaches[last];
  const ex = r.x * TILE, ey = r.y * TILE;

  ctx.save();
  // roofs half off the edge: one north of the water, two south of it
  cottage(ctx, W - 3, ey - 72, 30, 20, 'thatch', t, season, 1);
  cottage(ctx, W - 1, ey + 66, 34, 22, 'tile', t, season, 2);
  cottage(ctx, W - 30, H + 2, 28, 20, 'thatch', t, season, 3);

  // the washing place on the south bank, two reaches up from the edge
  const w = reaches[Math.max(0, last - 2)];
  const nx = -w.dy, ny = w.dx;
  const wx = w.x * TILE + nx * (BECK_HALF + 6), wy = w.y * TILE + ny * (BECK_HALF + 6);
  washingPlace(ctx, wx, wy, nx, ny, w.dx, w.dy, t, season);

  // the signpost with its pennant
  signpost(ctx, W - 40, ey + 40, mood, t);
  ctx.restore();
}

function cottage(ctx, cx, cy, w, h, kind, t, season, seed) {
  const x = cx - w / 2, y = cy - h / 2;
  shadowBox(ctx, x, y, w, h + 4, 4);
  // the south wall face under the eaves
  box(ctx, x + 1.5, y + h - 2, w - 3, 6, P.wallFace, 0.5, 1);
  ctx.fillStyle = P.woodDark; ctx.fillRect(x + w * 0.3, y + h + 0.5, 3.5, 3.5);
  ctx.fillStyle = P.fireHot; ctx.fillRect(x + w * 0.62, y + h + 0.8, 3, 2.2);
  const lit = kind === 'tile' ? P.tile : P.straw, dark = kind === 'tile' ? P.tileDark : P.strawDark;
  // two pitches: the lit north slope and the shaded south slope, ridge along the long side
  box(ctx, x, y, w, h, dark, 2.5, 1);
  ctx.fillStyle = lit; ctx.fillRect(x + 1, y + 1, w - 2, h / 2 - 1);
  line(ctx, x + 1, y + h / 2, x + w - 1, y + h / 2, P.ink, 1);
  // courses of thatch or tile
  ctx.strokeStyle = kind === 'tile' ? P.tileDark : P.strawDark; ctx.lineWidth = 0.6; ctx.beginPath();
  for (let yy = y + 3; yy < y + h - 1; yy += 2.8) { if (Math.abs(yy - (y + h / 2)) < 1) continue; ctx.moveTo(x + 1.5, yy); ctx.lineTo(x + w - 1.5, yy); }
  ctx.stroke();
  if (season === 3) { ctx.fillStyle = P.linen; ctx.globalAlpha = 0.9; ctx.fillRect(x + 1, y + 1, w - 2, h / 2 - 1.5); ctx.globalAlpha = 1; }
  // a chimney with its smoke
  const chx = x + w * (0.25 + hash(seed, 1, 800) * 0.2), chy = y + h / 2 - 3;
  box(ctx, chx, chy, 4, 5, P.flagDark, 0.5, 0.8);
  steam(ctx, chx + 2, chy - 1, t * 0.8, seed * 0.3);
}

function washingPlace(ctx, x, y, nx, ny, dx, dy, t, season) {
  // flat stones stepping down into the water
  for (let k = 0; k < 3; k++) {
    const sx = x - nx * k * 5.5 + dx * (k - 1) * 2.5, sy = y - ny * k * 5.5 + dy * (k - 1) * 2.5;
    shadowBox(ctx, sx - 5, sy - 3, 10, 6, 1.5);
    box(ctx, sx - 5, sy - 3, 10, 6, k === 2 ? P.flagDark : P.flag, 1.5, 0.9);
  }
  // a basket of linen and a sheet spread to bleach on the grass
  const bx = x + nx * 9 + dx * 9, by = y + ny * 9 + dy * 9;
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(bx + 1.5, by + 1.8, 4.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.strawDark; ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.ellipse(bx, by, 4.2, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = P.linen; ctx.beginPath(); ctx.ellipse(bx - 0.4, by - 0.6, 3, 2, 0.3, 0, Math.PI * 2); ctx.fill();
  const sx = x + nx * 14 - dx * 10, sy = y + ny * 14 - dy * 10;
  shadowBox(ctx, sx - 7, sy - 4, 14, 8, 1);
  box(ctx, sx - 7, sy - 4, 14, 8, season === 3 ? P.wool : P.linen, 1, 0.8);
  line(ctx, sx - 7, sy, sx + 7, sy, P.linenDark, 0.5);
}

function signpost(ctx, x, y, mood, t) {
  // a post, a board pointing on downstream, and the pennant on top
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(x + 6, y + 1, 9, 2.4, 0, 0, Math.PI * 2); ctx.fill();
  line(ctx, x, y + 1, x, y - 20, P.ink, 2.4);
  line(ctx, x, y + 1, x, y - 20, P.woodDark, 1.2);
  const bw = 31, bh = 8, by = y - 15;
  ctx.beginPath();
  ctx.moveTo(x - 4, by); ctx.lineTo(x - 4 + bw, by); ctx.lineTo(x + bw + 1, by + bh / 2); ctx.lineTo(x - 4 + bw, by + bh); ctx.lineTo(x - 4, by + bh); ctx.closePath();
  ctx.fillStyle = P.plankLight; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = P.ink; ctx.font = '700 6.4px "Barlow Condensed", "Arial Narrow", sans-serif';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillText('NETHERBY', x - 1.5, by + bh / 2 + 0.3);
  // the pennant: red angry, yellow grumbling, green content
  const m = Math.max(0, Math.min(1, mood));
  const col = m < 0.5 ? mix(P.red, P.yellow, m * 2) : mix(P.yellow, P.green, (m - 0.5) * 2);
  const f1 = Math.sin(t * 4) * 1.2, f2 = Math.sin(t * 4 + 1.3) * 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 0.8, y - 20);
  ctx.quadraticCurveTo(x + 6, y - 21 + f1, x + 12, y - 18.5 + f2);
  ctx.quadraticCurveTo(x + 6, y - 16.5 + f1, x + 0.8, y - 15.5);
  ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = P.copper; ctx.beginPath(); ctx.arc(x, y - 21, 1.3, 0, Math.PI * 2); ctx.fill();
}
