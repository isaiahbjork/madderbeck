// What each colonist does next, every moment of the day: the player's order first, then the body
// (sick, thirsty, hungry, weary, night), then the work they are crewed to, then building, then
// hauling. Every choice is a walk you can watch and a pose you can read.
import { GOODS } from '../data/goods.js';
import { stainAt } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { sendOnTheirWay, walkAlong, doorstep, workSpot } from './folkWalkWhereTheyAreTold.js';
import { poseAndTaskAt } from './whatEachWorkshopAsks.js';
import { HUNGRY, THIRSTY, WEARY, eatAMeal, takeADrink } from './needsPullAgainstEachOther.js';
import { mod, traitMod } from './effectsEdictsAndDebts.js';
import { tell } from './newsOfTheDay.js';
import { T } from '../world/tiles.js';

let curfew = false;
const isNight = (h) => h >= (curfew ? 19 : 21) || h < 5;

export function folkLiveTheirHours(state, hours) {
  curfew = !!state.flags.curfew;
  for (const b of state.buildings) b.present = 0;
  for (const f of state.folk) {
    if (!f.now) decide(state, f);
    act(state, f, hours);
  }
}

function decide(state, f) {
  f.arrived = false; f.path = null; f.carry = null;
  const n = f.needs, hour = state.time.hour;
  const home = state.buildings.find((b) => b.uid === f.home && b.built >= 1);
  if (f.order) {
    const b = f.order.b != null ? state.buildings.find((x) => x.uid === f.order.b) : null;
    return go(f, 'order', b, { x: f.order.x, y: f.order.y }, b ? `SENT TO THE ${b.def.name.toUpperCase()}` : 'SENT ACROSS THE VALLEY', 'idle', 99);
  }
  if (f.sick && n.water < 0.25) {
    const src = whereToDrink(state, f);
    return go(f, 'drink', src.b, src.at, src.task, 'drink', 0.4, src.kind);
  }
  if (f.sick && n.food < 0.3 && foodInStore(state) >= 1) {
    const hub = nearestHub(state, f);
    if (hub) return go(f, 'eat', hub, doorstep(hub), 'EATING', 'eat', 0.6);
  }
  if (f.sick) {
    const ward = state.buildings.find((b) => b.def.heals && b.built >= 1) || home;
    if (ward) return go(f, 'sick', ward, bedIn(ward, f), 'SICK WITH THE FLUX', 'sick', 3);
    return go(f, 'sick', null, { x: f.x, y: f.y }, 'SICK WITH THE FLUX', 'sick', 3);
  }
  if (n.water < THIRSTY) {
    const src = whereToDrink(state, f);
    return go(f, 'drink', src.b, src.at, src.task, 'drink', 0.4, src.kind);
  }
  if (n.food < HUNGRY && foodInStore(state) >= 1) {
    const hub = nearestHub(state, f);
    if (hub) return go(f, 'eat', hub, doorstep(hub), 'EATING', 'eat', 0.6);
  }
  if ((isNight(hour) && n.rest < 0.97) || n.rest < WEARY) {
    const bed = home || nearestHub(state, f);
    if (bed) return go(f, 'sleep', bed, home ? bedIn(home, f) : doorstep(bed), 'ASLEEP', 'sleep', isNight(hour) ? hoursToDawn(hour) : 4);
  }
  if (isNight(hour)) return go(f, 'idle', null, { x: f.x, y: f.y }, 'UP LATE', 'idle', 0.5);
  const job = f.job != null ? state.buildings.find((b) => b.uid === f.job) : null;
  if (job) {
    const i = Math.max(0, job.crew.indexOf(f.id));
    const [pose, task] = poseAndTaskAt(job);
    return go(f, 'work', job, workSpot(job, i), task, pose, 2.5);
  }
  const site = state.buildings.filter((b) => b.built < 1).sort((a, b) => dist(f, a) - dist(f, b))[0];
  if (site) return go(f, 'build', site, { x: site.x + site.w / 2 + (state.roll() - 0.5) * site.w * 0.6, y: site.y + site.h + 0.3 }, `BUILDING THE ${site.def.name.toUpperCase()}`, 'hammer', 3);
  return planAHaul(state, f);
}

function go(f, kind, b, at, task, pose, hours, extra) {
  f.now = { kind, b: b ? b.uid : null, at, task, pose, hours, extra };
  f.task = kind === 'work' || kind === 'build' || kind === 'haul' ? task : f.task;
  f.walkTask = task;
}

