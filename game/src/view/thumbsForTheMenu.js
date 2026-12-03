// Small portraits of every building for the build menu, the dyer's book and the charts, drawn by
// the building's own drawing code at a working moment and kept once made.
import { BUILDING } from '../data/buildings.js';
import { P } from '../art/kit.js';
import { drawBuilding } from './drawEachBuilding.js';

const made = new Map();
const MADE_FOR = { maddervat: 'boltRed', woadvat: 'boltPurple', weldkettle: 'boltGreen' };

export function thumb(id, px) {
  const key = `${id}:${px}`;
  if (made.has(key)) return made.get(key).cloneNode ? cloneCanvas(made.get(key)) : made.get(key);
  const def = BUILDING[id];
  const c = document.createElement('canvas');
  const dpr = 2;
  c.width = px * dpr; c.height = px * dpr;
  c.style.width = `${px}px`; c.style.height = `${px}px`;
  if (!def) return c;
  const g = c.getContext('2d');
  const span = Math.max(def.w, def.h) * 16 + 6;
  const s = (px * dpr) / span;
  g.setTransform(s, 0, 0, s, ((span - def.w * 16) / 2) * s, ((span - def.h * 16) / 2) * s);
  const b = {
    uid: 0, id, def, x: 0, y: 0, w: def.w, h: def.h, built: 1, active: true, work: 0.6, crew: [], reach: -1,
    water: { R: 0, B: 0, Y: 0, M: 0 }, makes: MADE_FOR[id] || null, fill: 0.7, flag: null, beckSide: 'n',
    crop: def.crop ? { stage: 0.85, ripe: false, tired: 0, sown: true } : null,
    drying: def.dries ? ['boltRed', 'boltPurple', 'boltBlue', 'boltYellow'] : [],
  };
  drawBuilding(g, b, { season: 1, hour: 12, night: 0, t: 0.4 });
  made.set(key, c);
  return cloneCanvas(c);
}

function cloneCanvas(src) {
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  c.style.width = src.style.width; c.style.height = src.style.height;
  c.getContext('2d').drawImage(src, 0, 0);
  return c;
}

export function swatchColour() { return P.ink; }
