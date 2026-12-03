// The bottom bar: how much there is to Madderbeck, said plainly across the whole width
// ("41 BUILDINGS · 25 GOODS · 11 CHAINS ..."), and the newest piece of news on the right when it fits.
import { make, setText, setTone, setShown, setStyle, setClass, clockFace } from './writeOnlyWhatChanged.js';

const BAR_W = 768;
const PAD = 8;
const NEWS_MIN = 170;           // px the news needs to be worth showing
const SCALE = [
  ['buildings', 'BUILDINGS'], ['goods', 'GOODS'], ['chains', 'CHAINS'], ['needs', 'NEEDS'], ['dilemmas', 'DILEMMAS'],
  ['dangers', 'DANGERS'], ['edicts', 'EDICTS'], ['traits', 'TRAITS'], ['medals', 'MEDALS'], ['goals', '-GOAL CHARTER'],
];
const DOTS = ['red', 'blue', 'yellow'];

let ui = null;

function lengthOf(x) {
  if (Array.isArray(x)) return x.length;
  if (x && typeof x === 'object') return Object.keys(x).length;
  return 0;
}

// The scale of the game, from game.data.counts when the lead supplies it, else counted from the data.
function scaleCounts(data) {
  const a = data?.almanac || {};
  const c = data?.counts || {
    buildings: lengthOf(data?.BUILDINGS), goods: lengthOf(data?.GOODS), chains: lengthOf(a.chains),
    dangers: lengthOf(a.dangers), dilemmas: lengthOf(a.dilemmas), edicts: lengthOf(a.edicts),
    goals: lengthOf(a.charter?.goals || a.goals), traits: lengthOf(a.traits), medals: lengthOf(a.medals),
  };
  return { needs: 5, ...c };
}

export function mount(root, game) {
  root.classList.add('hud-bottombar');
  root.textContent = '';
  const scale = make('div', 'bb-scale', root);
  const news = make('div', 'bb-news', root);
  const dot = make('i', 'bb-news-dot', news);
  const when = make('b', 'bb-news-when', news);
  const text = make('span', 'bb-news-text', news);
  ui = { root, scale, news, dot, when, text, sig: '', natural: 0, room: 0 };
  document.fonts?.ready?.then(() => { if (ui) ui.sig = ''; });
  refresh(game);
}

function writeTheScale(counts) {
  const items = SCALE.filter(([k]) => counts[k] > 0);
  ui.scale.textContent = '';
  items.forEach(([k, word], i) => {
    if (i) make('i', 'bb-dot bb-dot-' + DOTS[(i - 1) % 3], ui.scale);
    const it = make('span', 'bb-item', ui.scale);
    make('b', '', it, String(counts[k]));
    make('span', '', it, word.startsWith('-') ? word : ' ' + word);
  });
  // how wide the strip is when packed tight, so the news is shown only if it truly fits
  ui.scale.classList.add('is-packed');
  ui.natural = ui.scale.offsetWidth;
  ui.scale.classList.remove('is-packed');
  ui.room = BAR_W - PAD * 2 - ui.natural - 14;
}

export function refresh(game) {
  if (!ui) return;
  const counts = scaleCounts(game.data);
  const sig = SCALE.map(([k]) => counts[k]).join(',');
  if (sig !== ui.sig) { ui.sig = sig; writeTheScale(counts); }

  const alerts = game.state?.alerts || [];
  const a = alerts[alerts.length - 1];
  const show = !!a && ui.room >= NEWS_MIN;
  setShown(ui.news, show);
  setClass(ui.scale, 'is-alone', !show);
  if (!show) return;
  setStyle(ui.news, 'max-width', `${Math.floor(ui.room)}px`);
  setTone(ui.news, a.tone || 'good');
  setText(ui.when, `DAY ${a.day}${a.hour != null ? ' · ' + clockFace(a.hour) : ''}`);
  setText(ui.text, a.text);
}
