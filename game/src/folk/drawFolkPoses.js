// Every working pose a colonist can strike, as a small rig for drawFolk: where the two hands are,
// how the legs move, how the body bobs, and the tool or load drawn under (behind the body) or over
// it. `view` is 'front' (facing down), 'side' (facing right; left is the mirror) or 'back'.
// hands[0] is the near/right hand, hands[1] the far/left one. Everything is world px from the feet.
import { P } from '../art/kit.js';
import {
  drawPaddle, drawHammer, drawAxe, drawSaw, drawSpade, drawSickle, drawStalks, drawSeedFling, drawSeedBag,
  drawRod, drawMug, drawBowl, drawSpoon, drawYoke, drawLoad, drawFlecks,
} from './drawFolkTools.js';

const lerp = (a, b, k) => a + (b - a) * k;
const at = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];

function rest(view) {
  return view === 'side' ? [[0.9, -4.4], [-0.3, -4.4]] : [[3.3, -4.6], [-3.3, -4.6]];
}

// a hand swinging an implement: u = 0 struck down, 1 raised. Returns the hand and the haft angle.
function swing(view, u) {
  if (view === 'side') {
    const a = lerp(0.75, -2.1, u);
    return { hand: [0.6 + Math.cos(a) * 3.8, -7.6 + Math.sin(a) * 3.8], a };
  }
  const a = lerp(1.1, -1.75, u);
  return { hand: [2.7 + Math.cos(a) * 2.2, -7.8 + Math.sin(a) * 3.8], a };
}

const strokeOf = (t, speed, up = 0.7) => {
  const p = (t * speed) % 1;
  return { p, u: p < up ? p / up : 1 - (p - up) / (1 - up) };
};

