// The almanac of dangers: the twelve ways Madderbeck can fail, each with the sign that shows first,
// how it strikes, and the counter; under them the year as four bands of twelve days with the beck's
// flow in each season.

import { bookPage, sectionHead, makeSheet, ink, seasonOfDay, SEASON_NAMES, DAYS_IN_SEASON } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'almanac'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

function dangerCard(d, i) {
  return `<article class="bk-danger">
    <header><span class="bk-danger-no">${i + 1}</span><b>${ink(d.name)}</b></header>
    <p class="bk-sign"><span>THE SIGN</span>${ink(d.sign)}</p>
    <p class="bk-strikes"><span>IT STRIKES</span>${ink(d.strikes)}</p>
    <p class="bk-counter"><span>THE COUNTER</span>${ink(d.counter)}</p>
  </article>`;
}

function flowWord(flow) {
  return flow >= 1.25 ? 'HIGH' : flow >= 0.9 ? 'FULL' : flow >= 0.6 ? 'LOW' : 'ICE & TRICKLE';
}

function yearStrip(game) {
  const seasons = game.data?.almanac?.seasons ?? [];
  const today = game.state.time?.day ?? 1;
  const W = 744, H = 58, BAR = 22;
  const cell = W / (4 * DAYS_IN_SEASON);
  const now = seasonOfDay(today);
  let out = '';
  for (let k = 0; k < 4; k++) {
    const sz = seasons[k] ?? {};
    const flow = sz.flow ?? [1.3, 0.8, 1.0, 0.5][k];
    const x = k * DAYS_IN_SEASON * cell;
    const w = DAYS_IN_SEASON * cell;
    // the beck's flow as a band of water whose height is the flow
    const fh = Math.max(3, Math.min(1, flow / 1.6) * BAR);
    out += `<rect class="bk-year-band s${k}" x="${x + 1}" y="0" width="${w - 2}" height="${H}" rx="2"/>`;
    out += `<rect class="bk-year-flow${k === 3 ? ' is-ice' : ''}" x="${x + 1}" y="${H - fh}" width="${w - 2}" height="${fh}"/>`;
    out += `<text class="bk-year-name" x="${x + 6}" y="13">${ink(String(sz.name ?? SEASON_NAMES[k]).toUpperCase())}</text>`;
    out += `<text class="bk-year-flowtext" x="${x + w - 6}" y="13" text-anchor="end">BECK ${flowWord(flow)}</text>`;
    for (let dd = 0; dd < DAYS_IN_SEASON; dd++) {
      const day = k * DAYS_IN_SEASON + dd + 1;
      const cx = x + dd * cell + cell / 2;
      const isToday = k === now.season && dd + 1 === now.dayOfSeason;
      out += `<rect class="bk-year-day${day < today ? ' is-past' : ''}${isToday ? ' is-today' : ''}" x="${cx - cell / 2 + 1.5}" y="19" width="${cell - 3}" height="9" rx="1"/>`;
    }
  }
  const tx = ((now.season * DAYS_IN_SEASON + now.dayOfSeason - 0.5) * cell);
  out += `<path class="bk-year-pin" d="M${tx - 5} 33 L${tx + 5} 33 L${tx} 28 Z"/><text class="bk-year-today" x="${tx}" y="42" text-anchor="middle">DAY ${today}</text>`;
  return `<section class="bk-year">${sectionHead('THE YEAR · 48 DAYS · THE BECK\'S FLOW BY SEASON', '')}
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${out}</svg></section>`;
}

export function refresh(game) {
  if (!sheet) return;
  const dangers = game.data?.almanac?.dangers ?? [];
  const cards = dangers.length
    ? `<div class="bk-dangers">${dangers.slice(0, 12).map(dangerCard).join('')}</div>`
    : `<p class="bk-nil">No dangers written down yet.</p>`;
  const body = `${cards}${yearStrip(game)}`;
  sheet.innerHTML = bookPage({ panel: 'almanac', kicker: "THE ALMANAC · TWELVE WAYS TO FAIL", title: 'DANGERS YOU CAN SEE COMING', body });
}
