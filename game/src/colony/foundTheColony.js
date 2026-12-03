// A new Madderbeck: the valley, a clear beck, a hamlet of eight on its first spring morning, and
// every ledger, charter and forecast the rest of the game fills in.
import { layTheValley, clearFootprint } from '../world/layTheValley.js';
import { T } from '../world/tiles.js';
import { clearBeck } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { startTheClock } from '../time/daysSeasonsAndSpeed.js';
import { BUILDING } from '../data/buildings.js';
import { startingGoods } from '../data/goods.js';
import { canBuildHere, beckSide } from './whereBuildingsMayStand.js';
import { seededRolls } from './newsOfTheDay.js';
import { mapTheGround } from './folkWalkWhereTheyAreTold.js';
import { assignTheCrews } from './assignTheCrews.js';
import { almanac } from '../almanac/index.js';

// The hamlet the first eight found: tile positions chosen to sit on this valley's meadows and banks.
export const FIRST_HAMLET = [
  ['clothhall', 26, 6], ['maddervat', 14, 7], ['madderplot', 18, 6], ['well', 29, 9],
  ['bridge', 26, 12], ['cot', 14, 18], ['cot', 17, 18], ['cot', 14, 21], ['bakehouse', 20, 19],
  ['grainplot', 24, 18], ['kaleyard', 28, 18], ['sheepfold', 9, 17], ['spinnery', 18, 22],
  ['loomhouse', 22, 22], ['coppice', 7, 21], ['sawpit', 10, 21], ['cot', 11, 24], ['cot', 17, 24], ['stackyard', 26, 21], ['staithe', 32, 16],
];

const FIRST_TRADES = ['dyer', 'farmer', 'baker', 'spinner', 'weaver', 'shepherd', 'woodcutter', 'hauler', 'farmer', 'dyer'];

export function newColony(seed = 7) {
  const roll = seededRolls(seed);
  const world = layTheValley();
  const state = {
    seed, roll, world,
    water: clearBeck(world.reaches.length),
    env: { season: 0, hour: 6, night: 0, t: 0 },
    time: startTheClock(),
    goods: startingGoods(),
    pop: { folk: 0, beds: 0, sick: 0 },
    folk: [], buildings: [], nextUid: 1, nextFolk: 1,
    forecast: { headline: { tone: 'good', text: 'THE BECK RUNS CLEAR', sub: '' }, lines: [], beck: [] },
    netherby: { patience: 0.85, text: 'content' },
    repute: 0.5, fastShare: 0.4,
    dilemma: null, debts: [], alerts: [], pops: [], warned: [],
    charter: { tier: 0, tierName: 'Hamlet', goals: [] },
    edicts: { passed: [], seats: 0 },
    studies: [],
    ledger: { days: [] },
    today: freshDay(1),
    medals: [],
    flags: {},
    mods: {},
    stats: { sold: {}, soldAny: 0, coinEarned: 0, clearStreak: 0, deaths: 0, bornDay: 1, bargeDays: 0 },
    ui: { buildOpen: false, cat: 'dye', tool: null, ghost: null, panel: 'title', selected: null, hover: null },
    over: null,
    nextDilemmaDay: 3,
  };
  for (const [id, x, y] of FIRST_HAMLET) raise(state, id, x, y, 1);
  layPaths(state);
  for (let i = 0; i < 10; i++) welcomeFolk(state, FIRST_TRADES[i]);
  state.charter.goals = almanac.charter.map((g) => ({ id: g.id, tier: g.tier, text: g.text, done: false, progress: '' }));
  mapTheGround(state);
  assignTheCrews(state);
  return state;
}

export function freshDay(day) {
  return { day, made: {}, used: {}, sold: {}, coin: 0, clearHours: 0, stainHours: 0, wellHours: [], netherbyHours: [], notes: [] };
}

// Puts a building on the map (built = 1 for a finished one, 0 for a fresh construction site).
export function raise(state, id, x, y, built = 0, w, h) {
  const def = BUILDING[id];
  const fw = w ?? def.w, fh = h ?? def.h;
  const can = canBuildHere(state, def, x, y, fw, fh);
  if (!can.ok) { console.warn(`cannot raise ${id} at ${x},${y}: ${can.why}`); return null; }
  clearFootprint(state.world, x, y, fw, fh);
  const b = {
    uid: state.nextUid++, id, def, x, y, w: fw, h: fh, built, active: false, work: 0,
    crew: [], want: def.crew ? 1 : 0, reach: can.reach ?? -1, water: { R: 0, B: 0, Y: 0, M: 0 },
    makes: null, crop: def.crop ? { stage: 0, ripe: false, tired: 0, sown: false, crops: 0 } : null,
    drying: [], fill: def.store ? 0.5 : def.rain ? 0.6 : 0, flag: null, rowTurn: 0, idleHours: 0,
  };
  b.beckSide = beckSide(state.world, b);
  state.buildings.push(b);
  return b;
}

