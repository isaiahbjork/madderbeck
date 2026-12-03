// The dangers of the almanac, struck at dawn when their sign has shown: a spate floods the tenters on
// the bank, moth gets into fleece left lying, a vat stoked late in a drought catches fire, hard frost
// sickens the cold, Netherby turns the barge back, an over-cut coppice thins, an empty larder weakens.
import { tell, warned } from './newsOfTheDay.js';
import { take } from './workshopsTurnGoods.js';

export function dangersStrike(state) {
  const d = (state.dangers = state.dangers || { woolDays: 0, cutDays: 0, lastCry: -99 });
  const day = state.time.totalDays + 1;
  const w = state.time.weather;

  // spring spate: the tenter grounds by the beck lose the day's bolts to mud
  if (w === 'spate') {
    for (const t of state.buildings) {
      if (!t.def.dries || t.built < 1 || t.reach < 0 || !t.drying.length) continue;
      const n = Math.ceil(t.drying.length / 3);
      for (let i = 0; i < n; i++) {
        const g = t.drying.pop();
        if (g && (state.goods[g] || 0) > 0) { state.goods[g] -= 1; state.goods.boltMud = (state.goods.boltMud || 0) + 1; }
      }
      tell(state, 'bad', `THE SPATE CAME OVER THE TENTERS · ${n} BOLTS MUDDIED`);
      warned(state, 'spate', 'The spate flooded the tenter ground on the bank');
    }
  }

  // moth: more than 20 fleece lying unspun three mornings running
  d.woolDays = (state.goods.wool || 0) > 20 ? d.woolDays + 1 : 0;
  if (d.woolDays >= 3) {
    const lost = Math.floor((state.goods.wool || 0) / 3);
    take(state, 'wool', lost);
    d.woolDays = 0;
    tell(state, 'bad', `MOTH IN THE FLEECE · ${lost} LOST`);
    warned(state, 'moth', 'Moth got into fleece left lying unspun');
  }

  // vat fire: a dye vat worked past dusk in a drought
  if (w === 'drought') {
    const bell = state.buildings.some((b) => b.def.bell && b.built >= 1);
    for (const b of state.buildings) {
      if (!b.def.dye || b.built < 1 || !b.workedLate) continue;
      if (state.roll() < (bell ? 0.06 : 0.14)) {
        b.built = 0.3; b.loaded = false;
        take(state, 'cloth', 2);
        tell(state, 'bad', `FIRE AT THE ${b.def.name.toUpperCase()} · IT MUST BE REBUILT`);
        warned(state, 'fire', `The ${b.def.name.toLowerCase()} caught fire, stoked past dusk in a drought`);
        state.dirtyGround = true;
      }
    }
  }
  for (const b of state.buildings) b.workedLate = false;

  // hard frost: the coldest two fall sick
  if (w === 'frost') {
    const cold = state.folk.filter((f) => !f.sick && f.needs.warmth < 0.3).sort((a, b) => a.needs.warmth - b.needs.warmth).slice(0, 2);
    for (const f of cold) { f.sick = true; f.sickHours = 0; tell(state, 'bad', `${f.name} TOOK A CHILL IN THE FROST`); }
    if (cold.length) warned(state, 'frost', `${cold.length} took a chill in the hard frost`);
  }

  // Netherby's hue and cry: below 30% patience they turn the barge back, once a week at most
  if (state.netherby.patience < 0.3 && day - d.lastCry >= 6) {
    d.lastCry = day;
    state.flags.noBarge = 4;
    tell(state, 'bad', 'NETHERBY RAISED THE HUE AND CRY · NO BARGE FOR 4 DAYS');
    warned(state, 'cry', 'Netherby turned the barge back');
  }

  // the coppice: cut harder than it grows (over 14 logs a day) six days running, and it thins
  const cut = state.ledger.days.length ? (state.ledger.days[state.ledger.days.length - 1].made.logs || 0) : 0;
  d.cutDays = cut > 14 ? d.cutDays + 1 : 0;
  if (d.cutDays >= 6 && !state.flags.thinCoppice) {
    state.flags.thinCoppice = 12; d.cutDays = 0;
    tell(state, 'bad', 'THE COPPICE IS CUT THIN · HALF THE LOGS FOR 12 DAYS');
    warned(state, 'coppice', 'The hazel wood was cut faster than it grew');
  }

  // an empty larder: the weakest falls sick
  const food = (state.goods.bread || 0) + (state.goods.kale || 0) + (state.goods.fish || 0);
  if (food < 1) {
    const weak = state.folk.filter((f) => !f.sick && f.needs.food < 0.2)[0];
    if (weak) { weak.sick = true; weak.sickHours = 0; tell(state, 'bad', `${weak.name} IS SICK FROM HUNGER`); warned(state, 'hunger', 'The larder stood empty and the weak fell sick'); }
  }
}
