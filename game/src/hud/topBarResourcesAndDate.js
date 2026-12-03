// The top bar: the wordmark, where the year stands (season, day, hour, weather, how the beck runs),
// what the colony holds (ten counted chips) and the clock's speed.
import { make, setText, setClass, setStyle, setHtml, setTone, caps, clockFace } from './writeOnlyWhatChanged.js';
import { DROPS, PAUSE, SKIP, WEATHER } from './tinyInkIcons.js';

const SEASONS = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
const DAYS_PER_SEASON = 12;
const DAYS_PER_YEAR = 48;

let ui = null;

export function becksFlowInWords(flow) {
  const f = flow ?? 1;
  return f < 0.55 ? 'DROUGHT' : f < 0.8 ? 'LOW' : f < 1.25 ? 'FAIR' : 'SPATE';
}
const FLOW_TONE = { DROUGHT: 'bad', LOW: 'warn', FAIR: 'good', SPATE: 'warn' };

function chipCount(goods, chip) {
  let n = 0;
  for (const id of chip.sum || [chip.id]) n += goods?.[id] || 0;
  return Math.floor(n);
}

function shortCount(n) {
  if (n >= 10000) return Math.round(n / 1000) + 'k';
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

export function mount(root, game) {
  root.classList.add('hud-topbar');
  root.textContent = '';

  const mark = make('div', 'tb-mark', root);
  mark.innerHTML = DROPS;
  make('span', 'tb-word', mark, 'MADDERBECK');

  make('i', 'tb-rule', root);

  // season and day
  const date = make('div', 'tb-date', root);
  const r1 = make('div', 'tb-date-row', date);
  const season = make('span', 'tb-season', r1);
  const day = make('span', 'tb-day', r1);
  const r2 = make('div', 'tb-date-row tb-date-sub', date);
  const pipBox = make('span', 'tb-pips', r2);
  const pips = SEASONS.map((s, i) => {
    const p = make('i', 'tb-pip tb-pip-' + i, pipBox);
    return { p, fill: make('b', '', p) };
  });
  const yearDay = make('span', 'tb-yearday', r2);

  // hour, weather, beck
  const clock = make('div', 'tb-clock', root);
  const c1 = make('div', 'tb-date-row', clock);
  const hour = make('span', 'tb-hour', c1);
  const wx = make('span', 'tb-wx', c1);
  const c2 = make('div', 'tb-date-row tb-date-sub', clock);
  const weather = make('span', 'tb-weather', c2);
  make('span', 'tb-dot', c2, '·');
  make('span', 'tb-becklbl', c2, 'BECK');
  const flow = make('span', 'tb-flow', c2);

  make('i', 'tb-rule', root);

  // goods
  const chipRow = make('div', 'tb-chips', root);
  const chips = (game.data?.TOPBAR_CHIPS || []).map((chip) => {
    const el = make('div', 'tb-chip', chipRow);
    const sw = make('i', 'tb-swatch', el);
    sw.style.background = chip.color;
    const col = make('span', 'tb-chip-col', el);
    const count = make('b', 'tb-count', col);
    make('span', 'tb-label', col, chip.label);
    el.title = chip.label;
    return { chip, el, count };
  });

  // speed
  const speedBox = make('div', 'tb-speed', root);
  const seg = make('div', 'tb-seg', speedBox);
  const pause = make('button', 'tb-btn tb-pause', seg);
  pause.innerHTML = PAUSE;
  pause.title = 'Pause (Space)';
  pause.addEventListener('click', () => game.act?.togglePause?.());
  const speeds = [1, 2, 4, 8].map((n) => {
    const b = make('button', 'tb-btn', seg, n + '×');
    b.title = `${n}x speed (${{ 1: 1, 2: 2, 4: 3, 8: 4 }[n]})`;
    b.addEventListener('click', () => game.act?.setSpeed?.(n));
    return { n, b };
  });
  const dawn = make('button', 'tb-btn tb-dawn', speedBox);
  dawn.innerHTML = '<span>DAWN <b class="tb-dawn-h"></b></span>' + SKIP;
  dawn.title = 'Skip to dawn (N)';
  dawn.addEventListener('click', () => game.act?.skipToDawn?.());
  const dawnHours = dawn.querySelector('.tb-dawn-h');

  ui = { season, day, pips, yearDay, hour, wx, weather, flow, chipRow, chips, pause, speeds, dawn, dawnHours, digits: -1 };
  document.fonts?.ready?.then(() => { if (ui) ui.digits = -1; });
  refresh(game);
}

// Big stores make wide numbers: step the chips down a size until all ten fit beside the clock controls.
// Runs only when the count of digits on the bar changes.
function fitTheChips() {
  const row = ui.chipRow;
  row.classList.remove('is-tight', 'is-tighter');
  if (row.scrollWidth <= row.clientWidth) return;
  row.classList.add('is-tight');
  if (row.scrollWidth <= row.clientWidth) return;
  row.classList.add('is-tighter');
}

export function refresh(game) {
  if (!ui) return;
  const s = game.state || {};
  const t = s.time || {};
  const si = t.season ?? 0;
  const dos = t.dayOfSeason ?? (((t.day || 1) - 1) % DAYS_PER_SEASON) + 1;

  setText(ui.season, caps(t.seasonName || SEASONS[si]));
  setClass(ui.season, 'tb-season-' + si, true);
  for (let i = 0; i < 4; i++) if (i !== si) setClass(ui.season, 'tb-season-' + i, false);
  setText(ui.day, `DAY ${dos}/${DAYS_PER_SEASON}`);
  ui.pips.forEach(({ p, fill }, i) => {
    const part = i < si ? 1 : i > si ? 0 : dos / DAYS_PER_SEASON;
    setStyle(fill, 'width', `${Math.round(part * 100)}%`);
    setClass(p, 'is-now', i === si);
  });
  setText(ui.yearDay, `YEAR ${t.year ?? 1} · DAY ${t.day ?? 1} OF ${DAYS_PER_YEAR}`);

  setText(ui.hour, clockFace(t.hour));
  const w = t.weather || 'fair';
  setHtml(ui.wx, WEATHER[w] || WEATHER.fair);
  setText(ui.weather, caps(w));
  setTone(ui.weather, w === 'drought' || w === 'spate' ? 'bad' : w === 'frost' || w === 'snow' ? 'warn' : '');
  const fw = becksFlowInWords(t.flow);
  setText(ui.flow, fw);
  setTone(ui.flow, FLOW_TONE[fw]);

  const goods = s.goods || {};
  let digits = 0;
  for (const c of ui.chips) {
    const n = chipCount(goods, c.chip);
    const str = shortCount(n);
    digits += str.length;
    setText(c.count, str);
    setClass(c.el, 'is-out', n <= 0);
  }
  if (digits !== ui.digits) { ui.digits = digits; fitTheChips(); }

  const paused = !!t.paused || t.speed === 0;
  setClass(ui.pause, 'is-on', paused);
  for (const { n, b } of ui.speeds) setClass(b, 'is-on', !paused && !t.skipping && t.speed === n);
  setClass(ui.dawn, 'is-on', !!t.skipping);
  const toDawn = Math.ceil((((6 - (t.hour ?? 6)) % 24) + 24) % 24) || 24;
  setText(ui.dawnHours, `IN ${toDawn}H`);
}
