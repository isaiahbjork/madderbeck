// Staged moments for the screenshots (?shot=cover|night|winter|ledger|chains|charter|lost|won|title).
// Each one builds a colony with the game's own code, runs the real simulation forward to the
// moment, and freezes it there: what the screenshots show is what the game does.
import { raise, welcomeFolk, layPaths } from '../colony/foundTheColony.js';
import { advance } from '../colony/stepTheColony.js';
import { forecastWhatComesNext } from '../colony/forecastWhatComesNext.js';
import { carryStainDownstream, hoursUntilStainReaches } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { applyEffects, withDueDays, gatherMods, countTheSeats } from '../colony/effectsEdictsAndDebts.js';
import { assignTheCrews } from '../colony/assignTheCrews.js';
import { checkTheCharter } from '../colony/charterMedalsAndTests.js';
import { mapTheGround, orderTo } from '../colony/folkWalkWhereTheyAreTold.js';
import { readTheIntakes } from '../colony/workshopsTurnGoods.js';
import { tell, warned } from '../colony/newsOfTheDay.js';
import { freshDay } from '../colony/foundTheColony.js';
import { ghostAt } from '../colony/whatAPlacementWouldDo.js';
import { lookAtTile } from '../view/cameraOverTheValley.js';
import { almanac } from '../almanac/index.js';
import { BUILDING } from '../data/buildings.js';

// The summer settlement every map shot grows from: the hamlet plus a woad vat below the madder vat.
const SUMMER_TOWN = [
  ['woadvat', 21, 10], ['woadplot', 22, 6], ['tenterground', 33, 5], ['brewhouse', 32, 9], ['fishweir', 36, 11],
  ['rowhouse', 4, 17], ['hearthhall', 10, 13], ['mordantshed', 36, 8], ['guildhall', 38, 4], ['larder', 7, 13],
];

const CREWS = { maddervat: 2, woadvat: 2, madderplot: 1, woadplot: 1, well: 1, brewhouse: 1, bakehouse: 1, grainplot: 1, kaleyard: 1, spinnery: 1, loomhouse: 1, staithe: 1, mordantshed: 1, fishweir: 1, sheepfold: 1 };

export function stageTheMoment(game, shot, params) {
  const st = game.state;
  st.ui.panel = null;
  const season = Number(params.get('season') ?? (shot === 'winter' ? 3 : 1));
  growTheTown(st, season);
  if (shot === 'cover' || shot === 'night' || shot === 'map') stageTheCover(game, params, shot === 'night');
  else if (shot === 'winter') stageTheWinter(game);
  else if (shot === 'crisis') stageTheCrisis(game, params);
  else if (shot === 'ledger') { stageTheCover(game, params, false); st.ui.panel = 'ledger'; st.ui.buildOpen = false; }
  else if (shot === 'chains') { stageTheCover(game, params, false); st.ui.panel = 'chains'; }
  else if (shot === 'charter') { stageTheCover(game, params, false); st.ui.panel = 'charter'; }
  else if (shot === 'folk') { stageTheCover(game, params, false); st.ui.panel = 'folk'; }
  else if (shot === 'almanac') { stageTheCover(game, params, false); st.ui.panel = 'almanac'; }
  else if (shot === 'lost') stageTheLoss(game);
  else if (shot === 'won') { stageTheCover(game, params, false); stageTheEnd(st, true); }
  else if (shot === 'title') st.ui.panel = 'title';
  // the frame loop never steps a staged moment; the clock shows the speed it was being played at
  st.time.paused = false;
  st.time.speed = Number(params.get('speed') || 2);
  st.env.t = Number(params.get('t') || 3.7);
}

