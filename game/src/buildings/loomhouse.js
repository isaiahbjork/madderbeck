// The Loom House: two broadlooms seen from above. Warp threads run from the back beam to the
// weaver's bench; the band of woven grey cloth grows toward the back as the batch goes on
// (b.work), and while someone weaves the shuttle flies and the beater knocks the weft home.
import { P, TILE, room, box, disc, oval, line, shadowBox, shadowDisc, mix, sign, bolt } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 3) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const work = Math.max(0, Math.min(1, b.work || 0));

  room(ctx, 0, 0, W, H, { floorType: 'plank', door });
  broadloom(ctx, 4, 4, 17, 26, work, on ? t : 0, on, 0);
  broadloom(ctx, 27, 4, 17, 26, Math.min(1, work * 0.8 + 0.15), on ? t + 0.9 : 0, on, 1);
  bench(ctx, 6, 31.5, 13);
  bench(ctx, 29, 31.5, 13);
  greyBolts(ctx, 3, 36);
  yarnBasket(ctx, 16, 39);
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, clothGlyph);
}

function broadloom(ctx, x, y, w, h, work, t, on, seed) {
  const yarn = GOODS.yarn?.color || P.wool;
  const cloth = GOODS.cloth?.color || P.cloth;
  shadowBox(ctx, x, y, w, h, 3);
  // the floor inside the frame is shaded by the warp above it
  ctx.fillStyle = 'rgba(39,48,74,0.28)'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  // side rails
  box(ctx, x, y, 2.2, h, P.wood, 0.8, 0.9);
  box(ctx, x + w - 2.2, y, 2.2, h, P.wood, 0.8, 0.9);
  // the back beam, wound with warp
  box(ctx, x - 0.5, y + 0.5, w + 1, 4, yarn, 1.6, 0.9);
  ctx.strokeStyle = mix(yarn, P.ink, 0.25); ctx.lineWidth = 0.4;
  for (let xx = x + 1.5; xx < x + w - 1; xx += 1.5) { ctx.beginPath(); ctx.moveTo(xx, y + 0.9); ctx.lineTo(xx, y + 4.1); ctx.stroke(); }
  // where the weaving has reached (the fell): grows from the breast beam toward the back
  const breast = y + h - 4.5;
  const fell = breast - (3 + work * (h - 18));
  // warp threads, alternate ones lifted by the heddles while weaving
  const shed = on ? (Math.sin(t * 5) > 0 ? 1 : 0) : 0;
  for (let i = 0, xx = x + 3; xx < x + w - 2.6; xx += 1.25, i++) {
    ctx.strokeStyle = (i % 2) === shed ? P.linen : yarn;
    ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(xx, y + 4.5); ctx.lineTo(xx, fell); ctx.stroke();
  }
  // heddle bar
  const hy = y + 6.6;
  box(ctx, x + 1.5, hy - 1, w - 3, 2, P.woodDark, 0.5, 0.6);
  // woven cloth from the fell to the breast beam, with weft lines
  box(ctx, x + 2.4, fell, w - 4.8, breast - fell + 1, cloth, 0.3, 0.6);
  ctx.strokeStyle = mix(cloth, P.ink, 0.18); ctx.lineWidth = 0.4;
  for (let yy = fell + 1.2; yy < breast; yy += 1.4) { ctx.beginPath(); ctx.moveTo(x + 2.8, yy); ctx.lineTo(x + w - 2.8, yy); ctx.stroke(); }
  // two cream bands woven in, counted from the breast beam so they ride with the cloth
  ctx.fillStyle = P.wool;
  for (const k of [2.2, 6.4]) if (breast - k - 1 > fell) ctx.fillRect(x + 2.9, breast - k - 1, w - 5.8, 1);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x + 3, fell + 0.6, w - 6, 1);
  // the beater (reed) knocks against the fell while weaving
  const beat = on ? Math.max(0, Math.sin(t * 5 + seed)) * 1.8 : 1.2;
  box(ctx, x + 0.6, fell - 1.6 - beat, w - 1.2, 1.6, P.woodLight, 0.5, 0.7);
  // the shuttle on its pass
  const sx = on ? x + w / 2 + Math.sin(t * 2.5 + seed) * (w / 2 - 4) : x + w - 5;
  const sy = fell - 3.4 - beat;
  ctx.beginPath(); ctx.moveTo(sx - 2.8, sy); ctx.quadraticCurveTo(sx, sy - 1.5, sx + 2.8, sy); ctx.quadraticCurveTo(sx, sy + 1.5, sx - 2.8, sy); ctx.closePath();
  ctx.fillStyle = P.plankLight; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.6; ctx.stroke();
  line(ctx, sx - 0.8, sy, sx + 0.8, sy, P.woodDark, 0.6);
  // breast beam with the cloth roll
  box(ctx, x - 0.5, breast, w + 1, 4, P.wood, 1.6, 0.9);
  box(ctx, x + 2, breast + 0.8, w - 4, 2.4, cloth, 1, 0.5);
  // corner posts
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) disc(ctx, px, py, 1.3, P.woodDark, 0.7);
}

function bench(ctx, x, y, w) {
  shadowBox(ctx, x, y, w, 3, 1.5);
  box(ctx, x, y, w, 3, P.woodLight, 0.8, 0.8);
}

function greyBolts(ctx, x, y) {
  const cloth = GOODS.cloth?.color || P.cloth;
  bolt(ctx, x, y, cloth, 10);
  bolt(ctx, x, y + 3.2, cloth, 10);
  bolt(ctx, x + 1, y - 2.8, mix(cloth, P.linen, 0.3), 8);
}

function yarnBasket(ctx, cx, cy) {
  const yarn = GOODS.yarn?.color || P.wool;
  shadowDisc(ctx, cx, cy, 3.5, 1.5);
  oval(ctx, cx, cy, 3.6, 3, P.strawDark, 0.8);
  disc(ctx, cx - 1.2, cy - 0.5, 1.4, yarn, 0.5);
  disc(ctx, cx + 1.3, cy - 0.3, 1.4, yarn, 0.5);
  disc(ctx, cx, cy + 0.8, 1.3, P.cloth, 0.5);
}

function clothGlyph(ctx, x, y) {
  box(ctx, x - 2.4, y - 2.4, 4.8, 4.8, P.cloth, 0.4, 0.6);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 1.4, y - 2.4); ctx.lineTo(x + i * 1.4, y + 2.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 2.4, y + i * 1.4); ctx.lineTo(x + 2.4, y + i * 1.4); ctx.stroke();
  }
}
