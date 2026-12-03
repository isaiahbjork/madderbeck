// Thirty-six medals for the end-of-run book. Each `test` is a contract test (all keys must hold).

const SIX_COLOURS = { boltRed: 1, boltBlue: 1, boltYellow: 1, boltGreen: 1, boltOrange: 1, boltPurple: 1 };

export const MEDALS = [
  // bolts sold
  { id: 'firstBoltSold', name: 'First Bolt Sold', text: 'Sell a bolt of any colour', test: { soldAny: 1 } },
  { id: 'aBargeLoad', name: 'A Barge Load', text: 'Sell 20 bolts', test: { soldAny: 20 } },
  { id: 'fiftyOnTheWater', name: 'Fifty on the Water', text: 'Sell 50 bolts', test: { soldAny: 50 } },
  { id: 'theHundredthBolt', name: 'The Hundredth Bolt', text: 'Sell 100 bolts', test: { soldAny: 100 } },
  { id: 'seeingRed', name: 'Seeing Red', text: 'Sell 10 madder-red bolts', test: { sold: { boltRed: 10 } } },
  { id: 'trueBlue', name: 'True Blue', text: 'Sell 10 woad-blue bolts', test: { sold: { boltBlue: 10 } } },
  { id: 'cheapAndCheerful', name: 'Cheap and Cheerful', text: 'Sell 15 weld-yellow bolts', test: { sold: { boltYellow: 15 } } },
  { id: 'greenAsTheBeck', name: 'Green as the Beck', text: 'Sell 5 beck-green bolts', test: { sold: { boltGreen: 5 } } },
  { id: 'marigoldMorning', name: 'Marigold Morning', text: 'Sell 5 marigold bolts', test: { sold: { boltOrange: 5 } } },
  { id: 'bornToThePurple', name: 'Born to the Purple', text: 'Sell your first warrant-purple bolt', test: { sold: { boltPurple: 1 } } },
  { id: 'purplePatch', name: 'Purple Patch', text: 'Sell 25 warrant-purple bolts', test: { sold: { boltPurple: 25 } } },
  { id: 'everyColourOfTheBeck', name: 'Every Colour of the Beck', text: 'Sell a bolt of all six colours', test: { sold: SIX_COLOURS } },
  { id: 'mudForMoney', name: 'Mud for Money', text: 'Sell a muddied bolt. Someone had to.', test: { sold: { boltMud: 1 } } },
  // the beck and Netherby
  { id: 'oneClearDay', name: 'One Clear Day', text: 'Netherby drinks clear water a whole day', test: { clearDays: 1 } },
  { id: 'aClearSeason', name: 'A Clear Season', text: 'Beck clear at Netherby 12 days running', test: { clearDays: 12 } },
  { id: 'clearInTheDrought', name: 'Clear in the Drought', text: 'Beck clear 6 days running in summer', test: { season: 1, clearDays: 6 } },
  { id: 'goodNeighbours', name: 'Good Neighbours', text: "Netherby's patience at 90", test: { patience: 0.9 } },
  { id: 'purpleAndPatient', name: 'Purple and Patient', text: 'Sell 10 purple with Netherby at 70', test: { sold: { boltPurple: 10 }, patience: 0.7 } },
  { id: 'richAndClean', name: 'Rich and Clean', text: 'Hold 200 coin with 6 clear days behind you', test: { coin: 200, clearDays: 6 } },
  // folk and stores
  { id: 'tenSouls', name: 'Ten Souls', text: 'House 10 folk', test: { pop: 10 } },
  { id: 'aProperRow', name: 'A Proper Row', text: 'House 20 folk', test: { pop: 20 } },
  { id: 'thirtyAtSupper', name: 'Thirty at Supper', text: 'House 30 folk', test: { pop: 30 } },
  { id: 'aFullPurse', name: 'A Full Purse', text: 'Hold 100 coin', test: { coin: 100 } },
  { id: 'theCoffer', name: 'The Coffer', text: 'Hold 300 coin', test: { coin: 300 } },
  { id: 'fullLarder', name: 'Full Larder', text: 'Lay by 60 loaves', test: { stock: { bread: 60 } } },
  { id: 'winterFeast', name: 'Winter Feast', text: 'Hold 40 loaves in the depth of winter', test: { season: 3, stock: { bread: 40 } } },
  // the year
  { id: 'throughTheSpate', name: 'Through the Spate', text: 'Reach summer', test: { season: 1 } },
  { id: 'intoTheIce', name: 'Into the Ice', text: 'Reach winter', test: { season: 3 } },
  { id: 'aYearOnTheBeck', name: 'A Year on the Beck', text: 'See day 48', test: { day: 48 } },
  // repute and the charter
  { id: 'finestColour', name: 'Finest Colour', text: 'Buyers rate your colour 90 in 100', test: { repute: 0.9 } },
  { id: 'hamletNoMore', name: 'Hamlet No More', text: "Rise to Dyers' Row", test: { tier: 1 } },
  { id: 'guildTown', name: 'Guild Town', text: 'Rise to Guild Town', test: { tier: 2 } },
  { id: 'byRoyalWarrant', name: 'By Royal Warrant', text: 'Win the Royal Warrant', test: { tier: 3 } },
  // the works
  { id: 'threeColoursBubbling', name: 'Three Colours Bubbling', text: 'A madder vat, a woad vat and a weld kettle', test: { built: { maddervat: 1, woadvat: 1, weldkettle: 1 } } },
  { id: 'reedWarden', name: 'Reed Warden', text: 'Plant 3 reed beds', test: { built: { reedbed: 3 } } },
  { id: 'nightWork', name: 'Night Work', text: 'Build a night sluice', test: { built: { sluice: 1 } } },
];
