// The valley floor for one season, painted once and cached by the lead: meadow, hazel-wood litter,
// the pale alum outcrops, the sandy banks that hug the beck, its bed, and the limestone tracks.
// Tiles never show as a grid: every patch is laid as overlapping round dabs, so edges come out soft.
// The water itself and the trees are drawn every frame by their own files.
import { P, TILE, hash, mix } from '../art/kit.js';
import { T } from '../world/tiles.js';
import { traceTheBeck, beckLine, BECK_HALF, BANK_REACH } from './followTheBeck.js';

const TAU = Math.PI * 2;

export function drawGround(ctx, world, season = 0) {
  const s = Math.max(0, Math.min(3, season | 0));
  ctx.save();
  ctx.fillStyle = P.meadow[s];
  ctx.fillRect(0, 0, world.W * TILE, world.H * TILE);
  washTheMeadow(ctx, world, s);
  layWoodLitter(ctx, world, s);
  raiseAlumRock(ctx, world, s);
  shelveTheBanks(ctx, world, s);
  wearThePaths(ctx, world, s);
  sowMeadowDetail(ctx, world, s);
  ctx.restore();
}

const tileOf = (world, x, y) => (x < 0 || y < 0 || x >= world.W || y >= world.H) ? -1 : world.tiles[y * world.W + x];
const tileAtPx = (world, px, py) => tileOf(world, Math.floor(px / TILE), Math.floor(py / TILE));

function blob(ctx, x, y, r) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
function roundSquare(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function ellipseDab(ctx, x, y, rx, ry, rot) { ctx.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot)); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }

