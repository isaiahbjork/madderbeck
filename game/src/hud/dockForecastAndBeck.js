// The dock beside the map: the forecast's headline, the beck drawn source to Netherby with every
// work on its bank, what is running out, the choice on the table (or what comes due), and the books.
import { make, setText, setClass, setStyle, setHtml, setTone, setShown, caps } from './writeOnlyWhatChanged.js';
import { waterColour } from '../art/kit.js';

const RIBBON_H = 92;           // px, the beck strip's height (matches .dk-plot in hud.css)
const RIBBON_END = 7;          // px kept clear at each rounded end
const LABEL_H = 9;             // px a ribbon label needs
const MAX_LINES = 5;
const MIN_LINES = 2;           // the forecast gives up lines (down to this) so the choice always fits
const NEEDS = [['food', 'FOOD'], ['water', 'WATER'], ['rest', 'REST'], ['warmth', 'WARMTH'], ['cheer', 'CHEER']];
const MAX_OPTIONS = 3;
const KIND_RANK = { well: 0, vat: 1, weir: 2, brew: 2, mill: 2, pond: 3, reed: 3, staithe: 3 };
const TONE_RANK = { bad: 0, warn: 1, good: 2 };
const DYE_WORDS = /\b(clear|red|blue|yellow|purple|green|orange|marigold|mud|muck)\b/gi;
const BOOKS = [
  { panel: 'ledger', label: 'LEDGER', key: 'L' },
  { panel: 'chains', label: "DYER'S BOOK", key: 'C' },
  { panel: 'folk', label: 'FOLK', key: 'F' },
  { panel: 'charter', label: 'CHARTER', key: 'H' },
];

let ui = null;

const escapeText = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// "WOAD VAT → purple" -> the work's name in bold, the rest lighter, a dye word in its own colour.
function labelHtml(text) {
  const t = escapeText(text);
  const cut = t.search(/ (·|→|-&gt;) /);
  const name = cut < 0 ? t : t.slice(0, cut);
  const rest = cut < 0 ? '' : t.slice(cut);
  const tinted = rest.replace(DYE_WORDS, (w) => `<em class="dye-${w.toLowerCase() === 'marigold' ? 'orange' : w.toLowerCase()}">${w}</em>`);
  return `<b>${name}</b>${tinted ? `<span>${tinted}</span>` : ''}`;
}

function netherbyTone(nb) {
  const p = nb?.patience ?? 1;
  return p < 0.35 ? 'bad' : p < 0.6 ? 'warn' : 'good';
}

