// Which drawing each building uses. Rooms and yards have a file each under buildings/; plots,
// the tenter ground, reed beds and spans are painted with the land.
import { draw as cot } from '../buildings/cot.js';
import { draw as rowhouse } from '../buildings/rowhouse.js';
import { draw as hearthhall } from '../buildings/hearthhall.js';
import { draw as bathhouse } from '../buildings/bathhouse.js';
import { draw as infirmary } from '../buildings/infirmary.js';
import { draw as bakehouse } from '../buildings/bakehouse.js';
import { draw as fishweir } from '../buildings/fishweir.js';
import { draw as brewhouse } from '../buildings/brewhouse.js';
import { draw as sheepfold } from '../buildings/sheepfold.js';
import { draw as larder } from '../buildings/larder.js';
import { draw as well } from '../buildings/well.js';
import { draw as cistern } from '../buildings/cistern.js';
import { draw as settlingpond } from '../buildings/settlingpond.js';
import { draw as maddervat } from '../buildings/maddervat.js';
import { draw as woadvat } from '../buildings/woadvat.js';
import { draw as weldkettle } from '../buildings/weldkettle.js';
import { draw as mordantshed } from '../buildings/mordantshed.js';
import { draw as patternloft } from '../buildings/patternloft.js';
import { draw as scourhouse } from '../buildings/scourhouse.js';
import { draw as spinnery } from '../buildings/spinnery.js';
import { draw as loomhouse } from '../buildings/loomhouse.js';
import { draw as fullingmill } from '../buildings/fullingmill.js';
import { draw as coppice } from '../buildings/coppice.js';
import { draw as sawpit } from '../buildings/sawpit.js';
import { draw as alumpit } from '../buildings/alumpit.js';
import { draw as ashburner } from '../buildings/ashburner.js';
import { draw as clothhall } from '../buildings/clothhall.js';
import { draw as stackyard } from '../buildings/stackyard.js';
import { draw as staithe } from '../buildings/staithe.js';
import { draw as guildhall } from '../buildings/guildhall.js';
import { draw as bellcote } from '../buildings/bellcote.js';
import { draw as alehouse } from '../buildings/alehouse.js';
import { drawPlot } from '../land/drawCropPlots.js';
import { draw as tenterground } from '../land/drawTenterGround.js';
import { draw as reedbed } from '../land/drawReedBed.js';
import { drawBridge, drawSluice } from '../land/drawBridgeAndSluice.js';
import { drawSite } from '../buildings/drawConstructionSite.js';

const DRAW = {
  cot, rowhouse, hearthhall, bathhouse, infirmary, bakehouse, fishweir, brewhouse, sheepfold, larder, well, cistern,
  settlingpond, maddervat, woadvat, weldkettle, mordantshed, patternloft, scourhouse, spinnery, loomhouse, fullingmill,
  coppice, sawpit, alumpit, ashburner, clothhall, stackyard, staithe, guildhall, bellcote, alehouse, tenterground, reedbed,
  grainplot: drawPlot, kaleyard: drawPlot, madderplot: drawPlot, woadplot: drawPlot, weldplot: drawPlot,
  bridge: drawBridge, sluice: drawSluice,
};

// Draws one building at its place in world px (ctx is in world px, untranslated).
export function drawBuilding(ctx, b, env) {
  ctx.save();
  ctx.translate(b.x * 16, b.y * 16);
  try {
    if (b.built < 1) drawSite(ctx, b, env);
    else (DRAW[b.id] || drawSite)(ctx, b, env);
  } catch (e) {
    if (!drawBuilding.warned) { console.error(`draw ${b.id}:`, e); drawBuilding.warned = true; }
  }
  ctx.restore();
}

// Lies flat on the ground (folk walk over it), rather than standing up with walls.
export function liesFlat(b) {
  return b.def.kind === 'plot' || b.def.kind === 'span' || b.id === 'settlingpond' || b.id === 'fishweir' || b.id === 'staithe' || b.id === 'reedbed' || b.id === 'tenterground';
}
