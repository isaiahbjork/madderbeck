// How it ended: the last page of a run. Lost, it names what killed the colony and draws the whole
// failure arc as one wide day-by-day chart: the trouble rising, the deaths as red bars, a marker on
// the day the colony was first WARNED and another on the day it FAILED, so the player sees the days
// they had to act. Won, the same page is the Royal Warrant in purple and gold. Found it again with R.

import { makeSheet, ink, isBolt } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'over'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

function boltsSold(game) {
  const over = game.state.over ?? {};
  if (over.boltsSold != null) return over.boltsSold;
  if (over.bolts != null) return over.bolts;
  return (game.state.ledger?.days ?? []).reduce((t, d) =>
    t + Object.entries(d.sold ?? {}).reduce((u, [id, n]) => u + (isBolt(game, id) ? n : 0), 0), 0);
}

// What the chart's line measures, read from over.chartLabel or guessed from the title.
function troubleName(over) {
  if (over.chartLabel) return String(over.chartLabel).toUpperCase();
  const t = `${over.title ?? ''} ${over.cause ?? ''}`.toUpperCase();
  if (/COLD|FROZE|FROST|WINTER/.test(t)) return 'COLD IN THE HOMES';
  if (/BREAD|HUNGER|STARV|FOOD/.test(t)) return 'HUNGER';
  if (/NETHERBY/.test(t)) return "NETHERBY'S ANGER";
  return 'STAIN AT THE WELL';
}

// One point per day. Uses over.chart when the sim kept it; otherwise a curve that lies flat until the
// first warning and climbs to the end.
function dayByDay(over, lastDay, warnedDay) {
  const kept = Array.isArray(over.chart) ? over.chart.filter((p) => p && p.day != null) : [];
  if (kept.length >= 2) return kept.map((p) => ({ day: p.day, value: Math.max(0, Math.min(1, p.value ?? 0)), deaths: p.deaths ?? 0 }));
  const pts = [];
  const from = warnedDay ?? Math.max(1, lastDay - 6);
  for (let day = 1; day <= lastDay; day++) {
    const value = day < from ? 0.04 + 0.03 * (day % 2) : 0.22 + 0.78 * ((day - from) / Math.max(1, lastDay - from)) ** 1.3;
    pts.push({ day, value, deaths: 0 });
  }
  return pts;
}

