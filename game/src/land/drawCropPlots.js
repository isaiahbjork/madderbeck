// The tilled plots: barley, kale and the three dye crops. Each is a crisp bed with a low edging and
// furrows, the crop standing in rows by how far it has grown, and a stake with a rag of the crop's
// colour at the corner. Different at a glance: barley goes green to GOLD, kale is blue-green
// rosettes, madder low whorls with RED stems (red roots lifted when ripe), woad blue-green with
// YELLOW heads, weld tall yellow-green spikes.
import { P, TILE, hash, mix, rr, shadowBox, line } from '../art/kit.js';

const TAU = Math.PI * 2;

const LOOK = {
  grainplot:  { edge: 'wattle', rag: P.straw,  plant: barley, step: 2.6 },
  kaleyard:   { edge: 'wattle', rag: P.green,  plant: kale,   step: 7.5 },
  madderplot: { edge: 'stone',  rag: P.red,    plant: madder, step: 6.5 },
  woadplot:   { edge: 'stone',  rag: P.blue,   plant: woad,   step: 7 },
  weldplot:   { edge: 'stone',  rag: P.yellow, plant: weld,   step: 4.2 },
};

const kaleDark = mix(P.canopyDark[1], P.blue, 0.3), kaleMid = mix(P.canopy[1], P.blue, 0.22), kaleLight = mix(P.canopyLight[1], P.waterLight, 0.35);
const woadDark = mix(P.canopyDark[1], P.blue, 0.45), woadMid = mix(P.canopy[1], P.blue, 0.35);
const weldStem = mix(P.canopy[0], P.yellow, 0.35), weldHead = mix(P.canopyLight[0], P.yellow, 0.7);
const barleyGreen = P.canopy[0], barleyGold = P.straw;
const madderRoot = mix(P.red, P.soilDark, 0.25);

export function drawPlot(ctx, b, env = {}) {
  const look = LOOK[b.id] || LOOK.grainplot;
  const W = (b.w || 3) * TILE, H = (b.h || 3) * TILE;
  const crop = b.crop || { stage: 0, ripe: false, tired: 0 };
  const season = env.season | 0, t = env.t || 0;
  const stage = crop.ripe ? 1 : Math.max(0, Math.min(1, crop.stage || 0));
  const tired = Math.max(0, Math.min(2, crop.tired || 0));

  // bed and edging
  shadowBox(ctx, 1, 1, W - 2, H - 2, 2.5);
  const soil = mix(P.soil, P.linenDark, tired * 0.22);
  const soilDark = mix(P.soilDark, P.soil, tired * 0.3), soilLight = mix(P.soilLight, P.linenDark, tired * 0.3);
  rr(ctx, 1.5, 1.5, W - 3, H - 3, 3);
  ctx.fillStyle = soil; ctx.fill();
  if (look.edge === 'wattle') drawWattle(ctx, W, H);
  else drawKerb(ctx, W, H);

  // furrows: a lit ridge and a dark trough per row
  const top = 6, bottom = H - 5;
  const rows = Math.max(2, Math.round((bottom - top) / 6.5));
  const gap = (bottom - top) / rows;
  for (let r = 0; r < rows; r++) {
    const ry = top + gap * (r + 0.5);
    ctx.fillStyle = soilLight; ctx.fillRect(4.5, ry - 1.8, W - 9, 1.6);
    ctx.fillStyle = soilDark; ctx.fillRect(4.5, ry + 1.2, W - 9, 1);
    if (season === 3) { ctx.fillStyle = P.meadowLight[3]; ctx.globalAlpha = 0.92; ctx.fillRect(4.5, ry + 1.4, W - 9, 2.2); ctx.globalAlpha = 1; }
  }

  // the crop, row by row, back to front
  if (stage > 0.04) {
    for (let r = 0; r < rows; r++) {
      const ry = top + gap * (r + 0.5) + 0.6;
      look.plant(ctx, r, ry, W, stage, crop.ripe, look.step, t, season);
    }
  }
  if (b.id === 'madderplot' && crop.ripe) liftMadderRoots(ctx, rows, top, gap, W);

  // the stake and its rag at the north-west corner
  line(ctx, 3.2, 4.5, 3.2, -3.5, P.woodDark, 1.2);
  const flap = Math.sin(t * 3 + (b.x || 0) * 1.3 + (b.y || 0) * 0.7) * 0.8;
  ctx.beginPath(); ctx.moveTo(3.6, -3.5); ctx.lineTo(9.5, -2.4 + flap); ctx.lineTo(3.6, 0.2); ctx.closePath();
  ctx.fillStyle = look.rag; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.7; ctx.stroke();
}

