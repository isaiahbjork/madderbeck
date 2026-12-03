// Where a building may stand. Vats, wells and weirs need the bank (they draw from the beck and pour
// back into it); a bridge or a sluice must span it; the coppice lodge wants the wood and the alum
// pit the rock. Everything else wants dry meadow.
import { T } from '../world/tiles.js';
import { reachBeside } from '../world/layTheValley.js';

// A span lies across the beck: north-south where the water runs east-west, and the other way round.
export function spanShape(state, def, tx, ty) {
  const r = state.world.reach[ty * state.world.W + tx];
  const flow = r >= 0 ? state.world.reaches[r] : { dx: 1, dy: 0 };
  const across = Math.abs(flow.dx) > Math.abs(flow.dy);
  return across ? { w: 1, h: 5, ox: 0, oy: -2 } : { w: 5, h: 1, ox: -2, oy: 0 };
}

// The footprint a placement would take, given the tile under the cursor.
export function footprintAt(state, def, tx, ty) {
  if (def.kind === 'span') {
    const s = spanShape(state, def, tx, ty);
    return { x: tx + s.ox, y: ty + s.oy, w: s.w, h: s.h };
  }
  return { x: tx - Math.floor((def.w - 1) / 2), y: ty - Math.floor((def.h - 1) / 2), w: def.w, h: def.h };
}

export function canBuildHere(state, def, x, y, w = def.w, h = def.h) {
  const { world } = state;
  if (x < 0 || y < 0 || x + w > world.W || y + h > world.H) return { ok: false, why: 'off the map' };
  for (const b of state.buildings) {
    if (x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y) return { ok: false, why: `${b.def.name} stands here` };
  }
  const count = [0, 0, 0, 0, 0, 0];
  for (let ty = y; ty < y + h; ty++) for (let tx = x; tx < x + w; tx++) count[world.tiles[ty * world.W + tx]]++;
  const n = w * h;
  if (def.site === 'span') {
    if (count[T.BECK] === 0) return { ok: false, why: 'must span the beck' };
    const ends = [[x, y], [x + w - 1, y + h - 1]].map(([ex, ey]) => world.tiles[ey * world.W + ex]);
    if (ends.some((t) => t === T.BECK)) return { ok: false, why: 'both ends need a bank' };
    return { ok: true, reach: reachBeside(world, x, y, w, h) };
  }
  if (count[T.BECK] > 0) return { ok: false, why: 'it would stand in the beck' };
  if (def.site === 'wood' && count[T.WOOD] < n / 2) return { ok: false, why: 'needs the hazel wood' };
  if (def.site === 'rock' && count[T.ROCK] < n / 2) return { ok: false, why: 'needs the alum rock' };
  if (def.site !== 'rock' && count[T.ROCK] > n / 3) return { ok: false, why: 'too much rock' };
  if ((def.site === 'land') && count[T.WOOD] > n / 2) return { ok: false, why: 'clear meadow wanted' };
  let reach = -1;
  if (def.site === 'bank') {
    reach = touchesTheBeck(world, x, y, w, h) ? reachBeside(world, x, y, w, h) : -1;
    if (reach < 0) return { ok: false, why: 'needs the bank of the beck' };
  }
  return { ok: true, reach };
}

function touchesTheBeck(world, x, y, w, h) {
  for (let ty = y - 1; ty <= y + h; ty++) {
    for (let tx = x - 1; tx <= x + w; tx++) {
      if (tx < 0 || ty < 0 || tx >= world.W || ty >= world.H) continue;
      const t = world.tiles[ty * world.W + tx];
      if (t === T.BANK || t === T.BECK) return true;
    }
  }
  return false;
}

export function canAfford(goods, cost) {
  return Object.entries(cost).every(([g, n]) => (goods[g] || 0) >= n);
}

// Which side of the building the water is on, for drawing its outfall and wheel: 'n' | 's' | 'e' | 'w'.
export function beckSide(world, b) {
  if (b.reach < 0) return 'n';
  const r = world.reaches[b.reach];
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  const dx = r.x - cx, dy = r.y - cy;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
}
