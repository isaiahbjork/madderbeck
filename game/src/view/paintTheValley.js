// Paints one frame of the map: the cached valley floor, the beck in its colours, the outfalls of
// every pouring workshop, flat plots and yards, then rooms, trees and folk in depth order, the
// barge at the staithe, Netherby at the edge, night, and the placement ghost on top.
import { TILE, P, waterColour } from '../art/kit.js';
import { GOODS } from '../data/goods.js';
import { drawGround } from '../land/drawValleyGround.js';
import { drawBeck, drawOutfall } from '../land/drawBeckWater.js';
import { drawTree, drawRock } from '../land/drawTreesAndRocks.js';
import { drawNetherby } from '../land/drawNetherby.js';
import { drawFolk } from '../folk/drawFolk.js';
import { lookFor } from '../folk/looksOfTheFolk.js';
import { drawGhost } from '../buildings/drawBuildingGhost.js';
import { drawBuilding, liesFlat } from './drawEachBuilding.js';
import { drawTheBarge } from './drawTheBarge.js';
import { MAP_W, MAP_H, visibleTiles } from './cameraOverTheValley.js';
import { bargeAtTheStaithe } from '../colony/bargeNetherbyAndRepute.js';

const GROUND_RES = 2.5;
const DYE_COLOUR = { R: P.red, B: P.blue, Y: P.yellow };

export function makePainter(canvas) {
  return { canvas, ctx: canvas.getContext('2d'), ground: null, groundKey: '' };
}

function groundFor(painter, state) {
  const key = `${state.time.season}:${state.groundVersion || 0}`;
  if (painter.groundKey === key) return painter.ground;
  const c = painter.ground || document.createElement('canvas');
  c.width = state.world.W * TILE * GROUND_RES; c.height = state.world.H * TILE * GROUND_RES;
  const g = c.getContext('2d');
  g.setTransform(GROUND_RES, 0, 0, GROUND_RES, 0, 0);
  drawGround(g, state.world, state.time.season);
  painter.ground = c; painter.groundKey = key;
  return c;
}

export function paintTheValley(painter, state, cam) {
  const { canvas, ctx } = painter;
  const scale = canvas.width / MAP_W;
  const env = state.env;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = P.meadow[state.time.season];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale * cam.zoom, 0, 0, scale * cam.zoom, -cam.x * scale * cam.zoom, -cam.y * scale * cam.zoom);
  ctx.imageSmoothingEnabled = true;
  const g = groundFor(painter, state);
  ctx.drawImage(g, 0, 0, g.width / GROUND_RES, g.height / GROUND_RES);
  safely(() => drawBeck(ctx, state.world, state.water, env));
  const view = visibleTiles(cam, 3);
  const seen = (x, y, w = 1, h = 1) => x + w >= view.x0 && x <= view.x1 && y + h >= view.y0 && y <= view.y1;

  // outfalls: a launder from each pouring workshop to the water
  for (const b of state.buildings) {
    if (b.built < 1 || !b.def.pours || b.reach < 0 || !seen(b.x, b.y, b.w, b.h)) continue;
    const r = state.world.reaches[b.reach];
    const from = edgeToward(b, r);
    const colour = b.def.dye ? (b.makes && GOODS[b.makes] ? GOODS[b.makes].color : DYE_COLOUR[b.def.dye]) : waterColour({ M: 0.6 });
    safely(() => drawOutfall(ctx, from.x, from.y, b.reach, state.world, b.active ? colour : P.plankDark, env));
  }
  // flat things first
  for (const b of state.buildings) if (liesFlat(b) && seen(b.x, b.y, b.w, b.h)) drawBuilding(ctx, b, env);
  if (bargeAtTheStaithe(state)) {
    const st = state.buildings.find((b) => b.def.barge && b.built >= 1);
    if (st) safely(() => drawTheBarge(ctx, state.world, st, env));
  }
  // then everything that stands, nearest the bottom last
  const stand = [];
  for (const b of state.buildings) if (!liesFlat(b) && seen(b.x, b.y, b.w, b.h)) stand.push({ k: b.y + b.h - 0.05, b });
  for (const t of state.world.trees) if (seen(t.x - 1, t.y - 1, 2, 2)) stand.push({ k: t.y + 0.3, t });
  for (const r of state.world.rocks) if (seen(r.x, r.y)) stand.push({ k: r.y, r });
  const rooms = new Map(state.buildings.map((b) => [b.uid, b]));
  for (const f of state.folk) {
    if (!seen(f.x - 1, f.y - 1, 2, 2)) continue;
    if (!f.look) f.look = lookFor(f.id, f.trade);
    const inside = f.insideOf != null ? rooms.get(f.insideOf) : null;
    stand.push({ k: inside ? inside.y + inside.h + 0.01 : f.y, f });
  }
  stand.sort((a, b) => a.k - b.k);
  const season = state.time.season;
  for (const s of stand) {
    if (s.b) drawBuilding(ctx, s.b, env);
    else if (s.t) safely(() => drawTree(ctx, s.t, season, env));
    else if (s.r) safely(() => drawRock(ctx, s.r, season));
    else if (s.f) {
      ctx.save(); ctx.translate(s.f.x * TILE, s.f.y * TILE);
      safely(() => drawFolk(ctx, s.f, env));
      ctx.restore();
    }
  }
  safely(() => drawNetherby(ctx, state.world, state.netherby.patience, env));
  selectionRing(ctx, state, env);
  for (const f of state.folk) if (!f.selected && f.path && f.step < f.path.length) drawTheWayAhead(ctx, f, env);
  for (const f of state.folk) if (f.selected) drawTheWaySent(ctx, f, env);

  // night falls over the valley; fires and lit vats glow through it
  if (env.night > 0.02) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(24,30,66,${0.5 * env.night})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale * cam.zoom, 0, 0, scale * cam.zoom, -cam.x * scale * cam.zoom, -cam.y * scale * cam.zoom);
    ctx.globalCompositeOperation = 'lighter';
    for (const b of state.buildings) {
      if (b.built < 1 || !(b.active || b.def.houses || b.def.warm)) continue;
      const cx = (b.x + b.w / 2) * TILE, cy = (b.y + b.h / 2) * TILE;
      const rad = (b.def.warm ? 46 : 26) * (0.9 + Math.sin(env.t * 3 + b.uid) * 0.05);
      const grd = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
      grd.addColorStop(0, `rgba(242,163,58,${0.38 * env.night})`);
      grd.addColorStop(1, 'rgba(242,163,58,0)');
      ctx.fillStyle = grd; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    }
    ctx.restore();
  }
  const gh = state.ui.ghost;
  if (gh) {
    ctx.save(); ctx.translate(gh.x * TILE, gh.y * TILE);
    safely(() => drawGhost(ctx, { ...gh.def, w: gh.w, h: gh.h }, gh.ok, env));
    ctx.restore();
  }
}

