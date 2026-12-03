// The Tenterhook: the colony's alehouse. Casks racked along the north wall behind the bar, mugs on
// the counter, two round tables with stools and full mugs, and a stone hearth in the corner that
// roars while the house is open (b.active) and glows warm at night.
import { P, room, sign, box, disc, oval, line, shadowBox, shadowDisc, mix, fire } from '../art/kit.js';

const ALE = mix(P.copper, P.wood, 0.4);

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, winter = env.season === 3, night = env.night || 0;
  const door = b.def?.door ?? 1;
  const active = !!b.active;

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });

  for (let i = 0; i < 3; i++) drawCask(ctx, 3.5 + i * 6.4, 2.5);
  drawBar(ctx, 3, 10.5, 22, t, active);
  drawHearth(ctx, 33, 2, t, active, night);
  drawTable(ctx, 11, 20.5, [[-5.4, -1.5], [4.4, 3], [-2, 4.6]], t, active, 0);
  drawTable(ctx, 39.5, 16.5, [[-5.4, 0], [3.5, -4.3], [4.6, 3.2]], t, active, 1);

  if (night > 0.05) {
    ctx.globalAlpha = night * 0.22;
    disc(ctx, 30, 14, 15, P.fire, 0); disc(ctx, 39, 7, 7, P.fireHot, 0);
    ctx.globalAlpha = 1;
  }
  if (winter) {
    ctx.fillStyle = P.meadowLight[3];
    ctx.fillRect(1, 0, 8, 1.4); ctx.fillRect(W - 10, 0, 9, 1.4); ctx.fillRect(0, 1, 1.4, 7);
    ctx.fillRect(2, H - 5, 9, 1.2); ctx.fillRect(W - 9, H - 5, 7, 1.2);
  }

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, (c, x, y) => {
    c.strokeStyle = P.ink; c.lineWidth = 0.7;
    c.beginPath(); c.arc(x + 1.9, y + 0.3, 1.2, -1.3, 1.3); c.stroke();
    box(c, x - 2.2, y - 1.6, 3.9, 4, ALE, 0.6, 0.6);
    box(c, x - 2.5, y - 2.4, 4.5, 1.6, P.linen, 0.8, 0.6);
  });
}

// A cask on its side on the north rack: staves, two iron hoops, a tap at its south end.
function drawCask(ctx, x, y) {
  const w = 5.6, h = 7.2;
  shadowBox(ctx, x, y, w, h, 1.8);
  box(ctx, x, y, w, h, P.wood, 2.4, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x + 1, y + 1, 1, h - 2);
  line(ctx, x + 0.3, y + 1.9, x + w - 0.3, y + 1.9, P.iron, 0.8);
  line(ctx, x + 0.3, y + h - 1.9, x + w - 0.3, y + h - 1.9, P.iron, 0.8);
  disc(ctx, x + w / 2, y + h + 0.6, 0.8, P.copper, 0.5);
}

// The bar counter with mugs on it and a drip of ale from the tap when the house is busy.
function drawBar(ctx, x, y, w, t, active) {
  const h = 4.6;
  shadowBox(ctx, x, y, w, h, 2.5);
  box(ctx, x, y, w, h, P.woodDark, 1, 1);
  box(ctx, x, y, w, h - 1.5, P.wood, 1, 0.8);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x + 1, y + 0.6, w - 2, 0.7);
  for (const mx of [x + 5, x + 9, x + 16.5]) drawMug(ctx, mx, y + 1.6);
  if (active) {
    const ph = (t * 2) % 1;
    ctx.globalAlpha = 1 - ph;
    disc(ctx, x + 4, y - 0.8 + ph * 1.6, 0.5, ALE, 0);
    ctx.globalAlpha = 1;
  }
}

// A mug from above: pale foam on dark ale, a little handle.
function drawMug(ctx, cx, cy) {
  line(ctx, cx + 1.2, cy, cx + 2.2, cy, P.ink, 1.2);
  disc(ctx, cx, cy, 1.4, ALE, 0.6);
  disc(ctx, cx - 0.2, cy - 0.2, 0.9, P.linen, 0);
}

// The hearth: a stone surround in the north-east corner with a fire that roars while the house is open.
function drawHearth(ctx, x, y, t, active, night) {
  const w = 12, h = 8.5;
  shadowBox(ctx, x, y, w, h, 2.5);
  box(ctx, x, y, w, h, P.rockDark, 1, 1);
  box(ctx, x, y, w, h - 2, P.rock, 1, 0.8);
  ctx.strokeStyle = P.rockDark; ctx.lineWidth = 0.5;
  for (const sx of [x + 3, x + 9]) { ctx.beginPath(); ctx.moveTo(sx, y + 0.5); ctx.lineTo(sx, y + 2); ctx.stroke(); }
  // the firebox
  box(ctx, x + 2.5, y + 2, w - 5, h - 4, mix(P.soilDark, P.ink, 0.4), 1.2, 0.8);
  line(ctx, x + 3.5, y + h - 3, x + w - 3.5, y + h - 3.6, P.woodDark, 1.2);
  if (active) {
    ctx.globalAlpha = 0.25; disc(ctx, x + w / 2, y + h / 2 + 1, 9, P.fire, 0); ctx.globalAlpha = 1;
    fire(ctx, x + w / 2, y + h / 2 + 0.4, t, 0.95);
  } else {
    const g = 0.5 + night * 0.5;
    ctx.globalAlpha = g;
    oval(ctx, x + w / 2, y + h - 3.6, 2.6, 0.9, P.ember, 0);
    ctx.globalAlpha = 1;
  }
}

// A round table with its stools and a mug at each place; while the house is busy two mugs are
// raised and knocked together, slopping froth.
function drawTable(ctx, cx, cy, stools, t, active, k) {
  for (const [dx, dy] of stools) {
    shadowDisc(ctx, cx + dx, cy + dy, 1.8, 1.2);
    disc(ctx, cx + dx, cy + dy, 1.8, P.wood, 0.8);
  }
  shadowDisc(ctx, cx, cy, 4.2, 2.5);
  disc(ctx, cx, cy, 4.2, P.woodLight, 1);
  ctx.strokeStyle = P.plankLight; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.arc(cx, cy, 3, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
  // a trencher of bread on one side, the mugs on the other
  const s = k ? -1 : 1;
  oval(ctx, cx + s * 1.6, cy + 0.4, 1.8, 1.2, P.plank, 0.6);
  ctx.fillStyle = P.plankLight; ctx.fillRect(cx + s * 1.6 - 0.9, cy - 0.2, 1.2, 0.5);
  const mx = cx - s * 1.7;
  if (!active) { drawMug(ctx, mx, cy - 1.6); drawMug(ctx, mx + s * 0.4, cy + 1.9); return; }
  const ph = (t * 0.9 + k * 0.45) % 1;
  const meet = ph < 0.5 ? ph * 2 : 2 - ph * 2;
  drawMug(ctx, mx, cy - 2 + meet * 1.2);
  drawMug(ctx, mx, cy + 2.2 - meet * 1.2);
  if (meet > 0.85) {
    ctx.fillStyle = P.linen;
    ctx.fillRect(mx - 3, cy - 0.4, 0.9, 0.9); ctx.fillRect(mx - 3.6, cy + 0.8, 0.8, 0.8); ctx.fillRect(mx + 2.4, cy - 0.2, 0.7, 0.7);
  }
}
