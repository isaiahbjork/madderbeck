// Ash Burner: logs to lye. A round stone kiln (red glow in its mouth and its stoke-hole, smoke
// rolling off it while it burns), the wooden leaching tub of ash dripping lye into a bucket, the
// logs waiting to go in and the pale ash raked out beside them.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, hash, mix, fire } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 2) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, season = env.season ?? 1, winter = season === 3;
  const active = !!b.active;
  const night = env.night || 0;

  // scorched earth, ash-smudged
  rr(ctx, 1, 1, W - 2, H - 2, 5);
  ctx.fillStyle = mix(P.earth, P.rock, 0.3); ctx.fill();
  ctx.strokeStyle = P.earthDark; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) oval(ctx, 4 + hash(i, 2, 61) * (W - 8), 6 + hash(i, 3, 61) * (H - 10), 2.5, 1.4, P.rockDark, 0);
  ctx.globalAlpha = 1;

  drawLogs(ctx, 2.5, 25);
  drawAshHeap(ctx, 17.5, 28, winter);
  drawTub(ctx, 26, 11.5, t, active, winter);
  drawKiln(ctx, 11.5, 10.5, 8.8, t, active, night, winter);
}

// The kiln: a squat drum of laid stone, its open mouth full of fire (or cold ash), a stoke-hole
// glowing at the foot of its south face, smoke rolling away east.
function drawKiln(ctx, cx, cy, r, t, active, night, winter) {
  const ry = r * 0.82, side = 4.5;
  shadowDisc(ctx, cx + 1, cy + side, r + 1, 3);
  // the drum's south face
  ctx.beginPath();
  ctx.moveTo(cx - r, cy); ctx.lineTo(cx - r, cy + side);
  ctx.ellipse(cx, cy + side, r, ry, 0, Math.PI, 0, true);
  ctx.lineTo(cx + r, cy); ctx.closePath();
  ctx.fillStyle = P.rockDark; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.stroke();
  // coursed stones on the face
  ctx.strokeStyle = mix(P.rockDark, P.ink, 0.35); ctx.lineWidth = 0.5;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.1 + i * 0.13), sx = cx - Math.cos(a) * r;
    const sy = cy + Math.sin(a) * ry;
    ctx.beginPath(); ctx.moveTo(sx, sy + (i % 2 ? 0.5 : 2)); ctx.lineTo(sx, sy + (i % 2 ? 2.5 : 4)); ctx.stroke();
  }
  // the stoke-hole
  const hx = cx + 0.5, hy = cy + ry + side - 0.5;
  ctx.beginPath(); ctx.moveTo(hx - 2.2, hy + 0.5); ctx.lineTo(hx - 2.2, hy - 2); ctx.arc(hx, hy - 2, 2.2, Math.PI, 0); ctx.lineTo(hx + 2.2, hy + 0.5); ctx.closePath();
  ctx.fillStyle = active ? P.ember : mix(P.rockDark, P.ink, 0.6); ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.stroke();
  if (active) oval(ctx, hx, hy - 1, 1.1, 1.2 + Math.sin(t * 11) * 0.2, P.fireHot, 0);
  // the top: a ring of laid stones round the mouth
  oval(ctx, cx, cy, r, ry, P.rock, 1);
  ctx.strokeStyle = P.rockDark; ctx.lineWidth = 0.6;
  for (let i = 0; i < 12; i++) {
    const a = i * 0.5236 + 0.2;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * ry * 0.62); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * ry); ctx.stroke();
  }
  ctx.strokeStyle = P.rockLight; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.ellipse(cx, cy, r - 1, ry - 1, 0, Math.PI * 0.95, Math.PI * 1.6); ctx.stroke();
  if (winter && !active) {
    ctx.strokeStyle = P.meadowLight[3]; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, r - 1.4, ry - 1.2, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  }
  // the mouth
  const mr = r * 0.58, mry = ry * 0.58;
  if (active) {
    oval(ctx, cx, cy, mr, mry, P.ember, 1);
    oval(ctx, cx, cy + 0.6, mr - 1.4, mry - 1.2, P.fire, 0);
    fire(ctx, cx - 1.5, cy, t, 1.1);
    fire(ctx, cx + 2, cy + 0.6, t + 0.7, 0.9);
  } else {
    oval(ctx, cx, cy, mr, mry, mix(P.rockDark, P.ink, 0.45), 1);
    oval(ctx, cx + 0.5, cy + 0.8, mr - 1.5, mry - 1.6, mix(P.rock, P.rockDark, 0.4), 0);
    ctx.fillStyle = P.ember; ctx.fillRect(cx - 1, cy + 0.5, 1, 0.8);
  }
  if (active || night > 0.1) {
    ctx.globalAlpha = (active ? 0.22 : 0) + night * 0.12;
    disc(ctx, cx, cy, r + 4, P.fire, 0);
    ctx.globalAlpha = 1;
  }
  if (active) {
    // smoke rolling up and away east
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.35 + i / 4) % 1;
      const sx = cx + 1 + ph * 9 + Math.sin(ph * 5 + i) * 1.4, sy = cy - 2 - ph * 11;
      ctx.globalAlpha = 0.6 * (1 - ph);
      disc(ctx, sx, sy, 1.8 + ph * 3, mix(P.rockDark, P.rock, ph), 0);
    }
    ctx.globalAlpha = 1;
  }
}

