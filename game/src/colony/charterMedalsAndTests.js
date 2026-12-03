// The charter's sixteen goals climb Hamlet -> Dyers' Row -> Guild Town -> Royal Warrant; each tier
// unlocks buildings. Goals, medals and dilemma cards all use the same small test words.
import { almanac } from '../almanac/index.js';
import { BOLT_IDS } from '../data/goods.js';
import { tell, riseFrom } from './newsOfTheDay.js';
import { countTheSeats } from './effectsEdictsAndDebts.js';

export function passesTest(state, test) {
  for (const [k, v] of Object.entries(test || {})) {
    if (!holds(state, k, v)) return false;
  }
  return true;
}

function holds(state, k, v) {
  switch (k) {
    case 'pop': return state.folk.length >= v;
    case 'sold': return Object.entries(v).every(([g, n]) => (state.stats.sold[g] || 0) >= n);
    case 'soldAny': return state.stats.soldAny >= v;
    case 'clearDays': return state.stats.clearStreak >= v;
    case 'built': return Object.entries(v).every(([id, n]) => state.buildings.filter((b) => b.id === id && b.built >= 1).length >= n);
    case 'coin': return (state.goods.coin || 0) >= v;
    case 'stock': return Object.entries(v).every(([g, n]) => (state.goods[g] || 0) >= n);
    case 'day': return state.time.totalDays + 1 >= v;
    case 'season': return state.time.season === v;
    case 'tier': return state.charter.tier >= v;
    case 'repute': return state.repute >= v;
    case 'patience': return state.netherby.patience >= v;
    default: return false;
  }
}

// How far along a test is, for the charter's progress column: "3/8".
export function progressOf(state, test) {
  const [k, v] = Object.entries(test || {})[0] || [];
  switch (k) {
    case 'pop': return `${state.folk.length}/${v}`;
    case 'sold': { const [g, n] = Object.entries(v)[0]; return `${state.stats.sold[g] || 0}/${n}`; }
    case 'soldAny': return `${state.stats.soldAny}/${v}`;
    case 'clearDays': return `${state.stats.clearStreak}/${v}`;
    case 'built': { const [id, n] = Object.entries(v)[0]; return `${state.buildings.filter((b) => b.id === id && b.built >= 1).length}/${n}`; }
    case 'coin': return `${Math.floor(state.goods.coin || 0)}/${v}`;
    case 'stock': { const [g, n] = Object.entries(v)[0]; return `${Math.floor(state.goods[g] || 0)}/${n}`; }
    case 'repute': return `${Math.round(state.repute * 100)}%`;
    default: return '';
  }
}

export function checkTheCharter(state) {
  for (const g of state.charter.goals) {
    const def = almanac.charter.find((c) => c.id === g.id);
    if (!def) continue;
    if (!g.done && passesTest(state, def.test)) {
      g.done = true;
      tell(state, 'good', `CHARTER: ${g.text.toUpperCase()}`);
    }
    g.progress = g.done ? 'DONE' : progressOf(state, def.test);
  }
  const tier = state.charter.tier;
  const mine = state.charter.goals.filter((g) => g.tier === tier);
  if (tier < 3 && mine.length && mine.every((g) => g.done)) {
    state.charter.tier = tier + 1;
    state.charter.tierName = almanac.charterTiers[tier + 1];
    tell(state, 'good', `MADDERBECK IS NOW A ${state.charter.tierName.toUpperCase()} · NEW BUILDINGS UNLOCKED`);
    countTheSeats(state);
  }
  state.charter.tierName = almanac.charterTiers[state.charter.tier];
}

export function awardMedals(state) {
  for (const m of almanac.medals) {
    if (state.medals.includes(m.id)) continue;
    if (passesTest(state, m.test)) {
      state.medals.push(m.id);
      tell(state, 'good', `MEDAL: ${m.name.toUpperCase()}`);
      const hall = state.buildings.find((b) => b.def.hub);
      if (hall) riseFrom(state, hall.x + 1.5, hall.y, `MEDAL · ${m.name.toUpperCase()}`);
    }
  }
}

export function boltsInStore(state) { return BOLT_IDS.reduce((s, id) => s + (state.goods[id] || 0), 0); }

// The crown's warrant: the last tier's goals all met.
export function warrantWon(state) {
  return state.charter.goals.length > 0 && state.charter.goals.every((g) => g.done);
}
