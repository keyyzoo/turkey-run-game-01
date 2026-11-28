// Turkey Run — Thanksgiving Escape: the hand-in program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier buildDossier produces from them.
// Runs under Node 22 with no install and no build step:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader MAKEFUN_OUTPUT_DIR stands in for /output; with it
// unset the program writes to /output. The run is deterministic: the
// output directory is emptied first, then the same bytes land every time.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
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

// The grader mounts the output directory as a volume, so the directory
// itself must stay: removing a mount point fails with EBUSY. Empty its
// contents instead, so a second run starts from the same clean state.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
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

// Leave every output readable by every user and deletable by the next run:
// files 0644, folders 0755. The copied files arrive read-only (0444) from
// the read-only repository, and the grader collects /output as another user.
const makeOutputsReadable = (dir: string): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      makeOutputsReadable(path);
      chmodSync(path, 0o755);
    } else {
      chmodSync(path, 0o644);
    }
  }
};
makeOutputsReadable(outDir);

console.log(`turkey-run-game-01: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
