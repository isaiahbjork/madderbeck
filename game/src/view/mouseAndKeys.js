// The map answers the mouse and the keys: hover shows what a building would do here, click places it
// or picks a colonist or a workshop, right-click sends the picked colonist, drag and wheel move the
// camera. Keys: B build, Space pause, 1 2 3 speed, N dawn, L C F H J books, Esc back out.
import { screenToTile, zoomAbout, keepInBounds } from './cameraOverTheValley.js';
import { BUILDING } from '../data/buildings.js';
import { ghostAt } from '../colony/whatAPlacementWouldDo.js';

export function listenToTheMap(game, mapwrap) {
  const { state, view } = game;
  let drag = null;
  const local = (e) => {
    const r = mapwrap.getBoundingClientRect();
    const k = r.width / mapwrap.offsetWidth;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };

  mapwrap.addEventListener('mousemove', (e) => {
    const p = local(e);
    if (drag) {
      const dx = p.x - drag.x, dy = p.y - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (drag.moved) { view.cam.x = drag.cx - dx / view.cam.zoom; view.cam.y = drag.cy - dy / view.cam.zoom; keepInBounds(view.cam); }
      return;
    }
    const t = screenToTile(view.cam, p.x, p.y);
    state.ui.hover = { x: Math.floor(t.x), y: Math.floor(t.y) };
    refreshGhost(game);
  });
  mapwrap.addEventListener('mouseleave', () => { state.ui.hover = null; state.ui.ghost = null; });
  mapwrap.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest && e.target.closest('.hud-float')) return;
    const p = local(e);
    drag = { x: p.x, y: p.y, cx: view.cam.x, cy: view.cam.y, moved: false };
  });
  window.addEventListener('mouseup', (e) => {
    if (!drag) return;
    const wasDrag = drag.moved; drag = null;
    if (wasDrag || e.button !== 0) return;
    const p = local(e);
    const t = screenToTile(view.cam, p.x, p.y);
    clickAt(game, t.x, t.y);
  });
  mapwrap.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (state.ui.tool) { game.act.cancelTool(); return; }
    const p = local(e);
    const t = screenToTile(view.cam, p.x, p.y);
    const sel = state.ui.selected;
    if (sel && sel.type === 'folk') game.act.sendFolk(sel.id, Math.floor(t.x), Math.floor(t.y));
  });
  mapwrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = local(e);
    zoomAbout(view.cam, p.x, p.y, e.deltaY < 0 ? 1.12 : 1 / 1.12);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    const pan = 40 / view.cam.zoom;
    if (state.ui.panel === 'title' && (k === 'enter' || k === ' ')) { game.act.openPanel(null); e.preventDefault(); return; }
    if (state.over && k === 'r') { game.act.restart(); return; }
    if (k === 'b') state.ui.buildOpen ? game.act.closeBuild() : game.act.openBuild(state.ui.cat || 'dye');
    else if (k === ' ') { game.act.togglePause(); e.preventDefault(); }
    else if (k === '1') game.act.setSpeed(1);
    else if (k === '2') game.act.setSpeed(2);
    else if (k === '3') game.act.setSpeed(4);
    else if (k === '4') game.act.setSpeed(8);
    else if (k === 'n') game.act.skipToDawn();
    else if (k === 'l') game.act.openPanel(state.ui.panel === 'ledger' ? null : 'ledger');
    else if (k === 'c') game.act.openPanel(state.ui.panel === 'chains' ? null : 'chains');
    else if (k === 'f') game.act.openPanel(state.ui.panel === 'folk' ? null : 'folk');
    else if (k === 'h') game.act.openPanel(state.ui.panel === 'charter' ? null : 'charter');
    else if (k === 'j') game.act.openPanel(state.ui.panel === 'almanac' ? null : 'almanac');
    else if (k === 'escape') { if (state.ui.tool) game.act.cancelTool(); else if (state.ui.panel) game.act.openPanel(null); else if (state.ui.buildOpen) game.act.closeBuild(); else game.act.select(null); }
    else if (k === 'w' || k === 'arrowup') view.cam.y -= pan;
    else if (k === 's' || k === 'arrowdown') view.cam.y += pan;
    else if (k === 'a' || k === 'arrowleft') view.cam.x -= pan;
    else if (k === 'd' || k === 'arrowright') view.cam.x += pan;
    else return;
    keepInBounds(view.cam);
  });
}

export function refreshGhost(game) {
  const { state } = game;
  const h = state.ui.hover;
  if (!state.ui.tool || !h) { state.ui.ghost = null; return; }
  state.ui.ghost = ghostAt(state, BUILDING[state.ui.tool], h.x, h.y);
}

function clickAt(game, tx, ty) {
  const { state } = game;
  if (state.ui.tool) { game.act.placeHere(); return; }
  let best = null, bd = 0.75;
  for (const f of state.folk) {
    const d = Math.hypot(f.x - tx, f.y - 0.35 - ty);
    if (d < bd) { bd = d; best = f; }
  }
  if (best) { game.act.select({ type: 'folk', id: best.id }); return; }
  const b = state.buildings.find((x) => tx >= x.x && tx < x.x + x.w && ty >= x.y && ty < x.y + x.h);
  game.act.select(b ? { type: 'building', id: b.uid } : null);
}
