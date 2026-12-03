# MADDERBECK — build contract

**The game.** A colony sim, top-down. A dyers' colony on one river, the beck. One rule the player can
see on the map: **whatever you pour in upstream is what everyone downstream drinks.** A madder vat
turns the beck red below it, a woad vat blue, a weld kettle yellow; the colour drifts downstream tile
by tile, fading. Colours mix: a woad vat fed red water dyes PURPLE (the best bolt), a weld kettle fed
blue water dyes green. The well, the brewhouse, the trout weir, the scouring house and the fulling
mill want the beck clear. Netherby, the village below the map, loses patience with coloured water.
So the order of buildings along the bank is the whole game.

**The judge sees screenshots**, mostly one 768x480 cover. It rewards: a top-down settlement with
rooms or plots, NAMED colonists doing VISIBLE work, resources with counts, a build menu open over the
map, a day/season readout; needs that pull against each other; production chains; choices that cost
something later; failure the player could see coming; a UI that sits OUTSIDE the map; its own tiles
and palette; buildings whose purpose reads at a glance. Everything must read when shrunk: bold shapes,
big type, strong colour, no clutter. Taste matters: this must look like one designed thing.

## Hard rules for every file
- Plain ES modules under `game/`, no build step, no network, no libraries. No `eval`/`new Function`.
- Write every file yourself with the Write/Edit tools. Never copy code in from elsewhere, never
  download code, never generate a file with a shell command or script. (Contest rule.)
- One clear job per file, and name the file and its functions for what they do in the game
  (`stainReachesTheWell.js`, `drawMadderVat`), not `utils.js`/`helpers.js`.
- Only touch files you own (below). Need something from another owner? Use the contract API; if it is
  missing, write your side to tolerate its absence (`?.`, defaults) and report it at the end.
- Colours and fonts: only `game/src/art/kit.js` `P` (canvas) and `game/style/tokens.css` (DOM).
- Do not run git. Do not edit `docs/CONTRACT.md`, `kit.js`, `tokens.css`, `data/goods.js`, `data/buildings.js`.
- Keep image reads small: screenshot your work as JPEG at 768x480 (dpr 1) or smaller crops and look at
  it at most ~8 times. Iterate on what you see: it must look GOOD, not merely exist.

## Running and looking
- Server (repo root): `/opt/homebrew/bin/node tools/serve.mjs <your port>` (run in background).
- Screenshot: `/opt/homebrew/bin/node tools/shoot.mjs "http://localhost:<port>/tools/gallery/<page>.html" /path/in/your/scratch/x.jpg 768 480 1`
  (args: url, out, width, height, dpr, waitMs). It prints page errors. Fix every one.
- Your own test pages live in `tools/gallery/<yourname>-*.html` (outside game/, so they do not ship).
  They import from `../../game/src/...`.

## Frame (logical px; DOM is absolutely positioned inside `#frame`, 768 x 480)
```
#topbar     x 0..768   y 0..30     resources with counts, DAY/SEASON readout, time controls
#mapwrap    x 0..616   y 30..456   the map: <canvas id="map"> + <div id="overlay"> (tags, banner, build menu)
#dock       x 616..768 y 30..456   forecast + beck strip + dilemma/debts  (outside the map)
#bottombar  x 0..768   y 456..480  keys, alert line
#books      x 0..768   y 0..480    full-screen panels (ledger, chains, folk, charter, end), hidden by default
```

## World (lead owns the sim; this is what drawing code is handed)
```js
TILE = 16                       // world px per tile; all canvas art is drawn in world px
world = { W: 48, H: 32,
  tiles: Uint8Array(W*H),       // T.MEADOW 0, T.BANK 1, T.BECK 2, T.WOOD 3, T.ROCK 4, T.PATH 5   (index y*W+x)
  reach: Int16Array(W*H),       // BECK/BANK tiles: index of the nearest river reach; -1 elsewhere
  reaches: [{ x, y, dx, dy }],  // centre line, tile coords (floats), upstream (index 0, west) -> downstream (east); (dx,dy) unit flow
  trees: [{ x, y, v }],         // tile coords (floats), v = variant 0..3
  rocks: [{ x, y, v }] }
water = { R, B, Y, M: Float32Array(reaches.length),   // stain per reach, 0..1 (R madder, B woad, Y weld, M muck)
          flow: 0.4..1.6, ice: 0..1 }
env   = { season: 0..3 (spring, summer, autumn, winter), hour: 0..24, night: 0..1, t: seconds (animation clock) }
```
`import { T } from '../world/tiles.js'` gives the tile ids (lead writes it; until it exists use the numbers).

