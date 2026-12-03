// The eleven production chains, step by step. Each step's `in` and `out` are the recipe (or crop
// yield) of that building in data/buildings.js, unchanged. A step with `water` is a vat fed that
// colour from upstream: same recipe in, but the mixed bolt out (red water + woad vat = purple).
// Tenters and the cloth hall pass bolts through; the staithe turns a bolt into its price in coin.
// `note` says what the chain fights the rest of the colony for.

export const CHAINS = [
  { id: 'barleyToBread', name: 'Barley to Bread',
    steps: [
      { building: 'grainplot', in: {}, out: { grain: 30 } },
      { building: 'bakehouse', in: { grain: 2, logs: 0.5 }, out: { bread: 3 } },
    ],
    note: 'Eats the same barley as the ale, and half a log a batch the vats want too.' },
  { id: 'barleyToAle', name: 'Barley to Ale',
    steps: [
      { building: 'grainplot', in: {}, out: { grain: 30 } },
      { building: 'brewhouse', in: { grain: 3, logs: 0.5 }, out: { ale: 4 } },
      { building: 'alehouse', in: { ale: 1 }, out: {} },
    ],
    note: 'Ale is safe when the well runs red, but every mug is barley never baked.' },
  { id: 'fleeceToGreyCloth', name: 'Fleece to Grey Cloth',
    steps: [
      { building: 'sheepfold', in: {}, out: { wool: 2 } },
      { building: 'scourhouse', in: { wool: 2, lye: 0.5 }, out: { wool: 2 } },
      { building: 'spinnery', in: { wool: 1 }, out: { yarn: 1 } },
      { building: 'loomhouse', in: { yarn: 2 }, out: { cloth: 1 } },
    ],
    note: 'Every vat waits on the looms. Scouring wants the clear water the vats foul.' },
  { id: 'madderRed', name: 'Madder Red',
    steps: [
      { building: 'madderplot', in: {}, out: { madder: 8 } },
      { building: 'alumpit', in: {}, out: { stone: 2, alum: 1 } },
      { building: 'mordantshed', in: { cloth: 1, alum: 1 }, out: { cloth: 1 } },
      { building: 'maddervat', in: { cloth: 1, madder: 1, logs: 0.5 }, out: { boltRed: 1 } },
      { building: 'tenterground', in: { boltRed: 1 }, out: { boltRed: 1 } },
    ],
    note: 'Burns logs the hearth wants, and pours red on everything below it.' },
  { id: 'woadBlue', name: 'Woad Blue',
    steps: [
      { building: 'woadplot', in: {}, out: { woad: 8 } },
      { building: 'coppice', in: {}, out: { logs: 2 } },
      { building: 'ashburner', in: { logs: 1 }, out: { lye: 2 } },
      { building: 'woadvat', in: { cloth: 1, woad: 1, lye: 0.5 }, out: { boltBlue: 1 } },
    ],
    note: 'Its bed tires by the third crop, and its reek sours every home in 3 tiles.' },
  { id: 'weldYellow', name: 'Weld Yellow',
    steps: [
      { building: 'weldplot', in: {}, out: { weld: 8 } },
      { building: 'weldkettle', in: { cloth: 1, weld: 1, logs: 0.5 }, out: { boltYellow: 1 } },
    ],
    note: 'Quick and cheap, sells at 7. The same cloth makes a purple worth 26.' },
  { id: 'warrantPurple', name: 'Warrant Purple',
    steps: [
      { building: 'madderplot', in: {}, out: { madder: 8 } },
      { building: 'maddervat', in: { cloth: 1, madder: 1, logs: 0.5 }, out: { boltRed: 1 } },
      { building: 'woadplot', in: {}, out: { woad: 8 } },
      { building: 'woadvat', water: 'R', in: { cloth: 1, woad: 1, lye: 0.5 }, out: { boltPurple: 1 } },
    ],
    note: 'Madder vat just above the woad vat: two stains, and both run on to Netherby.' },
  { id: 'beckGreen', name: 'Beck Green',
    steps: [
      { building: 'woadplot', in: {}, out: { woad: 8 } },
      { building: 'woadvat', in: { cloth: 1, woad: 1, lye: 0.5 }, out: { boltBlue: 1 } },
      { building: 'weldplot', in: {}, out: { weld: 8 } },
      { building: 'weldkettle', water: 'B', in: { cloth: 1, weld: 1, logs: 0.5 }, out: { boltGreen: 1 } },
    ],
    note: 'Wants the blue water a madder vat would turn purple. One reach, one use.' },
  { id: 'marigold', name: 'Marigold',
    steps: [
      { building: 'madderplot', in: {}, out: { madder: 8 } },
      { building: 'maddervat', in: { cloth: 1, madder: 1, logs: 0.5 }, out: { boltRed: 1 } },
      { building: 'weldplot', in: {}, out: { weld: 8 } },
      { building: 'weldkettle', water: 'R', in: { cloth: 1, weld: 1, logs: 0.5 }, out: { boltOrange: 1 } },
    ],
    note: 'Drinks the red water the woad vat wants for purple: 15 a bolt against 26.' },
  { id: 'logsToPlanksAndLye', name: 'Logs to Planks and Lye',
    steps: [
      { building: 'coppice', in: {}, out: { logs: 2 } },
      { building: 'sawpit', in: { logs: 2 }, out: { planks: 3 } },
      { building: 'ashburner', in: { logs: 1 }, out: { lye: 2 } },
    ],
    note: 'Every log sawn or burned is one the hearth, the oven and the vats also want.' },
  { id: 'boltsToCoinAtTheStaithe', name: 'Bolts to Coin at the Staithe',
    steps: [
      { building: 'fullingmill', in: { cloth: 2 }, out: { cloth: 2 } },
      { building: 'tenterground', in: { boltPurple: 1 }, out: { boltPurple: 1 } },
      { building: 'clothhall', in: { boltPurple: 1 }, out: { boltPurple: 1 } },
      { building: 'staithe', in: { boltPurple: 1 }, out: { coin: 26 } },
    ],
    note: 'The barge calls every 4 days and will not tie up in fouled water.' },
];
