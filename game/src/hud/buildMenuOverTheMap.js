// The build menu, open over the bottom-left of the map: a tab for each kind of work, a card for each
// building (its picture, its name, what it costs, the one thing it does to the beck), and a key line.
import { make, setClass, setShown, caps } from './writeOnlyWhatChanged.js';

const MAP_H = 426;
export const MENU_BOX = { x: 6, w: 440, h: 120 };   // matches .bm in hud.css
const DYE_TONE = { R: 'red', B: 'blue', Y: 'yellow' };
const KEYS = [['CLICK', 'TO PLACE'], ['RIGHT-CLICK', 'CANCEL'], ['B', 'CLOSE']];

let ui = null;

// The menu's place over the map while it is open, so tags can step out of its way.
export function buildMenuRect(game) {
  if (!game.state?.ui?.buildOpen) return null;
  return { x: MENU_BOX.x, y: MAP_H - 6 - MENU_BOX.h, w: MENU_BOX.w, h: MENU_BOX.h };
}

// The colour of a building's one-line tag: its dye when it STAINS, teal when it wants CLEAR water, green when it CLEANS.
export function tagTone(def) {
  const t = def.tag || '';
  if (/STAINS/.test(t)) return 'stain-' + (DYE_TONE[def.dye] || 'red');
  if (/CLEANS/.test(t)) return 'clean';
  if (/CLEAR/.test(t)) return 'clear';
  return 'plain';
}

const longestWord = (s) => Math.max(...String(s || '').split(/\s+/).map((w) => w.length));

export function mount(root, game) {
  const box = make('div', 'bm', root);
  const head = make('div', 'bm-head', box);
  const title = make('div', 'bm-title', head);
  make('b', '', title, 'BUILD');
  make('kbd', '', title, 'B');
  const tabRow = make('div', 'bm-tabs', head);
  const tabs = (game.data?.CATEGORIES || []).map((c) => {
    const t = make('button', 'bm-tab', tabRow, c.label);
    t.addEventListener('click', () => game.act?.openBuild?.(c.id));
    return { id: c.id, el: t };
  });
  const cardRow = make('div', 'bm-cards', box);
  const foot = make('div', 'bm-foot', box);
  KEYS.forEach(([key, word], i) => {
    if (i) make('i', '', foot, '·');
    const k = make('span', 'bm-key', foot);
    make('kbd', '', k, key);
    make('span', '', k, word);
  });
  ui = { box, tabs, cardRow, cat: null, cards: [] };
  refresh(game);
}

function buildCards(game, cat) {
  ui.cardRow.textContent = '';
  ui.cards = [];
  const defs = (game.data?.BUILDINGS || []).filter((d) => d.cat === cat);
  const goods = game.data?.GOODS || {};
  for (const def of defs) {
    const card = make('button', 'bm-card', ui.cardRow);
    card.addEventListener('click', () => game.act?.pickBuilding?.(def.id));
    const pic = make('div', 'bm-pic', card);
    try {
      const c = game.art?.thumb?.(def.id, 34);
      if (c) { c.classList.add('bm-thumb'); pic.appendChild(c); }
    } catch (e) { /* a missing drawing leaves an empty frame */ }
    const lock = make('span', 'bm-lock', pic, `TIER ${def.tier}`);
    const name = make('div', 'bm-name', card, caps(def.name));
    if (def.name.length > 13 || longestWord(def.name) > 10) name.classList.add('is-long');
    const cost = make('div', 'bm-cost', card);
    const parts = Object.entries(def.cost || {}).map(([g, n]) => {
      const p = make('span', 'bm-c', cost);
      const sw = make('i', 'bm-sw', p);
      sw.style.background = goods[g]?.color || 'transparent';
      make('b', '', p, String(n));
      p.title = `${n} ${goods[g]?.name || g}`;
      return { g, n, p };
    });
    const tag = make('div', 'bm-tag bm-tag-' + tagTone(def), card);
    make('span', '', tag, def.tag || '');
    card.title = def.blurb || def.name;
    ui.cards.push({ def, card, lock, parts });
  }
}

export function refresh(game) {
  if (!ui) return;
  const s = game.state || {};
  const u = s.ui || {};
  setShown(ui.box, !!u.buildOpen);
  if (!u.buildOpen) return;
  const cat = u.cat || game.data?.CATEGORIES?.[0]?.id;
  if (cat !== ui.cat) { ui.cat = cat; buildCards(game, cat); }
  for (const t of ui.tabs) setClass(t.el, 'is-on', t.id === cat);

  const tier = s.charter?.tier ?? 0;
  const goods = s.goods || {};
  for (const c of ui.cards) {
    const locked = (c.def.tier || 0) > tier;
    setClass(c.card, 'is-locked', locked);
    setShown(c.lock, locked);
    setClass(c.card, 'is-picked', u.tool === c.def.id);
    for (const p of c.parts) setClass(p.p, 'is-short', (goods[p.g] || 0) < p.n);
  }
}
