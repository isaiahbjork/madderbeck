// The twelve recipes a dyer can learn in the Pattern Loft, one a season. Once learned, a recipe
// holds for the whole colony. Rates, uses, priceMult, pourMult and fluxRisk multiply (1 = no
// change); *PerDay add that much a day; stink and warmth add whole steps (0 = no change).

export const STUDIES = [
  { id: 'theSpentBathTwice', name: 'The Spent Bath Twice',
    text: 'A second lot goes through the spent liquor: 20% less poured.', mods: { pourMult: 0.8 } },
  { id: 'coldVatBlue', name: 'Cold-Vat Blue',
    text: 'Woad that ferments without a fire under it: 20% fewer logs.', mods: { logUse: 0.8 } },
  { id: 'secondSeasonMadder', name: 'Second-Season Madder',
    text: 'Old roots, deep red: every bolt sells 8% dearer.', mods: { priceMult: 1.08 } },
  { id: 'branQuickening', name: 'Bran Quickening',
    text: 'A fistful of bran wakes a vat a day sooner: work +10%.', mods: { workRate: 1.1 } },
  { id: 'limewashedVatHouse', name: 'Limewashed Vat House',
    text: 'Lime on the walls drinks the reek: woad stink -1.', mods: { stink: -1 } },
  { id: 'alumByTheScale', name: 'Alum by the Scale',
    text: 'Weighed, never guessed: colour holds, repute +0.5 a day.', mods: { reputePerDay: 0.005 } },
  { id: 'crownPurple', name: 'Crown Purple',
    text: 'The warrant shade, matched by eye: prices +10%, logs +10%.', mods: { priceMult: 1.1, logUse: 1.1 } },
  { id: 'hedgeWeld', name: 'Hedge Weld',
    text: 'Weld sown thin along the margins: plots grow 15% faster.', mods: { growRate: 1.15 } },
  { id: 'sourAleRinse', name: 'Sour Ale Rinse',
    text: 'Cups rinsed in sour ale: the flux takes 25% fewer.', mods: { fluxRisk: 0.75 } },
  { id: 'theVatLine', name: 'The Vat Line',
    text: 'Vats laid in reach of one another: walking 10% faster.', mods: { walkRate: 1.1 } },
  { id: 'aBoltForNetherby', name: 'A Bolt for Netherby',
    text: "A sample bolt to Netherby's reeve each fair: patience +1 a day.", mods: { patiencePerDay: 0.01 } },
  { id: 'emberBeds', name: 'Ember Beds',
    text: "The vat fire's embers go under the Row's floors: warmth +1.", mods: { warmth: 1 } },
];
