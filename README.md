# makefun-two-player-fighting-game-01

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/riefz86/makefun-two-player-fighting-game-01/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Neon Dojo — a complete two-player fighting game for the desktop browser: two fighters on one screen, health bars, punches, kicks and fireballs with different ranges, blocking, a round timer, and best-of-3 rounds that end with a winner.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly in a desktop browser. No network needed, no build step.

## Controls

| | Move | Jump | Block | Punch | Kick | Fireball |
|---|---|---|---|---|---|---|
| Player 1 — KAI | A / D | W | S | F | G | H |
| Player 2 — MIRA | ← / → | ↑ | ↓ | K | L | O |

Press ENTER or click START to fight. After a match, press R or click REMATCH. Fireball costs half a meter bar; meter builds as you deal and take damage. Blocking cuts damage to a fifth.

## How it works

- `game/index.html` — the page; `game/src/` holds one job per file: `config.js` (arena, moves, controls), `fighter.js` (movement, attacks, blocking, KO), `input.js` (keyboard + mouse), `effects.js` (hit sparks, damage numbers, screen shake), `render.js` (arena, fighters, HUD), `main.js` (rounds, timer, match flow).
- `main.ts` hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `shots.json` lists the four staged screenshot scenes (`?shot=title|fight|special|ko`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=9hts85as&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
