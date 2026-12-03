// The day-close ledger: how long the stores last against the winter, what the beck carried past the
// well and Netherby hour by hour, the bolts made and sold today, the coin of the last seven days and
// what is coming due. Few elements, drawn big, so the page reads even when it is shrunk to half.

import {
  bookPage, sectionHead, makeSheet, ink, goodSwatch, goodName, goodColour, isBolt,
  seasonOfDay, SEASON_NAMES, DAYS_IN_SEASON, DAYS_IN_YEAR,
} from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'ledger'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

const FOOD_GOODS = ['bread', 'kale', 'fish'];
const BECK_COLOURS = { clear: 'var(--water)', red: 'var(--red)', blue: 'var(--blue)', yellow: 'var(--yellow)',
  purple: 'var(--purple)', green: 'var(--green)', orange: 'var(--orange)' };

function beckColour(game, name) {
  if (name === 'mud') return goodColour(game, 'boltMud');
  return BECK_COLOURS[name] ?? 'var(--water)';
}

function signed(n) {
  const v = Math.round(n);
  return v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : '0';
}

function shortGoodName(game, id) {
  return goodName(game, id).replace(/ bolt$/i, '');
}

function byBoltsThenPrice(game) {
  const GOODS = game.data?.GOODS ?? {};
  return (a, b) => {
    const bolt = (isBolt(game, b[0]) ? 1 : 0) - (isBolt(game, a[0]) ? 1 : 0);
    if (bolt) return bolt;
    return (GOODS[b[0]]?.price ?? 0) - (GOODS[a[0]]?.price ?? 0) || b[1] - a[1];
  };
}

// ---- STORES TO THE THAW: food falling toward zero, with the winter band and the day it runs out
// "runs out day 27" names the day; "4 days · then barley 5" counts the days left from today.
function runOutDay(line, today) {
  const text = line?.text ?? '';
  const named = /runs?\s+out\s+(?:on\s+)?day\s+(\d+)/i.exec(text);
  if (named) return Number(named[1]);
  const left = /(\d+)\s*days?\b/i.exec(text);
  return left ? today + Number(left[1]) : null;
}

function stockOf(state, ids) {
  return ids.reduce((t, id) => t + (state.goods?.[id] ?? 0), 0);
}

// Walk the ledger backwards from today's stock: yesterday = today - made + used. If the walk goes
// below nothing the ledger and the stores disagree (goods came from elsewhere), so only today is kept.
function stockHistory(days, ids, now) {
  const pts = [];
  let stock = now;
  for (let i = days.length - 1; i >= 0; i--) {
    const d = days[i];
    if (stock < 0) return [];
    pts.unshift([d.day, stock]);
    const made = ids.reduce((t, id) => t + (d.made?.[id] ?? 0), 0);
    const used = ids.reduce((t, id) => t + (d.used?.[id] ?? 0), 0);
    stock = stock - made + used;
  }
  return pts;
}