// Broad soft light and shade so the grass reads painted, not flat.
function washTheMeadow(ctx, world, s) {
  const W = world.W * TILE, H = world.H * TILE;
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? P.meadowLight[s] : P.meadowDab[s];
    ctx.globalAlpha = pass ? 0.38 : 0.3;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = hash(i, 1, 501 + pass) * W, y = hash(i, 2, 501 + pass) * H, r = 16 + hash(i, 3, 501 + pass) * 34;
      ellipseDab(ctx, x, y, r, r * 0.62, hash(i, 4, 501 + pass) * 0.8 - 0.4);
    }
    ctx.fill();
  }
  // small dabs, one layer per colour
  for (let pass = 0; pass < 2; pass++) {
    ctx.fillStyle = pass ? P.meadowLight[s] : P.meadowDab[s];
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
      if (tileOf(world, x, y) !== T.MEADOW) continue;
      for (let k = 0; k < 3; k++) {
        const h = hash(x * 3 + k, y, 60 + pass);
        if (h < 0.35) continue;
        const dx = x * TILE + hash(x, y * 3 + k, 62 + pass) * TILE, dy = y * TILE + hash(x * 7 + k, y, 64 + pass) * TILE;
        ellipseDab(ctx, dx, dy, 1.6 + h * 2.4, 1 + h * 1.2, 0);
      }
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Dark leaf litter under the hazel, with a soft fringe where it meets the grass.
function layWoodLitter(ctx, world, s) {
  const litter = s === 3 ? mix(P.meadow[3], P.canopyDark[3], 0.22) : mix(P.meadowDab[s], P.canopyDark[s], 0.42);
  const fringe = mix(P.meadow[s], litter, 0.45);
  const tiles = [];
  for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) if (tileOf(world, x, y) === T.WOOD) tiles.push([x, y]);
  for (const [col, r0] of [[fringe, 13.5], [litter, 11.2]]) {
    ctx.fillStyle = col; ctx.beginPath();
    for (const [x, y] of tiles) blob(ctx, x * TILE + 8 + (hash(x, y, 70) - 0.5) * 3, y * TILE + 8 + (hash(x, y, 71) - 0.5) * 3, r0 + hash(x, y, 72) * 2.5);
    ctx.fill();
  }
  // litter: dead leaves, twigs, a few moss cushions
  const cols = s === 3 ? [P.canopyDark[3], P.meadowLight[3]] : [P.canopyDark[s], P.trunk, P.canopyLight[s]];
  cols.forEach((c, ci) => {
    ctx.fillStyle = c; ctx.globalAlpha = 0.4; ctx.beginPath();
    for (const [x, y] of tiles) for (let k = 0; k < 4; k++) {
      const h = hash(x * 4 + k, y, 80 + ci);
      if (h < 0.4) continue;
      ellipseDab(ctx, x * TILE + hash(x, y * 4 + k, 82 + ci) * TILE, y * TILE + hash(x * 9 + k, y, 84 + ci) * TILE, 1.2 + h * 1.4, 0.8 + h * 0.6, h * 6);
    }
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

// Pale alum shale stepping up in terraces, ink-edged, cracked, with blue-white glints of alum.
function raiseAlumRock(ctx, world, s) {
  const isRock = (x, y) => tileOf(world, x, y) === T.ROCK;
  const tiles = [];
  for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
    if (!isRock(x, y)) continue;
    let ring1 = true, ring2 = true;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const r = isRock(x + i, y + j);
      if (!r && Math.abs(i) <= 1 && Math.abs(j) <= 1) ring1 = false;
      if (!r && Math.abs(i) + Math.abs(j) <= 3) ring2 = false;
    }
    tiles.push({ x, y, cx: x * TILE + 8, cy: y * TILE + 8, lv: ring2 ? 3 : ring1 ? 2 : 1, j: hash(x, y, 90) });
  }
  if (!tiles.length) return;
  // each terrace is a union of softened blocks, so the outcrop steps up in shelves
  const slabs = (lv, grow, ox, oy) => {
    ctx.beginPath();
    for (const t of tiles) {
      if (t.lv < lv) continue;
      const g = grow + t.j * 1.4, x = t.x * TILE - g + ox + (t.j - 0.5) * 3, y = t.y * TILE - g + oy + (hash(t.x, t.y, 108) - 0.5) * 3;
      roundSquare(ctx, x, y, TILE + 2 * g, TILE + 2 * g, Math.max(1, 3.5 + g * 0.4));
    }
  };
  const layer = (lv, col, grow, ox, oy, alpha = 1) => { ctx.fillStyle = col; ctx.globalAlpha = alpha; slabs(lv, grow, ox, oy); ctx.fill(); ctx.globalAlpha = 1; };
  const top = s === 3 ? mix(P.rock, P.meadowLight[3], 0.5) : P.rock;
  const topLight = s === 3 ? P.meadowLight[3] : P.rockLight;
  layer(1, P.ink, 2.6, 1, 2.2, 0.8);
  layer(1, P.rockDark, 1.8, 0.8, 2);
  layer(1, top, 1.4, -0.4, -0.6);
  // shale beds: long thin strata running across the outcrop, each with a lit lip above it
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const t of tiles) { x0 = Math.min(x0, t.x); y0 = Math.min(y0, t.y); x1 = Math.max(x1, t.x + 1); y1 = Math.max(y1, t.y + 1); }
  ctx.save();
  slabs(1, 1.4, -0.4, -0.6); ctx.clip();
  ctx.lineCap = 'round';
  for (const [col, lw, dy] of [[P.rockDark, 0.9, 0], [topLight, 0.7, -1]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    for (let y = y0 * TILE + 2, row = 0; y < y1 * TILE; y += 4.6, row++) {
      let pen = false;
      for (let x = x0 * TILE - 4; x < x1 * TILE + 4; x += 3) {
        const on = hash(Math.floor(x / 9), row, 91) > 0.25;
        const yy = y + dy + Math.sin(x * 0.09 + row) * 0.9;
        if (on && !pen) { ctx.moveTo(x, yy); pen = true; } else if (on) ctx.lineTo(x, yy); else pen = false;
      }
    }
    ctx.stroke();
  }
  // joints: short vertical cracks between the beds
  ctx.strokeStyle = P.ink; ctx.globalAlpha = 0.35; ctx.lineWidth = 0.6; ctx.beginPath();
  for (const t of tiles) for (let k = 0; k < 2; k++) {
    const cx = t.x * TILE + hash(t.x, t.y + k, 94) * 16, cy = t.y * TILE + 2 + Math.floor(hash(t.x + k, t.y, 95) * 3) * 4.6;
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 0.6, cy + 4);
  }
  ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  // raised shelves inside the outcrop: irregular angular slabs, never on a grid
  const shelves = tiles.filter((t) => t.lv >= 2 && hash(t.x, t.y, 97) > 0.4).map((t) => ({
    cx: t.cx + (hash(t.x, t.y, 98) - 0.5) * 7, cy: t.cy + (hash(t.x, t.y, 104) - 0.5) * 7,
    r: 9 + hash(t.x, t.y, 105) * 6, lv: t.lv, seed: t.x * 31 + t.y,
  }));
  const shelf = (minLv, k, grow, ox, oy, col, alpha = 1) => {
    ctx.fillStyle = col; ctx.globalAlpha = alpha; ctx.beginPath();
    for (const sh of shelves) {
      if (sh.lv < minLv) continue;
      for (let v = 0; v < 7; v++) {
        const a = (v / 7) * TAU + hash(sh.seed, v, 106) * 0.5, r = (sh.r * k + grow) * (0.72 + hash(sh.seed, v, 107) * 0.36);
        const px = sh.cx + ox + Math.cos(a) * r, py = sh.cy + oy + Math.sin(a) * r * 0.8;
        v ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath();
    }
    ctx.fill(); ctx.globalAlpha = 1;
  };
  shelf(2, 1, 0.9, 0.9, 1.8, P.ink, 0.5);
  shelf(2, 1, 0, 0.7, 1.6, P.rockDark);
  shelf(2, 1, -0.8, -0.6, -0.7, mix(top, topLight, 0.5));
  shelf(3, 0.55, 0, 0.5, 1.2, P.rockDark);
  shelf(3, 0.55, -0.8, -0.7, -0.9, topLight);
  // alum glints
  for (const t of tiles) {
    if (hash(t.x, t.y, 99) < 0.55) continue;
    const gx = t.cx - 4 + hash(t.x, t.y, 100) * 8, gy = t.cy - 4 + hash(t.x, t.y, 101) * 8, g = 1.2 + hash(t.x, t.y, 102);
    ctx.fillStyle = P.waterLight; ctx.beginPath();
    ctx.moveTo(gx, gy - g * 1.4); ctx.lineTo(gx + g, gy); ctx.lineTo(gx, gy + g * 1.4); ctx.lineTo(gx - g, gy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = P.linen; ctx.fillRect(gx - 0.4, gy - 0.6, 0.8, 0.8);
  }
  if (s === 3) {
    ctx.fillStyle = P.meadowLight[3]; ctx.beginPath();
    for (const t of tiles) if (hash(t.x, t.y, 103) > 0.4) ellipseDab(ctx, t.cx - 2, t.cy - 3, 4 + t.j * 2, 2, 0);
    ctx.fill();
  }
}

// The sandy shelving bank, its damp margin and the bed under the water, laid along the centre line,
// then a ragged grass edge, pebbles and reed tufts so it hugs the water and never looks ruled.
function shelveTheBanks(ctx, world, s) {
  const reaches = world.reaches;
  if (!reaches?.length) return;
  const g = beckLine(reaches);
  const bank = mix(P.bank[s], P.linen, 0.22);
  const stroke = (col, lw, alpha = 1) => {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.globalAlpha = alpha;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); traceTheBeck(ctx, reaches, 0); ctx.stroke(); ctx.globalAlpha = 1;
  };
  stroke(mix(P.meadowDab[s], P.canopyDark[s], 0.35), BANK_REACH * 2 + 3, 0.85);
  stroke(bank, BANK_REACH * 2 - 1);
  // ragged grass edge: bank-coloured bites outward, grass-coloured bites inward
  for (const [col, out, rr] of [[bank, 1.5, 3.2], [P.meadow[s], 4.6, 3.4]]) {
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < g.n; i++) for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      const h = hash(i * 2 + k, side + 3, 110 + out);
      const f = k * 0.5;
      const bx = g.x[i] + (g.mx[i] - g.x[i]) * f * 2, by = g.y[i] + (g.my[i] - g.y[i]) * f * 2;
      const d = side * (BANK_REACH - 1 + out * (0.6 + h * 0.6));
      blob(ctx, bx + g.nx[i] * d, by + g.ny[i] * d, rr * (0.6 + h * 0.7));
    }
    ctx.fill();
  }
  // a lighter, sun-dried shelf and then the damp margin at the water
  stroke(mix(bank, P.linen, 0.25), BECK_HALF * 2 + 22, 0.55);
  stroke(mix(bank, P.soilDark, 0.2), BECK_HALF * 2 + 9);
  stroke(mix(bank, P.soilDark, 0.42), BECK_HALF * 2 + 1);
  // the bed: gravel the water runs over (shows where the beck runs low)
  ctx.fillStyle = mix(bank, P.soilDark, 0.6); ctx.globalAlpha = 0.6; ctx.beginPath();
  for (let i = 0; i < g.n; i++) for (let k = 0; k < 5; k++) {
    const d = (hash(i, k, 120) - 0.5) * BECK_HALF * 1.8, a = hash(i, k, 121);
    ellipseDab(ctx, g.x[i] + g.dx[i] * a * 16 + g.nx[i] * d, g.y[i] + g.dy[i] * a * 16 + g.ny[i] * d, 1.4 + a, 1, a * 3);
  }
  ctx.fill(); ctx.globalAlpha = 1;
  // pebbles on the shelf
  const stones = [P.rockLight, P.rock, P.rockDark];
  stones.forEach((c, ci) => {
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < g.n; i++) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) {
      const h = hash(i * 3 + k, side + 5, 130);
      if (Math.floor(h * 3) !== ci) continue;
      const along = hash(i * 3 + k, side, 131) * 16 - 8, d = side * (BECK_HALF + 3 + hash(i, k + side * 7, 132) * 13);
      ellipseDab(ctx, g.x[i] + g.dx[i] * along + g.nx[i] * d, g.y[i] + g.dy[i] * along + g.ny[i] * d, 1.1 + h * 1.1, 0.8 + h * 0.6, h * 5);
    }
    ctx.fill();
  });
  // reed tufts standing at the water's edge
  const reed = s >= 2 ? P.strawDark : P.canopyDark[s], reedLight = s >= 2 ? P.straw : P.canopy[s];
  ctx.lineCap = 'round';
  for (const [col, lw, pass] of [[reed, 1, 0], [reedLight, 0.7, 1]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i < g.n; i++) for (const side of [-1, 1]) {
      if (hash(i, side + 9, 140) < 0.45) continue;
      const along = (hash(i, side, 141) - 0.5) * 12, d = side * (BECK_HALF + 2.5 + hash(i, side, 142) * 3);
      const bx = g.x[i] + g.dx[i] * along + g.nx[i] * d, by = g.y[i] + g.dy[i] * along + g.ny[i] * d;
      for (let k = pass; k < 5; k += 2) {
        const a = -Math.PI / 2 + (k - 2) * 0.32, len = 4 + hash(i, k, 143 + side) * 3;
        ctx.moveTo(bx + (k - 2) * 0.6, by); ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
      }
    }
    ctx.stroke();
  }
  ctx.fillStyle = P.woodDark; ctx.beginPath();
  for (let i = 0; i < g.n; i++) for (const side of [-1, 1]) {
    if (hash(i, side + 9, 140) < 0.7) continue;
    const along = (hash(i, side, 141) - 0.5) * 12, d = side * (BECK_HALF + 2.5 + hash(i, side, 142) * 3);
    const bx = g.x[i] + g.dx[i] * along + g.nx[i] * d, by = g.y[i] + g.dy[i] * along + g.ny[i] * d;
    ellipseDab(ctx, bx - 0.8, by - 5.6, 0.7, 1.5, 0.2);
  }
  ctx.fill();
}

