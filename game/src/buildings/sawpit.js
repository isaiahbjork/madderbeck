// Saw Pit: logs to planks. A long timber-lined pit with a log lying along it on two cross-timbers,
// the long two-man saw standing in the cut (it rises and falls while the sawyers work and walks
// down the log as the batch goes on), the logs waiting on one side and sawn planks on the other.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, hash, mix } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, season = env.season ?? 1, winter = season === 3;
  const active = !!b.active;

  // trodden ground, freckled with sawdust
  rr(ctx, 1, 1, W - 2, H - 2, 5);
  ctx.fillStyle = mix(P.earth, P.meadow[season], 0.3); ctx.fill();
  ctx.strokeStyle = P.earthDark; ctx.lineWidth = 0.8; ctx.stroke();
  ctx.fillStyle = P.plankLight;
  for (let i = 0; i < 14; i++) ctx.fillRect(3 + hash(i, 1, 21) * (W - 6), 3 + hash(i, 2, 21) * (H - 6), 1.2, 0.8);

  const pit = { x: 6, y: 5, w: 36, h: 17 };
  drawPit(ctx, pit, winter);
  drawLogsWaiting(ctx, 3, 26.4);
  drawPlankStack(ctx, 25, 24.8, winter);

  const work = typeof b.work === 'number' ? b.work : active ? (t * 0.06) % 1 : 0.35;
  const sx = 37 - work * 26;
  drawLog(ctx, 3.5, 10.5, 41, 6, sx);
  drawSaw(ctx, sx, 10.5, 16.5, t, active);
}

// The pit itself: a timber kerb round a deep slot, its far wall lit, sawdust piled at the bottom.
function drawPit(ctx, p, winter) {
  shadowBox(ctx, p.x - 2, p.y - 2, p.w + 4, p.h + 4, 2);
  box(ctx, p.x - 2, p.y - 2, p.w + 4, p.h + 4, P.plankDark, 1.5, 1);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.6;
  for (let x = p.x + 4; x < p.x + p.w; x += 8) {
    ctx.beginPath(); ctx.moveTo(x, p.y - 2); ctx.lineTo(x, p.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, p.y + p.h); ctx.lineTo(x + 4, p.y + p.h + 2); ctx.stroke();
  }
  ctx.fillStyle = mix(P.soilDark, P.ink, 0.62); ctx.fillRect(p.x, p.y, p.w, p.h);
  // the far wall's boarded face
  ctx.fillStyle = mix(P.soilDark, P.ink, 0.25); ctx.fillRect(p.x, p.y, p.w, 2.6);
  ctx.strokeStyle = mix(P.soilDark, P.ink, 0.5); ctx.lineWidth = 0.5;
  for (let x = p.x + 3; x < p.x + p.w; x += 3) { ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x, p.y + 2.6); ctx.stroke(); }
  // sawdust heaped on the pit floor
  oval(ctx, p.x + 6, p.y + p.h - 2.5, 4.5, 1.8, P.plankLight, 0);
  oval(ctx, p.x + p.w - 7, p.y + p.h - 2, 3.5, 1.4, P.plank, 0);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.strokeRect(p.x, p.y, p.w, p.h);
  // two cross-timbers the log rests on
  for (const tx of [p.x + 6, p.x + p.w - 6]) box(ctx, tx - 1.6, p.y - 3, 3.2, p.h + 6, P.woodDark, 0.8, 0.9);
  if (winter) {
    oval(ctx, p.x - 1, p.y - 1.5, 3, 1.4, P.meadowLight[3], 0);
    oval(ctx, p.x + p.w + 1, p.y + p.h + 1, 3, 1.4, P.meadowLight[3], 0);
  }
}

