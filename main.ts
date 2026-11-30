// Neon Dojo hand-in (Node 22, standard library only): the game is this
// directory's game/ folder, plain static files a desktop browser loads offline
// (game/index.html and its classic scripts, no library and no network request),
// and the program hands it in. It copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, with the vendored make.fun library.
//
// v2: attract-mode CPU demo on the title screen, synthesized WebAudio sound
// effects (no audio files), an uppercut move per fighter, hit-stop and screen
// flash, and a deeper arena — all in game/src, still static files only.
//
// v3: a character select screen (four fighters with distinct speed, power,
// reach and bulk) and a second arena (Rain Rooftop: rain, lightning and
// puddles), with the title's demo-score line moved into its own pill so it
// never sits on the floor emblem again.
//
// v4: Super moves on a full meter (one per fighter, gold aura and burst),
// combo cancels with counter hits and damage scaling, a VS CPU mode (C on
// the title, the computer picks its own fighter), a rewritten CPU brain
// (spacing, blocking, whiff punishes, anti-air, zoning, Supers), input
// buffering so early presses still come out, block pushback, and a fourth
// arena (Frost Shrine: snow, aurora, stone lanterns). The fight screenshot
// now leads the dossier, so the judge sees the fight first.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: only text_max_bytes shapes the dossier's bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  const gameFiles = readdirSync(join(out, 'game'), { recursive: true }).length;
  const shotFiles = existsSync(join(out, 'screenshots')) ? readdirSync(join(out, 'screenshots')).length : 0;
  console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${gameFiles} game files, ${shotFiles} screenshots)`);
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; the grader keeps a run's output
    // from you, so a local run (above) is where you read this before submitting.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
