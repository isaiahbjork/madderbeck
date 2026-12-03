// A staged mid-game moment for developing the HUD without the sim: high summer, day 7 of 12, a
// drought, red liquor drifting toward the well, the clothier at the door, and a woad vat being placed.
// URL switches: ?menu=0 closes the build menu, ?dilemma=0 clears the dilemma, ?sel=folk|building
// selects something (and drops the ghost so the inspector shows), ?tone=good|warn sets the headline.
import { GOODS, TOPBAR_CHIPS } from '../../game/src/data/goods.js';
import { BUILDINGS, BUILDING, CATEGORIES } from '../../game/src/data/buildings.js';
import { P } from '../../game/src/art/kit.js';

const toTile = (sx, sy) => ({ x: (sx + 100) / 24, y: (sy + 60) / 24 });

const FOLK = [
  ['Tansy', 'dyer', 'sick', 'SICK ABED', 88, 96, { sick: true }],
  ['Wren', 'dyer', 'stir', 'STIRRING THE VAT', 330, 222, { selected: true }],
  ['Odo', 'carter', 'carry', 'HAULING CLOTH', 520, 92],
  ['Maud', 'farmer', 'reap', 'REAPING MADDER', 70, 204],
  ['Hob', 'woodcutter', 'chop', 'FELLING HAZEL', 560, 250],
  ['Elspeth', 'weaver', 'weave', 'WEAVING GREY CLOTH', 470, 306],
  ['Piers', 'drawer', 'carry', 'DRAWING WATER', 482, 176],
  ['Agnes', 'spinner', 'spin', 'SPINNING YARN', 150, 272],
  ['Rafe', 'fisher', 'fish', 'FISHING THE WEIR', 568, 398],
  ['Joan', 'baker', 'hammer', 'BAKING BREAD', 512, 360],
  ['Colin', 'sawyer', 'saw', 'SAWING PLANKS', 300, 78],
  ['Isolde', 'dyer', 'stir', 'TENDING THE WOAD', 392, 232],
];

function makeBeck() {
  const s = [];
  for (let i = 0; i < 44; i++) {
    let c = { R: 0, B: 0, Y: 0, M: 0 };
    if (i >= 7 && i <= 14) c = { R: 0.75 - (i - 7) * 0.03, B: 0, Y: 0, M: 0.02 };
    else if (i >= 15 && i <= 30) { const k = (i - 15) / 15; c = { R: 0.5 * (1 - k) ** 1.4, B: 0.55 * (1 - k) ** 1.4, Y: 0, M: 0.03 }; }
    else if (i > 30) c = { R: 0, B: 0, Y: 0, M: 0.01 };
    s.push({ c, marks: [] });
  }
  s[6].marks.push({ kind: 'vat', label: 'MADDER VAT', tone: 'warn' });
  s[15].marks.push({ kind: 'vat', label: 'WOAD VAT → purple', tone: 'good' });
  s[31].marks.push({ kind: 'well', label: 'WELL · clear for 5 h', tone: 'bad' });
  s[37].marks.push({ kind: 'weir', label: 'TROUT WEIR', tone: 'warn' });
  s[24].marks.push({ kind: 'reed', label: 'REED BED', tone: 'good' });
  return s;
}

