// Opens the right book over the whole frame: the title page at the start, the end page when the
// colony is over, otherwise whichever book state.ui.panel names; hides #books when none is open.
// A book is printed when it opens and then once a second, never every frame.

import * as ledger from './dayCloseLedger.js';
import * as chains from './theDyersBookOfChains.js';
import * as folk from './folkRoster.js';
import * as charter from './charterAndEdicts.js';
import * as almanac from './almanacOfDangers.js';
import * as ended from './howItEnded.js';
import * as title from './titleAndTheOneRule.js';

const BOOKS = { ledger, chains, folk, charter, almanac, over: ended, title };
const REPRINT_MS = 1000;

let root = null;
let shown = null;        // which book is on screen
let printedAt = -Infinity;  // when it was last printed

function whichBookIsOpen(state) {
  if (state?.over) return 'over';
  const p = state?.ui?.panel;
  return p && BOOKS[p] ? p : null;
}

function reprintSoon() { printedAt = -Infinity; }

function onClick(game, e) {
  const el = e.target.closest?.('[data-bk-open],[data-bk-close],[data-bk-edict],[data-bk-restart],[data-bk-begin]');
  if (!el || !root.contains(el)) return;
  e.preventDefault();
  e.stopPropagation();
  const act = game.act ?? {};
  if (el.dataset.bkOpen) act.openPanel?.(el.dataset.bkOpen);
  else if (el.dataset.bkClose || el.dataset.bkBegin) act.openPanel?.(null);
  else if (el.dataset.bkEdict) act.passEdict?.(el.dataset.bkEdict);
  else if (el.dataset.bkRestart) act.restart?.();
  reprintSoon();
}

// The keys (Esc, Enter on the title page, R on the end page) belong to view/mouseAndKeys.js; the
// books only answer clicks.
export function mountBooks(game) {
  root = document.getElementById('books');
  if (!root) return;
  root.classList.add('bk-root');
  root.style.display = 'none';
  root.hidden = true;
  for (const book of Object.values(BOOKS)) book.mount(root, game);
  root.addEventListener('click', (e) => onClick(game, e));
}

export function refreshBooks(game) {
  if (!root) return;
  const want = whichBookIsOpen(game.state);
  if (want !== shown) {
    for (const [id, book] of Object.entries(BOOKS)) book.show?.(id === want);
    root.style.display = want ? 'block' : 'none';
    root.hidden = !want;
    shown = want;
    printedAt = -Infinity;
  }
  if (!shown) return;
  const now = performance.now();
  if (now - printedAt < REPRINT_MS) return;
  printedAt = now;
  BOOKS[shown].refresh(game);
}
