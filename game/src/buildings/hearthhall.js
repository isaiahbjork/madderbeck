// Hearth Hall: one great round fire pit in the middle of a flagged hall, curved benches around it
// open toward the door, and the log stack it eats in the corner. Lit (b.active) it roars and its
// glow fills the room; cold, it is a ring of stones round grey ash.
import { P, room, box, disc, line, shadowDisc, fire, sign, logpile, barrel, hex } from '../art/kit.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const BENCHES = [[-152, -28], [-12, 62], [118, 192]];   // degrees; the gap at the bottom faces the door

function drawBenchArc(ctx, cx, cy, r, a0, a1) {
  const s = a0 * Math.PI / 180, e = a1 * Math.PI / 180;
  ctx.lineCap = 'round';
  ctx.strokeStyle = P.shadow; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx + 1.4, cy + 2, r, s, e); ctx.stroke();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 5.4;
  ctx.beginPath(); ctx.arc(cx, cy, r, s, e); ctx.stroke();
  ctx.strokeStyle = P.plank; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.arc(cx, cy, r, s, e); ctx.stroke();
  ctx.strokeStyle = P.plankLight; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(cx, cy, r - 0.9, s, e); ctx.stroke();
}

function flameGlyph(ctx, x, y) {
  ctx.beginPath();
  ctx.moveTo(x, y - 2.8);
  ctx.quadraticCurveTo(x + 2.8, y + 0.2, x + 1.5, y + 2.2);
  ctx.quadraticCurveTo(x, y + 3, x - 1.5, y + 2.2);
  ctx.quadraticCurveTo(x - 2.8, y + 0.2, x, y - 2.8);
  ctx.fillStyle = P.ember; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
  disc(ctx, x, y + 1.1, 1, P.fireHot, 0);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, night = env.night || 0, lit = !!b.active;
  const cx = W / 2, cy = 20.5;
  room(ctx, 0, 0, W, H, { floorType: 'flag', door });

  if (lit) {   // the glow on the flags, stronger at night
    const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 25);
    g.addColorStop(0, rgba(P.fire, 0.5 + night * 0.3)); g.addColorStop(0.55, rgba(P.fire, 0.18 + night * 0.15)); g.addColorStop(1, rgba(P.fire, 0));
    ctx.fillStyle = g; ctx.fillRect(2, 2, W - 4, H - 6);
  }

  for (const [a0, a1] of BENCHES) drawBenchArc(ctx, cx, cy, 14, a0, a1);

  // the pit: a ring of dressed stones round a bed of ash
  shadowDisc(ctx, cx, cy, 8.6, 2);
  disc(ctx, cx, cy, 8.6, P.rockDark);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.6283;
    disc(ctx, cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 2.1, i % 2 ? P.rock : P.rockLight, 0.6);
  }
  disc(ctx, cx, cy, 5.2, lit ? P.soilDark : P.muck, 0.7);
  // crossed logs in the pit
  ctx.save(); ctx.translate(cx, cy);
  ctx.rotate(0.5); box(ctx, -4.2, -1, 8.4, 2, P.woodDark, 0.8, 0.6);
  ctx.rotate(-1.1); box(ctx, -4.2, -1, 8.4, 2, P.wood, 0.8, 0.6);
  ctx.restore();
  if (lit) {
    fire(ctx, cx, cy, t, 1.9);
    fire(ctx, cx - 2.2, cy + 1.4, t + 0.7, 1.1);
    fire(ctx, cx + 2.3, cy + 0.8, t + 1.9, 1.15);
    for (let i = 0; i < 4; i++) {   // sparks rising
      const ph = (t * 0.7 + i * 0.25) % 1;
      disc(ctx, cx + Math.sin(i * 2.3 + t * 2) * 3, cy - 3 - ph * 9, 0.6 * (1 - ph) + 0.2, P.fireHot, 0);
    }
  } else {
    disc(ctx, cx - 1.4, cy + 0.6, 0.8, P.ember, 0);
    disc(ctx, cx + 1.6, cy - 0.8, 0.6, P.ember, 0);
  }

  // the log stack in the north-west corner, an ale barrel in the north-east
  logpile(ctx, 3.2, 3, 3);
  logpile(ctx, 3.2, 36, 2);
  barrel(ctx, 41.5, 7, 3.6);
  disc(ctx, 41.5, 7, 1.2, P.woodDark, 0.5);

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, flameGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
