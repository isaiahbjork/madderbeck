// Who lives at Madderbeck: 48 short given names (short enough for a map tag) and the 15 trades,
// each with the buildings its folk work. Every building with a crew belongs to some trade.

export const FOLK_NAMES = [
  'Tansy', 'Oswin', 'Wen', 'Bram', 'Hild', 'Ebba', 'Cuddy', 'Sorrel',
  'Yarrow', 'Teasel', 'Bryony', 'Elsie', 'Hob', 'Jory', 'Kit', 'Lark',
  'Mab', 'Nell', 'Orrin', 'Pell', 'Quen', 'Rudd', 'Sib', 'Tam',
  'Ulla', 'Vetch', 'Wat', 'Aske', 'Bekka', 'Colm', 'Dunny', 'Edric',
  'Fen', 'Garth', 'Hesk', 'Ivo', 'Jenet', 'Kell', 'Linnet', 'Merrin',
  'Nab', 'Odda', 'Piers', 'Rhona', 'Sigrid', 'Tibb', 'Uffa', 'Wilmot',
];

export const TRADES = [
  { id: 'dyer', name: 'Dyer', works: ['maddervat', 'woadvat', 'weldkettle', 'mordantshed', 'patternloft'] },
  { id: 'weaver', name: 'Weaver', works: ['loomhouse', 'fullingmill'] },
  { id: 'spinner', name: 'Spinner', works: ['spinnery', 'scourhouse'] },
  { id: 'farmer', name: 'Farmer', works: ['grainplot', 'kaleyard', 'madderplot', 'woadplot', 'weldplot'] },
  { id: 'baker', name: 'Baker', works: ['bakehouse'] },
  { id: 'brewer', name: 'Brewer', works: ['brewhouse', 'alehouse'] },
  { id: 'fisher', name: 'Fisher', works: ['fishweir'] },
  { id: 'shepherd', name: 'Shepherd', works: ['sheepfold'] },
  { id: 'woodcutter', name: 'Woodcutter', works: ['coppice', 'ashburner'] },
  { id: 'sawyer', name: 'Sawyer', works: ['sawpit'] },
  { id: 'quarrier', name: 'Quarrier', works: ['alumpit'] },
  // builders raise every building; between jobs they keep the beck works in repair
  { id: 'builder', name: 'Builder', works: ['reedbed', 'settlingpond', 'sluice', 'bridge'] },
  { id: 'hauler', name: 'Hauler', works: ['well', 'clothhall', 'stackyard', 'tenterground', 'bathhouse'] },
  { id: 'bargeman', name: 'Bargeman', works: ['staithe'] },
  { id: 'reeve', name: 'Reeve', works: ['guildhall', 'infirmary', 'bellcote'] },
];
