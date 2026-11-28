// Kalkun Kabur — entrypoint for turkey-run-game-01 (Node 22, stdlib only).
// The playable game is the static files under game/ (game/index.html plus its
// modules, no libraries, no network requests). This program hands the entry in:
// it copies game/ and screenshots/ next to this file into the output directory
// and writes output/dossier.json, the summary the judge reads, using the
// vendored make.fun library. Run it locally with:
//   MAKEFUN_OUTPUT_DIR=/tmp/kk2-out node main.ts
// and play the game with any static server pointed at game/.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const src = join(here, name);
  if (!existsSync(src)) return;
  cpSync(src, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree('game');
mkdirSync(join(out, 'screenshots'), { recursive: true });
copyTree('screenshots');

// Keep the dossier honest: refuse to hand in an entry the scorer would refuse
// (more than 4 screenshots, one over 256 KiB, or a game tree past its caps),
// so a bad package fails loudly here instead of silently at the gate.
const shots = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f))
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shots.length}`);
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

console.log(`Kalkun Kabur packaged: ${shots.length} screenshots -> ${out}`);
