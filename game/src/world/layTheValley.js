// Lays out the valley of the Madder Beck: one river meandering west to east, cut into reaches a
// tile apart (reach 0 is the clear source, the last reach leaves the map for Netherby), a bank on
// each side, hazel wood to the north and south-west, alum rock to the south-east.
import { T } from './tiles.js';
import { hash } from '../art/kit.js';

export const VALLEY_W = 48;
export const VALLEY_H = 32;

// The beck's centre line, as points a spline is threaded through (tile coordinates).
const BECK_COURSE = [
  [-4, 8.5], [4, 7.2], [11, 9.2], [17, 13.6], [24, 15.4], [31, 13.2], [37, 14.6], [42.5, 20.5], [52, 24.5],
];
const BECK_HALF_WIDTH = 1.35;
const BANK_WIDTH = 1.1;

function splinePoint(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
}

// Walks the spline and drops a reach every `step` tiles of river length.
export function cutTheBeckIntoReaches(course = BECK_COURSE, step = 1) {
  const fine = [];
  for (let i = 0; i < course.length - 1; i++) {
    const p0 = course[Math.max(0, i - 1)], p1 = course[i], p2 = course[i + 1], p3 = course[Math.min(course.length - 1, i + 2)];
    for (let k = 0; k < 40; k++) fine.push(splinePoint(p0, p1, p2, p3, k / 40));
  }
  fine.push(course[course.length - 1]);
  const reaches = [];
  let carried = 0;
  for (let i = 1; i < fine.length; i++) {
    const [ax, ay] = fine[i - 1], [bx, by] = fine[i];
    const len = Math.hypot(bx - ax, by - ay);
    carried += len;
    if (carried >= step) {
      carried -= step;
      reaches.push({ x: bx, y: by, dx: (bx - ax) / len, dy: (by - ay) / len });
    }
  }
  return reaches.filter((r) => r.x > -2 && r.x < VALLEY_W + 2);
}

export function layTheValley() {
  const W = VALLEY_W, H = VALLEY_H;
  const tiles = new Uint8Array(W * H);
  const reach = new Int16Array(W * H).fill(-1);
  const reaches = cutTheBeckIntoReaches();

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let best = 1e9, bestR = -1;
      for (let r = 0; r < reaches.length; r++) {
        const d = Math.hypot(reaches[r].x - (x + 0.5), reaches[r].y - (y + 0.5));
        if (d < best) { best = d; bestR = r; }
      }
      if (best < BECK_HALF_WIDTH) { tiles[i] = T.BECK; reach[i] = bestR; continue; }
      if (best < BECK_HALF_WIDTH + BANK_WIDTH) { tiles[i] = T.BANK; reach[i] = bestR; continue; }
      // hazel wood: a band along the north edge, a hanger in the south-west, a copse in the east
      const northWood = y < 3.2 + Math.sin(x * 0.45) * 1.3 + hash(x, y, 3) * 1.2;
      const swWood = Math.hypot((x - 3) * 0.8, y - 27) < 6.2 + hash(x, y, 5) * 1.5;
      const eastCopse = Math.hypot(x - 45, (y - 7) * 1.1) < 4.4 + hash(x, y, 8);
      // alum rock: an outcrop in the south-east and a knuckle in the north-west
      const seRock = Math.hypot((x - 34) * 0.85, y - 27.5) < 3.6 + hash(x, y, 11) * 0.9;
      const nwRock = Math.hypot(x - 9, (y - 4.2) * 1.3) < 1.9 + hash(x, y, 13) * 0.6;
      if (seRock || nwRock) tiles[i] = T.ROCK;
      else if (northWood || swWood || eastCopse) tiles[i] = T.WOOD;
      else tiles[i] = T.MEADOW;
    }
  }

  const trees = [], rocks = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[y * W + x];
      if (t === T.WOOD) {
        trees.push({ x: x + 0.25 + hash(x, y, 21) * 0.5, y: y + 0.3 + hash(x, y, 22) * 0.5, v: Math.floor(hash(x, y, 23) * 4) });
        if (hash(x, y, 24) > 0.55) trees.push({ x: x + 0.6 + hash(x, y, 25) * 0.4, y: y + 0.75 + hash(x, y, 26) * 0.25, v: Math.floor(hash(x, y, 27) * 4) });
      } else if (t === T.MEADOW && hash(x, y, 31) > 0.975) {
        trees.push({ x: x + 0.5, y: y + 0.5, v: Math.floor(hash(x, y, 32) * 4) });
      } else if (t === T.ROCK && hash(x, y, 41) > 0.45) {
        rocks.push({ x: x + 0.2 + hash(x, y, 42) * 0.6, y: y + 0.2 + hash(x, y, 43) * 0.6, v: Math.floor(hash(x, y, 44) * 4) });
      }
    }
  }
  trees.sort((a, b) => a.y - b.y);
  return { W, H, tiles, reach, reaches, trees, rocks };
}

export function tileAt(world, x, y) {
  if (x < 0 || y < 0 || x >= world.W || y >= world.H) return T.WOOD;
  return world.tiles[y * world.W + x];
}

// The reach a footprint drinks from and pours into: the nearest reach to any of its bank tiles, or -1.
export function reachBeside(world, x, y, w, h) {
  let best = -1, bestD = 1e9;
  for (let ty = y - 1; ty <= y + h; ty++) {
    for (let tx = x - 1; tx <= x + w; tx++) {
      if (tx < 0 || ty < 0 || tx >= world.W || ty >= world.H) continue;
      const r = world.reach[ty * world.W + tx];
      if (r < 0) continue;
      const d = Math.hypot(world.reaches[r].x - (x + w / 2), world.reaches[r].y - (y + h / 2));
      if (d < bestD) { bestD = d; best = r; }
    }
  }
  return best;
}

// Clears the lone trees and rocks standing on a footprint that is being built on.
export function clearFootprint(world, x, y, w, h) {
  world.trees = world.trees.filter((t) => !(t.x >= x - 0.2 && t.x < x + w + 0.2 && t.y >= y - 0.2 && t.y < y + h + 0.2));
  world.rocks = world.rocks.filter((t) => !(t.x >= x && t.x < x + w && t.y >= y && t.y < y + h));
}
