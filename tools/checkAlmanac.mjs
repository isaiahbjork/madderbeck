// Checks the almanac tables against the contract's effect words and the game's data, and fails
// loudly (exit 1, every problem listed) if anything is off.
// Run from the repo root: /opt/homebrew/bin/node tools/checkAlmanac.mjs

import { almanac, COUNTS } from '../game/src/almanac/index.js';
import { BUILDING } from '../game/src/data/buildings.js';
import { GOODS } from '../game/src/data/goods.js';

// ---- the contract's words (docs/CONTRACT.md, "Content tables")
const OPS = ['give', 'take', 'cheer', 'repute', 'patience', 'pour', 'sick', 'folk', 'flag', 'debt'];
const OP_COMPANIONS = { pour: ['hours'], flag: ['days'] };
const FLAGS = ['noBarge', 'halfPrices', 'doublePrices', 'noFish', 'vatsIdle', 'rain', 'drought', 'spate',
  'frost', 'reedsDead', 'thinCoppice', 'moth', 'fairDay', 'curfew'];
const GOOD_FLAGS = ['doublePrices', 'fairDay'];
const MODS = ['workRate', 'walkRate', 'buildRate', 'growRate', 'foodUse', 'logUse', 'priceMult', 'pourMult',
  'fluxRisk', 'cheerPerDay', 'patiencePerDay', 'reputePerDay', 'stink', 'warmth'];
// multipliers: 1 = no change, kept within 0.3..2.0; added: 0 = no change
const MULTIPLIERS = ['workRate', 'walkRate', 'buildRate', 'growRate', 'foodUse', 'logUse', 'priceMult', 'pourMult', 'fluxRisk'];
const ADDED_PER_DAY = ['cheerPerDay', 'patiencePerDay', 'reputePerDay'];
const ADDED_STEPS = ['stink', 'warmth'];
// keys where a smaller number is the better one
const LESS_IS_BETTER = ['foodUse', 'logUse', 'pourMult', 'fluxRisk', 'stink'];
const TESTS = ['pop', 'sold', 'soldAny', 'clearDays', 'built', 'coin', 'stock', 'day', 'season', 'tier', 'repute', 'patience'];
const STAINS = ['R', 'B', 'Y', 'M'];
const BOLTS = Object.keys(GOODS).filter((g) => GOODS[g].group === 'bolt');

// ---- what a vat makes when fed coloured water (beck/coloursMixInTheVat.js: RB purple, BY green, RY marigold)
const MIXED_BOLT = {
  woadvat: { R: 'boltPurple', Y: 'boltGreen' },
  maddervat: { B: 'boltPurple', Y: 'boltOrange' },
  weldkettle: { B: 'boltGreen', R: 'boltOrange' },
};

const problems = [];
const fail = (where, what) => problems.push(`${where}: ${what}`);

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const hasDigit = (s) => /\d/.test(s);

function checkLength(where, label, s, max) {
  if (typeof s !== 'string' || !s.length) return fail(where, `${label} is missing`);
  if (s.length > max) fail(where, `${label} is ${s.length} chars (max ${max}): "${s}"`);
}

function checkUniqueIds(name, rows) {
  const seen = new Set();
  for (const r of rows) {
    if (!r.id) fail(name, 'a row has no id');
    else if (seen.has(r.id)) fail(name, `id "${r.id}" repeats`);
    seen.add(r.id);
  }
}

function checkGoods(where, obj, { onlyBolts = false } = {}) {
  if (!obj || typeof obj !== 'object') return fail(where, 'goods must be an object');
  for (const [g, n] of Object.entries(obj)) {
    if (!GOODS[g]) fail(where, `"${g}" is not a good in data/goods.js`);
    else if (onlyBolts && !BOLTS.includes(g)) fail(where, `"${g}" is not a bolt`);
    if (!isNum(n) || n < 0) fail(where, `${g} amount ${n} is not a number >= 0`);
  }
}

