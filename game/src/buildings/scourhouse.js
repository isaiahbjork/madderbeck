// The Scouring House: fleece washed in a long trough of beck water (tinted when the beck is,
// which is the whole trouble), then hung dripping on a rack. Working, the trough foams with suds.
import { P, TILE, room, box, disc, oval, line, shadowBox, shadowDisc, mix, sign, waterColour } from '../art/kit.js';

const TAU = Math.PI * 2;

export function draw(ctx, b, env) {
  const W = (b.w || 3) * TILE, H = (b.h || 2) * TILE;
  const door = b.def?.door ?? 1;
  const t = env?.t || 0;
  const on = !!b.active;
  const water = b.water ? waterColour(b.water) : P.water;

  room(ctx, 0, 0, W, H, { floorType: 'flag', door });
  intake(ctx, b.beckSide, W, H, water);
  washingTrough(ctx, 3, 4, 33, 11, water, t, on);
  greasyFleeceBasket(ctx, 41.5, 9);
  dryingRack(ctx, 3, 18, 15, t, on);
  lyePot(ctx, 42, 22);
  sign(ctx, (door + 1) * TILE + 3, H - 9, mix(P.waterLight, P.water, 0.4), fleeceGlyph);
}

// Beck water comes in through the wall by a little wooden channel.
function intake(ctx, side = 'n', W, H, water) {
  let x, y, w, h;
  if (side === 'e') { x = W - 3; y = 7; w = 6; h = 3.5; }
  else if (side === 'w') { x = -3; y = 7; w = 6; h = 3.5; }
  else if (side === 's') { x = 40; y = H - 3; w = 3.5; h = 6; }
  else { x = 9; y = -3; w = 3.5; h = 8; }
  box(ctx, x, y, w, h, P.woodDark, 0.6, 0.7);
  ctx.fillStyle = water; ctx.fillRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);
}

function washingTrough(ctx, x, y, w, h, water, t, on) {
  shadowBox(ctx, x, y, w, h, 3);
  box(ctx, x, y, w, h, P.wood, 1.5, 1);
  ctx.fillStyle = P.woodLight; ctx.fillRect(x + 1, y + 0.8, w - 2, 1);
  box(ctx, x + 2, y + 2, w - 4, h - 4, water, 0.8, 0.7);
  ctx.fillStyle = mix(water, P.ink, 0.15); ctx.fillRect(x + 2.5, y + 2.5, w - 5, 1);
  // ripples drift along the trough
  const drift = on ? (t * 4) % 6 : 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.6;
  for (let xx = x + 4 + drift; xx < x + w - 4; xx += 6) {
    ctx.beginPath(); ctx.moveTo(xx, y + h - 3.6); ctx.quadraticCurveTo(xx + 1.2, y + h - 4.4, xx + 2.4, y + h - 3.6); ctx.stroke();
  }
  // fleeces soaking
  const bob = on ? Math.sin(t * 3) * 0.4 : 0;
  fleece(ctx, x + 9, y + h / 2 + bob, 1, mix(P.wool, water, 0.2));
  fleece(ctx, x + 20, y + h / 2 - bob, 0.9, mix(P.wool, water, 0.25));
  if (on) {
    for (let i = 0; i < 9; i++) {
      const ph = (t * 0.8 + i * 0.13) % 1;
      const sx = x + 4 + ((i * 3.7) % (w - 8)), sy = y + 2.8 + (i % 3) * 2;
      ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - ph)})`;
      ctx.beginPath(); ctx.arc(sx, sy, 0.5 + ph * 0.9, 0, TAU); ctx.fill();
    }
  }
  // a wooden beater resting across the trough
  line(ctx, x + w - 8, y - 1, x + w - 2, y + h + 1, P.ink, 2.4);
  line(ctx, x + w - 8, y - 1, x + w - 2, y + h + 1, P.plankLight, 1.2);
}

// A woolly fleece: a lumpy cloud.
function fleece(ctx, cx, cy, s, fill) {
  const lumps = [[0, 0, 2.6], [-2.4, 0.4, 1.9], [2.4, 0.3, 2], [-1, -1.6, 1.7], [1.3, 1.6, 1.7]];
  ctx.fillStyle = P.ink;
  for (const [dx, dy, r] of lumps) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s + 0.6, 0, TAU); ctx.fill(); }
  ctx.fillStyle = fill;
  for (const [dx, dy, r] of lumps) { ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.arc(cx - 1 * s, cy - 1 * s, 1 * s, 0, TAU); ctx.fill();
}

function dryingRack(ctx, x, y, w, t, on) {
  disc(ctx, x + 0.5, y + 1, 1, P.woodDark, 0.6);
  disc(ctx, x + w - 0.5, y + 1, 1, P.woodDark, 0.6);
  line(ctx, x, y + 1, x + w, y + 1, P.ink, 2.2);
  line(ctx, x, y + 1, x + w, y + 1, P.wood, 1.1);
  fleece(ctx, x + 4, y + 4.5, 0.85, P.wool);
  fleece(ctx, x + 11, y + 4.8, 0.85, P.wool);
  if (on) {
    for (let i = 0; i < 2; i++) {
      const ph = (t * 1.3 + i * 0.5) % 1;
      ctx.fillStyle = `rgba(107,185,198,${1 - ph})`;
      ctx.beginPath(); ctx.arc(x + 4 + i * 7, y + 7.5 + ph * 2.5, 0.6, 0, TAU); ctx.fill();
    }
  }
}

function greasyFleeceBasket(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 4, 1.5);
  oval(ctx, cx, cy, 4.2, 4, P.strawDark, 0.9);
  fleece(ctx, cx, cy - 0.5, 0.7, mix(P.wool, P.earth, 0.4));
}

function lyePot(ctx, cx, cy) {
  shadowDisc(ctx, cx, cy, 2.6, 1.5);
  disc(ctx, cx, cy, 2.7, P.earthDark, 0.8);
  disc(ctx, cx, cy, 1.6, P.rockDark, 0.5);
}

function fleeceGlyph(ctx, x, y) {
  ctx.fillStyle = P.ink;
  for (const [dx, dy, r] of [[0, 0, 1.6], [-1.5, 0.4, 1.2], [1.5, 0.4, 1.2], [0, -1.2, 1.2]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r + 0.45, 0, TAU); ctx.fill(); }
  ctx.fillStyle = P.wool;
  for (const [dx, dy, r] of [[0, 0, 1.6], [-1.5, 0.4, 1.2], [1.5, 0.4, 1.2], [0, -1.2, 1.2]]) { ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, TAU); ctx.fill(); }
}