function drawWattle(ctx, W, H) {
  rr(ctx, 1.5, 1.5, W - 3, H - 3, 3);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3.4; ctx.stroke();
  ctx.strokeStyle = P.woodLight; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = P.woodDark; ctx.lineWidth = 0.8; ctx.setLineDash([1.6, 1.4]); ctx.stroke(); ctx.setLineDash([]);
  // stakes
  ctx.fillStyle = P.woodDark;
  for (let x = 5; x < W - 3; x += 8) { ctx.fillRect(x, 0.6, 1.4, 1.8); ctx.fillRect(x, H - 2.4, 1.4, 1.8); }
  for (let y = 7; y < H - 5; y += 8) { ctx.fillRect(0.6, y, 1.8, 1.4); ctx.fillRect(W - 2.4, y, 1.8, 1.4); }
}

function drawKerb(ctx, W, H) {
  rr(ctx, 1.5, 1.5, W - 3, H - 3, 3);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 3.6; ctx.stroke();
  ctx.strokeStyle = P.flag; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = P.flagDark; ctx.lineWidth = 2.2; ctx.setLineDash([0.8, 4.2]); ctx.stroke(); ctx.setLineDash([]);
}

// Barley: a band of blades per row, green to gold, with ears once it heads.
function barley(ctx, r, ry, W, s, ripe, step, t, season) {
  const gold = s < 0.55 ? 0 : (s - 0.55) / 0.45;
  const col = ripe ? barleyGold : mix(barleyGreen, barleyGold, gold * 0.9);
  const dark = ripe ? P.strawDark : mix(P.canopyDark[0], P.strawDark, gold);
  const h = 1.2 + s * 4.6;
  const sway = Math.sin(t * 1.6 + r * 0.8) * 0.4 * s;
  // the row's body
  ctx.fillStyle = dark; rr(ctx, 4.5, ry - h + 0.6, W - 9, h + 0.8, Math.min(1.5, h / 2)); ctx.fill();
  ctx.fillStyle = col; rr(ctx, 4.5, ry - h - 0.2, W - 9, h, Math.min(1.5, h / 2)); ctx.fill();
  // blades
  ctx.strokeStyle = s > 0.55 ? mix(col, P.linen, 0.35) : P.canopyLight[0]; ctx.lineWidth = 0.6; ctx.beginPath();
  for (let x = 5.5; x < W - 5; x += step) {
    const lean = (hash(x | 0, r, 400) - 0.5) * 1.2 + sway;
    ctx.moveTo(x, ry); ctx.lineTo(x + lean, ry - h - 0.6);
  }
  ctx.stroke();
  if (s > 0.5) {
    ctx.fillStyle = ripe ? mix(P.yellow, P.straw, 0.3) : mix(P.canopyLight[0], P.straw, gold);
    ctx.beginPath();
    for (let x = 5.5; x < W - 5; x += step * 1.4) {
      const lean = (hash(x | 0, r, 400) - 0.5) * 1.2 + sway;
      ctx.moveTo(x + lean + 0.8, ry - h - 0.8); ctx.ellipse(x + lean, ry - h - 0.8, 0.8, 1.4, 0.2, 0, TAU);
    }
    ctx.fill();
  }
}