function checkBuildings(where, obj) {
  for (const [b, n] of Object.entries(obj)) {
    if (!BUILDING[b]) fail(where, `"${b}" is not a building in data/buildings.js`);
    if (!Number.isInteger(n) || n < 1) fail(where, `${b} count ${n} must be a whole number >= 1`);
  }
}

function checkTest(where, test) {
  if (!test || typeof test !== 'object' || !Object.keys(test).length) return fail(where, 'test is empty');
  for (const [k, v] of Object.entries(test)) {
    if (!TESTS.includes(k)) { fail(where, `test key "${k}" is not a contract test`); continue; }
    if (k === 'sold') checkGoods(`${where}.sold`, v, { onlyBolts: true });
    else if (k === 'stock') checkGoods(`${where}.stock`, v);
    else if (k === 'built') checkBuildings(`${where}.built`, v);
    else if (k === 'season' && !(Number.isInteger(v) && v >= 0 && v <= 3)) fail(where, `season ${v} not 0..3`);
    else if (k === 'tier' && !(Number.isInteger(v) && v >= 0 && v <= 3)) fail(where, `tier ${v} not 0..3`);
    else if (k === 'day' && !(Number.isInteger(v) && v >= 1 && v <= 48)) fail(where, `day ${v} not 1..48`);
    else if ((k === 'repute' || k === 'patience') && !(isNum(v) && v > 0 && v <= 1)) fail(where, `${k} ${v} not 0..1`);
    else if (['pop', 'soldAny', 'clearDays', 'coin'].includes(k) && !(Number.isInteger(v) && v >= 1)) fail(where, `${k} ${v} must be a whole number >= 1`);
  }
}

function checkMods(where, mods) {
  if (!mods || typeof mods !== 'object' || !Object.keys(mods).length) return fail(where, 'mods are empty');
  for (const [k, v] of Object.entries(mods)) {
    if (!MODS.includes(k)) { fail(where, `mod "${k}" is not a contract mod`); continue; }
    if (MULTIPLIERS.includes(k)) {
      if (!isNum(v) || v === 1 || v < 0.3 || v > 2.0) fail(where, `${k} ${v} is a multiplier: must be 0.3..2.0 and not 1`);
    } else if (ADDED_PER_DAY.includes(k)) {
      if (!isNum(v) || v === 0 || Math.abs(v) > 0.08) fail(where, `${k} ${v} is added a day: must be 0 < |v| <= 0.08`);
    } else if (ADDED_STEPS.includes(k)) {
      if (!isNum(v) || v === 0 || Math.abs(v) > 3) fail(where, `${k} ${v} is added: must be 0 < |v| <= 3`);
    }
  }
}

// Does this one mod make life better (true) or worse (false)?
function modHelps(k, v) {
  const change = MULTIPLIERS.includes(k) ? v - 1 : v;
  return LESS_IS_BETTER.includes(k) ? change < 0 : change > 0;
}

// Edicts and traits are trades: at least one mod helps and at least one costs.
function checkHelpsAndCosts(where, mods) {
  const vals = Object.entries(mods || {});
  if (!vals.some(([k, v]) => modHelps(k, v)) || !vals.some(([k, v]) => !modHelps(k, v))) {
    fail(where, 'must both help one thing and cost another');
  }
}

// Does this op cost the colony something?
function opCosts(op) {
  if (op.take) return true;
  if (['cheer', 'repute', 'patience'].some((k) => isNum(op[k]) && op[k] < 0)) return true;
  if (op.sick || op.pour) return true;
  if (isNum(op.folk) && op.folk < 0) return true;
  if (op.flag && !GOOD_FLAGS.includes(op.flag)) return true;
  return false;
}

