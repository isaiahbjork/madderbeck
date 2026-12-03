// Madderbeck hands itself in: the game is game/ (static files a desktop browser plays offline),
// its screenshots are screenshots/, and the dossier the judge reads is written by the kit's library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The four staged moments must be here: the cover (the purple front on its way to the well), the
// crisis at dusk, the dyer's book and the well that ran red.
const shots = existsSync(join(here, 'screenshots')) ? readdirSync(join(here, 'screenshots')).filter((n) => /\.(jpe?g|png)$/i.test(n)) : [];
if (shots.length < 3) throw new Error(`main.ts: screenshots/ holds ${shots.length} images; the dossier needs 3 or 4`);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`madderbeck: game/ and ${shots.length} screenshots handed in, dossier ${dossier.length} bytes`);