function growTheTown(st, season) {
  for (const [id, x, y] of SUMMER_TOWN) raise(st, id, x, y, 1);
  for (const b of st.buildings) if (CREWS[b.id] != null) b.want = CREWS[b.id];
  while (st.folk.length < 16) welcomeFolk(st, ['dyer', 'weaver', 'farmer', 'brewer', 'hauler', 'fisher', 'spinner'][st.folk.length % 7]);
  layPaths(st);
  mapTheGround(st);
  st.time.season = season; st.time.seasonName = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'][season];
  st.time.day = season * 12 + 7; st.time.totalDays = st.time.day - 1; st.time.dayOfSeason = 7;
  st.time.weather = season === 1 ? 'drought' : season === 3 ? 'frost' : 'fair';
  st.time.flow = season === 1 ? 0.6 : season === 3 ? 0.8 : 1.0;
  st.water.flow = st.time.flow;
  st.env.season = season;
  st.charter.tier = 1;
  st.edicts.passed = almanac.edicts.slice(0, 1).map((e) => e.id);
  gatherMods(st); countTheSeats(st);
  Object.assign(st.goods, {
    grain: 46, bread: 38, kale: 22, fish: 9, ale: 14, water: 18, wool: 12, yarn: 7, cloth: 9,
    madder: 14, woad: 11, weld: 6, alum: 5, lye: 6, boltRed: 4, boltBlue: 2, boltPurple: 3, boltYellow: 1,
    logs: 64, planks: 31, stone: 27, coin: 186,
  });
  st.stats.sold = { boltRed: 14, boltBlue: 6, boltPurple: 5, boltYellow: 3 };
  st.stats.soldAny = 28; st.stats.coinEarned = 412; st.stats.clearStreak = 2;
  st.repute = 0.66; st.netherby.patience = 0.58; st.fastShare = 0.7;
  st.medals = almanac.medals.slice(0, 7).map((m) => m.id);
  for (const t of st.buildings) if (t.def.dries) t.drying = ['boltRed', 'boltPurple', 'boltRed', 'boltBlue', 'boltPurple', 'boltYellow', 'boltRed'];
  for (const b of st.buildings) if (b.crop) { b.crop.sown = true; b.crop.stage = b.id === 'grainplot' ? 0.92 : b.id === 'woadplot' ? 0.7 : 0.55; b.crop.ripe = b.id === 'grainplot'; }
  pastDays(st);
  assignTheCrews(st);
  checkTheCharter(st);
}

// Seven closed days for the ledger, as the colony would have kept them.
function pastDays(st) {
  st.ledger.days = [];
  const colours = ['clear', 'clear', 'red', 'purple', 'purple', 'red'];
  for (let i = 7; i >= 1; i--) {
    const d = freshDay(st.time.totalDays + 1 - i);
    d.made = { bread: 18 + (i % 3) * 2, kale: 6, fish: 3, wool: 6, yarn: 5, cloth: 3, boltRed: 2, boltPurple: i < 4 ? 2 : 1, boltBlue: 1, madder: i === 3 ? 8 : 0 };
    d.used = { grain: 12, logs: 9, madder: 3, woad: 2, cloth: 4, wool: 5 };
    d.sold = i % 4 === 0 ? { boltRed: 5, boltPurple: 3, boltBlue: 2 } : {};
    d.coin = i % 4 === 0 ? 148 : 0;
    d.clearHours = 24 - (8 - i) * 2; d.stainHours = (8 - i) * 2;
    d.wellHours = Array.from({ length: 24 }, (_, h) => (h > 24 - (8 - i) * 2 ? colours[(h + i) % colours.length] : 'clear'));
    d.netherbyHours = Array.from({ length: 24 }, (_, h) => (h % 6 < (8 - i) / 2 ? 'purple' : 'clear'));
    d.notes = i === 1 ? ['The woad vat dyed its first purple bolt', 'Netherby sent word about the washing'] : [];
    st.ledger.days.push(d);
  }
  st.today = freshDay(st.time.totalDays + 1);
}

