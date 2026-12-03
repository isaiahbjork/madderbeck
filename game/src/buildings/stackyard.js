// Stack Yard: a nearer store. A stone-kerbed square of packed gravel with a thatched shelter in one
// corner; crates stacked two high, grain sacks, a log pile and a bolt or two, filling up with b.fill.
// While it is worked the gate stands open and a laden barrow waits in it.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, hash, mix, crate, sack } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 2) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, winter = env.season === 3;
  const fill = typeof b.fill === 'number' ? Math.max(0, Math.min(1, b.fill)) : 0.7;
  const active = !!b.active;

  drawKerbAndGravel(ctx, W, H, active, winter);

  // goods, in the order the yard fills up
  const goods = [
    () => stackedCrates(ctx, 3.5, 4.5, 2),
    () => sack(ctx, 6.5, 21, P.linenDark),
    () => logPile(ctx, 17.5, 19.5),
    () => sack(ctx, 11, 22.5, P.straw),
    () => stackedCrates(ctx, 9.5, 5.5, 1),
    () => sack(ctx, 7.5, 25.5, P.linenDark),
    () => drawBolts(ctx, 18.5, 9),
    () => crate(ctx, 3, 13, 5, P.plankLight),
  ];
  const n = Math.round(fill * goods.length);
  // the shelter's bolts sit under the roof, so the roof comes after them
  for (let i = 0; i < n; i++) if (i !== 6) goods[i]();
  if (n > 6) goods[6]();
  drawThatchCorner(ctx, 16, 1.5, 14.5, 9, winter);

  if (active) drawBarrow(ctx, 12.5, 26.5, t);
}

function drawKerbAndGravel(ctx, W, H, open, winter) {
  shadowBox(ctx, 0.5, 0.5, W - 1, H - 1, 2.5);
  rr(ctx, 0.5, 0.5, W - 1, H - 1, 2);
  ctx.fillStyle = P.rock; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.stroke();
  // packed gravel inside the kerb
  ctx.fillStyle = mix(P.path, P.earth, 0.35); ctx.fillRect(2.5, 2.5, W - 5, H - 5);
  ctx.fillStyle = P.pathEdge;
  for (let i = 0; i < 18; i++) ctx.fillRect(3 + hash(i, 1, 71) * (W - 7), 3 + hash(i, 2, 71) * (H - 7), 1, 0.8);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.6; ctx.strokeRect(2.5, 2.5, W - 5, H - 5);
  // kerb stones
  ctx.strokeStyle = P.rockDark; ctx.lineWidth = 0.5;
  for (let x = 5; x < W - 2; x += 5) {
    ctx.beginPath(); ctx.moveTo(x, 0.8); ctx.lineTo(x, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2.5, H - 2.4); ctx.lineTo(x - 2.5, H - 0.8); ctx.stroke();
  }
  for (let y = 5; y < H - 2; y += 5) {
    ctx.beginPath(); ctx.moveTo(0.8, y); ctx.lineTo(2.4, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - 2.4, y); ctx.lineTo(W - 0.8, y); ctx.stroke();
  }
  // the gateway in the south kerb, and its gate: shut, or swung open while folk fetch and carry
  ctx.fillStyle = mix(P.path, P.earth, 0.35); ctx.fillRect(12, H - 2.7, 8, 2.4);
  disc(ctx, 11.5, H - 1.5, 1.4, P.woodDark, 0.7);
  disc(ctx, 20.5, H - 1.5, 1.4, P.woodDark, 0.7);
  if (open) { line(ctx, 11.5, H - 1.5, 11.5, H - 8.5, P.ink, 2.2); line(ctx, 11.5, H - 1.5, 11.5, H - 8.5, P.plank, 1); }
  else { line(ctx, 12, H - 1.5, 20, H - 1.5, P.ink, 2.2); line(ctx, 12, H - 1.5, 20, H - 1.5, P.plank, 1); }
  if (winter) {
    ctx.fillStyle = P.meadowLight[3];
    ctx.fillRect(1, 1, 7, 1.4); ctx.fillRect(1, 1, 1.4, 6); ctx.fillRect(W - 8, H - 2.2, 6, 1.4);
  }
}

// A crate with a second one stacked on it (the upper one lit, offset up the screen).
function stackedCrates(ctx, x, y, n) {
  crate(ctx, x, y + 3, 6, P.plank);
  if (n > 1) { shadowBox(ctx, x + 0.8, y - 0.4, 5, 5, 1.2); box(ctx, x + 0.8, y - 0.4, 5, 5, P.plankLight, 0.5); line(ctx, x + 0.8, y - 0.4, x + 5.8, y + 4.6, P.plankDark, 0.5); }
}

function logPile(ctx, x, y) {
  for (let i = 2; i >= 0; i--) {
    const ly = y + i * 2.6;
    shadowBox(ctx, x, ly, 10, 2.6, 1);
    box(ctx, x, ly, 10, 2.6, i % 2 ? P.woodLight : P.wood, 1.3, 0.8);
    disc(ctx, x + 10, ly + 1.3, 1.4, P.plankLight, 0.6);
  }
}

function drawBolts(ctx, x, y) {
  const cols = [P.red, P.blue, P.yellow];
  for (let i = 0; i < 3; i++) box(ctx, x + i * 3.6, y, 3.2, 6, cols[i], 1.4, 0.7);
}

// A thatched shelter over the north-east corner: straw combed down to a dark eave, two posts.
function drawThatchCorner(ctx, x, y, w, h, winter) {
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x - 1, y - 0.5, w + 1.5, h, P.straw, 2, 1);
  ctx.fillStyle = P.strawDark; ctx.fillRect(x - 0.5, y + h - 3, w + 0.5, 2);
  ctx.strokeStyle = P.strawDark; ctx.lineWidth = 0.6;
  for (let sx = x + 1; sx < x + w; sx += 2.2) { ctx.beginPath(); ctx.moveTo(sx, y + 1); ctx.lineTo(sx + 0.8, y + h - 3.5); ctx.stroke(); }
  line(ctx, x - 0.5, y + h - 1, x + w, y + h - 1, P.ink, 0.8);
  if (winter) { rr(ctx, x - 1, y - 0.5, w + 1.5, 4, 1.8); ctx.fillStyle = P.meadowLight[3]; ctx.fill(); }
  box(ctx, x, y + h - 0.5, 1.6, 4, P.woodDark, 0.4, 0.6);
  box(ctx, x + w - 2, y + h - 0.5, 1.6, 4, P.woodDark, 0.4, 0.6);
}

// A barrow in the gateway with a sack on it, rocking a little as it is set down.
function drawBarrow(ctx, x, y, t) {
  const r = Math.sin(t * 3) * 0.3;
  shadowBox(ctx, x, y, 7, 4, 1.2);
  oval(ctx, x + 3.5, y - 0.7 + r, 1.6, 0.9, P.woodDark, 0.6);
  box(ctx, x, y + r, 7, 4, P.wood, 1, 0.9);
  oval(ctx, x + 3.5, y + 2 + r, 2.6, 1.6, P.linenDark, 0.7);
}
