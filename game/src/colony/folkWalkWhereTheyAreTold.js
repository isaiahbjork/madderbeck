// Folk find their own way over the valley (paths are quicker, the beck is crossed only by a bridge,
// rooms are entered by their south door) and go, visibly, where the player sends them.
import { T, walkCost } from '../world/tiles.js';

const WALK_TILES_PER_HOUR = 11;

// Which tiles are shut to feet: open water, and the inside of a walled room (entered only by its door).
export function mapTheGround(state) {
  const { world } = state;
  const cost = new Float32Array(world.W * world.H);
  for (let i = 0; i < cost.length; i++) cost[i] = walkCost(world.tiles[i]);
  for (const b of state.buildings) {
    if (b.def.kind === 'span' && b.def.id === 'bridge' && b.built >= 1) {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) cost[y * world.W + x] = 0.8;
    } else if (b.def.kind === 'room') {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) cost[y * world.W + x] = Infinity;
    } else if (b.def.kind !== 'span') {
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (cost[y * world.W + x] !== Infinity) cost[y * world.W + x] = 1.25;
    }
  }
  state.ground = cost;
  state.groundStamp = (state.groundStamp || 0) + 1;
}

// The tile a walker stands on to use a building: outside a room's door, or its own middle if it is open ground.
export function doorstep(b) {
  if (b.def.kind === 'room') return { x: b.x + (b.def.door ?? 0) + 0.5, y: b.y + b.h + 0.45 };
  if (b.def.kind === 'span') return { x: b.x + b.w / 2, y: b.y + b.h + 0.5 };
  return { x: b.x + b.w / 2, y: b.y + b.h / 2 };
}

// Where the i-th worker stands inside a building.
export function workSpot(b, i = 0) {
  const n = Math.max(1, b.def.crew || 1);
  if (b.def.kind === 'plot') return { x: b.x + 0.6 + ((i * 1.3 + (b.rowTurn || 0) * 0.9) % Math.max(1, b.w - 1.2)), y: b.y + 0.7 + (((b.rowTurn || 0) + i) % Math.max(1, b.h - 1)) };
  return { x: b.x + b.w * ((i + 1) / (n + 1)), y: b.y + b.h * 0.62 };
}

// A* over the tile grid (4-way, with diagonals when both sides are open). Returns tile centres or null.
export function findTheWay(state, sx, sy, gx, gy) {
  const W = state.world.W, H = state.world.H, cost = state.ground;
  const sxi = clamp(Math.floor(sx), 0, W - 1), syi = clamp(Math.floor(sy), 0, H - 1);
  let gxi = clamp(Math.floor(gx), 0, W - 1), gyi = clamp(Math.floor(gy), 0, H - 1);
  if (cost[gyi * W + gxi] === Infinity) {
    const open = nearestOpen(state, gxi, gyi); if (!open) return null; gxi = open[0]; gyi = open[1];
  }
  const start = syi * W + sxi, goal = gyi * W + gxi;
  if (start === goal) return [[gx, gy]];
  const g = new Float32Array(W * H).fill(Infinity), from = new Int32Array(W * H).fill(-1), shut = new Uint8Array(W * H);
  const heap = [[0, start]]; g[start] = 0;
  const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
  let guard = 0;
  while (heap.length && guard++ < 6000) {
    let bi = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[bi][0]) bi = i;
    const [, cur] = heap.splice(bi, 1)[0];
    if (cur === goal) break;
    if (shut[cur]) continue; shut[cur] = 1;
    const cx = cur % W, cy = (cur / W) | 0;
    for (const [dx, dy, len] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const ni = ny * W + nx, c = cost[ni];
      if (c === Infinity && ni !== start) continue;
      if (dx && dy && (cost[cy * W + nx] === Infinity || cost[ny * W + cx] === Infinity)) continue;
      const ng = g[cur] + len * c;
      if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; heap.push([ng + Math.hypot(gxi - nx, gyi - ny) * 0.7, ni]); }
    }
  }
  if (from[goal] === -1) return null;
  const way = [];
  for (let at = goal; at !== start && at !== -1; at = from[at]) way.push([(at % W) + 0.5, ((at / W) | 0) + 0.5]);
  way.reverse();
  way[way.length - 1] = [gxi + 0.5 === Math.floor(gx) + 0.5 ? gx : gxi + 0.5, gyi + 0.5 === Math.floor(gy) + 0.5 ? gy : gyi + 0.5];
  return way;
}

function nearestOpen(state, x, y) {
  const W = state.world.W, H = state.world.H;
  for (let r = 1; r < 6; r++) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (state.ground[ny * W + nx] !== Infinity) return [nx, ny];
    }
  }
  return null;
}

// Sets a walker off to a point; if it is a spot inside a room, the way runs to the door and then in.
export function sendOnTheirWay(state, f, x, y, room = null) {
  const out = [];
  let sx = f.x, sy = f.y;
  if (f.insideOf != null) {
    const here = state.buildings.find((b) => b.uid === f.insideOf);
    if (here) { const d = doorstep(here); out.push([d.x, d.y]); sx = d.x; sy = d.y; }
    f.insideOf = null;
  }
  let way;
  if (room && room.def.kind === 'room') {
    const d = doorstep(room);
    way = findTheWay(state, sx, sy, d.x, d.y) || [[d.x, d.y]];
    way.push([x, y]);
    f.enters = room.uid;
  } else {
    way = findTheWay(state, sx, sy, x, y) || [[x, y]];
    f.enters = null;
  }
  f.path = out.concat(way);
  f.step = 0;
}

// Moves a walker along their way for `hours`. Returns true when they have arrived.
export function walkAlong(state, f, hours, walkRate = 1) {
  if (!f.path || f.step >= f.path.length) { f.path = null; return true; }
  let left = hours * WALK_TILES_PER_HOUR * walkRate;
  const W = state.world.W;
  while (left > 0 && f.step < f.path.length) {
    const [tx, ty] = f.path[f.step];
    const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy);
    const here = state.ground[clamp(Math.floor(f.y), 0, state.world.H - 1) * W + clamp(Math.floor(f.x), 0, W - 1)];
    const pace = left / (here === Infinity || !here ? 1 : here);
    if (Math.abs(dx) > Math.abs(dy)) f.dir = dx < 0 ? 1 : 2; else if (d > 0.01) f.dir = dy < 0 ? 3 : 0;
    if (d <= pace) { f.x = tx; f.y = ty; f.step++; left -= d * (here === Infinity || !here ? 1 : here); }
    else { f.x += (dx / d) * pace; f.y += (dy / d) * pace; left = 0; }
  }
  if (f.step >= f.path.length) {
    f.path = null;
    if (f.enters != null) { f.insideOf = f.enters; f.enters = null; }
    return true;
  }
  return false;
}

// The player's order: this one, go there. If "there" is a workshop, they join its crew when they arrive.
export function orderTo(state, f, x, y) {
  const b = state.buildings.find((bb) => x >= bb.x && x < bb.x + bb.w && y >= bb.y && y < bb.y + bb.h);
  f.ordered = true;
  f.order = { x: x + 0.5, y: y + 0.5, b: b ? b.uid : null, wait: 2 };
  f.plan = [];
  f.now = null;
}

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
