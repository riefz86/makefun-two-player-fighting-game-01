// Neon Dojo — CPU opponent brain and attract-mode demo.
// A brain thinks every few frames and holds its decision: walk toward the
// foe, strike in range, block an incoming attack, jump now and then, and
// spend a full meter on a fireball from far away. Both fighters use it on
// the title screen, so the game plays itself before anyone presses a key.
const AI = {
  brains: [null, null],

  reset() {
    this.brains = [this.newBrain(), this.newBrain()];
  },

  newBrain() {
    return {
      hold: 0,
      move: 0,
      fire: null,
      blockUntil: 0,
      aggression: 0.55 + Math.random() * 0.35,
    };
  },

  // One frame of synthetic input for fighter idx. Called with the fighter and
  // its foe; returns the same shape Input.frame() returns.
  input(idx, me, foe, t) {
    const b = this.brains[idx] || (this.brains[idx] = this.newBrain());
    b.hold -= 1;
    if (b.hold <= 0) this.think(b, me, foe, t);
    const out = {
      move: b.move,
      jump: b.fire === 'jump',
      block: t < b.blockUntil,
      punch: b.fire === 'punch',
      kick: b.fire === 'kick',
      special: b.fire === 'special',
      uppercut: b.fire === 'uppercut',
    };
    b.fire = null;
    return out;
  },

  think(b, me, foe, t) {
    b.hold = 7 + Math.floor(Math.random() * 9);
    b.move = 0;
    const dist = Math.abs(foe.x - me.x);
    const foeAttacking = !!foe.attack;
    const r = Math.random();
    // Block an incoming attack sometimes.
    if (foeAttacking && dist < 220 && r < 0.38) {
      b.blockUntil = t + 10;
      return;
    }
    // Full meter + distance: throw a fireball.
    if (me.meter >= 50 && dist > 300 && r < 0.45) {
      b.fire = 'special';
      return;
    }
    // Far away: walk in, jump or fireball now and then.
    if (dist > 150) {
      b.move = foe.x > me.x ? 1 : -1;
      if (r < 0.07) b.fire = 'jump';
      else if (r < 0.14 && me.meter >= 50) b.fire = 'special';
      return;
    }
    // In range: strike, with the choice depending on distance and mood.
    if (foe.state === 'jump' && r < 0.5) { b.fire = 'uppercut'; return; }
    if (dist < 95) {
      b.fire = r < b.aggression ? (r < 0.45 ? 'punch' : 'uppercut') : 'kick';
    } else {
      b.fire = r < 0.65 ? 'kick' : 'punch';
    }
    // A hurt fighter sometimes backs off instead of swinging.
    if (me.hp < 30 && r < 0.25) {
      b.move = foe.x > me.x ? -1 : 1;
      b.fire = null;
    }
  },
};