export function mount(root, game) {
  root.classList.add('hud-dock');
  root.textContent = '';

  // a. the headline
  const head = make('section', 'dk-head', root);
  const headText = make('div', 'dk-head-text', head);
  const headSub = make('div', 'dk-head-sub', head);

  // b. the beck, source to Netherby
  const beck = make('section', 'dk-beck', root);
  const bt = make('div', 'dk-title', beck);
  make('b', '', bt, 'THE BECK');
  make('span', '', bt, 'SOURCE TO NETHERBY');
  const plot = make('div', 'dk-plot', beck);
  const ticks = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ticks.setAttribute('class', 'dk-ticks');
  ticks.setAttribute('width', '140');
  ticks.setAttribute('height', String(RIBBON_H));
  plot.appendChild(ticks);
  const ribbon = make('div', 'dk-ribbon', plot);
  make('i', 'dk-sheen', ribbon);
  const stations = make('div', 'dk-stations', plot);
  const labels = make('div', 'dk-labels', plot);

  // b2. the folk: what the whole colony needs, on average, five needs that pull against each other
  const folkBox = make('section', 'dk-folk', root);
  const fot = make('div', 'dk-title', folkBox);
  const folkCount = make('b', '', fot);
  const folkSick = make('span', 'dk-sick', fot);
  const needGrid = make('div', 'dk-needs', folkBox);
  const needs = NEEDS.map(([key, label]) => {
    const cell = make('div', 'dk-need', needGrid);
    const top = make('div', 'dk-line-top', cell);
    make('b', 'dk-need-label', top, label);
    const pct = make('span', 'dk-need-pct', top);
    const fill = make('b', '', make('i', 'dk-bar', cell));
    return { key, cell, pct, fill };
  });

  // c. forecast lines
  const fc = make('section', 'dk-lines', root);
  const ft = make('div', 'dk-title', fc);
  make('b', '', ft, 'FORECAST');
  make('span', '', ft, 'AT THIS RATE');
  const lines = [];
  for (let i = 0; i < MAX_LINES; i++) {
    const row = make('div', 'dk-line', fc);
    const top = make('div', 'dk-line-top', row);
    const label = make('b', 'dk-line-label', top);
    const text = make('span', 'dk-line-text', top);
    const track = make('i', 'dk-bar', row);
    const fill = make('b', '', track);
    lines.push({ row, label, text, fill });
  }

  // d. the dilemma, or what comes due
  const choice = make('section', 'dk-choice', root);
  const dl = make('div', 'dk-dilemma', choice);
  const dlKick = make('div', 'dl-kick', dl);
  make('span', 'dl-flag', dlKick, 'A CHOICE');
  const dlWho = make('span', 'dl-who', dlKick);
  const dlTitle = make('div', 'dl-title', dl);
  const dlBody = make('div', 'dl-body', dl);
  const options = [];
  for (let i = 0; i < MAX_OPTIONS; i++) {
    const b = make('button', 'dl-opt', dl);
    const top = make('div', 'dl-opt-top', b);
    const label = make('div', 'dl-opt-label', top);
    const now = make('div', 'dl-now', top);
    const later = make('div', 'dl-later', b);
    b.addEventListener('click', () => game.act?.answerDilemma?.(i));
    options.push({ b, label, now, later });
  }
  const due = make('div', 'dk-due', choice);
  const dt = make('div', 'dk-title', due);
  make('b', '', dt, 'COMES DUE');
  make('span', '', dt, 'PROMISES MADE');
  const dueRows = [];
  for (let i = 0; i < 3; i++) {
    const row = make('div', 'dk-due-row', due);
    dueRows.push({ row, day: make('b', 'dk-due-day', row), text: make('span', 'dk-due-text', row) });
  }
  const dueNone = make('div', 'dk-due-none', due, 'Nothing owed. Nothing promised.');
  // with no choice on the table there is room to show who still trusts Madderbeck's water
  const stand = make('div', 'dk-stand', due);
  const sTitle = make('div', 'dk-title', stand);
  make('b', '', sTitle, 'STANDING');
  make('span', '', sTitle, 'WHO TRUSTS YOUR WATER');
  const standRows = [['patience', 'NETHERBY'], ['repute', 'CLOTH BUYERS']].map(([key, label]) => {
    const row = make('div', 'dk-line', stand);
    const top = make('div', 'dk-line-top', row);
    make('b', 'dk-line-label', top, label);
    const text = make('span', 'dk-line-text', top);
    const fill = make('b', '', make('i', 'dk-bar', row));
    return { key, row, text, fill };
  });

  // e. the books
  const tabs = make('nav', 'dk-tabs', root);
  for (const bk of BOOKS) {
    const b = make('button', 'dk-tab', tabs);
    make('b', '', b, bk.label);
    make('kbd', '', b, bk.key);
    b.addEventListener('click', () => game.act?.openPanel?.(bk.panel));
    bk.el = b;
  }

  ui = { head, headText, headSub, ribbon, ticks, stations, labels, labelSig: '', ribbonSig: '',
    folkCount, folkSick, needs, lines, shownLines: MAX_LINES, fitSig: '', choice, stand,
    dl, dlWho, dlTitle, dlBody, options, dlId: null, due, dueRows, dueNone, standRows, tabs };
  document.fonts?.ready?.then(() => { if (ui) ui.fitSig = ''; });
  refresh(game);
}

const needTone = (v) => (v < 0.3 ? 'bad' : v < 0.55 ? 'warn' : 'good');

// The colony's needs: each one the average over every living dyer.
function showTheFolk(s) {
  const folk = s.folk || [];
  const sick = s.pop?.sick ?? folk.filter((f) => f.sick).length;
  setText(ui.folkCount, `THE FOLK · ${folk.length}`);
  setText(ui.folkSick, `${sick} SICK`);
  setClass(ui.folkSick, 'is-bad', sick > 0);
  for (const n of ui.needs) {
    let sum = 0, k = 0;
    for (const f of folk) { const v = f.needs?.[n.key]; if (v != null) { sum += v; k++; } }
    const v = k ? Math.max(0, Math.min(1, sum / k)) : 1;
    const pct = Math.round(v * 100);
    setText(n.pct, `${pct}%`);
    setTone(n.cell, needTone(v));
    setStyle(n.fill, 'width', `${pct}%`);
  }
}

