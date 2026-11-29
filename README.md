# makefun-two-player-fighting-game-01

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Neon Dojo — a complete two-player fighting game for the desktop browser: pick one of four fighters, pick an arena, face off on a versus screen with a tale of the tape, then fight on one screen with health bars, punches, kicks, uppercuts and named fireball specials in each fighter's own colour, blocking, a round timer, and best-of-3 rounds that end with a winner and a win quote. A CPU demo fight plays behind the title screen.

## Fighters and arenas

| Fighter | Style | Speed | Power | Reach | Fireball special |
|---|---|---|---|---|---|
| KAI | Balanced | 3 | 3 | 3 | Azure Bolt |
| MIRA | Swift | 5 | 2 | 3 | Ember Rush |
| RYUJI | Heavy | 2 | 5 | 3 | Verdant Crash |
| SABLE | Long reach | 4 | 2 | 5 | Violet Arc |

Arenas: **Neon Dojo** (dusk, lanterns, embers), **Rain Rooftop** (night rain, lightning, puddles) and **Cherry Blossom** (pink petals, dusk, soft light). Each fighter's speed, damage and reach change how the fight plays, and the versus screen compares all three stats before the first round.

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

Press ENTER or click CHOOSE FIGHTER to pick a fighter and an arena, or press H on the title for how to play. On the select screen Player 1 moves with A / D and confirms with F, Player 2 with ← / → and K; BACKSPACE goes a step back. The versus screen shows both fighters and their stats — press ENTER to skip it. After a match, press R or click REMATCH to fight again with the same picks, or T to go back to the title and pick new fighters. The match-end screen shows each fighter's hits, fireballs and damage dealt. Press P to pause; from the pause screen, T quits to the title. Fireball costs half a meter bar; meter builds as you deal and take damage. Blocking cuts damage to a fifth.

## How it works

- `game/index.html` — the page; `game/src/` holds one job per file: `config.js` (arena, moves, controls), `fighter.js` (movement, attacks, blocking, KO), `input.js` (keyboard + mouse), `effects.js` (hit sparks, damage numbers, screen shake), `arena.js` (the rain rooftop and the cherry blossom grove: rain, lightning, puddles, falling petals), `select.js` (character and arena select), `render.js` (arena, fighters, HUD, versus screen), `main.js` (rounds, timer, match flow).
- `main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `shots.json` lists the four staged screenshot scenes (`?shot=title|select|fight|ko`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=9hts85as&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
