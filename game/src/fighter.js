// Neon Dojo — a fighter: movement, attacks, blocking, hits and knock-out.
// One frame of logic runs per animation frame (60fps timing). Positions use
// feet (x, y) with the body 150 tall and 64 wide; facing is 1 or -1.
class Fighter {
  constructor(key, x) {
    const def = GAME_CONFIG.fighters[key];
    this.key = key;
    this.name = def.name;
    this.color = def.color;
    this.dark = def.dark;
    this.belt = def.belt;
    this.skin = def.skin;
    this.accent = def.accent;
    // Per-fighter stats from the select screen: walk speed, damage power,
    // attack reach and body bulk. The named fireball special and the win
    // quote travel with the fighter into the match.
    this.speed = def.speed;
    this.power = def.power;
    this.reach = def.reach;
    this.bulk = def.bulk;
    this.special = def.special;
    this.winQuote = def.winQuote;
    this.x = x;
    this.y = GAME_CONFIG.groundY;
    this.vx = 0;
    this.vy = 0;
    // Facing follows the slot: left side faces right, right side faces left.
    this.facing = x < GAME_CONFIG.width / 2 ? 1 : -1;
    this.hp = 100;
    this.shownHp = 100;
    this.meter = 0;
    this.wins = 0;
    // Match statistics, tallied over the whole match and shown on the
    // match-end screen: landed hits, fireballs thrown, damage dealt.
    this.hits = 0;
    this.fireballs = 0;
    this.damageDealt = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.attackT = 0;
    this.hasHit = false;
    this.pendingProjectile = false;
    this.flash = 0;
    this.onGround = true;
    this.walkCycle = 0;
    this.justJumped = false;
  }

  reset(x, facing) {
    this.x = x;
    this.y = GAME_CONFIG.groundY;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.hp = 100;
    this.shownHp = 100;
    this.meter = 0;
    this.state = 'idle';
    this.stateT = 0;
    this.attack = null;
    this.hasHit = false;
    this.pendingProjectile = false;
    this.flash = 0;
    this.onGround = true;
    this.justJumped = false;
  }

  // The body box the opponent's attacks test against.
  bodyBox() {
    return { x: this.x - 32, y: this.y - 148, w: 64, h: 148 };
  }

  // The active hit box of the attack in progress, or null. Reach scales
  // with the fighter's own reach stat.
  attackBox() {
    if (!this.attack) return null;
    const m = GAME_CONFIG.moves[this.attack];
    const total = m.startup + m.active;
    if (this.attackT < m.startup || this.attackT >= total) return null;
    const reach = Math.round(m.range * this.reach);
    const x0 = this.facing === 1 ? this.x + 20 : this.x - 20 - reach;
    return { x: x0, y: this.y - 118, w: reach, h: 52 };
  }

  startAttack(kind) {
    const m = GAME_CONFIG.moves[kind];
    if (kind === 'special' && this.meter < 50) return false;
    if (kind === 'special') this.meter -= 50;
    this.attack = kind;
    this.attackT = 0;
    this.hasHit = false;
    this.state = kind === 'special' ? 'special' : kind;
    this.stateT = 0;
    return true;
  }

  takeHit(damage, knock, blocked) {
    if (this.state === 'ko') return;
    const real = blocked ? Math.max(1, Math.round(damage * 0.2)) : damage;
    this.hp = Math.max(0, this.hp - real);
    this.meter = Math.min(100, this.meter + 6);
    this.flash = 6;
    if (this.hp <= 0) {
      this.state = 'ko';
      this.stateT = 0;
      this.vx = knock * 1.6;
      this.vy = -6;
      this.onGround = false;
      return;
    }
    if (!blocked) {
      this.state = 'hit';
      this.stateT = 0;
      this.vx = knock;
    }
  }

  update(input, foe) {
    this.stateT += 1;
    if (this.flash > 0) this.flash -= 1;
    this.shownHp += (this.hp - this.shownHp) * 0.08;

    // Face the opponent whenever free to act.
    if (['idle', 'walk'].includes(this.state)) {
      this.facing = foe.x >= this.x ? 1 : -1;
    }

    if (this.state === 'ko') {
      this.vy += GAME_CONFIG.gravity;
      this.y += this.vy;
      this.x += this.vx;
      this.vx *= 0.9;
      if (this.y >= GAME_CONFIG.groundY) { this.y = GAME_CONFIG.groundY; this.vy = 0; this.onGround = true; }
      return;
    }

    if (this.state === 'hit') {
      this.x += this.vx;
      this.vx *= 0.86;
      if (this.stateT >= 11) { this.state = 'idle'; this.stateT = 0; this.vx = 0; }
    } else if (this.attack) {
      // Attack in progress: advance its timer, lunge a little, then recover.
      this.attackT += 1;
      const m = GAME_CONFIG.moves[this.attack];
      if (this.attackT < m.startup) this.x += this.facing * 1.2;
      if (this.attackT >= m.startup + m.active + m.recovery) {
        this.attack = null;
        this.state = 'idle';
        this.stateT = 0;
      }
      if (this.attack === 'special' && this.attackT === m.startup && !this.hasHit) {
        this.pendingProjectile = true;
        this.hasHit = true;
      }
    } else if (input) {
      if (input.jump && this.onGround) {
        this.vy = GAME_CONFIG.jumpSpeed;
        this.onGround = false;
        this.state = 'jump';
        this.stateT = 0;
        this.justJumped = true;
      } else if (input.block && this.onGround) {
        this.state = 'block';
        this.vx = 0;
      } else if (input.move !== 0) {
        this.state = 'walk';
        this.vx = input.move * GAME_CONFIG.walkSpeed * this.speed;
        this.walkCycle += 1;
      } else {
        this.state = 'idle';
        this.vx = 0;
      }
      if (input.punch) this.startAttack('punch');
      else if (input.kick) this.startAttack('kick');
      else if (input.uppercut) this.startAttack('uppercut');
      else if (input.special) this.startAttack('special');
    }

    // Gravity and the floor.
    if (!this.onGround || this.state === 'jump') {
      this.vy += GAME_CONFIG.gravity;
      this.y += this.vy;
      if (this.y >= GAME_CONFIG.groundY) {
        if (this.vy > 10) Effects.dust(this.x, GAME_CONFIG.groundY);
        this.y = GAME_CONFIG.groundY;
        this.vy = 0;
        this.onGround = true;
        if (this.state === 'jump') { this.state = 'idle'; this.stateT = 0; }
      }
    }
    if (!this.attack && this.state !== 'hit') this.x += this.vx;
    this.x = Math.max(70, Math.min(GAME_CONFIG.width - 70, this.x));
  }
}