// Pale limestone tracks: every path tile joined to its path neighbours with round-capped strokes.
function wearThePaths(ctx, world, s) {
  const isPath = (x, y) => tileOf(world, x, y) === T.PATH;
  const segs = [], dots = [];
  for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
    if (!isPath(x, y)) continue;
    const cx = x * TILE + 8, cy = y * TILE + 8;
    dots.push([cx, cy]);
    if (isPath(x + 1, y)) segs.push([cx, cy, cx + 16, cy]);
    if (isPath(x, y + 1)) segs.push([cx, cy, cx, cy + 16]);
    if (isPath(x + 1, y + 1) && !isPath(x + 1, y) && !isPath(x, y + 1)) segs.push([cx, cy, cx + 16, cy + 16]);
    if (isPath(x - 1, y + 1) && !isPath(x - 1, y) && !isPath(x, y + 1)) segs.push([cx, cy, cx - 16, cy + 16]);
  }
  if (!dots.length) return;
  const draw = (col, lw, ox = 0, oy = 0) => {
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (const [a, b, c, d] of segs) { ctx.moveTo(a + ox, b + oy); ctx.lineTo(c + ox, d + oy); }
    ctx.stroke();
    ctx.beginPath(); for (const [a, b] of dots) blob(ctx, a + ox, b + oy, lw / 2); ctx.fill();
  };
  const path = s === 3 ? mix(P.path, P.meadowLight[3], 0.35) : P.path;
  draw(P.pathEdge, 12.5, 0.6, 0.8);
  draw(path, 10);
  draw(mix(path, P.linen, 0.45), 4.5, -0.8, -0.8);
  // grit and wheel-worn stones
  ctx.fillStyle = P.pathEdge; ctx.beginPath();
  for (const [cx, cy] of dots) for (let k = 0; k < 4; k++) {
    const h = hash(cx + k, cy, 150);
    ellipseDab(ctx, cx - 5 + hash(cx, cy + k, 151) * 10, cy - 5 + hash(cx * 3, cy + k, 152) * 10, 0.6 + h * 0.8, 0.5 + h * 0.4, h * 4);
  }
  ctx.fill();
}

