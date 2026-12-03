// The card beside a building being placed: whether it can go here, and what it would do to the beck
// from this spot ("fed RED water -> dyes PURPLE, 26 coin a bolt").
import { make, setTone, setShown, setPlace, setHtml, setAttr, caps } from './writeOnlyWhatChanged.js';
import { bannerRect } from './bannerOverTheMap.js';
import { buildMenuRect } from './buildMenuOverTheMap.js';
import { frontMarkerRects, frontArrowBoxes } from './stainFrontMarker.js';

const MAP_W = 616, MAP_H = 426;
const MAX_LINES = 4;
const BECK = 2;                // world tile id of running water (T.BECK in world/tiles.js)
const DYE_WORDS = /\b(CLEAR|RED|BLUE|YELLOW|PURPLE|GREEN|ORANGE|MARIGOLD)\b/g;
let ui = null;

const escapeText = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Words the sim writes in capitals (RED, PURPLE, TROUT WEIR) are set bold; dye words in their own colour.
function lineHtml(text) {
  return escapeText(text)
    .replace(/\b([A-Z][A-Z'’]+(?: [A-Z][A-Z'’]+)*)\b/g, '<b>$1</b>')
    .replace(DYE_WORDS, (w) => `<em class="dye-${w === 'MARIGOLD' ? 'orange' : w.toLowerCase()}">${w}</em>`);
}

export function mount(root, game) {
  const el = make('div', 'pt', root);
  const head = make('div', 'pt-head', el);
  const lines = [];
  for (let i = 0; i < MAX_LINES; i++) {
    const row = make('div', 'pt-line', el);
    make('i', 'pt-dot', row);
    lines.push({ row, text: make('span', '', row) });
  }
  // a thin leader from the card to the ghost, for when the card has to stand off to keep the map clear
  const lead = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lead.setAttribute('class', 'pt-lead');
  lead.setAttribute('width', String(MAP_W));
  lead.setAttribute('height', String(MAP_H));
  const leadPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  lead.appendChild(leadPath);
  root.insertBefore(lead, el);
  ui = { el, head, lines, lead, leadPath, w: 0, h: 0, sig: '' };
  document.fonts?.ready?.then(() => { if (ui) ui.sig = ''; });
  refresh(game);
}

// From the nearest point of the card to the nearest point of the ghost; nothing when they nearly touch.
function leaderPath(card, gh) {
  const cx = Math.max(gh.x, Math.min(gh.x + gh.w, card.x + card.w / 2));
  const cy = Math.max(gh.y, Math.min(gh.y + gh.h, card.y + card.h / 2));
  const px = Math.max(card.x, Math.min(card.x + card.w, cx));
  const py = Math.max(card.y, Math.min(card.y + card.h, cy));
  if (Math.hypot(cx - px, cy - py) < 9) return '';
  return `M${px.toFixed(1)} ${py.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}`;
}

export function refresh(game) {
  if (!ui) return;
  const g = game.state?.ui?.ghost;
  setShown(ui.el, !!g);
  setShown(ui.lead, !!g);
  if (!g) { ui.sig = ''; return; }
  const def = game.data?.BUILDING?.[g.id] || {};
  const name = caps(def.name || g.id);
  const sig = `${g.id}|${g.ok}|${g.why}|${(g.lines || []).map((l) => l.tone + l.text).join('|')}`;
  if (sig !== ui.sig) {
    ui.sig = sig;
    setTone(ui.el, g.ok ? 'good' : 'bad');
    setHtml(ui.head, g.ok ? `PLACE <b>${escapeText(name)}</b> HERE` : `<b>CAN’T BUILD</b> · ${escapeText(g.why || 'not here')}`);
    ui.lines.forEach((l, i) => {
      const d = g.lines?.[i];
      setShown(l.row, !!d);
      if (!d) return;
      setTone(l.row, d.tone);
      setHtml(l.text, lineHtml(d.text));
    });
    ui.w = ui.el.offsetWidth;
    ui.h = ui.el.offsetHeight;
  }
  const view = game.view;
  if (!view?.worldToScreen) return;
  const gh = screenBox(view, g.x, g.y, g.w || def.w || 2, g.h || def.h || 2);
  const fr = game.state.forecast?.front;
  const key = `${gh.x.toFixed(1)},${gh.y.toFixed(1)},${gh.w.toFixed(1)},${ui.w},${ui.h},${(game.state.buildings || []).length},${game.state.ui?.buildOpen},${fr ? fr.x.toFixed(1) + fr.y.toFixed(1) : ''}`;
  if (key !== ui.spotKey) { ui.spotKey = key; ui.spot = bestSpot(game, gh); }
  setPlace(ui.el, ui.spot.x, ui.spot.y);
  setAttr(ui.leadPath, 'd', leaderPath({ x: ui.spot.x, y: ui.spot.y, w: ui.w, h: ui.h }, gh));
  setTone(ui.lead, g.ok ? 'good' : 'bad');
}

