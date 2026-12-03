// The hazel wood and the alum boulders. Trees are drawn every frame (about 300 at once), so each is a
// handful of batched fills: a drop shadow, an ink edge round the whole crown, a shaded crown, a lit
// crown and one highlight, swaying a little. Autumn turns them russet and gold; winter strips them to
// ink branches with snow.
import { P, TILE, hash, mix } from '../art/kit.js';

const TAU = Math.PI * 2;

// Crown blobs per variant, as [dx, dy, r] from the trunk foot (world px).
//  0 hazel clump: several low stems; 1 tall alder: a narrow column; 2 round oak; 3 small thorn.
const CROWNS = [
  [[-3.2, -4.2, 4.3], [3.2, -4.6, 4.1], [0, -7.6, 4.6]],
  [[0, -4, 3.9], [0.4, -8.4, 3.7], [-0.2, -12.2, 2.9]],
  [[-3.8, -7.4, 4.4], [3.6, -6, 4.6], [0, -8.2, 7]],
  [[-1.2, -3.8, 3.3], [2, -4.6, 2.8]],
];
const HEIGHT = [8, 14, 13, 6];

const autumnGold = mix(P.canopyLight[2], P.yellow, 0.55);
const autumnGoldDark = mix(P.canopy[2], P.yellow, 0.35);

function crownPath(ctx, crown, x, y, grow, ox, oy, scale) {
  ctx.beginPath();
  for (const [dx, dy, r] of crown) {
    const rr = r * scale + grow;
    if (rr <= 0) continue;
    ctx.moveTo(x + dx * scale + ox + rr, y + dy * scale + oy);
    ctx.arc(x + dx * scale + ox, y + dy * scale + oy, rr, 0, TAU);
  }
}

export function drawTree(ctx, tree, season = 0, env = {}) {
  const s = season | 0, v = (tree.v | 0) & 3;
  const x = tree.x * TILE, y = tree.y * TILE;
  const seed = Math.floor(tree.x * 13.7) * 31 + Math.floor(tree.y * 11.3);
  const scale = 1.1 + hash(seed, 1, 300) * 0.35;
  const sway = Math.sin((env.t || 0) * 1.1 + tree.x * 1.7 + tree.y * 0.9) * 0.55;
  const crown = CROWNS[v];

  // drop shadow to the south-east
  ctx.fillStyle = P.shadow;
  ctx.beginPath();
  const sr = (v === 2 ? 8 : v === 3 ? 4.5 : 6) * scale;
  ctx.ellipse(x + 3 + HEIGHT[v] * 0.25, y + 1, sr, sr * 0.55, 0, 0, TAU);
  ctx.fill();

  if (s === 3 && v !== 1) return drawBareTree(ctx, v, x, y, scale, sway, seed);

  // trunk foot
  ctx.fillStyle = P.trunk; ctx.fillRect(x - 0.9, y - 3, 1.8, 3.4);
  let mid = P.canopy[s], dark = P.canopyDark[s], light = P.canopyLight[s];
  if (s === 2 && hash(seed, 2, 300) > 0.5) { mid = autumnGold; dark = autumnGoldDark; light = mix(autumnGold, P.linen, 0.35); }
  if (s === 3) { mid = mix(P.canopyDark[1], P.canopy[3], 0.5); dark = P.canopyDark[1]; light = P.canopy[3]; } // the alder keeps a dark winter crown
  const sx = sway;
  ctx.fillStyle = P.ink; crownPath(ctx, crown, x, y, 0.9, sx + 0.2, 0.3, scale); ctx.fill();
  ctx.fillStyle = dark; crownPath(ctx, crown, x, y, 0, sx, 0, scale); ctx.fill();
  ctx.fillStyle = mid; crownPath(ctx, crown, x, y, -1.3, sx - 0.7, -0.9, scale); ctx.fill();
  ctx.fillStyle = light; crownPath(ctx, crown, x, y, -crown[crown.length - 1][2] * 0.55, sx - 1.6, -2, scale); ctx.fill();

  // hawthorn: blossom in spring, red haws in autumn; alder catkins in spring
  if (v === 3 && (s === 0 || s === 2)) {
    ctx.fillStyle = s === 0 ? P.linen : P.red;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const px = x + sx + (hash(seed, k, 301) - 0.5) * 7 * scale, py = y - 4.2 * scale + (hash(seed, k, 302) - 0.5) * 5 * scale;
      ctx.moveTo(px + 0.75, py); ctx.arc(px, py, 0.75, 0, TAU);
    }
    ctx.fill();
  }
  if (s === 3) {
    ctx.fillStyle = P.linen; crownPath(ctx, [crown[crown.length - 1]], x, y, -1.6, sx - 1, -2.2, scale); ctx.fill();
  }
}