function checkOps(where, fx, { insideDebt = false } = {}) {
  if (!Array.isArray(fx)) return fail(where, 'fx must be a list of ops');
  fx.forEach((op, i) => {
    const at = `${where}[${i}]`;
    const keys = Object.keys(op);
    const main = keys.filter((k) => OPS.includes(k));
    if (main.length !== 1) return fail(at, `an op needs exactly one of ${OPS.join(' ')}; has ${keys.join(',') || 'nothing'}`);
    const name = main[0];
    for (const k of keys) {
      if (k !== name && !(OP_COMPANIONS[name] || []).includes(k)) fail(at, `"${k}" is not allowed beside ${name}`);
    }
    const v = op[name];
    if (name === 'give' || name === 'take') {
      checkGoods(at, v);
      for (const [g, n] of Object.entries(v || {})) if (!(n > 0)) fail(at, `${name} ${g} must be > 0`);
    } else if (['cheer', 'repute', 'patience'].includes(name)) {
      if (!isNum(v) || v === 0 || Math.abs(v) > 0.5) fail(at, `${name} ${v} must be a nudge, 0 < |v| <= 0.5`);
    } else if (name === 'pour') {
      for (const [c, n] of Object.entries(v || {})) {
        if (!STAINS.includes(c)) fail(at, `pour colour "${c}" is not one of ${STAINS.join(' ')}`);
        if (!isNum(n) || n <= 0 || n > 1) fail(at, `pour ${c} ${n} not in 0..1`);
      }
      if (!isNum(op.hours) || op.hours <= 0 || op.hours > 24) fail(at, 'pour needs hours 1..24');
    } else if (name === 'sick') {
      if (!Number.isInteger(v) || v < 1 || v > 6) fail(at, `sick ${v} must be 1..6`);
    } else if (name === 'folk') {
      if (!Number.isInteger(v) || v === 0 || Math.abs(v) > 3) fail(at, `folk ${v} must be a whole number, 1..3 either way`);
    } else if (name === 'flag') {
      if (!FLAGS.includes(v)) fail(at, `flag "${v}" is not a contract flag`);
      if (!Number.isInteger(op.days) || op.days < 1 || op.days > 24) fail(at, 'flag needs days 1..24');
    } else if (name === 'debt') {
      if (insideDebt) fail(at, 'a debt may not hold another debt');
      if (!Number.isInteger(v?.inDays) || v.inDays < 1 || v.inDays > 14) fail(at, `debt inDays ${v?.inDays} must be 1..14`);
      checkLength(at, 'debt text', v?.text, 50);
      checkOps(`${at}.debt.fx`, v?.fx, { insideDebt: true });
      if (!v?.fx?.length) fail(at, 'debt fx is empty');
    }
  });
}

// ---------------------------------------------------------------- counts
const WANT = { dilemmas: 36, edicts: 12, dangers: 12, traits: 24, goals: 16, medals: 48, studies: 12, folk: 48, chains: 20 };
for (const [k, n] of Object.entries(WANT)) if (COUNTS[k] !== n) fail('COUNTS', `${k} is ${COUNTS[k]}, want ${n}`);
if (almanac.seasons.length !== 4) fail('seasons', `has ${almanac.seasons.length}, want 4`);
if (almanac.sayings.length !== 12) fail('sayings', `has ${almanac.sayings.length}, want 12`);
if (almanac.trades.length !== 15) fail('trades', `has ${almanac.trades.length}, want 15`);
if (almanac.charterTiers.length !== 4) fail('charterTiers', 'want 4 tiers');

for (const name of ['dilemmas', 'edicts', 'dangers', 'traits', 'charter', 'medals', 'studies', 'trades', 'chains', 'seasons']) {
  checkUniqueIds(name, almanac[name]);
}