### A building instance
```js
b = { uid, id /* key of BUILDING in data/buildings.js */, def, x, y, w, h /* tiles */,
      built: 0..1, active: bool /* someone is working it right now */, work: 0..1 /* batch progress */,
      crew: [folkId], water: { R, B, Y, M } /* the beck at its intake */, makes: 'boltPurple' | null /* what its next batch will be */,
      crop: { stage: 0..1, ripe: bool, tired: 0..2 } | null, drying: ['boltRed', ...] /* tenter ground */,
      fill: 0..1 /* stores, cistern, pond */, flag: null | 'fire' | 'flood' | 'idle' | 'nowater' | 'tainted' }
```
**Every building's drawing is one file** `game/src/buildings/<id>.js` (rooms, yards) or part of the
land owner's plot/span files, exporting
```js
export function draw(ctx, b, env) {}   // ctx is ALREADY translated: footprint is (0,0)..(b.w*16, b.h*16)
```
Draw the finished, working building. Stay inside the footprint except shadows, steam, signs (≤4 px out).
`b.active` must visibly change it (fire lit, steam, wheel turning with env.t, vat swirling). The lead
draws construction scaffolding, selection rings and ghosts around your drawing.
Rooms use `room()` from kit.js (cut-away, floor visible, door on the south wall at tile offset
`def.door`), then furniture that makes the PURPOSE READ AT A GLANCE from above at 1.5x: big simple
shapes (a round vat of coloured liquor, a loom with a striped cloth, a domed oven with a glow).
Each room also hangs a `sign()` by its door with one bold pictogram.

### A colonist ("folk")
```js
f = { id, name, trade, x, y /* tile coords, floats */, dir: 0 down | 1 left | 2 right | 3 up,
      pose: 'walk'|'idle'|'carry'|'stir'|'hammer'|'chop'|'reap'|'sow'|'weave'|'spin'|'saw'|'dig'|'fish'|'haul'|'drink'|'eat'|'sleep'|'sick'|'cheer',
      carry: goodId | null, look: { skin: 0..3, tunic: '#hex', hat: 0..3, hair: '#hex' },
      task: 'STIRRING THE VAT', needs: { food, water, rest, warmth, cheer } /* 0..1, 1 = content */,
      mood: 0..1, sick: bool, traits: [traitId], ordered: bool, selected: bool, path: [[x,y],...] | null }
export function drawFolk(ctx, f, env) {}  // game/src/folk/drawFolk.js; ctx translated to the FEET; about 9 wide x 13 tall world px
```

## Sim state the UI reads (lead writes it; UI must not mutate it)
```js
state.time = { year, day /* 1..48 */, season /* 0..3 */, seasonName, dayOfSeason /* 1..12 */, hour /* 0..24 float */,
               speed /* 0 | 1 | 2 | 4 */, paused, weather: 'fair'|'rain'|'spate'|'drought'|'frost'|'snow', flow }
state.goods = { grain: n, ... }                     // ids in data/goods.js; TOPBAR_CHIPS says what the top bar shows
state.pop = { folk: n, beds: n, sick: n }
state.folk = [f], state.buildings = [b], state.world, state.water, state.env
state.forecast = {
  headline: { tone: 'bad'|'warn'|'good', text: 'RED REACHES THE WELL IN 5 HOURS', sub: 'Move the vat below it, or dig a settling pond.' },
  lines: [ { id: 'well'|'food'|'fuel'|'netherby'|'cloth'|..., label: 'BREAD', tone, text: '9 days · runs out day 27', value: 0..1 } ],
  beck: [ { c: { R, B, Y, M }, marks: [ { kind: 'well'|'vat'|'weir'|'brew'|'mill'|'reed'|'pond'|'staithe', label: 'WELL', tone } ] } ]  // ~44 samples, upstream -> downstream
}
state.netherby = { patience: 0..1, text: 'grumbling' }      // the village below
state.repute = 0..1                                          // how buyers rate Madderbeck's colour
state.dilemma = null | { id, title, who, body, options: [ { label, now: '+8 logs today', later: 'LATER, DAY 31: the coppice yields half', tone } ] }
state.debts = [ { day, text } ]                              // promises and consequences still to come due
state.alerts = [ { day, hour, tone, text } ]                 // newest last
state.charter = { tier: 0..3, tierName, goals: [ { id, tier, text, done, progress: '3/8' } ] }
state.edicts = { passed: [id], seats: n }                    // seats = edicts that may still be passed now
state.ledger = { days: [ { day, made: {good:n}, used: {good:n}, sold: {good:n}, coin: +n, clearHours: n, stainHours: n, notes: [text] } ] }
state.medals = [id]
state.ui = { buildOpen, cat, tool /* building id being placed */, ghost: null | { id, x, y, ok, why, lines: [ { tone, text } ] },
             panel: null|'ledger'|'chains'|'folk'|'charter'|'almanac', selected: null | { type: 'folk'|'building', id }, hover: null | { x, y } }
state.over = null | { won, title, cause, timeline: [ { day, text } ], score, days }
```

