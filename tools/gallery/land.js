// Test bench for the land owner's files: the real valley, a fake stained beck, plots at every stage,
// a full tenter ground, a reed bed, a bridge, a sluice and Netherby, at camera scale.
//   land.html?x=10&y=4&season=1&scale=1.5&flow=1&ice=0&mood=0.4
import { layTheValley, clearFootprint } from '../../game/src/world/layTheValley.js';
import { T } from '../../game/src/world/tiles.js';
import { TILE, P, room, vat } from '../../game/src/art/kit.js';
import { BUILDING } from '../../game/src/data/buildings.js';
import { drawGround } from '../../game/src/land/drawValleyGround.js';
import { drawBeck, drawOutfall } from '../../game/src/land/drawBeckWater.js';
import { drawTree, drawRock } from '../../game/src/land/drawTreesAndRocks.js';
import { drawPlot } from '../../game/src/land/drawCropPlots.js';
import { draw as drawTenter } from '../../game/src/land/drawTenterGround.js';
import { draw as drawReeds } from '../../game/src/land/drawReedBed.js';
import { drawBridge, drawSluice } from '../../game/src/land/drawBridgeAndSluice.js';
import { drawNetherby } from '../../game/src/land/drawNetherby.js';

const q = new URLSearchParams(location.search);
const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d);
const ox = num('x', 10), oy = num('y', 4), season = num('season', 1), scale = num('scale', 1.5);
const flow = num('flow', 1), ice = num('ice', season === 3 ? 0.55 : 0), mood = num('mood', 0.4);

const world = layTheValley();
const setPath = (x, y) => { const i = y * world.W + x; if (world.tiles[i] === T.MEADOW || world.tiles[i] === T.BANK) world.tiles[i] = T.PATH; };
for (let x = 8; x <= 31; x++) setPath(x, 22);
for (let y = 15; y <= 22; y++) setPath(31, y);
for (let y = 8; y <= 11; y++) setPath(31, y);
for (let x = 31; x <= 40; x++) setPath(x, 8);

const n = world.reaches.length;
const water = { R: new Float32Array(n), B: new Float32Array(n), Y: new Float32Array(n), M: new Float32Array(n), flow, ice };
for (let i = 0; i < n; i++) {
  if (i >= 14) water.R[i] = 0.9 * Math.exp(-(i - 14) * 0.12);
  if (i >= 22) water.B[i] = 0.8 * Math.exp(-(i - 22) * 0.05);
  if (i >= 30) water.Y[i] = 0.4 * Math.exp(-(i - 30) * 0.12);
}

const mk = (id, x, y, extra = {}) => {
  const def = BUILDING[id];
  const b = { uid: x * 100 + y, id, def, x, y, w: def.w, h: def.h, built: 1, active: true, work: 0.4, crop: null, drying: [], ...extra };
  clearFootprint(world, x, y, b.w, b.h);
  return b;
};
const plots = [
  mk('kaleyard', 12, 18, { crop: { stage: 0.7, ripe: false, tired: 0 } }),
  mk('madderplot', 15, 18, { crop: { stage: 1, ripe: true, tired: 0 } }),
  mk('woadplot', 19, 18, { crop: { stage: 0.75, ripe: false, tired: 1 } }),
  mk('weldplot', 23, 18, { crop: { stage: 1, ripe: true, tired: 0 } }),
  mk('grainplot', 33, 17, { crop: { stage: 1, ripe: true, tired: 0 } }),
  mk('grainplot', 34, 21, { crop: { stage: 0.3, ripe: false, tired: 0 } }),
  mk('madderplot', 37, 21, { crop: { stage: 0.5, ripe: false, tired: 0 } }),
];
const tenter = mk('tenterground', 27, 18, { drying: ['boltRed', 'boltBlue', 'boltPurple', 'boltGreen', 'boltYellow', 'boltPurple', 'boltOrange'] });
const reeds = mk('reedbed', 21, 12);
const bridge = mk('bridge', 31, 12);
const sluice = mk('sluice', 36, 13, { active: true });
const vats = [
  { x: 12, y: 5, w: 3, h: 3, col: P.red, from: [13.5, 8], reach: 14 },
  { x: 18, y: 9, w: 3, h: 3, col: P.blue, from: [19.5, 12], reach: 22 },
  { x: 25, y: 8, w: 3, h: 2, col: P.yellow, from: [26.5, 10], reach: 30 },
];
for (const v of vats) clearFootprint(world, v.x, v.y, v.w, v.h);

const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const info = document.getElementById('info');

// the static ground, painted once at 2x so it stays crisp at camera scale
const ground = document.createElement('canvas');
ground.width = world.W * TILE * 2; ground.height = world.H * TILE * 2;
{
  const g = ground.getContext('2d');
  g.scale(2, 2);
  const t0 = performance.now();
  drawGround(g, world, season);
  ground.ms = performance.now() - t0;
}

let beckMs = 0, treeMs = 0, frames = 0;
function frame(now) {
  const t = now / 1000;
  const env = { season, hour: 11, night: 0, t };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = P.ink; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, -ox * TILE * scale, -oy * TILE * scale);
  ctx.drawImage(ground, 0, 0, world.W * TILE, world.H * TILE);

  const b0 = performance.now();
  drawBeck(ctx, world, water, env);
  const b1 = performance.now();

  for (const v of vats) drawOutfall(ctx, v.from[0] * TILE, v.from[1] * TILE, v.reach, world, v.col, env);
  for (const v of vats) {
    ctx.save(); ctx.translate(v.x * TILE, v.y * TILE);
    room(ctx, 0, 0, v.w * TILE, v.h * TILE, { floorType: 'flag', door: 1 });
    vat(ctx, v.w * 8, v.h * 8 - 2, 8, v.col, t);
    ctx.restore();
  }
  const at = (b, fn) => { ctx.save(); ctx.translate(b.x * TILE, b.y * TILE); fn(ctx, b, env); ctx.restore(); };
  at(bridge, drawBridge);
  at(sluice, drawSluice);
  at(reeds, drawReeds);
  for (const p of plots) at(p, drawPlot);
  at(tenter, drawTenter);
  drawNetherby(ctx, world, mood, env);

  const x0 = ox - 1, x1 = ox + canvas.width / (TILE * scale) + 1, y0 = oy - 1, y1 = oy + canvas.height / (TILE * scale) + 2;
  const t2 = performance.now();
  let drawn = 0;
  for (const r of world.rocks) if (r.x > x0 && r.x < x1 && r.y > y0 && r.y < y1) drawRock(ctx, r, season);
  for (const tr of world.trees) if (tr.x > x0 && tr.x < x1 && tr.y > y0 && tr.y < y1) { drawTree(ctx, tr, season, env); drawn++; }
  const t3 = performance.now();

  frames++;
  beckMs += ((b1 - b0) - beckMs) * 0.1;
  treeMs += ((t3 - t2) - treeMs) * 0.1;
  if (frames % 10 === 0) info.textContent = `drawBeck ${beckMs.toFixed(2)} ms · ${drawn} trees ${treeMs.toFixed(2)} ms · ground ${ground.ms.toFixed(0)} ms (once) · season ${season} · flow ${flow}`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