// The log on the pit: bark, a lit top, pale end grain, and the cut already made behind the saw.
function drawLog(ctx, x, y, w, h, sx) {
  shadowBox(ctx, x, y, w, h, 2.5);
  box(ctx, x, y, w, h, P.wood, h / 2, 1);
  line(ctx, x + 4, y + 1.7, x + w - 4, y + 1.7, P.woodLight, 1.2);
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.6;
  for (let i = 0; i < 7; i++) {
    const bx = x + 5 + i * 5.3, by = y + 3.6 + (i % 2) * 1.6;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 3, by); ctx.stroke();
  }
  // behind the saw the log is already opened into boards: a pale kerf down its length
  const cutEnd = x + w - 2;
  if (cutEnd > sx) {
    ctx.fillStyle = P.plankLight; ctx.fillRect(sx, y + h / 2 - 1.1, cutEnd - sx, 2.2);
    line(ctx, sx, y + h / 2, cutEnd, y + h / 2, P.ink, 0.6);
  }
  oval(ctx, x + 1.8, y + h / 2, 1.7, h / 2 - 0.4, P.plankLight, 0.8);
  oval(ctx, x + w - 1.8, y + h / 2, 1.7, h / 2 - 0.4, P.plankLight, 0.8);
}

// The pit saw standing in the cut: tiller handle up top, box handle down in the pit.
function drawSaw(ctx, sx, logTop, logBottom, t, active) {
  const dy = active ? Math.sin(t * 8) * 2.4 : 0;
  const top = 1 + dy;
  // the lower blade and box handle, down in the pit below the log
  box(ctx, sx - 1.1, logBottom - 0.5, 2.2, 3 + dy * 0.6, P.rockLight, 0.3, 0.7);
  box(ctx, sx - 2.6, logBottom + 2.3 + dy * 0.6, 5.2, 1.6, P.woodLight, 0.6, 0.7);
  // the upper blade, teeth to the west
  box(ctx, sx - 1.3, top + 1.6, 2.6, logTop - top - 0.6, P.rockLight, 0.4, 0.8);
  ctx.strokeStyle = P.iron; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let y = top + 2.2; y < logTop; y += 1.4) { ctx.moveTo(sx - 1.3, y); ctx.lineTo(sx - 2, y + 0.7); ctx.lineTo(sx - 1.3, y + 1.4); }
  ctx.stroke();
  // the tiller: the top sawyer's cross handle
  box(ctx, sx - 4.5, top, 9, 2.3, P.woodLight, 1, 0.9);
  if (active) {
    // sawdust drifting down into the pit
    ctx.fillStyle = P.plankLight;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.7 + i / 3) % 1;
      ctx.globalAlpha = 1 - ph;
      ctx.fillRect(sx - 2 + i * 1.7, logBottom + ph * 3, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}

// Logs waiting to be sawn: three rounds stacked, ends to the east.
function drawLogsWaiting(ctx, x, y) {
  const logs = [[x, y + 2.4], [x + 1.5, y]];
  for (let i = logs.length - 1; i >= 0; i--) {
    const [lx, ly] = logs[i];
    shadowBox(ctx, lx, ly, 15, 2.8, 1);
    box(ctx, lx, ly, 15, 2.8, i % 2 ? P.woodLight : P.wood, 1.4, 0.8);
    disc(ctx, lx + 15, ly + 1.4, 1.5, P.plankLight, 0.6);
  }
}

// Sawn planks in a squared stack: pale boards on top, their edges layered down the front face.
function drawPlankStack(ctx, x, y, winter) {
  const w = 20, top = 4.4, face = 2.6;
  shadowBox(ctx, x, y, w, top + face, 2);
  box(ctx, x, y, w, top + face, P.plankDark, 0.8, 1);
  ctx.fillStyle = P.plankLight; ctx.fillRect(x + 0.5, y + 0.5, w - 1, top);
  ctx.strokeStyle = P.plank; ctx.lineWidth = 0.6;
  for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 0.5, y + 0.5 + i * top / 3); ctx.lineTo(x + w - 0.5, y + 0.5 + i * top / 3); ctx.stroke(); }
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.moveTo(x + 0.5, y + top + 1.9); ctx.lineTo(x + w - 0.5, y + top + 1.9); ctx.stroke();
  line(ctx, x + 0.5, y + top + 0.5, x + w - 0.5, y + top + 0.5, P.ink, 0.8);
  if (winter) box(ctx, x + 1, y + 0.3, w - 2, 2.4, P.meadowLight[3], 1, 0);
}