function failureChart(over, won) {
  const timeline = over.timeline ?? [];
  const lastDay = over.days ?? timeline[timeline.length - 1]?.day ?? 1;
  const warnedDay = won ? null : (timeline.length ? Math.min(...timeline.map((t) => t.day)) : null);
  const pts = dayByDay(over, lastDay, warnedDay);
  const first = Math.min(1, pts[0]?.day ?? 1);
  const last = Math.max(lastDay, pts[pts.length - 1]?.day ?? lastDay);
  const W = 734, H = 212, L = 30, R = 12, T = 48, B = 24;
  const n = last - first + 1;
  const slot = (W - L - R) / n;
  const cx = (day) => L + (day - first + 0.5) * slot;
  const base = H - B;
  const ph = base - T;
  const sy = (v) => base - v * ph;
  const maxDeaths = Math.max(1, ...pts.map((p) => p.deaths));

  let out = '';
  // the days the colony had: from the first warning to the end
  if (warnedDay != null) {
    const xa = cx(warnedDay), xb = Math.min(W - R, cx(lastDay) + slot / 2);
    out += `<rect class="bk-fc-window" x="${xa}" y="${T - 4}" width="${xb - xa}" height="${base - T + 4}"/>`;
    const had = lastDay - warnedDay;
    if (xb - xa > 150 && had > 0) out += `<text class="bk-fc-window-t" x="${xa + 8}" y="${T + 18}">${had} DAYS TO ACT</text>`;
  }
  // gridlines at a quarter, half, three quarters
  for (const g of [0.5, 1]) out += `<line class="bk-fc-grid" x1="${L}" x2="${W - R}" y1="${sy(g)}" y2="${sy(g)}"/>`;
  // the trouble as an area
  const line = pts.map((p) => `${cx(p.day).toFixed(1)},${sy(p.value).toFixed(1)}`).join(' ');
  out += `<polygon class="bk-fc-area" points="${cx(pts[0].day)},${base} ${line} ${cx(pts[pts.length - 1].day)},${base}"/>`;
  out += `<polyline class="bk-fc-line" points="${line}"/>`;
  // a dot on the line for every day a warning was shown
  const warnDays = [...new Set(timeline.map((t) => t.day))];
  for (const d of warnDays) {
    const p = pts.find((q) => q.day === d);
    if (p && !won) out += `<circle class="bk-fc-dot" cx="${cx(d)}" cy="${sy(p.value)}" r="4"/>`;
  }
  // deaths as solid red bars from the floor, with the count on top
  for (const p of pts) {
    if (!p.deaths) continue;
    const h = Math.max(8, (p.deaths / maxDeaths) * ph * 0.5);
    const w = Math.min(22, slot * 0.62);
    out += `<rect class="bk-fc-death" x="${cx(p.day) - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="1.5"/>
      <text class="bk-fc-death-n" x="${cx(p.day)}" y="${base - h - 4}" text-anchor="middle">${p.deaths}</text>`;
  }
  out += `<line class="bk-fc-axis" x1="${L}" x2="${W - R}" y1="${base}" y2="${base}"/>`;
  // day labels along the floor
  const every = n <= 20 ? 1 : n <= 32 ? 2 : n <= 48 ? 4 : 8;
  for (let d = first; d <= last; d++) {
    const key = d === warnedDay || d === lastDay;
    if (!key && (d - first) % every !== 0) continue;
    out += `<text class="bk-fc-day${key ? ' is-key' : ''}" x="${cx(d)}" y="${H - 6}" text-anchor="middle">${d}</text>`;
  }
  // the two markers
  const markers = [];
  if (warnedDay != null) markers.push({ day: warnedDay, text: `WARNED DAY ${warnedDay}`, cls: 'is-warned' });
  markers.push({ day: lastDay, text: won ? `SEALED DAY ${lastDay}` : `FAILED DAY ${lastDay}`, cls: 'is-failed' });
  const boxW = (t) => t.length * 11.6 + 18;
  let failedLeft = W;
  for (const m of markers.slice().reverse()) {
    // the end marker stands at the close of its day, clear of that day's bar
    const x = m.cls === 'is-failed' ? Math.min(W - R, cx(m.day) + slot / 2) : cx(m.day);
    const bw = boxW(m.text);
    let bx = m.cls === 'is-failed' ? Math.min(x + 1.5, W) - bw : x - 1.5;
    if (m.cls === 'is-failed') { bx = Math.max(0, bx); failedLeft = bx; }
    else if (bx + bw > failedLeft - 6) bx = Math.max(0, x + 1.5 - bw);
    out += `<line class="bk-fc-mark ${m.cls}" x1="${x}" x2="${x}" y1="${4}" y2="${base}"/>
      <rect class="bk-fc-flag ${m.cls}" x="${bx}" y="2" width="${bw}" height="30" rx="2"/>
      <text class="bk-fc-flag-t ${m.cls}" x="${bx + bw / 2}" y="24" text-anchor="middle">${m.text}</text>`;
  }
  // the key, top left of the plot
  const keyX = L + 4;
  const anyDeaths = pts.some((p) => p.deaths);
  const key = `<g class="bk-fc-key"><line class="bk-fc-line" x1="${keyX}" x2="${keyX + 18}" y1="${T - 0}" y2="${T - 0}"/><text x="${keyX + 24}" y="${T + 4}">${ink(troubleName(over))}</text>
    ${anyDeaths ? `<rect class="bk-fc-death" x="${keyX + 160}" y="${T - 6}" width="10" height="12" rx="1"/><text x="${keyX + 176}" y="${T + 4}">DEATHS</text>` : ''}</g>`;
  return `<svg class="bk-fc" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-label="The failure, day by day">${out}${key}</svg>`;
}

