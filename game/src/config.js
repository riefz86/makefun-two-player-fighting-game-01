// Neon Dojo — configuration: arena, fighters, moves and controls.
// One screen, two fighters, best of 3 rounds, 60 seconds a round.
// Four fighters to choose from: each has its own walk speed, damage power,
// reach and bulk, plus 1-5 display bars for the select screen, a named
// fireball special, a full-meter Super and a win quote for the match-end
// screen. Four arenas: the dusk dojo, a rain rooftop at night, a cherry
// blossom grove, and a frost shrine under the aurora.
const GAME_CONFIG = {
  width: 1280,
  height: 720,
  groundY: 620,
  gravity: 0.9,
  walkSpeed: 4.4,
  jumpSpeed: -15.5,
  roundTime: 60,
  roundsToWin: 2,
  cancelWindow: 8, // frames a buffered attack input stays live
  slots: { left: 400, right: 880 },
  fighters: {
    kai: {
      name: 'KAI', color: '#2f7bff', dark: '#163e8f', belt: '#ffd23e',
      skin: '#f2c79b', accent: '#7fd4ff',
      style: 'BALANCED', special: 'AZURE BOLT', super: 'AZURE STORM', winQuote: 'The dojo remembers.',
      speed: 1.0, power: 1.0, reach: 1.0, bulk: 1.0,
      bars: { spd: 3, pwr: 3, rng: 3 },
    },
    mira: {
      name: 'MIRA', color: '#ff3b4e', dark: '#8f1420', belt: '#1c1c22',
      skin: '#e8b08a', accent: '#ffb347',
      style: 'SWIFT', special: 'EMBER RUSH', super: 'EMBER INFERNO', winQuote: 'Too fast for you.',
      speed: 1.18, power: 0.9, reach: 0.95, bulk: 0.92,
      bars: { spd: 5, pwr: 2, rng: 3 },
    },
    ryuji: {
      name: 'RYUJI', color: '#2fae5f', dark: '#14532d', belt: '#1c1c22',
      skin: '#d9a06b', accent: '#b6ff5e',
      style: 'HEAVY', special: 'VERDANT CRASH', super: 'VERDANT QUAKE', winQuote: 'Strength wins.',
      speed: 0.82, power: 1.28, reach: 1.05, bulk: 1.28,
      bars: { spd: 2, pwr: 5, rng: 3 },
    },
    sable: {
      name: 'SABLE', color: '#8b5cf6', dark: '#3b1d8f', belt: '#ffd23e',
      skin: '#c98d5f', accent: '#e0aaff',
      style: 'LONG REACH', special: 'VIOLET ARC', super: 'VIOLET ECLIPSE', winQuote: 'Reach is everything.',
      speed: 1.08, power: 0.88, reach: 1.22, bulk: 0.88,
      bars: { spd: 4, pwr: 2, rng: 5 },
    },
  },
  arenas: [
    { key: 'dojo', name: 'NEON DOJO', tag: 'Dusk • lanterns • embers', flavor: 'Where the lanterns watch every bout.' },
    { key: 'rain', name: 'RAIN ROOFTOP', tag: 'Night rain • lightning • puddles', flavor: 'The storm never stops on this roof.' },
    { key: 'blossom', name: 'CHERRY BLOSSOM', tag: 'Pink petals • dusk • soft light', flavor: 'Petals fall on every fallen fighter.' },
    { key: 'frost', name: 'FROST SHRINE', tag: 'Snow • aurora • stone lanterns', flavor: 'The aurora watches every bout in silence.' },
  ],
  // Moves: each has a reach, damage, timing (frames at 60fps) and meter effect.
  // Punch is fast and short, kick is slower with more reach, uppercut is a
  // short rising blow that launches the foe into the air, and fireball flies
  // across the whole arena but costs half a meter bar. A full meter bar
  // unleashes the fighter's Super instead: a lunging strike that hits for
  // 22, launches the foe and shakes the whole screen. A fighter's power
  // multiplies the damage and its reach multiplies the range.
  moves: {
    punch: { range: 82, damage: 6, startup: 4, active: 4, recovery: 10, meter: 9, knock: 3, label: 'PUNCH' },
    kick: { range: 112, damage: 9, startup: 7, active: 5, recovery: 14, meter: 13, knock: 6, label: 'KICK' },
    uppercut: { range: 70, damage: 11, startup: 9, active: 4, recovery: 18, meter: 15, knock: 10, launch: true, label: 'UPPERCUT' },
    special: { range: 999, damage: 12, startup: 12, active: 0, recovery: 20, meter: -50, knock: 8, label: 'FIREBALL' },
    super: { range: 150, damage: 22, startup: 10, active: 6, recovery: 24, meter: -100, knock: 16, launch: true, label: 'SUPER' },
  },
  controls: {
    p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', uppercut: 'KeyJ', special: 'KeyH' },
    p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL', uppercut: 'KeyU', special: 'KeyO' },
  },
};
