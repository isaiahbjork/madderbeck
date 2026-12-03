// The two things that lie across the beck: a plank footbridge, and the night sluice, a timber gate
// that holds the day's colour back and lets it go while Netherby sleeps. Footprint is 1x3 tiles when
// the span runs north-south (b.h > b.w), 3x1 when it runs east-west. Each is drawn in a local frame
// where the span runs along +x (local -y is downstream for a west-to-east beck), then turned to fit.
import { P, TILE, hash, box, line, shadowBox } from '../art/kit.js';

const TAU = Math.PI * 2;

function spanOf(b) {
  const ns = (b.h || 3) > (b.w || 1);
  return { ns, L: (ns ? (b.h || 3) : (b.w || 3)) * TILE };
}

function inSpanFrame(ctx, ns, paint) {
  ctx.save();
  if (ns) { ctx.translate(TILE, 0); ctx.rotate(Math.PI / 2); }
  paint(ctx);
  ctx.restore();
}

export function drawBridge(ctx, b, env = {}) {
  const { ns, L } = spanOf(b);
  // the cast shadow, in world space so it always falls south-east
  if (ns) shadowBox(ctx, 3, 2, 10, L - 4, 3.5); else shadowBox(ctx, 2, 3, L - 4, 10, 3.5);
  inSpanFrame(ctx, ns, (c) => {
    // stone abutments on each bank
    for (const x of [0, L - 7]) {
      box(c, x, 1, 7, 14, P.flag, 1.5, 1);
      line(c, x + 3.5, 1, x + 3.5, 15, P.flagDark, 0.6); line(c, x, 8, x + 7, 8, P.flagDark, 0.6);
    }
    // the deck: planks laid across the span
    box(c, 4, 3.5, L - 8, 9, P.plank, 1, 1);
    c.strokeStyle = P.plankDark; c.lineWidth = 0.6; c.beginPath();
    for (let x = 6.5; x < L - 5; x += 2.6) { c.moveTo(x, 3.8); c.lineTo(x + (hash(x | 0, 1, 700) - 0.5) * 0.4, 12.2); }
    c.stroke();
    c.fillStyle = P.plankLight; c.fillRect(4.5, 4.2, L - 9, 1);
    // handrails on posts
    for (const y of [3.4, 12.6]) {
      line(c, 4, y, L - 4, y, P.ink, 2.2);
      line(c, 4, y, L - 4, y, P.woodLight, 1);
      for (let x = 5; x <= L - 5; x += (L - 10) / 4) box(c, x - 1.2, y - 1.2, 2.4, 2.4, P.woodDark, 0.5, 0.7);
    }
  });
}

// b.active = the gate is down and the colour is held; otherwise it is wound up and the beck runs free.
export function drawSluice(ctx, b, env = {}) {
  const shut = !!b.active, t = env.t || 0;
  const { ns, L } = spanOf(b);
  if (ns) shadowBox(ctx, 1.5, 1, 13, L - 2, 3.5); else shadowBox(ctx, 1, 1.5, L - 2, 13, 3.5);
  inSpanFrame(ctx, ns, (c) => {
    if (shut) {
      // held water stands deep and still on the upstream face
      c.fillStyle = P.ink; c.globalAlpha = 0.22; c.fillRect(8, 13.5, L - 16, 3); c.globalAlpha = 1;
    } else {
      // white water racing through the open gate, downstream
      c.strokeStyle = P.linen; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath();
      for (let k = 0; k < 8; k++) {
        const x = 9 + k * (L - 18) / 7, ph = (t * 1.6 + hash(k, 1, 710)) % 1;
        c.globalAlpha = 1;
        c.moveTo(x, 1 - ph * 2.4); c.lineTo(x + 0.4, -1.4 - ph * 2.4);
      }
      c.stroke();
    }
    // stone piers on each bank
    for (const x of [0, L - 8]) {
      box(c, x, 0.5, 8, 15, P.flag, 1.5, 1);
      line(c, x, 6, x + 8, 6, P.flagDark, 0.6); line(c, x + 4, 0.5, x + 4, 6, P.flagDark, 0.6);
    }
    // the gate: heavy boards banded with iron, down across the channel or wound up out of it
    const gy = shut ? 1.5 : 1.5, gh = shut ? 7.5 : 3.2;
    if (!shut) { c.fillStyle = P.waterLight; c.globalAlpha = 0.9; c.fillRect(8, gy + gh, L - 16, 7.5 - gh + 1.5); c.globalAlpha = 1; }
    box(c, 7, gy, L - 14, gh, shut ? P.woodDark : P.wood, 0.6, 1.1);
    c.strokeStyle = shut ? P.wood : P.woodLight; c.lineWidth = 0.7; c.beginPath();
    for (let x = 10; x < L - 8; x += 3.2) { c.moveTo(x, gy + 0.6); c.lineTo(x, gy + gh - 0.6); }
    c.stroke();
    line(c, 7.5, gy + gh * 0.5, L - 7.5, gy + gh * 0.5, P.iron, 1);
    // the walkway the keeper stands on
    box(c, 3, 9.6, L - 6, 5, P.plank, 0.8, 1);
    c.strokeStyle = P.plankDark; c.lineWidth = 0.5; c.beginPath();
    for (let x = 5.5; x < L - 3; x += 2.6) { c.moveTo(x, 9.9); c.lineTo(x, 14.3); }
    c.stroke();
    // a windlass on each pier: a drum and spokes, turned to the gate's height
    const turn = (shut ? 0 : 0.8) + (b.work || 0) * 2;
    for (const wx of [4, L - 4]) windlass(c, wx, 3.4, turn);
    // the chains down to the gate
    c.strokeStyle = P.iron; c.lineWidth = 0.7; c.setLineDash([0.9, 0.6]);
    c.beginPath(); c.moveTo(6.5, 3.4); c.lineTo(9, gy + 1); c.moveTo(L - 6.5, 3.4); c.lineTo(L - 9, gy + 1); c.stroke();
    c.setLineDash([]);
  });
}

function windlass(c, x, y, a) {
  c.fillStyle = P.shadow; c.beginPath(); c.arc(x + 1, y + 1.3, 3.6, 0, TAU); c.fill();
  c.fillStyle = P.woodLight; c.strokeStyle = P.ink; c.lineWidth = 0.8;
  c.beginPath(); c.arc(x, y, 2.4, 0, TAU); c.fill(); c.stroke();
  for (let k = 0; k < 4; k++) {
    const s = a + k * Math.PI / 2;
    line(c, x, y, x + Math.cos(s) * 4, y + Math.sin(s) * 4, P.ink, 1.3);
    line(c, x, y, x + Math.cos(s) * 3.8, y + Math.sin(s) * 3.8, P.woodLight, 0.6);
  }
  c.fillStyle = P.iron; c.beginPath(); c.arc(x, y, 0.9, 0, TAU); c.fill();
}