// The leaching tub on its stand: ash in the tub, a spout, and lye dripping into a bucket below.
function drawTub(ctx, cx, cy, t, active, winter) {
  const r = 4.4, side = 3.5;
  // legs
  line(ctx, cx - 3, cy + 2, cx - 3.5, cy + 7.5, P.woodDark, 1.4);
  line(ctx, cx + 3, cy + 2, cx + 3.5, cy + 7.5, P.woodDark, 1.4);
  shadowDisc(ctx, cx, cy + side + 1, r, 3);
  box(ctx, cx - r, cy, r * 2, side, P.wood, 1.5, 1);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.6;
  for (let x = cx - r + 2; x < cx + r; x += 2.2) { ctx.beginPath(); ctx.moveTo(x, cy + 0.5); ctx.lineTo(x, cy + side); ctx.stroke(); }
  line(ctx, cx - r, cy + 1.8, cx + r, cy + 1.8, P.iron, 0.6);
  oval(ctx, cx, cy, r, r * 0.75, P.woodDark, 1);
  oval(ctx, cx, cy, r - 1.2, r * 0.75 - 1, winter ? P.meadowLight[3] : mix(P.rock, P.linen, 0.35), 0);
  // spout and bucket
  const bx = cx, by = cy + 13;
  line(ctx, cx, cy + side, cx, cy + side + 1.5, P.woodDark, 1.4);
  shadowDisc(ctx, bx, by, 2.8, 1.5);
  oval(ctx, bx, by, 3, 2.5, P.woodDark, 0.9);
  oval(ctx, bx, by, 2.1, 1.7, mix(P.straw, P.wood, 0.55), 0);
  if (active) {
    const ph = (t * 1.8) % 1;
    disc(ctx, cx, cy + side + 2 + ph * (by - cy - side - 3), 0.7, mix(P.straw, P.wood, 0.55), 0.4);
    ctx.globalAlpha = 1 - ph; ctx.strokeStyle = P.plankLight; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.ellipse(bx, by, 0.6 + ph * 1.4, 0.5 + ph * 1.1, 0, 0, 6.2832); ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawLogs(ctx, x, y) {
  for (let i = 0; i < 2; i++) {
    const ly = y + (1 - i) * 2.6 - 0.5, lx = x + i * 1.2;
    shadowBox(ctx, lx, ly, 11, 2.6, 1);
    box(ctx, lx, ly, 11, 2.6, i ? P.woodLight : P.wood, 1.3, 0.8);
    disc(ctx, lx + 11, ly + 1.3, 1.4, P.plankLight, 0.6);
  }
}

function drawAshHeap(ctx, cx, cy, winter) {
  shadowDisc(ctx, cx, cy, 4, 1.5);
  oval(ctx, cx, cy, 4.6, 2.8, mix(P.rock, P.rockDark, 0.3), 0.9);
  oval(ctx, cx - 1, cy - 0.8, 2.6, 1.4, winter ? P.meadowLight[3] : mix(P.rock, P.linen, 0.4), 0);
}
