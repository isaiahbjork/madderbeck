// Five needs that pull against the work: food, water, rest, warmth and cheer. Water is the one the
// beck decides: a draught from a well that runs coloured brings the flux. Winter burns the logs the
// vats and the bakehouse also want.
import { stainTotal } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { tell, warned } from './newsOfTheDay.js';
import { mod, traitMod } from './effectsEdictsAndDebts.js';
import { take } from './workshopsTurnGoods.js';

export const HUNGRY = 0.35, THIRSTY = 0.35, WEARY = 0.18;

export function needsWearDown(state, f, hours) {
  const n = f.needs;
  const working = f.now && f.now.kind === 'work' && f.arrived;
  n.food = clamp(n.food - (hours / 28) * mod(state, 'foodUse') * traitMod(f, 'foodUse') * (working ? 1.15 : 1));
  n.water = clamp(n.water - (hours / 20) * (state.time.weather === 'drought' ? 1.3 : 1));
  if (f.pose === 'sleep' || f.pose === 'sick') n.rest = clamp(n.rest + hours / 6);
  else n.rest = clamp(n.rest - (hours / 30) * (working ? 1.2 : 1));
  // warmth: only winter and hard frost bite; a lit home or the hearth hall keeps it
  const cold = state.time.season === 3 || state.time.weather === 'frost' || state.time.weather === 'snow';
  if (cold) {
    const warm = isWarmHere(state, f);
    n.warmth = clamp(n.warmth + (warm ? hours / 4 : -(hours / 16) / (1 + mod(state, 'warmth') * 0.25)));
  } else n.warmth = clamp(n.warmth + hours / 6);
  // cheer drifts toward what the colony gives it
  const target = cheerTarget(state, f);
  n.cheer = clamp(n.cheer + (target - n.cheer) * Math.min(1, hours / 20) + (mod(state, 'cheerPerDay') + traitMod(f, 'cheerPerDay')) * hours / 24);
  f.mood = (n.food + n.water + n.rest + n.warmth + n.cheer * 1.5) / 5.5;
  if (f.sick) {
    f.sickHours += hours;
    const healer = state.buildings.find((b) => b.def.heals && b.built >= 1 && b.present > 0);
    const mends = healer ? 30 : 60;
    if (f.sickHours >= mends) { f.sick = false; f.sickHours = 0; tell(state, 'good', `${f.name} IS UP AND ABOUT AGAIN`); }
  }
}

function cheerTarget(state, f) {
  let t = 0.62;
  const home = state.buildings.find((b) => b.uid === f.home);
  if (!home) t -= 0.25;
  if (home) {
    for (const b of state.buildings) {
      if (b.built < 1) continue;
      const d = Math.hypot(b.x + b.w / 2 - (home.x + home.w / 2), b.y + b.h / 2 - (home.y + home.h / 2));
      if (b.def.stink && b.active && d < b.def.stink + 2) t -= 0.18 + mod(state, 'stink') * 0.05;
      if (b.def.cheer && d < 8) t += b.def.cheer * 0.08 * (b.def.recipe ? (b.active ? 1 : 0.3) : 1);
    }
  }
  t -= state.pop.sick * 0.03;
  if (state.goods.ale > 0) t += 0.05;
  if ((state.goods.bread || 0) + (state.goods.kale || 0) + (state.goods.fish || 0) < 4) t -= 0.15;
  return clamp(t);
}

function isWarmHere(state, f) {
  if ((state.goods.logs || 0) <= 0) return false;
  const near = (b, r) => Math.hypot(b.x + b.w / 2 - f.x, b.y + b.h / 2 - f.y) <= r;
  if (state.buildings.some((b) => b.def.warm && b.built >= 1 && near(b, b.def.warm))) return true;
  return f.insideOf != null && f.pose === 'sleep';
}

// Homes burn logs on cold nights: one more mouth the coppice has to feed.
export function homesBurnLogs(state, hours) {
  const cold = state.time.season === 3 || state.time.weather === 'frost' || state.time.weather === 'snow';
  if (!cold) return;
  const homes = state.buildings.filter((b) => b.def.houses && b.built >= 1);
  const hall = state.buildings.find((b) => b.def.warm && b.built >= 1);
  let burn = 0;
  for (const h of homes) {
    if (hall && Math.hypot(hall.x - h.x, hall.y - h.y) <= hall.def.warm) continue;
    burn += 0.09 * hours * mod(state, 'logUse');
  }
  if (hall) burn += 0.25 * hours * mod(state, 'logUse');
  take(state, 'logs', burn);
  if ((state.goods.logs || 0) <= 0) warned(state, 'logs', 'The log store stood empty on a cold night');
}

// Eat one meal from the store: bread, then kale, then trout.
export function eatAMeal(state, f) {
  for (const g of ['bread', 'kale', 'fish']) {
    if ((state.goods[g] || 0) >= 1) { take(state, g, 1); f.needs.food = clamp(f.needs.food + 0.72); return g; }
  }
  warned(state, 'food', `${cap(f.name)} found nothing to eat`);
  return null;
}

// Drink: the cistern's rain if there is any, else the well's draughts, else small ale, else the beck itself.
// Returns the stain of what was drunk.
export function takeADrink(state, f, source) {
  let stain = 0;
  if (source === 'cistern') {
    const c = state.buildings.find((b) => b.def.rain && b.built >= 1 && b.fill > 0.03);
    if (c) { c.fill = Math.max(0, c.fill - 0.025); stain = 0; }
  } else if (source === 'ale') { take(state, 'ale', 1); stain = 0; }
  else if (source === 'well') { take(state, 'water', 1); stain = state.waterTaint || 0; }
  else { stain = stainTotal(state.water && f.beckStain ? f.beckStain : { R: 0 }); }
  f.needs.water = clamp(f.needs.water + 0.8);
  const wash = state.buildings.some((b) => b.def.health && b.built >= 1 && b.active) ? 0.5 : 1;
  const risk = stain * 0.55 * mod(state, 'fluxRisk') * traitMod(f, 'fluxRisk') * wash;
  if (!f.sick && stain > 0.1 && state.roll() < risk) {
    f.sick = true; f.sickHours = 0;
    tell(state, 'bad', `${f.name} HAS THE FLUX · DRANK STAINED WATER`);
    warned(state, 'flux', `${cap(f.name)} took the flux from stained water`);
  }
  return stain;
}

function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function cap(s) { return s.charAt(0) + s.slice(1).toLowerCase(); }