function storesToTheThaw(game, days, today) {
  const s = game.state;
  const lines = s.forecast?.lines ?? [];
  const foodLine = lines.find((l) => l.id === 'food') ?? lines.find((l) => /bread|food/i.test(l.label ?? ''));
  const label = String(foodLine?.label ?? 'FOOD').toUpperCase();
  const recent = days.slice(-7);
  const W = 470, H = 188, L = 26, R = 8, T = 34, B = 20;
  const now = stockOf(s, FOOD_GOODS);
  const hist = stockHistory(recent, FOOD_GOODS, now);
  if (!hist.length || hist[hist.length - 1][0] !== today) hist.push([today, now]);
  const x0 = Math.max(1, Math.min(today, hist[0][0]) - 0.5);
  const x1 = DAYS_IN_YEAR + 0.5;
  const sx = (day) => L + ((Math.min(Math.max(day, x0), x1) - x0) / (x1 - x0)) * (W - L - R);
  const out = runOutDay(foodLine, today);
  const top = Math.max(10, ...hist.map((p) => p[1]));
  const yMax = Math.ceil((top * 1.08) / 10) * 10;
  const sy = (v) => T + (1 - v / yMax) * (H - T - B);

  let g = '';
  for (let k = 0; k < 4; k++) {
    const a = k * DAYS_IN_SEASON + 0.5, b = a + DAYS_IN_SEASON;
    if (b <= x0) continue;
    const xa = sx(a), xb = sx(b);
    if (k === 3) g += `<rect class="bk-winter" x="${xa}" y="${T - 4}" width="${xb - xa}" height="${H - T - B + 4}"/>`;
    if (a > x0) g += `<line class="bk-season-line" x1="${xa}" x2="${xa}" y1="${T - 4}" y2="${H - B}"/>`;
    g += `<text class="bk-season-name${k === 3 ? ' is-winter' : ''}" x="${(xa + xb) / 2}" y="${H - 5}" text-anchor="middle">${SEASON_NAMES[k]}</text>`;
  }
  const pts = hist.map(([dd, v]) => `${sx(dd).toFixed(1)},${sy(v).toFixed(1)}`).join(' ');
  const runsOut = out && out <= DAYS_IN_YEAR;
  const end = runsOut ? Math.max(today, out) : x1;
  const endV = runsOut ? 0 : Math.max(0, now - (now / Math.max(1, (out ?? 99) - today)) * (end - today));
  g += `<polygon class="bk-area" points="${sx(hist[0][0])},${sy(0)} ${pts} ${sx(end)},${sy(endV)} ${sx(end)},${sy(0)}"/>`;
  g += `<line class="bk-axis" x1="${L}" x2="${W - R}" y1="${sy(0)}" y2="${sy(0)}"/>`;
  g += `<text class="bk-ytick" x="${L - 4}" y="${sy(yMax) + 4}" text-anchor="end">${yMax}</text><text class="bk-ytick" x="${L - 4}" y="${sy(0) + 4}" text-anchor="end">0</text>`;
  g += `<polyline class="bk-hist" points="${pts}"/>`;
  g += `<line class="bk-proj" x1="${sx(today)}" y1="${sy(now)}" x2="${sx(end)}" y2="${sy(endV)}"/>`;
  const tx = sx(today);
  g += `<line class="bk-today" x1="${tx}" x2="${tx}" y1="${T - 4}" y2="${sy(0)}"/><text class="bk-today-text" x="${tx + 4}" y="${T + 9}">TODAY ${Math.round(now)}</text>`;
  if (runsOut) {
    g += `<line class="bk-hunger" x1="${sx(out)}" y1="${sy(0)}" x2="${sx(x1)}" y2="${sy(0)}"/>`;
    if (sx(x1) - sx(out) > 110) g += `<text class="bk-hunger-text" x="${(sx(out) + sx(x1)) / 2}" y="${sy(0) - 8}" text-anchor="middle">HUNGER TO THE THAW</text>`;
    const fx = sx(out);
    const text = `${label} RUNS OUT DAY ${out}`;
    const fw = text.length * 7.7 + 18;
    const rx = fx + fw > W - R ? fx - fw : fx;
    g += `<line class="bk-flag-pole" x1="${fx}" x2="${fx}" y1="${sy(0) + 2}" y2="2"/>
      <rect class="bk-flag" x="${rx}" y="2" width="${fw}" height="24" rx="2"/>
      <text class="bk-flag-text" x="${rx + fw / 2}" y="20" text-anchor="middle">${ink(text)}</text>
      <circle class="bk-flag-dot" cx="${fx}" cy="${sy(0)}" r="4.5"/>`;
  } else {
    const text = `${label} LASTS TO THE THAW`;
    const fw = text.length * 7.7 + 18;
    g += `<rect class="bk-flag is-safe" x="${W - R - fw}" y="2" width="${fw}" height="24" rx="2"/>
      <text class="bk-flag-text" x="${W - R - fw / 2}" y="20" text-anchor="middle">${ink(text)}</text>`;
  }
  const aside = foodLine?.text ? ink(String(foodLine.text).toUpperCase()) : `${Math.round(now)} IN STORE`;
  return `<section class="bk-stores">${sectionHead('STORES TO THE THAW', aside, foodLine?.tone === 'bad' ? 'is-bad' : '')}
    <svg class="bk-chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg></section>`;
}

// ---- THE BECK TODAY: 24 hours at the well and at Netherby
function hourRow(game, label, hours) {
  const stained = hours.filter((h) => h && h !== 'clear').length;
  const cells = hours.map((h, i) => `<i style="background:${beckColour(game, h)}" title="${i}:00 ${ink(h)}"></i>`).join('');
  return `<div class="bk-hours"><span class="bk-hl">${label}</span><div class="bk-cells">${cells}</div>
    <b class="${stained ? 'bk-stained' : 'bk-clear'}">${stained ? `${stained}h` : 'CLEAR'}</b></div>`;
}

