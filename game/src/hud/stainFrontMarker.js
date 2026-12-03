// Failure the player can see coming, drawn on the map itself: a pill where the stain's leading edge is
// on the beck ("PURPLE FRONT · 5 H TO THE WELL"), a dashed arrow to the intake it is heading for, and a
// small "16 DRINK HERE" pill beside that building (never on top of it).
import { make, setText, setShown, setPlace, setTone, setAttr } from './writeOnlyWhatChanged.js';

const MAP_W = 616, MAP_H = 426;
const SVG = 'http://www.w3.org/2000/svg';
let ui = null;

function svgEl(tag, cls, parent) {
  const el = document.createElementNS(SVG, tag);
  if (cls) el.setAttribute('class', cls);
  parent.appendChild(el);
  return el;
}

// Where a segment starting inside rect r (at p) crosses its edge on the way to q.
function leaveRect(p, q, r) {
  const dx = q.x - p.x, dy = q.y - p.y;
  let t = 1;
  if (dx > 0) t = Math.min(t, (r.x + r.w - p.x) / dx); else if (dx < 0) t = Math.min(t, (r.x - p.x) / dx);
  if (dy > 0) t = Math.min(t, (r.y + r.h - p.y) / dy); else if (dy < 0) t = Math.min(t, (r.y - p.y) / dy);
  t = Math.max(0, t);
  return { x: p.x + dx * t, y: p.y + dy * t };
}

const clampX = (x, w) => Math.max(3, Math.min(MAP_W - w - 3, x));
const clampY = (y, h) => Math.max(3, Math.min(MAP_H - h - 3, y));

export function mount(root, game) {
  const layer = make('div', 'sf', root);
  const svg = svgEl('svg', 'sf-svg', layer);
  svg.setAttribute('width', String(MAP_W));
  svg.setAttribute('height', String(MAP_H));
  const casing = svgEl('path', 'sf-casing', svg);
  const dash = svgEl('path', 'sf-dash', svg);
  const head = svgEl('path', 'sf-head', svg);
  const ring = svgEl('rect', 'sf-ring', svg);
  const dot = make('i', 'sf-dot', layer);
  const pill = make('div', 'sf-pill', layer);
  make('i', 'sf-pill-mark', pill);
  const pillText = make('span', '', pill);
  const target = make('div', 'sf-target', layer);
  const targetText = make('span', '', target);
  ui = { layer, casing, dash, head, ring, dot, pill, pillText, target, targetText, pw: 0, ph: 0, tw: 0, th: 0, dirty: true, rects: [], arrow: [] };
  document.fonts?.ready?.then(() => { if (ui) ui.dirty = true; });
  refresh(game);
}

// The two pills' boxes, so name tags can step around them.
export function frontMarkerRects() { return ui ? ui.rects : []; }
// The arrow as a string of small boxes, so the placement card does not lie across it.
export function frontArrowBoxes() { return ui ? ui.arrow : []; }

export function refresh(game) {
  if (!ui) return;
  const f = game.state?.forecast?.front;
  const view = game.view;
  const on = !!f && !!view?.worldToScreen;
  setShown(ui.layer, on);
  if (!on) { ui.rects = []; ui.arrow = []; return; }

  setTone(ui.layer, f.tone || 'bad');
  if (setText(ui.pillText, String(f.text || '').toUpperCase())) ui.dirty = true;
  if (setText(ui.targetText, String(f.toText || '').toUpperCase())) ui.dirty = true;
  setShown(ui.target, !!f.toText);
  if (ui.dirty) {
    ui.pw = ui.pill.offsetWidth; ui.ph = ui.pill.offsetHeight;
    ui.tw = ui.target.offsetWidth; ui.th = ui.target.offsetHeight;
    ui.dirty = false;
  }

  const a = view.worldToScreen(f.x, f.y);
  const t = view.worldToScreen(f.toX, f.toY);
  // the building the stain is heading for, by footprint
  const b = (game.state.buildings || []).find((o) => f.toX >= o.x && f.toX <= o.x + o.w && f.toY >= o.y && f.toY <= o.y + o.h);
  let box;
  if (b) {
    const tl = view.worldToScreen(b.x, b.y), br = view.worldToScreen(b.x + b.w, b.y + b.h);
    box = { x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y };
  } else box = { x: t.x - 8, y: t.y - 8, w: 16, h: 16 };

  // the front pill sits on the far side of its dot from the target, so the arrow never crosses it
  const up = t.y < a.y;
  const px = clampX(a.x - ui.pw / 2, ui.pw);
  const py = clampY(up ? a.y + 6 : a.y - 6 - ui.ph, ui.ph);
  setPlace(ui.pill, px, py);
  setPlace(ui.dot, a.x, a.y);

  // the arrow: from the dot to just outside the building's footprint
  const pad = 3;
  const ring = { x: box.x - pad, y: box.y - pad, w: box.w + pad * 2, h: box.h + pad * 2 };
  const end = leaveRect(t, a, ring);
  const len = Math.hypot(end.x - a.x, end.y - a.y);
  const ux = len > 0 ? (end.x - a.x) / len : 0, uy = len > 0 ? (end.y - a.y) / len : 0;
  const start = { x: a.x + ux * 5, y: a.y + uy * 5 };
  const tip = end, back = { x: end.x - ux * 6, y: end.y - uy * 6 };
  const d = `M${start.x.toFixed(1)} ${start.y.toFixed(1)}L${back.x.toFixed(1)} ${back.y.toFixed(1)}`;
  setAttr(ui.casing, 'd', d);
  setAttr(ui.dash, 'd', d);
  const nx = -uy * 3.2, ny = ux * 3.2;
  setAttr(ui.head, 'd', `M${tip.x.toFixed(1)} ${tip.y.toFixed(1)}L${(back.x + nx).toFixed(1)} ${(back.y + ny).toFixed(1)}L${(back.x - nx).toFixed(1)} ${(back.y - ny).toFixed(1)}Z`);
  setAttr(ui.ring, 'x', ring.x.toFixed(1)); setAttr(ui.ring, 'y', ring.y.toFixed(1));
  setAttr(ui.ring, 'width', Math.max(0, ring.w).toFixed(1)); setAttr(ui.ring, 'height', Math.max(0, ring.h).toFixed(1));

  // the target pill: beside the building on the side away from the arrow
  let tx = clampX(box.x + box.w / 2 - ui.tw / 2, ui.tw);
  let ty = up ? box.y - pad - 3 - ui.th : box.y + box.h + pad + 3;
  if (ty < 3 || ty + ui.th > MAP_H - 3) ty = up ? box.y + box.h + pad + 3 : box.y - pad - 3 - ui.th;
  ty = clampY(ty, ui.th);
  setPlace(ui.target, tx, ty);
  ui.rects = [{ x: px, y: py, w: ui.pw, h: ui.ph }, ...(f.toText ? [{ x: tx, y: ty, w: ui.tw, h: ui.th }] : [])];
  ui.arrow = [];
  for (let s = 0; s <= len; s += 8) ui.arrow.push({ x: a.x + ux * s - 4, y: a.y + uy * s - 4, w: 8, h: 8 });
}
