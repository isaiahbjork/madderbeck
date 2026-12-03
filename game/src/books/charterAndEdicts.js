// The Charter: four tiers of goals that climb toward the Royal Warrant, the twelve edicts the
// guildhall may pass (each with the price it costs later), and the strip of medals won so far.

import { bookPage, sectionHead, makeSheet, ink } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'charter'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

const DEFAULT_TIERS = ['HAMLET', "DYERS' ROW", 'CLOTH TOWN', 'ROYAL WARRANT'];

function crown() {
  return `<svg class="bk-crown" viewBox="0 0 24 14" width="24" height="14" aria-hidden="true"><path d="M2 12 L1 3 L7 7 L12 1 L17 7 L23 3 L22 12 Z"/><circle cx="12" cy="1.6" r="1.4"/><circle cx="1.2" cy="3" r="1.2"/><circle cx="22.8" cy="3" r="1.2"/></svg>`;
}

function tick(done) {
  return `<svg class="bk-tick${done ? ' is-done' : ''}" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><rect x="0.75" y="0.75" width="10.5" height="10.5" rx="1.5"/>${done ? '<path d="M2.6 6.4 L5 8.8 L9.6 3.2"/>' : ''}</svg>`;
}

function tierColumns(game) {
  const s = game.state;
  const names = game.data?.almanac?.charterTiers ?? DEFAULT_TIERS;
  const goals = s.charter?.goals?.length ? s.charter.goals : (game.data?.almanac?.charter ?? []);
  const current = s.charter?.tier ?? 0;
  return `<div class="bk-tiers">${names.slice(0, 4).map((name, t) => {
    const mine = goals.filter((g) => (g.tier ?? 0) === t).slice(0, 4);
    const done = mine.filter((g) => g.done).length;
    const state = t < current ? 'is-past' : t === current ? 'is-now' : 'is-ahead';
    const last = t === 3;
    return `<section class="bk-tier ${state}${last ? ' is-warrant' : ''}">
      <header><span class="bk-tier-no">${last ? crown() : `TIER ${t + 1}`}</span><b>${ink(String(name).toUpperCase())}</b><em>${done}/${mine.length || 4}</em></header>
      <ul>${mine.map((g) => `<li class="${g.done ? 'is-done' : ''}">${tick(g.done)}<span>${ink(g.text)}</span>${g.progress && !g.done ? `<em>${ink(g.progress)}</em>` : ''}</li>`).join('')}</ul>
      ${t === current ? '<div class="bk-tier-flag">YOU ARE HERE</div>' : ''}
    </section>`;
  }).join('')}</div>`;
}

function edictCards(game) {
  const s = game.state;
  const edicts = game.data?.almanac?.edicts ?? [];
  const passed = new Set(s.edicts?.passed ?? []);
  const seats = s.edicts?.seats ?? 0;
  const head = sectionHead('THE TWELVE EDICTS', seats > 0 ? `${seats} MAY BE PASSED NOW` : `${passed.size} PASSED · NONE MAY BE PASSED NOW`);
  if (!edicts.length) return `${head}<p class="bk-nil">The guildhall has written no edicts yet.</p>`;
  return `${head}<div class="bk-edicts">${edicts.slice(0, 12).map((e) => {
    const isPassed = passed.has(e.id);
    const button = !isPassed && seats > 0 ? `<button class="bk-pass" data-bk-edict="${ink(e.id)}">PASS</button>` : '';
    return `<article class="bk-edict${isPassed ? ' is-passed' : ''}">
      <b>${ink(e.name)}</b><span class="bk-gives">${ink(e.text)}</span><span class="bk-price">${ink(e.price)}</span>${button}
      ${isPassed ? '<i class="bk-stamp">PASSED</i>' : ''}
    </article>`;
  }).join('')}</div>`;
}

function medalStrip(game) {
  const medals = game.data?.almanac?.medals ?? [];
  const won = new Set(game.state.medals ?? []);
  if (!medals.length) return '';
  const dyes = ['var(--red)', 'var(--blue)', 'var(--yellow)', 'var(--purple)', 'var(--green)', 'var(--orange)'];
  return `<div class="bk-medals"><span class="bk-medals-label"><b>${[...won].filter((id) => medals.some((m) => m.id === id)).length}</b>/${medals.length} MEDALS</span>
    <div class="bk-medal-row">${medals.slice(0, 40).map((m, i) => {
      const has = won.has(m.id);
      return `<i class="bk-medal${has ? ' is-won' : ''}" style="${has ? `background:${dyes[i % dyes.length]}` : ''}" title="${ink(m.name)}: ${ink(m.text)}">${has ? '' : ''}</i>`;
    }).join('')}</div></div>`;
}

export function refresh(game) {
  if (!sheet) return;
  const s = game.state;
  const names = game.data?.almanac?.charterTiers ?? DEFAULT_TIERS;
  const tierName = s.charter?.tierName ?? names[s.charter?.tier ?? 0] ?? '';
  const body = `${sectionHead('FOUR TIERS TO THE WARRANT', `NOW: ${ink(String(tierName).toUpperCase())}`)}
    ${tierColumns(game)}
    ${edictCards(game)}
    ${medalStrip(game)}`;
  sheet.innerHTML = bookPage({ panel: 'charter', kicker: 'GOALS, EDICTS AND MEDALS', title: 'THE CHARTER', body });
}
