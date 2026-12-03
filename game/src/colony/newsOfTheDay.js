// The colony's voice: the alert line at the foot of the screen, the little "+1 PURPLE BOLT" that
// rises from a workshop, and the record of every warning shown (so the end can say "you could see it coming").

export function tell(state, tone, text) {
  const last = state.alerts[state.alerts.length - 1];
  if (last && last.text === text && last.day === state.time.day) return;
  state.alerts.push({ day: state.time.day, hour: Math.floor(state.time.hour), tone, text });
  if (state.alerts.length > 60) state.alerts.shift();
}

export function riseFrom(state, x, y, text, tone = 'good') {
  state.pops.push({ x, y, text, tone, age: 0 });
  if (state.pops.length > 14) state.pops.shift();
}

export function agePops(state, realSeconds) {
  for (const p of state.pops) p.age += realSeconds / 2.2;
  state.pops = state.pops.filter((p) => p.age < 1);
}

// A warning the player was shown. Kept once per kind per day, for the end screen's timeline.
export function warned(state, kind, text) {
  const day = state.time.totalDays + 1;
  if (state.warned.some((w) => w.kind === kind && w.day === day)) return;
  state.warned.push({ kind, day, text });
  if (state.warned.length > 80) state.warned.shift();
}

export function seededRolls(seed) {
  let a = seed >>> 0;
  return function roll() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