export const POSES = {
  idle(t, view) {
    return { legs: 'stand', bob: (Math.sin(t * 2) + 1) * 0.15, hands: rest(view) };
  },

  walk(t, view) {
    const step = t * 9, s = Math.sin(step);
    const hands = view === 'side'
      ? [[0.7 + s * 1.8, -4.5 + Math.abs(s) * 0.3], [-0.3 - s * 1.8, -4.5]]
      : [[3.4, -4.6 + s * 0.7], [-3.4, -4.6 - s * 0.7]];
    return { legs: 'walk', step, bob: Math.abs(Math.sin(step)) * 0.7, hands };
  },

  carry(t, view, f) {
    const step = t * 8;
    const hands = view === 'side' ? [[1.4, -14], [-0.4, -14.2]] : [[2.5, -14], [-2.5, -14]];
    const good = f?.carry;
    return {
      legs: 'walk', step, bob: Math.abs(Math.sin(step)) * 0.5, hands,
      over: (ctx) => drawLoad(ctx, good || 'cloth', view === 'side' ? 0.5 : 0, -16),
    };
  },

  haul(t, view) {
    const step = t * 7;
    const sway = Math.sin(step) * 0.5;
    return {
      legs: 'walk', step, bob: Math.abs(Math.sin(step)) * 0.4,
      hands: view === 'side' ? [[2.4, -8.3], [-1.6, -8.3]] : [[4, -8.3], [-4, -8.3]],
      mid: (ctx) => drawYoke(ctx, sway),
    };
  },

  stir(t, view) {
    const a = t * 3.2, c = Math.cos(a), s = Math.sin(a);
    let top, tip;
    if (view === 'side') { top = [-2 + c * 0.6, -12.6]; tip = [7.2 + c * 2.2, -0.4 + s * 0.9]; }
    else if (view === 'back') { top = [2.6 + c * 0.6, -14.2]; tip = [1.4 + c * 2.4, -6 + s * 0.8]; }
    else { top = [-1.6 + c * 0.6, -13]; tip = [3.6 + c * 2.6, 1.4 + s * 1]; }
    const hands = view === 'back' ? [[2.8 + c * 0.5, -9.4], [-1.2 + c * 0.5, -9]] : [at(top, tip, 0.5), at(top, tip, 0.28)];
    const tool = (ctx) => drawPaddle(ctx, top, tip);
    return { legs: 'stand', bob: 0, lean: c * 0.4, hands, [view === 'back' ? 'under' : 'over']: tool };
  },

  hammer(t, view) {
    const { p, u } = strokeOf(t, 1.5);
    const { hand, a } = swing(view, u);
    const hx = hand[0] + Math.cos(a) * 3.4, hy = hand[1] + Math.sin(a) * 3.4;
    const tool = (ctx) => {
      drawHammer(ctx, hand, a);
      if (p > 0.7 && u < 0.35) drawFlecks(ctx, hx, hy, P.fireHot, 3, 2.2 + (1 - u) * 0.8);
    };
    const other = view === 'side' ? [2.6, -4.2] : [-2.6, -4.2];
    return { legs: 'stand', bob: u < 0.15 ? -0.3 : 0, hands: [hand, other], [view === 'back' ? 'under' : 'over']: tool };
  },

  chop(t, view) {
    const { p, u } = strokeOf(t, 1.2, 0.65);
    const { hand, a } = swing(view, u);
    const near = [hand[0] - Math.cos(a) * 0.4, hand[1] - Math.sin(a) * 0.4];
    const far = [hand[0] - Math.cos(a) * 1.6, hand[1] - Math.sin(a) * 1.6];
    const hx = hand[0] + Math.cos(a) * 4.4, hy = hand[1] + Math.sin(a) * 4.4;
    const tool = (ctx) => {
      drawAxe(ctx, near, a);
      if (p > 0.65 && u < 0.4) drawFlecks(ctx, hx, hy, P.plankLight, 4, 2.6 + (1 - u));
    };
    return { legs: 'stand', bob: u < 0.2 ? -0.5 : 0, lean: (1 - u) * 0.5, hands: [near, far], [view === 'back' ? 'under' : 'over']: tool };
  },

  saw(t, view) {
    const s = Math.sin(t * 7);
    let hand, a;
    if (view === 'side') { hand = [2.4 + s * 1.6, -5.4]; a = 0.45; }
    else if (view === 'back') { hand = [1, -7.4 + s * 1.2]; a = -1.45; }
    else { hand = [1.2, -5.8 + s * 1.2]; a = 1.4; }
    const far = [hand[0] - 0.9, hand[1] + 0.3];
    const tool = (ctx) => {
      drawSaw(ctx, hand, a, 7);
      const ph = (t * 2) % 1;
      ctx.fillStyle = P.plankLight;
      const bx = hand[0] + Math.cos(a) * 4.5, by = hand[1] + Math.sin(a) * 4.5;
      ctx.beginPath(); ctx.arc(bx + 0.8, by + 1.4 + ph * 2, 0.45, 0, 6.28); ctx.fill();
    };
    return { legs: 'stand', bob: Math.abs(s) * 0.2, lean: s * 0.3, hands: [hand, far], [view === 'back' ? 'under' : 'over']: tool };
  },

  dig(t, view) {
    const p = (t * 1.1) % 1;
    const push = p < 0.55 ? p / 0.55 : 1 - (p - 0.55) / 0.45;
    let top, tip;
    if (view === 'side') { top = [2.2, -9.6 + push * 2]; tip = [4.6 - (1 - push) * 0.6, -1.2 + push * 1.8 - (p > 0.55 ? (1 - push) * 1.6 : 0)]; }
    else if (view === 'back') { top = [1.8, -11 + push * 2]; tip = [1.4, -6 + push]; }
    else { top = [2, -9.4 + push * 2]; tip = [2.8, 0.8 + push * 1.4 - (p > 0.55 ? (1 - push) * 1.6 : 0)]; }
    const tool = (ctx) => {
      drawSpade(ctx, top, tip);
      if (p > 0.6) {
        const k = (p - 0.6) / 0.4;
        const cx = tip[0] + k * 4 * (view === 'front' ? 1 : 1), cy = tip[1] - 2 - Math.sin(k * Math.PI) * 3;
        ctx.fillStyle = P.soilDark; ctx.beginPath(); ctx.arc(cx, cy, 0.9, 0, 6.28); ctx.fill();
      }
    };
    return { legs: 'stand', bob: -push * 0.6, lean: push * 0.4, hands: [at(top, tip, 0.05), at(top, tip, 0.35)], [view === 'back' ? 'under' : 'over']: tool };
  },

  reap(t, view) {
    const s = Math.sin(t * 4.5);
    let hand, a, far;
    if (view === 'side') { hand = [2.6 + s * 1.8, -3.6 - (1 - Math.abs(s)) * 0.4]; a = -0.3 + s * 0.6; far = [1.6, -6.2]; }
    else if (view === 'back') { hand = [s * 3.4, -6.4]; a = -1.6 + s * 0.6; far = [-2.4, -7.6]; }
    else { hand = [s * 3.6, -3.4]; a = 0.2 + s * 0.8; far = [-2.8, -5.6]; }
    const tool = (ctx) => { drawSickle(ctx, hand, a); drawStalks(ctx, far); };
    return { legs: 'stand', bob: -0.7, lean: 0.6, hands: [hand, far], [view === 'back' ? 'under' : 'over']: tool };
  },

  sow(t, view) {
    const s = Math.sin(t * 3);
    const hand = view === 'side' ? [1.8 + (s + 1) * 1.5, -7 + s * 1.4] : [2.6 + s * 2.4, -6.6 - Math.abs(s) * 1.4];
    const far = view === 'side' ? [-1.4, -4.8] : [-3.2, -5];
    const bag = view === 'side' ? [-1.8, -4.2] : [-3.2, -4.2];
    return {
      legs: 'walk', step: t * 3.5, bob: Math.abs(Math.sin(t * 3.5)) * 0.4, hands: [hand, far],
      mid: (ctx) => drawSeedBag(ctx, bag[0], bag[1]),
      over: (ctx) => drawSeedFling(ctx, hand, view === 'back' ? 0.6 : 1, t),
    };
  },

  weave(t, view) {
    const s = Math.sin(t * 5), beat = Math.max(0, Math.sin(t * 2.5)) * 0.8;
    const hands = view === 'side'
      ? [[3.2 + s * 0.6 - beat, -5.6], [2.6 - s * 0.6 - beat, -6]]
      : view === 'back' ? [[2.6 + s * 1.4, -7.8], [-2.6 + s * 1.4, -7.8]]
      : [[1.8 + s * 1.6, -5.2 + beat * 0.3], [-1.8 + s * 1.6, -5.2 + beat * 0.3]];
    const shuttle = (ctx) => {
      const h = hands[0];
      ctx.beginPath(); ctx.ellipse(h[0] + 0.8, h[1] - 0.2, 1.6, 0.7, 0, 0, 6.28);
      ctx.fillStyle = P.plankLight; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5; ctx.stroke();
    };
    return { legs: 'seated', bob: 0, hands, [view === 'back' ? 'under' : 'over']: shuttle };
  },

  spin(t, view) {
    const a = t * 5;
    const crank = view === 'side' ? [3 + Math.cos(a) * 1.1, -5.6 + Math.sin(a) * 1.1] : [2.8 + Math.cos(a) * 1.1, -5.6 + Math.sin(a) * 1.1];
    const draw = (Math.sin(t * 1.7) + 1) / 2;
    const pull = view === 'side' ? [1.2 - draw * 1.4, -7.2] : [-2.4 - draw * 1.6, -6.8];
    const yarn = (ctx) => {
      ctx.strokeStyle = P.wool; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(pull[0], pull[1]); ctx.lineTo(pull[0] + (view === 'side' ? 3.4 : 3.2), pull[1] + 1.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(pull[0] - 0.6, pull[1] - 0.5, 1.1, 0, 6.28);
      ctx.fillStyle = P.wool; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 0.4; ctx.stroke();
    };
    return { legs: 'seated', bob: 0, hands: [crank, pull], [view === 'back' ? 'under' : 'over']: yarn };
  },

  fish(t, view) {
    const tw = Math.sin(t * 1.3) * 0.4, bobY = Math.sin(t * 2.5) * 0.5;
    let hand, tip, bob;
    if (view === 'side') { hand = [2.2, -6]; tip = [10, -14.5 + tw]; bob = [11, -0.6 + bobY]; }
    else if (view === 'back') { hand = [1.6, -7.6]; tip = [4.6, -18 + tw]; bob = [5.6, -21 + bobY]; }
    else { hand = [2.4, -5.6]; tip = [8, -12 + tw]; bob = [8.8, 2.4 + bobY]; }
    const tool = (ctx) => drawRod(ctx, hand, tip, bob);
    return { legs: 'stand', bob: 0, hands: [hand, [hand[0] - 1.2, hand[1] + 0.8]], [view === 'back' ? 'under' : 'over']: tool };
  },

  drink(t, view) {
    const p = (t * 0.5) % 1;
    const lift = p < 0.2 ? p / 0.2 : p < 0.55 ? 1 : p < 0.75 ? 1 - (p - 0.55) / 0.2 : 0;
    const hand = view === 'side' ? at([1.6, -5], [2.6, -9.6], lift) : view === 'back' ? at([3, -5], [1.6, -9.4], lift) : at([3.2, -5], [1, -9.4], lift);
    const tool = (ctx) => drawMug(ctx, hand);
    return { legs: 'stand', bob: 0, headTilt: lift, hands: [hand, rest(view)[1]], [view === 'back' ? 'under' : 'over']: tool };
  },

  eat(t, view) {
    const q = (Math.sin(t * 3) + 1) / 2;
    const bowl = view === 'side' ? [2.4, -5.2] : [-0.4, -5];
    const spoon = view === 'side' ? at([2.8, -6], [2.4, -9.6], q) : at([1, -5.8], [0.6, -9.4], q);
    const far = view === 'side' ? [1.6, -5] : [-1.8, -5];
    const tool = (ctx) => { drawBowl(ctx, bowl[0], bowl[1]); drawSpoon(ctx, spoon); };
    return { legs: 'stand', bob: 0, hands: [spoon, far], [view === 'back' ? 'under' : 'over']: tool };
  },

  cheer(t, view) {
    const w = Math.sin(t * 12) * 0.5;
    const hands = view === 'side' ? [[2.2 + w, -13.8], [-1.4 - w, -13.6]] : [[4.4 + w, -13.4], [-4.4 - w, -13.4]];
    const sparkle = (ctx) => {
      const k = (Math.sin(t * 6) + 1) / 2;
      ctx.fillStyle = P.yellow;
      for (const [x, y] of [[-5.5, -16.5], [5.5, -17]]) {
        ctx.beginPath(); ctx.moveTo(x, y - 1.3 * k - 0.4); ctx.lineTo(x + 0.4, y); ctx.lineTo(x, y + 1.3 * k + 0.4); ctx.lineTo(x - 0.4, y); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 1.3 * k - 0.4, y); ctx.lineTo(x, y + 0.4); ctx.lineTo(x + 1.3 * k + 0.4, y); ctx.lineTo(x, y - 0.4); ctx.closePath(); ctx.fill();
      }
    };
    return { legs: 'stand', bob: Math.abs(Math.sin(t * 6)) * 1.6, hands, over: sparkle };
  },
};
