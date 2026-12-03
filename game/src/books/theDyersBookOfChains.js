// The Dyer's Book: every production chain as a row of buildings joined by arrows that carry the good
// and its count, and beside them the one original rule drawn big, the mixing chart, with the price
// every colour of bolt fetches at the staithe.

import { bookPage, sectionHead, makeSheet, ink, goodSwatch, goodName, buildingThumb } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'chains'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

function firstGood(goods) {
  const e = Object.entries(goods ?? {}).find(([, n]) => n > 0);
  return e ? { id: e[0], n: e[1] } : null;
}

function countText(n) {
  const r = Math.round(n * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1).replace(/^0/, '');
}

// The arrow between two buildings carries what the first one hands the next.
function arrow(game, good) {
  const chip = good
    ? `<span class="bk-arrow-chip">${goodSwatch(game, good.id)}<b>${countText(good.n)}</b></span>`
    : '';
  return `<span class="bk-arrow" title="${good ? ink(goodName(game, good.id)) : ''}">${chip}<svg viewBox="0 0 30 8" width="30" height="8" aria-hidden="true"><path class="bk-arrow-line" d="M1 4 H25"/><path class="bk-arrow-head" d="M23 0.8 L29 4 L23 7.2 Z"/></svg></span>`;
}

function chainRow(game, chain, i) {
  const steps = (chain.steps ?? []).slice(0, 7);
  let cells = '';
  steps.forEach((st, k) => {
    if (k > 0) {
      const passed = firstGood(steps[k - 1].out) ?? firstGood(st.in);
      cells += arrow(game, passed);
    }
    cells += buildingThumb(game, st.building, 26);
  });
  const last = steps[steps.length - 1];
  const outGood = firstGood(last?.out);
  if (outGood) {
    cells += `<span class="bk-arrow bk-arrow-end">${outGood.id === 'coin' ? '' : ''}<svg viewBox="0 0 16 8" width="16" height="8" aria-hidden="true"><path class="bk-arrow-line" d="M1 4 H11"/><path class="bk-arrow-head" d="M9 0.8 L15 4 L9 7.2 Z"/></svg></span>
      <span class="bk-chain-out">${goodSwatch(game, outGood.id, true)}<b>${outGood.id === 'coin' ? '+' : ''}${countText(outGood.n)}</b></span>`;
  }
  const royal = /purple/i.test(chain.name ?? '') || (last?.out?.boltPurple ?? 0) > 0;
  return `<li class="bk-chain${royal ? ' is-royal' : ''}" title="${ink(chain.note ?? '')}"><span class="bk-chain-no">${i + 1}</span><span class="bk-chain-name">${ink(chain.name)}</span><span class="bk-chain-steps">${cells}</span></li>`;
}

// THE MIXING CHART: red, woad blue and weld yellow overlapping, the mixtures where they meet.
function mixingChart(game) {
  const mud = game.data?.GOODS?.boltMud?.color ?? '#7a5a43';
  const r = 46;
  const A = { x: 70, y: 60 }, Bc = { x: 124, y: 60 }, C = { x: 97, y: 106 };
  const circle = (c, cls, extra = '') => `<circle class="${cls}" cx="${c.x}" cy="${c.y}" r="${r}" ${extra}/>`;
  return `<svg class="bk-mix" viewBox="0 0 194 160" width="194" height="160" aria-label="The mixing chart">
    <defs>
      <clipPath id="bk-clip-red"><circle cx="${A.x}" cy="${A.y}" r="${r}"/></clipPath>
      <clipPath id="bk-clip-blue"><circle cx="${Bc.x}" cy="${Bc.y}" r="${r}"/></clipPath>
    </defs>
    ${circle(A, 'bk-mix-red')}${circle(Bc, 'bk-mix-blue')}${circle(C, 'bk-mix-yellow')}
    <g clip-path="url(#bk-clip-red)">${circle(Bc, 'bk-mix-purple')}${circle(C, 'bk-mix-orange')}</g>
    <g clip-path="url(#bk-clip-blue)">${circle(C, 'bk-mix-green')}</g>
    <g clip-path="url(#bk-clip-red)"><g clip-path="url(#bk-clip-blue)"><circle cx="${C.x}" cy="${C.y}" r="${r}" style="fill:${mud}"/></g></g>
    ${circle(A, 'bk-mix-ring')}${circle(Bc, 'bk-mix-ring')}${circle(C, 'bk-mix-ring')}
    <text class="bk-mix-t" x="46" y="50" text-anchor="middle">RED</text>
    <text class="bk-mix-t" x="148" y="50" text-anchor="middle">BLUE</text>
    <text class="bk-mix-t is-dark" x="97" y="134" text-anchor="middle">YELLOW</text>
    <text class="bk-mix-t is-small" x="97" y="44" text-anchor="middle">PURPLE</text>
    <text class="bk-mix-t is-small" x="68" y="98" text-anchor="middle">MARI-</text>
    <text class="bk-mix-t is-small" x="68" y="106" text-anchor="middle">GOLD</text>
    <text class="bk-mix-t is-small" x="127" y="102" text-anchor="middle">GREEN</text>
    <text class="bk-mix-t is-small" x="97" y="80" text-anchor="middle">MUD</text>
  </svg>`;
}

function boltPrices(game) {
  const GOODS = game.data?.GOODS ?? {};
  const bolts = Object.entries(GOODS).filter(([, g]) => g.group === 'bolt' && g.price != null)
    .sort((a, b) => b[1].price - a[1].price);
  const hi = Math.max(1, ...bolts.map(([, g]) => g.price));
  return `<ul class="bk-prices">${bolts.map(([id, g], i) => `<li class="${i === 0 ? 'is-top' : ''}">
      ${goodSwatch(game, id, true)}<span class="bk-nm">${ink(g.name.replace(/ bolt$/i, ''))}</span>
      <span class="bk-price-bar"><i style="width:${(g.price / hi) * 100}%;background:${g.color}"></i></span>
      <b>${g.price}</b></li>`).join('')}</ul>`;
}

export function refresh(game) {
  if (!sheet) return;
  const chains = game.data?.almanac?.chains ?? [];
  const list = chains.length
    ? `<ol class="bk-chains">${chains.slice(0, 11).map((c, i) => chainRow(game, c, i)).join('')}</ol>`
    : `<p class="bk-nil">The chains are not yet written down.</p>`;
  const body = `<div class="bk-dyer-grid">
    <div class="bk-dyer-chains">${sectionHead('THE CHAINS OF MAKING', `${chains.length} CHAINS · FLEECE TO BARGE`)}${list}</div>
    <div class="bk-dyer-mix">${sectionHead('THE MIXING CHART', 'THE ONE RULE')}
      ${mixingChart(game)}
      <p class="bk-mix-rule">RED WATER + WOAD VAT<br>= <span>PURPLE</span></p>
      ${sectionHead('A BOLT AT THE STAITHE', 'COIN')}
      ${boltPrices(game)}
    </div>
  </div>`;
  sheet.innerHTML = bookPage({ panel: 'chains', kicker: 'CHAINS, COLOURS AND PRICES', title: "THE DYER'S BOOK", body });
}