// Everyone on the move shows where they are going: a faint dotted route to a small ring, and what
// they carry (a swatch at the far end) when they are hauling.
function drawTheWayAhead(ctx, f, env) {
  const way = f.path.slice(f.step || 0);
  if (!way.length) return;
  const [ex, ey] = way[way.length - 1];
  if (Math.hypot(ex - f.x, ey - f.y) < 1.5) return;
  ctx.save();
  ctx.setLineDash([1.2, 2.6]); ctx.lineDashOffset = -env.t * 8;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(39,48,74,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(f.x * TILE, f.y * TILE);
  for (const [x, y] of way) ctx.lineTo(x * TILE, y * TILE);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = f.carry && GOODS[f.carry] ? GOODS[f.carry].color : 'rgba(255,253,246,0.9)';
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.9;
  ctx.beginPath(); ctx.arc(ex * TILE, ey * TILE, 2.2, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// The way a picked colonist will walk: a dashed line along their path and a pennant where it ends.
function drawTheWaySent(ctx, f, env) {
  const way = f.path ? f.path.slice(f.step || 0) : [];
  const end = f.order ? [f.order.x, f.order.y] : way[way.length - 1];
  if (!end) return;
  ctx.save();
  ctx.setLineDash([3, 2.5]); ctx.lineDashOffset = -env.t * 10;
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const trace = () => { ctx.beginPath(); ctx.moveTo(f.x * TILE, f.y * TILE); for (const [x, y] of way) ctx.lineTo(x * TILE, y * TILE); if (!way.length) ctx.lineTo(end[0] * TILE, end[1] * TILE); };
  trace(); ctx.stroke();
  ctx.strokeStyle = P.yellow; ctx.lineWidth = 1.3; trace(); ctx.stroke();
  ctx.setLineDash([]);
  const ex = end[0] * TILE, ey = end[1] * TILE;
  ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(ex + 1, ey + 1, 4, 2.4, 0, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex, ey - 12); ctx.stroke();
  ctx.fillStyle = P.yellow; ctx.beginPath(); ctx.moveTo(ex, ey - 12); ctx.lineTo(ex + 7, ey - 9.5); ctx.lineTo(ex, ey - 7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function selectionRing(ctx, state, env) {
  const sel = state.ui.selected;
  if (!sel || sel.type !== 'building') return;
  const b = state.buildings.find((x) => x.uid === sel.id);
  if (!b) return;
  ctx.save();
  ctx.setLineDash([4, 3]); ctx.lineDashOffset = -env.t * 12;
  ctx.strokeStyle = P.yellow; ctx.lineWidth = 1.5;
  ctx.strokeRect(b.x * TILE - 2, b.y * TILE - 2, b.w * TILE + 4, b.h * TILE + 4);
  ctx.restore();
}

// The point on a building's edge nearest its reach of the beck, in world px.
function edgeToward(b, r) {
  const cx = (b.x + b.w / 2) * TILE, cy = (b.y + b.h / 2) * TILE;
  const dx = r.x * TILE - cx, dy = r.y * TILE - cy;
  if (Math.abs(dx) * b.h > Math.abs(dy) * b.w) return { x: dx > 0 ? (b.x + b.w) * TILE : b.x * TILE, y: cy };
  return { x: cx + (b.w > 2 ? TILE * 0.6 : 0), y: dy > 0 ? (b.y + b.h) * TILE : b.y * TILE };
}

function safely(fn) {
  try { fn(); } catch (e) { if (!safely.n) { safely.n = 1; console.error(e); } }
}