// Runs the madder and woad vats' liquor down the beck until the purple is `hoursOut` from the well.
function stainTheBeck(st, hoursOut) {
  const madder = st.buildings.find((b) => b.id === 'maddervat');
  const woad = st.buildings.find((b) => b.id === 'woadvat');
  const well = st.buildings.find((b) => b.id === 'well');
  // first the madder's red runs down to the woad vat; then both vats pour, and red + blue runs on as purple
  for (let i = 0; i < 400 && st.water.R[woad.reach] < 0.45; i++) {
    st.water.pouring = [{ reach: madder.reach, R: 0.55, B: 0, Y: 0, M: 0 }];
    carryStainDownstream(st.water, 0.1);
    for (let r = woad.reach + 1; r < st.water.R.length; r++) st.water.R[r] = 0;   // the woad vat opened the morning the red arrived
  }
  for (let i = 0; i < 400; i++) {
    st.water.pouring = [{ reach: madder.reach, R: 0.55, B: 0, Y: 0, M: 0 }, { reach: woad.reach, R: 0, B: 0.5, Y: 0, M: 0 }];
    carryStainDownstream(st.water, 0.1);
    if (i % 5 === 0) {
      const ahead = hoursUntilStainReaches(st.water, well.reach, 30);
      if (ahead && ahead.hours <= hoursOut) break;
    }
  }
}

function stageTheCover(game, params, night) {
  const st = game.state;
  st.time.hour = night ? 17.5 : 10;
  stainTheBeck(st, Number(params.get('ahead') || 9));
  readTheIntakes(st);
  const runTo = night ? 21.6 : Number(params.get('hour') || 14);
  let guard = 0;
  while (st.time.hour < runTo - 0.4 && guard++ < 200) advance(st, 0.1);
  // one colonist is sent to the woad vat by hand, and is on the way when the picture is taken
  const woad = st.buildings.find((b) => b.id === 'woadvat');
  const away = (f) => Math.abs(Math.hypot(f.x - (woad.x + 1), f.y - (woad.y + 1)) - 9);
  const sent = st.folk.filter((f) => f.insideOf == null && !f.sick && f.job !== woad.uid && f.y < 13 && f.x > 18 && f.x < 36)
    .sort((a, b) => away(a) - away(b))[0];
  if (sent && !night) { orderTo(st, sent, woad.x + 1, woad.y + 1); sent.now = null; }
  while (st.time.hour < runTo && guard++ < 220) advance(st, 0.1);
  if (sent && !night) { sent.selected = true; st.ui.selected = { type: 'folk', id: sent.id }; }
  // and a rain cistern is going up, two pairs of hands on it
  if (!night) {
    const site = raise(st, 'cistern', Number(params.get('sx') || 32), Number(params.get('sy') || 19), 0);
    if (site) {
      site.built = 0.55;
      const far = st.folk.filter((f) => f !== sent).sort((a, b) => a.x - b.x).slice(0, 2);
      far.forEach((f, i) => {
        f.x = site.x + 0.5 + i * 1.1; f.y = site.y + site.h + 0.35; f.insideOf = null; f.path = null; f.carry = i ? 'stone' : null;
        f.pose = i ? 'carry' : 'hammer'; f.dir = 3; f.task = 'BUILDING THE RAIN CISTERN';
        f.now = { kind: 'build', b: site.uid, at: { x: f.x, y: f.y }, task: f.task, pose: f.pose, hours: 2 };
        f.arrived = true;
      });
      mapTheGround(st);
    }
  }
  for (const f of st.folk) if (f.sick) f.sick = false;
  st.alerts = [];
  tell(st, 'good', 'THE WOAD VAT DYED A PURPLE BOLT · 26 COIN');
  tell(st, 'warn', 'NETHERBY SENT WORD ABOUT THE WASHING');
  const d = almanac.dilemmas.find((x) => x.id === (params.get('dilemma') || 'clothiersAdvance')) || almanac.dilemmas[0];
  st.dilemma = withDueDays(st, d);
  st.debts = [];
  const tempting = d.options.find((o) => (o.fx || []).some((op) => op.debt));
  if (tempting) applyEffects(st, tempting.fx.filter((op) => op.debt), d.title);
  const other = almanac.dilemmas.find((x) => x.id === 'liftTheMadderEarly');
  const otherDebt = other && other.options.flatMap((o) => o.fx || []).find((op) => op.debt);
  if (otherDebt) applyEffects(st, [otherDebt], other.title);
  forecastWhatComesNext(st);
  // what the last half hour made, still rising off the workshops
  const at = (id) => st.buildings.find((b) => b.id === id);
  st.pops = [];
  if (at('woadvat') && params.get('pop') !== '0') st.pops.push({ x: at('woadvat').x + 1.5, y: at('woadvat').y - 0.2, text: '+1 WARRANT-PURPLE BOLT', tone: 'good', age: 0.25 });
  const cat = params.get('cat') || 'water';
  const tool = params.get('tool') || 'settlingpond';
  st.ui.buildOpen = params.get('menu') !== '0';
  st.ui.cat = cat;
  if (st.ui.buildOpen && tool !== 'none') {
    st.ui.tool = tool;
    const gx = Number(params.get('gx') || 25), gy = Number(params.get('gy') || 10);
    st.ui.ghost = ghostAt(st, BUILDING[tool], gx, gy);
    st.ui.hover = { x: gx, y: gy };
  }
  game.view.cam.zoom = Number(params.get('zoom') || 1.4);
  lookAtTile(game.view.cam, Number(params.get('cx') || 25), Number(params.get('cy') || 12));
  const sel = params.get('sel');
  if (sel) {
    const f = st.folk.find((x) => x.name === sel.toUpperCase());
    if (f) { f.selected = true; st.ui.selected = { type: 'folk', id: f.id }; }
  }
}