// Kale: blue-green rosettes, a cabbage-y heart; it stands in frost with snow on its leaves.
function kale(ctx, r, ry, W, s, ripe, step, t, season) {
  const rad = 0.9 + s * 2.9;
  const off = (r % 2) * step * 0.5;
  for (let x = 6 + off; x < W - 5; x += step) {
    const y = ry - rad * 0.4;
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(x + 0.3, y + 0.4, rad + 0.7, 0, TAU); ctx.fill();
    ctx.fillStyle = kaleDark; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();
    ctx.fillStyle = kaleMid; ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const a = k * 1.57 + hash(x | 0, r, 410) * 2;
      ctx.moveTo(x + Math.cos(a) * rad * 0.45 + rad * 0.45, y + Math.sin(a) * rad * 0.45);
      ctx.arc(x + Math.cos(a) * rad * 0.45, y + Math.sin(a) * rad * 0.45, rad * 0.45, 0, TAU);
    }
    ctx.fill();
    ctx.fillStyle = season === 3 ? P.linen : kaleLight; ctx.beginPath(); ctx.arc(x - rad * 0.25, y - rad * 0.3, rad * 0.32, 0, TAU); ctx.fill();
  }
}

// Madder: low green whorls of narrow leaves on red stems; a red flush under each plant.
function madder(ctx, r, ry, W, s, ripe, step, t, season) {
  const rad = 1 + s * 2.8;
  const off = (r % 2) * step * 0.5;
  ctx.fillStyle = P.red; ctx.globalAlpha = 0.28 + s * 0.2; ctx.beginPath();
  for (let x = 6 + off; x < W - 6; x += step) { ctx.moveTo(x + rad + 0.6, ry - 0.8); ctx.ellipse(x, ry - 0.8, rad + 0.6, (rad + 0.6) * 0.6, 0, 0, TAU); }
  ctx.fill(); ctx.globalAlpha = 1;
  // red stems
  ctx.strokeStyle = P.red; ctx.lineWidth = 0.9; ctx.lineCap = 'round'; ctx.beginPath();
  for (let x = 6 + off; x < W - 6; x += step) {
    ctx.moveTo(x - rad * 0.6, ry - 0.2); ctx.lineTo(x + rad * 0.5, ry - rad * 0.9);
    ctx.moveTo(x + rad * 0.5, ry); ctx.lineTo(x - rad * 0.4, ry - rad * 0.8);
  }
  ctx.stroke();
  // whorls: six narrow leaves round each node
  for (const [col, lw, oy] of [[P.canopyDark[0], 1.4, 0.3], [P.canopy[0], 0.9, -0.2]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    for (let x = 6 + off; x < W - 6; x += step) {
      const cy = ry - rad * 0.55 + oy;
      for (let k = 0; k < 6; k++) {
        const a = k * 1.047 + hash(x | 0, r, 420);
        ctx.moveTo(x + Math.cos(a) * 0.6, cy + Math.sin(a) * 0.5); ctx.lineTo(x + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.75);
      }
    }
    ctx.stroke();
  }
  ctx.fillStyle = P.red; ctx.beginPath();
  for (let x = 6 + off; x < W - 6; x += step) { const cy = ry - rad * 0.55; ctx.moveTo(x + 0.8, cy); ctx.arc(x, cy, 0.8, 0, TAU); }
  ctx.fill();
}

// When the madder is ripe the long red roots are lifted and laid at the row ends.
function liftMadderRoots(ctx, rows, top, gap, W) {
  ctx.lineCap = 'round';
  for (let r = 0; r < rows; r++) {
    const ry = top + gap * (r + 0.5);
    for (const x0 of [3.5, W - 3.5]) {
      const dir = x0 < W / 2 ? 1 : -1;
      ctx.strokeStyle = P.ink; ctx.lineWidth = 2.2; ctx.beginPath();
      for (let k = 0; k < 3; k++) { ctx.moveTo(x0, ry - 1 + k); ctx.quadraticCurveTo(x0 + dir * 2.5, ry - 2.5 + k * 1.5, x0 + dir * (4 + k), ry + k * 0.8); }
      ctx.stroke();
      ctx.strokeStyle = madderRoot; ctx.lineWidth = 1.3; ctx.stroke();
      ctx.strokeStyle = P.red; ctx.lineWidth = 0.6; ctx.stroke();
    }
  }
}

// Woad: blue-green rosettes of lance leaves, then a crown of small yellow flowers.
function woad(ctx, r, ry, W, s, ripe, step, t, season) {
  const rad = 1 + s * 3.1;
  const off = (r % 2) * step * 0.5;
  for (const [col, grow, ox, oy] of [[P.ink, 0.6, 0.3, 0.4], [woadDark, 0, 0, 0], [woadMid, -0.7, -0.4, -0.5]]) {
    ctx.fillStyle = col; ctx.beginPath();
    for (let x = 6 + off; x < W - 6; x += step) {
      const cy = ry - rad * 0.45;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.2566 + hash(x | 0, r, 430);
        const lx = x + Math.cos(a) * rad * 0.5 + ox, ly = cy + Math.sin(a) * rad * 0.4 + oy;
        const len = rad * 0.62 + grow, wid = rad * 0.28 + grow * 0.6;
        if (len <= 0 || wid <= 0) continue;
        ctx.moveTo(lx + Math.cos(a) * len, ly + Math.sin(a) * len); ctx.ellipse(lx, ly, len, wid, a, 0, TAU);
      }
    }
    ctx.fill();
  }
  if (s > 0.55) {
    const f = ripe ? 1 : (s - 0.55) / 0.45;
    for (const [col, rad2, oy] of [[P.strawDark, 0.8 + f * 0.7, 0.4], [P.yellow, 0.6 + f * 0.6, 0], [mix(P.yellow, P.linen, 0.5), 0.3 + f * 0.3, -0.5]]) {
      ctx.fillStyle = col; ctx.beginPath();
      for (let x = 6 + off; x < W - 6; x += step) {
        const cy = ry - rad - 1 - f * 1.5 + oy;
        for (let k = 0; k < 3; k++) {
          const px = x + (k - 1) * 1.3, py = cy + (k === 1 ? -0.9 : 0);
          ctx.moveTo(px + rad2, py); ctx.arc(px, py, rad2 * (k === 1 ? 1 : 0.8), 0, TAU);
        }
      }
      ctx.fill();
    }
  }
}

