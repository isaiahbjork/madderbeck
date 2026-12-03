// Dyers' Guildhall: where the charter is kept and the edicts are passed. Banners of the three dyes
// hang on the north wall over a long table with benches either side, the master's chair at its head
// and the charter unrolled on it under a red seal. A runner leads in from the door. In session,
// the candles burn and the banners stir.
import { P, room, sign, box, disc, oval, line, shadowBox, shadowDisc, mix } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 4) * 16, H = (b.h || 3) * 16;
  const t = env.t || 0, winter = env.season === 3, night = env.night || 0;
  const door = b.def?.door ?? 1;
  const active = !!b.active;

  room(ctx, 0, 0, W, H, { floorType: 'plank', door });
  layQuarryTiles(ctx, 2, 2, W - 4, H - 7);

  // the runner from the door to the table
  const rx = door * 16 + 4.5;
  box(ctx, rx - 0.5, 30, 8, H - 34, mix(P.blue, P.linen, 0.15), 0.5, 0.7);
  ctx.strokeStyle = P.yellow; ctx.lineWidth = 0.6; ctx.strokeRect(rx + 0.6, 30.5, 5.8, H - 35.2);

  drawBanner(ctx, 13, P.red, t, active, 0);
  drawBanner(ctx, 32, P.blue, t, active, 1);
  drawBanner(ctx, 51, P.yellow, t, active, 2);

  drawTable(ctx, 12, 18.5, 42, 10, t, active);
  drawChair(ctx, 6.5, 23.5);

  if (night > 0.05 || active) {
    ctx.globalAlpha = (active ? 0.1 : 0) + night * 0.18;
    disc(ctx, 33, 23.5, 16, P.fire, 0);
    ctx.globalAlpha = 1;
  }
  if (winter) {
    ctx.fillStyle = P.meadowLight[3];
    ctx.fillRect(1, 0, 8, 1.4); ctx.fillRect(W - 14, 0, 12, 1.4); ctx.fillRect(W - 1.4, 1, 1.4, 8);
    ctx.fillRect(2, H - 5, 10, 1.2); ctx.fillRect(W - 12, H - 5, 10, 1.2);
  }

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, (c, x, y) => {
    line(c, x - 0.6, y + 0.8, x - 1.6, y + 2.8, P.red, 0.9);
    line(c, x + 0.6, y + 0.8, x + 1.6, y + 2.8, P.red, 0.9);
    disc(c, x, y - 0.3, 2, P.red, 0.6);
    disc(c, x, y - 0.3, 0.8, P.ember, 0);
  });
}

// The hall's red quarry-tile floor, laid over the room's boards inside its walls. The kit's 'tile'
// floor strokes every joint on its own, which is slow over a hall this size, so the joints here go
// down in one path; the shade under the north and west walls is put back after.
function layQuarryTiles(ctx, x, y, w, h) {
  ctx.fillStyle = P.tile; ctx.fillRect(x, y, w, h);
  ctx.beginPath();
  const s = 4;
  for (let yy = y, r = 0; yy < y + h; yy += s, r++) {
    ctx.moveTo(x, yy); ctx.lineTo(x + w, yy);
    for (let xx = x + (r % 2 ? s / 2 : 0); xx < x + w; xx += s) { ctx.moveTo(xx, yy); ctx.lineTo(xx, Math.min(y + h, yy + s)); }
  }
  ctx.globalAlpha = 0.7; ctx.strokeStyle = P.tileDark; ctx.lineWidth = 0.5; ctx.stroke();
  ctx.globalAlpha = 0.13; ctx.fillStyle = P.ink;
  ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y + 2, 2, h - 2);
  ctx.globalAlpha = 1;
}

// A banner hung from the north wall: a rod, the cloth with a swallow-tailed foot and a pale charge.
function drawBanner(ctx, cx, colour, t, active, k) {
  const w = 9, top = 0.5, len = 13;
  const sway = active ? Math.sin(t * 2 + k * 1.7) * 0.6 : 0;
  const x = cx - w / 2;
  shadowBox(ctx, x, top + 1, w, len, 2);
  ctx.beginPath();
  ctx.moveTo(x, top + 1);
  ctx.lineTo(x + w, top + 1);
  ctx.lineTo(x + w + sway, top + len);
  ctx.lineTo(cx + sway, top + len - 3);
  ctx.lineTo(x + sway, top + len);
  ctx.closePath();
  ctx.fillStyle = colour; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = mix(colour, P.ink, 0.25); ctx.fillRect(x + w - 1.8, top + 1.6, 1.2, len - 4);
  ctx.globalAlpha = 0.4; ctx.fillStyle = P.linen; ctx.fillRect(x + 0.9, top + 1.6, 1, len - 4); ctx.globalAlpha = 1;
  // the charge: a ring of the guild, pale on the dye
  const charge = colour === P.yellow ? P.red : P.linen;
  ctx.strokeStyle = charge; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(cx + sway * 0.5, top + 6, 1.9, 0, 6.2832); ctx.stroke();
  // the rod
  line(ctx, x - 1.5, top + 1, x + w + 1.5, top + 1, P.ink, 2.2);
  line(ctx, x - 1.5, top + 1, x + w + 1.5, top + 1, P.copper, 1);
}

