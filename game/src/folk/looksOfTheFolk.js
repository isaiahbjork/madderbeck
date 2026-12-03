// How each colonist looks: skin, tunic, hat and hair, picked so a trade reads from its colour
// (dyers stained red/blue/yellow, weavers cream, farmers green, builders tan, haulers brown) and
// so no two neighbours look alike. Deterministic: the same index and trade always give the same look.
import { P, hash, mix } from '../art/kit.js';

const HAIR = [P.woodDark, P.trunk, P.strawDark, P.tileDark, P.soilDark, P.iron, P.ember, P.soil];

// trade words -> [tunic colours to choose among, the hat that trade favours, an apron colour or null]
// Dyers wear pale smocks under a big apron stained with their dye, so they stand out against their
// own vat and still say which colour they work.
const DYES = [P.red, P.blue, P.yellow];
const TRADES = [
  [['madder'], [P.linenDark], 1, P.red],
  [['woad'], [P.linenDark], 1, P.blue],
  [['weld'], [P.linenDark], 1, P.yellow],
  [['dye', 'mordant', 'pattern'], [P.linenDark], 1, 'dye'],
  [['weav', 'loom', 'spin', 'full', 'scour', 'wool'], [P.wool, P.linen, P.linenDark], 0, null],
  [['farm', 'reap', 'sow', 'kale', 'barley', 'grow', 'shep', 'flock', 'garden', 'plot'], [P.green, P.canopyDark[0], P.canopy[1]], 2, null],
  [['build', 'mason', 'stone', 'saw', 'carp', 'quarr', 'alum'], [P.earth, P.plank, P.earthDark], 3, null],
  [['haul', 'carr', 'carter', 'porter', 'barge', 'staithe'], [P.wood, P.woodDark, P.trunk], 3, null],
  [['wood', 'copp', 'fell', 'log', 'ash', 'burn'], [P.canopyDark[1], P.woodDark], 3, null],
  [['fish', 'weir', 'well', 'water', 'beck'], [P.waterDeep, mix(P.waterDeep, P.blue, 0.3)], 2, null],
  [['bak', 'brew', 'cook', 'ale', 'mill', 'quern'], [P.tile, P.copper], 1, P.linen],
  [['heal', 'herb', 'nurse', 'infirm'], [P.linen, mix(P.green, P.linen, 0.55)], 1, null],
  [['guild', 'clerk', 'bell', 'master'], [P.purple, P.iron], 3, null],
];

const ANY = [P.earth, P.wood, P.green, P.waterDeep, P.tile, P.linenDark];

export function lookFor(index = 0, trade = '') {
  const i = Math.abs(index | 0);
  const word = String(trade || '').toLowerCase();
  const row = TRADES.find(([keys]) => keys.some((k) => word.includes(k)));
  const pick = (list, salt) => list[Math.floor(hash(i, salt, 17) * list.length) % list.length];
  let tunic, hat, apron = null;
  if (row) {
    const [, tunics, favHat, ap] = row;
    tunic = tunics.length > 1 ? tunics[i % tunics.length] : tunics[0];
    hat = hash(i, 3, 5) < 0.65 ? favHat : Math.floor(hash(i, 4, 5) * 4);
    if (ap === 'dye') apron = DYES[i % 3];
    else if (ap) apron = ap;
  } else {
    tunic = pick(ANY, 1);
    hat = Math.floor(hash(i, 4, 5) * 4);
  }
  return {
    skin: Math.floor(hash(i, 2, 9) * 4) % 4,
    tunic,
    hat,
    hair: pick(HAIR, 6),
    apron,
  };
}