function makeThumb(id, px) {
  const def = BUILDING[id] || {};
  const k = 2;
  const c = document.createElement('canvas');
  c.width = px * k; c.height = px * k;
  c.style.width = px + 'px'; c.style.height = px + 'px';
  const g = c.getContext('2d');
  g.scale(k, k);
  const body = { room: P.wall, plot: P.soil, yard: P.flag, span: P.plank }[def.kind] || P.wall;
  g.fillStyle = P.shadow; g.beginPath(); g.roundRect(4, 5, px - 7, px - 7, 4); g.fill();
  g.fillStyle = body; g.strokeStyle = P.ink; g.lineWidth = 1.2;
  g.beginPath(); g.roundRect(2, 2, px - 7, px - 7, 4); g.fill(); g.stroke();
  const dye = { R: P.red, B: P.blue, Y: P.yellow }[def.dye];
  if (def.kind === 'plot') {
    const crop = { madderplot: P.red, woadplot: P.blue, weldplot: P.yellow }[id] || P.canopy[1];
    for (let r = 0; r < 4; r++) { g.fillStyle = crop; g.fillRect(6, 7 + r * 6, px - 15, 2.5); }
  } else if (dye) {
    g.beginPath(); g.arc(px / 2 - 2.5, px / 2 - 2.5, px * 0.24, 0, 6.3); g.fillStyle = P.copper; g.fill(); g.stroke();
    g.beginPath(); g.arc(px / 2 - 2.5, px / 2 - 2.5, px * 0.17, 0, 6.3); g.fillStyle = dye; g.fill();
  } else {
    g.fillStyle = P.plankDark; g.fillRect(8, 8, px - 19, 3);
    g.fillStyle = P.cloth; g.fillRect(8, 14, px - 19, px - 25); g.strokeRect(8, 14, px - 19, px - 25);
  }
  return c;
}

