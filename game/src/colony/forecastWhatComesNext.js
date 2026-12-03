// A settlement that fails for reasons the player could see coming: every hour the colony looks ahead
// and says so. The stain is run forward on a copy of the beck to name the hour it reaches each
// intake; the stores are divided by what the colony eats and burns to name the day they run out.
import { hoursUntilStainReaches, stainAt, stainTotal, colourOf, TAINT } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { mod } from './effectsEdictsAndDebts.js';
import { netherbyReach, nextBargeDay } from './bargeNetherbyAndRepute.js';
import { warned } from './newsOfTheDay.js';
import { GOODS } from '../data/goods.js';
import { DAYS_PER_SEASON } from '../time/daysSeasonsAndSpeed.js';

const WATCH = { well: 'THE WELL', brewhouse: 'THE BREWHOUSE', fishweir: 'THE TROUT WEIR', scourhouse: 'THE SCOURING HOUSE', fullingmill: 'THE FULLING MILL', bathhouse: 'THE WASH HOUSE' };
const MARK = { well: 'well', maddervat: 'vat', woadvat: 'vat', weldkettle: 'vat', fishweir: 'weir', brewhouse: 'brew', fullingmill: 'mill', reedbed: 'reed', settlingpond: 'pond', staithe: 'staithe', scourhouse: 'brew', sluice: 'pond' };

export function forecastWhatComesNext(state) {
  const today = state.time.totalDays + 1;
  const folk = Math.max(1, state.folk.length);
  const threats = [];

  // 1. the stain on its way to each clear-water intake
  state.forecast.front = null;
  state.forecast.wellAhead = null;
  for (const b of state.buildings) {
    if (!WATCH[b.id] || b.built < 1 || b.reach < 0) continue;
    const ahead = hoursUntilStainReaches(state.water, b.reach, 24);
    if (!ahead) continue;
    const c = ahead.colour.toUpperCase();
    if (ahead.hours <= 0) {
      threats.push({ w: b.id === 'well' ? 100 : 60, tone: 'bad', text: `${WATCH[b.id]} RUNS ${c}`, sub: b.id === 'well' ? 'Folk who drink it take the flux. Dig a cistern, or move the vat below the well.' : 'Its work spoils while the beck runs coloured.' });
      if (b.id === 'well') warned(state, 'well', `The well ran ${ahead.colour}`);
    } else {
      const h = Math.max(1, Math.round(ahead.hours));
      threats.push({ w: b.id === 'well' ? 90 - h : 50 - h, tone: h <= 8 ? 'bad' : 'warn', text: `${c} REACHES ${WATCH[b.id]} IN ${h} HOUR${h === 1 ? '' : 'S'}`, sub: 'Plant a reed bed or dig a settling pond between them, or stop the vat.' });
      if (b.id === 'well') {
        state.forecast.wellAhead = { colour: ahead.colour, hours: h };
        warned(state, 'well-coming', `Forecast: ${ahead.colour} would reach the well in ${h} hours`);
        const front = stainFront(state, b.reach);
        if (front) state.forecast.front = { x: front.x, y: front.y, text: `${c} FRONT · ${h} H TO THE WELL`, toX: b.x + b.w / 2, toY: b.y + b.h / 2, toText: `${state.folk.length} DRINK HERE`, tone: 'bad' };
      }
    }
  }

  // 2. food, from what is eaten a day
  const food = (state.goods.bread || 0) + (state.goods.kale || 0) + (state.goods.fish || 0);
  const eatPerDay = folk * (24 / 28) * 1.4 * mod(state, 'foodUse');
  const foodDays = food / Math.max(0.1, eatPerDay);
  const grainDays = (state.goods.grain || 0) * 1.5 / Math.max(0.1, eatPerDay);
  const runsOut = today + Math.floor(foodDays + grainDays * 0.7);
  if (foodDays + grainDays * 0.7 < 5) {
    threats.push({ w: 80, tone: 'bad', text: `BREAD RUNS OUT ON DAY ${runsOut}`, sub: 'More barley plots, a kale yard, or buy barley off the barge.' });
    warned(state, 'food', `Forecast: the bread would run out on day ${runsOut}`);
  }

  // 3. logs to the end of winter
  const winterLeft = state.time.season === 3 ? DAYS_PER_SEASON - state.time.dayOfSeason + 1 : state.time.season === 2 ? DAYS_PER_SEASON + (DAYS_PER_SEASON - state.time.dayOfSeason) : 0;
  const homes = state.buildings.filter((b) => b.def.houses && b.built >= 1).length;
  const logsNeeded = winterLeft * homes * 0.09 * 10 * mod(state, 'logUse');
  const logsShort = Math.max(0, Math.round(logsNeeded - (state.goods.logs || 0)));
  if (logsShort > 0 && state.time.season >= 2) threats.push({ w: 55, tone: 'warn', text: `${logsShort} LOGS SHORT FOR WINTER`, sub: 'A second coppice lodge, or a hearth hall to warm every home at once.' });

  // 4. Netherby
  const nb = state.netherby.patience;
  if (nb < 0.4) {
    threats.push({ w: 85 - nb * 50, tone: 'bad', text: nb < 0.2 ? 'NETHERBY IS COMING UP THE BECK' : 'NETHERBY IS LOSING PATIENCE', sub: 'They count every coloured hour at their washing place. Dye by night, or clean the beck.' });
    warned(state, 'netherby', `Netherby's patience fell to ${Math.round(nb * 100)}%`);
  }
  const sick = state.folk.filter((f) => f.sick).length;
  if (sick >= Math.max(2, folk / 4)) threats.push({ w: 88, tone: 'bad', text: `${sick} DOWN WITH THE FLUX`, sub: 'Stop them drinking the well. An infirmary mends them in half the time.' });

  threats.sort((a, b) => b.w - a.w);
  const purple = state.buildings.find((b) => b.def.dye && b.makes === 'boltPurple' && b.built >= 1);
  state.forecast.headline = threats[0] || (purple
    ? { tone: 'good', text: `PURPLE AT THE ${purple.def.name.toUpperCase()} · 26 COIN A BOLT`, sub: 'Red water from upstream feeds the woad vat.' }
    : { tone: 'good', text: 'THE BECK RUNS CLEAR AT THE WELL', sub: `The barge calls on day ${nextBargeDay(state)}.` });

  // the lines under it
  const lines = [];
  lines.push({ id: 'food', label: 'BREAD', tone: foodDays < 3 ? 'bad' : foodDays < 6 ? 'warn' : 'good', text: `${Math.round(foodDays)} days · then barley ${Math.round(grainDays)}`, value: Math.min(1, foodDays / 12) });
  const well = state.buildings.find((b) => b.id === 'well' && b.built >= 1);
  if (well) {
    const s = stainTotal(stainAt(state.water, well.reach));
    const soon = state.forecast.wellAhead;
    const text = s >= TAINT ? `${colourOf(stainAt(state.water, well.reach))} · ${Math.round(s * 100)}% stain` : soon ? `clear · ${soon.colour} in ${soon.hours} h` : 'clear';
    lines.push({ id: 'well', label: 'WELL', tone: s >= TAINT ? 'bad' : soon ? 'warn' : 'good', text, value: 1 - Math.min(1, s * 2) });
  }
  const toWinter = state.time.season === 3 ? 0 : (3 - state.time.season) * DAYS_PER_SEASON - state.time.dayOfSeason + 1;
  const winterNeed = Math.round(Math.max(logsNeeded, homes * 0.09 * 10 * DAYS_PER_SEASON * mod(state, 'logUse')));
  lines.push({ id: 'fuel', label: 'LOGS', tone: logsShort > 0 ? 'warn' : 'good', text: toWinter > 0 ? `winter in ${toWinter} days · ${Math.floor(state.goods.logs || 0)} of ${winterNeed}` : `${Math.floor(state.goods.logs || 0)} of ${winterNeed} to the thaw`, value: Math.min(1, (state.goods.logs || 0) / Math.max(20, winterNeed)) });
  lines.push({ id: 'netherby', label: 'NETHERBY', tone: nb < 0.3 ? 'bad' : nb < 0.6 ? 'warn' : 'good', text: `${state.netherby.text} · ${Math.round(nb * 100)}%`, value: nb });
  lines.push({ id: 'cloth', label: 'CLOTH', tone: (state.goods.cloth || 0) < 2 ? 'warn' : 'good', text: `${Math.floor(state.goods.cloth || 0)} grey · ${Math.floor(state.goods.yarn || 0)} yarn`, value: Math.min(1, (state.goods.cloth || 0) / 10) });
  lines.push({ id: 'barge', label: 'BARGE', tone: 'plain', text: `day ${nextBargeDay(state)} · repute ${Math.round(state.repute * 100)}%`, value: state.repute });
  state.forecast.lines = lines;
  state.forecast.foodRunsOut = runsOut;
  state.forecast.beck = sampleTheBeck(state);
}

