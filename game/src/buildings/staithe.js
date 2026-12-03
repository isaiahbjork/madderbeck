// Barge Staithe: the cloth barge's landing. A raised timber wharf on the bank with stout mooring
// posts along its edges, a little jib crane (it swings a sack of barley ashore while worked), and
// the colony's bolts lined up for the barge in all their colours.
import { P, box, disc, oval, line, rr, shadowBox, shadowDisc, mix, sack } from '../art/kit.js';

export function draw(ctx, b, env = {}) {
  const W = (b.w || 3) * 16, H = (b.h || 2) * 16;
  const t = env.t || 0, winter = env.season === 3;
  const active = !!b.active;

  drawDeck(ctx, W, H, winter);
  for (const [x, y] of [[4, 4], [W - 4, 4], [4, H - 5.5], [W / 2, H - 5.5], [W - 4, H - 5.5]]) drawPost(ctx, x, y, winter);
  drawRopeCoil(ctx, W / 2 + 5.5, H - 6);
  sack(ctx, 5, 17, P.straw);
  sack(ctx, 9.5, 21, P.straw);
  drawBoltsWaiting(ctx, 19.5, 7, b.fill);
  drawCrane(ctx, 9, 10.5, t, active);
}

// The wharf: boards laid across, heavy edge beams, and the deck's south face standing proud.
function drawDeck(ctx, W, H, winter) {
  const x = 0.5, y = 1, w = W - 1, top = H - 5.5, face = 3;
  shadowBox(ctx, x, y, w, top + face, 3);
  box(ctx, x, y, w, top + face, P.woodDark, 1, 1);
  ctx.fillStyle = P.plank; ctx.fillRect(x + 0.6, y + 0.6, w - 1.2, top - 0.6);
  ctx.strokeStyle = P.plankDark; ctx.lineWidth = 0.6;
  for (let bx = x + 3.5; bx < x + w - 1; bx += 3.5) { ctx.beginPath(); ctx.moveTo(bx, y + 1); ctx.lineTo(bx, y + top); ctx.stroke(); }
  // board-end nails
  ctx.fillStyle = P.woodDark;
  for (let bx = x + 1.8; bx < x + w - 1; bx += 3.5) { ctx.fillRect(bx, y + 2, 0.6, 0.6); ctx.fillRect(bx, y + top - 2.2, 0.6, 0.6); }
  // the edge beams
  ctx.fillStyle = P.wood; ctx.fillRect(x + 0.6, y + 0.6, w - 1.2, 1.4); ctx.fillRect(x + 0.6, y + top - 1.4, w - 1.2, 1.4);
  ctx.fillStyle = P.plankLight; ctx.fillRect(x + 0.6, y + 0.6, w - 1.2, 0.6);
  line(ctx, x, y + top, x + w, y + top, P.ink, 1);
  // the front face: a beam on piles
  ctx.fillStyle = P.wood; ctx.fillRect(x + 0.5, y + top + 0.5, w - 1, face - 1);
  ctx.fillStyle = P.woodDark;
  for (let px = x + 7.5; px < x + w; px += 11) ctx.fillRect(px, y + top + 0.5, 1.6, face - 1);
  if (winter) {
    ctx.fillStyle = P.meadowLight[3];
    ctx.fillRect(x + 1, y + 1, 10, 1.6); ctx.fillRect(x + w - 14, y + top - 2, 12, 1.4); ctx.fillRect(x + 1, y + 1, 1.6, 7);
  }
}

// A mooring post: a squat timber bollard with an iron cap ring.
function drawPost(ctx, cx, cy, winter) {
  shadowDisc(ctx, cx, cy, 2.4, 1.8);
  box(ctx, cx - 2.2, cy - 1, 4.4, 3, P.woodDark, 1.4, 0.9);
  disc(ctx, cx, cy - 1, 2.2, P.wood, 0.9);
  ctx.strokeStyle = P.woodLight; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.arc(cx, cy - 1, 1.1, 0, 6.2832); ctx.stroke();
  if (winter) disc(ctx, cx - 0.3, cy - 1.4, 1.2, P.meadowLight[3], 0);
}

function drawRopeCoil(ctx, cx, cy) {
  oval(ctx, cx, cy, 2.8, 2, P.straw, 0.8);
  ctx.strokeStyle = P.strawDark; ctx.lineWidth = 0.6;
  ctx.beginPath(); ctx.ellipse(cx, cy, 1.7, 1.2, 0, 0, 6.2832); ctx.stroke();
  line(ctx, cx - 2.2, cy, cx - 5, cy + 0.5, P.strawDark, 0.8);
}

// The bolts for the barge, stood in a row, each its own bright colour.
function drawBoltsWaiting(ctx, x, y, fill) {
  const cols = [P.purple, P.red, P.blue, P.green, P.yellow, P.orange];
  const n = typeof fill === 'number' ? Math.max(1, Math.round(fill * cols.length)) : 5;
  // laid side by side like a raft, each with its rolled end showing to the south
  for (let i = 0; i < n; i++) {
    const bx = x + i * 4.5, c = cols[i];
    shadowBox(ctx, bx, y, 4.5, 10, 1.8);
    box(ctx, bx, y, 4.5, 10, c, 1.2, 0.8);
    ctx.globalAlpha = 0.45; ctx.fillStyle = P.linen; ctx.fillRect(bx + 0.9, y + 1, 1, 6.5); ctx.globalAlpha = 1;
    oval(ctx, bx + 2.25, y + 9, 2.1, 1.6, mix(c, P.linen, 0.3), 0.7);
    ctx.strokeStyle = mix(c, P.ink, 0.35); ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.arc(bx + 2.25, y + 9, 0.9, 0.5, 5.5); ctx.stroke();
  }
  // a cord round the lot
  line(ctx, x - 0.4, y + 4.5, x + n * 4.5 + 0.4, y + 4.5, P.straw, 0.8);
}

// The jib crane: a post, a long arm that swings when worked, and a rope with a load on the hook.
function drawCrane(ctx, px, py, t, active) {
  const a = active ? -0.55 + Math.sin(t * 0.9) * 0.55 : -0.25;
  const len = 13;
  const tx = px + Math.cos(a) * len, ty = py + Math.sin(a) * len * 0.75 - 3;
  // the load hanging from the jib tip
  const bob = active ? Math.sin(t * 2.2) * 0.6 : 0;
  shadowDisc(ctx, tx + 1.5, ty + 8, 2.2, 1.5);
  line(ctx, tx, ty, tx, ty + 5.5 + bob, P.ink, 0.7);
  oval(ctx, tx, ty + 7.2 + bob, 2.4, 2, P.straw, 0.9);
  line(ctx, tx - 1, ty + 5.6 + bob, tx + 1, ty + 5.3 + bob, P.ink, 0.6);
  // the post and the jib
  shadowDisc(ctx, px, py + 1, 2.8, 2.5);
  disc(ctx, px, py, 2.8, P.woodDark, 1);
  disc(ctx, px, py, 1.8, P.wood, 0);
  line(ctx, px, py - 1, tx, ty, P.ink, 3);
  line(ctx, px, py - 1, tx, ty, P.woodLight, 1.6);
  line(ctx, px, py - 1, px + Math.cos(a) * 5, py + Math.sin(a) * 3.75 - 1.5, P.ink, 0.6);
  disc(ctx, tx, ty, 1, P.iron, 0.6);
}
