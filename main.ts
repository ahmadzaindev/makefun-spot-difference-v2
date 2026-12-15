// SPOT IT — hand-in program for make.fun's spot-the-difference bounty.
//
// The game itself is plain static files under game/ (index.html plus two ES
// modules, no library, no network). This program is only the courier: it
// copies game/ and screenshots/ next to itself into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR anywhere else) and writes
// dossier.json there with the vendored make.fun library, so the judge reads
// exactly the game that ships in this repository.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, mirrored so a local run refuses exactly what the
// grader would refuse: 3–4 screenshots of at most 256 KiB, a game tree of
// at most 993 entries / 48 MiB, and dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyInto(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) {
    console.error(`main.ts: ${name}/ is missing beside main.ts — nothing to hand in`);
    process.exit(1);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyInto('game');
copyInto('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`SPOT IT handed in: game/ + screenshots/ + dossier.json (${dossier.length} bytes) in ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused — ${err.message}`);
    console.error('Fix the named file, then run again locally before submitting.');
    process.exit(1);
  }
  throw err;
}
