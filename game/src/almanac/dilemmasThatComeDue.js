// Thirty-six choices that come due. Every card sets a tempting option (something now, and a debt
// that lands days later, shown on the dock as LATER, DAY +n) against a safe one that costs today.
// `when` is a contract test: a card can only be drawn while every key in it holds
// (`day` means this day of the year or later; `season` means that season).
// Only the contract's effect words are used: give take cheer repute patience pour sick folk flag debt.
// Nudges are on a 0..1 scale; on-screen lines quote them out of 100 (cheer -0.05 reads "-5 cheer").

// A consequence that lands `inDays` after the choice; `text` is the line the dock lists until then.
function comesDue(inDays, text, fx) {
  return { debt: { inDays, text, fx } };
}

export const DILEMMAS = [
  // ---------------------------------------------------------------- spring: the spate
  {
    id: 'clothiersAdvance', title: "The Clothier's Advance", who: 'Abbs, clothier',
    body: 'Abbs offers 40 coin today against 12 bolts in nine days. Abbs has never once forgotten a bolt he was owed.',
    when: { season: 0, built: { loomhouse: 1 } },
    options: [
      { label: 'Take the 40 coin', now: '+40 coin today',
        fx: [{ give: { coin: 40 } },
          comesDue(9, 'Abbs collects 12 bolts and 6 grey cloth', [{ take: { boltRed: 4, boltBlue: 4, boltYellow: 4 } }, { take: { cloth: 6 } }])],
        later: 'LATER, DAY +9: Abbs takes 12 bolts and 6 cloth' },
      { label: 'Haggle: 15 for 4 bolts', now: '+15 coin today',
        fx: [{ give: { coin: 15 } }, comesDue(9, 'Abbs collects 4 bolts', [{ take: { boltRed: 2, boltYellow: 2 } }])],
        later: 'LATER, DAY +9: Abbs takes 4 bolts' },
      { label: 'Send Abbs on his way', now: '-5 repute: Abbs talks at the fair',
        fx: [{ repute: -0.05 }], later: null },
    ],
  },
  {
    id: 'cutTheYoungCoppice', title: 'Cut the Young Coppice', who: 'Oswin, woodcutter',
    body: "Last year's hazel stands waist-high. Cut it now for 14 logs, or let the stools thicken for next winter's fires.",
    when: { season: 0, built: { coppice: 1 } },
    options: [
      { label: 'Cut it all now', now: '+14 logs today',
        fx: [{ give: { logs: 14 } }, comesDue(12, 'thin coppice: half the logs for 12 days', [{ flag: 'thinCoppice', days: 12 }])],
        later: 'LATER, DAY +12: thin coppice, half logs 12 days' },
      { label: 'Buy logs off the barge', now: '-12 coin for 6 logs',
        fx: [{ take: { coin: 12 } }, { give: { logs: 6 } }], later: null },
    ],
  },
  {
    id: 'eatTheSeedBarley', title: 'Eat the Seed Barley', who: 'Ebba, baker',
    body: "The bread bin's near empty and the seed sacks are full. Bake the seed and nobody goes hungry this week.",
    when: { season: 0, day: 4, built: { bakehouse: 1, grainplot: 1 } },
    options: [
      { label: 'Bake the seed', now: '+18 bread today',
        fx: [{ give: { bread: 18 } }, comesDue(6, 'nothing was sown: a bare barley harvest', [{ take: { grain: 30 } }])],
        later: 'LATER, DAY +6: a bare harvest, -30 barley' },
      { label: 'Short rations a week', now: '-8 cheer: belts tightened a notch',
        fx: [{ cheer: -0.08 }], later: null },
    ],
  },
  {
    id: 'borrowNetherbysOx', title: "Borrow Netherby's Ox", who: 'Grice of Netherby',
    body: 'Netherby will lend its ox to drag stone up from the pit. Grice calls it a loan between neighbours. Grice keeps a list.',
    when: { season: 0, built: { alumpit: 1 } },
    options: [
      { label: 'Borrow the ox', now: '+12 stone hauled today',
        fx: [{ give: { stone: 12 } }, comesDue(8, 'Netherby wants the ox paid for: 20 loaves', [{ take: { bread: 20 } }])],
        later: 'LATER, DAY +8: Netherby asks 20 loaves for it' },
      { label: 'Haul it by hand', now: '+4 stone, -6 cheer: sore backs',
        fx: [{ give: { stone: 4 } }, { cheer: -0.06 }], later: null },
    ],
  },
  {
    id: 'tipTheVatsInTheSpate', title: 'Tip the Vats in the Spate', who: 'Tansy, dyer',
    body: "The spate runs high and brown and the woad vat has gone sour. Tip it now and the flood carries it off. Netherby's floors are wet anyway.",
    when: { season: 0, built: { woadvat: 1 } },
    options: [
      { label: 'Tip it in the flood', now: 'Vats fresh by noon, 2 days of carting saved',
        fx: [{ pour: { B: 0.5, M: 0.2 }, hours: 4 }, comesDue(3, 'Netherby finds blue on its flooded floors', [{ patience: -0.15 }])],
        later: 'LATER, DAY +3: blue tide-marks, Netherby -15' },
      { label: 'Settle it and cart it', now: 'Vats idle 2 days, -4 lye',
        fx: [{ flag: 'vatsIdle', days: 2 }, { take: { lye: 4 } }], later: null },
    ],
  },
  {
    id: 'aThirdCropOfWoad', title: 'A Third Crop of Woad', who: 'Bram, farmer',
    body: "The woad bed's been cropped twice and the leaf comes thin. Muck it hard and it gives once more. Then it's sick for a year.",
    when: { season: 0, day: 6, built: { woadplot: 1, woadvat: 1 } },
    options: [
      { label: 'Muck it and sow woad', now: '+8 woad leaf, -4 cheer from the muck',
        fx: [{ give: { woad: 8 } }, { cheer: -0.04 }, comesDue(12, 'woad-sick soil: the bed yields half', [{ take: { woad: 8 } }])],
        later: 'LATER, DAY +12: woad-sick soil, -8 leaf' },
      { label: 'Rest it under barley', now: 'Vats idle 2 days for leaf, +8 barley',
        fx: [{ flag: 'vatsIdle', days: 2 }, { give: { grain: 8 } }], later: null },
    ],
  },

  // ---------------------------------------------------------------- summer: low water
  {
    id: 'liftTheMadderEarly', title: 'Lift the Madder Early', who: 'Bram, farmer',
    body: "The madder's had one season. Lift it now for 8 roots, or leave it: a second season makes the red twice as deep.",
    when: { season: 1, built: { madderplot: 1, maddervat: 1 } },
    options: [
      { label: 'Lift it now', now: '+8 madder root today',
        fx: [{ give: { madder: 8 } }, comesDue(10, 'the lifted bed gives half its next crop', [{ take: { madder: 4 } }])],
        later: 'LATER, DAY +10: half yield next crop, -4 madder' },
      { label: 'Leave it to deepen', now: 'Vats idle 2 days for want of root',
        fx: [{ flag: 'vatsIdle', days: 2 }, comesDue(12, 'the deep madder comes up: +12 root', [{ give: { madder: 12 } }])],
        later: 'LATER, DAY +12: deep red root, +12 madder' },
    ],
  },
  {
    id: 'waterTheAle', title: 'Water the Ale', who: 'Wen, brewer',
    body: "Barley's short and the ale's going fast. Wen could stretch the casks with beck water. The beck is pink today.",
    when: { season: 1, built: { brewhouse: 1, maddervat: 1 } },
    options: [
      { label: 'Stretch the casks', now: '+10 ale today',
        fx: [{ give: { ale: 10 } }, comesDue(3, 'beck in the ale: the flux takes 3', [{ sick: 3 }])],
        later: 'LATER, DAY +3: flux in the Row, 3 sick' },
      { label: 'One mug a day', now: '-8 cheer: the Tenterhook grumbles',
        fx: [{ cheer: -0.08 }], later: null },
    ],
  },
  {
    id: 'sellThemUnmordanted', title: 'Sell Them Unmordanted', who: 'Varley, bargemaster',
    body: 'The barge is in and the mordant shed is behind. Varley will take 8 bolts as they are. They look fine. Until it rains.',
    when: { season: 1, built: { mordantshed: 1, staithe: 1 }, stock: { boltRed: 4, boltBlue: 4 } },
    options: [
      { label: 'Load them as they are', now: '+88 coin for 4 red and 4 blue',
        fx: [{ take: { boltRed: 4, boltBlue: 4 } }, { give: { coin: 88 } },
          comesDue(6, 'rain at the fair: the unfixed colour runs', [{ repute: -0.15 }, { flag: 'halfPrices', days: 4 }])],
        later: 'LATER, DAY +6: colour runs, -15 repute, half prices' },
      { label: 'Hold them for the alum', now: 'The barge leaves light: no sales 4 days',
        fx: [{ flag: 'noBarge', days: 4 }], later: null },
    ],
  },
  {
    id: 'travellersAtTheGate', title: 'Travellers at the Gate', who: 'Kit, at the gate',
    body: "Three fullers walked over the fell, out of work. They'll work for a bed and bread. One of them coughs.",
    when: { season: 1, pop: 8 },
    options: [
      { label: 'Take in all three', now: '+3 folk today',
        fx: [{ folk: 3 }, comesDue(4, 'the cough goes round the Row', [{ sick: 3 }, { cheer: -0.05 }])],
        later: 'LATER, DAY +4: the cough spreads, 3 sick' },
      { label: 'Take the two who are well', now: '+2 folk, -5 cheer at the turning-away',
        fx: [{ folk: 2 }, { cheer: -0.05 }], later: null },
      { label: 'Send them on to Netherby', now: 'Netherby feeds them: -5 patience',
        fx: [{ patience: -0.05 }], later: null },
    ],
  },
  {
    id: 'dyeThroughTheDrought', title: 'Dye Through the Drought', who: 'Tansy, dyer',
    body: 'The beck runs at half and every pour stains twice as deep. The barge still wants its bolts on Thursday.',
    when: { season: 1, day: 16, built: { maddervat: 1, staithe: 1 }, stock: { cloth: 4, madder: 4 } },
    options: [
      { label: 'Run the vats double', now: '+4 red bolts from a double shift',
        fx: [{ take: { cloth: 4, madder: 4 } }, { give: { boltRed: 4 } }, { pour: { R: 0.8 }, hours: 8 },
          comesDue(2, "Netherby's reeve walks up the beck", [{ patience: -0.2 }])],
        later: "LATER, DAY +2: Netherby's reeve comes, -20 patience" },
      { label: 'Bank the fires a week', now: 'Vats idle 5 days',
        fx: [{ flag: 'vatsIdle', days: 5 }], later: null },
    ],
  },
  {
    id: 'mothInTheFleece', title: 'Moth in the Fleece', who: 'Ulla, spinner',
    body: "Moth in the fleece pile. Smoke the store with green woad and it's clean by dark, but the Row reeks for a week.",
    when: { season: 1, built: { sheepfold: 1, spinnery: 1 } },
    options: [
      { label: 'Spin faster, say nothing', now: 'No woad spent, no reek, 0 lost today',
        fx: [comesDue(5, 'the moth eats a third of the fleece', [{ flag: 'moth', days: 6 }, { take: { wool: 8 } }])],
        later: 'LATER, DAY +5: moth in the store, -8 fleece' },
      { label: 'Smoke the store', now: '-4 woad, -6 cheer from the reek',
        fx: [{ take: { woad: 4 } }, { cheer: -0.06 }], later: null },
    ],
  },

  // ---------------------------------------------------------------- autumn: harvest and the fair
  {
    id: 'netTheSpawningRun', title: 'Net the Spawning Run', who: 'Piers, fisher',
    body: "The trout are thick below the weir, running to spawn. Net the lot and the larder's full. Leave them and they come back.",
    when: { season: 2, built: { fishweir: 1 } },
    options: [
      { label: 'Net the whole run', now: '+24 trout today',
        fx: [{ give: { fish: 24 } }, comesDue(12, 'no run left: the weir stands empty', [{ flag: 'noFish', days: 12 }])],
        later: 'LATER, DAY +12: no trout at the weir for 12 days' },
      { label: 'Take a third, mend the weir', now: '+8 trout, -4 logs for weir stakes',
        fx: [{ give: { fish: 8 } }, { take: { logs: 4 } }], later: null },
    ],
  },
  {
    id: 'aFrontPitchAtTheFair', title: 'A Front Pitch at the Fair', who: 'Pruett, fair warden',
    body: 'The Michaelmas Cloth Fair offers a front pitch on credit: buyers pay double for three days. The rent is settled after.',
    when: { season: 2, built: { staithe: 1 }, soldAny: 4 },
    options: [
      { label: 'Take it on credit', now: 'Double prices for 3 days',
        fx: [{ flag: 'fairDay', days: 3 }, { flag: 'doublePrices', days: 3 },
          comesDue(9, 'the warden collects 50 coin rent', [{ take: { coin: 50 } }])],
        later: 'LATER, DAY +9: the warden collects 50 coin' },
      { label: 'A stall at the back', now: '-10 coin, the fair at plain prices',
        fx: [{ take: { coin: 10 } }, { flag: 'fairDay', days: 3 }], later: null },
    ],
  },
  {
    id: 'skipTheTenterDay', title: 'Skip the Tenter Day', who: 'Sib, dyer',
    body: 'The bolts want a day on the tenters and the barge leaves at noon. Wet cloth weighs heavy, and Varley pays by weight.',
    when: { season: 2, built: { tenterground: 1, staithe: 1 } },
    options: [
      { label: 'Roll them up wet', now: '+20 coin: wet cloth weighs heavy',
        fx: [{ give: { coin: 20 } }, comesDue(5, 'mildew in the bales: Varley tells the fair', [{ repute: -0.12 }])],
        later: 'LATER, DAY +5: mildew found, -12 repute' },
      { label: 'Dry them, pay to hold', now: '-8 coin to hold the barge a day',
        fx: [{ take: { coin: 8 } }], later: null },
    ],
  },
  {
    id: 'cutTheReedsForThatch', title: 'Cut the Reeds for Thatch', who: 'Garth, builder',
    body: "The reed bed stands tall and the Row's roof leaks. Cut it and the thatch is on by dark. Those reeds clean the beck.",
    when: { season: 2, built: { reedbed: 1, rowhouse: 1 } },
    options: [
      { label: 'Cut them for thatch', now: 'Roof on today: 10 planks saved',
        fx: [{ give: { planks: 10 } }, comesDue(2, 'cut reeds clean nothing for 10 days', [{ flag: 'reedsDead', days: 10 }])],
        later: 'LATER, DAY +2: reeds dead 10 days, colour runs on' },
      { label: 'Thatch with straw', now: '-8 barley for straw',
        fx: [{ take: { grain: 8 } }], later: null },
    ],
  },
  {
    id: 'everyHandToTheBarley', title: 'Every Hand to the Barley', who: 'Hild, reeve',
    body: "The barley's ripe and rain is coming. Pull the weavers off the looms and it's in by dark. The looms stand meanwhile.",
    when: { season: 2, built: { grainplot: 1, loomhouse: 1 } },
    options: [
      { label: 'Everyone to the field', now: '+20 barley saved from the rain',
        fx: [{ give: { grain: 20 } }, comesDue(4, 'no cloth was woven: the vats run short', [{ take: { cloth: 4 } }, { flag: 'vatsIdle', days: 2 }])],
        later: 'LATER, DAY +4: no cloth, vats idle 2 days' },
      { label: 'Let the rain take some', now: '-10 barley lost in the wet',
        fx: [{ take: { grain: 10 } }], later: null },
    ],
  },

  // ---------------------------------------------------------------- winter: ice
  {
    id: 'burnTheTenterFrames', title: 'Burn the Tenter Frames', who: 'Odda, hauler',
    body: "The log stack's gone and the frost is hard. The tenter frames are good dry oak. Spring will want them standing.",
    when: { season: 3, built: { tenterground: 1 } },
    options: [
      { label: 'Burn the frames', now: '+10 logs on the fire tonight',
        fx: [{ give: { logs: 10 } }, comesDue(8, 'the tenters want rebuilding: 6 planks', [{ take: { planks: 6 } }, { repute: -0.05 }])],
        later: 'LATER, DAY +8: rebuild the tenters, -6 planks' },
      { label: 'Buy logs dear', now: '-24 coin for 8 logs',
        fx: [{ take: { coin: 24 } }, { give: { logs: 8 } }], later: null },
    ],
  },
  {
    id: 'iceOnTheMillWheel', title: 'Ice on the Mill Wheel', who: 'Colm, weaver',
    body: 'The fulling wheel is frozen in the race. Hack it free and it turns for three days. Ice cracks paddles.',
    when: { season: 3, built: { fullingmill: 1 } },
    options: [
      { label: 'Hack it free', now: 'The wheel turns: +4 fulled cloth',
        fx: [{ give: { cloth: 4 } }, comesDue(6, 'cracked paddles: 10 planks to mend', [{ take: { planks: 10 } }])],
        later: 'LATER, DAY +6: cracked paddles, -10 planks' },
      { label: 'Wait for the thaw', now: 'Cloth waits unfulled: -10 coin of trade',
        fx: [{ take: { coin: 10 } }], later: null },
    ],
  },
  {
    id: 'theCisternIsFrozen', title: 'The Cistern Is Frozen', who: 'Nell, hauler',
    body: "The cistern's iced solid and the well draws pink. Melting ice over the hearth takes 8 logs. Or drink what comes.",
    when: { season: 3, built: { cistern: 1, maddervat: 1 } },
    options: [
      { label: 'Drink what comes', now: '+10 water drawn, 0 logs burned',
        fx: [{ give: { water: 10 } }, comesDue(2, 'pink water: the flux takes 3', [{ sick: 3 }])],
        later: 'LATER, DAY +2: flux, 3 down sick' },
      { label: 'Melt the ice', now: '-8 logs, +10 clear water',
        fx: [{ take: { logs: 8 } }, { give: { water: 10 } }], later: null },
    ],
  },
  {
    id: 'theMidwinterWassail', title: 'The Midwinter Wassail', who: 'Grice of Netherby',
    body: "Netherby asks Madderbeck down to the wassail. Bring ale and they'll forgive a red week. Bring none and they'll remember.",
    when: { season: 3, built: { brewhouse: 1 } },
    options: [
      { label: 'Drink it at home', now: '+8 cheer: our own wassail',
        fx: [{ cheer: 0.08 }, comesDue(5, 'Netherby remembers the empty jugs', [{ patience: -0.2 }])],
        later: 'LATER, DAY +5: Netherby remembers, -20 patience' },
      { label: 'Carry 12 ale down', now: '-12 ale, +20 Netherby patience',
        fx: [{ take: { ale: 12 } }, { patience: 0.2 }], later: null },
    ],
  },
  {
    id: 'aFightOnTheBridge', title: 'A Fight on the Bridge', who: 'Hild, reeve',
    body: 'Two of the Row came out of the Tenterhook and fought on the footbridge. Ring a curfew and the alehouse shuts at dusk.',
    when: { season: 3, built: { alehouse: 1 } },
    options: [
      { label: 'Let it go', now: '+6 cheer: the Tenterhook stays open',
        fx: [{ cheer: 0.06 }, comesDue(4, 'another fight, and one goes in the beck', [{ sick: 1 }, { cheer: -0.1 }])],
        later: 'LATER, DAY +4: one in the beck, 1 sick, -10 cheer' },
      { label: 'Ring the curfew', now: 'Curfew 6 days, -8 cheer',
        fx: [{ flag: 'curfew', days: 6 }, { cheer: -0.08 }], later: null },
    ],
  },

  // ---------------------------------------------------------------- any season, once the works exist
  {
    id: 'dumpTheSpentLiquor', title: 'Dump the Spent Liquor', who: 'Tansy, dyer',
    body: "The madder bath is spent. Carting it to the pits burns 6 logs and a night's sleep. The beck would take it for nothing, tonight.",
    when: { day: 3, built: { maddervat: 1 } },
    options: [
      { label: 'Tip it in the beck', now: '0 logs spent, everyone sleeps',
        fx: [{ pour: { R: 0.6 }, hours: 6 }, comesDue(1, 'a red pulse reaches Netherby at breakfast', [{ patience: -0.15 }])],
        later: 'LATER, DAY +1: Netherby wakes to red, -15 patience' },
      { label: 'Cart it to the pits', now: '-6 logs, -5 cheer: a long night',
        fx: [{ take: { logs: 6 } }, { cheer: -0.05 }], later: null },
    ],
  },
  {
    id: 'thePurveyorsOrder', title: "The Purveyor's Order", who: 'Daubney, purveyor',
    body: "The crown's purveyor wants 6 purple bolts in ten days and pays half now. Purple wants red water running into a woad vat.",
    when: { tier: 2, built: { maddervat: 1, woadvat: 1 } },
    options: [
      { label: "Take the crown's half", now: '+78 coin in advance',
        fx: [{ give: { coin: 78 } }, comesDue(10, 'the purveyor collects 6 purple bolts', [{ take: { boltPurple: 6 } }])],
        later: 'LATER, DAY +10: 6 purple bolts owed to the crown' },
      { label: 'Decline the crown', now: '-5 repute: the crown notes it',
        fx: [{ repute: -0.05 }], later: null },
    ],
  },

  // ---------------------------------------------------------------- spring, again: strangers and lambing
  {
    id: 'aDyerOffTheCoastRoad', title: 'A Dyer Off the Coast Road', who: 'Mab, a coast dyer',
    body: "A ragged dyer from the salt marshes says she sets woad cold, no fire under the vat. Feed her and she'll show you. Coast vats stink.",
    when: { season: 0, built: { woadvat: 1 } },
    options: [
      { label: 'Take Mab in', now: '+1 folk, and a cold vat saves 8 logs',
        fx: [{ folk: 1 }, { give: { logs: 8 } },
          comesDue(6, 'the cold vat sours and Mab tips it in the beck', [{ pour: { B: 0.5 }, hours: 6 }, { patience: -0.1 }])],
        later: 'LATER, DAY +6: sour vat tipped, Netherby -10' },
      { label: 'Feed her, send her on', now: '-6 bread for the road',
        fx: [{ take: { bread: 6 } }], later: null },
    ],
  },
  {
    id: 'floodTheLowMeadow', title: 'Flood the Low Meadow', who: 'Varley, bargemaster',
    body: 'Varley wants barge rope. Let the spate over the low meadow and the hemp rets in a week: 30 coin. The barley is sown on that meadow.',
    when: { season: 0, built: { staithe: 1, grainplot: 1 } },
    options: [
      { label: 'Flood the meadow', now: '+30 coin for retted rope',
        fx: [{ give: { coin: 30 } }, { pour: { M: 0.3 }, hours: 6 },
          comesDue(5, 'drowned barley, and rot-stink at Netherby', [{ take: { grain: 15 } }, { patience: -0.08 }])],
        later: 'LATER, DAY +5: drowned barley -15, Netherby -8' },
      { label: 'Ret it in a dug pit', now: '+12 coin, -6 cheer: a stinking dig',
        fx: [{ give: { coin: 12 } }, { cheer: -0.06 }], later: null },
    ],
  },
  {
    id: 'aCoughingEwe', title: 'A Coughing Ewe', who: 'Dag, shepherd',
    body: "One ewe stands apart from the fold, coughing. Cull her and lose her fleece. Keep her and hope it's only the damp. Lambing's a week off.",
    when: { season: 0, built: { sheepfold: 1 } },
    options: [
      { label: 'Keep her in the fold', now: '+2 fleece from her, 0 ewes lost',
        fx: [{ give: { wool: 2 } },
          comesDue(6, 'the cough goes through the flock', [{ flag: 'moth', days: 6 }, { take: { wool: 6 } }])],
        later: 'LATER, DAY +6: sick flock, fleece halved 6 days' },
      { label: 'Cull her today', now: '-2 fleece, -3 cheer: Dag liked that ewe',
        fx: [{ take: { wool: 2 } }, { cheer: -0.03 }], later: null },
    ],
  },

  // ---------------------------------------------------------------- summer, again: thirst and weddings
  {
    id: 'purpleBeforeLammas', title: 'Purple Before Lammas', who: 'Daubney, purveyor',
    body: 'Daubney wants 3 purple bolts for Lammas, six days off, and pays 36 coin today for the promise. Rushed purple comes out thin.',
    when: { season: 1, tier: 1, built: { maddervat: 1, woadvat: 1 } },
    options: [
      { label: 'Promise them for Lammas', now: '+36 coin today',
        fx: [{ give: { coin: 36 } },
          comesDue(6, 'Daubney takes 3 rushed purple, thin in colour', [{ take: { boltPurple: 3 } }, { repute: -0.06 }])],
        later: 'LATER, DAY +6: 3 purple owed, -6 repute' },
      { label: 'Promise them for Michaelmas', now: '+12 coin, -3 repute: the crown hates waiting',
        fx: [{ give: { coin: 12 } }, { repute: -0.03 },
          comesDue(14, 'Daubney takes 3 purple, dyed at leisure', [{ take: { boltPurple: 3 } }])],
        later: 'LATER, DAY +14: 3 purple owed, no rush' },
    ],
  },
  {
    id: 'netherbysWellRunsDry', title: "Netherby's Well Runs Dry", who: 'Grice of Netherby',
    body: "Netherby's well is down to mud. Grice asks to fill their barrels at our bank well for a week. Ours draws low enough already.",
    when: { season: 1, day: 14, built: { well: 1 } },
    options: [
      { label: 'Lend them the well', now: '+20 Netherby patience, -6 water today',
        fx: [{ patience: 0.2 }, { take: { water: 6 } },
          comesDue(4, 'our own well drawn down to the mud', [{ take: { water: 12 } }, { sick: 1 }])],
        later: 'LATER, DAY +4: well dregs, -12 water, 1 sick' },
      { label: 'Send ale instead', now: '-8 ale, +8 Netherby patience',
        fx: [{ take: { ale: 8 } }, { patience: 0.08 }], later: null },
      { label: 'Bar the well', now: '-12 patience: Grice keeps a list',
        fx: [{ patience: -0.12 }], later: null },
    ],
  },
  {
    id: 'aWeddingInTheRow', title: 'A Wedding in the Row', who: 'Ebba, baker',
    body: 'Colm the weaver and Sib the dyer are to wed on Saturday. The Row wants a feast. Varley would bring the ale up on credit.',
    when: { season: 1, pop: 10 },
    options: [
      { label: "Feast on the barge's credit", now: '+15 cheer: the Row dances till dawn',
        fx: [{ cheer: 0.15 }, comesDue(8, "Varley's bill for the wedding ale", [{ take: { coin: 30 } }])],
        later: 'LATER, DAY +8: the ale bill, -30 coin' },
      { label: 'Feast from our own stores', now: '-16 bread, -6 ale, +8 cheer',
        fx: [{ take: { bread: 16, ale: 6 } }, { cheer: 0.08 }], later: null },
      { label: 'A quiet blessing', now: '-4 cheer: a wedding with no fiddler',
        fx: [{ cheer: -0.04 }], later: null },
    ],
  },

  // ---------------------------------------------------------------- autumn, again: secrets and boundaries
  {
    id: 'theApprenticesQuestion', title: "The Apprentice's Question", who: 'Jory, apprentice',
    body: "Jory wants the pattern loft's book: cold-vat blue, the deep madder. Jory's mother lives in Netherby, and Netherby has a dyer.",
    when: { season: 2, built: { patternloft: 1 } },
    options: [
      { label: 'Teach Jory everything', now: '+6 cheer, +5 repute: keen hands at the vat',
        fx: [{ cheer: 0.06 }, { repute: 0.05 },
          comesDue(10, 'Jory takes the book to the Netherby dyer', [{ folk: -1 }, { flag: 'halfPrices', days: 3 }])],
        later: 'LATER, DAY +10: Jory leaves, half prices 3 days' },
      { label: 'Keep the loft locked', now: "-5 cheer: the Row takes Jory's side",
        fx: [{ cheer: -0.05 }], later: null },
    ],
  },
  {
    id: 'theMarchStoneWalks', title: 'The March Stone Walks', who: 'Hild, reeve',
    body: 'The march stone on the low meadow has moved ten yards toward us overnight. Grice swears it has stood there since his grandfather.',
    when: { season: 2, day: 26, built: { grainplot: 1 } },
    options: [
      { label: 'Shift it back by night', now: '+8 barley: our strip is ours again',
        fx: [{ give: { grain: 8 } }, comesDue(3, 'Netherby finds the stone moved back', [{ patience: -0.15 }])],
        later: 'LATER, DAY +3: Netherby finds out, -15 patience' },
      { label: 'Take it to the manor court', now: "-15 coin for the steward's ruling",
        fx: [{ take: { coin: 15 } }], later: null },
      { label: 'Let the stone lie', now: '-8 barley, +5 Netherby patience',
        fx: [{ take: { grain: 8 } }, { patience: 0.05 }], later: null },
    ],
  },
  {
    id: 'smokeOrSaltTheTrout', title: 'Smoke or Salt the Trout', who: 'Piers, fisher',
    body: 'The autumn trout want keeping till spring. Salt costs dear off the barge. Smoke over green alder costs nothing, and keeps. Mostly.',
    when: { season: 2, built: { fishweir: 1 } },
    options: [
      { label: 'Smoke it over alder', now: '+10 trout kept, -3 logs',
        fx: [{ give: { fish: 10 } }, { take: { logs: 3 } },
          comesDue(9, 'half-smoked trout turns in the larder', [{ sick: 2 }, { take: { fish: 6 } }])],
        later: 'LATER, DAY +9: bad trout, 2 sick, -6 trout' },
      { label: 'Buy salt off the barge', now: '-16 coin for salt, +8 trout kept',
        fx: [{ take: { coin: 16 } }, { give: { fish: 8 } }], later: null },
    ],
  },

  // ---------------------------------------------------------------- winter, again: short days, short weight
  {
    id: 'firesOnTheSabbath', title: 'Fires on the Sabbath', who: 'Tansy, dyer',
    body: 'The barge comes Monday and the vats are three bolts behind. Light the fires on the Sabbath? Parson Thwaite can hear a paddle stir.',
    when: { season: 3, built: { maddervat: 1, staithe: 1 }, stock: { cloth: 3, madder: 3 } },
    options: [
      { label: 'Light the fires', now: "+3 red bolts for Monday's barge",
        fx: [{ take: { cloth: 3, madder: 3 } }, { give: { boltRed: 3 } },
          comesDue(3, 'Parson Thwaite preaches at us by name', [{ cheer: -0.1 }, { patience: -0.06 }])],
        later: 'LATER, DAY +3: a sermon by name, -10 cheer' },
      { label: 'Keep the Sabbath', now: 'Vats idle 1 day, +4 cheer from the rest',
        fx: [{ flag: 'vatsIdle', days: 1 }, { cheer: 0.04 }], later: null },
    ],
  },
  {
    id: 'theWoolMerchantsScales', title: "The Wool Merchant's Scales", who: 'Mossop, wool man',
    body: 'Mossop has 20 fleece for 20 coin, weighed on his own scales. Our beam would weigh it too, and Mossop takes offence easily.',
    when: { season: 3, built: { spinnery: 1 } },
    options: [
      { label: 'Take his weight', now: '+20 fleece for 20 coin',
        fx: [{ take: { coin: 20 } }, { give: { wool: 20 } },
          comesDue(3, 'weighed again: 6 fleece short, and damp', [{ take: { wool: 6 } }, { flag: 'moth', days: 4 }])],
        later: 'LATER, DAY +3: 6 short and damp, moth 4 days' },
      { label: 'Weigh it on our beam', now: '+12 fleece for 14 coin, and a sulk',
        fx: [{ take: { coin: 14 } }, { give: { wool: 12 } }], later: null },
    ],
  },
  {
    id: 'blueInTheMadderVat', title: 'Blue in the Madder Vat', who: 'Sib, dyer',
    body: "Ice split the intake board and the madder vat drank woad water all night. It's dyeing purple, by mistake. Netherby drinks both.",
    when: { season: 3, built: { maddervat: 1, woadvat: 1 }, stock: { cloth: 2, madder: 2 } },
    options: [
      { label: "Run it while it's purple", now: '+2 purple bolts from the wrong water',
        fx: [{ take: { cloth: 2, madder: 2 } }, { give: { boltPurple: 2 } }, { pour: { R: 0.4, B: 0.3 }, hours: 6 },
          comesDue(2, "purple water at Netherby's pump", [{ patience: -0.15 }])],
        later: 'LATER, DAY +2: purple at the pump, Netherby -15' },
      { label: 'Drain it, mend the board', now: '-2 madder, -4 planks, vats idle 1 day',
        fx: [{ take: { madder: 2, planks: 4 } }, { flag: 'vatsIdle', days: 1 }], later: null },
    ],
  },
];
