// The Herb Infirmary: three cots under sick-room green blankets, a herb table with a stone mortar,
// and bundles of herbs drying on a rail. Working (b.active) the cots are full and the pestle grinds.
import { P, room, box, disc, oval, line, shadowBox, shadowDisc, steam, sign, mix, hex } from '../art/kit.js';
import { drawStrawBed } from './cot.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const SICK_GREEN = mix(P.green, P.yellow, 0.28);
const HERBS = [P.green, P.canopyLight[0], P.strawDark, P.canopy[1], P.green];

function crossGlyph(ctx, x, y) {
  box(ctx, x - 0.9, y - 2.6, 1.8, 5.2, P.green, 0.3, 0.5);
  box(ctx, x - 2.6, y - 0.9, 5.2, 1.8, P.green, 0.3, 0.5);
  ctx.fillStyle = P.green; ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
}

function drawHerbBundle(ctx, x, y, col) {
  ctx.fillStyle = col; ctx.strokeStyle = P.ink; ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(x, y); ctx.lineTo(x - 2, y + 3.6); ctx.quadraticCurveTo(x, y + 5, x + 2, y + 3.6); ctx.closePath();
  ctx.fill(); ctx.stroke();
  line(ctx, x - 0.8, y + 0.9, x + 0.8, y + 0.9, P.strawDark, 0.8);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, busy = !!b.active;
  room(ctx, 0, 0, W, H, { floorType: 'plank', door });

  // three cots; while the infirmary is working, sick folk lie in two of them
  const patients = [{ skin: 2, hair: P.woodDark }, { skin: 0, hair: P.trunk }, null];
  for (let i = 0; i < 3; i++) drawStrawBed(ctx, 3.4 + i * 10.2, 3, 8.4, 14.6, SICK_GREEN, busy ? patients[i] : null);

  // the herb table: a big stone mortar, its pestle grinding, and loose bunches of herbs
  shadowBox(ctx, 34, 3, 10.4, 13, 2);
  box(ctx, 34, 3, 10.4, 13, P.woodLight, 1, 0.9);
  line(ctx, 34.5, 4, 43.9, 4, P.plankLight, 0.8);
  const mx = 38.6, my = 10.4;
  shadowDisc(ctx, mx, my, 3.8, 1.3);
  disc(ctx, mx, my, 3.8, P.rock);
  disc(ctx, mx, my, 2.5, P.rockDark, 0.6);
  disc(ctx, mx + 0.3, my + 0.3, 1.4, P.green, 0);
  const pa = busy ? t * 2.4 : -0.8;
  line(ctx, mx + Math.cos(pa) * 0.6, my + Math.sin(pa) * 0.6, mx + Math.cos(pa) * 4.6, my + Math.sin(pa) * 4.6 - 2.6, P.ink, 2.2);
  line(ctx, mx + Math.cos(pa) * 0.6, my + Math.sin(pa) * 0.6, mx + Math.cos(pa) * 4.6, my + Math.sin(pa) * 4.6 - 2.6, P.rockLight, 1.1);
  drawHerbBundle(ctx, 42.4, 4.6, P.green);
  drawHerbBundle(ctx, 36, 4.2, P.canopyLight[0]);

  // herbs drying on a rail along the south-west
  line(ctx, 3.5, 20.2, 18.5, 20.2, P.ink, 1.8);
  line(ctx, 3.5, 20.2, 18.5, 20.2, P.wood, 1);
  for (let i = 0; i < 5; i++) drawHerbBundle(ctx, 5.2 + i * 3.1, 20.6, HERBS[i]);

  // a ewer of clear water by the cots; steam off a herb brew when working
  shadowDisc(ctx, 25.4, 21.4, 2.3, 1.2);
  disc(ctx, 25.4, 21.4, 2.3, P.tile, 0.8);
  disc(ctx, 25.4, 21.4, 1.3, P.water, 0.5);
  if (busy) steam(ctx, 25.4, 19.8, t, 0.3);

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, crossGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