## Actions the UI calls (lead provides `game` in `game/src/madderbeck.js`; UI receives it as a parameter)
```js
game.state                               // as above (same object for the whole run; re-read each frame)
game.act.setSpeed(0|1|2|4)  .togglePause()  .skipToDawn()
game.act.openBuild(catId)  .closeBuild()  .pickBuilding(id)  .cancelTool()
game.act.select({type, id} | null)       .setCrew(uid, n)   .demolish(uid)
game.act.answerDilemma(optionIndex)      .passEdict(id)     .ringBell()
game.act.openPanel(name | null)          .restart()
game.view.worldToScreen(tileX, tileY) -> { x, y }   // logical px inside #mapwrap, for tags pinned to things
game.view.zoom                                       // screen px per world px
game.art.thumb(buildingId, px) -> HTMLCanvasElement // the building drawn small, for menu cards and charts
game.data = { GOODS, TOPBAR_CHIPS, BUILDINGS, BUILDING, CATEGORIES, almanac }   // almanac = the content tables below
```
UI modules export `mount(root, game)` once and `refresh(game)` every frame (keep refresh cheap: only
touch the DOM when a value changed).

## Content tables (content owner; `game/src/almanac/*.js`) and the effect words the sim understands
An effect is a list of ops, applied in order:
```js
{ give: { logs: 8 } }  { take: { coin: 20 } }        // goods in / out (never below 0)
{ cheer: +0.2 } { repute: -0.1 } { patience: +0.15 } // nudges, each on a 0..1 scale
{ pour: { R: 0.6 }, hours: 6 }                       // a pulse of stain into the beck at the top vat
{ sick: 2 } { folk: +1 } { folk: -1 }                // people
{ flag: 'noBarge', days: 4 }                         // a timed switch; allowed flags below
{ debt: { inDays: 9, text: 'the coppice yields half for a season', fx: [ ...ops ] } }   // a consequence that comes due
```
Flags: `noBarge halfPrices doublePrices noFish vatsIdle rain drought spate frost reedsDead thinCoppice moth fairDay curfew`.
Mods (numbers the sim multiplies or adds; edicts and traits use them): `workRate walkRate buildRate growRate
foodUse logUse priceMult pourMult fluxRisk cheerPerDay patiencePerDay reputePerDay stink warmth`.
Tests (for charter goals, medals, dilemma `when`): `{ pop: 8 } { sold: { boltPurple: 5 } } { soldAny: 20 } { clearDays: 6 }
{ built: { maddervat: 1 } } { coin: 100 } { stock: { bread: 40 } } { day: 12 } { season: 2 } { tier: 1 } { repute: 0.7 } { patience: 0.5 }`
(all keys in one object must hold).

## Who owns what
| owner | files |
|---|---|
| lead | `game/index.html`, `game/src/madderbeck.js`, `game/src/world/**`, `game/src/beck/**` (river sim), `game/src/colony/**` (economy, folk minds, jobs), `game/src/view/**`, `game/src/shots/**`, `game/src/data/**`, `game/src/art/kit.js`, `game/style/tokens.css` |
| land | `game/src/land/**` |
| rooms-a | `game/src/buildings/{cot,rowhouse,hearthhall,bathhouse,infirmary,bakehouse,fishweir,brewhouse,sheepfold,larder,well,cistern,settlingpond,coppice,sawpit,alumpit,ashburner,clothhall,stackyard,staithe,guildhall,bellcote,alehouse}.js` |
| rooms-b | `game/src/buildings/{maddervat,woadvat,weldkettle,mordantshed,patternloft,scourhouse,spinnery,loomhouse,fullingmill}.js`, `game/src/folk/draw*.js` |
| hud | `game/src/hud/**`, `game/style/hud.css` |
| books | `game/src/books/**`, `game/style/books.css` |
| content | `game/src/almanac/**` |
