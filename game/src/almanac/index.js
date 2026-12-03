// The almanac: every content table in one object for `game.data.almanac`, and the counts the
// title card and the books quote ("40 buildings, 11 chains, 24 dilemmas...").
//
// Effect words used throughout (docs/CONTRACT.md, "Content tables"):
//   mods  MULTIPLIERS (1 = no change, kept within 0.3..2.0): workRate walkRate buildRate growRate
//         foodUse logUse priceMult pourMult fluxRisk.
//         ADDED (0 = no change): cheerPerDay patiencePerDay reputePerDay (a day, on their 0..1
//         scale), stink and warmth (small whole steps, e.g. warmth +1, stink -1).
//   tests `season` = the season IS that one; every other key means AT LEAST; all keys in one test
//         must hold together.

import { BUILDINGS } from '../data/buildings.js';
import { GOODS } from '../data/goods.js';
import { DILEMMAS } from './dilemmasThatComeDue.js';
import { EDICTS } from './twelveEdicts.js';
import { DANGERS } from './dangersYouCanSeeComing.js';
import { TRAITS } from './traitsOfTheFolk.js';
import { CHARTER, CHARTER_TIERS } from './charterGoals.js';
import { MEDALS } from './medals.js';
import { STUDIES } from './dyeRecipesToStudy.js';
import { FOLK_NAMES, TRADES } from './namesOfTheFolk.js';
import { CHAINS } from './productionChains.js';
import { SEASONS, ALMANAC_SAYINGS } from './seasonsOfTheBeck.js';

export const almanac = {
  dilemmas: DILEMMAS,
  edicts: EDICTS,
  dangers: DANGERS,
  traits: TRAITS,
  charter: CHARTER,
  charterTiers: CHARTER_TIERS,
  medals: MEDALS,
  studies: STUDIES,
  names: FOLK_NAMES,
  trades: TRADES,
  chains: CHAINS,
  seasons: SEASONS,
  sayings: ALMANAC_SAYINGS,
};

export const COUNTS = {
  buildings: BUILDINGS.length,
  goods: Object.keys(GOODS).length,
  chains: CHAINS.length,
  dangers: DANGERS.length,
  dilemmas: DILEMMAS.length,
  edicts: EDICTS.length,
  goals: CHARTER.length,
  traits: TRAITS.length,
  medals: MEDALS.length,
  studies: STUDIES.length,
  folk: FOLK_NAMES.length,
};
