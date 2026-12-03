// The 40 things Madderbeck can build, in build-menu order.
//  kind  room = walled, cut away from above with a door on its south wall; plot = open tilled ground;
//        yard = open, fenced or paved; span = lies across the beck.
//  site  land | bank (touches the beck: it has an intake) | span (crosses the beck) | wood | rock
//  water 'clear' = it only works well when the beck beside it runs clear; 'any' = it takes what comes
//  pours what one working hour puts in the beck at its outfall: R madder red, B woad blue, Y weld yellow, M muck
//  recipe worker-hours turn `in` into `out`; crop grows `days` then is reaped for `yield`
//  tier  the charter tier that unlocks it (0 = from the first day)

export const CATEGORIES = [
  { id: 'homes', label: 'HOMES' },
  { id: 'food',  label: 'FOOD' },
  { id: 'water', label: 'BECK' },
  { id: 'dye',   label: 'DYE' },
  { id: 'cloth', label: 'CLOTH' },
  { id: 'works', label: 'WORKS' },
  { id: 'guild', label: 'GUILD' },
];

export const BUILDINGS = [
  // ---- homes
  { id: 'cot', name: 'Cot', cat: 'homes', kind: 'room', site: 'land', w: 2, h: 2, door: 0, tier: 0,
    cost: { logs: 6 }, houses: 2, tag: 'SLEEPS 2', blurb: 'A one-room cot. Two folk sleep here.' },
  { id: 'rowhouse', name: "Weavers' Row", cat: 'homes', kind: 'room', site: 'land', w: 4, h: 2, door: 1, tier: 1,
    cost: { planks: 10, stone: 4 }, houses: 5, tag: 'SLEEPS 5', blurb: 'Five beds under one roof-tree.' },
  { id: 'hearthhall', name: 'Hearth Hall', cat: 'homes', kind: 'room', site: 'land', w: 3, h: 3, door: 1, tier: 1,
    cost: { planks: 12, stone: 8 }, warm: 6, cheer: 1, burns: { logs: 0.25 }, tag: 'WARMS 6 TILES',
    blurb: 'One big fire warms every home within six tiles, and burns logs the vats also want.' },
  { id: 'bathhouse', name: 'Wash House', cat: 'homes', kind: 'room', site: 'bank', w: 3, h: 2, door: 1, tier: 1, crew: 1,
    cost: { planks: 8, stone: 6 }, water: 'clear', pours: { M: 0.15 }, recipe: { in: { lye: 1 }, out: {}, hours: 6 },
    health: 1, tag: 'WANTS CLEAR WATER', blurb: 'Clean hands halve the flux. Needs clear water and lye; its suds muddy the beck.' },
  { id: 'infirmary', name: 'Herb Infirmary', cat: 'homes', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 2, crew: 1,
    cost: { planks: 10, stone: 4 }, heals: 1, recipe: { in: { water: 1 }, out: {}, hours: 4 }, tag: 'MENDS THE SICK',
    blurb: 'A sick dyer is back at work in two days, not six. Uses clear water.' },

  // ---- food
  { id: 'grainplot', name: 'Barley Plot', cat: 'food', kind: 'plot', site: 'land', w: 3, h: 3, tier: 0, crew: 1,
    cost: { logs: 2 }, crop: { good: 'grain', days: 6, yield: 30, seasons: [0, 1, 2] }, tag: 'REAPED IN 6 DAYS',
    blurb: 'Barley for bread or ale, never both. Sown spring to autumn; nothing grows in winter.' },
  { id: 'kaleyard', name: 'Kale Yard', cat: 'food', kind: 'plot', site: 'land', w: 2, h: 3, tier: 0, crew: 1,
    cost: { logs: 2 }, crop: { good: 'kale', days: 4, yield: 10, seasons: [0, 1, 2, 3] }, tag: 'GROWS IN WINTER',
    blurb: 'Small, steady, and the only crop that stands in frost.' },
  { id: 'bakehouse', name: 'Quern & Bakehouse', cat: 'food', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 0, crew: 1,
    cost: { logs: 8, stone: 6 }, recipe: { in: { grain: 2, logs: 0.5 }, out: { bread: 3 }, hours: 2 }, tag: 'BARLEY TO BREAD',
    blurb: 'Grinds and bakes: 2 barley and half a log make 3 loaves.' },
  { id: 'fishweir', name: 'Trout Weir', cat: 'food', kind: 'yard', site: 'bank', w: 2, h: 2, tier: 0, crew: 1,
    cost: { logs: 6 }, water: 'clear', recipe: { in: {}, out: { fish: 1 }, hours: 2.5 }, tag: 'WANTS CLEAR WATER',
    blurb: 'Trout while the beck runs clear. One dyed day kills the run for six.' },
  { id: 'brewhouse', name: 'Brewhouse', cat: 'food', kind: 'room', site: 'bank', w: 3, h: 2, door: 1, tier: 1, crew: 1,
    cost: { planks: 10, stone: 4 }, water: 'clear', recipe: { in: { grain: 3, logs: 0.5 }, out: { ale: 4 }, hours: 4 }, tag: 'WANTS CLEAR WATER',
    blurb: 'Small ale is safe to drink when the well is not. It is brewed from the bread barley.' },
  { id: 'sheepfold', name: 'Sheep Fold', cat: 'food', kind: 'yard', site: 'land', w: 4, h: 3, tier: 0, crew: 1,
    cost: { logs: 10 }, recipe: { in: {}, out: { wool: 2 }, hours: 5 }, tag: 'FLEECE',
    blurb: 'A flock on the common. Fleece is where every bolt begins.' },
  { id: 'larder', name: 'Stone Larder', cat: 'food', kind: 'room', site: 'land', w: 2, h: 2, door: 0, tier: 1,
    cost: { stone: 8, planks: 4 }, keeps: 'food', store: 60, tag: 'STOPS THE ROT', blurb: 'Food kept here does not spoil in summer.' },

  // ---- the beck
  { id: 'well', name: 'Bank Well', cat: 'water', kind: 'yard', site: 'bank', w: 2, h: 2, tier: 0, crew: 1,
    cost: { stone: 6 }, water: 'clear', recipe: { in: {}, out: { water: 3 }, hours: 1.5 }, tag: 'DRINKS THE BECK',
    blurb: 'Draws the beck through the bank. Whatever runs past it is what the village drinks.' },
  { id: 'cistern', name: 'Rain Cistern', cat: 'water', kind: 'yard', site: 'land', w: 2, h: 2, tier: 0,
    cost: { stone: 12 }, rain: 3, store: 40, tag: 'CLEAR IN ANY SEASON', blurb: 'Fills in rain and spate. Forty clear draughts for the days the beck runs red.' },
  { id: 'reedbed', name: 'Reed Bed', cat: 'water', kind: 'plot', site: 'bank', w: 3, h: 2, tier: 0,
    cost: { logs: 4 }, cleans: 0.45, tag: 'CLEANS THE BECK', blurb: 'Reeds take near half the colour out of the water that passes. Slow to plant, dead in ice.' },
  { id: 'settlingpond', name: 'Settling Pond', cat: 'water', kind: 'yard', site: 'bank', w: 3, h: 3, tier: 1,
    cost: { stone: 10, logs: 6 }, holds: 0.75, tag: 'CATCHES THE STAIN', blurb: 'The beck is led through a clay pond: three parts in four of the colour settle out before the water runs on.' },
  { id: 'sluice', name: 'Night Sluice', cat: 'water', kind: 'span', site: 'span', w: 1, h: 5, tier: 2,
    cost: { planks: 12, stone: 10 }, sluice: true, tag: 'COLOUR PASSES BY NIGHT', blurb: 'Holds the day’s colour above it and lets it go while Netherby sleeps.' },
  { id: 'bridge', name: 'Footbridge', cat: 'water', kind: 'span', site: 'span', w: 1, h: 5, tier: 0,
    cost: { planks: 8 }, tag: 'CROSSES THE BECK', blurb: 'Without a bridge the far bank is a long walk round.' },

  // ---- dye
  { id: 'madderplot', name: 'Madder Bed', cat: 'dye', kind: 'plot', site: 'land', w: 3, h: 3, tier: 0, crew: 1,
    cost: { logs: 2 }, crop: { good: 'madder', days: 8, yield: 8, seasons: [0, 1, 2] }, tag: 'ROOTS FOR RED',
    blurb: 'Madder root. Leave it a second season and the red is twice as deep.' },
  { id: 'woadplot', name: 'Woad Bed', cat: 'dye', kind: 'plot', site: 'land', w: 3, h: 3, tier: 0, crew: 1,
    cost: { logs: 2 }, crop: { good: 'woad', days: 6, yield: 8, seasons: [0, 1, 2] }, tires: true, tag: 'LEAF FOR BLUE',
    blurb: 'Woad is greedy: the third crop on one bed yields half. Rest it under barley.' },
  { id: 'weldplot', name: 'Weld Bed', cat: 'dye', kind: 'plot', site: 'land', w: 3, h: 3, tier: 0, crew: 1,
    cost: { logs: 2 }, crop: { good: 'weld', days: 5, yield: 8, seasons: [0, 1, 2] }, tag: 'STALKS FOR YELLOW',
    blurb: 'Dyer’s weld, quick and cheap. Yellow alone sells low; over blue water it is green.' },
  { id: 'maddervat', name: 'Madder Vat', cat: 'dye', kind: 'room', site: 'bank', w: 3, h: 3, door: 1, tier: 0, crew: 2,
    cost: { planks: 8, stone: 6 }, water: 'any', dye: 'R', pours: { R: 0.5 },
    recipe: { in: { cloth: 1, madder: 1, logs: 0.5 }, out: { boltRed: 1 }, hours: 3 }, tag: 'STAINS THE BECK RED',
    blurb: 'Simmers cloth red and pours the spent liquor in the beck. Fed blue water, it dyes purple.' },
  { id: 'woadvat', name: 'Woad Vat', cat: 'dye', kind: 'room', site: 'bank', w: 3, h: 3, door: 1, tier: 0, crew: 2,
    cost: { planks: 8, stone: 6 }, water: 'any', dye: 'B', pours: { B: 0.5 }, stink: 3,
    recipe: { in: { cloth: 1, woad: 1, lye: 0.5 }, out: { boltBlue: 1 }, hours: 3 }, tag: 'STAINS THE BECK BLUE',
    blurb: 'A fermenting blue vat. It reeks: homes within three tiles lose cheer. Fed red water, it dyes purple.' },
  { id: 'weldkettle', name: 'Weld Kettle', cat: 'dye', kind: 'room', site: 'bank', w: 3, h: 2, door: 1, tier: 0, crew: 1,
    cost: { planks: 6, stone: 4 }, water: 'any', dye: 'Y', pours: { Y: 0.35 },
    recipe: { in: { cloth: 1, weld: 1, logs: 0.5 }, out: { boltYellow: 1 }, hours: 2 }, tag: 'STAINS THE BECK YELLOW',
    blurb: 'A copper of weld. Fed blue water it dyes green, fed red it dyes marigold.' },
  { id: 'mordantshed', name: 'Alum Mordant Shed', cat: 'dye', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 1, crew: 1,
    cost: { planks: 8, stone: 6 }, recipe: { in: { cloth: 1, alum: 1 }, out: { cloth: 1 }, hours: 1.5 }, fixes: true, tag: 'MAKES COLOUR FAST',
    blurb: 'Alum bites the colour into the cloth. Bolts sold unmordanted run in the rain, and buyers remember.' },
  { id: 'tenterground', name: 'Tenter Ground', cat: 'dye', kind: 'plot', site: 'land', w: 4, h: 3, tier: 0,
    cost: { logs: 6 }, dries: 8, tag: 'DRIES 8 BOLTS', blurb: 'Wet bolts hang on tenterhooks for a day. Rain on a full ground costs the lot a grade.' },
  { id: 'patternloft', name: 'Pattern Loft', cat: 'dye', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 2, crew: 1,
    cost: { planks: 12, stone: 4 }, studies: true, tag: '12 RECIPES TO STUDY', blurb: 'A dyer who studies here learns one recipe a season: deeper reds, less liquor, cold-vat blue.' },

  // ---- cloth
  { id: 'scourhouse', name: 'Scouring House', cat: 'cloth', kind: 'room', site: 'bank', w: 3, h: 2, door: 1, tier: 1, crew: 1,
    cost: { planks: 8, stone: 4 }, water: 'clear', pours: { M: 0.25 },
    recipe: { in: { wool: 2, lye: 0.5 }, out: { wool: 2 }, hours: 2 }, scours: true, tag: 'WANTS CLEAR WATER',
    blurb: 'Washes the grease from fleece. Scoured wool takes dye a grade brighter; tinted water stains it.' },
  { id: 'spinnery', name: 'Spinning Shed', cat: 'cloth', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 0, crew: 2,
    cost: { logs: 8, planks: 4 }, recipe: { in: { wool: 1 }, out: { yarn: 1 }, hours: 1.5 }, tag: 'FLEECE TO YARN',
    blurb: 'Two wheels turn fleece to yarn.' },
  { id: 'loomhouse', name: 'Loom House', cat: 'cloth', kind: 'room', site: 'land', w: 3, h: 3, door: 1, tier: 0, crew: 2,
    cost: { planks: 10, stone: 2 }, recipe: { in: { yarn: 2 }, out: { cloth: 1 }, hours: 3 }, tag: 'YARN TO CLOTH',
    blurb: 'Two broadlooms weave the grey cloth every vat wants.' },
  { id: 'fullingmill', name: 'Fulling Mill', cat: 'cloth', kind: 'room', site: 'bank', w: 3, h: 3, door: 1, tier: 2, crew: 1,
    cost: { planks: 16, stone: 12 }, water: 'clear', flow: true, pours: { M: 0.3 },
    recipe: { in: { cloth: 2 }, out: { cloth: 2 }, hours: 2 }, fulls: true, tag: 'WHEEL NEEDS THE FLOW',
    blurb: 'The wheel pounds cloth thick: fulled bolts sell for half as much again. Stands still in drought and ice.' },

  // ---- works
  { id: 'coppice', name: 'Coppice Lodge', cat: 'works', kind: 'yard', site: 'wood', w: 2, h: 2, tier: 0, crew: 2,
    cost: { logs: 4 }, recipe: { in: {}, out: { logs: 2 }, hours: 2 }, fells: true, tag: 'LOGS FROM THE WOOD',
    blurb: 'Cuts the hazel wood. Cut it faster than it grows and next year’s logs are thin.' },
  { id: 'sawpit', name: 'Saw Pit', cat: 'works', kind: 'yard', site: 'land', w: 3, h: 2, tier: 0, crew: 2,
    cost: { logs: 8 }, recipe: { in: { logs: 2 }, out: { planks: 3 }, hours: 2 }, tag: 'LOGS TO PLANKS', blurb: 'Two sawyers, one above and one below.' },
  { id: 'alumpit', name: 'Stone & Alum Pit', cat: 'works', kind: 'yard', site: 'rock', w: 3, h: 3, tier: 0, crew: 2,
    cost: { logs: 8, planks: 4 }, recipe: { in: {}, out: { stone: 2, alum: 1 }, hours: 3 }, tag: 'STONE AND ALUM', blurb: 'Building stone, and the alum shale that fixes colour.' },
  { id: 'ashburner', name: 'Ash Burner', cat: 'works', kind: 'yard', site: 'land', w: 2, h: 2, tier: 0, crew: 1,
    cost: { stone: 4 }, recipe: { in: { logs: 1 }, out: { lye: 2 }, hours: 2 }, tag: 'LOGS TO LYE', blurb: 'Burns logs to ash and leaches the lye the woad vat and the wash house want.' },
  { id: 'clothhall', name: 'Cloth Hall', cat: 'works', kind: 'room', site: 'land', w: 3, h: 3, door: 1, tier: 0,
    cost: { planks: 14, stone: 6 }, store: 200, hub: true, tag: 'THE COLONY’S STORE', blurb: 'Everything made is carried here; everything needed is fetched from here.' },
  { id: 'stackyard', name: 'Stack Yard', cat: 'works', kind: 'yard', site: 'land', w: 2, h: 2, tier: 0,
    cost: { logs: 4 }, store: 80, hub: true, tag: 'A NEARER STORE', blurb: 'A second place to fetch and carry: shorter walks, more work.' },

  // ---- guild and trade
  { id: 'staithe', name: 'Barge Staithe', cat: 'guild', kind: 'yard', site: 'bank', w: 3, h: 2, tier: 0, crew: 1,
    cost: { planks: 10, logs: 6 }, barge: 4, tag: 'BARGE EVERY 4 DAYS', blurb: 'The cloth barge buys bolts and sells barley. It will not tie up in fouled water.' },
  { id: 'guildhall', name: "Dyers' Guildhall", cat: 'guild', kind: 'room', site: 'land', w: 4, h: 3, door: 1, tier: 1, crew: 1,
    cost: { planks: 20, stone: 14 }, edicts: true, tag: 'PASSES EDICTS', blurb: 'Where the charter is kept and the twelve edicts are passed, one a season.' },
  { id: 'bellcote', name: 'Bell Cote', cat: 'guild', kind: 'yard', site: 'land', w: 1, h: 1, tier: 0,
    cost: { stone: 4, logs: 2 }, bell: true, tag: 'CALLS ALL HANDS', blurb: 'Ring it and every dyer downs tools and comes: to a fire, a flood, or a barge at the staithe.' },
  { id: 'alehouse', name: 'The Tenterhook', cat: 'guild', kind: 'room', site: 'land', w: 3, h: 2, door: 1, tier: 1, crew: 1,
    cost: { planks: 10, stone: 4 }, cheer: 2, recipe: { in: { ale: 1 }, out: {}, hours: 3 }, tag: 'CHEER FOR ALE',
    blurb: 'An alehouse. Cheer for every folk within eight tiles, a mug at a time.' },
];

export const BUILDING = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));
export const BUILDING_IDS = BUILDINGS.map((b) => b.id);

export function buildingsIn(cat) {
  return BUILDINGS.filter((b) => b.cat === cat);
}

// One line for a menu card: "8 planks · 6 stone".
export function costLine(def) {
  return Object.entries(def.cost).map(([g, n]) => `${n} ${g}`).join(' · ');
}
