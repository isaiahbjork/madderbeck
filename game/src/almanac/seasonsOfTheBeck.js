// The four seasons of the beck, twelve days each. `flow` scales the water: high flow thins the
// stain, low flow concentrates it. `sow` lists the crops that can go in that season, matching the
// crop seasons in data/buildings.js. Then twelve sayings of the dyers, for loading screens and margins.

export const SEASONS = [
  { id: 'spring', name: 'Spring Spate', days: 12, flow: 1.45,
    text: 'Snowmelt off the fell. High water thins the colour. Sow everything.',
    sow: ['grain', 'kale', 'madder', 'woad', 'weld'] },
  { id: 'summer', name: 'Summer Drought', days: 12, flow: 0.6,
    text: 'The beck runs low and slow: every pour stains near twice as deep.',
    sow: ['grain', 'kale', 'madder', 'woad', 'weld'] },
  { id: 'autumn', name: 'Autumn Fair', days: 12, flow: 1.0,
    text: 'Harvest in, and the Michaelmas Cloth Fair pays best for fast colour.',
    sow: ['grain', 'kale', 'madder', 'woad', 'weld'] },
  { id: 'winter', name: 'Winter Ice', days: 12, flow: 0.8,
    text: 'Ice stops the wheel and kills the reeds. Logs go to warmth, not vats.',
    sow: ['kale'] },
];

export const ALMANAC_SAYINGS = [
  'What goes in at the top comes out of every cup.',
  'Red above, blue below, and purple for the king.',
  'Never brew below a madder man.',
  'The beck forgets nothing. It only passes it on.',
  "Woad stinks. Coin doesn't.",
  'Cut hazel in haste, sit cold at leisure.',
  'Alum in the cloth, or tears at the fair.',
  "Netherby can't read, but it can count red days.",
  'Leave madder a year and it pays you twice.',
  'A spate forgives. A drought keeps count.',
  "Never hang cloth under a sky you haven't read.",
  'Eat your seed in spring, eat your words at harvest.',
];
