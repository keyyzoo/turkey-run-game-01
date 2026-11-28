// Turkey Run — Thanksgiving Escape: the hand-in program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier buildDossier produces from them.
// Runs under Node 22 with no install and no build step:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; with it
// unset the program writes to /output. The run is deterministic: the
// output directory is emptied first, then the same bytes land every time.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');

if (!existsSync(join(gameSrc, 'index.html'))) {
  throw new Error('game/index.html is missing: nothing to hand in');
}
if (!existsSync(shotsSrc)) {
  throw new Error('screenshots/ is missing: the entry needs 3 or 4 screenshots');
}

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`turkey-run-game-01: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
