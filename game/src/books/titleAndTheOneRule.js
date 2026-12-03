// The title page: the wordmark, and the one rule of the valley drawn as a strip along one river,
// a madder vat pouring red, the red drifting down to the well, red water fed to a woad vat making
// a purple bolt. Then the button that founds the colony and the keys.

import { makeSheet, ink } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'title'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

// The keys view/mouseAndKeys.js answers.
const KEYS = [
  ['B', 'BUILD'], ['SPACE', 'PAUSE'], ['1 2 3', 'SPEED'], ['L', 'LEDGER'],
  ['C', "DYER'S BOOK"], ['F', 'FOLK'], ['H', 'CHARTER'], ['J', 'DANGERS'],
];

// A wooden tub of dye seen from the side, its liquor showing at the rim.
function vat(x, y, liquorCls, label) {
  return `<g class="bk-r-vat">
    <path class="bk-r-steam" d="M${x + 18} ${y - 6} q-4 -5 0 -9 q4 -4 0 -7 M${x + 36} ${y - 6} q-4 -5 0 -9 q4 -4 0 -7"/>
    <path class="bk-r-tub" d="M${x} ${y} H${x + 54} L${x + 50} ${y + 38} Q${x + 27} ${y + 44} ${x + 4} ${y + 38} Z"/>
    <ellipse class="${liquorCls}" cx="${x + 27}" cy="${y + 1}" rx="25" ry="5"/>
    <path class="bk-r-hoop" d="M${x + 1.5} ${y + 12} Q${x + 27} ${y + 17} ${x + 52.5} ${y + 12} M${x + 3} ${y + 27} Q${x + 27} ${y + 32} ${x + 51} ${y + 27}"/>
    <text class="bk-r-label" x="${x + 27}" y="${y - 26}" text-anchor="middle">${label}</text>
  </g>`;
}

function chevrons(xs) {
  return xs.map((x) => `<path class="bk-r-flow" d="M${x} 104 l6 5 l-6 5"/>`).join('');
}