function act(state, f, hours) {
  const now = f.now;
  if (!now) return;
  const b = now.b != null ? state.buildings.find((x) => x.uid === now.b) : null;
  if (now.b != null && !b) { f.now = null; return; }
  if (!f.arrived) {
    if (!f.path) {
      if (Math.hypot(now.at.x - f.x, now.at.y - f.y) < 0.2) f.arrived = true;
      else sendOnTheirWay(state, f, now.at.x, now.at.y, b && b.def.kind === 'room' ? b : null);
    }
    if (!f.arrived) {
      const done = walkAlong(state, f, hours, mod(state, 'walkRate') * traitMod(f, 'walkRate') * (f.sick ? 0.6 : 1));
      f.pose = f.carry ? 'carry' : 'walk';
      f.task = now.kind === 'work' ? `OFF TO THE ${b ? b.def.name.toUpperCase() : 'WORK'}` : now.task;
      if (now.kind === 'sleep') f.task = 'GOING HOME TO BED';
      if (now.kind === 'drink') f.task = now.extra === 'beck' ? 'TO DRINK AT THE BECK' : 'GOING FOR A DRINK';
      if (now.kind === 'eat') f.task = 'GOING TO EAT';
      if (now.kind === 'haul' && f.carry) f.task = `CARRYING ${GOODS[f.carry].name.toUpperCase()}`;
      if (done) f.arrived = true;
      return;
    }
  }
  // arrived: do the thing
  f.pose = now.pose; f.task = now.task;
  if (now.at && now.at.face != null) f.dir = now.at.face;
  else if (b && b.def.kind !== 'plot') f.dir = 3;
  now.hours -= hours;
  switch (now.kind) {
    case 'work': {
      if (b.built < 1) { f.now = null; return; }
      b.present = (b.present || 0) + traitMod(f, 'workRate');
      const [pose, task] = poseAndTaskAt(b);
      f.pose = b.active || b.crop ? pose : 'idle';
      f.task = b.active || b.crop ? task : (b.missing ? `WAITING FOR ${b.missing.toUpperCase()}` : 'WAITING');
      if (b.carryOut && GOODS[b.carryOut]) { startCarry(state, f, b, b.carryOut); b.carryOut = null; return; }
      if (f.needs.water < THIRSTY || f.needs.food < HUNGRY || isNight(state.time.hour) || now.hours <= 0) f.now = null;
      return;
    }
    case 'build': {
      if (b.built >= 1) { f.now = null; return; }
      const cost = Object.values(b.def.cost).reduce((s, v) => s + v, 0);
      b.built = Math.min(1, b.built + (hours * mod(state, 'buildRate') * traitMod(f, 'buildRate')) / Math.max(2, cost / 4));
      if (b.built >= 1) finishBuilding(state, b);
      if (now.hours <= 0 || isNight(state.time.hour) || f.needs.water < THIRSTY || f.needs.food < HUNGRY) f.now = null;
      return;
    }
    case 'carry': {
      state.carried = (state.carried || 0) + 1;
      f.carry = null; f.now = null;
      return;
    }
    case 'haul': {
      if (now.extra && now.extra.leg === 'fetch') {
        f.carry = now.extra.good;
        const hub = nearestHub(state, f);
        f.now = null;
        if (hub) { go(f, 'haul', hub, doorstep(hub), `CARRYING ${GOODS[f.carry].name.toUpperCase()}`, 'carry', 0.3, { leg: 'drop' }); f.arrived = false; f.carry = now.extra.good; }
        return;
      }
      if (now.hours <= 0) { f.carry = null; f.now = null; }
      return;
    }
    case 'eat': if (now.hours <= 0) { eatAMeal(state, f); f.now = null; } return;
    case 'drink': if (now.hours <= 0) { f.beckStain = now.extra === 'beck' ? stainAt(state.water, nearestReach(state, f)) : null; takeADrink(state, f, now.extra); f.now = null; } return;
    case 'sleep': if (now.hours <= 0 || (!isNight(state.time.hour) && f.needs.rest > 0.95)) f.now = null; return;
    case 'sick': if (!f.sick || now.hours <= 0) f.now = null; return;
    case 'order': {
      if (now.b != null && b && b.def.crew) joinTheCrew(state, f, b);
      f.order = null; f.ordered = false;
      f.now = { kind: 'idle', at: { x: f.x, y: f.y }, task: b ? `AT THE ${b.def.name.toUpperCase()}` : 'WAITING HERE', pose: 'idle', hours: 1.5 };
      f.arrived = true;
      return;
    }
    default: if (now.hours <= 0) f.now = null;
  }
}

function startCarry(state, f, b, good) {
  const hub = nearestHub(state, f);
  if (!hub || hub === b || dist(f, hub) > 12) return;
  f.now = null;
  go(f, 'carry', hub, doorstep(hub), `CARRYING ${GOODS[good].name.toUpperCase()}`, 'carry', 0.2);
  f.carry = good; f.arrived = false; f.path = null;
}

