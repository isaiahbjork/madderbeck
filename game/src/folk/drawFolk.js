// One colonist, drawn chunky and small in 3/4 top-down view: a big round head, a short tunic in
// their trade's colour, little legs, a soft shadow at the feet. The pose (drawFolkPoses) moves the
// hands and legs and puts the right tool in them; dir turns them to face down, left, right or up.
// ctx is already translated to the folk's FEET; the figure stands about 9 x 13 world px above it.
import { P, mix, rr, paint, disc } from '../art/kit.js';
import { lookFor } from './looksOfTheFolk.js';
import { POSES } from './drawFolkPoses.js';
import { drawLyingFolk } from './drawFolkLying.js';

const TAU = Math.PI * 2;
const HEAD_Y = -11.2, HEAD_R = 2.9;
const looks = new Map();
const shades = new Map();

function lookOf(f) {
  if (f.look && f.look.tunic) return f.look;
  const key = `${f.id}|${f.trade}`;
  let l = looks.get(key);
  if (!l) { l = lookFor(f.id | 0, f.trade); looks.set(key, l); }
  return l;
}

// the tunic's shaded side and lit shoulder, cached per colour
function tonesOf(c) {
  let s = shades.get(c);
  if (!s) { s = { dark: mix(c, P.ink, 0.28), light: mix(c, P.linen, 0.35), sleeve: mix(c, P.ink, 0.12) }; shades.set(c, s); }
  return s;
}

export function drawFolk(ctx, f, env) {
  const clock = env?.t || 0;
  const t = clock + ((f.id | 0) * 0.613) % 7;
  const look = lookOf(f);
  const skin = P.skin[look.skin | 0] || P.skin[0];
  const pose = f.pose === 'sleep' && f.sick ? 'sick' : (f.pose || 'idle');

  if (f.selected) selectionRing(ctx, clock);
  if (pose === 'sleep' || pose === 'sick') { drawLyingFolk(ctx, f, look, skin, t, pose === 'sick'); return; }

  const dir = f.dir | 0;
  const view = dir === 0 ? 'front' : dir === 3 ? 'back' : 'side';
  const rig = (POSES[pose] || POSES.idle)(t, view, f);
  const tones = tonesOf(look.tunic || P.cloth);

  ctx.fillStyle = P.shadow;
  ctx.beginPath(); ctx.ellipse(0.6, 0.1, 4.2, 1.6, 0, 0, TAU); ctx.fill();

  ctx.save();
  if (dir === 1) ctx.scale(-1, 1);
  if (rig.legs === 'seated') stool(ctx);
  ctx.translate(0, -(rig.bob || 0));
  if (rig.under) rig.under(ctx);
  legs(ctx, rig, view);
  const sit = rig.legs === 'seated' ? 2.2 : 0;
  if (sit) ctx.translate(0, sit);
  const lean = rig.lean || 0;
  if (view === 'side') arm(ctx, [-0.4 + lean, -7.6], rig.hands[1], tones.dark, skin);
  torso(ctx, view, look, tones, lean);
  if (rig.mid) rig.mid(ctx);
  if (view === 'side') arm(ctx, [0.6 + lean, -7.6], rig.hands[0], tones.sleeve, skin);
  else {
    arm(ctx, [-2.7 + lean, -7.8], rig.hands[1], tones.sleeve, skin);
    arm(ctx, [2.7 + lean, -7.8], rig.hands[0], tones.sleeve, skin);
  }
  head(ctx, view, look, skin, lean * 1.4, rig.headTilt || 0);
  if (rig.over) rig.over(ctx);
  ctx.restore();
}

function selectionRing(ctx, t) {
  const p = Math.sin(t * 5) * 0.4;
  ctx.beginPath(); ctx.ellipse(0.3, 0.2, 6.4 + p, 2.9 + p * 0.4, 0, 0, TAU);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = P.fireHot; ctx.lineWidth = 1.3; ctx.stroke();
}

function stool(ctx) {
  ctx.fillStyle = P.shadow; rr(ctx, -2.6, -2, 6.4, 3, 1); ctx.fill();
  rr(ctx, -3, -3.2, 6, 3, 1); paint(ctx, P.woodLight, 0.7);
}

const HOSE = mix(P.woodDark, P.ink, 0.35);