function theOneRuleStrip() {
  const W = 744, H = 168;
  const top = 100, bot = 130;
  return `<svg class="bk-rule-strip" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-label="The one rule">
    <defs>
      <linearGradient id="bk-r-red" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style="stop-color:var(--red);stop-opacity:0.95"/>
        <stop offset="1" style="stop-color:var(--red);stop-opacity:0.62"/>
      </linearGradient>
      <clipPath id="bk-r-panels"><rect x="0" y="0" width="${W}" height="${H}" rx="4"/></clipPath>
    </defs>
    <g clip-path="url(#bk-r-panels)">
      <rect class="bk-r-bank" x="0" y="0" width="${W}" height="${H}"/>
      <rect class="bk-r-bank-far" x="0" y="${bot}" width="${W}" height="${H - bot}"/>
      <rect class="bk-r-water" x="0" y="${top}" width="${W}" height="${bot - top}"/>
      <path class="bk-r-red" d="M128 ${top} C 150 ${top}, 160 ${top}, 190 ${top} H${W} V${bot} H190 C 160 ${bot}, 150 ${top + 14}, 128 ${top + 10} Z" style="fill:url(#bk-r-red)"/>
      <path class="bk-r-purple" d="M630 ${top} C 652 ${top}, 662 ${top}, 690 ${top} H${W} V${bot} H690 C 662 ${bot}, 652 ${top + 14}, 630 ${top + 10} Z"/>
      ${chevrons([34, 90, 230, 300, 440, 520, 690])}
      <path class="bk-r-bankline" d="M0 ${top} H${W} M0 ${bot} H${W}"/>

      ${vat(58, 46, 'bk-r-liquor-red', 'MADDER VAT')}
      <path class="bk-r-pour-red" d="M112 70 H124 Q130 70 130 78 V${top + 6}"/>
      <ellipse class="bk-r-splash-red" cx="130" cy="${top + 6}" rx="9" ry="3"/>

      <g class="bk-r-well">
        <path class="bk-r-intake" d="M372 ${top} V86"/>
        <path class="bk-r-post" d="M346 34 V70 M398 34 V70"/>
        <path class="bk-r-roof" d="M338 38 L372 18 L406 38 Z"/>
        <path class="bk-r-rope" d="M372 30 V52"/>
        <rect class="bk-r-bucket" x="365" y="52" width="14" height="10" rx="1.5"/>
        <rect class="bk-r-bucket-red" x="366.5" y="53.5" width="11" height="3"/>
        <path class="bk-r-stone" d="M340 66 H404 V86 Q372 92 340 86 Z"/>
        <ellipse class="bk-r-well-red" cx="372" cy="66" rx="31" ry="5"/>
        <path class="bk-r-stone-line" d="M352 70 V86 M372 72 V90 M392 70 V86 M340 77 H404"/>
        <text class="bk-r-label" x="372" y="12" text-anchor="middle">THE WELL</text>
        <g class="bk-r-folk"><circle cx="428" cy="64" r="5.5" class="bk-r-skin"/><path class="bk-r-tunic" d="M420 90 V78 Q428 68 436 78 V90 Z"/><rect class="bk-r-cup" x="432" y="66" width="6" height="7" rx="1"/></g>
        <text class="bk-r-warn" x="452" y="62">THEY</text><text class="bk-r-warn" x="452" y="74">DRINK</text><text class="bk-r-warn" x="452" y="86">IT</text>
      </g>

      <path class="bk-r-intake-red" d="M548 ${top + 2} V84 Q548 76 556 76 H566"/>
      ${vat(566, 46, 'bk-r-liquor-blue', 'WOAD VAT')}
      <path class="bk-r-pour-purple" d="M620 70 H630 Q636 70 636 78 V${top + 6}"/>
      <ellipse class="bk-r-splash-purple" cx="636" cy="${top + 6}" rx="9" ry="3"/>
      <g class="bk-r-bolt">
        <path class="bk-r-arrow" d="M640 58 H664 M659 53 L665 58 L659 63"/>
        <rect class="bk-r-bolt-body" x="672" y="34" width="56" height="44" rx="3"/>
        <ellipse class="bk-r-bolt-end" cx="728" cy="56" rx="7" ry="22"/>
        <ellipse class="bk-r-bolt-core" cx="728" cy="56" rx="2.4" ry="7"/>
        <path class="bk-r-bolt-fold" d="M684 34 V78 M698 34 V78"/>
        <text class="bk-r-label" x="700" y="24" text-anchor="middle">PURPLE BOLT</text>
        <text class="bk-r-price" x="700" y="94" text-anchor="middle">26 COIN</text>
      </g>
    </g>
    <path class="bk-r-divider" d="M248 0 V${top} M248 ${bot} V${H} M496 0 V${top} M496 ${bot} V${H}"/>
    <rect class="bk-r-frame" x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="4"/>
    ${[['1', 'A VAT POURS RED', 0], ['2', 'IT DRIFTS DOWN TO THE WELL', 248], ['3', 'RED WATER + BLUE VAT = PURPLE', 496]].map(([n, t, x]) =>
      `<circle class="bk-r-no" cx="${x + 18}" cy="${H - 18}" r="9"/><text class="bk-r-no-t" x="${x + 18}" y="${H - 14}" text-anchor="middle">${n}</text><text class="bk-r-cap" x="${x + 33}" y="${H - 13.5}">${t}</text>`).join('')}
    <text class="bk-r-dir" x="10" y="${top + 19}">UPSTREAM</text>
    <text class="bk-r-dir is-light" x="${W - 10}" y="${top + 19}" text-anchor="end">DOWN TO NETHERBY</text>
  </svg>`;
}

export function refresh(game) {
  if (!sheet) return;
  const keys = game.data?.keys ?? KEYS;
  sheet.innerHTML = `<div class="bk-title-page">
    <div class="bk-dye-rule bk-dye-rule-top"><i></i><i></i><i></i><i></i></div>
    <h1 class="bk-wordmark"><span class="w-red">MADDER</span><span class="w-blue">BECK</span></h1>
    <p class="bk-subtitle">A dyers' colony on one river</p>
    <h2 class="bk-rule-head"><span>THE ONE RULE</span></h2>
    ${theOneRuleStrip()}
    <p class="bk-rule-caption">WHATEVER YOU POUR IN UPSTREAM, THEY DRINK BELOW.</p>
    <div class="bk-title-foot">
      <button class="bk-begin" data-bk-begin="1">FOUND THE COLONY <kbd>ENTER</kbd></button>
      <ul class="bk-keys">${keys.map(([k, what]) => `<li><kbd>${ink(k)}</kbd>${ink(what)}</li>`).join('')}</ul>
    </div>
  </div>`;
}