function clearVsStainedRow(label, clear, stain) {
  const total = Math.max(1, clear + stain);
  return `<div class="bk-hours"><span class="bk-hl">${label}</span>
    <div class="bk-split"><i class="bk-split-clear" style="width:${(clear / total) * 100}%">CLEAR ${clear}h</i><i class="bk-split-stain" style="width:${(stain / total) * 100}%">${stain ? `${stain}h` : ''}</i></div>
    <b class="${stain ? 'bk-stained' : 'bk-clear'}">${stain ? `${stain}h` : 'CLEAR'}</b></div>`;
}

function beckToday(game, d) {
  const well = Array.isArray(d.wellHours) && d.wellHours.length ? d.wellHours : null;
  const neth = Array.isArray(d.netherbyHours) && d.netherbyHours.length ? d.netherbyHours : null;
  const rows = well
    ? hourRow(game, 'WELL', well) + (neth ? hourRow(game, 'NETHERBY', neth) : '')
    : clearVsStainedRow('WELL', d.clearHours ?? 0, d.stainHours ?? 0);
  const ticks = well
    ? `<div class="bk-hour-ticks"><span style="left:0%">0</span><span style="left:25%">6</span><span style="left:50%">NOON</span><span style="left:75%">18</span></div>`
    : '';
  const colours = new Set([...(well ?? []), ...(neth ?? [])].filter((h) => h && h !== 'clear'));
  const key = [...colours].slice(0, 4).map((c) => `<span><i style="background:${beckColour(game, c)}"></i>${ink(c.toUpperCase())}</span>`).join('');
  return `<section class="bk-beck">${sectionHead('THE BECK TODAY · HOURS STAINED', key ? `<span class="bk-key">${key}</span>` : '')}${rows}${ticks}</section>`;
}

