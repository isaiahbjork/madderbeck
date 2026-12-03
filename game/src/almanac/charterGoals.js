// The charter: four tiers from a hamlet on the beck to the Royal Warrant. Meet all four goals of a
// tier to rise to the next; each tier unlocks the buildings marked with it in data/buildings.js.
// Every `test` is a contract test: all its keys must hold at once.

export const CHARTER_TIERS = ['Hamlet', "Dyers' Row", 'Guild Town', 'Royal Warrant'];

export const CHARTER = [
  // Hamlet
  { id: 'houseEightFolk', tier: 0, text: 'House 8 folk', test: { pop: 8 } },
  { id: 'setAMadderVat', tier: 0, text: 'Set a madder vat on the bank', test: { built: { maddervat: 1 } } },
  { id: 'sellSixBolts', tier: 0, text: 'Sell 6 bolts of any colour', test: { soldAny: 6 } },
  { id: 'layByThirtyLoaves', tier: 0, text: 'Lay by 30 loaves', test: { stock: { bread: 30 } } },
  // Dyers' Row
  { id: 'houseFourteenFolk', tier: 1, text: 'House 14 folk', test: { pop: 14 } },
  { id: 'blueAndFast', tier: 1, text: 'Build a woad vat and a mordant shed', test: { built: { woadvat: 1, mordantshed: 1 } } },
  { id: 'clearThreeDays', tier: 1, text: 'Beck clear at Netherby 3 days running', test: { clearDays: 3 } },
  { id: 'holdAHundredCoin', tier: 1, text: 'Hold 100 coin', test: { coin: 100 } },
  // Guild Town
  { id: 'houseTwentyTwoFolk', tier: 2, text: 'House 22 folk', test: { pop: 22 } },
  { id: 'sellFourPurple', tier: 2, text: 'Sell 4 warrant-purple bolts', test: { sold: { boltPurple: 4 } } },
  { id: 'millAndLoft', tier: 2, text: 'Raise a fulling mill and a pattern loft', test: { built: { fullingmill: 1, patternloft: 1 } } },
  { id: 'reputeSeventy', tier: 2, text: 'Buyers rate your colour 70 in 100', test: { repute: 0.7 } },
  // Royal Warrant
  { id: 'sellTwelvePurple', tier: 3, text: 'Sell 12 warrant-purple bolts', test: { sold: { boltPurple: 12 } } },
  { id: 'clearSixDays', tier: 3, text: 'Beck clear at Netherby 6 days running', test: { clearDays: 6 } },
  { id: 'reputeEightyFive', tier: 3, text: 'Buyers rate your colour 85 in 100', test: { repute: 0.85 } },
  { id: 'netherbyContent', tier: 3, text: "Keep Netherby's patience over 60", test: { patience: 0.6 } },
];
