// One ribbon pinned to the top of the map when trouble is coming: "RED REACHES THE WELL IN 5 HOURS".
// Nothing at all when the forecast is good, so the map stays clear.
import { make, setText, setTone, setShown, caps } from './writeOnlyWhatChanged.js';
import { ALARM } from './tinyInkIcons.js';

const MAP_W = 616;
const TOP = 6;
let ui = null;

export function mount(root, game) {
  const el = make('div', 'bn', root);
  const icon = make('span', 'bn-icon', el);
  icon.innerHTML = ALARM;
  const text = make('span', 'bn-text', el);
  ui = { el, text, w: 0, h: 0, dirty: true, on: false };
  document.fonts?.ready?.then(() => { if (ui) ui.dirty = true; });
  refresh(game);
}

// Where the banner sits right now (null when hidden), so tags can step out of its way.
export function bannerRect() {
  if (!ui || !ui.on) return null;
  if (ui.dirty) { ui.w = ui.el.offsetWidth; ui.h = ui.el.offsetHeight; ui.dirty = false; }
  return { x: (MAP_W - ui.w) / 2, y: TOP, w: ui.w, h: ui.h };
}

export function refresh(game) {
  if (!ui) return;
  const h = game.state?.forecast?.headline;
  const on = !!h && (h.tone === 'bad' || h.tone === 'warn');
  if (on !== ui.on) ui.dirty = true;
  ui.on = on;
  setShown(ui.el, on);
  if (!on) return;
  setTone(ui.el, h.tone);
  if (setText(ui.text, caps(h.text))) ui.dirty = true;
}
