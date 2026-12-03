// Every workshop, every hour: take its inputs, turn them with its crew's hours into its outputs,
// pour what it pours into the beck, and say why when it stands idle. Dye vats dye with what the
// water feeds them; clear-water trades spoil when the beck runs coloured past their intake.
import { GOODS } from '../data/goods.js';
import { stainAt, stainTotal, TAINT, FOUL } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { whatThisVatWillDye } from '../beck/coloursMixInTheVat.js';
import { riseFrom, tell, warned } from './newsOfTheDay.js';
import { mod } from './effectsEdictsAndDebts.js';

export function readTheIntakes(state) {
  for (const b of state.buildings) {
    if (b.reach < 0) continue;
    b.water = stainAt(state.water, b.reach);
    if (b.def.dye) b.makes = whatThisVatWillDye(b.def, b.water);
  }
}

// Called once per sim step after the folk have moved: `present` counts crew standing at their posts.
export function turnGoods(state, hours) {
  const water = state.water;
  water.pouring.length = 0;
  water.filters.fill(1);
  water.gates.fill(1);
  const winter = state.time.season === 3;
  const night = state.time.hour >= 21 || state.time.hour < 5;
  for (const b of state.buildings) {
    if (b.built < 1) continue;
    const d = b.def;
    // the beck's own works
    if (d.cleans && !winter && !state.flags.reedsDead) water.filters[Math.min(water.R.length - 1, b.reach + 1)] *= 1 - d.cleans;
    if (d.holds && b.reach >= 0) water.filters[Math.min(water.R.length - 1, b.reach + 1)] *= 1 - d.holds;
    if (d.sluice) {
      b.active = !night;
      water.gates[Math.min(water.R.length - 1, b.reach + 1)] = night ? 1.7 : 0.1;
    }
    if (d.rain) b.fill = Math.min(1, b.fill + (state.time.weather === 'rain' || state.time.weather === 'spate' || state.time.weather === 'snow' ? 0.05 : 0.002) * hours);
    if (d.crop) { growTheCrop(state, b, hours); continue; }
    if (!d.recipe) { b.active = b.present > 0; continue; }
    workTheRecipe(state, b, hours);
  }
}

function growTheCrop(state, b, hours) {
  const c = b.crop, crop = b.def.crop;
  const inSeason = crop.seasons.includes(state.time.season);
  b.active = b.present > 0;
  if (c.sown && !c.ripe && inSeason) {
    const tended = b.present > 0 ? 1.35 : 1;
    const drought = state.time.weather === 'drought' ? 0.6 : 1;
    c.stage = Math.min(1, c.stage + (hours / (crop.days * 24)) * tended * drought * mod(state, 'growRate'));
    if (c.stage >= 1) { c.ripe = true; tell(state, 'good', `${b.def.name.toUpperCase()} IS RIPE`); }
  }
  if (!inSeason && c.sown && !c.ripe && state.time.season === 3) { c.sown = false; c.stage = 0; }
  if (b.present > 0) {
    b.work += (hours * b.present) / (c.ripe ? 3 : 2);
    if (b.work >= 1) {
      b.work = 0;
      if (!c.sown && inSeason) { c.sown = true; c.stage = 0.02; b.rowTurn++; }
      else if (c.ripe) {
        const tiredCut = crop.good === 'woad' && c.tired >= 2 ? 0.5 : 1;
        const n = Math.round(crop.yield * tiredCut);
        give(state, crop.good, n);
        riseFrom(state, b.x + b.w / 2, b.y, `+${n} ${GOODS[crop.good].name.toUpperCase()}`);
        c.ripe = false; c.sown = false; c.stage = 0; c.crops++;
        if (b.def.crop && b.id === 'woadplot') c.tired = Math.min(2, c.tired + 1);
        else c.tired = Math.max(0, c.tired - 1);
      }
    }
  }
}

