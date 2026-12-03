// The clock. A year is four seasons of twelve days; an hour of the colony is three seconds at 1x,
// so waiting is short: 2x, 4x, or skip straight to dawn.
export const DAYS_PER_SEASON = 12;
export const DAYS_PER_YEAR = 48;
export const SEASON_NAMES = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
export const SECONDS_PER_HOUR = 3;
const SEASON_FLOW = [1.45, 0.6, 1.0, 0.8];

export function startTheClock() {
  return { year: 1, day: 1, season: 0, seasonName: 'SPRING', dayOfSeason: 1, hour: 6, speed: 1, paused: false, weather: 'fair', flow: 1.45, skipping: false, totalDays: 0 };
}

// Moves the clock by real seconds; returns the game hours that passed.
export function hoursForFrame(time, realSeconds) {
  if (time.paused) return 0;
  const speed = time.skipping ? 24 : time.speed;
  return Math.min(0.5, (realSeconds * speed) / SECONDS_PER_HOUR);
}

// Advances by `hours`; calls onHour(hour) at each new hour and onDawn() at 06:00 each day.
export function advanceTheClock(time, hours, onHour, onDawn) {
  const before = Math.floor(time.hour);
  time.hour += hours;
  let now = Math.floor(time.hour);
  for (let h = before + 1; h <= now; h++) {
    const hh = h % 24;
    if (hh === 0) turnTheDay(time);
    if (hh === 6) { time.skipping = false; onDawn && onDawn(); }
    onHour && onHour(hh);
  }
  if (time.hour >= 24) time.hour -= 24;
}

function turnTheDay(time) {
  time.day += 1; time.totalDays += 1;
  if (time.day > DAYS_PER_YEAR) { time.day = 1; time.year += 1; }
  time.season = Math.floor((time.day - 1) / DAYS_PER_SEASON);
  time.seasonName = SEASON_NAMES[time.season];
  time.dayOfSeason = ((time.day - 1) % DAYS_PER_SEASON) + 1;
}

// The day's weather, drawn from the season: spring brings spate, summer drought, winter frost.
export function weatherForTheDay(time, roll, flags = {}) {
  const s = time.season;
  let w = 'fair';
  if (s === 0) w = roll < 0.22 ? 'spate' : roll < 0.5 ? 'rain' : 'fair';
  else if (s === 1) w = roll < 0.42 ? 'drought' : roll < 0.52 ? 'rain' : 'fair';
  else if (s === 2) w = roll < 0.34 ? 'rain' : roll < 0.42 ? 'spate' : 'fair';
  else w = roll < 0.4 ? 'frost' : roll < 0.62 ? 'snow' : 'fair';
  for (const f of ['rain', 'drought', 'spate', 'frost']) if (flags[f]) w = f;
  time.weather = w;
  const by = { fair: 1, rain: 1.15, spate: 1.45, drought: 0.68, frost: 0.85, snow: 0.9 }[w];
  time.flow = Math.max(0.4, Math.min(1.9, SEASON_FLOW[s] * by));
  return w;
}

export function flowInWords(flow) { return flow < 0.55 ? 'DROUGHT' : flow < 0.8 ? 'LOW' : flow < 1.25 ? 'FAIR' : 'SPATE'; }
export function isNight(hour) { return hour >= 21 || hour < 5; }
// 0 by day, 1 in the dead of night, easing through dusk and dawn.
export function darkness(hour) {
  if (hour >= 6 && hour <= 19) return 0;
  if (hour > 19 && hour < 22) return (hour - 19) / 3;
  if (hour >= 22 || hour < 4) return 1;
  return 1 - (hour - 4) / 2;
}
export function clockText(hour) { const h = Math.floor(hour), m = Math.floor((hour - h) * 60 / 10) * 10; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