// ---------------------------------------------------------------- dilemmas
for (const d of almanac.dilemmas) {
  const at = `dilemma ${d.id}`;
  checkLength(at, 'title', d.title, 30);
  checkLength(at, 'who', d.who, 24);
  checkLength(at, 'body', d.body, 140);
  checkTest(`${at}.when`, d.when);
  if (!Array.isArray(d.options) || d.options.length < 2 || d.options.length > 3) { fail(at, 'needs 2 or 3 options'); continue; }
  let hasCostlyDebt = false;
  d.options.forEach((o, i) => {
    const oat = `${at} option ${i + 1}`;
    checkLength(oat, 'label', o.label, 28);
    checkLength(oat, 'now', o.now, 60);
    if (!hasDigit(o.now)) fail(oat, `now line has no number: "${o.now}"`);
    checkOps(`${oat}.fx`, o.fx);
    const debts = (o.fx || []).filter((op) => op.debt).map((op) => op.debt);
    const costsSomething = (o.fx || []).some(opCosts) || debts.some((db) => (db.fx || []).some(opCosts));
    if (!costsSomething) fail(oat, 'costs nothing, now or later');
    if (debts.length > 1) fail(oat, 'one debt per option');
    if (debts.length) {
      if (debts[0].fx?.some(opCosts)) hasCostlyDebt = true;
      const head = `LATER, DAY +${debts[0].inDays}: `;
      if (typeof o.later !== 'string' || !o.later.startsWith(head)) fail(oat, `later must start "${head}"; is "${o.later}"`);
      else checkLength(oat, 'later', o.later, 60);
    } else if (o.later !== null) {
      fail(oat, 'later must be null when nothing comes due');
    }
  });
  if (!hasCostlyDebt) fail(at, 'no option has a debt that costs something later');
}

// ---------------------------------------------------------------- edicts, traits, studies
for (const e of almanac.edicts) {
  const at = `edict ${e.id}`;
  checkLength(at, 'name', e.name, 26);
  checkLength(at, 'text', e.text, 80);
  checkLength(at, 'price', e.price, 44);
  if (!hasDigit(e.price)) fail(at, 'price line has no number');
  checkMods(at, e.mods);
  checkHelpsAndCosts(at, e.mods);
}
for (const t of almanac.traits) {
  const at = `trait ${t.id}`;
  checkLength(at, 'name', t.name, 18);
  checkLength(at, 'text', t.text, 70);
  if (!hasDigit(t.text)) fail(at, 'text has no number');
  checkMods(at, t.mods);
  checkHelpsAndCosts(at, t.mods);
}
for (const s of almanac.studies) {
  const at = `study ${s.id}`;
  checkLength(at, 'name', s.name, 24);
  checkLength(at, 'text', s.text, 70);
  if (!hasDigit(s.text)) fail(at, 'text has no number');
  checkMods(at, s.mods);
}

// ---------------------------------------------------------------- dangers
for (const d of almanac.dangers) {
  const at = `danger ${d.id}`;
  checkLength(at, 'name', d.name, 30);
  for (const k of ['sign', 'strikes', 'counter']) checkLength(at, k, d[k], 70);
  if (!hasDigit(d.sign || '')) fail(at, 'sign should say how far ahead, with a number');
}

// ---------------------------------------------------------------- charter and medals
for (const g of almanac.charter) {
  const at = `goal ${g.id}`;
  checkLength(at, 'text', g.text, 44);
  if (!(Number.isInteger(g.tier) && g.tier >= 0 && g.tier <= 3)) fail(at, `tier ${g.tier} not 0..3`);
  checkTest(`${at}.test`, g.test);
}
for (let t = 0; t < 4; t++) {
  const n = almanac.charter.filter((g) => g.tier === t).length;
  if (n !== 4) fail('charter', `tier ${t} has ${n} goals, want 4`);
}
for (const m of almanac.medals) {
  const at = `medal ${m.id}`;
  checkLength(at, 'name', m.name, 24);
  checkLength(at, 'text', m.text, 50);
  checkTest(`${at}.test`, m.test);
}

// ---------------------------------------------------------------- folk and trades
const names = new Set();
for (const n of almanac.names) {
  if (!/^[A-Z][a-z]{2,6}$/.test(n)) fail('names', `"${n}" must be 3..7 letters, capitalised`);
  if (names.has(n)) fail('names', `"${n}" repeats`);
  names.add(n);
}
const WANT_TRADES = ['dyer', 'weaver', 'spinner', 'farmer', 'baker', 'brewer', 'fisher', 'shepherd', 'woodcutter',
  'sawyer', 'quarrier', 'builder', 'hauler', 'bargeman', 'reeve'];
