// A vat dyes with its own stuff AND with whatever the beck feeds it. Red water into the woad vat
// gives purple, blue water into the weld kettle gives green: so where a vat stands on the bank,
// and what stands above it, decides what it makes and what it is worth.
import { OVERDYE, FOUL, stainTotal } from './whatYouPourUpstreamTheyDrinkBelow.js';

const OWN = { R: 'boltRed', B: 'boltBlue', Y: 'boltYellow' };
const MIX = {
  RB: 'boltPurple', BR: 'boltPurple',
  BY: 'boltGreen', YB: 'boltGreen',
  RY: 'boltOrange', YR: 'boltOrange',
};

// def.dye is the vat's own colour ('R' | 'B' | 'Y'); fed is the stain at its intake.
export function whatThisVatWillDye(def, fed) {
  if (!def.dye) return null;
  const others = ['R', 'B', 'Y'].filter((s) => s !== def.dye && (fed[s] || 0) >= OVERDYE);
  if ((fed.M || 0) >= FOUL || others.length >= 2) return 'boltMud';
  if (others.length === 1) return MIX[def.dye + others[0]];
  return OWN[def.dye];
}

// Words for the placement tooltip: what the water here would do to a vat of this colour.
export function fedWaterInWords(def, fed) {
  const makes = whatThisVatWillDye(def, fed);
  const total = stainTotal(fed);
  if (makes === 'boltMud') return { tone: 'bad', text: 'fed MUDDIED water: bolts come out mud-brown' };
  if (makes && makes !== OWN[def.dye]) return { tone: 'good', text: `fed ${nameOfStain(fed, def.dye)} water: dyes ${makes.slice(4).toUpperCase()}` };
  if (total < 0.05) return { tone: 'plain', text: 'fed clear water: dyes its own colour' };
  return { tone: 'plain', text: 'the stain here is too thin to mix' };
}

function nameOfStain(fed, own) {
  const strongest = ['R', 'B', 'Y'].filter((s) => s !== own).sort((a, b) => (fed[b] || 0) - (fed[a] || 0))[0];
  return { R: 'RED', B: 'BLUE', Y: 'YELLOW' }[strongest];
}
