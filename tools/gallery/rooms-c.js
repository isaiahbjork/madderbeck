// Test page for the rooms-c buildings: ?part=a (all ten at 3x and at the 1.5x cover scale) or
// ?part=b (construction sites, ghosts, winter + night, and draw timings). ?season= ?night= ?active=0 ?fill=
import { P } from '../../game/src/art/kit.js';
import { BUILDING } from '../../game/src/data/buildings.js';
import * as coppice from '../../game/src/buildings/coppice.js';
import * as sawpit from '../../game/src/buildings/sawpit.js';
import * as alumpit from '../../game/src/buildings/alumpit.js';
import * as ashburner from '../../game/src/buildings/ashburner.js';
import * as clothhall from '../../game/src/buildings/clothhall.js';
import * as stackyard from '../../game/src/buildings/stackyard.js';
import * as staithe from '../../game/src/buildings/staithe.js';
import * as guildhall from '../../game/src/buildings/guildhall.js';
import * as bellcote from '../../game/src/buildings/bellcote.js';
import * as alehouse from '../../game/src/buildings/alehouse.js';
import { drawSite } from '../../game/src/buildings/drawConstructionSite.js';
import { drawGhost } from '../../game/src/buildings/drawBuildingGhost.js';

const DRAW = { coppice, sawpit, alumpit, ashburner, clothhall, stackyard, staithe, guildhall, bellcote, alehouse };
const ROW1 = ['coppice', 'sawpit', 'alumpit', 'ashburner', 'clothhall'];
const ROW2 = ['stackyard', 'staithe', 'guildhall', 'bellcote', 'alehouse'];
const ALL = [...ROW1, ...ROW2];

const q = new URLSearchParams(location.search);
const part = q.get('part') || 'a';
const season = Number(q.get('season') ?? 1);
const night = Number(q.get('night') ?? 0);
const active = q.get('active') !== '0';
const fill = q.has('fill') ? Number(q.get('fill')) : undefined;

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

function fake(id, extra = {}) {
  const def = BUILDING[id];
  return { uid: 1, id, def, x: 0, y: 0, w: def.w, h: def.h, built: 1, active, work: undefined, crew: [],
    water: undefined, makes: null, crop: null, drying: [], fill, flag: null, ...extra };
}

function put(s, x, y, fn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore();
}

function label(text, x, y, size = 11) {
  ctx.fillStyle = P.ink; ctx.font = `bold ${size}px system-ui, sans-serif`; ctx.textAlign = 'center';
  ctx.fillText(text, x, y);
}

function row(ids, s, x0, y0, gap, env, size) {
  let x = x0;
  for (const id of ids) {
    const b = fake(id);
    const w = b.w * 16 * s;
    put(s, x, y0, () => DRAW[id].draw(ctx, b, env));
    label(id, x + w / 2, y0 + b.h * 16 * s + size + 1, size);
    x += w + gap;
  }
}

let timings = '';
function measure() {
  const off = document.createElement('canvas'); off.width = 128; off.height = 128;
  const c = off.getContext('2d');
  const env = { season, night, hour: 12, t: 1.3 };
  const out = [];
  for (const id of ALL) {
    const b = fake(id);
    for (let i = 0; i < 30; i++) DRAW[id].draw(c, b, env);
    const t0 = performance.now();
    for (let i = 0; i < 300; i++) DRAW[id].draw(c, b, env);
    out.push(`${id} ${((performance.now() - t0) / 300).toFixed(3)}`);
  }
  timings = 'ms/draw: ' + out.join(' · ');
}

function frame(now) {
  const t = now / 1000;
  ctx.fillStyle = P.meadow[season]; ctx.fillRect(0, 0, 768, 480);
  const env = { season, night, hour: 12, t };
  if (part === 'a') {
    row(ROW1, 3, 20, 6, 26, env, 11);
    row(ROW2, 3, 20, 172, 26, env, 11);
    row(ALL, 1.5, 18, 352, 12, env, 9);
  } else {
    // construction sites: a 3x3 room and a 3x2 yard at 0.1 / 0.5 / 0.9
    let x = 14;
    for (const id of ['clothhall', 'sawpit']) {
      for (const built of [0.1, 0.5, 0.9]) {
        const b = fake(id, { built });
        put(2.2, x, 8, () => drawSite(ctx, b, env));
        label(`${id} ${built}`, x + b.w * 16 * 1.1, 8 + b.h * 16 * 2.2 + 12, 10);
        x += b.w * 16 * 2.2 + 10;
      }
    }
    // ghosts
    put(2.2, 20, 140, () => drawGhost(ctx, BUILDING.guildhall, true, env));
    label('ghost ok', 20 + 70, 260, 10);
    put(2.2, 180, 140, () => drawGhost(ctx, BUILDING.alehouse, false, env));
    label('ghost no', 180 + 53, 225, 10);
    put(2.2, 310, 140, () => drawGhost(ctx, BUILDING.bellcote, true, env));
    // sites at the cover scale
    let sx = 370;
    for (const built of [0.1, 0.5, 0.9]) {
      const b = fake('guildhall', { built });
      put(1.5, sx, 140, () => drawSite(ctx, b, env));
      sx += 64 * 1.5 + 8;
    }
    put(1.5, 370, 220, () => drawSite(ctx, fake('bellcote', { built: 0.5 }), env));
    put(1.5, 400, 220, () => drawSite(ctx, fake('coppice', { built: 0.5 }), env));
    // winter at night, idle, at the cover scale
    ctx.fillStyle = P.meadow[3]; ctx.fillRect(0, 290, 768, 120);
    const wenv = { season: 3, night: 0.8, hour: 22, t };
    let wx = 18;
    for (const id of ALL) {
      const b = fake(id, { active: id === 'ashburner' || id === 'alehouse' || id === 'bellcote' });
      put(1.5, wx, 300, () => DRAW[id].draw(ctx, b, wenv));
      wx += b.w * 16 * 1.5 + 12;
    }
    // idle versions, summer
    let ix = 18;
    for (const id of ALL) {
      const b = fake(id, { active: false, fill: 0.25 });
      put(1.5, ix, 400, () => DRAW[id].draw(ctx, b, env));
      ix += b.w * 16 * 1.5 + 12;
    }
    ctx.fillStyle = P.ink; ctx.font = '9px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(timings, 6, 476);
  }
  requestAnimationFrame(frame);
}

if (part === 'b') measure();
requestAnimationFrame(frame);
