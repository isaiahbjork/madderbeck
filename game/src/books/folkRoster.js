// The roster of the folk: one line per dyer with their trade, what they are doing, the five needs
// that pull against each other, their mood, their traits, and a red cross when they are sick.

import { bookPage, makeSheet, ink } from './pageOfTheBook.js';

let sheet = null;

export function mount(root) { sheet = makeSheet(root, 'folk'); }
export function show(on) { if (sheet) sheet.style.display = on ? 'block' : 'none'; }

const NEEDS = [
  { id: 'food', label: 'FOOD' },
  { id: 'water', label: 'WATER' },
  { id: 'rest', label: 'REST' },
  { id: 'warmth', label: 'WARMTH' },
  { id: 'cheer', label: 'CHEER' },
];

function level(v) {
  return v < 0.25 ? 'is-low' : v < 0.5 ? 'is-mid' : 'is-ok';
}

function moodWord(m) {
  return m >= 0.75 ? 'CONTENT' : m >= 0.5 ? 'STEADY' : m >= 0.3 ? 'SOUR' : 'AT ODDS';
}

function needBar(v) {
  const p = Math.max(0, Math.min(1, v ?? 0));
  return `<span class="bk-need ${level(p)}"><i style="width:${Math.round(p * 100)}%"></i></span>`;
}

function face(f) {
  const tunic = f.look?.tunic ?? 'var(--ink-soft)';
  const hair = f.look?.hair ?? 'var(--ink-2)';
  return `<svg class="bk-face" viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">
    <circle cx="11" cy="11" r="10.2" style="fill:${tunic}" class="bk-face-ring"/>
    <circle cx="11" cy="10" r="5.4" class="bk-face-skin skin-${f.look?.skin ?? 1}"/>
    <path d="M5.6 9.4 Q11 2.4 16.4 9.4 Q11 6.6 5.6 9.4 Z" style="fill:${hair}"/>
  </svg>`;
}

function sickCross() {
  return `<svg class="bk-sick" viewBox="0 0 14 14" width="14" height="14" aria-label="sick"><path d="M5 1 H9 V5 H13 V9 H9 V13 H5 V9 H1 V5 H5 Z"/></svg>`;
}

function folkRow(game, f, traitName) {
  const needs = f.needs ?? {};
  const traits = (f.traits ?? []).slice(0, 2).map((t) => `<span class="bk-trait">${ink(traitName(t))}</span>`).join('');
  const mood = f.mood ?? 0.5;
  const lowest = NEEDS.reduce((lo, n) => ((needs[n.id] ?? 1) < (needs[lo.id] ?? 1) ? n : lo), NEEDS[0]);
  const want = (needs[lowest.id] ?? 1) < 0.25 ? `<em class="bk-wants">WANTS ${lowest.label}</em>` : '';
  return `<tr class="${f.sick ? 'is-sick' : ''}">
    <td class="bk-who">${face(f)}<span><b>${ink(f.name)}</b><small>${ink((f.trade ?? '').toUpperCase())}</small></span>${f.sick ? sickCross() : ''}</td>
    <td class="bk-task">${ink((f.sick ? 'ABED, SICK' : f.task ?? 'IDLE').toUpperCase())}${want}</td>
    ${NEEDS.map((n) => `<td class="bk-need-cell">${needBar(needs[n.id])}</td>`).join('')}
    <td class="bk-mood ${level(mood)}"><b>${Math.round(mood * 100)}</b><small>${moodWord(mood)}</small></td>
    <td class="bk-traits">${traits}</td>
  </tr>`;
}

export function refresh(game) {
  if (!sheet) return;
  const s = game.state;
  const folk = s.folk ?? [];
  const traitsById = new Map((game.data?.almanac?.traits ?? []).map((t) => [t.id, t.name]));
  const traitName = (id) => traitsById.get(id) ?? String(id).replace(/[-_]/g, ' ');
  const beds = s.pop?.beds ?? 0;
  const sick = s.pop?.sick ?? folk.filter((f) => f.sick).length;
  const avgMood = folk.length ? folk.reduce((t, f) => t + (f.mood ?? 0.5), 0) / folk.length : 0;
  const hungry = folk.filter((f) => (f.needs?.food ?? 1) < 0.25).length;
  const cold = folk.filter((f) => (f.needs?.warmth ?? 1) < 0.25).length;
  const stats = `<div class="bk-folk-stats">
    <span class="${beds < folk.length ? 'is-bad' : ''}"><b>${beds}</b>BEDS FOR ${folk.length}</span>
    <span class="${sick ? 'is-bad' : ''}"><b>${sick}</b>SICK</span>
    <span class="${hungry ? 'is-bad' : ''}"><b>${hungry}</b>HUNGRY</span>
    <span class="${cold ? 'is-bad' : ''}"><b>${cold}</b>COLD</span>
    <span class="${level(avgMood)}"><b>${Math.round(avgMood * 100)}</b>MOOD</span>
  </div>`;
  const rows = folk.slice(0, 14).map((f) => folkRow(game, f, traitName)).join('');
  const body = `${stats}<table class="bk-roster">
    <thead><tr><th>NAME AND TRADE</th><th>DOING NOW</th>${NEEDS.map((n) => `<th class="bk-need-h">${n.label}</th>`).join('')}<th>MOOD</th><th>TRAITS</th></tr></thead>
    <tbody>${rows || `<tr><td colspan="9" class="bk-nil">No one lives here yet.</td></tr>`}</tbody></table>`;
  sheet.innerHTML = bookPage({ panel: 'folk', kicker: 'THE ROSTER', title: `THE FOLK OF MADDERBECK · ${folk.length}`, body });
}