// ---- MADE TODAY: the bolts as big chips, the rest of the day's making and using in one line
function madeToday(game, d) {
  const made = Object.entries(d.made ?? {}).filter(([, n]) => n > 0).sort(byBoltsThenPrice(game));
  const bolts = made.filter(([id]) => isBolt(game, id));
  const other = made.filter(([id]) => !isBolt(game, id)).slice(0, 3);
  const used = Object.entries(d.used ?? {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const chips = bolts.slice(0, 5).map(([id, n]) => `<span class="bk-made-chip">${goodSwatch(game, id, true)}<b>+${n}</b></span>`).join('');
  const boltsN = bolts.reduce((t, [, n]) => t + n, 0);
  const otherLine = other.map(([id, n]) => `${ink(shortGoodName(game, id).toUpperCase())} +${Math.round(n * 10) / 10}`).join(' · ');
  const usedLine = used.map(([id, n]) => `${ink(shortGoodName(game, id).toUpperCase())} −${Math.round(n * 10) / 10}`).join(' · ');
  return `<section class="bk-made-today">${sectionHead('MADE TODAY', boltsN ? `${boltsN} BOLTS` : '')}
    <div class="bk-made-row">${chips || '<span class="bk-nil">No bolts today.</span>'}</div>
    <p class="bk-made-line">${otherLine ? `<span class="is-made">${otherLine}</span>` : ''}${usedLine ? `<span class="is-used">USED ${usedLine}</span>` : ''}</p></section>`;
}

// ---- right-hand column: coin, what was sold, what comes due
function coinWeek(game, days) {
  const recent = days.slice(-7);
  const today = recent[recent.length - 1];
  const vals = recent.map((d) => d.coin ?? 0);
  const week = vals.reduce((a, b) => a + b, 0);
  const W = 252, H = 92, T = 16, B = 16;
  const hi = Math.max(1, ...vals.map((v) => Math.abs(v)));
  const neg = vals.some((v) => v < 0);
  const base = neg ? T + (H - T - B) * 0.75 : H - B;
  const span = neg ? (H - T - B) * 0.75 : H - T - B;
  const slot = W / 7;
  const bars = recent.map((d, i) => {
    const v = d.coin ?? 0;
    const h = Math.max(2, (Math.abs(v) / hi) * span);
    const x = i * slot + slot * 0.14;
    const w = slot * 0.72;
    const y = v >= 0 ? base - h : base;
    const isToday = i === recent.length - 1;
    return `<rect class="bk-coinbar${isToday ? ' is-today' : ''}${v < 0 ? ' is-neg' : ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>
      ${v < 0 ? '' : `<text class="bk-bar-v${isToday ? ' is-today' : ''}" x="${x + w / 2}" y="${y - 3}" text-anchor="middle">${signed(v)}</text>`}
      <text class="bk-bar-d${isToday ? ' is-today' : ''}" x="${x + w / 2}" y="${H - 2}" text-anchor="middle">D${d.day}</text>`;
  }).join('');
  return `<section class="bk-coin-week">${sectionHead('COIN TODAY', `WEEK ${signed(week)}`)}
    <div class="bk-coin-big"><b class="${(today?.coin ?? 0) < 0 ? 'bk-neg' : ''}">${signed(today?.coin ?? 0)}</b><em>${Math.round(game.state.goods?.coin ?? 0)} IN THE CHEST</em></div>
    <svg class="bk-chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><line class="bk-axis" x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}</svg></section>`;
}

function soldToday(game, d) {
  const GOODS = game.data?.GOODS ?? {};
  const sold = Object.entries(d.sold ?? {}).filter(([, n]) => n > 0).sort(byBoltsThenPrice(game)).slice(0, 3);
  if (!sold.length) return '';
  return `<section class="bk-sold">${sectionHead('SOLD AT THE STAITHE')}<ul>${sold.map(([id, n]) =>
    `<li>${goodSwatch(game, id, true)}<span>${n} × ${ink(shortGoodName(game, id).toUpperCase())}</span><em class="bk-coin">+${Math.round(n * (GOODS[id]?.price ?? 0))}</em></li>`).join('')}</ul></section>`;
}

function comesDue(game, today) {
  const debts = [...(game.state.debts ?? [])].sort((a, b) => a.day - b.day);
  if (!debts.length) return `<section class="bk-due">${sectionHead('COMES DUE')}<p class="bk-nil">Nothing is owed.</p></section>`;
  const rows = debts.slice(0, 3).map((d) => {
    const left = d.day - today;
    return `<li class="${left <= 3 ? 'is-near' : ''}"><b class="bk-date"><small>DAY</small>${d.day}</b><span>${ink(d.text)}</span></li>`;
  }).join('');
  return `<section class="bk-due">${sectionHead('COMES DUE', `${debts.length} OWED`)}<ul>${rows}</ul></section>`;
}

// The day's notes, printed only when the side column has room for them.
function notesOfTheDay(game, d) {
  const soldRows = Math.min(3, Object.values(d.sold ?? {}).filter((n) => n > 0).length);
  const dueRows = Math.max(1, Math.min(3, (game.state.debts ?? []).length));
  // the column is about 400 px: coin ~160, each sold row 23, each debt row 35, a head ~26
  const used = 160 + (soldRows ? 26 + soldRows * 23 : 0) + 26 + dueRows * 35;
  const room = Math.floor((400 - used - 26) / 32);
  const notes = (d.notes ?? []).slice(0, Math.max(0, Math.min(2, room)));
  if (!notes.length) return '';
  return `<section class="bk-notes">${sectionHead('NOTES OF THE DAY')}<ul>${notes.map((n) => `<li>${ink(n)}</li>`).join('')}</ul></section>`;
}

export function refresh(game) {
  if (!sheet) return;
  const s = game.state;
  const days = s.ledger?.days ?? [];
  const d = days[days.length - 1];
  const today = d?.day ?? s.time?.day ?? 1;
  const { season, dayOfSeason } = seasonOfDay(today);
  const title = d
    ? `DAY ${today} ENDS · ${SEASON_NAMES[season]} ${dayOfSeason}/${DAYS_IN_SEASON}`
    : `DAY ${today} · ${SEASON_NAMES[season]} ${dayOfSeason}/${DAYS_IN_SEASON}`;
  let body;
  if (!d) {
    body = `<div class="bk-empty"><b>THE LEDGER IS STILL CLEAN</b><span>The first day has not closed. Its page is written at dusk.</span></div>`;
  } else {
    body = `<div class="bk-ledger-grid">
      <div class="bk-ledger-main">${storesToTheThaw(game, days, today)}${beckToday(game, d)}${madeToday(game, d)}</div>
      <div class="bk-ledger-side">${coinWeek(game, days)}${soldToday(game, d)}${comesDue(game, today)}${notesOfTheDay(game, d)}</div>
    </div>`;
  }
  sheet.innerHTML = bookPage({ panel: 'ledger', kicker: 'THE DAY-CLOSE LEDGER', title, body, big: true });
}
