// Neon Dojo — CPU opponent brain and attract-mode demo.
// A brain that reads the fight instead of rolling dice: it holds the range
// its fighter likes, blocks an attack it sees starting, punishes a whiffed
// swing, anti-airs a jump-in, zones with fireballs from far away and spends
// a full meter on a Super up close. Each fighter has its own temperament —
// how aggressive it is, how fast it reacts and how often it blocks — so the
// demo bout and a VS CPU match never play the same twice. Both fighters use
// it on the title screen, so the game plays itself before anyone presses a
// key, and player two uses it in a VS CPU match.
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
      strafe: 1,
      strafeT: 0,
      // Temperament, rolled fresh every match: aggression sets how often it
      // swings in range, reaction how many frames it waits before it answers
      // a threat, blockChance how often it blocks an attack it sees coming.
      aggression: 0.55 + Math.random() * 0.3,
      reaction: 7 + Math.floor(Math.random() * 7),
      blockChance: 0.4 + Math.random() * 0.2,
    };
  },

  // One frame of synthetic input for fighter idx. Called with the fighter and
  // its foe; returns the same shape Input.frame() returns.
  input(idx, me, foe, t) {
    const b = this.brains[idx] || (this.brains[idx] = this.newBrain());
    b.hold -= 1;
    if (b.hold <= 0) this.think(b, idx, me, foe, t);
    const out = {
      player: idx === 0 ? 'p1' : 'p2',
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

  // A fireball of the foe's that is flying toward me, if there is one.
  incomingShot(idx, me) {
    if (typeof Game === 'undefined' || !Game.projectiles) return null;
    for (const p of Game.projectiles) {
      if (p.owner === idx) continue;
      const headingToMe = (p.vx > 0) === (me.x > p.x);
      if (headingToMe && Math.abs(p.x - me.x) < 240) return p;
    }
    return null;
  },

  think(b, me, foe, t) {
    b.hold = 5 + Math.floor(Math.random() * 7);
    b.move = 0;
    const dist = Math.abs(foe.x - me.x);
    const dir = foe.x > me.x ? 1 : -1;
    const r = Math.random();
    const foeMove = foe.attack ? GAME_CONFIG.moves[foe.attack] : null;
    // The foe is winding up a swing, is swinging, or is stuck recovering
    // from one that missed.
    const foeWinding = !!foeMove && foe.attackT < foeMove.startup;
    const foeRecovering = !!foeMove && !foe.hasHit
      && foe.attackT >= foeMove.startup + foeMove.active;
    const foeJumping = foe.state === 'jump' && !foe.onGround;
    // The range this brain likes to fight at, from its fighter's reach:
    // SABLE holds the long range, RYUJI wants to be close enough to hurt.
    const preferred = 95 + (me.reach - 1) * 120;

    // A fireball on its way in: block it if we are grounded and it is close.
    if (this.incomingShot(this.brains.indexOf(b), me)) {
      b.blockUntil = t + 14;
      return;
    }

    // Anti-air: a foe jumping in close eats an uppercut, or we step back
    // out of the jump's arc when the uppercut would whiff.
    if (foeJumping && dist < 175) {
      if (r < 0.7) { b.fire = 'uppercut'; return; }
      b.move = -dir;
      return;
    }

    // Block an attack we see starting, when it can reach us and the brain
    // is quick enough to answer it: slower brains eat more swings.
    if (foeWinding && dist < foeMove.range * foe.reach + 60 && r < b.blockChance
      && foe.attackT >= Math.max(1, b.reaction - 5)) {
      b.blockUntil = t + 8 + Math.floor(Math.random() * 7);
      return;
    }

    // Whiff punish: the foe swung at air and is still recovering, so walk
    // in and take the free hit instead of trading.
    if (foeRecovering && dist < 250) {
      b.move = dir;
      b.fire = dist < 110 ? 'punch' : 'kick';
      return;
    }

    // A full meter up close is a Super, not a fireball: spend it where it
    // cannot be jumped over.
    if (me.meter >= 100 && dist < 200 && r < 0.6) {
      b.fire = 'special';
      return;
    }

    // Spacing: walk in when too far, back off when crowded, and drift
    // sideways now and then so the brain never stands still like a post.
    if (dist > preferred + 50) {
      b.move = dir;
      b.strafeT -= 1;
      if (b.strafeT <= 0) {
        b.strafeT = 40 + Math.floor(Math.random() * 50);
        b.strafe = Math.random() < 0.5 ? -1 : 1;
      }
      // Far away: jump in now and then, or throw a fireball and walk in
      // behind it when the meter allows.
      if (r < 0.07) b.fire = 'jump';
      else if (r < 0.2 && me.meter >= 50) b.fire = 'special';
      return;
    }
    if (dist < preferred - 45) {
      // Crowded: back off, unless the foe is hurt and we smell the round.
      if (foe.state === 'hit' && r < 0.6) { b.fire = 'punch'; return; }
      b.move = -dir;
      if (r < 0.1) b.fire = 'jump';
      return;
    }

    // In range: strike, and keep the pressure on a foe we just hit.
    if (foe.state === 'hit') {
      b.fire = r < 0.7 ? (r < 0.4 ? 'punch' : 'kick') : 'uppercut';
      return;
    }
    // A hurt fighter backs off and zones instead of trading blows.
    if (me.hp < 30 && r < 0.3) {
      b.move = -dir;
      if (me.meter >= 50) b.fire = 'special';
      return;
    }
    if (dist < 95) {
      b.fire = r < b.aggression ? (r < 0.45 ? 'punch' : 'uppercut') : 'kick';
    } else if (dist < 150) {
      b.fire = r < 0.65 ? 'kick' : 'punch';
    } else {
      // At the edge of range: poke with the long kick, or walk in.
      b.fire = r < 0.5 ? 'kick' : null;
      if (!b.fire) b.move = dir;
    }
  },
};