function screenBox(view, x, y, w, h) {
  const a = view.worldToScreen(x, y), b = view.worldToScreen(x + w, y + h);
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
}

function overlapArea(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

// Where the card covers least: it must never cover the ghost, should cover no building, the banner,
// the build menu or the stain front's pills, and should stay close, preferring above, then the sides,
// then below. Searched on a small grid around the ghost; run only when the ghost or the camera moves.
function bestSpot(game, gh) {
  const view = game.view;
  const w = ui.w, h = ui.h, gap = 5, reach = 48, step = 6;
  const buildings = (game.state.buildings || []).map((b) => screenBox(view, b.x, b.y, b.w, b.h));
  const banner = bannerRect();
  const menu = buildMenuRect(game);
  const marks = frontMarkerRects();
  const arrow = frontArrowBoxes();
  // the beck is the picture's hero: a card lying on the coloured water costs most of what a building does
  const world = game.state.world;
  const o = view.worldToScreen(0, 0), one = view.worldToScreen(1, 1);
  const sx = one.x - o.x, sy = one.y - o.y;
  const beckUnder = (r) => {
    if (!world?.tiles || !sx || !sy) return 0;
    let wet = 0, n = 0;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) {
      const tx = Math.floor((r.x + (i + 0.5) * r.w / 5 - o.x) / sx), ty = Math.floor((r.y + (j + 0.5) * r.h / 3 - o.y) / sy);
      n++;
      if (tx >= 0 && ty >= 0 && tx < world.W && ty < world.H && world.tiles[ty * world.W + tx] === BECK) wet++;
    }
    return wet / n;
  };
  let best = null, bestCost = Infinity;
  const x0 = Math.max(4, gh.x - gap - w - reach), x1 = Math.min(MAP_W - w - 4, gh.x + gh.w + gap + reach);
  const y0 = Math.max(4, gh.y - gap - h - reach), y1 = Math.min(MAP_H - h - 4, gh.y + gh.h + gap + reach);
  for (let y = y0; y <= y1; y += step) {
    for (let x = x0; x <= x1; x += step) {
      const r = { x, y, w, h };
      if (overlapArea(r, gh) > 0) continue;
      // how far the card sits from the ghost, and on which side
      const dx = Math.max(0, gh.x - (x + w), x - (gh.x + gh.w));
      const dy = Math.max(0, gh.y - (y + h), y - (gh.y + gh.h));
      const side = y + h <= gh.y ? 0 : (x + w <= gh.x || x >= gh.x + gh.w) ? 900 : 1300;
      let cost = Math.hypot(dx, dy) * 6 + side;
      for (const b of buildings) cost += overlapArea(r, b) * 0.45;
      if (banner) cost += overlapArea(r, banner) * 4;
      if (menu) cost += overlapArea(r, menu) * 4;
      for (const m of marks) cost += overlapArea(r, m) * 2;
      for (const m of arrow) cost += overlapArea(r, m) * 3;
      cost += beckUnder(r) * w * h * 6;
      if (cost < bestCost) { bestCost = cost; best = { x, y }; }
    }
  }
  return best || { x: Math.max(4, Math.min(MAP_W - w - 4, gh.x + gh.w + gap)), y: Math.max(4, Math.min(MAP_H - h - 4, gh.y)) };
}
