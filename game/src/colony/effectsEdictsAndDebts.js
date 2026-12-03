// Choices that cost something later. A dilemma's option, an edict or a debt is a list of effect
// ops (give, take, cheer, repute, patience, pour, sick, folk, flag, debt); a debt is an effect
// that waits in the dock ("COMES DUE · DAY 31") and then lands, whether the player is ready or not.
import { almanac } from '../almanac/index.js';
import { dumpIntoTheBeck } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { tell, warned } from './newsOfTheDay.js';
import { passesTest } from './charterMedalsAndTests.js';

const MULTIPLIED = new Set(['workRate', 'walkRate', 'buildRate', 'growRate', 'foodUse', 'logUse', 'priceMult', 'pourMult', 'fluxRisk']);

// The colony's standing numbers, from its passed edicts and the studies its pattern loft has learned.
export function gatherMods(state) {
  const m = {};
  const sources = [
    ...state.edicts.passed.map((id) => almanac.edicts.find((e) => e.id === id)),
    ...state.studies.map((id) => almanac.studies.find((s) => s.id === id)),
  ].filter(Boolean);
  for (const s of sources) {
    for (const [k, v] of Object.entries(s.mods || {})) {
      if (MULTIPLIED.has(k)) m[k] = (m[k] ?? 1) * v; else m[k] = (m[k] ?? 0) + v;
    }
  }
  state.mods = m;
}

export function mod(state, key) {
  const v = state.mods[key];
  return MULTIPLIED.has(key) ? (v ?? 1) : (v ?? 0);
}

// One folk's own multiplier from their traits (walkRate, workRate...).
export function traitMod(f, key) {
  let v = MULTIPLIED.has(key) ? 1 : 0;
  for (const id of f.traits || []) {
    const t = almanac.traits.find((tt) => tt.id === id);
    const x = t?.mods?.[key];
    if (x == null) continue;
    if (MULTIPLIED.has(key)) v *= x; else v += x;
  }
  return v;
}

export function applyEffects(state, fx, why = '') {
  for (const op of fx || []) {
    if (op.give) for (const [g, n] of Object.entries(op.give)) state.goods[g] = (state.goods[g] || 0) + n;
    if (op.take) for (const [g, n] of Object.entries(op.take)) state.goods[g] = Math.max(0, (state.goods[g] || 0) - n);
    if (op.cheer) for (const f of state.folk) f.needs.cheer = clamp01(f.needs.cheer + op.cheer);
    if (op.repute) state.repute = clamp01(state.repute + op.repute);
    if (op.patience) state.netherby.patience = clamp01(state.netherby.patience + op.patience);
    if (op.pour) {
      const vat = state.buildings.find((b) => b.def.dye && b.built >= 1) || state.buildings.find((b) => b.reach >= 0);
      const at = vat ? vat.reach : 10;
      dumpIntoTheBeck(state.water, at, op.pour);
      warned(state, 'pour', 'Liquor was poured in the beck by choice');
    }
    if (op.sick) {
      const well = state.folk.filter((f) => !f.sick);
      for (let i = 0; i < op.sick && well.length; i++) {
        const f = well.splice(Math.floor(state.roll() * well.length), 1)[0];
        f.sick = true; f.sickHours = 0;
      }
    }
    if (op.folk > 0) for (let i = 0; i < op.folk; i++) state.arrivals = (state.arrivals || 0) + 1;
    if (op.folk < 0) for (let i = 0; i < -op.folk; i++) state.leavers = (state.leavers || 0) + 1;
    if (op.flag) state.flags[op.flag] = op.days || 3;
    if (op.debt) {
      const day = state.time.totalDays + 1 + op.debt.inDays;
      state.debts.push({ day, text: op.debt.text, fx: op.debt.fx || [], why });
      state.debts.sort((a, b) => a.day - b.day);
    }
  }
}

export function debtsComeDue(state) {
  const today = state.time.totalDays + 1;
  const due = state.debts.filter((d) => d.day <= today);
  state.debts = state.debts.filter((d) => d.day > today);
  for (const d of due) {
    applyEffects(state, d.fx, d.why);
    tell(state, 'bad', `COME DUE: ${d.text.toUpperCase()}`);
    warned(state, 'debt', `Came due: ${d.text}`);
  }
}

// Every few days the colony is asked something. Cards whose `when` holds and that have not been asked before.
export function maybeAskADilemma(state) {
  const today = state.time.totalDays + 1;
  if (state.dilemma || today < state.nextDilemmaDay) return;
  state.asked = state.asked || [];
  const open = almanac.dilemmas.filter((d) => !state.asked.includes(d.id) && passesTest(state, d.when || {}));
  if (!open.length) return;
  const d = open[Math.floor(state.roll() * open.length)];
  state.asked.push(d.id);
  state.dilemma = withDueDays(state, d);
  state.nextDilemmaDay = today + 3;
  tell(state, 'warn', `${d.who.toUpperCase()}: ${d.title.toUpperCase()}`);
}

// Turns "LATER, DAY +9:" into the real day the debt lands.
export function withDueDays(state, d) {
  const today = state.time.totalDays + 1;
  return {
    ...d,
    options: d.options.map((o) => {
      const debt = (o.fx || []).find((op) => op.debt);
      const later = o.later ? o.later.replace(/DAY \+?(\d+)/i, (_, n) => `DAY ${today + Number(n)}`) : null;
      return { ...o, later: debt && later ? later.replace(/DAY \d+/, `DAY ${today + debt.debt.inDays}`) : later };
    }),
  };
}

export function answerTheDilemma(state, i) {
  const d = state.dilemma;
  if (!d || !d.options[i]) return;
  applyEffects(state, d.options[i].fx, d.title);
  tell(state, 'plain', `${d.title.toUpperCase()}: ${d.options[i].label.toUpperCase()}`);
  state.dilemma = null;
}

export function passTheEdict(state, id) {
  if (state.edicts.seats <= 0 || state.edicts.passed.includes(id)) return false;
  const e = almanac.edicts.find((x) => x.id === id);
  if (!e) return false;
  state.edicts.passed.push(id);
  gatherMods(state);
  countTheSeats(state);
  tell(state, 'plain', `EDICT PASSED: ${e.name.toUpperCase()} · ${e.price.toUpperCase()}`);
  return true;
}

export function countTheSeats(state) {
  const hall = state.buildings.some((b) => b.def.edicts && b.built >= 1);
  state.edicts.seats = hall ? Math.max(0, state.charter.tier + 1 - state.edicts.passed.length) : 0;
}

export function tickTheFlags(state) {
  for (const k of Object.keys(state.flags)) {
    state.flags[k] -= 1;
    if (state.flags[k] <= 0) delete state.flags[k];
  }
}

function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