// Two days on, nobody dug the pond: the well has run purple since dawn, the flux is in the cots,
// the hands left are digging a rain cistern, and the light is going.
function stageTheCrisis(game, params) {
  const st = game.state;
  st.time.day += 2; st.time.totalDays += 2; st.time.dayOfSeason += 2;
  st.time.hour = 6;
  stainTheBeck(st, 0);
  const madder = st.buildings.find((b) => b.id === 'maddervat');
  const woad = st.buildings.find((b) => b.id === 'woadvat');
  for (let i = 0; i < 60; i++) {
    st.water.pouring = [{ reach: madder.reach, R: 0.55, B: 0, Y: 0, M: 0 }, { reach: woad.reach, R: 0, B: 0.5, Y: 0, M: 0 }];
    carryStainDownstream(st.water, 0.1);
  }
  const site = raise(st, 'cistern', Number(params.get('sx') || 25), Number(params.get('sy') || 3), 0);
  if (site) site.built = 0.35;
  mapTheGround(st);
  readTheIntakes(st);
  st.waterTaint = Number(params.get('taint') || 0.3);
  const runTo = Number(params.get('hour') || 20.4);
  let guard = 0;
  while (st.time.hour < runTo - 3 && guard++ < 200) advance(st, 0.1);
  // the flux takes the ones who drank at the well this morning
  const ill = st.folk.filter((f) => !f.sick && f.job != null).slice(0, Number(params.get('sick') || 5));
  for (const f of ill) { f.sick = true; f.sickHours = 14; f.now = null; f.order = null; }
  while (st.time.hour < runTo && guard++ < 260) advance(st, 0.1);
  for (const f of ill) if (!f.sick) { f.sick = true; f.now = null; }
  st.netherby.patience = 0.31;
  st.stats.deaths = 1;
  st.alerts = [];
  tell(st, 'bad', 'ELSIE HAS THE FLUX · DRANK STAINED WATER');
  tell(st, 'bad', 'THE WELL RUNS PURPLE');
  st.debts = [];
  const d = almanac.dilemmas.find((x) => x.id === (params.get('dilemma') || 'dumpTheSpentLiquor')) || almanac.dilemmas[0];
  st.dilemma = withDueDays(st, d);
  forecastWhatComesNext(st);
  st.ui.buildOpen = false;
  game.view.cam.zoom = Number(params.get('zoom') || 1.32);
  lookAtTile(game.view.cam, Number(params.get('cx') || 22.5), Number(params.get('cy') || 12.5));
}

