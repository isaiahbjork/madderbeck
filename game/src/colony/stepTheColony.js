// One tick of Madderbeck: the clock moves, the folk live their minutes, the workshops turn goods,
// the beck carries the stain downstream; on the hour the colony looks ahead; at dawn it closes the
// day's ledger, the weather turns, debts come due and the barge may call.
import { hoursForFrame, advanceTheClock, weatherForTheDay, darkness } from '../time/daysSeasonsAndSpeed.js';
import { carryStainDownstream, stainAt, colourOf } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { folkLiveTheirHours } from './eachFolkDecidesWhatNext.js';
import { readTheIntakes, turnGoods } from './workshopsTurnGoods.js';
import { needsWearDown, homesBurnLogs } from './needsPullAgainstEachOther.js';
import { assignTheCrews } from './assignTheCrews.js';
import { netherbyCountsTheHour, bargeDayIs, theBargeCalls } from './bargeNetherbyAndRepute.js';
import { forecastWhatComesNext } from './forecastWhatComesNext.js';
import { debtsComeDue, maybeAskADilemma, tickTheFlags, gatherMods, countTheSeats } from './effectsEdictsAndDebts.js';
import { checkTheCharter, awardMedals } from './charterMedalsAndTests.js';
import { folkMayDie, judgeTheColony } from './howTheColonyFails.js';
import { welcomeFolk, freshDay, layPaths } from './foundTheColony.js';
import { mapTheGround } from './folkWalkWhereTheyAreTold.js';
import { agePops, tell } from './newsOfTheDay.js';
import { almanac } from '../almanac/index.js';
import { dangersStrike } from './dangersStrike.js';

const STEP = 0.1;

export function stepTheColony(state, realSeconds) {
  state.env.t += realSeconds;
  agePops(state, realSeconds);
  let hours = hoursForFrame(state.time, realSeconds);
  while (hours > 1e-6 && !state.over) {
    const h = Math.min(STEP, hours);
    hours -= h;
    advance(state, h);
  }
  state.env.season = state.time.season;
  state.env.hour = state.time.hour;
  state.env.night = darkness(state.time.hour);
}

export function advance(state, h) {
  readTheIntakes(state);
  folkLiveTheirHours(state, h);
  turnGoods(state, h);
  carryStainDownstream(state.water, h);
  for (const f of state.folk) needsWearDown(state, f, h);
  homesBurnLogs(state, h);
  if (state.dirtyGround) { state.dirtyGround = false; mapTheGround(state); assignTheCrews(state); countTheSeats(state); layPaths(state); }
  advanceTheClock(state.time, h, (hour) => onTheHour(state, hour), () => atDawn(state));
}

function onTheHour(state, hour) {
  netherbyCountsTheHour(state);
  const well = state.buildings.find((b) => b.id === 'well' && b.built >= 1);
  state.today.wellHours.push(well ? colourOf(stainAt(state.water, well.reach)) : 'clear');
  state.water.flow = state.time.flow;
  state.water.ice = state.time.season === 3 ? Math.min(1, state.water.ice + (state.time.weather === 'frost' ? 0.03 : 0.008)) : Math.max(0, state.water.ice - 0.05);
  if (folkMayDie(state)) assignTheCrews(state);
  forecastWhatComesNext(state);
  if (hour === 10 && bargeDayIs(state)) theBargeCalls(state);
  if (hour === 12) maybeAskADilemma(state);
  judgeTheColony(state);
}

function atDawn(state) {
  closeTheDay(state);
  weatherForTheDay(state.time, state.roll(), state.flags);
  tickTheFlags(state);
  dangersStrike(state);
  debtsComeDue(state);
  if (state.time.season === 1 && (state.goods.bread || 0) > 30 && !state.buildings.some((b) => b.def.keeps && b.built >= 1)) {
    state.goods.bread = Math.floor(state.goods.bread * 0.95);
  }
  for (const t of state.buildings) if (t.def.dries) t.drying = t.drying.slice(-Math.max(2, t.def.dries - 2));
  newcomersArrive(state);
  studyAtThePatternLoft(state);
  gatherMods(state);
  countTheSeats(state);
  checkTheCharter(state);
  awardMedals(state);
  assignTheCrews(state);
}

function closeTheDay(state) {
  const d = state.today;
  state.stats.clearStreak = d.stainHours <= 2 ? state.stats.clearStreak + 1 : 0;
  // one point a day for the end screen's chart: how stained the well ran, and who died
  const stained = d.wellHours.filter((c) => c !== 'clear').length / 24;
  state.history = state.history || [];
  state.history.push({ day: d.day, value: stained, deaths: state.stats.deaths - (state.deathsBefore || 0), folk: state.folk.length });
  state.deathsBefore = state.stats.deaths;
  state.ledger.days.push(d);
  if (state.ledger.days.length > 14) state.ledger.days.shift();
  state.today = freshDay(state.time.totalDays + 1);
}

// When there are beds, bread and cheer, folk come up the valley road to join (one every few days).
function newcomersArrive(state) {
  const beds = state.buildings.filter((b) => b.def.houses && b.built >= 1).reduce((s, b) => s + b.def.houses, 0);
  state.pop.beds = beds;
  const cheer = state.folk.reduce((s, f) => s + f.needs.cheer, 0) / Math.max(1, state.folk.length);
  const food = (state.goods.bread || 0) + (state.goods.kale || 0) + (state.goods.fish || 0);
  let comes = state.arrivals || 0;
  state.arrivals = 0;
  if (state.folk.length < beds && cheer > 0.5 && food > state.folk.length * 2 && state.time.totalDays % 3 === 0) comes += 1;
  for (let i = 0; i < comes && state.folk.length < beds + 2; i++) {
    const trades = ['dyer', 'weaver', 'farmer', 'hauler', 'spinner', 'builder'];
    const f = welcomeFolk(state, trades[Math.floor(state.roll() * trades.length)], { x: 1.5, y: 18.5 });
    tell(state, 'good', `${f.name} CAME UP THE VALLEY ROAD TO JOIN`);
  }
  let leaves = state.leavers || 0;
  state.leavers = 0;
  while (leaves-- > 0 && state.folk.length > 3) {
    const f = state.folk[state.folk.length - 1];
    state.folk.pop();
    tell(state, 'bad', `${f.name} PACKED UP AND LEFT`);
  }
}

// A crewed pattern loft teaches one dye recipe on the first morning of each season.
function studyAtThePatternLoft(state) {
  if (state.time.dayOfSeason !== 1) return;
  const loft = state.buildings.find((b) => b.def.studies && b.built >= 1 && b.crew.length > 0);
  if (!loft) return;
  const next = almanac.studies.find((s) => !state.studies.includes(s.id));
  if (!next) return;
  state.studies.push(next.id);
  tell(state, 'good', `THE PATTERN LOFT LEARNED: ${next.name.toUpperCase()}`);
}

export function countThePeople(state) {
  state.pop.folk = state.folk.length;
  state.pop.sick = state.folk.filter((f) => f.sick).length;
}
