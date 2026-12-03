// The one look every drawn thing in Madderbeck shares: a pale chalk-and-sage valley so the three
// dyes sing, indigo ink outlines (never black), light from the north-west, shadows to the south-east.
// Everything is drawn in WORLD pixels (16 to a tile); the camera scales it, so 1 here is ~1.5 on screen.

export const TILE = 16;

export const P = {
  ink: '#27304a',        // every outline
  inkSoft: 'rgba(39,48,74,0.55)',
  shadow: 'rgba(31,42,68,0.20)',
  linen: '#f5efdf',      // UI paper, limewash walls
  linenDark: '#d9cfb5',
  // land, by season: [spring, summer, autumn, winter]
  meadow: ['#bcd596', '#c3cf9a', '#d3c58d', '#eef1ee'],
  meadowDab: ['#a9c784', '#b3c287', '#c4b47a', '#dfe5e4'],
  meadowLight: ['#cfe3ad', '#d2dbad', '#dfd3a0', '#f8faf8'],
  bank: ['#d9cfa5', '#dccfa0', '#d6c497', '#e3e3dc'],
  path: '#e6dcc0',
  pathEdge: '#cdbf9c',
  canopy: ['#6fa873', '#5f8f6b', '#c9783a', '#8f9aa0'],
  canopyDark: ['#4f8a5e', '#3f6f58', '#a55a2b', '#6f7a84'],
  canopyLight: ['#93c58a', '#7fae7f', '#e3a04f', '#b9c2c6'],
  trunk: '#7a5a43',
  rock: '#cfc8bb', rockDark: '#aaa39a', rockLight: '#e6e1d6',
  soil: '#9a7654', soilDark: '#7d5e42', soilLight: '#b48f69',
  // the beck
  water: '#8fd0d6', waterDeep: '#6bb9c6', waterLight: '#c8eef0', ice: '#e4f1f4',
  // the three dyes and what they make together
  red: '#c2362b', blue: '#2e4fa3', yellow: '#e8b923',
  purple: '#7a3b98', green: '#3f9150', orange: '#e0762a', mud: '#7a5a43', muck: '#8a836f',
  // made things
  wall: '#f1e9d6', wallFace: '#cdbfa2', wallDark: '#a8997c',
  plank: '#d6a868', plankDark: '#b98a4e', plankLight: '#e6c38c',
  flag: '#d8d2c4', flagDark: '#bdb6a6',
  earth: '#b89a74', earthDark: '#a08460',
  tile: '#c9785a', tileDark: '#a85f45',
  wood: '#9a6b3f', woodDark: '#7a5230', woodLight: '#b98a57',
  copper: '#c9823f', iron: '#5b6478', straw: '#e3c873', strawDark: '#c9a94f',
  wool: '#efe9da', cloth: '#cfc8b4',
  fire: '#f2a33a', fireHot: '#ffe08a', ember: '#d9502b',
  skin: ['#f0c9a4', '#d9a273', '#b97f55', '#8c5a3c'],
};