// Grass tufts everywhere on the meadow, and the season's own scatter: flowers, leaves, snow shadows.
function sowMeadowDetail(ctx, world, s) {
  const meadowAt = (px, py) => tileAtPx(world, px, py) === T.MEADOW;
  // tufts
  ctx.lineCap = 'round';
  ctx.strokeStyle = s === 3 ? mix(P.canopyDark[3], P.meadow[3], 0.35) : mix(P.meadowDab[s], P.canopyDark[s], 0.5);
  ctx.lineWidth = 0.75; ctx.beginPath();
  for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
    for (let k = 0; k < 3; k++) {
      if (hash(x * 3 + k, y, 160) < (s === 3 ? 0.75 : 0.35)) continue;
      const bx = x * TILE + hash(x, y * 3 + k, 161) * TILE, by = y * TILE + hash(x * 5 + k, y, 162) * TILE;
      if (!meadowAt(bx, by)) continue;
      for (let b = -1; b <= 1; b++) { ctx.moveTo(bx + b * 0.5, by); ctx.lineTo(bx + b * 1.6, by - 2.4 - Math.abs(b) * -0.4); }
    }
  }
  ctx.stroke();
  if (s === 0 || s === 1) {
    const cols = s === 0 ? [P.linen, P.yellow, mix(P.red, P.linen, 0.55), mix(P.blue, P.linen, 0.45)] : [P.linen, P.yellow];
    cols.forEach((c, ci) => {
      ctx.fillStyle = c; ctx.beginPath();
      for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
        const h = hash(x, y, 170);
        if (h < (s === 0 ? 0.62 : 0.82) || Math.floor(hash(x, y, 171) * cols.length) !== ci) continue;
        const n = 2 + Math.floor(hash(x, y, 172) * 4);
        const cx = x * TILE + 3 + hash(x, y, 173) * 10, cy = y * TILE + 3 + hash(x, y, 174) * 10;
        if (!meadowAt(cx, cy)) continue;
        for (let k = 0; k < n; k++) blob(ctx, cx + (hash(x + k, y, 175) - 0.5) * 7, cy + (hash(x, y + k, 176) - 0.5) * 6, 0.85);
      }
      ctx.fill();
    });
  }
  if (s === 2) {
    const cols = [P.canopy[2], P.canopyDark[2], P.yellow, P.canopyLight[2]];
    cols.forEach((c, ci) => {
      ctx.fillStyle = c; ctx.beginPath();
      for (const tr of world.trees) {
        for (let k = 0; k < 5; k++) {
          const h = hash(Math.floor(tr.x * 10) + k, Math.floor(tr.y * 10), 180);
          if (Math.floor(h * cols.length) !== ci) continue;
          const lx = tr.x * TILE + (hash(k, Math.floor(tr.x * 7), 181) - 0.3) * 18, ly = tr.y * TILE + (hash(k, Math.floor(tr.y * 7), 182) - 0.3) * 14;
          ellipseDab(ctx, lx, ly, 1.3, 0.8, h * 6);
        }
      }
      for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
        if (hash(x, y, 183) < 0.7 || Math.floor(hash(x, y, 184) * cols.length) !== ci) continue;
        const lx = x * TILE + hash(x, y, 185) * 16, ly = y * TILE + hash(x, y, 186) * 16;
        if (meadowAt(lx, ly)) ellipseDab(ctx, lx, ly, 1.2, 0.75, hash(x, y, 187) * 6);
      }
      ctx.fill();
    });
  }
  if (s === 3) {
    // blue shadows in the drifts, and bright crests
    ctx.fillStyle = P.waterDeep; ctx.globalAlpha = 0.14; ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = hash(i, 1, 190) * world.W * TILE, y = hash(i, 2, 190) * world.H * TILE;
      ellipseDab(ctx, x, y, 8 + hash(i, 3, 190) * 14, 2.4 + hash(i, 4, 190) * 2, -0.15);
    }
    for (const tr of world.trees) ellipseDab(ctx, tr.x * TILE + 4, tr.y * TILE + 2.5, 7, 3, 0);
    ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = P.linen; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = hash(i, 1, 190) * world.W * TILE, y = hash(i, 2, 190) * world.H * TILE, r = 8 + hash(i, 3, 190) * 14;
      ctx.moveTo(x - r * 0.8, y - 1); ctx.quadraticCurveTo(x, y - 4.5, x + r * 0.8, y - 1.5);
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
}
