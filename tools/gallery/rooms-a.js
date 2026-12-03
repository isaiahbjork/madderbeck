// Test bench for the rooms-a buildings: draws all thirteen on meadow with fake building records,
// at scale 3 (detail) and at scale 1.5 (the cover scale), animating env.t. Labels show draw time.
import { P } from '../../game/src/art/kit.js';
import { BUILDING } from '../../game/src/data/buildings.js';
import { draw as cot } from '../../game/src/buildings/cot.js';
import { draw as rowhouse } from '../../game/src/buildings/rowhouse.js';
import { draw as hearthhall } from '../../game/src/buildings/hearthhall.js';
import { draw as bathhouse } from '../../game/src/buildings/bathhouse.js';
import { draw as infirmary } from '../../game/src/buildings/infirmary.js';
import { draw as bakehouse } from '../../game/src/buildings/bakehouse.js';
import { draw as fishweir } from '../../game/src/buildings/fishweir.js';
import { draw as brewhouse } from '../../game/src/buildings/brewhouse.js';
import { draw as sheepfold } from '../../game/src/buildings/sheepfold.js';
import { draw as larder } from '../../game/src/buildings/larder.js';
import { draw as well } from '../../game/src/buildings/well.js';
import { draw as cistern } from '../../game/src/buildings/cistern.js';
import { draw as settlingpond } from '../../game/src/buildings/settlingpond.js';

const DRAW = { cot, rowhouse, hearthhall, bathhouse, infirmary, bakehouse, fishweir, brewhouse, sheepfold, larder, well, cistern, settlingpond };
const FIRST = ['cot', 'rowhouse', 'hearthhall', 'bathhouse', 'infirmary', 'bakehouse', 'fishweir', 'brewhouse', 'sheepfold'];
const LAST = ['larder', 'well', 'cistern', 'settlingpond'];
const WATER = { bathhouse: { M: 0.08 }, settlingpond: { R: 0.7 } };

function item(id, o = {}, env = {}, label) {
  const def = BUILDING[id];
  const b = { uid: id, id, def, x: 0, y: 0, w: def.w, h: def.h, built: 1, active: true, work: 0.5, crew: [],
    water: WATER[id] || { R: 0, B: 0, Y: 0, M: 0 }, makes: null, crop: null, drying: [], fill: 0.75, flag: null, ...o };
  return { id, b, env: { season: 1, hour: 11, night: 0, ...env }, label: label || def.name, ms: 0, n: 0, warm: 0 };
}

function layout(rows, s, y0, gap, labelH) {
  const out = [];
  let y = y0;
  for (const row of rows) {
    let x = 6, rh = 0;
    for (const it of row) {
      it.x = x; it.y = y; it.s = s;
      x += it.b.w * 16 * s + gap;
      rh = Math.max(rh, it.b.h * 16 * s);
    }
    out.push(...row);
    y += rh + labelH;
  }
  return out;
}

const WINTER_NIGHT = { season: 3, hour: 22, night: 0.85 };
const bigRows = [
  ['cot', 'rowhouse', 'hearthhall', 'bathhouse', 'infirmary'].map((id) => item(id)),
  ['bakehouse', 'fishweir', 'brewhouse', 'sheepfold', 'larder'].map((id) => item(id)),
  [item('well'), item('cistern'), item('settlingpond'),
    item('well', { water: { R: 0.55, B: 0.5 } }, {}, 'Well, purple beck'),
    item('fishweir', { water: { R: 0.6 }, flag: 'tainted' }, {}, 'Weir, tainted'),
    item('cistern', { fill: 0.12, active: false }, {}, 'Cistern, low')],
];
const smallRows = [
  FIRST.map((id) => item(id)),
  FIRST.map((id) => item(id, {}, WINTER_NIGHT)),
  [...LAST.map((id) => item(id)), ...LAST.map((id) => item(id, {}, WINTER_NIGHT))],
  FIRST.map((id) => item(id, { active: false, ...(id === 'fishweir' ? { flag: 'tainted', water: { B: 0.6 } } : {}) }, { season: 0 })),
  [item('larder', { fill: 0.15, active: false }, { season: 2 }), item('well', { water: { R: 0.7 }, active: false }, { season: 2 }),
    item('well', { water: { B: 0.7 } }, { season: 2 }), item('well', { water: { Y: 0.6, B: 0.4 } }, { season: 2 }),
    item('cistern', { fill: 0.05, active: false }, { season: 2 }), item('settlingpond', { water: { B: 0.6 }, fill: 0.4, active: false }, { season: 2 }),
    item('settlingpond', { water: { R: 0.5, B: 0.5 } }, { season: 2 })],
];

const view = new URLSearchParams(location.search).get('view');
const panels = [];
if (view !== 'small') panels.push({ items: layout(bigRows, 3, 4, 10, 14), label: true });
if (view !== 'big') panels.push({ items: layout(smallRows, 1.5, 4, 8, 22), label: true, small: true });

const dpr = window.devicePixelRatio || 1;
for (const p of panels) {
  const c = document.createElement('canvas');
  c.width = 768 * dpr; c.height = 480 * dpr; c.style.width = '768px'; c.style.height = '480px';
  document.body.appendChild(c);
  p.ctx = c.getContext('2d');
}

function frame(now) {
  const t = now / 1000;
  for (const p of panels) {
    const ctx = p.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = P.meadow[1]; ctx.fillRect(0, 0, 768, 480);
    for (const it of p.items) {
      const w = it.b.w * 16 * it.s, h = it.b.h * 16 * it.s, se = it.env.season;
      ctx.fillStyle = P.meadow[se]; ctx.fillRect(it.x - 4, it.y - 3, w + 8, h + 7);
      if (it.b.def.site === 'bank') { ctx.fillStyle = P.bank[se]; ctx.fillRect(it.x - 2, it.y - 2, w + 4, h + 4); }
      ctx.save(); ctx.translate(it.x, it.y); ctx.scale(it.s, it.s);
      const t0 = performance.now();
      DRAW[it.id](ctx, it.b, { ...it.env, t });
      if (it.warm++ > 20) { it.ms += performance.now() - t0; it.n++; }   // skip JIT warm-up frames
      ctx.restore();
      ctx.fillStyle = P.ink; ctx.font = p.small ? '600 8px system-ui' : '600 9px system-ui';
      const ms = it.n ? (it.ms / it.n).toFixed(3) : '-';
      ctx.fillText(p.small ? `${it.label.split(' ')[0]} ${ms}` : `${it.label} · ${ms}ms`, it.x, it.y + h + (p.small ? 9 : 10));
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