// Deterministic 0..1 noise from two integers: use it for every "random" dab so frames never shimmer.
export function hash(x, y, salt = 0) {
  let h = (x * 374761393 + y * 668265263 + salt * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return ((h >>> 0) % 100000) / 100000;
}

export function mix(a, b, t) {
  const pa = hex(a), pb = hex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

const hexCache = new Map();
export function hex(c) {
  let v = hexCache.get(c);
  if (v) return v;
  if (c[0] === '#') {
    v = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  } else {
    v = c.match(/\d+/g).slice(0, 3).map(Number);
  }
  hexCache.set(c, v);
  return v;
}

// The colour of water carrying dye. c = { R, B, Y, M } each 0..1 (how strong each stain runs here).
// Clear water stays pale teal; one dye shows as itself; two mix as pigments do; all three go to mud.
export function waterColour(c, base = P.water) {
  const r = c.R || 0, b = c.B || 0, y = c.Y || 0, m = c.M || 0;
  const total = r + b + y + m;
  if (total < 0.02) return base;
  let pig;
  const lo = Math.min(r, b, y);
  if (lo > 0.12 && lo * 3 > total * 0.55) pig = P.mud;
  else {
    const pairs = [
      [r + b, mix(P.red, P.blue, b / (r + b + 1e-6)), r, b, P.purple],
      [b + y, mix(P.blue, P.yellow, y / (b + y + 1e-6)), b, y, P.green],
      [r + y, mix(P.red, P.yellow, y / (r + y + 1e-6)), r, y, P.orange],
    ].sort((p, q) => q[0] - p[0])[0];
    const balance = Math.min(pairs[2], pairs[3]) / (Math.max(pairs[2], pairs[3]) + 1e-6);
    pig = mix(pairs[1], pairs[4], Math.min(1, balance * 1.6));
  }
  if (m > 0.02) pig = mix(pig, P.muck, Math.min(0.8, m / (total + 1e-6)));
  return mix(base, pig, Math.min(0.94, 0.38 + total * 1.3));
}

// The name of what a vat would dye from its own colour and the water it is fed: 'R'+'B' water -> purple.
export function dyeName(c) {
  const r = c.R || 0, b = c.B || 0, y = c.Y || 0;
  const on = (v) => v >= 0.18;
  const n = (on(r) ? 1 : 0) + (on(b) ? 1 : 0) + (on(y) ? 1 : 0);
  if (n === 3 || (c.M || 0) > 0.45) return 'mud';
  if (on(r) && on(b)) return 'purple';
  if (on(b) && on(y)) return 'green';
  if (on(r) && on(y)) return 'orange';
  if (on(r)) return 'red';
  if (on(b)) return 'blue';
  if (on(y)) return 'yellow';
  return 'clear';
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Fill and ink a shape that was just pathed.
export function paint(ctx, fill, lw = 1) {
  ctx.fillStyle = fill; ctx.fill();
  if (lw > 0) { ctx.strokeStyle = P.ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}

export function box(ctx, x, y, w, h, fill, r = 1.5, lw = 1) { rr(ctx, x, y, w, h, r); paint(ctx, fill, lw); }
export function disc(ctx, cx, cy, r, fill, lw = 1) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); paint(ctx, fill, lw); }
export function oval(ctx, cx, cy, rx, ry, fill, lw = 1) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); paint(ctx, fill, lw); }
export function line(ctx, x1, y1, x2, y2, col = P.ink, lw = 1) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}

// A soft south-east shadow under a rectangle or a round thing. Draw it BEFORE the thing.
export function shadowBox(ctx, x, y, w, h, d = 3) { ctx.fillStyle = P.shadow; rr(ctx, x + d * 0.7, y + d, w, h, 2); ctx.fill(); }
export function shadowDisc(ctx, cx, cy, r, d = 2) { ctx.fillStyle = P.shadow; ctx.beginPath(); ctx.ellipse(cx + d * 0.7, cy + d, r, r * 0.8, 0, 0, 6.2832); ctx.fill(); }

// ---- rooms: a cut-away building seen from above. (x, y, w, h) is its whole footprint in world px.
// floor: 'plank' | 'flag' | 'earth' | 'tile'. Walls are limewashed, 2 px thick, with a taller south
// face so the room has weight, and a door gap on the south wall at tile offset `door`.
export function floor(ctx, x, y, w, h, type = 'plank') {
  const base = { plank: P.plank, flag: P.flag, earth: P.earth, tile: P.tile }[type];
  const dark = { plank: P.plankDark, flag: P.flagDark, earth: P.earthDark, tile: P.tileDark }[type];
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark; ctx.lineWidth = 0.5; ctx.globalAlpha = 0.7;
  if (type === 'plank') {
    for (let yy = y + 4; yy < y + h; yy += 4) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  } else if (type === 'flag' || type === 'tile') {
    const s = type === 'flag' ? 6 : 4;
    for (let yy = y, r = 0; yy < y + h; yy += s, r++) {
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
      for (let xx = x + (r % 2 ? s / 2 : 0); xx < x + w; xx += s) { ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx, Math.min(y + h, yy + s)); ctx.stroke(); }
    }
  } else {
    for (let i = 0; i < (w * h) / 40; i++) {
      const dx = hash(i, 7, x | 0) * w, dy = hash(i, 9, y | 0) * h;
      ctx.fillStyle = dark; ctx.fillRect(x + dx, y + dy, 1.5, 1);
    }
  }
  ctx.globalAlpha = 1;
}

