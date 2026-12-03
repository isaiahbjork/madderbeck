// THE ONE RULE. The beck is a line of reaches, a tile apart, source to Netherby. Every working vat
// pours its spent liquor into the reach beside it; each hour the water carries what it holds to the
// next reach downstream, a little fainter. So the well below a madder vat draws red, and nothing a
// colony does upstream is free for the folk below it.

export const TAINT = 0.12;        // above this a well, a brewhouse or a weir is drawing stained water
export const OVERDYE = 0.22;      // above this the water is strong enough to dye what a vat is fed
export const FOUL = 0.45;
const DRIFT = 1.15;               // reaches an hour at fair flow
const FADE = 0.034;               // share of the stain that settles out each hour
const STAINS = ['R', 'B', 'Y', 'M'];

export function clearBeck(reachCount) {
  return {
    R: new Float32Array(reachCount), B: new Float32Array(reachCount),
    Y: new Float32Array(reachCount), M: new Float32Array(reachCount),
    flow: 1, ice: 0,
    pouring: [],            // [{ reach, R, B, Y, M }] per hour, rebuilt by the colony every step
    filters: new Float32Array(reachCount).fill(1),   // reed beds: share of stain let through at a reach
    gates: new Float32Array(reachCount).fill(1),     // a shut night sluice slows the water to a seep
  };
}

// One step of `hours` (keep it under ~0.25): pour, drift downstream, fade.
export function carryStainDownstream(water, hours) {
  const n = water.R.length;
  const k = 1 - Math.exp(-DRIFT * water.flow * hours);
  const keep = Math.exp(-FADE * hours);
  for (const s of STAINS) {
    const c = water[s];
    for (let i = n - 1; i >= 1; i--) {
      const kk = k * water.gates[i];
      c[i] += kk * (c[i - 1] * water.filters[i] - c[i]);
      c[i] *= keep;
    }
    c[0] *= 1 - k;   // the source runs clear
  }
  for (const p of water.pouring) {
    for (const s of STAINS) {
      if (p[s]) water[s][p.reach] = Math.min(1, water[s][p.reach] + (p[s] * hours) / water.flow);
    }
  }
}

export function stainAt(water, reach) {
  if (reach < 0 || reach >= water.R.length) return { R: 0, B: 0, Y: 0, M: 0 };
  return { R: water.R[reach], B: water.B[reach], Y: water.Y[reach], M: water.M[reach] };
}

export function stainTotal(c) { return (c.R || 0) + (c.B || 0) + (c.Y || 0) + (c.M || 0); }

export function runsClear(water, reach) { return stainTotal(stainAt(water, reach)) < TAINT; }

// The name of the strongest colour in a sample: 'red' | 'blue' | 'yellow' | 'purple' | 'green' | 'orange' | 'mud' | 'clear'.
export function colourOf(c) {
  const total = stainTotal(c);
  if (total < TAINT) return 'clear';
  const on = (v) => v >= Math.max(0.03, (total - (c.M || 0)) * 0.22);
  const r = on(c.R || 0), b = on(c.B || 0), y = on(c.Y || 0);
  if (r && b && y) return 'mud';
  if (r && b) return 'purple';
  if (b && y) return 'green';
  if (r && y) return 'orange';
  if (r) return 'red';
  if (b) return 'blue';
  if (y) return 'yellow';
  return 'mud';
}

// Looks ahead without touching the real beck: how many hours until the water at `reach` is stained,
// if every vat keeps pouring as it pours now. Returns { hours, colour } or null if it stays clear for a day.
export function hoursUntilStainReaches(water, reach, horizon = 30) {
  if (!runsClear(water, reach)) return { hours: 0, colour: colourOf(stainAt(water, reach)) };
  const ghost = {
    R: Float32Array.from(water.R), B: Float32Array.from(water.B), Y: Float32Array.from(water.Y), M: Float32Array.from(water.M),
    flow: water.flow, pouring: water.pouring, filters: water.filters, gates: water.gates,
  };
  for (let h = 0.25; h <= horizon; h += 0.25) {
    carryStainDownstream(ghost, 0.25);
    if (!runsClear(ghost, reach)) return { hours: h, colour: colourOf(stainAt(ghost, reach)) };
  }
  return null;
}

// The worst the water at `reach` will run over the next `horizon` hours, on a copy of the beck: with an
// extra filter (a pond or reed bed you are about to build) or an extra pour (a vat) if given.
export function worstStainAhead(water, reach, horizon = 24, extra = null) {
  const ghost = {
    R: Float32Array.from(water.R), B: Float32Array.from(water.B), Y: Float32Array.from(water.Y), M: Float32Array.from(water.M),
    flow: water.flow, pouring: water.pouring.slice(), filters: Float32Array.from(water.filters), gates: water.gates,
  };
  if (extra && extra.filterAt != null) ghost.filters[Math.min(ghost.R.length - 1, extra.filterAt + 1)] *= extra.keep;
  if (extra && extra.pour) ghost.pouring.push(extra.pour);
  let worst = stainTotal(stainAt(ghost, reach));
  for (let h = 0.25; h <= horizon; h += 0.25) {
    carryStainDownstream(ghost, 0.25);
    worst = Math.max(worst, stainTotal(stainAt(ghost, reach)));
  }
  return worst;
}

// How long a pulse poured at `from` takes to arrive at `to` (downstream), in hours.
export function hoursDownstream(water, from, to) {
  if (to <= from) return 0;
  return (to - from) / (DRIFT * water.flow);
}

// A one-off pulse (a dumped vat, a dilemma's price): poured at a reach all at once.
export function dumpIntoTheBeck(water, reach, stains) {
  for (const s of STAINS) if (stains[s]) water[s][reach] = Math.min(1, water[s][reach] + stains[s]);
}