function drawBareTree(ctx, v, x, y, scale, sway, seed) {
  const h = HEIGHT[v] * scale;
  // a faint twiggy haze where the crown was
  ctx.fillStyle = P.canopy[3]; ctx.globalAlpha = 0.32;
  crownPath(ctx, CROWNS[v], x, y, -0.5, sway, 0, scale); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = P.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway * 0.5, y - h * 0.55); ctx.stroke();
  ctx.lineWidth = 0.8; ctx.beginPath();
  const n = v === 0 ? 5 : 4;
  const tips = [];
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k - (n - 1) / 2) * 0.48 + (hash(seed, k, 310) - 0.5) * 0.3;
    const len = h * (0.55 + hash(seed, k, 311) * 0.35);
    const bx = x + sway * 0.5, by = y - h * (v === 0 ? 0.15 : 0.45);
    const tx = bx + Math.cos(a) * len + sway, ty = by + Math.sin(a) * len;
    ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + Math.cos(a) * len * 0.3, by + Math.sin(a) * len * 0.7, tx, ty);
    tips.push(tx, ty);
  }
  ctx.stroke();
  ctx.fillStyle = P.linen; ctx.beginPath();
  for (let k = 0; k < tips.length; k += 2) { ctx.moveTo(tips[k] + 1.4, tips[k + 1] + 0.6); ctx.ellipse(tips[k], tips[k + 1] + 0.6, 1.4, 0.8, 0, 0, TAU); }
  ctx.fill();
}

// An alum-shale boulder: a pale faceted stone, lit from the north-west, snow-capped in winter.
//  0 round boulder, 1 flat slab, 2 a pair of stones, 3 a tilted shard.
const STONES = [
  [[[-4, 1], [-3, -3], [1, -4.5], [4.5, -2], [4, 2], [0, 3]]],
  [[[-6, 1], [-5, -2], [3, -3], [6, -1], [5, 2], [-2, 2.5]]],
  [[[-5, 1], [-4, -2], [-1, -3], [1, 0], [-1, 2]], [[1, 2], [2, -1], [5, -1.5], [6, 1.5], [4, 3]]],
  [[[-3, 2], [-2.5, -2], [0, -6], [2.5, -3], [3, 2]]],
];

export function drawRock(ctx, rock, season = 0) {
  const x = rock.x * TILE, y = rock.y * TILE, v = (rock.v | 0) & 3;
  const seed = Math.floor(rock.x * 17) * 13 + Math.floor(rock.y * 19);
  const sc = 1.15 + hash(seed, 1, 320) * 0.4;
  for (const poly of STONES[v]) {
    const pts = poly.map(([px, py]) => [x + px * sc, y + py * sc]);
    ctx.fillStyle = P.shadow; ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px + 1.6, py + 2) : ctx.moveTo(px + 1.6, py + 2)));
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = P.rockDark; ctx.fill();
    ctx.strokeStyle = P.ink; ctx.lineWidth = 0.8; ctx.lineJoin = 'round'; ctx.stroke();
    // the body, then the lit north-west top: the same outline shrunk toward the light
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const facet = (k, ox, oy, col) => {
      ctx.fillStyle = col; ctx.beginPath();
      pts.forEach(([px, py], i) => { const qx = cx + (px - cx) * k + ox, qy = cy + (py - cy) * k + oy; i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); });
      ctx.closePath(); ctx.fill();
    };
    facet(0.8, -0.6 * sc, -0.8 * sc, season === 3 ? mix(P.rock, P.meadowLight[3], 0.4) : P.rock);
    facet(0.42, -1.3 * sc, -1.5 * sc, season === 3 ? P.meadowLight[3] : P.rockLight);
  }
  if (hash(seed, 2, 320) > 0.6) { ctx.fillStyle = P.waterLight; ctx.fillRect(x - 1, y - 1.5, 1.4, 1.4); }
}