function legs(ctx, rig, view) {
  if (rig.legs === 'seated') {
    // knees forward, feet just showing past the stool
    if (view === 'side') {
      leg(ctx, 0.2, -2.6, 3.2, -2.4); leg(ctx, 3.2, -2.4, 3.4, -0.3);
    } else if (view === 'front') {
      leg(ctx, -1.3, -2.4, -1.4, 0); leg(ctx, 1.3, -2.4, 1.4, 0);
    }
    return;
  }
  if (rig.legs === 'walk') {
    const s = Math.sin(rig.step || 0);
    if (view === 'side') {
      leg(ctx, -0.1, -3, -0.2 - s * 1.7, -0.2 + Math.max(0, -s) * -0.5);
      leg(ctx, 0.3, -3, 0.4 + s * 1.7, -0.2 + Math.max(0, s) * -0.5);
    } else {
      leg(ctx, -1.3, -3, -1.3, -Math.max(0, s) * 1.3);
      leg(ctx, 1.3, -3, 1.3, -Math.max(0, -s) * 1.3);
    }
    return;
  }
  if (view === 'side') { leg(ctx, -0.6, -3, -0.7, 0); leg(ctx, 0.8, -3, 0.9, 0); }
  else { leg(ctx, -1.3, -3, -1.3, 0); leg(ctx, 1.3, -3, 1.3, 0); }
}

function leg(ctx, x1, y1, x2, y2) {
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = HOSE; ctx.lineWidth = 1.5; ctx.stroke();
}

function arm(ctx, sh, hand, sleeve, skin) {
  if (!hand) return;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sh[0], sh[1]); ctx.lineTo(hand[0], hand[1]);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = sleeve; ctx.lineWidth = 1.4; ctx.stroke();
  disc(ctx, hand[0], hand[1], 0.95, skin, 0.5);
}

function torsoPath(ctx, view, lean) {
  const tw = view === 'side' ? 2.5 : 3.1, bw = view === 'side' ? 2.9 : 3.7;
  ctx.beginPath();
  ctx.moveTo(-tw + lean, -7.4);
  ctx.quadraticCurveTo(-tw + lean, -8.8, -tw + 1.4 + lean, -8.8);
  ctx.lineTo(tw - 1.4 + lean, -8.8);
  ctx.quadraticCurveTo(tw + lean, -8.8, tw + lean, -7.4);
  ctx.lineTo(bw, -2.4);
  ctx.quadraticCurveTo(0, -1.7, -bw, -2.4);
  ctx.closePath();
  return bw;
}

function torso(ctx, view, look, tones, lean) {
  const tunic = look.tunic || P.cloth;
  const bw = torsoPath(ctx, view, lean);
  ctx.fillStyle = tunic; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = tones.dark; ctx.fillRect(bw - 1.8, -9, 3, 7);
  ctx.fillStyle = tones.light; ctx.fillRect(-bw + lean, -8.8, 2, 1.6);
  ctx.fillStyle = tones.dark; ctx.fillRect(-4, -4.7, 8, 0.7);
  if (look.apron) {
    // a big work apron: bib and skirt from the front, a strip from the side, its ties from behind
    ctx.fillStyle = look.apron;
    if (view === 'front') {
      ctx.fillRect(-2.6 + lean * 0.5, -6.3, 5.2, 4.4);
      ctx.fillRect(-1.3 + lean * 0.8, -8.8, 2.6, 2.6);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(-2.2 + lean * 0.5, -6, 1, 3.6);
    } else if (view === 'side') {
      ctx.fillRect(0.9 + lean * 0.6, -8.4, 4, 6.4);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(1.3 + lean * 0.6, -6, 0.8, 3.4);
    } else {
      ctx.fillRect(-4, -5, 8, 1);
      ctx.beginPath(); ctx.arc(-0.8, -4.5, 0.9, 0, TAU); ctx.arc(0.8, -4.5, 0.9, 0, TAU); ctx.fill();
      ctx.fillRect(-0.5, -4.4, 1, 2.4);
    }
  }
  ctx.restore();
  torsoPath(ctx, view, lean);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 0.85; ctx.lineJoin = 'round'; ctx.stroke();
}