// When the choice on the table is long, the forecast gives up its last lines, then the choice its body,
// so nothing is ever cut off. Runs only when what is shown changes shape.
function fitTheChoice(s) {
  const dm = s.dilemma;
  const nLines = Math.min(MAX_LINES, (s.forecast?.lines || []).length);
  const sig = `${dm?.id || ''}|${dm?.options?.length || 0}|${(dm?.options || []).map((o) => o.later + o.now).join('')}|${nLines}|${s.forecast?.headline?.text}|${s.forecast?.headline?.sub}|${(s.debts || []).length}`;
  if (sig === ui.fitSig) return;
  ui.fitSig = sig;
  const ch = ui.choice;
  const over = () => ch.scrollHeight > ch.clientHeight + 0.5;
  setClass(ui.dl, 'no-body', false);
  let k = nLines;
  showLines(s, k);
  setShown(ui.stand, true);
  if (!dm && over()) setShown(ui.stand, false);
  while (over() && k > MIN_LINES) showLines(s, --k);
  if (over() && dm) setClass(ui.dl, 'no-body', true);
}

function showLines(s, k) {
  ui.shownLines = k;
  const list = (s.forecast?.lines || []).slice(0, k);
  ui.lines.forEach((ln, i) => setShown(ln.row, !!list[i]));
}

function sampleY(i, n) {
  if (n <= 1) return RIBBON_H / 2;
  return RIBBON_END + (i / (n - 1)) * (RIBBON_H - RIBBON_END * 2);
}

function paintTheRibbon(beck) {
  const n = beck.length;
  if (!n) return;
  const stops = [];
  const step = n > 60 ? Math.ceil(n / 60) : 1;
  for (let i = 0; i < n; i += step) {
    const pct = (sampleY(i, n) / RIBBON_H) * 100;
    stops.push(`${waterColour(beck[i].c || {})} ${pct.toFixed(1)}%`);
  }
  if ((n - 1) % step) stops.push(`${waterColour(beck[n - 1].c || {})} ${((sampleY(n - 1, n) / RIBBON_H) * 100).toFixed(1)}%`);
  const sig = stops.join(',');
  if (sig !== ui.ribbonSig) {
    ui.ribbonSig = sig;
    ui.ribbon.style.background = `linear-gradient(to bottom, ${sig})`;
  }
}

// The marks along the beck, laid out so no two labels ever touch; the least important give way.
function labelTheBeck(beck, netherby) {
  const n = beck.length;
  const marks = [];
  beck.forEach((s, i) => (s.marks || []).forEach((m) => marks.push({ i, kind: m.kind, text: m.label || caps(m.kind), tone: m.tone || '' })));
  if (n > 1 && !(beck[0].marks || []).length) marks.push({ i: 0, kind: 'source', text: 'SOURCE', tone: '', rank: 99 });
  const hasNetherby = marks.some((m) => /NETHERBY/i.test(m.text));
  if (!hasNetherby) {
    const nt = netherby?.text ? `NETHERBY · ${netherby.text}` : 'NETHERBY';
    marks.push({ i: Math.max(0, n - 1), kind: 'village', text: nt, tone: netherbyTone(netherby), rank: -1 });
  }
  const sig = n + '|' + marks.map((m) => `${m.i}:${m.text}:${m.tone}`).join('|');
  if (sig === ui.labelSig) return;
  ui.labelSig = sig;

  for (const m of marks) {
    if (m.rank == null) m.rank = (TONE_RANK[m.tone] ?? 2) * 10 + (KIND_RANK[m.kind] ?? 4);
    m.y = sampleY(m.i, n);
  }
  const ordered = [...marks].sort((a, b) => a.rank - b.rank || a.i - b.i);
  const placed = [];
  const lo = LABEL_H / 2, hi = RIBBON_H - LABEL_H / 2;
  for (const m of ordered) {
    let spot = null;
    for (const d of [0, 2, -2, 4, -4, 6, -6]) {
      const y = Math.max(lo, Math.min(hi, m.y + d));
      if (placed.every((p) => Math.abs(p.ly - y) >= LABEL_H)) { spot = y; break; }
    }
    if (spot == null) continue;
    m.ly = spot;
    placed.push(m);
  }
  placed.sort((a, b) => a.ly - b.ly);

  ui.labels.textContent = '';
  ui.stations.textContent = '';
  while (ui.ticks.firstChild) ui.ticks.removeChild(ui.ticks.firstChild);
  for (const m of placed) {
    const st = make('i', 'dk-station', ui.stations);
    st.style.top = `${m.y}px`;
    setTone(st, m.tone);
    const lab = make('div', 'dk-label', ui.labels);
    lab.style.top = `${m.ly}px`;
    lab.innerHTML = labelHtml(m.text);
    setTone(lab, m.tone);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', `M19.5 ${m.y.toFixed(1)}H23L27 ${m.ly.toFixed(1)}H30`);
    p.setAttribute('class', 'dk-tick tone-' + (m.tone || 'none'));
    ui.ticks.appendChild(p);
  }
}

