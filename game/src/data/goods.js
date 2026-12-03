// Every good the colony counts. `group` decides the store shelf and the top-bar chip it rolls into.
// `color` is the swatch used for carried loads, crates and chips; bolts are finished dyed cloth.

export const GOODS = {
  // food and drink
  grain:  { name: 'Barley',      group: 'food',  color: '#d9b24c', food: 0 },
  bread:  { name: 'Bread',       group: 'food',  color: '#c98a3e', food: 1 },
  kale:   { name: 'Kale',        group: 'food',  color: '#5f9a57', food: 1 },
  fish:   { name: 'Beck trout',  group: 'food',  color: '#9fb7c9', food: 1 },
  ale:    { name: 'Small ale',   group: 'drink', color: '#b7742a', drink: 1 },
  water:  { name: 'Clear water', group: 'drink', color: '#8fd0d6', drink: 1 },
  // fibre
  wool:   { name: 'Fleece',      group: 'fibre', color: '#efe9da' },
  yarn:   { name: 'Yarn',        group: 'fibre', color: '#e3d6b8' },
  cloth:  { name: 'Grey cloth',  group: 'fibre', color: '#cfc8b4' },
  // dyestuffs and fixers
  madder: { name: 'Madder root', group: 'dye',   color: '#b5402f' },
  woad:   { name: 'Woad leaf',   group: 'dye',   color: '#3d5fa8' },
  weld:   { name: 'Weld',        group: 'dye',   color: '#d9b51f' },
  alum:   { name: 'Alum',        group: 'dye',   color: '#d8dde6' },
  lye:    { name: 'Ash lye',     group: 'dye',   color: '#9a948a' },
  // finished bolts, by colour
  boltYellow: { name: 'Weld-yellow bolt',   group: 'bolt', color: '#e8b923', price: 7 },
  boltRed:    { name: 'Madder-red bolt',    group: 'bolt', color: '#c2362b', price: 10 },
  boltBlue:   { name: 'Woad-blue bolt',     group: 'bolt', color: '#2e4fa3', price: 12 },
  boltOrange: { name: 'Marigold bolt',      group: 'bolt', color: '#e0762a', price: 15 },
  boltGreen:  { name: 'Beck-green bolt',    group: 'bolt', color: '#3f9150', price: 18 },
  boltPurple: { name: 'Warrant-purple bolt', group: 'bolt', color: '#7a3b98', price: 26 },
  boltMud:    { name: 'Muddied bolt',       group: 'bolt', color: '#7a5a43', price: 2 },
  // building stuff and money
  logs:   { name: 'Logs',   group: 'build', color: '#9a6b3f' },
  planks: { name: 'Planks', group: 'build', color: '#d6a868' },
  stone:  { name: 'Stone',  group: 'build', color: '#b9b3a6' },
  coin:   { name: 'Coin',   group: 'coin',  color: '#e3b341' },
};

export const GOOD_IDS = Object.keys(GOODS);
export const BOLT_IDS = GOOD_IDS.filter((id) => GOODS[id].group === 'bolt');
export const FOOD_IDS = GOOD_IDS.filter((id) => GOODS[id].food === 1);

// The chips the top bar shows, in order; a chip with `sum` adds several goods into one count.
export const TOPBAR_CHIPS = [
  { id: 'food',   label: 'FOOD',   sum: ['bread', 'kale', 'fish'], color: '#c98a3e' },
  { id: 'grain',  label: 'BARLEY', sum: ['grain'],  color: '#d9b24c' },
  { id: 'water',  label: 'WATER',  sum: ['water'],  color: '#8fd0d6' },
  { id: 'ale',    label: 'ALE',    sum: ['ale'],    color: '#b7742a' },
  { id: 'logs',   label: 'LOGS',   sum: ['logs'],   color: '#9a6b3f' },
  { id: 'planks', label: 'PLANKS', sum: ['planks'], color: '#d6a868' },
  { id: 'stone',  label: 'STONE',  sum: ['stone'],  color: '#b9b3a6' },
  { id: 'cloth',  label: 'CLOTH',  sum: ['cloth'],  color: '#cfc8b4' },
  { id: 'bolts',  label: 'BOLTS',  sum: BOLT_IDS,   color: '#7a3b98' },
  { id: 'coin',   label: 'COIN',   sum: ['coin'],   color: '#e3b341' },
];

export function startingGoods() {
  return {
    grain: 40, bread: 40, kale: 10, fish: 6, ale: 6, water: 14,
    wool: 6, yarn: 2, cloth: 4,
    madder: 4, woad: 0, weld: 2, alum: 0, lye: 2,
    boltYellow: 0, boltRed: 0, boltBlue: 0, boltOrange: 0, boltGreen: 0, boltPurple: 0, boltMud: 0,
    logs: 40, planks: 22, stone: 14, coin: 30,
  };
}
