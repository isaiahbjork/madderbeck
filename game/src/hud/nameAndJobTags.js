// A name and a job pinned over every dyer's head ("TANSY · STIRRING THE VAT"), nudged so no two tags
// ever overlap, and the little "+1 PURPLE BOLT" pops that rise off finished work.
import { make, setText, setClass, setStyle, setShown, setPlace, setTone, caps } from './writeOnlyWhatChanged.js';
import { buildMenuRect } from './buildMenuOverTheMap.js';
import { bannerRect } from './bannerOverTheMap.js';
import { frontMarkerRects } from './stainFrontMarker.js';

const MAP_W = 616, MAP_H = 426;
const GAP = 1;                 // px between stacked tags
const STRIPES = [              // the stripe on a tag says what kind of work its dyer does
  [/sick/i, 'red'],
  [/dye|vat|stir|mordant/i, 'purple'],
  [/weav|spin|loom|full|scour|tenter/i, 'blue'],
  [/farm|reap|sow|plough|madder|woad|weld|kale|barley|shep|sheep/i, 'green'],
  [/wood|coppice|chop|saw|fell|ash|burn/i, 'orange'],
  [/fish|weir|well|water|drink|reed|pond/i, 'water'],
  [/carr|haul|porter|carter|barge|staithe/i, 'yellow'],
  [/bak|brew|cook|ale|eat|bread/i, 'orange'],
];

let ui = null;

function stripeFor(f) {
  if (f.sick) return 'red';
  const key = `${f.trade || ''} ${f.pose || ''} ${f.task || ''}`;
  for (const [re, c] of STRIPES) if (re.test(key)) return c;
  return 'ink';
}

function overlaps(a, b, pad = 0) {
  return a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
}

function makeTag(layer) {
  const el = make('div', 'tg', layer);
  const name = make('b', 'tg-name', el);
  make('i', 'tg-dot', el, '·');
  const task = make('span', 'tg-task', el);
  const stem = make('i', 'tg-stem', layer);
  return { el, name, task, stem, w: 0, h: 0, dirty: true };
}

function makePop(layer) {
  const el = make('div', 'pop', layer);
  const text = make('span', 'pop-text', el);
  return { el, text };
}

export function mount(root, game) {
  const layer = make('div', 'tg-layer', root);
  const pops = make('div', 'pop-layer', root);
  ui = { layer, pops, tags: [], popPool: [] };
  document.fonts?.ready?.then(() => { if (ui) for (const t of ui.tags) t.dirty = true; });
  refresh(game);
}

export function refresh(game) {
  if (!ui) return;
  const s = game.state || {};
  const folk = s.folk || [];
  const view = game.view;
  if (!view?.worldToScreen) return;
  const lift = Math.round(13 * (view.zoom || 1.5) + 2.5);

  while (ui.tags.length < folk.length) ui.tags.push(makeTag(ui.layer));

  // 1. text, look and size
  const items = [];
  for (let i = 0; i < ui.tags.length; i++) {
    const t = ui.tags[i];
    const f = folk[i];
    if (!f) { setShown(t.el, false); setShown(t.stem, false); continue; }
    if (setText(t.name, caps(f.name))) t.dirty = true;
    if (setText(t.task, f.sick ? 'SICK' : caps(f.task || 'IDLE'))) t.dirty = true;
    setClass(t.el, 'is-picked', !!f.selected);
    setClass(t.el, 'is-sick', !!f.sick);
    setTone(t.el, null);
    const stripe = stripeFor(f);
    if (t.stripe !== stripe) { if (t.stripe) t.el.classList.remove('st-' + t.stripe); t.el.classList.add('st-' + stripe); t.stripe = stripe; }
    const p = view.worldToScreen(f.x, f.y);
    items.push({ t, f, px: p.x, py: p.y, picked: !!f.selected });
  }
  // measure only tags whose words changed (layout is read once, after all writes)
  for (const it of items) {
    if (it.t.dirty) { setShown(it.t.el, true); it.t.w = it.t.el.offsetWidth; it.t.h = it.t.el.offsetHeight; it.t.dirty = false; }
  }

  // 2. place: the picked dyer first, then from the bottom of the map up, each tag stepping up past any it meets
  const menu = buildMenuRect(game);
  const banner = bannerRect();
  items.sort((a, b) => (b.picked - a.picked) || (b.py - a.py));
  const placed = [...frontMarkerRects()];   // the stain front's pills hold their ground; tags step past them
  for (const it of items) {
    const { t } = it;
    const inside = it.px >= 0 && it.px <= MAP_W && it.py >= 0 && it.py <= MAP_H + 8;
    let x = Math.round(it.px - t.w / 2);
    x = Math.max(2, Math.min(MAP_W - t.w - 2, x));
    const y0 = Math.round(it.py - lift - t.h);
    const r = { x, y: y0, w: t.w, h: t.h };
    for (let k = 0; k < 16; k++) {
      const hit = placed.find((o) => overlaps(r, o, GAP));
      if (!hit) break;
      r.y = hit.y - r.h - GAP;
    }
    const blocked = !inside || r.y < 2 || r.y + r.h > MAP_H - 2 ||
      (menu && (overlaps(r, menu, 1) || overlaps({ x: it.px - 5, y: it.py - lift, w: 10, h: lift }, menu))) ||
      (banner && overlaps(r, banner, 1));
    setShown(t.el, !blocked);
    if (blocked) { setShown(t.stem, false); continue; }
    placed.push(r);
    setPlace(t.el, r.x, r.y);
    const drop = y0 - r.y;
    setShown(t.stem, drop > 0);
    if (drop > 0) {
      setPlace(t.stem, Math.round(it.px), r.y + r.h);
      setStyle(t.stem, 'height', `${drop + 2}px`);
    }
    setClass(t.el, 'is-front', it.picked);
  }

  // 3. pops rising off the work
  const pops = s.pops || [];
  while (ui.popPool.length < pops.length) ui.popPool.push(makePop(ui.pops));
  ui.popPool.forEach((pp, i) => {
    const d = pops[i];
    setShown(pp.el, !!d);
    if (!d) return;
    setText(pp.text, caps(d.text));
    setTone(pp.el, d.tone || 'good');
    const age = Math.max(0, Math.min(1, d.age ?? 0));
    const p = view.worldToScreen(d.x, d.y);
    setPlace(pp.el, p.x, p.y - lift - 4 - age * 22);
    setStyle(pp.el, 'opacity', (Math.min(1, age * 8) * (1 - age * age)).toFixed(2));
  });
}