function shortTimeline(over) {
  const items = (over.timeline ?? []).slice(-8);
  if (!items.length) return '<p class="bk-nil">No warnings were written down.</p>';
  return `<ol class="bk-tl-short">${items.map((t, i) =>
    `<li class="${i === items.length - 1 ? 'is-end' : ''}"><b>${ink(t.day)}</b><span>${ink(t.text)}</span></li>`).join('')}</ol>`;
}

function folkNumbers(game, over) {
  const pts = Array.isArray(over.chart) ? over.chart : [];
  const most = over.folkAtMost ?? Math.max(0, ...pts.map((p) => p.folk ?? 0));
  const left = over.folkLeft ?? game.state.folk?.length ?? 0;
  if (!most) return `<div class="bk-end-folk"><b>${left}</b><span>FOLK LEFT</span></div>`;
  return `<div class="bk-end-folk"><b>${most}<i>→</i>${left}</b><span>FOLK</span></div>`;
}

// A wash of dye bleeding down from the banner, red for a loss, purple for the warrant.
function dyeBleed(won) {
  return `<svg class="bk-bleed" viewBox="0 0 768 26" width="768" height="16" preserveAspectRatio="none" aria-hidden="true">
    <path class="${won ? 'bk-bleed-won' : 'bk-bleed-lost'}" d="M0 0 H768 V8 C 730 10, 716 24, 690 14 C 660 4, 640 12, 610 9 C 560 5, 548 22, 512 18 C 470 13, 450 6, 410 10 C 380 13, 372 25, 344 20 C 300 12, 280 6, 240 9 C 200 12, 192 21, 160 16 C 120 10, 100 5, 70 10 C 44 14, 30 22, 0 12 Z"/>
  </svg>`;
}

export function refresh(game) {
  if (!sheet) return;
  const over = game.state.over;
  if (!over) return;
  const won = !!over.won;
  const days = over.days ?? game.state.time?.day ?? 0;
  const title = over.title ?? (won ? 'THE ROYAL WARRANT' : 'MADDERBECK FAILED');
  const score = Math.round(over.score ?? 0).toLocaleString('en-GB');
  const crown = won ? `<svg class="bk-end-crown" viewBox="0 0 48 28" width="34" height="20" aria-hidden="true"><path d="M4 24 L2 6 L14 14 L24 2 L34 14 L46 6 L44 24 Z"/><rect x="4" y="24" width="40" height="3"/></svg>` : '';
  sheet.innerHTML = `<div class="bk-end ${won ? 'is-won' : 'is-lost'}">
    <div class="bk-end-banner">
      <h1 class="bk-end-title">${crown}${ink(String(title).toUpperCase())}</h1>
      <p class="bk-end-cause">${ink(over.cause ?? '')}</p>
    </div>
    ${dyeBleed(won)}
    <div class="bk-end-chart">${failureChart(over, won)}</div>
    <div class="bk-end-foot">
      <div class="bk-end-nums">
        ${folkNumbers(game, over)}
        <div class="bk-end-small"><span><b>${days}</b> DAYS</span><span><b>${boltsSold(game)}</b> BOLTS SOLD</span><span><b>${score}</b> SCORE</span></div>
      </div>
      <div class="bk-end-list">
        <h2 class="bk-end-h">${won ? 'HOW THE WARRANT WAS WON' : 'YOU COULD SEE IT COMING'}</h2>
        ${shortTimeline(over)}
      </div>
      <button class="bk-again" data-bk-restart="1">FOUND IT<br>AGAIN <kbd>R</kbd></button>
    </div>
  </div>`;
}