// The furthest reach above `before` that already runs stained: where the plume's leading edge is now.
function stainFront(state, before) {
  for (let i = before - 1; i >= 0; i--) {
    if (stainTotal(stainAt(state.water, i)) >= TAINT) return state.world.reaches[i];
  }
  return null;
}

// ~44 samples of the beck, source to Netherby, each with the buildings that stand at it.
function sampleTheBeck(state) {
  const n = state.water.R.length, out = [];
  const step = Math.max(1, Math.floor(n / 44));
  for (let i = 1; i < n; i += step) out.push({ reach: i, c: stainAt(state.water, i), marks: [] });
  const at = (reach) => out.reduce((best, s) => (Math.abs(s.reach - reach) < Math.abs(best.reach - reach) ? s : best), out[0]);
  for (const b of state.buildings) {
    const kind = MARK[b.id];
    if (!kind || b.reach < 0 || b.built < 1) continue;
    const s = at(b.reach);
    let label = b.def.name.toUpperCase();
    let tone = 'plain';
    if (b.def.dye) { label += b.makes && b.makes !== `bolt${{ R: 'Red', B: 'Blue', Y: 'Yellow' }[b.def.dye]}` ? ` → ${GOODS[b.makes].name.split(' ')[0].replace('-', ' ').toUpperCase()}` : ''; tone = b.makes === 'boltPurple' ? 'good' : 'plain'; }
    if (WATCH[b.id]) { const st = stainTotal(stainAt(state.water, b.reach)); label += st >= TAINT ? ` · ${colourOf(stainAt(state.water, b.reach)).toUpperCase()}` : ' · CLEAR'; tone = st >= TAINT ? 'bad' : 'good'; }
    s.marks.push({ kind, label, tone });
  }
  const last = at(netherbyReach(state));
  last.marks.push({ kind: 'netherby', label: 'NETHERBY', tone: state.netherby.patience < 0.4 ? 'bad' : 'plain' });
  return out;
}
