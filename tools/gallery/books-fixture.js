// A fake `game` for developing the books: Madderbeck in the middle of its first summer (day 19,
// summer 7/12), twelve named dyers, a week of ledger, debts coming due, a forecast that says bread
// runs out on day 27, and full almanac tables. makeFixtureGame('lost' | 'won') adds an ending.

import { GOODS, TOPBAR_CHIPS } from '../../game/src/data/goods.js';
import { BUILDINGS, BUILDING, CATEGORIES } from '../../game/src/data/buildings.js';

const SWATCH = {
  homes: '#c9785a', food: '#d9b24c', water: '#8fd0d6', dye: '#7a3b98', cloth: '#cfc8b4', works: '#9a6b3f', guild: '#2e4fa3',
};

function thumb(id, px) {
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  const g = c.getContext('2d');
  const def = BUILDING[id];
  const r = px * 0.18, m = px * 0.06, w = px - m * 2;
  g.fillStyle = SWATCH[def?.cat] ?? '#999';
  g.strokeStyle = '#27304a';
  g.lineWidth = px / 20;
  g.beginPath();
  g.roundRect(m, m, w, w, r);
  g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,253,246,0.9)';
  g.font = `700 ${px * 0.42}px sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText((def?.name ?? id).slice(0, 2).toUpperCase(), px / 2, px / 2 + 1);
  return c;
}

const chains = [
  { id: 'red', name: 'Madder red', steps: [
    { building: 'sheepfold', in: {}, out: { wool: 2 } }, { building: 'spinnery', in: { wool: 1 }, out: { yarn: 1 } },
    { building: 'loomhouse', in: { yarn: 2 }, out: { cloth: 1 } }, { building: 'maddervat', in: { cloth: 1, madder: 1 }, out: { boltRed: 1 } },
    { building: 'tenterground', in: { boltRed: 1 }, out: { boltRed: 1 } }, { building: 'staithe', in: { boltRed: 1 }, out: { coin: 10 } }],
    note: 'Fleece to a red bolt at the barge.' },
  { id: 'purple', name: 'Warrant purple', steps: [
    { building: 'loomhouse', in: { yarn: 2 }, out: { cloth: 1 } }, { building: 'maddervat', in: { cloth: 1 }, out: { boltRed: 1 } },
    { building: 'woadvat', in: { cloth: 1, woad: 1 }, out: { boltPurple: 1 } }, { building: 'mordantshed', in: { boltPurple: 1, alum: 1 }, out: { boltPurple: 1 } },
    { building: 'tenterground', in: {}, out: { boltPurple: 1 } }, { building: 'staithe', in: {}, out: { coin: 26 } }],
    note: 'The madder vat sits upstream of the woad vat: its red water dyes the woad bolts purple.' },
  { id: 'green', name: 'Beck green', steps: [
    { building: 'woadvat', in: { cloth: 1 }, out: { boltBlue: 1 } }, { building: 'weldkettle', in: { cloth: 1, weld: 1 }, out: { boltGreen: 1 } },
    { building: 'tenterground', in: {}, out: { boltGreen: 1 } }, { building: 'staithe', in: {}, out: { coin: 18 } }], note: 'Weld kettle below the woad vat.' },
  { id: 'bread', name: 'Daily bread', steps: [
    { building: 'grainplot', in: {}, out: { grain: 20 } }, { building: 'bakehouse', in: { grain: 2, logs: 0.5 }, out: { bread: 3 } },
    { building: 'larder', in: { bread: 3 }, out: { bread: 3 } }], note: 'Barley for bread or ale, never both.' },
  { id: 'ale', name: 'Safe small ale', steps: [
    { building: 'grainplot', in: {}, out: { grain: 20 } }, { building: 'brewhouse', in: { grain: 3 }, out: { ale: 4 } },
    { building: 'alehouse', in: { ale: 1 }, out: {} }], note: 'Ale is safe when the well is not.' },
  { id: 'water', name: 'Clear water', steps: [
    { building: 'reedbed', in: {}, out: {} }, { building: 'well', in: {}, out: { water: 3 } }, { building: 'clothhall', in: { water: 3 }, out: { water: 3 } }],
    note: 'A reed bed above the well takes the colour out.' },
  { id: 'planks', name: 'Timber', steps: [
    { building: 'coppice', in: {}, out: { logs: 2 } }, { building: 'sawpit', in: { logs: 2 }, out: { planks: 3 } }, { building: 'stackyard', in: {}, out: {} }],
    note: 'Cut faster than it grows and next year is thin.' },
  { id: 'lye', name: 'Lye for woad', steps: [
    { building: 'coppice', in: {}, out: { logs: 2 } }, { building: 'ashburner', in: { logs: 1 }, out: { lye: 2 } }, { building: 'woadvat', in: { lye: 0.5 }, out: { boltBlue: 1 } }],
    note: 'Logs to lye: the vats and the fire want the same wood.' },
  { id: 'fast', name: 'Fast colour', steps: [
    { building: 'alumpit', in: {}, out: { alum: 1 } }, { building: 'mordantshed', in: { cloth: 1, alum: 1 }, out: { cloth: 1 } },
    { building: 'woadvat', in: { cloth: 1 }, out: { boltBlue: 1 } }, { building: 'staithe', in: {}, out: { coin: 12 } }], note: 'Unmordanted bolts run in the rain.' },
  { id: 'fulled', name: 'Fulled broadcloth', steps: [
    { building: 'scourhouse', in: { wool: 2 }, out: { wool: 2 } }, { building: 'spinnery', in: {}, out: { yarn: 1 } }, { building: 'loomhouse', in: {}, out: { cloth: 1 } },
    { building: 'fullingmill', in: { cloth: 2 }, out: { cloth: 2 } }, { building: 'maddervat', in: {}, out: { boltRed: 1 } }, { building: 'staithe', in: {}, out: { coin: 15 } }],
    note: 'The wheel stands still in drought and ice.' },
  { id: 'trout', name: 'Trout', steps: [
    { building: 'settlingpond', in: {}, out: {} }, { building: 'fishweir', in: {}, out: { fish: 1 } }, { building: 'larder', in: { fish: 1 }, out: { fish: 1 } }],
    note: 'One dyed day kills the run for six.' },
];

const traits = [
  { id: 'steady', name: 'Steady hands' }, { id: 'quick', name: 'Quick' }, { id: 'glutton', name: 'Big eater' },
  { id: 'cheery', name: 'Cheery' }, { id: 'sour', name: 'Sour' }, { id: 'strong', name: 'Strong back' },
  { id: 'eye', name: "Dyer's eye" }, { id: 'frail', name: 'Frail' }, { id: 'homesick', name: 'Homesick' },
  { id: 'early', name: 'Early riser' }, { id: 'drinker', name: 'Likes his ale' }, { id: 'nose', name: 'No nose' },
];

const edicts = [
  { id: 'nightpour', name: 'Pour by Night', text: 'Netherby forgives a stained beck after dark.', price: 'Vats work a quarter slower' },
  { id: 'fairday', name: 'Fair Day', text: 'Cheer +20% for every folk, once a season.', price: 'A whole day of no work' },
  { id: 'tithe', name: 'Barge Tithe', text: 'Barge buys at a better price.', price: 'Netherby patience falls faster' },
  { id: 'ration', name: 'Bread Ration', text: 'Folk eat a fifth less.', price: 'Cheer falls every day' },
  { id: 'coppice', name: 'Coppice Rights', text: 'Fell the wood twice as fast.', price: 'Next year the coppice is thin' },
  { id: 'curfew', name: 'Curfew', text: 'Folk sleep at dusk and rest deeper.', price: 'No work after dark' },
  { id: 'ale', name: 'Ale for Wages', text: 'Pay a mug instead of coin.', price: 'Barley goes to the brewhouse' },
  { id: 'reeds', name: 'Reed Warden', text: 'Reed beds clean half again as much.', price: 'One dyer leaves the vats' },
  { id: 'deep', name: 'Deep Red Law', text: 'Madder bolts sell for a third more.', price: 'Madder vats pour twice the red' },
  { id: 'well', name: 'Well Ward', text: 'The well is never fouled by suds.', price: 'The wash house shuts' },
  { id: 'guild', name: 'Guild Seal', text: 'Repute rises every day.', price: '20 coin a season' },
  { id: 'warrant', name: 'Petition the Crown', text: 'The warrant comes in reach.', price: 'Purple only, or repute falls' },
];

const dangers = [
  ['The Well Runs Red', 'A red plume creeping down the beck strip', 'Folk drink dye and fall sick', 'Vats below the well, or a reed bed'],
  ['Hunger in Winter', 'Bread line dips under 12 days', 'Folk starve by the thaw', 'Bake now, build a larder, sow kale'],
  ['Netherby Rises', 'Patience bar turns yellow', 'They wreck a vat at night', 'Pour by night, settle your liquor'],
  ['The Flux', 'Sick folk near muddy water', 'Half the colony abed', 'Wash house and clear water'],
  ['A Thin Coppice', 'Logs felled faster than they grow', 'No fuel in the frost', 'Ease off, plant, burn less'],
  ['Spate', 'Rain three days running', 'The flood takes the bank works', 'Build back from the water'],
  ['The Barge Refuses', 'Fouled water at the staithe', 'No sale, no barley', 'Keep the staithe reach clear'],
  ['Ice', 'Winter flow falls', 'The mill and weir stand still', 'Stock cloth before the frost'],
  ['Moth in the Store', 'Bolts kept past a season', 'A third of the cloth is lost', 'Sell early, keep it dry'],
  ['Woad Stink', 'Homes beside the blue vat', 'Cheer falls, folk quit', 'Three tiles between vat and bed'],
  ['Rain on the Tenters', 'Clouds over a full ground', 'The lot loses a grade', 'Mordant first, ring the bell'],
  ['A Sour Colony', 'Mood under half for days', 'Folk walk out downriver', 'Ale, a hearth, a fair day'],
].map(([name, sign, strikes, counter], i) => ({ id: `danger${i}`, name, sign, strikes, counter }));

const charterTiers = ['HAMLET', "DYERS' ROW", 'CLOTH TOWN', 'ROYAL WARRANT'];
const charter = [
  ['Six folk under a roof', 0], ['Sell your first bolt', 0], ['Bake 30 loaves', 0], ['Keep the well clear 3 days', 0],
  ['Ten folk', 1], ['Sell 5 red and 5 blue', 1], ['Build a guildhall', 1], ['Netherby patient for a season', 1],
  ['Sell 5 purple bolts', 2], ['Fourteen folk', 2], ['100 coin in the chest', 2], ['Clear well 6 days running', 2],
  ['Sell 20 purple bolts', 3], ['Repute above 0.8', 3], ['Twenty folk', 3], ['Through a winter, no one lost', 3],
].map(([text, tier], i) => ({ id: `goal${i}`, tier, text }));

const medalNames = ['First Bolt', 'Red Dawn', 'True Blue', 'Royal Purple', 'Green Beck', 'Marigold', 'Clear Week', 'Full Larder',
  'No One Sick', 'Hundred Coin', 'Big Barge', 'Night Pourer', 'Reed Warden', 'Fair Day', 'Ten Folk', 'Twenty Folk',
  'First Winter', 'Fulled Cloth', 'Fast Colour', 'Netherby Friend', 'Spate Survivor', 'Ice Breaker', 'Ale House', 'Sawyer',
  'Coppice Keeper', 'Alum Seeker', 'Pattern Loft', 'Night Sluice', 'Bell Ringer', 'Guildhall', 'Mud Free', 'Every Colour',
  'Long Barge', 'Deep Red', 'Cold Vat', 'The Warrant'];
const medals = medalNames.map((name, i) => ({ id: `m${i}`, name, text: name }));

const seasons = [
  { id: 'spring', name: 'Spring', days: 12, flow: 1.4, text: 'Snowmelt: the beck runs high and washes colour away fast.' },
  { id: 'summer', name: 'Summer', days: 12, flow: 0.7, text: 'Low water: colour lingers and reaches the well.' },
  { id: 'autumn', name: 'Autumn', days: 12, flow: 1.0, text: 'Rains and spates.' },
  { id: 'winter', name: 'Winter', days: 12, flow: 0.45, text: 'Ice: the mill stops, nothing grows.' },
];

const folkRows = [
  ['Hester Pell', 'Dyer', 'STIRRING THE MADDER VAT', [0.7, 0.6, 0.5, 0.9, 0.7], 0.72, ['eye', 'steady'], '#c2362b'],
  ['Abel Garth', 'Dyer', 'FEEDING THE WOAD VAT', [0.55, 0.3, 0.6, 0.9, 0.4], 0.48, ['nose'], '#2e4fa3'],
  ['Tamsin Royd', 'Weaver', 'WEAVING GREY CLOTH', [0.8, 0.7, 0.4, 0.9, 0.8], 0.81, ['quick', 'cheery'], '#e3d6b8'],
  ['Jory Sowerby', 'Shepherd', 'SHEARING AT THE FOLD', [0.4, 0.5, 0.7, 0.8, 0.6], 0.6, ['strong'], '#5f9a57'],
  ['Martha Kell', 'Baker', 'BAKING BREAD', [0.9, 0.7, 0.3, 1.0, 0.7], 0.77, ['early'], '#c98a3e'],
  ['Eli Thwaite', 'Sawyer', 'SAWING PLANKS', [0.2, 0.4, 0.5, 0.8, 0.5], 0.38, ['glutton', 'sour'], '#9a6b3f'],
  ['Bessie Crook', 'Spinner', 'SPINNING YARN', [0.6, 0.65, 0.8, 0.9, 0.9], 0.86, ['cheery'], '#e8b923'],
  ['Silas Wray', 'Woodman', 'FELLING HAZEL', [0.5, 0.55, 0.45, 0.85, 0.5], 0.55, ['strong', 'drinker'], '#3f9150'],
  ['Nell Ackroyd', 'Dyer', 'ABED, SICK', [0.5, 0.15, 0.3, 0.8, 0.3], 0.28, ['frail'], '#7a3b98'],
  ['Tobias Hird', 'Bargeman', 'CARRYING BOLTS TO THE STAITHE', [0.65, 0.6, 0.55, 0.9, 0.6], 0.63, ['quick'], '#e0762a'],
  ['Agnes Lumb', 'Reaper', 'REAPING BARLEY', [0.75, 0.45, 0.35, 0.9, 0.55], 0.58, ['homesick'], '#d9b24c'],
  ['Wat Holroyd', 'Hauler', 'HAULING LOGS', [0.35, 0.6, 0.2, 0.85, 0.45], 0.42, ['glutton'], '#6c7389'],
];

function ledgerDays() {
  const base = [
    { day: 13, coin: 24 }, { day: 14, coin: 0 }, { day: 15, coin: 38 }, { day: 16, coin: -12 }, { day: 17, coin: 52 }, { day: 18, coin: 20 },
  ];
  const days = base.map((d, i) => ({
    ...d,
    made: { bread: 9, boltRed: 1 + (i % 2), yarn: 4, cloth: 2 },
    used: { bread: 12, kale: 2, logs: 6, cloth: 2, madder: 1 },
    sold: d.coin > 0 ? { boltRed: Math.round(d.coin / 10) } : {},
    clearHours: 18 - i, stainHours: 6 + i, notes: [],
  }));
  const C = ['clear', 'red', 'blue', 'purple', 'mud'];
  const wellHours = Array.from({ length: 24 }, (_, h) => (h >= 8 && h < 17 ? (h < 11 ? 'red' : h < 14 ? 'purple' : 'red') : 'clear'));
  const netherbyHours = Array.from({ length: 24 }, (_, h) => (h >= 10 && h < 20 ? (h < 13 ? 'red' : h < 17 ? 'purple' : 'mud') : 'clear'));
  void C;
  days.push({
    day: 19,
    made: { boltPurple: 2, boltRed: 3, boltBlue: 1, cloth: 3, yarn: 6, bread: 9 },
    used: { bread: 13, cloth: 6, madder: 3, woad: 3, logs: 7, lye: 1.5 },
    sold: { boltPurple: 1, boltRed: 3, boltBlue: 1 },
    coin: 68,
    clearHours: 15, stainHours: 9,
    wellHours, netherbyHours,
    notes: [
      'Two purple bolts: red water from the madder vat ran into the woad vat below it.',
      'Netherby sent a boy up about the colour in their trough.',
      'Nell Ackroyd took the flux after drinking at the well at noon.',
    ],
  });
  return days;
}

export function makeFixtureGame(panel = 'ledger') {
  const folk = folkRows.map(([name, trade, task, n, mood, tr, tunic], i) => ({
    id: i + 1, name, trade, task, x: 10 + i, y: 10, dir: 0, pose: 'idle', carry: null,
    look: { skin: i % 4, tunic, hat: i % 4, hair: ['#3b2a1e', '#7a5a43', '#c98a3e', '#27304a'][i % 4] },
    needs: { food: n[0], water: n[1], rest: n[2], warmth: n[3], cheer: n[4] }, mood, sick: task === 'ABED, SICK', traits: tr,
  }));
  const goalsDone = new Set(['goal0', 'goal1', 'goal2', 'goal3', 'goal4', 'goal6']);
  const state = {
    time: { year: 1, day: 19, season: 1, seasonName: 'SUMMER', dayOfSeason: 7, hour: 20, speed: 1, paused: false, weather: 'fair', flow: 0.7 },
    goods: { grain: 14, bread: 30, kale: 4, fish: 2, ale: 6, water: 9, wool: 6, yarn: 3, cloth: 2, madder: 2, woad: 1, weld: 3, alum: 2, lye: 1,
      boltYellow: 0, boltRed: 1, boltBlue: 0, boltOrange: 0, boltGreen: 0, boltPurple: 1, boltMud: 0, logs: 31, planks: 12, stone: 9, coin: 146 },
    pop: { folk: 12, beds: 10, sick: 1 },
    folk, buildings: [],
    forecast: {
      headline: { tone: 'bad', text: 'RED REACHES THE WELL IN 5 HOURS', sub: 'Move the vat below it, or dig a settling pond.' },
      lines: [
        { id: 'food', label: 'BREAD', tone: 'bad', text: '8 days · runs out day 27', value: 0.3 },
        { id: 'fuel', label: 'LOGS', tone: 'warn', text: '14 days · runs out day 33', value: 0.5 },
        { id: 'well', label: 'WELL', tone: 'bad', text: 'red 9 hours today', value: 0.4 },
        { id: 'netherby', label: 'NETHERBY', tone: 'warn', text: 'grumbling', value: 0.45 },
      ],
      beck: [],
    },
    netherby: { patience: 0.45, text: 'grumbling' },
    repute: 0.62,
    debts: [
      { day: 22, text: 'Netherby’s reeve comes to look at the beck' },
      { day: 24, text: 'The coppice yields half for a season' },
      { day: 27, text: 'Owe the barge 30 coin for the barley' },
      { day: 31, text: 'Woad bed three tires: half the leaf' },
    ],
    alerts: [],
    charter: { tier: 1, tierName: "DYERS' ROW", goals: charter.map((g, i) => ({ ...g, done: goalsDone.has(g.id), progress: ['', '', '', '', '', '6/10', '', '4/12', '1/5', '12/14', '68/100', '2/6', '1/20', '0.62/0.8', '12/20', '0/1'][i] })) },
    edicts: { passed: ['nightpour', 'fairday', 'tithe'], seats: 1 },
    ledger: { days: ledgerDays() },
    medals: ['m0', 'm1', 'm2', 'm3', 'm6', 'm11', 'm14', 'm23', 'm24'],
    ui: { panel, buildOpen: false, selected: null },
    over: null,
  };
  if (panel === 'lost') {
    state.ui.panel = null;
    for (let day = 20; day <= 31; day++) {
      state.ledger.days.push({ day, made: { bread: 4 }, used: { bread: 12 }, sold: {}, coin: 4, clearHours: 24 - Math.min(23, day - 9), stainHours: Math.min(23, day - 9), notes: [] });
    }
    state.over = {
      won: false, title: 'The well ran red', days: 31, score: 1240,
      cause: 'For six days the well drew the madder vat’s liquor. Seven of twelve took the flux at once, and no one was left to bake.',
      timeline: [
        { day: 14, text: 'You built the madder vat above the well.' },
        { day: 17, text: 'The forecast: RED REACHES THE WELL IN 5 HOURS.' },
        { day: 19, text: 'Nell Ackroyd took the flux after drinking at noon.' },
        { day: 24, text: 'Netherby’s reeve: “One more red week and we come up.”' },
        { day: 27, text: 'Bread ran out. Three abed, two more sick.' },
        { day: 31, text: 'Seven sick, no hands at the oven. The colony failed.' },
      ],
    };
  }
  if (panel === 'won') {
    state.ui.panel = null;
    state.over = {
      won: true, title: 'The Royal Warrant', days: 46, score: 4860,
      cause: 'Twenty bolts of warrant purple went down the beck to the Crown, and the well never once ran red.',
      timeline: [
        { day: 6, text: 'The madder vat set upstream of the woad vat.', tone: 'good' },
        { day: 13, text: 'A reed bed planted above the well.', tone: 'good' },
        { day: 22, text: 'The first purple bolt sold at the staithe.', tone: 'good' },
        { day: 30, text: 'A larder full before the frost.', tone: 'good' },
        { day: 39, text: 'Netherby’s reeve signed the petition.', tone: 'good' },
        { day: 46, text: 'The Crown’s seal came up the beck.', tone: 'good' },
      ],
    };
  }
  const game = {
    state,
    act: {
      openPanel: (p) => { state.ui.panel = p; },
      passEdict: (id) => { if (state.edicts.seats > 0) { state.edicts.passed.push(id); state.edicts.seats -= 1; } },
      restart: () => { state.over = null; state.ui.panel = 'title'; },
    },
    art: { thumb },
    data: { GOODS, TOPBAR_CHIPS, BUILDINGS, BUILDING, CATEGORIES,
      almanac: { chains, traits, edicts, dangers, charter, charterTiers, medals, seasons } },
  };
  return game;
}
