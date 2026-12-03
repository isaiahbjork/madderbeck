// MADDERBECK — a dyers' colony on one river. Whatever you pour in upstream, they drink below.
// This file wires the colony, the map, the HUD and the books together and runs the frame loop.
import { carryStainDownstream } from './beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { whatThisVatWillDye } from './beck/coloursMixInTheVat.js';
import { forecastWhatComesNext } from './colony/forecastWhatComesNext.js';
import { newColony, raise } from './colony/foundTheColony.js';
import { stepTheColony, countThePeople } from './colony/stepTheColony.js';
import { answerTheDilemma, passTheEdict } from './colony/effectsEdictsAndDebts.js';
import { setCrewWanted, assignTheCrews } from './colony/assignTheCrews.js';
import { orderTo } from './colony/folkWalkWhereTheyAreTold.js';
import { tell } from './colony/newsOfTheDay.js';
import { almanac, COUNTS } from './almanac/index.js';
import { BUILDINGS, BUILDING, CATEGORIES } from './data/buildings.js';
import { GOODS, TOPBAR_CHIPS } from './data/goods.js';
import { newCamera, lookAtTile, worldToScreen, keepInBounds, MAP_W, MAP_H } from './view/cameraOverTheValley.js';
import { makePainter, paintTheValley } from './view/paintTheValley.js';
import { listenToTheMap, refreshGhost } from './view/mouseAndKeys.js';
import { thumb } from './view/thumbsForTheMenu.js';
import { mountHud, refreshHud } from './hud/mountTheHud.js';
import { mountBooks, refreshBooks } from './books/openTheBooks.js';
import { stageTheMoment } from './shots/stagedMoments.js';
import { playSound } from './view/soundsOfTheValley.js';

void carryStainDownstream; void whatThisVatWillDye;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

export function makeGame(seed = Number(params.get('seed') || 7)) {
  const game = { state: newColony(seed), data: { GOODS, TOPBAR_CHIPS, BUILDINGS, BUILDING, CATEGORIES, almanac, counts: COUNTS } };
  const cam = newCamera(game.state.world);
  lookAtTile(cam, 22, 13);
  game.view = { cam, get zoom() { return cam.zoom; }, worldToScreen: (x, y) => worldToScreen(cam, x, y) };
  game.art = { thumb };
  game.act = actionsFor(game);
  forecastWhatComesNext(game.state);
  return game;
}

function actionsFor(game) {
  const S = () => game.state;
  return {
    setSpeed(n) { const t = S().time; if (n === 0) t.paused = true; else { t.speed = n; t.paused = false; } },
    togglePause() { S().time.paused = !S().time.paused; },
    skipToDawn() { const t = S().time; t.skipping = true; t.paused = false; },
    openBuild(cat) { const ui = S().ui; ui.buildOpen = true; if (cat) ui.cat = cat; },
    closeBuild() { const ui = S().ui; ui.buildOpen = false; ui.tool = null; ui.ghost = null; },
    pickBuilding(id) { const ui = S().ui; ui.tool = ui.tool === id ? null : id; ui.selected = null; refreshGhost(game); },
    cancelTool() { const ui = S().ui; ui.tool = null; ui.ghost = null; },
    placeHere() {
      const st = S(), g = st.ui.ghost;
      if (!g) return;
      if (!g.ok) { tell(st, 'bad', `CAN'T BUILD THE ${g.def.name.toUpperCase()}: ${g.why.toUpperCase()}`); playSound('no'); return; }
      for (const [k, n] of Object.entries(g.def.cost)) st.goods[k] -= n;
      const b = raise(st, g.id, g.x, g.y, 0, g.w, g.h);
      if (b) { st.dirtyGround = true; tell(st, 'plain', `PEGGED OUT A ${g.def.name.toUpperCase()}`); playSound('place'); }
      refreshGhost(game);
    },
    select(sel) { const st = S(); for (const f of st.folk) f.selected = !!(sel && sel.type === 'folk' && sel.id === f.id); st.ui.selected = sel; },
    sendFolk(id, x, y) { const st = S(); const f = st.folk.find((ff) => ff.id === id); if (f) { orderTo(st, f, x, y); f.now = null; playSound('send'); } },
    setCrew(uid, n) { setCrewWanted(S(), uid, n); },
    demolish(uid) {
      const st = S(); const b = st.buildings.find((x) => x.uid === uid);
      if (!b || b.def.hub) return;
      for (const f of st.folk) { if (f.job === uid) f.job = null; if (f.home === uid) f.home = null; if (f.insideOf === uid) f.insideOf = null; if (f.now && f.now.b === uid) f.now = null; }
      st.buildings = st.buildings.filter((x) => x !== b);
      st.dirtyGround = true; st.ui.selected = null;
      tell(st, 'plain', `PULLED DOWN THE ${b.def.name.toUpperCase()}`);
      assignTheCrews(st);
    },
    answerDilemma(i) { answerTheDilemma(S(), i); playSound('choose'); },
    passEdict(id) { if (passTheEdict(S(), id)) playSound('bell'); },
    ringBell() {
      const st = S(); const bell = st.buildings.find((b) => b.def.bell && b.built >= 1);
      playSound('bell');
      if (!bell) return;
      st.folk.forEach((f, i) => { orderTo(st, f, bell.x + ((i % 5) - 2) * 0.7, bell.y + 1.5 + Math.floor(i / 5) * 0.7); f.now = null; });
      tell(st, 'warn', 'THE BELL RANG · ALL HANDS TO THE BELL COTE');
    },
    openPanel(name) { S().ui.panel = name; },
    restart() { const g = makeGame(S().seed + 1); game.state = g.state; game.state.ui.panel = null; lookAtTile(game.view.cam, 22, 13); },
  };
}

function fitTheFrame(frame) {
  const k = Math.min(window.innerWidth / 768, window.innerHeight / 480);
  frame.style.transform = `translate(${(window.innerWidth - 768 * k) / 2}px, ${(window.innerHeight - 480 * k) / 2}px) scale(${k})`;
  return k;
}

function sizeTheCanvas(canvas, k) {
  const px = Math.min(4, k * (window.devicePixelRatio || 1));
  canvas.width = Math.round(MAP_W * px); canvas.height = Math.round(MAP_H * px);
}

export function start() {
  const game = makeGame();
  window.madderbeck = game;
  const frame = document.getElementById('frame');
  const canvas = document.getElementById('map');
  const resize = () => sizeTheCanvas(canvas, fitTheFrame(frame));
  resize();
  window.addEventListener('resize', resize);
  const painter = makePainter(canvas);
  if (shot) stageTheMoment(game, shot, params);
  mountHud(game);
  mountBooks(game);
  listenToTheMap(game, document.getElementById('mapwrap'));
  let last = performance.now();
  const frameLoop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const st = game.state;
    if (!shot && !st.ui.panel && !st.over) stepTheColony(st, dt);
    else st.env.t += shot ? 0 : dt;
    countThePeople(st);
    keepInBounds(game.view.cam);
    paintTheValley(painter, st, game.view.cam);
    refreshHud(game);
    refreshBooks(game);
    requestAnimationFrame(frameLoop);
  };
  requestAnimationFrame(frameLoop);
  document.body.dataset.ready = '1';
}

start();