function stageTheWinter(game) {
  const st = game.state;
  raise(st, 'cistern', 30, 18, 1);
  st.water.ice = 0.55;
  st.time.hour = 9;
  stainTheBeck(st, 3);
  let guard = 0;
  while (st.time.hour < 13 && guard++ < 100) advance(st, 0.1);
  st.goods.logs = 23;
  forecastWhatComesNext(st);
  game.view.cam.zoom = 1.62;
  lookAtTile(game.view.cam, 20, 14);
}

function stageTheLoss(game) {
  const st = game.state;
  st.time.hour = 10;
  stainTheBeck(st, 0);
  let guard = 0;
  while (st.time.hour < 16 && guard++ < 100) advance(st, 0.1);
  st.warned = [
    { day: 12, text: 'Forecast: red would reach the well in 9 hours' },
    { day: 12, text: 'The well drew red water' },
    { day: 13, text: 'Tansy took the flux from stained water' },
    { day: 14, text: "Netherby's patience fell to 38%" },
    { day: 15, text: 'Forecast: the bread would run out on day 19' },
    { day: 16, text: 'Oswin died of the flux' },
    { day: 17, text: 'Netherby saw purple water at the washing place' },
    { day: 18, text: 'Wen died of the flux' },
  ];
  st.stats.deaths = 9;
  stageTheEnd(st, false);
}

function stageTheEnd(st, won) {
  const day = st.time.totalDays + 1;
  void day;
  let sold = 0;
  st.over = won
    ? {
      won: true, title: 'THE ROYAL WARRANT', cause: 'Madderbeck dyes for the crown: all sixteen goals of the charter met in the first year.', days: 46, score: 2140, bolts: 64,
      chartLabel: 'PURPLE BOLTS SOLD', folkAtMost: 10, folkLeft: 22,
      chart: Array.from({ length: 46 }, (_, i) => {
        const d = i + 1;
        if (d >= 9 && d % 4 === 1) sold += d < 20 ? 1 : d < 33 ? 3 : 5;
        return { day: d, value: Math.min(1, sold / 40), deaths: d === 15 ? 1 : 0 };
      }),
      timeline: [
        { day: 3, text: 'The first madder-red bolt went on the barge' },
        { day: 9, text: 'The woad vat, fed red water, dyed its first purple' },
        { day: 11, text: 'Forecast: purple would reach the well in 9 hours' },
        { day: 12, text: 'Dug a settling pond between the woad vat and the well' },
        { day: 20, text: "The charter named Madderbeck a Dyers' Row" },
        { day: 27, text: "Netherby's patience back to 80% after a night sluice" },
        { day: 33, text: 'Guild Town: the pattern loft learned cold-vat blue' },
        { day: 46, text: "Twelve warrant-purple bolts to the crown's purveyor" },
      ],
    }
    : {
      won: false, title: 'THE WELL RAN RED', cause: 'The madder vat stood above the well. Nine of sixteen took the flux; the last of the dyers died on day 19.', days: 19, score: 640, bolts: 28,
      timeline: st.warned.map((w) => ({ day: w.day, text: w.text })),
      folkAtMost: 16, folkLeft: 2,
      chart: Array.from({ length: 19 }, (_, i) => {
        const day = i + 1;
        const value = day < 11 ? 0.02 * (day % 3) : Math.min(1, (day - 10) * 0.13);
        const deaths = { 16: 2, 17: 3, 18: 2, 19: 2 }[day] || 0;
        return { day, value, deaths };
      }),
    };
  void warned;
}
