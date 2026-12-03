// The Pattern Loft: where a dyer studies recipes. A long table with a fan of swatches in all six
// bolt colours, an open ledger, a candle, shelves of pigment jars along the wall. When someone is
// studying, the candle is lit and the fan of swatches opens and closes.
import { P, TILE, room, box, disc, line, rr, paint, shadowBox, shadowDisc, mix, sign } from '../art/kit.js';
import { GOODS } from '../data/goods.js';

const TAU = Math.PI * 2;
const SWATCHES = ['boltRed', 'boltOrange', 'boltYellow', 'boltGreen', 'boltBlue', 'boltPurple'];
const FALLBACK = [P.red, P.orange, P.yellow, P.green, P.blue, P.purple];

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;

  room(ctx, 0, 0, W, H, { floorType: 'plank', door });
  shelfOfJars(ctx, 3, 2.5, 34);
  pigeonholes(ctx, 39, 3);
  longTable(ctx, 4, 9, 33, 10);
  fanOfSwatches(ctx, 12, 17.5, t, on);
  ledger(ctx, 21, 10.5, on, t);
  candle(ctx, 34, 12, t, on);
  stool(ctx, 12, 23);
  sign(ctx, (door + 1) * TILE + 3, H - 9, P.linen, littleFan);
}

function shelfOfJars(ctx, x, y, w) {
  box(ctx, x, y, w, 4.5, P.woodLight, 0.6, 0.8);
  const jar = [P.red, P.blue, P.yellow, P.linen, P.purple, P.green, P.orange, P.copper, P.water, P.red];
  for (let i = 0; i < jar.length; i++) {
    const jx = x + 2.2 + i * (w - 4.4) / (jar.length - 1);
    disc(ctx, jx, y + 2.2, 1.6, P.linen, 0.6);
    ctx.fillStyle = jar[i]; ctx.beginPath(); ctx.arc(jx + 0.2, y + 2.5, 1.05, 0, TAU); ctx.fill();
  }
}

// A rack of pigeonholes on the east wall, each holding a rolled sample.
function pigeonholes(ctx, x, y) {
  shadowBox(ctx, x, y, 7, 16, 2);
  box(ctx, x, y, 7, 16, P.wood, 0.8, 0.9);
  const cols = [P.red, P.yellow, P.blue, P.green, P.purple, P.orange, P.cloth, P.red];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
    const cx = x + 0.9 + c * 3, cy = y + 0.9 + r * 3.7;
    ctx.fillStyle = P.woodDark; ctx.fillRect(cx, cy, 2.6, 3.1);
    ctx.fillStyle = cols[(r * 2 + c) % cols.length]; ctx.beginPath(); ctx.arc(cx + 1.3, cy + 1.6, 1, 0, TAU); ctx.fill();
  }
}

function longTable(ctx, x, y, w, h) {
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.wood, 1.5, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x + 1, y + 1, w - 2, 1.4);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.4;
  for (let yy = y + 3.5; yy < y + h - 0.5; yy += 2.5) { ctx.beginPath(); ctx.moveTo(x + 1, yy); ctx.lineTo(x + w - 1, yy); ctx.stroke(); }
}

// Six long swatches riveted at one end, spread like a fan.
function fanOfSwatches(ctx, px, py, t, on) {
  const spread = on ? 0.32 + Math.sin(t * 1.3) * 0.1 : 0.27;
  for (let i = 0; i < SWATCHES.length; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * spread;
    ctx.save(); ctx.translate(px, py); ctx.rotate(a);
    ctx.fillStyle = P.shadow; ctx.fillRect(0.4, -1, 10, 2.6);
    rr(ctx, -0.6, -1.25, 10.4, 2.5, 0.8);
    paint(ctx, GOODS[SWATCHES[i]]?.color || FALLBACK[i], 0.55);
    ctx.restore();
  }
  disc(ctx, px, py, 1.2, P.copper, 0.6);
}

function ledger(ctx, x, y, on, t) {
  shadowBox(ctx, x, y, 11, 7, 1.5);
  box(ctx, x - 0.4, y - 0.4, 11.8, 7.8, P.tileDark, 0.8, 0.8);
  box(ctx, x, y, 5.4, 7, P.linen, 0.4, 0.5);
  const lift = on ? Math.max(0, Math.sin(t * 0.8)) * 1.2 : 0;
  box(ctx, x + 5.6, y - lift * 0.3, 5.4, 7, P.linen, 0.4, 0.5);
  ctx.strokeStyle = P.inkSoft; ctx.lineWidth = 0.45;
  for (let i = 0; i < 4; i++) {
    const yy = y + 1.4 + i * 1.4;
    ctx.beginPath(); ctx.moveTo(x + 0.9, yy); ctx.lineTo(x + 4.6, yy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 6.4, yy - lift * 0.3); ctx.lineTo(x + 10.1, yy - lift * 0.3); ctx.stroke();
  }
  // a dab of each dye on the left page: a recipe being worked out
  for (const [i, c] of [[0, P.red], [1, P.blue], [2, P.purple]]) { ctx.fillStyle = c; ctx.fillRect(x + 0.9 + i * 1.3, y + 5.2, 1, 1); }
  line(ctx, x + 8, y + 7, x + 8.4, y + 9, P.red, 0.7);
}

function candle(ctx, cx, cy, t, on) {
  shadowDisc(ctx, cx, cy, 2, 1.2);
  disc(ctx, cx, cy, 2.1, P.copper, 0.7);
  disc(ctx, cx, cy, 1.1, P.linen, 0.5);
  if (on) {
    const f = 1 + Math.sin(t * 11) * 0.12;
    ctx.fillStyle = 'rgba(255,224,138,0.35)'; ctx.beginPath(); ctx.arc(cx, cy - 2, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = P.fire; ctx.beginPath(); ctx.ellipse(cx, cy - 2.2, 0.9, 1.6 * f, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = P.fireHot; ctx.beginPath(); ctx.ellipse(cx, cy - 1.9, 0.45, 0.9 * f, 0, 0, TAU); ctx.fill();
  } else {
    line(ctx, cx, cy, cx, cy - 1.2, P.ink, 0.5);
  }
}

function stool(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 2.6, 1.5);
  disc(ctx, cx, cy, 2.6, P.woodLight, 0.8);
  ctx.strokeStyle = P.wood; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(cx, cy, 1.5, 0, TAU); ctx.stroke();
}

function littleFan(ctx, x, y) {
  const cols = [P.red, P.yellow, P.blue];
  for (let i = 0; i < 3; i++) {
    ctx.save(); ctx.translate(x - 0.2, y + 2.4); ctx.rotate(-Math.PI / 2 + (i - 1) * 0.55);
    rr(ctx, -0.3, -0.9, 5, 1.8, 0.6); paint(ctx, cols[i], 0.4);
    ctx.restore();
  }
}
