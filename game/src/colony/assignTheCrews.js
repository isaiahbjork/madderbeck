// Who works where. Each workshop wants a crew (the inspector's − / + changes it); the free hands
// left over build, and then haul. Food and water are crewed first, then cloth, then dye.
import { TRADE_FOR } from './whatEachWorkshopAsks.js';

const FIRST = ['well', 'bakehouse', 'grainplot', 'kaleyard', 'fishweir', 'coppice', 'sheepfold', 'maddervat', 'madderplot', 'spinnery', 'loomhouse',
  'woadvat', 'woadplot', 'weldkettle', 'weldplot', 'staithe', 'sawpit', 'alumpit', 'ashburner', 'brewhouse'];

function rank(b) { const i = FIRST.indexOf(b.id); return i < 0 ? FIRST.length : i; }

export function assignTheCrews(state) {
  const alive = new Set(state.folk.map((f) => f.id));
  const byId = new Map(state.folk.map((f) => [f.id, f]));
  for (const b of state.buildings) {
    b.crew = b.crew.filter((id) => alive.has(id) && byId.get(id).job === b.uid);
    if (b.built < 1) b.crew = [];
    while (b.crew.length > b.want) { const id = b.crew.pop(); byId.get(id).job = null; }
  }
  for (const f of state.folk) if (f.job != null && !state.buildings.some((b) => b.uid === f.job && b.crew.includes(f.id))) f.job = null;
  const shops = state.buildings.filter((b) => b.built >= 1 && b.want > b.crew.length).sort((a, b) => rank(a) - rank(b));
  // first one hand for every workshop that wants any, in order of need; then fill the crews
  for (const pass of [1, Infinity]) {
    for (const b of shops) {
      while (b.crew.length < Math.min(b.want, pass)) {
        const free = state.folk.filter((f) => f.job == null && !f.ordered);
        if (free.length <= minimumHands(state)) return;
        const trade = TRADE_FOR[b.id];
        const pick = free.find((f) => f.trade === trade) || free[0];
        pick.job = b.uid; b.crew.push(pick.id);
        if (trade && pick.trade === 'hauler') pick.trade = trade;
      }
    }
  }
}

// Keep one pair of hands free while anything stands half-built.
function minimumHands(state) { return state.buildings.some((b) => b.built < 1) ? 1 : 0; }

export function setCrewWanted(state, uid, n) {
  const b = state.buildings.find((x) => x.uid === uid);
  if (!b || !b.def.crew) return;
  b.want = Math.max(0, Math.min(b.def.crew + 1, n));
  assignTheCrews(state);
}