export function refresh(game) {
  if (!ui) return;
  const s = game.state || {};
  const fc = s.forecast || {};

  // a
  const h = fc.headline || { tone: 'good', text: 'THE BECK RUNS CLEAR', sub: '' };
  setTone(ui.head, h.tone || 'good');
  setText(ui.headText, caps(h.text));
  setText(ui.headSub, h.sub || '');
  setShown(ui.headSub, !!h.sub);

  // b
  const beck = fc.beck || [];
  paintTheRibbon(beck);
  labelTheBeck(beck, s.netherby);

  // b2
  showTheFolk(s);

  // c
  const list = (fc.lines || []).slice(0, ui.shownLines);
  ui.lines.forEach((ln, i) => {
    const d = list[i];
    setShown(ln.row, !!d);
    if (!d) return;
    setText(ln.label, caps(d.label));
    setText(ln.text, d.text);
    setTone(ln.row, d.tone);
    setStyle(ln.fill, 'width', `${Math.round(Math.max(0, Math.min(1, d.value ?? 0)) * 100)}%`);
  });

  // d
  const dm = s.dilemma;
  setShown(ui.dl, !!dm);
  setShown(ui.due, !dm);
  if (dm) {
    if (ui.dlId !== dm.id) {
      ui.dlId = dm.id;
      setText(ui.dlWho, caps(dm.who));
      setText(ui.dlTitle, dm.title);
      setText(ui.dlBody, dm.body);
      setClass(ui.dl, 'is-crowded', (dm.options?.length || 0) > 2);
    }
    ui.options.forEach((o, i) => {
      const d = dm.options?.[i];
      setShown(o.b, !!d);
      if (!d) return;
      setText(o.label, caps(d.label));
      setTone(o.b, d.tone);
      setHtml(o.now, d.now ? `<b>NOW:</b> ${escapeText(d.now)}` : '');
      const later = String(d.later || '');
      const m = later.match(/^(LATER[^:]*:)\s*(.*)$/i);
      setHtml(o.later, later ? (m ? `<b>${escapeText(caps(m[1]))}</b> ${escapeText(m[2])}` : `<b>LATER:</b> ${escapeText(later)}`) : '');
    });
  } else {
    const today = s.time?.day ?? 0;
    const debts = [...(s.debts || [])].sort((a, b) => a.day - b.day).slice(0, 3);
    ui.dueRows.forEach((r, i) => {
      const d = debts[i];
      setShown(r.row, !!d);
      if (!d) return;
      setText(r.day, `DAY ${d.day}`);
      setText(r.text, d.text);
      setClass(r.row, 'is-soon', d.day - today <= 3);
    });
    setShown(ui.dueNone, debts.length === 0);
    for (const r of ui.standRows) {
      const v = r.key === 'patience' ? s.netherby?.patience : s.repute;
      setShown(r.row, v != null);
      if (v == null) continue;
      const word = r.key === 'patience' ? (s.netherby?.text || '') : v < 0.35 ? 'they doubt your colour' : v < 0.6 ? 'fair dealing' : 'they ask for you by name';
      setText(r.text, `${word} · ${Math.round(v * 100)}%`);
      setTone(r.row, v < 0.35 ? 'bad' : v < 0.6 ? 'warn' : 'good');
      setStyle(r.fill, 'width', `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`);
    }
  }

  fitTheChoice(s);
}