for (const id of WANT_TRADES) if (!almanac.trades.some((t) => t.id === id)) fail('trades', `missing trade ${id}`);
const worked = new Set();
for (const t of almanac.trades) {
  for (const b of t.works || []) {
    if (!BUILDING[b]) fail(`trade ${t.id}`, `"${b}" is not a building`);
    worked.add(b);
  }
}
for (const [id, def] of Object.entries(BUILDING)) {
  if (def.crew && !worked.has(id)) fail('trades', `crewed building ${id} belongs to no trade`);
}

// ---------------------------------------------------------------- chains match the recipes
const sameGoods = (a, b) => {
  const ka = Object.keys(a || {}).sort();
  const kb = Object.keys(b || {}).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]);
};
const show = (o) => JSON.stringify(o);
for (const c of almanac.chains) {
  const at = `chain ${c.id}`;
  checkLength(at, 'name', c.name, 30);
  checkLength(at, 'note', c.note, 80);
  if (!Array.isArray(c.steps) || c.steps.length < 2) { fail(at, 'needs at least 2 steps'); continue; }
  c.steps.forEach((s, i) => {
    const sat = `${at} step ${i + 1} (${s.building})`;
    const def = BUILDING[s.building];
    if (!def) return fail(sat, 'not a building in data/buildings.js');
    checkGoods(`${sat}.in`, s.in);
    checkGoods(`${sat}.out`, s.out);
    if (def.recipe) {
      if (!sameGoods(s.in, def.recipe.in)) fail(sat, `in ${show(s.in)} != recipe ${show(def.recipe.in)}`);
      let want = def.recipe.out;
      if (s.water) {
        const mixed = MIXED_BOLT[s.building]?.[s.water];
        if (!mixed) fail(sat, `${s.building} fed ${s.water} water makes no mixed bolt`);
        else want = { [mixed]: Object.values(def.recipe.out)[0] };
      }
      if (!sameGoods(s.out, want)) fail(sat, `out ${show(s.out)} != recipe ${show(want)}`);
    } else if (def.crop) {
      if (Object.keys(s.in || {}).length) fail(sat, 'a crop takes nothing in');
      if (!sameGoods(s.out, { [def.crop.good]: def.crop.yield })) fail(sat, `out ${show(s.out)} != crop ${def.crop.good} x${def.crop.yield}`);
    } else if (def.barge) {
      const [[bolt, n] = []] = Object.entries(s.in || {});
      if (!BOLTS.includes(bolt)) fail(sat, 'the staithe sells bolts');
      else if (!sameGoods(s.out, { coin: GOODS[bolt].price * n })) fail(sat, `out should be ${GOODS[bolt].price * n} coin`);
    } else if (!sameGoods(s.in, s.out)) {
      fail(sat, 'a building with no recipe only passes goods through');
    }
    if (s.water && !STAINS.includes(s.water)) fail(sat, `water "${s.water}" is not a stain`);
  });
}

// ---------------------------------------------------------------- seasons and sayings
const FLOWS = [1.45, 0.6, 1.0, 0.8];
almanac.seasons.forEach((s, i) => {
  const at = `season ${s.id}`;
  checkLength(at, 'name', s.name, 20);
  checkLength(at, 'text', s.text, 80);
  if (s.days !== 12) fail(at, 'days must be 12');
  if (s.flow !== FLOWS[i]) fail(at, `flow ${s.flow}, want ${FLOWS[i]}`);
  const canSow = Object.values(BUILDING).filter((b) => b.crop && b.crop.seasons.includes(i)).map((b) => b.crop.good);
  const sow = [...(s.sow || [])].sort().join(',');
  if (sow !== [...new Set(canSow)].sort().join(',')) fail(at, `sow [${sow}] != crops that grow then [${canSow}]`);
});
almanac.sayings.forEach((s, i) => checkLength(`saying ${i + 1}`, 'text', s, 60));

// ---------------------------------------------------------------- verdict
if (problems.length) {
  console.error(`\nALMANAC CHECK FAILED: ${problems.length} problem(s)\n`);
  for (const p of problems) console.error('  x ' + p);
  console.error('');
  process.exit(1);
}
console.log('almanac ok:', JSON.stringify(COUNTS));
