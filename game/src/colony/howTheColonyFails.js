// How Madderbeck ends. It fails four ways, each one forecast in the dock days before: the flux
// from a coloured well, an empty larder, a cold winter without logs, or Netherby marching up the
// beck. The end screen lists the warnings the player was shown, in order: you could see it coming.
import { tell, warned } from './newsOfTheDay.js';
import { warrantWon } from './charterMedalsAndTests.js';

export function folkMayDie(state) {
  const dead = [];
  for (const f of state.folk) {
    let cause = null;
    if (f.sick && f.sickHours > 60 && (f.needs.food < 0.15 || f.needs.water < 0.15)) cause = 'the flux';
    else if (f.needs.food <= 0.001) f.starving = (f.starving || 0) + 1; else f.starving = 0;
    if (!cause && f.starving > 24) cause = 'hunger';
    if (!cause && f.needs.warmth <= 0.001) f.freezing = (f.freezing || 0) + 1; else if (!cause) f.freezing = 0;
    if (!cause && f.freezing > 18) cause = 'the cold';
    if (cause) dead.push([f, cause]);
  }
  for (const [f, cause] of dead) {
    state.folk = state.folk.filter((x) => x !== f);
    for (const b of state.buildings) b.crew = b.crew.filter((id) => id !== f.id);
    state.stats.deaths += 1;
    state.lastDeath = cause;
    tell(state, 'bad', `${f.name} DIED OF ${cause.toUpperCase()}`);
    warned(state, `death-${f.id}`, `${f.name.charAt(0)}${f.name.slice(1).toLowerCase()} died of ${cause}`);
  }
  return dead.length;
}

export function judgeTheColony(state) {
  if (state.over) return;
  const day = state.time.totalDays + 1;
  if (warrantWon(state)) return end(state, true, 'THE ROYAL WARRANT', 'Madderbeck dyes for the crown: every goal of the charter met.');
  if (state.netherby.patience <= 0) return end(state, false, 'NETHERBY CAME UP THE BECK', 'The village below counted one coloured hour too many and came with the reeve to break the vats.');
  if (state.folk.length < 3) {
    const cause = state.lastDeath || 'hunger';
    const title = cause === 'the flux' ? 'THE WELL RAN RED' : cause === 'the cold' ? 'THE HEARTHS WENT OUT' : 'THE LARDER EMPTIED';
    return end(state, false, title, `Too few were left to keep the vats, the looms and the fields. The last died of ${cause} on day ${day}.`);
  }
}

function end(state, won, title, cause) {
  const day = state.time.totalDays + 1;
  const boltsSold = state.stats.soldAny;
  state.over = {
    won, title, cause, days: day,
    score: Math.round(state.stats.coinEarned + boltsSold * 5 + state.folk.length * 10 + state.charter.tier * 50),
    bolts: boltsSold,
    timeline: state.warned.slice(-9).map((w) => ({ day: w.day, text: w.text })),
    chart: (state.history || []).slice(-48),
    folkAtMost: Math.max(state.folk.length, ...(state.history || []).map((h) => h.folk || 0)),
    folkLeft: state.folk.length,
  };
  state.time.paused = true;
  tell(state, won ? 'good' : 'bad', title);
}
