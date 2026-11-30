# makefun-two-player-fighting-game-01

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Neon Dojo — a complete two-player fighting game for the desktop browser: pick one of four fighters, pick an arena, face off on a versus screen with a tale of the tape, then fight on one screen with health bars, punches, kicks, uppercuts and named fireball specials in each fighter's own colour, blocking, combo cancels, counter hits and a full-meter Super per fighter, a round timer, and best-of-3 rounds that end with a winner and a win quote. A CPU demo fight plays behind the title screen, and C on the title switches the match to VS CPU.

## Fighters and arenas

| Fighter | Style | Speed | Power | Reach | Fireball special | Super |
|---|---|---|---|---|---|---|
| KAI | Balanced | 3 | 3 | 3 | Azure Bolt | Azure Storm |
| MIRA | Swift | 5 | 2 | 3 | Ember Rush | Ember Inferno |
| RYUJI | Heavy | 2 | 5 | 3 | Verdant Crash | Verdant Quake |
| SABLE | Long reach | 4 | 2 | 5 | Violet Arc | Violet Eclipse |

Arenas: **Neon Dojo** (dusk, lanterns, embers), **Rain Rooftop** (night rain, lightning, puddles), **Cherry Blossom** (pink petals, dusk, soft light) and **Frost Shrine** (snow, aurora, stone lanterns). Each fighter's speed, damage and reach change how the fight plays, and the versus screen compares all three stats before the first round.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly in a desktop browser. No network needed, no build step.

## Controls

| | Move | Jump | Block | Punch | Kick | Uppercut | Fireball |
|---|---|---|---|---|---|---|---|
| Player 1 | A / D | W | S | F | G | J | H |
| Player 2 | ← / → | ↑ | ↓ | K | L | U | O |

Press ENTER or click CHOOSE FIGHTER to pick a fighter and an arena, or press H on the title for how to play. Press C on the title to fight the CPU instead of a second player — the computer picks its own fighter. On the select screen Player 1 moves with A / D and confirms with F, Player 2 with ← / → and K; BACKSPACE goes a step back. The versus screen shows both fighters and their stats — press ENTER to skip it. After a match, press R or click REMATCH to fight again with the same picks, or T to go back to the title and pick new fighters. The match-end screen shows each fighter's hits, fireballs and damage dealt. Press P to pause; from the pause screen, T quits to the title. Fireball costs half a meter bar; meter builds as you deal and take damage. A full meter unleashes the fighter's Super on the same key as the fireball — a lunging strike that launches the foe. A landed blow can cancel into the next move of its chain, and catching a foe mid-swing is a counter hit worth half again as much damage. Blocking cuts damage to a fifth and shoves you back a step.

## How it works

- `game/index.html` — the page; `game/src/` holds one job per file: `config.js` (arena, moves, controls), `fighter.js` (movement, attacks, blocking, KO), `input.js` (keyboard + mouse, with buffered attack presses), `effects.js` (hit sparks, damage numbers, screen shake), `arena.js` (the rain rooftop, the cherry blossom grove and the frost shrine: rain, lightning, puddles, falling petals, aurora and snow), `ai.js` (the CPU brain: spacing, blocking, whiff punishes, anti-air, zoning and Supers), `combos.js` (cancel chains, counter hits, combo damage scaling), `select.js` (character and arena select), `render.js` (arena, fighters, HUD, versus screen), `main.js` (rounds, timer, match flow).
- `main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `shots.json` lists the four staged screenshot scenes (`?shot=title|select|fight|ko`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=9hts85as&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