// Lays limestone tracks from every door to the cloth hall, so the hamlet looks walked-in.
export function layPaths(state) {
  const hub = state.buildings.find((b) => b.def.hub);
  if (!hub) return;
  const W = state.world.W;
  const hx = hub.x + (hub.def.door ?? 1), hy = hub.y + hub.h;
  for (const b of state.buildings) {
    if (b === hub || b.def.kind === 'span') continue;
    let x = b.x + (b.def.kind === 'room' ? (b.def.door ?? 0) : Math.floor(b.w / 2));
    let y = b.def.kind === 'room' ? b.y + b.h : b.y + b.h;
    let guard = 0;
    while ((x !== hx || y !== hy) && guard++ < 200) {
      if (y >= 0 && y < state.world.H && x >= 0 && x < W) {
        const i = y * W + x;
        if (state.world.tiles[i] === T.MEADOW && !occupied(state, x, y)) state.world.tiles[i] = T.PATH;
      }
      const stepX = Math.sign(hx - x), stepY = Math.sign(hy - y);
      const nx = x + stepX, ny = y + stepY;
      const blockedY = stepY !== 0 && (blocks(state, x, ny));
      if (stepY !== 0 && !blockedY && (Math.abs(hy - y) >= Math.abs(hx - x) || blocks(state, nx, y))) y = ny;
      else if (stepX !== 0 && !blocks(state, nx, y)) x = nx;
      else if (stepY !== 0) y = ny;
      else break;
    }
  }
  state.groundVersion = (state.groundVersion || 0) + 1;
}

function occupied(state, x, y) {
  return state.buildings.some((b) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
}
function blocks(state, x, y) {
  if (x < 0 || y < 0 || x >= state.world.W || y >= state.world.H) return true;
  const t = state.world.tiles[y * state.world.W + x];
  if (t === T.BECK) return !state.buildings.some((b) => b.def.kind === 'span' && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
  return occupied(state, x, y) && !state.buildings.some((b) => b.def.kind === 'span' && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h);
}

// A new colonist: a name nobody here has yet, a trade, a look, and needs that start half full.
export function welcomeFolk(state, trade, at) {
  const used = new Set(state.folk.map((f) => f.name));
  const names = almanac.names.filter((n) => !used.has(n.toUpperCase()));
  const name = names[Math.floor(state.roll() * names.length)] || `Folk ${state.nextFolk}`;
  const home = state.buildings.find((b) => b.def.houses && b.built >= 1 && occupantsOf(state, b) < b.def.houses);
  const hub = state.buildings.find((b) => b.def.hub) || home;
  const start = at || (home ? { x: home.x + home.w / 2, y: home.y + home.h + 0.4 } : { x: 20, y: 18 });
  const traits = [];
  const pool = almanac.traits;
  if (pool.length) {
    traits.push(pool[Math.floor(state.roll() * pool.length)].id);
    if (state.roll() < 0.45) { const t = pool[Math.floor(state.roll() * pool.length)].id; if (!traits.includes(t)) traits.push(t); }
  }
  const f = {
    id: state.nextFolk++, name: name.toUpperCase(), trade, x: start.x + (state.roll() - 0.5), y: start.y,
    dir: 0, pose: 'idle', carry: null, look: null, task: 'LOOKING ABOUT', job: null, home: home ? home.uid : null,
    needs: { food: 0.55 + state.roll() * 0.4, water: 0.5 + state.roll() * 0.45, rest: 0.7 + state.roll() * 0.25, warmth: 0.9, cheer: 0.6 + state.roll() * 0.2 }, mood: 0.7, sick: false, sickHours: 0,
    traits, ordered: false, order: null, selected: false, path: null, step: 0, plan: [], now: null, insideOf: null, phase: state.roll() * 6,
  };
  state.folk.push(f);
  void hub;
  return f;
}

export function occupantsOf(state, b) { return state.folk.filter((f) => f.home === b.uid).length; }