// The long table: dark top board, benches either side, the charter and its seal, inkpot and candles.
function drawTable(ctx, x, y, w, h, t, active) {
  // benches
  for (const by of [y - 4, y + h + 1.5]) {
    shadowBox(ctx, x + 2, by, w - 4, 2.6, 1.5);
    box(ctx, x + 2, by, w - 4, 2.6, P.woodDark, 1, 0.8);
  }
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.wood, 1.5, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x + 1, y + 1, w - 2, 1);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x + 1, y + h / 2); ctx.lineTo(x + w - 1, y + h / 2); ctx.stroke();
  // the charter, unrolled, with its seal hanging off the table's edge
  const cx = x + w / 2 - 8, cy = y + 1.8, cw = 16, ch = h - 3.6;
  shadowBox(ctx, cx, cy, cw, ch, 1);
  box(ctx, cx, cy, cw, ch, P.linen, 0.5, 0.8);
  box(ctx, cx - 1.2, cy - 0.5, 2.4, ch + 1, P.linenDark, 1.2, 0.7);
  box(ctx, cx + cw - 1.2, cy - 0.5, 2.4, ch + 1, P.linenDark, 1.2, 0.7);
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.45;
  for (let i = 0; i < 4; i++) {
    const ly = cy + 1.4 + i * 1.3;
    ctx.beginPath(); ctx.moveTo(cx + 2.2, ly); ctx.lineTo(cx + cw - (i === 3 ? 7 : 2.2), ly); ctx.stroke();
  }
  line(ctx, cx + cw - 4.5, cy + ch - 1, cx + cw - 5.5, y + h + 1.8, P.red, 0.8);
  line(ctx, cx + cw - 3.5, cy + ch - 1, cx + cw - 2.8, y + h + 1.8, P.red, 0.8);
  disc(ctx, cx + cw - 4, cy + ch - 1.2, 2.2, P.red, 0.8);
  disc(ctx, cx + cw - 4.4, cy + ch - 1.6, 0.8, mix(P.red, P.linen, 0.4), 0);
  // inkpot and quill
  disc(ctx, x + w - 12, y + 3, 1.3, P.iron, 0.6);
  line(ctx, x + w - 12, y + 3, x + w - 9.5, y + 0.6, P.linen, 0.9);
  // mugs and places
  for (const px of [x + 5, x + 10.5, x + w - 6]) disc(ctx, px, y + h - 2.5, 1.1, P.copper, 0.5);
  // candlesticks at either end: lit in session
  for (const kx of [x + 3, x + w - 3]) {
    disc(ctx, kx, y + 3.4, 1.4, P.copper, 0.6);
    disc(ctx, kx, y + 3, 0.7, P.linen, 0.4);
    if (active) {
      ctx.globalAlpha = 0.3; disc(ctx, kx, y + 1.4, 3.6, P.fire, 0); ctx.globalAlpha = 1;
      oval(ctx, kx, y + 1.4 + Math.sin(t * 9 + kx) * 0.15, 0.7, 1.3, P.fire, 0);
      oval(ctx, kx, y + 1.7, 0.35, 0.6, P.fireHot, 0);
    }
  }
}

// The master's chair at the head of the table: a high carved back and a red cushion.
function drawChair(ctx, cx, cy) {
  shadowBox(ctx, cx - 3, cy - 4, 6, 8, 2);
  box(ctx, cx - 3, cy - 4, 6, 8, P.woodDark, 1, 0.9);
  box(ctx, cx - 1.6, cy - 2.6, 3.8, 5.2, P.red, 1, 0.6);
  box(ctx, cx - 3.5, cy - 4.5, 2, 9, P.wood, 0.8, 0.8);
}