export function makeFixtureGame() {
  const q = new URLSearchParams(location.search);
  const menu = q.get('menu') !== '0';
  const dilemma = q.get('dilemma') !== '0';
  const sel = q.get('sel');
  const tone = q.get('tone') || 'bad';

  const folk = FOLK.map(([name, trade, pose, task, sx, sy, extra = {}], i) => {
    const t = toTile(sx, sy);
    return {
      id: i + 1, name, trade, x: t.x, y: t.y, dir: 0, pose, carry: null,
      look: { skin: i % 4, tunic: P.cloth, hat: i % 3, hair: P.trunk }, task,
      needs: { food: 0.62 - (i % 3) * 0.12, water: i === 0 ? 0.18 : 0.44, rest: 0.71, warmth: 0.9, cheer: 0.38 + (i % 4) * 0.1 },
      mood: 0.6, sick: false, traits: ['quickHands', 'thirsty'], ordered: false, selected: false, path: null, ...extra,
    };
  });
  if (sel === 'building') folk.forEach((f) => { f.selected = false; });

  const vat = {
    uid: 7, id: 'maddervat', def: BUILDING.maddervat, x: 9, y: 10, w: 3, h: 3, built: 1, active: true, work: 0.6,
    crew: [1, 2], water: { R: 0.42, B: 0.06, Y: 0, M: 0.02 }, makes: 'boltPurple', crop: null, drying: [], fill: 0, flag: null,
  };

  const state = {
    time: { year: 1, day: 19, season: 1, seasonName: 'SUMMER', dayOfSeason: 7, hour: 14, speed: 2, paused: false, weather: 'drought', flow: 0.62 },
    goods: {
      grain: 34, bread: 41, kale: 9, fish: 0, ale: 0, water: 12, wool: 8, yarn: 5, cloth: 6,
      madder: 7, woad: 5, weld: 2, alum: 3, lye: 4,
      boltYellow: 0, boltRed: 4, boltBlue: 2, boltOrange: 0, boltGreen: 0, boltPurple: 3, boltMud: 0,
      logs: 23, planks: 18, stone: 11, coin: 146,
    },
    pop: { folk: 12, beds: 14, sick: 1 },
    folk, buildings: [vat],
    forecast: {
      headline: tone === 'good'
        ? { tone, text: 'THE BECK RUNS CLEAR TO NETHERBY', sub: 'Every vat drains above the reeds.' }
        : { tone, text: 'RED REACHES THE WELL IN 5 HOURS', sub: 'Move the madder vat below it, or dig a settling pond.' },
      lines: [
        { id: 'well', label: 'WELL', tone: 'bad', text: 'stained in 5 h · 12 draughts', value: 0.18 },
        { id: 'food', label: 'BREAD', tone: 'warn', text: '9 days · runs out day 27', value: 0.42 },
        { id: 'fuel', label: 'LOGS', tone: 'bad', text: '4 days · vats burn 6 a day', value: 0.22 },
        { id: 'netherby', label: 'NETHERBY', tone: 'warn', text: 'grumbling · 2 more stained days', value: 0.42 },
        { id: 'cloth', label: 'CLOTH', tone: 'good', text: '6 grey bolts · looms keep up', value: 0.72 },
        { id: 'trout', label: 'TROUT', tone: 'warn', text: 'purple at the weir in 14 h', value: 0.5 },
      ],
      beck: makeBeck(),
    },
    netherby: { patience: 0.42, text: 'grumbling' },
    repute: 0.64,
    dilemma: dilemma ? {
      id: 'clothiersAdvance', title: 'The Clothier’s Advance', who: 'Master Oddie, clothier of Netherby',
      body: 'Forty coin in your hand today for twelve purple bolts, sworn to him by the first day of autumn.',
      options: [
        { label: 'Take his coin', now: '+40 coin today', later: 'LATER, DAY 31: owe him 12 purple bolts', tone: 'warn' },
        { label: 'Send him home', now: 'nothing changes', later: 'LATER, DAY 31: Netherby buys elsewhere', tone: 'bad' },
      ],
    } : null,
    debts: [
      { day: 31, text: 'the coppice yields half' },
      { day: 21, text: 'the barge ties up for bolts' },
      { day: 24, text: 'the clothier collects 12 bolts' },
      { day: 36, text: 'the guild asks its dues' },
    ],
    alerts: [
      { day: 19, hour: 9, tone: 'good', text: 'The barge took 6 bolts for 74 coin.' },
      { day: 19, hour: 13, tone: 'bad', text: 'Tansy is sick: she drank from the beck below the madder vat.' },
    ],
    charter: { tier: 1, tierName: 'CHARTERED', goals: [] },
    edicts: { passed: [], seats: 1 },
    ledger: { days: [] },
    medals: [],
    pops: [
      { ...toTile(440, 128), text: '+1 purple bolt', tone: 'good', age: 0.32 },
      { ...toTile(588, 300), text: '+2 logs', tone: 'good', age: 0.5 },
    ],
    ui: {
      buildOpen: menu, cat: 'dye', tool: menu ? 'woadvat' : null,
      ghost: menu && !sel ? {
        id: 'woadvat', x: 12, y: 7, ok: true, why: '',
        lines: [
          { tone: 'good', text: 'fed RED water → dyes PURPLE, 26 coin a bolt' },
          { tone: 'warn', text: 'blue reaches the TROUT WEIR in 9 h' },
          { tone: 'bad', text: 'reeks: 2 cots within 3 tiles lose cheer' },
        ],
      } : null,
      panel: null,
      selected: sel === 'building' ? { type: 'building', id: 7 } : sel ? { type: 'folk', id: 2 } : { type: 'folk', id: 2 },
      hover: null,
    },
    over: null,
  };

  const game = {
    state,
    act: {
      setSpeed(n) { state.time.speed = n; state.time.paused = false; },
      togglePause() { state.time.paused = !state.time.paused; },
      skipToDawn() { state.time.hour = 6; },
      openBuild(cat) { state.ui.buildOpen = true; state.ui.cat = cat; },
      closeBuild() { state.ui.buildOpen = false; },
      pickBuilding(id) { state.ui.tool = id; },
      cancelTool() { state.ui.tool = null; state.ui.ghost = null; },
      select(s) { state.ui.selected = s; },
      setCrew(uid, n) { const b = state.buildings.find((x) => x.uid === uid); if (b) b.crew = state.folk.slice(0, n).map((f) => f.id); },
      demolish() {}, answerDilemma() { state.dilemma = null; }, passEdict() {}, ringBell() {},
      openPanel(p) { state.ui.panel = p; }, restart() {},
    },
    view: { worldToScreen: (x, y) => ({ x: x * 24 - 100, y: y * 24 - 60 }), zoom: 1.5 },
    art: { thumb: makeThumb },
    data: {
      GOODS, TOPBAR_CHIPS, BUILDINGS, BUILDING, CATEGORIES, almanac: {},
      counts: { buildings: BUILDINGS.length, goods: Object.keys(GOODS).length, chains: 11, dangers: 12, dilemmas: 24, edicts: 12, goals: 16, traits: 14, medals: 10 },
    },
  };
  return game;
}