export function room(ctx, x, y, w, h, opts = {}) {
  const { floorType = 'plank', door = 1, wall = P.wall } = opts;
  const t = 2, face = 4;
  shadowBox(ctx, x, y, w, h, 4);
  floor(ctx, x + t, y + t, w - 2 * t, h - t - face, floorType);
  // inner shade under the north and west walls
  ctx.fillStyle = 'rgba(39,48,74,0.13)'; ctx.fillRect(x + t, y + t, w - 2 * t, 2); ctx.fillRect(x + t, y + t, 2, h - t - face);
  ctx.fillStyle = wall; ctx.strokeStyle = P.ink; ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, t); ctx.fillRect(x, y, t, h - face); ctx.fillRect(x + w - t, y, t, h - face);
  // south wall: a lit top and a darker face, broken by the doorway
  const dx = door == null ? null : x + door * TILE + 4;
  const seg = (sx, sw) => {
    if (sw <= 0) return;
    ctx.fillStyle = wall; ctx.fillRect(sx, y + h - face - 1, sw, 2);
    ctx.fillStyle = P.wallFace; ctx.fillRect(sx, y + h - face + 1, sw, face - 1);
    ctx.strokeStyle = P.ink; ctx.lineWidth = 1; ctx.strokeRect(sx, y + h - face - 1, sw, face + 1);
  };
  if (dx == null) seg(x, w);
  else { seg(x, dx - x); seg(dx + 8, x + w - dx - 8); ctx.fillStyle = P.earthDark; ctx.fillRect(dx, y + h - 2, 8, 2); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 1;
  ctx.strokeRect(x, y, w, h - face);
}

// ---- small made things, all centred where you ask
export function vat(ctx, cx, cy, r, liquor, t = 0) {
  shadowDisc(ctx, cx, cy, r + 1);
  disc(ctx, cx, cy, r + 1.5, P.woodDark);
  disc(ctx, cx, cy, r, liquor, 0.8);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.55, t * 1.3, t * 1.3 + 1.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, t * 1.3 + 3, t * 1.3 + 4.2); ctx.stroke();
}
export function barrel(ctx, cx, cy, r = 3, top = P.wood) { shadowDisc(ctx, cx, cy, r, 1.5); disc(ctx, cx, cy, r, P.woodDark); disc(ctx, cx, cy, r - 1, top, 0.6); }
export function crate(ctx, x, y, s = 5, fill = P.plank) { shadowBox(ctx, x, y, s, s, 1.5); box(ctx, x, y, s, s, fill, 0.5); line(ctx, x, y, x + s, y + s, P.plankDark, 0.5); }
export function sack(ctx, cx, cy, fill = P.straw) { shadowDisc(ctx, cx, cy, 3, 1.5); oval(ctx, cx, cy, 3, 2.4, fill); line(ctx, cx - 1, cy - 2, cx + 1, cy - 2.6, P.ink, 0.6); }
export function logpile(ctx, x, y, n = 3) {
  for (let i = 0; i < n; i++) { shadowBox(ctx, x, y + i * 2.6, 9, 2.4, 1); box(ctx, x, y + i * 2.6, 9, 2.4, i % 2 ? P.wood : P.woodLight, 1); disc(ctx, x + 9, y + i * 2.6 + 1.2, 1.2, P.plankLight, 0.5); }
}
export function bolt(ctx, x, y, colour, len = 8) { shadowBox(ctx, x, y, len, 3, 1); box(ctx, x, y, len, 3, colour, 1.4); line(ctx, x + 1.5, y + 0.6, x + 1.5, y + 2.4, 'rgba(255,255,255,0.5)', 0.6); }
export function steam(ctx, cx, cy, t, seed = 0) {
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.5 + i / 3 + seed) % 1;
    ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - ph)})`;
    ctx.beginPath(); ctx.arc(cx + Math.sin((ph + i) * 6) * 2 + ph * 2, cy - ph * 9, 1.4 + ph * 2.2, 0, 6.2832); ctx.fill();
  }
}
export function fire(ctx, cx, cy, t, s = 1) {
  const f = 1 + Math.sin(t * 9 + cx) * 0.15;
  ctx.fillStyle = 'rgba(242,163,58,0.25)'; ctx.beginPath(); ctx.arc(cx, cy, 5 * s, 0, 6.2832); ctx.fill();
  oval(ctx, cx, cy, 2.2 * s, 2.8 * s * f, P.ember, 0);
  oval(ctx, cx, cy + 0.4 * s, 1.5 * s, 2 * s * f, P.fire, 0);
  oval(ctx, cx, cy + 0.8 * s, 0.8 * s, 1.1 * s * f, P.fireHot, 0);
}
// A hanging sign by a door: a small plate with one bold pictogram drawn by glyph(ctx, cx, cy).
export function sign(ctx, x, y, plate, glyph) {
  line(ctx, x, y + 3, x, y - 3, P.woodDark, 1);
  shadowBox(ctx, x - 3.5, y - 4, 7, 7, 1.5);
  box(ctx, x - 3.5, y - 4, 7, 7, plate, 1.5, 0.8);
  if (glyph) glyph(ctx, x, y - 0.5);
}
