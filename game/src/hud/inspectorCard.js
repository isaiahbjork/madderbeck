// The card for whatever the player has clicked: a building (what it makes next, the water at its
// intake, who works it) or a dyer (trade, task, the five needs that pull against each other).
import { make, setShown, setHtml, caps } from './writeOnlyWhatChanged.js';
import { waterColour, dyeName } from '../art/kit.js';
import { CROSS } from './tinyInkIcons.js';
import { tagTone } from './buildMenuOverTheMap.js';

const NEEDS = [['food', 'FOOD'], ['water', 'WATER'], ['rest', 'REST'], ['warmth', 'WARMTH'], ['cheer', 'CHEER']];
let ui = null;

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tone = (v) => (v < 0.3 ? 'bad' : v < 0.55 ? 'warn' : 'good');

export function mount(root, game) {
  const el = make('div', 'ins', root);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const uid = b.dataset.uid;
    const n = Number(b.dataset.n);
    if (b.dataset.act === 'crew') game.act?.setCrew?.(isNaN(+uid) ? uid : +uid, n);
    if (b.dataset.act === 'demolish') game.act?.demolish?.(isNaN(+uid) ? uid : +uid);
    if (b.dataset.act === 'close') game.act?.select?.(null);
  });
  ui = { el };
  refresh(game);
}

function intakeLine(water) {
  const c = water || {};
  const parts = [['R', c.R || 0], ['B', c.B || 0], ['Y', c.Y || 0], ['M', c.M || 0]].sort((a, b) => b[1] - a[1]);
  const name = dyeName(c);
  const top = parts[0][1];
  const word = name === 'clear' ? 'CLEAR' : caps(name);
  const pct = name === 'clear' ? '' : ` ${Math.round(top * 100)}%`;
  return `<i class="ins-sw" style="background:${waterColour(c)}"></i><b>${word}</b>${pct}`;
}

function buildingHtml(game, b) {
  const s = game.state;
  const def = b.def || game.data?.BUILDING?.[b.id] || {};
  const goods = game.data?.GOODS || {};
  const folk = s.folk || [];
  const crew = (b.crew || []).map((id) => folk.find((f) => f.id === id)?.name || '?');
  const room = def.crew || 0;
  const next = b.makes ? goods[b.makes] : null;
  let h = `<div class="ins-head"><b>${esc(caps(def.name || b.id))}</b><button data-act="close" title="Close">${CROSS}</button></div>`;
  if (def.tag) h += `<div class="ins-tag bm-tag-${tagTone(def)}">${esc(def.tag)}</div>`;
  h += '<dl class="ins-facts">';
  if (next) h += `<dt>NEXT</dt><dd><i class="ins-sw" style="background:${next.color}"></i>${esc(caps(next.name))}</dd>`;
  if (b.water) h += `<dt>INTAKE</dt><dd>${intakeLine(b.water)}</dd>`;
  if (b.flag) h += `<dt>NOTE</dt><dd class="tone-bad"><b>${esc(caps(b.flag))}</b></dd>`;
  h += '</dl>';
  if (room) {
    h += `<div class="ins-crew"><span class="ins-k">CREW ${crew.length}/${room}</span>` +
      `<button data-act="crew" data-uid="${esc(b.uid)}" data-n="${Math.max(0, crew.length - 1)}" ${crew.length ? '' : 'disabled'}>−</button>` +
      `<button data-act="crew" data-uid="${esc(b.uid)}" data-n="${Math.min(room, crew.length + 1)}" ${crew.length < room ? '' : 'disabled'}>+</button></div>`;
    h += `<div class="ins-names">${crew.length ? crew.map((n) => esc(caps(n))).join(' · ') : 'NOBODY WORKS IT'}</div>`;
  }
  h += `<button class="ins-demolish" data-act="demolish" data-uid="${esc(b.uid)}">DEMOLISH</button>`;
  return h;
}

function folkHtml(game, f) {
  const n = f.needs || {};
  let h = `<div class="ins-head"><b>${esc(caps(f.name))}</b><button data-act="close" title="Close">${CROSS}</button></div>`;
  h += `<div class="ins-sub">${esc(caps(f.trade || 'DYER'))} · <span class="${f.sick ? 'tone-bad' : ''}">${esc(f.sick ? 'SICK' : caps(f.task || 'IDLE'))}</span></div>`;
  h += '<div class="ins-needs">';
  for (const [k, label] of NEEDS) {
    const v = Math.max(0, Math.min(1, n[k] ?? 1));
    const q = Math.round(v * 20) * 5;
    h += `<div class="ins-need tone-${tone(v)}"><span>${label}</span><i><b style="width:${q}%"></b></i></div>`;
  }
  h += '</div>';
  if (f.traits?.length) h += `<div class="ins-traits">${f.traits.map((t) => `<span>${esc(caps(String(t).replace(/([a-z])([A-Z])/g, '$1 $2')))}</span>`).join('')}</div>`;
  return h;
}

export function refresh(game) {
  if (!ui) return;
  const s = game.state || {};
  const sel = s.ui?.selected;
  const on = !!sel && !s.ui?.ghost;
  setShown(ui.el, on);
  if (!on) return;
  let html = '';
  if (sel.type === 'building') {
    const b = (s.buildings || []).find((x) => x.uid === sel.id);
    if (b) html = buildingHtml(game, b);
  } else {
    const f = (s.folk || []).find((x) => x.id === sel.id);
    if (f) html = folkHtml(game, f);
  }
  setShown(ui.el, !!html);
  setHtml(ui.el, html);
}