// A free pair of hands fetches the newest made thing from a workshop and carries it to the store.
function planAHaul(state, f) {
  const shops = state.buildings.filter((b) => b.built >= 1 && b.def.recipe && b.batches > 0 && !b.def.hub);
  if (!shops.length) return go(f, 'idle', null, { x: f.x + (state.roll() - 0.5) * 2, y: f.y + (state.roll() - 0.5) * 2 }, 'LOOKING FOR WORK', 'idle', 1.5);
  const b = shops[Math.floor(state.roll() * shops.length)];
  const good = Object.keys(b.def.dye ? { [b.makes || 'boltRed']: 1 } : b.def.recipe.out)[0] || 'logs';
  go(f, 'haul', b, doorstep(b), `FETCHING ${GOODS[good].name.toUpperCase()}`, 'carry', 0.2, { leg: 'fetch', good });
}

export function joinTheCrew(state, f, b) {
  for (const o of state.buildings) o.crew = o.crew.filter((id) => id !== f.id);
  if (b.crew.length >= b.want) b.want = Math.min(b.def.crew + 1, b.crew.length + 1);
  b.crew.push(f.id); f.job = b.uid;
  tell(state, 'plain', `${f.name} NOW WORKS THE ${b.def.name.toUpperCase()}`);
}

function finishBuilding(state, b) {
  b.built = 1;
  tell(state, 'good', `${b.def.name.toUpperCase()} IS BUILT`);
  state.dirtyGround = true;
}

function whereToDrink(state, f) {
  const cistern = state.buildings.find((b) => b.def.rain && b.built >= 1 && b.fill > 0.03);
  if (cistern) return { kind: 'cistern', b: cistern, at: doorstep(cistern), task: 'DRINKING RAINWATER' };
  const well = nearestOf(state, f, (b) => b.id === 'well' && b.built >= 1);
  if (well && (state.goods.water || 0) >= 1) return { kind: 'well', b: well, at: { x: well.x + well.w / 2, y: well.y + well.h + 0.3 }, task: state.waterTaint > 0.1 ? 'DRINKING STAINED WATER' : 'DRINKING AT THE WELL' };
  const hub = nearestHub(state, f);
  if (hub && (state.goods.ale || 0) >= 1) return { kind: 'ale', b: hub, at: doorstep(hub), task: 'DRINKING SMALL ALE' };
  const r = nearestReach(state, f);
  const bank = nearestBankTile(state, f);
  return { kind: 'beck', b: null, at: bank, task: stainAt(state.water, r).R + stainAt(state.water, r).B + stainAt(state.water, r).Y > 0.12 ? 'DRINKING FROM THE STAINED BECK' : 'DRINKING FROM THE BECK' };
}

function nearestBankTile(state, f) {
  const { world } = state;
  let best = { x: f.x, y: f.y }, bd = 1e9;
  for (let y = 0; y < world.H; y++) for (let x = 0; x < world.W; x++) {
    if (world.tiles[y * world.W + x] !== T.BANK) continue;
    const d = Math.hypot(x + 0.5 - f.x, y + 0.5 - f.y);
    if (d < bd) { bd = d; best = { x: x + 0.5, y: y + 0.5 }; }
  }
  return best;
}

export function nearestReach(state, f) {
  let best = 0, bd = 1e9;
  state.world.reaches.forEach((r, i) => { const d = Math.hypot(r.x - f.x, r.y - f.y); if (d < bd) { bd = d; best = i; } });
  return best;
}

export function nearestHub(state, f) { return nearestOf(state, f, (b) => b.def.hub && b.built >= 1); }
function nearestOf(state, f, test) {
  let best = null, bd = 1e9;
  for (const b of state.buildings) { if (!test(b)) continue; const d = dist(f, b); if (d < bd) { bd = d; best = b; } }
  return best;
}
function dist(f, b) { return Math.hypot(b.x + b.w / 2 - f.x, b.y + b.h / 2 - f.y); }
function foodInStore(state) { return (state.goods.bread || 0) + (state.goods.kale || 0) + (state.goods.fish || 0); }
function hoursToDawn(h) { return h >= 21 ? 24 - h + 5.5 : 5.5 - h; }
function bedIn(home, f) {
  const slots = Math.max(1, home.def.houses || 2);
  const i = f.id % slots;
  return { x: home.x + 0.6 + (i % Math.max(1, home.w - 1)) * 0.9, y: home.y + 0.8 + Math.floor(i / Math.max(1, home.w - 1)) * 0.8 };
}