function head(ctx, view, look, skin, dx, tilt) {
  const hx = dx, hy = HEAD_Y - tilt * 0.3, r = HEAD_R;
  const hair = look.hair || P.woodDark;
  disc(ctx, hx, hy, r, skin, 0.85);
  if (view === 'back') {
    disc(ctx, hx, hy, r, hair, 0.85);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(hx - 0.9, hy - 1, 1, 0, TAU); ctx.fill();
  } else if (view === 'side') {
    ctx.beginPath(); ctx.arc(hx, hy, r + 0.15, 1.65, 5.75);
    ctx.quadraticCurveTo(hx + 0.4, hy - 0.6, hx - 0.2, hy + r * 0.95);
    ctx.closePath(); paint(ctx, hair, 0.7);
    ctx.fillStyle = P.ink; ctx.beginPath(); ctx.arc(hx + 1.55, hy + 0.35, 0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(217,80,43,0.3)'; ctx.beginPath(); ctx.arc(hx + 1.4, hy + 1.5, 0.6, 0, TAU); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(hx, hy, r + 0.15, 2.75, 6.68);
    ctx.quadraticCurveTo(hx + 0.8, hy - 1.4, hx, hy - 0.9);
    ctx.quadraticCurveTo(hx - 0.8, hy - 1.4, hx - r * 0.95, hy + 1.1);
    ctx.closePath(); paint(ctx, hair, 0.7);
    ctx.fillStyle = P.ink;
    ctx.beginPath(); ctx.arc(hx - 1.1, hy + 0.5, 0.45, 0, TAU); ctx.arc(hx + 1.1, hy + 0.5, 0.45, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(217,80,43,0.3)';
    ctx.beginPath(); ctx.arc(hx - 1.8, hy + 1.4, 0.6, 0, TAU); ctx.arc(hx + 1.8, hy + 1.4, 0.6, 0, TAU); ctx.fill();
  }
  hat(ctx, view, look, hx, hy, r);
}

function hat(ctx, view, look, hx, hy, r) {
  const kind = look.hat | 0;
  if (kind === 1) {
    const cloth = mix(P.linen, look.apron || look.tunic || P.red, 0.45);
    ctx.beginPath(); ctx.arc(hx, hy - 0.2, r + 0.35, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(hx, hy - 1.4, hx - r - 0.3, hy - 0.3);
    ctx.closePath(); paint(ctx, cloth, 0.7);
    const kx = view === 'side' ? hx - r - 0.4 : view === 'back' ? hx : null;
    if (kx != null) {
      ctx.beginPath(); ctx.moveTo(kx, hy - 0.6); ctx.lineTo(kx - (view === 'side' ? 1.6 : 1), hy + 1.2); ctx.lineTo(kx + (view === 'side' ? 0.4 : 1), hy + 1.2); ctx.closePath();
      paint(ctx, cloth, 0.6);
    }
  } else if (kind === 2) {
    ctx.beginPath(); ctx.ellipse(hx, hy - 1.5, 4.7, 2, 0, 0, TAU); paint(ctx, P.straw, 0.75);
    ctx.beginPath(); ctx.ellipse(hx, hy - 2.5, 2.5, 1.7, 0, 0, TAU); paint(ctx, P.strawDark, 0.7);
    ctx.fillStyle = P.ember; ctx.fillRect(hx - 2.4, hy - 1.9, 4.8, 0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(hx - 1, hy - 3, 1.1, 0.5, 0, 0, TAU); ctx.fill();
  } else if (kind === 3) {
    const cap = mix(look.tunic || P.wood, P.ink, 0.4);
    ctx.beginPath(); ctx.arc(hx, hy - 0.3, r + 0.3, Math.PI, TAU); ctx.closePath(); paint(ctx, cap, 0.7);
    if (view === 'side') { ctx.beginPath(); ctx.ellipse(hx + r, hy - 0.4, 1.8, 0.7, 0, 0, TAU); paint(ctx, cap, 0.6); }
    else if (view === 'front') { ctx.beginPath(); ctx.ellipse(hx, hy - 0.2, r - 0.2, 0.8, 0, 0, TAU); paint(ctx, cap, 0.6); }
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.arc(hx - 1, hy - 1.9, 0.8, 0, TAU); ctx.fill();
  }
}
