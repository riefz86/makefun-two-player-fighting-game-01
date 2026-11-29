// Neon Dojo — configuration: arena, fighters, moves and controls.
// One screen, two fighters, best of 3 rounds, 60 seconds a round.
const GAME_CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,
  gravity: 0.9,
  walkSpeed: 4.4,
  jumpSpeed: -15.5,
  roundTime: 60,
  roundsToWin: 2,
  fighters: {
    kai: {
      name: 'KAI', color: '#2f7bff', dark: '#163e8f', belt: '#ffd23e',
      skin: '#f2c79b', accent: '#7fd4ff', startX: 400,
    },
    mira: {
      name: 'MIRA', color: '#ff3b4e', dark: '#8f1420', belt: '#1c1c22',
      skin: '#e8b08a', accent: '#ffb347', startX: 880,
    },
  },
  // Moves: each has a reach, damage, timing (frames at 60fps) and meter effect.
  // Punch is fast and short, kick is slower with more reach, uppercut is a
  // short rising blow that launches the foe into the air, and fireball flies
  // across the whole arena but costs half a meter bar.
  moves: {
    punch: { range: 82, damage: 6, startup: 4, active: 4, recovery: 10, meter: 9, knock: 3, label: 'PUNCH' },
    kick: { range: 112, damage: 9, startup: 7, active: 5, recovery: 14, meter: 13, knock: 6, label: 'KICK' },
    uppercut: { range: 70, damage: 11, startup: 9, active: 4, recovery: 18, meter: 15, knock: 10, launch: true, label: 'UPPERCUT' },
    special: { range: 999, damage: 12, startup: 12, active: 0, recovery: 20, meter: -50, knock: 8, label: 'FIREBALL' },
  },
  controls: {
    p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', uppercut: 'KeyJ', special: 'KeyH' },
    p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', uppercut: 'KeyU', special: 'KeyO' },
  },
};
