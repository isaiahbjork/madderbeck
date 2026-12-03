// Before you build, the colony tells you what the building would do here: what water a vat would be
// fed (and so what colour it would dye), which intakes downstream its stain would reach and when,
// and whether a clear-water trade would be drinking someone else's liquor.
import { stainAt, stainTotal, colourOf, hoursDownstream, worstStainAhead, TAINT } from '../beck/whatYouPourUpstreamTheyDrinkBelow.js';
import { fedWaterInWords, whatThisVatWillDye } from '../beck/coloursMixInTheVat.js';
import { canBuildHere, canAfford, footprintAt } from './whereBuildingsMayStand.js';
import { GOODS } from '../data/goods.js';

const CLEAR_TRADES = { well: 'WELL', brewhouse: 'BREWHOUSE', fishweir: 'TROUT WEIR', scourhouse: 'SCOURING HOUSE', fullingmill: 'FULLING MILL', bathhouse: 'WASH HOUSE' };

export function ghostAt(state, def, tx, ty) {
  const fp = footprintAt(state, def, tx, ty);
  const can = canBuildHere(state, def, fp.x, fp.y, fp.w, fp.h);
  const lines = [];
  let ok = can.ok, why = can.why || '';
  if (ok && def.tier > state.charter.tier) { ok = false; why = `unlocks at charter tier ${def.tier + 1}`; }
  if (ok && !canAfford(state.goods, def.cost)) {
    ok = false;
    why = 'short of ' + Object.entries(def.cost).filter(([g, n]) => (state.goods[g] || 0) < n).map(([g, n]) => `${Math.ceil(n - (state.goods[g] || 0))} ${g}`).join(', ');
  }
  if (can.ok && can.reach >= 0) {
    const fed = stainAt(state.water, can.reach);
    if (def.dye) {
      const w = fedWaterInWords(def, fed);
      const makes = whatThisVatWillDye(def, fed);
      lines.push({ tone: w.tone, text: `${w.text}${makes ? `, ${GOODS[makes].price} coin a bolt` : ''}` });
      for (const b of state.buildings) {
        if (!CLEAR_TRADES[b.id] || b.reach <= can.reach) continue;
        const h = Math.max(1, Math.round(hoursDownstream(state.water, can.reach, b.reach)));
        lines.push({ tone: 'bad', text: `its ${{ R: 'red', B: 'blue', Y: 'yellow' }[def.dye]} reaches the ${CLEAR_TRADES[b.id]} in ${h} h` });
        if (lines.length >= 4) break;
      }
      const vatBelow = state.buildings.find((b) => b.def.dye && b.reach > can.reach && b.def.dye !== def.dye);
      if (vatBelow) lines.push({ tone: 'good', text: `feeds the ${vatBelow.def.name.toUpperCase()} below: ${mixName(def.dye, vatBelow.def.dye)}` });
    } else if (def.water === 'clear') {
      const s = stainTotal(fed);
      lines.push(s >= TAINT ? { tone: 'bad', text: `intake runs ${colourOf(fed).toUpperCase()} now (${Math.round(s * 100)}%)` } : { tone: 'good', text: 'intake runs clear now' });
      const above = state.buildings.filter((b) => b.def.pours && b.reach >= 0 && b.reach < can.reach).sort((a, b) => b.reach - a.reach)[0];
      if (above) lines.push({ tone: 'warn', text: `${above.def.name.toUpperCase()} pours ${can.reach - above.reach} reaches upstream` });
    } else if (def.cleans || def.holds) {
      const keep = 1 - (def.cleans || def.holds);
      lines.push({ tone: 'good', text: `catches ${Math.round((1 - keep) * 100)}% of the colour passing here` });
      const well = state.buildings.find((b) => b.id === 'well' && b.built >= 1 && b.reach > can.reach);
      if (well) {
        const now = worstStainAhead(state.water, well.reach, 24);
        const after = worstStainAhead(state.water, well.reach, 24, { filterAt: can.reach, keep });
        if (now >= 0.05) lines.push({ tone: after < TAINT ? 'good' : 'warn', text: `THE WELL, NEXT 24 H: ${Math.round(now * 100)}% STAIN → ${Math.round(after * 100)}%${after < TAINT ? ' · SAFE' : ''}` });
      }
    }
    if (def.dye) {
      const well = state.buildings.find((b) => b.id === 'well' && b.built >= 1 && b.reach > can.reach);
      if (well) {
        const now = worstStainAhead(state.water, well.reach, 24);
        const after = worstStainAhead(state.water, well.reach, 24, { pour: { reach: can.reach, R: 0, B: 0, Y: 0, M: 0, ...def.pours } });
        const pct = (v) => Math.min(100, Math.round(v * 100));
        if (after - now > 0.03) lines.splice(1, 0, { tone: 'bad', text: `THE WELL, NEXT 24 H: ${pct(now)}% STAIN → ${pct(after)}%` });
      }
    }
  }
  if (lines.length < 4) lines.push({ tone: 'plain', text: `COSTS ${Object.entries(def.cost).map(([g, n]) => `${n} ${g.toUpperCase()}`).join(' · ')}` });
  if (def.stink) lines.push({ tone: 'warn', text: `stinks: homes within ${def.stink} tiles lose cheer` });
  if (def.houses) lines.push({ tone: 'good', text: `beds for ${def.houses}` });
  if (def.warm) lines.push({ tone: 'good', text: `warms every home within ${def.warm} tiles, burns logs` });
  return { id: def.id, def, x: fp.x, y: fp.y, w: fp.w, h: fp.h, ok, why, reach: can.reach ?? -1, lines: lines.slice(0, 4) };
}

function mixName(a, b) {
  const pair = [a, b].sort().join('');
  return { BR: 'PURPLE', BY: 'GREEN', RY: 'MARIGOLD' }[pair] || 'MUD';
}
