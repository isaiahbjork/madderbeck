// What a colonist is seen doing at each workshop: the pose their figure takes and the words on
// their tag. Plots change words with the crop's stage (sowing, weeding, reaping).

const AT = {
  cot: ['idle', 'MENDING'], rowhouse: ['idle', 'MENDING'],
  hearthhall: ['haul', 'STOKING THE HEARTH'],
  bathhouse: ['stir', 'WASHING LINEN'],
  infirmary: ['stir', 'GRINDING HERBS'],
  bakehouse: ['hammer', 'BAKING BREAD'],
  fishweir: ['fish', 'TENDING THE WEIR'],
  brewhouse: ['stir', 'MASHING ALE'],
  sheepfold: ['haul', 'SHEARING FLEECE'],
  larder: ['carry', 'SALTING THE LARDER'],
  well: ['haul', 'DRAWING WATER'],
  cistern: ['haul', 'CLEARING THE CISTERN'],
  reedbed: ['reap', 'CUTTING REEDS'],
  settlingpond: ['dig', 'DREDGING THE POND'],
  maddervat: ['stir', 'STIRRING THE MADDER'],
  woadvat: ['stir', 'STIRRING THE WOAD'],
  weldkettle: ['stir', 'BOILING WELD'],
  mordantshed: ['stir', 'MORDANTING CLOTH'],
  tenterground: ['hammer', 'HOOKING BOLTS'],
  patternloft: ['weave', 'STUDYING PATTERNS'],
  scourhouse: ['stir', 'SCOURING WOOL'],
  spinnery: ['spin', 'SPINNING YARN'],
  loomhouse: ['weave', 'WEAVING CLOTH'],
  fullingmill: ['hammer', 'FULLING CLOTH'],
  coppice: ['chop', 'FELLING HAZEL'],
  sawpit: ['saw', 'SAWING PLANKS'],
  alumpit: ['dig', 'CUTTING ALUM'],
  ashburner: ['haul', 'LEACHING LYE'],
  clothhall: ['carry', 'COUNTING BOLTS'],
  stackyard: ['carry', 'STACKING'],
  staithe: ['carry', 'LOADING THE BARGE'],
  guildhall: ['idle', 'KEEPING THE CHARTER'],
  bellcote: ['hammer', 'RINGING THE BELL'],
  alehouse: ['drink', 'POURING ALE'],
};

const CROP_WORD = { grain: 'BARLEY', kale: 'KALE', madder: 'MADDER', woad: 'WOAD', weld: 'WELD' };

export function poseAndTaskAt(b) {
  if (b.crop) {
    const crop = CROP_WORD[b.def.crop.good];
    if (!b.crop.sown) return ['sow', `SOWING ${crop}`];
    if (b.crop.ripe) return ['reap', b.def.crop.good === 'madder' ? 'LIFTING MADDER' : `REAPING ${crop}`];
    return ['dig', `WEEDING THE ${crop}`];
  }
  const v = AT[b.id] || ['idle', 'WORKING'];
  if (b.id === 'woadvat' && b.makes === 'boltPurple') return ['stir', 'DYEING PURPLE'];
  if (b.id === 'weldkettle' && b.makes === 'boltGreen') return ['stir', 'DYEING GREEN'];
  if (b.id === 'weldkettle' && b.makes === 'boltOrange') return ['stir', 'DYEING MARIGOLD'];
  if (b.def.dye && b.makes === 'boltMud') return ['stir', 'MUDDYING A BOLT'];
  return v;
}

// The words when a workshop stands waiting: what it is short of.
export function shortOf(b, missing) {
  if (!missing) return 'IDLE';
  return `WAITING FOR ${missing.toUpperCase()}`;
}

// Which trade a workshop wants first when it hires.
export const TRADE_FOR = {
  maddervat: 'dyer', woadvat: 'dyer', weldkettle: 'dyer', mordantshed: 'dyer', patternloft: 'dyer', tenterground: 'dyer',
  spinnery: 'spinner', loomhouse: 'weaver', scourhouse: 'spinner', fullingmill: 'weaver',
  grainplot: 'farmer', kaleyard: 'farmer', madderplot: 'farmer', woadplot: 'farmer', weldplot: 'farmer',
  bakehouse: 'baker', brewhouse: 'brewer', fishweir: 'fisher', sheepfold: 'shepherd',
  coppice: 'woodcutter', sawpit: 'sawyer', alumpit: 'quarrier', ashburner: 'woodcutter',
  well: 'hauler', staithe: 'bargeman', guildhall: 'reeve', alehouse: 'brewer', bathhouse: 'hauler', infirmary: 'reeve',
};
