// Downstream: the cloth barge calls at the staithe every fourth day and buys every bolt in store
// (but will not tie up in fouled water), and Netherby, the village below, counts the hours the beck
// comes to them coloured. Its patience is the colony's licence to dye at all.
import { GOODS, BOLT_IDS } from '../data/goods.js';
import { stainAt, stainTotal, FOUL, TAINT, colourOf } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { tell, warned, riseFrom } from './newsOfTheDay.js';
import { mod } from './effectsEdictsAndDebts.js';

export const BARGE_EVERY = 4;

export function netherbyReach(state) { return state.water.R.length - 4; }

export function netherbyCountsTheHour(state) {
  const at = stainAt(state.water, netherbyReach(state));
  const s = stainTotal(at);
  const nb = state.netherby;
  if (s >= TAINT) {
    nb.patience = Math.max(0, nb.patience - s * 0.014 + mod(state, 'patiencePerDay') / 24);
    state.today.stainHours += 1;
    if (nb.patience < 0.45) warned(state, 'netherby', `Netherby saw ${colourOf(at)} water at the washing place`);
  } else {
    nb.patience = Math.min(1, nb.patience + 0.0035 + mod(state, 'patiencePerDay') / 24);
    state.today.clearHours += 1;
  }
  nb.text = nb.patience > 0.7 ? 'content' : nb.patience > 0.45 ? 'grumbling' : nb.patience > 0.2 ? 'angry' : 'marching';
  state.today.netherbyHours.push(colourOf(at));
}

export function bargeDayIs(state) { return state.time.totalDays % BARGE_EVERY === BARGE_EVERY - 1; }
export function nextBargeDay(state) {
  const today = state.time.totalDays + 1;
  return today + ((BARGE_EVERY - (today % BARGE_EVERY)) % BARGE_EVERY);
}

export function theBargeCalls(state) {
  const staithe = state.buildings.find((b) => b.def.barge && b.built >= 1);
  if (!staithe) return;
  if (state.flags.noBarge) { tell(state, 'warn', 'NO BARGE TODAY'); return; }
  if (stainTotal(stainAt(state.water, staithe.reach)) >= FOUL) {
    tell(state, 'bad', 'THE BARGE WOULD NOT TIE UP IN FOULED WATER');
    warned(state, 'barge', 'The barge passed the staithe: fouled water');
    return;
  }
  let coin = 0, bolts = 0;
  const price = mod(state, 'priceMult') * (0.6 + state.repute * 0.8) * (state.flags.halfPrices ? 0.5 : 1) * (state.flags.doublePrices ? 2 : 1) * (state.flags.fairDay ? 1.5 : 1) * (1 + (state.fulled || 0) * 0.5);
  const rainy = state.time.weather === 'rain' || state.time.weather === 'spate';
  for (const id of BOLT_IDS) {
    const n = Math.floor(state.goods[id] || 0);
    if (!n) continue;
    const each = Math.round(GOODS[id].price * price);
    coin += each * n; bolts += n;
    state.goods[id] -= n;
    state.stats.sold[id] = (state.stats.sold[id] || 0) + n;
    state.today.sold[id] = (state.today.sold[id] || 0) + n;
  }
  state.stats.soldAny += bolts;
  if (bolts) {
    state.repute = Math.max(0, Math.min(1, state.repute + bolts * (state.fastShare - 0.5) * (rainy ? 0.03 : 0.012)));
    state.fastShare = Math.max(0.2, state.fastShare - 0.15);
  }
  state.goods.coin = (state.goods.coin || 0) + coin;
  state.today.coin += coin;
  state.stats.coinEarned += coin;
  if ((state.goods.grain || 0) < 25 && state.goods.coin >= 12) { state.goods.coin -= 12; state.goods.grain += 20; tell(state, 'plain', 'BOUGHT 20 BARLEY OFF THE BARGE FOR 12 COIN'); }
  if (bolts) { tell(state, 'good', `THE BARGE TOOK ${bolts} BOLTS FOR ${coin} COIN`); riseFrom(state, staithe.x + 1.5, staithe.y, `+${coin} COIN`); }
  else tell(state, 'warn', 'THE BARGE CALLED AND WENT AWAY EMPTY');
  state.lastBarge = { day: state.time.totalDays + 1, bolts, coin };
}

// The barge is due later today: a boat on the beck at the staithe, for the map to draw.
export function bargeAtTheStaithe(state) {
  return bargeDayIs(state) && state.time.hour >= 8 && state.time.hour < 16;
}
