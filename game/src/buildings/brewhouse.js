// The Brewhouse: a great copper mash tun over a firebox, full of amber wort that swirls and steams
// while brewing, and three ale barrels stacked by the east wall.
import { P, room, box, disc, line, shadowBox, shadowDisc, steam, sack, sign, mix, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const WORT = mix(P.copper, P.woodDark, 0.42);

function mugGlyph(ctx, x, y) {
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(x + 1.9, y + 0.4, 1.2, -1.4, 1.4); ctx.stroke();
  box(ctx, x - 2.2, y - 1.4, 4, 4.2, P.copper, 0.6, 0.5);
  box(ctx, x - 2.5, y - 2.6, 4.6, 1.6, P.linen, 0.8, 0.5);
}

function drawAleBarrel(ctx, x, y, r) {
  shadowDisc(ctx, x, y, r, 1.8);
  disc(ctx, x, y, r, P.woodDark);
  disc(ctx, x, y, r - 1, P.wood, 0.5);
  ctx.strokeStyle = P.iron; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(x, y, r - 0.5, 0, 6.2832); ctx.stroke();
  line(ctx, x - r + 1.3, y, x + r - 1.3, y, P.woodDark, 0.5);
  disc(ctx, x + 0.9, y - 0.9, 0.7, P.woodDark, 0);              // the bung
  ctx.strokeStyle = P.woodLight; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(x, y, r - 1.7, 3.5, 4.6); ctx.stroke();
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, night = env.night || 0, brewing = !!b.active;
  room(ctx, 0, 0, W, H, { floorType: 'earth', door });

  const cx = 13.2, cy = 11.6, r = 8.6;
  // the firebox under the copper, its mouth to the south
  if (brewing) {
    const g = ctx.createRadialGradient(cx, cy + 10, 1, cx, cy + 10, 11);
    g.addColorStop(0, rgba(P.fire, 0.45 + night * 0.3)); g.addColorStop(1, rgba(P.fire, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - 11, cy - 1, 22, 22);
  }
  shadowBox(ctx, cx - 4.5, cy + 5, 9, 6, 1.6);
  box(ctx, cx - 4.5, cy + 5, 9, 6, P.rockDark, 1, 0.9);
  box(ctx, cx - 2.6, cy + 8, 5.2, 2.4, brewing ? P.ember : P.soilDark, 0.8, 0.6);
  if (brewing) box(ctx, cx - 1.6, cy + 8.6, 3.2, 1.3, P.fireHot, 0.5, 0);

  // the copper: a bright rim and dark wort
  shadowDisc(ctx, cx, cy, r + 0.6, 2.6);
  disc(ctx, cx, cy, r, P.copper);
  ctx.strokeStyle = P.fireHot; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.arc(cx, cy, r - 0.9, 3.3, 4.9); ctx.stroke(); ctx.globalAlpha = 1;
  ctx.strokeStyle = P.ember; ctx.lineWidth = 0.9; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.arc(cx, cy, r - 0.9, 0.2, 1.6); ctx.stroke(); ctx.globalAlpha = 1;
  disc(ctx, cx, cy, r - 2.1, WORT, 0.8);
  if (brewing) {   // a ring of foam round the working wort
    for (let i = 0; i < 9; i++) {
      const a = i * 0.698 + t * 0.3;
      disc(ctx, cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3), 0.9 + 0.3 * Math.sin(t * 2 + i), P.linen, 0);
    }
  }
  const sw = brewing ? t * 1.4 : 0.4;
  ctx.strokeStyle = rgba(P.straw, 0.75); ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(cx, cy, 3.8, sw, sw + 1.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 2, sw + 3, sw + 4.3); ctx.stroke();
  // the mash paddle
  const pa = brewing ? -2.2 + Math.sin(t * 1.2) * 0.6 : -2.3;
  line(ctx, cx + Math.cos(pa) * 1, cy + Math.sin(pa) * 1, cx + Math.cos(pa) * 10.5, cy + Math.sin(pa) * 10.5, P.ink, 2);
  line(ctx, cx + Math.cos(pa) * 1, cy + Math.sin(pa) * 1, cx + Math.cos(pa) * 10.5, cy + Math.sin(pa) * 10.5, P.woodLight, 1);
  if (brewing) { steam(ctx, cx - 2, cy - 2, t, 0); steam(ctx, cx + 2.5, cy + 0.5, t, 0.45); }

  // three ale barrels by the east wall and a sack of barley
  drawAleBarrel(ctx, 32.4, 7.2, 3.9);
  drawAleBarrel(ctx, 40.6, 7.2, 3.9);
  drawAleBarrel(ctx, 36.5, 14.4, 3.9);
  sack(ctx, 42.6, 16, P.straw);

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, mugGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
