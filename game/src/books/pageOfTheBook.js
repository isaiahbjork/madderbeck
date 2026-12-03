// The page every book in Madderbeck is printed on: the ink title bar with its tabs and close button,
// the dye rule under it, and the few small marks the books share (a swatch of a good, a bolt of cloth,
// a building's thumb). Every panel builds its HTML as a string and hands it to bookPage().

export const BOOK_TABS = [
  { id: 'ledger', label: 'LEDGER' },
  { id: 'chains', label: "DYER'S BOOK" },
  { id: 'folk', label: 'FOLK' },
  { id: 'charter', label: 'CHARTER' },
  { id: 'almanac', label: 'DANGERS' },
];

export const SEASON_NAMES = ['SPRING', 'SUMMER', 'AUTUMN', 'WINTER'];
export const DAYS_IN_SEASON = 12;
export const DAYS_IN_YEAR = 48;

// Keep any text that comes from the content tables from breaking the page.
export function ink(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function seasonOfDay(day) {
  const d = ((Math.max(1, day | 0) - 1) % DAYS_IN_YEAR);
  return { season: Math.floor(d / DAYS_IN_SEASON), dayOfSeason: (d % DAYS_IN_SEASON) + 1 };
}

export function goodName(game, id) {
  return game.data?.GOODS?.[id]?.name ?? id;
}

export function goodColour(game, id) {
  return game.data?.GOODS?.[id]?.color ?? '#9a948a';
}

export function isBolt(game, id) {
  return game.data?.GOODS?.[id]?.group === 'bolt';
}

// A small square of the good's colour; bolts are drawn as a rolled bolt of cloth instead.
export function goodSwatch(game, id, big = false) {
  const bolt = isBolt(game, id);
  const cls = `bk-sw${bolt ? ' bk-sw-bolt' : ''}${big ? ' bk-sw-big' : ''}`;
  return `<i class="${cls}" style="background-color:${goodColour(game, id)}"></i>`;
}

// The building drawn small by the game's own art. The canvas is turned into a picture once and kept,
// so a page can be re-printed every second without redrawing forty buildings.
const thumbCache = new Map();
export function buildingThumb(game, id, px = 26) {
  const key = `${id}:${px}`;
  let src = thumbCache.get(key);
  if (!src) {
    try {
      const canvas = game.art?.thumb?.(id, px * 2);
      if (canvas && canvas.width > 0) {
        src = canvas.toDataURL();
        thumbCache.set(key, src);
      }
    } catch { src = null; }
  }
  const name = ink(game.data?.BUILDING?.[id]?.name ?? id);
  if (!src) return `<span class="bk-thumb bk-thumb-none" style="width:${px}px;height:${px}px" title="${name}"></span>`;
  return `<img class="bk-thumb" src="${src}" width="${px}" height="${px}" alt="${name}" title="${name}">`;
}

function closeMark() {
  return `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 2 L10 10 M10 2 L2 10" class="bk-close-x"/></svg>`;
}

// The whole page: title bar, tabs, close, and the body underneath.
// `big` prints a taller title bar and lets the page's own styles draw everything larger.
export function bookPage({ panel, kicker, title, body, tabs = true, tone = '', big = false }) {
  if (big) tone = `${tone} is-big`;
  const tabRow = tabs
    ? `<nav class="bk-tabs">${BOOK_TABS.map((t) =>
      `<button class="bk-tab${t.id === panel ? ' on' : ''}" data-bk-open="${t.id}">${t.label}</button>`).join('')}</nav>`
    : '';
  const close = tabs ? `<button class="bk-close" data-bk-close="1" title="Close the book [Esc]">${closeMark()}</button>` : '';
  return `<header class="bk-bar ${tone}">
      <div class="bk-titles">${kicker ? `<div class="bk-kicker">${ink(kicker)}</div>` : ''}<h1 class="bk-bar-title">${ink(title)}</h1></div>
      ${tabRow}${close}
    </header>
    <div class="bk-dye-rule ${tone}"><i></i><i></i><i></i><i></i></div>
    <div class="bk-body ${tone}">${body}</div>`;
}

// One sheet per book inside #books; only the open one is shown.
export function makeSheet(root, panel) {
  const sheet = document.createElement('section');
  sheet.className = `bk-page bk-sheet-${panel}`;
  sheet.dataset.panel = panel;
  sheet.style.display = 'none';
  root.appendChild(sheet);
  return sheet;
}

// A section head in caps with an optional figure on the right.
export function sectionHead(text, aside = '', cls = '') {
  return `<h2 class="bk-h ${cls}"><span>${ink(text)}</span>${aside ? `<b>${aside}</b>` : ''}</h2>`;
}
