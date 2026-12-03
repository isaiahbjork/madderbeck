// Weavers' Row: five beds under one roof-tree, each under a blanket of one of the colony's dyes,
// with a shared hearth by the west wall and a board with bowls by the east. Folk home = heads on
// pillows and the hearth lit.
import { P, room, box, disc, line, shadowBox, shadowDisc, fire, sign, logpile, hex } from '../art/kit.js';
import { drawStrawBed } from './cot.js';

function rgba(c, a) { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }

const BLANKETS = [P.red, P.yellow, P.blue, P.green, P.purple];
const SLEEPERS = [
  { skin: 1, hair: P.woodDark }, null, { skin: 3, hair: P.ink }, { skin: 0, hair: P.strawDark }, { skin: 2, hair: P.trunk },
];

function bedGlyph(ctx, x, y) {
  box(ctx, x - 2.6, y - 1.6, 5.2, 3.4, P.blue, 0.6, 0.5);
  box(ctx, x - 2.6, y - 1.6, 1.8, 3.4, P.linen, 0.4, 0.5);
}

export function draw(ctx, b, env = {}) {
  const W = b.w * 16, H = b.h * 16, door = b.def?.door ?? 1;
  const t = env.t || 0, night = env.night || 0;
  const home = !!b.active, lit = home || night > 0.45;
  room(ctx, 0, 0, W, H, { floorType: 'plank', door });

  // the shared hearth, west of the door
  const hx = 16.6, hy = 22.4;
  if (lit) {
    const g = ctx.createRadialGradient(hx, hy, 1, hx, hy, 14);
    g.addColorStop(0, rgba(P.fire, 0.36 + night * 0.3)); g.addColorStop(1, rgba(P.fire, 0));
    ctx.fillStyle = g; ctx.fillRect(hx - 14, hy - 14, 28, 28);
  }
  shadowDisc(ctx, hx, hy, 3.9, 1.5);
  disc(ctx, hx, hy, 3.9, P.rock);
  disc(ctx, hx, hy, 2.4, P.soilDark, 0.6);
  if (lit) fire(ctx, hx, hy, t, 0.75);
  logpile(ctx, 2.8, 20.4, 2);

  // five beds in a row
  for (let i = 0; i < 5; i++) {
    drawStrawBed(ctx, 3.4 + i * 11.6, 3, 9.2, 14.8, BLANKETS[i], home ? SLEEPERS[i] : null);
  }

  // a board with bowls along the east end
  shadowBox(ctx, 43, 20, 16, 5, 1.6);
  box(ctx, 43, 20, 16, 5, P.woodLight, 1, 0.8);
  for (let i = 0; i < 3; i++) { disc(ctx, 46.5 + i * 4.6, 22.5, 1.5, P.linenDark, 0.6); disc(ctx, 46.5 + i * 4.6, 22.5, 0.7, P.copper, 0); }

  sign(ctx, (door + 1) * 16 + 3, H - 9, P.linen, bedGlyph);
  if (env.season === 3) snowOnTheWalls(ctx, W, H, door);
}

function snowOnTheWalls(ctx, W, H, door) {
  const dx = door * 16 + 4;
  ctx.fillStyle = P.meadowLight[3];
  ctx.fillRect(0.5, 0.3, W - 1, 1.5); ctx.fillRect(0.3, 0.5, 1.5, H - 6); ctx.fillRect(W - 1.8, 0.5, 1.5, H - 6);
  ctx.fillRect(0.5, H - 5, dx - 0.5, 1.3); ctx.fillRect(dx + 8, H - 5, W - dx - 8.5, 1.3);
}
