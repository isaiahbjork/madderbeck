// What a tile of the valley can be.
export const T = { MEADOW: 0, BANK: 1, BECK: 2, WOOD: 3, ROCK: 4, PATH: 5 };

export const TILE_NAME = ['meadow', 'bank', 'the beck', 'hazel wood', 'alum rock', 'path'];

// Can folk walk here? The beck is crossed only by a bridge; wood and rock are slow, not shut.
export function walkCost(tile) {
  if (tile === T.BECK) return Infinity;
  if (tile === T.PATH) return 0.7;
  if (tile === T.WOOD) return 1.8;
  if (tile === T.ROCK) return 1.6;
  return 1;
}