// Weld: tall spikes, yellow-green stems with yellow flower spires leaning in the breeze.
function weld(ctx, r, ry, W, s, ripe, step, t, season) {
  const h = 1.5 + s * 8.5;
  const off = (r % 2) * step * 0.5;
  ctx.lineCap = 'round';
  const lean = (x) => Math.sin(t * 1.8 + x * 0.4 + r) * 0.35 * s + (hash(x | 0, r, 440) - 0.5) * 0.8;
  // shadow, stem, spire
  ctx.strokeStyle = P.shadow; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = 5.5 + off; x < W - 5; x += step) { ctx.moveTo(x + 0.6, ry + 0.4); ctx.lineTo(x + 1.6 + h * 0.3, ry - h * 0.15); }
  ctx.stroke();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.1; ctx.beginPath();
  for (let x = 5.5 + off; x < W - 5; x += step) { ctx.moveTo(x, ry); ctx.lineTo(x + lean(x), ry - h); }
  ctx.stroke();
  ctx.strokeStyle = weldStem; ctx.lineWidth = 1.2; ctx.stroke();
  if (s > 0.35) {
    const f = ripe ? 1 : (s - 0.35) / 0.65;
    ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let x = 5.5 + off; x < W - 5; x += step) { const l = lean(x); ctx.moveTo(x + l * 0.6, ry - h * (1 - 0.5 * f)); ctx.lineTo(x + l, ry - h); }
    ctx.stroke();
    ctx.strokeStyle = weldHead; ctx.lineWidth = 1.7; ctx.stroke();
    ctx.strokeStyle = mix(P.yellow, P.linen, 0.4); ctx.lineWidth = 0.6; ctx.stroke();
  }
  // a basal tuft
  ctx.fillStyle = P.canopy[0]; ctx.beginPath();
  for (let x = 5.5 + off; x < W - 5; x += step) { ctx.moveTo(x + 1.3, ry); ctx.ellipse(x, ry, 1.3, 0.8, 0, 0, TAU); }
  ctx.fill();
}