function workTheRecipe(state, b, hours) {
  const d = b.def, r = d.recipe;
  b.flag = null;
  if (d.water === 'clear' && stainTotal(b.water) >= TAINT) b.flag = 'tainted';
  if (d.flow && (state.time.flow < 0.6 || state.water.ice > 0.5)) { b.flag = 'nowater'; b.active = false; b.missing = 'the flow'; return; }
  if (b.id === 'fishweir' && (state.flags.noFish || b.flag === 'tainted')) {
    if (b.flag === 'tainted' && !state.flags.noFish) { state.flags.noFish = 6; tell(state, 'bad', 'FISH KILL AT THE TROUT WEIR · NO TROUT FOR 6 DAYS'); warned(state, 'fish', 'The beck ran coloured past the trout weir'); }
    b.active = false; b.missing = 'live trout'; return;
  }
  if (state.flags.vatsIdle && d.dye) { b.active = false; b.missing = 'the guild\'s leave'; return; }
  if (b.present <= 0) { b.active = false; b.missing = null; return; }
  // a new batch takes its inputs up front
  if (!b.loaded) {
    const missing = Object.entries(r.in).find(([g, n]) => (state.goods[g] || 0) < n);
    if (missing) { b.active = false; b.missing = GOODS[missing[0]].name; return; }
    for (const [g, n] of Object.entries(r.in)) take(state, g, n);
    b.loaded = true;
  }
  b.missing = null;
  b.active = true;
  if (state.time.hour >= 20 || state.time.hour < 5) b.workedLate = true;
  b.work += (hours * b.present * mod(state, 'workRate')) / r.hours;
  if (d.pours) pour(state, b, d.pours, hours);
  if (d.burns) take(state, 'logs', d.burns.logs * hours);
  if (b.work >= 1) {
    b.work = 0; b.loaded = false;
    finishTheBatch(state, b);
  }
}

function pour(state, b, pours, hours) {
  const m = mod(state, 'pourMult');
  const p = { reach: b.reach, R: 0, B: 0, Y: 0, M: 0 };
  for (const [s, v] of Object.entries(pours)) p[s] = v * m;
  state.water.pouring.push(p);
  b.poured = (b.poured || 0) + hours;
}

function finishTheBatch(state, b) {
  const d = b.def;
  let out = { ...d.recipe.out };
  if (d.dye) out = { [b.makes || Object.keys(out)[0]]: 1 };
  if (b.id === 'coppice' && state.flags.thinCoppice) out.logs = Math.max(1, Math.floor(out.logs / 2));
  if (b.id === 'sheepfold' && state.flags.moth) out.wool = Math.max(1, Math.floor(out.wool / 2));
  if (b.id === 'brewhouse' && b.flag === 'tainted') { out.ale = 2; tell(state, 'warn', 'THE ALE CAME OUT SOUR · STAINED WATER IN THE MASH'); }
  if (b.id === 'well' && b.flag === 'tainted') {
    state.waterTaint = Math.min(1, (state.waterTaint || 0) * 0.7 + stainTotal(b.water) * 0.9);
    warned(state, 'well', `The well drew ${colourWord(b.water)} water`);
  } else if (b.id === 'well') state.waterTaint = (state.waterTaint || 0) * 0.85;
  if (b.id === 'scourhouse' && b.flag === 'tainted') state.repute = Math.max(0, state.repute - 0.01);
  if (d.fixes) state.fastShare = Math.min(1, state.fastShare + 0.08);
  if (d.fulls) state.fulled = Math.min(1, (state.fulled || 0) + 0.1);
  for (const [g, n] of Object.entries(out)) {
    give(state, g, n);
    if (GOODS[g].group === 'bolt') {
      state.today.notes.push(`${b.def.name}: a ${GOODS[g].name.toLowerCase()}`);
      const tenter = state.buildings.find((t) => t.def.dries && t.built >= 1 && t.drying.length < t.def.dries);
      if (tenter) tenter.drying.push(g);
    }
    riseFrom(state, b.x + b.w / 2, b.y, `+${n} ${GOODS[g].name.toUpperCase()}`, g === 'boltMud' ? 'bad' : 'good');
  }
  b.batches = (b.batches || 0) + 1;
  b.carryOut = Object.keys(out)[0] || null;
}

export function give(state, g, n) {
  state.goods[g] = (state.goods[g] || 0) + n;
  state.today.made[g] = (state.today.made[g] || 0) + n;
}
export function take(state, g, n) {
  const had = state.goods[g] || 0;
  const t = Math.min(had, n);
  state.goods[g] = had - t;
  state.today.used[g] = (state.today.used[g] || 0) + t;
  return t;
}

export function colourWord(c) {
  const r = c.R || 0, b = c.B || 0, y = c.Y || 0;
  if (r > 0.12 && b > 0.12) return 'purple';
  if (b > 0.12 && y > 0.12) return 'green';
  if (r > 0.12 && y > 0.12) return 'marigold';
  if (r >= b && r >= y && r > 0.05) return 'red';
  if (b >= y && b > 0.05) return 'blue';
  if (y > 0.05) return 'yellow';
  return (c.M || 0) > 0.05 ? 'muddy' : 'clear';
}

export function fouled(b) { return stainTotal(b.water) >= FOUL; }
