// Quern & Bakehouse: a domed clay oven in the north-east whose mouth glows with embers when baking,
// a round quern stone in the north-west (its handle turns while working), barley sacks between them,
// and fresh loaves cooling on a board.
import { P, room, box, disc, oval, line, shadowBox, shadowDisc, steam, sack, sign, mix, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const CLAY_LIGHT = mix(P.tile, P.linen, 0.38);

function loafGlyph(ctx, x, y) {
  oval(ctx, x, y + 0.3, 2.9, 2, P.copper, 0.5);
  line(ctx, x - 1.4, y - 0.4, x - 0.6, y + 1, P.plankLight, 0.6);
  line(ctx, x + 0.2, y - 0.6, x + 1, y + 0.8, P.plankLight, 0.6);
}

function drawLoaf(ctx, x, y) {
  shadowDisc(ctx, x, y, 2.2, 1);
  oval(ctx, x, y, 2, 2.7, P.copper, 0.7);
  oval(ctx, x - 0.5, y - 0.7, 1, 1.2, P.plankLight, 0);
  line(ctx, x - 1, y - 0.4, x + 1, y - 1.1, P.plankDark, 0.5);
  line(ctx, x - 1, y + 0.9, x + 1, y + 0.2, P.plankDark, 0.5);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, night = env.night || 0, baking = !!b.active;
  room(ctx, 0, 0, W, H, { floorType: 'flag', door });

  // the oven: a clay dome seen from above, mouth to the south
  const ox = 37.4, oy = 10, r = 7.4;
  if (baking) {
    const g = ctx.createRadialGradient(ox, oy + 9, 1, ox, oy + 9, 13);
    g.addColorStop(0, rgba(P.fire, 0.5 + night * 0.3)); g.addColorStop(1, rgba(P.fire, 0));
    ctx.fillStyle = g; ctx.fillRect(ox - 13, oy - 4, 26, 26);
  }
  shadowDisc(ctx, ox, oy, r + 1.4, 2.6);
  disc(ctx, ox, oy, r + 1.5, P.rock, 0.9);                            // the stone footing
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236;
    line(ctx, ox + Math.cos(a) * (r - 0.2), oy + Math.sin(a) * (r - 0.2), ox + Math.cos(a) * (r + 1.4), oy + Math.sin(a) * (r + 1.4), P.rockDark, 0.5);
  }
  box(ctx, ox - 4.2, oy + 5.6, 8.4, 4.2, P.rock, 1.2, 0.8);           // the stone sill under the mouth
  disc(ctx, ox, oy, r - 0.4, P.tileDark);
  disc(ctx, ox - 1, oy - 1, r - 1.9, P.tile, 0);
  ctx.strokeStyle = P.tileDark; ctx.lineWidth = 0.6;                   // the clay courses of the dome
  for (const k of [0.72, 0.45]) { ctx.beginPath(); ctx.arc(ox, oy, (r - 0.4) * k, 0, 6.2832); ctx.stroke(); }
  disc(ctx, ox - 2.6, oy - 2.6, 2.2, CLAY_LIGHT, 0);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(ox, oy, r - 0.4, 0, 6.2832); ctx.stroke();
  disc(ctx, ox + 0.6, oy - 0.4, 1.4, P.woodDark, 0.7);                // the flue
  oval(ctx, ox, oy + 6.2, 3.2, 2.3, baking ? P.ember : P.soilDark, 0.8);
  if (baking) {
    oval(ctx, ox, oy + 6.6, 2.2, 1.5, P.fire, 0);
    oval(ctx, ox, oy + 6.9, 1.1, 0.8, P.fireHot, 0);
    steam(ctx, ox + 1.6, oy - 2, t, 0.1);
  }

  // the quern: two millstones, the upper one with its feed-eye and a turning handle
  const qx = 10.8, qy = 10.2;
  shadowDisc(ctx, qx, qy, 6.8, 2);
  disc(ctx, qx, qy, 6.8, P.rockDark);
  ctx.fillStyle = P.linen;                                                // flour spilling from between the stones
  ctx.beginPath(); ctx.arc(qx, qy, 6.4, 0.2, 1.9); ctx.arc(qx, qy, 5.2, 1.9, 0.2, true); ctx.fill();
  disc(ctx, qx, qy, 5.3, P.rock, 0.8);
  ctx.strokeStyle = P.rockLight; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(qx, qy, 4.2, 3.4, 4.8); ctx.stroke();
  const ha = baking ? t * 1.8 : 0.8, ca = Math.cos(ha), sa = Math.sin(ha);
  line(ctx, qx - ca * 3.4, qy - sa * 3.4, qx + ca * 3.4, qy + sa * 3.4, P.ink, 2.2);   // the rynd bar
  line(ctx, qx - ca * 3.4, qy - sa * 3.4, qx + ca * 3.4, qy + sa * 3.4, P.wood, 1.1);
  disc(ctx, qx, qy, 1.5, P.soilDark, 0.6);
  disc(ctx, qx, qy, 0.6, P.straw, 0);
  disc(ctx, qx + ca * 4.2, qy + sa * 4.2, 1.4, P.woodLight, 0.8);           // the upright handle

  // barley sacks between quern and oven
  sack(ctx, 23, 6, P.straw);
  sack(ctx, 24.6, 11.4, P.strawDark);

  // the bread board with loaves
  shadowBox(ctx, 3.4, 18.6, 15, 7, 1.6);
  box(ctx, 3.4, 18.6, 15, 7, P.woodLight, 1, 0.9);
  drawLoaf(ctx, 6.6, 22.1); drawLoaf(ctx, 11, 22.1); drawLoaf(ctx, 15.3, 22.1);

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, loafGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
