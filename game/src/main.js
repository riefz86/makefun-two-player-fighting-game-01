// Neon Dojo — game loop, rounds and match flow.
// States: title -> select -> intro -> fight -> roundEnd -> intro ... -> matchEnd.
// A round ends by KO or by the timer; first to 2 round wins takes the match.
// ?shot=title|select|fight|special|ko stages a fixed scene for screenshots.
const Game = {
  canvas: null,
  ctx: null,
  t: 0,
  state: 'title',
  stateT: 0,
  round: 1,
  timer: GAME_CONFIG.roundTime * 60,
  fighters: [],
  projectiles: [],
  banner: null,
  winner: -1,
  roundWinner: -1,
  startButton: null,
  rematchButton: null,
  demo: false,
  demoEndT: 0,
  // VS CPU mode: C on the title switches between a second human player
  // and the CPU brain driving player two.
  cpuMode: false,
  hitStop: 0,
  // KO slow motion counts down in ticks; firstHitDone tracks first blood.
  slowmo: 0,
  firstHitDone: false,
  paused: false,
  combo: [0, 0],
  lastHit: [-999, -999],
  // The fighters and arena chosen on the select screen (defaults: KAI vs MIRA).
  picks: { p1: 'kai', p2: 'mira' },
  arena: 'dojo',

  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = GAME_CONFIG.width;
    this.canvas.height = GAME_CONFIG.height;
    Input.init(this.canvas);
    this.fighters = [
      new Fighter('kai', GAME_CONFIG.slots.left),
      new Fighter('mira', GAME_CONFIG.slots.right),
    ];
    this.stageShot(new URLSearchParams(window.location.search).get('shot'));
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(3, Math.max(0.5, (now - last) / 16.667));
      last = now;
      // A staged ?shot= scene is frozen: the game draws one fixed real state
      // so a screenshot captures exactly that moment, every time.
      if (!this.frozen) {
        // Edge-triggered presses live for exactly one update: a slow frame
        // runs several updates, and without this a single tap would move
        // a menu cursor twice or confirm two steps at once.
        for (let i = 0; i < Math.round(dt); i++) {
          this.update();
          Input.endFrame();
        }
      }
      this.draw();
      Input.endFrame();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  },

  // Fixed scenes for screenshots: real game states, drawn by the game itself.
  // Each one freezes the frame so the capture shows exactly that moment.
  stageShot(shot) {
    if (!shot) return;
    this.frozen = true;
    if (shot === 'title') {
      this.state = 'title';
      return;
    }
    if (shot === 'select') {
      // The select screen over the live demo: P1's cursor on KAI, P2's on
      // MIRA, arena on the dojo. The demo fighters stand behind the panel.
      this.state = 'select';
      Select.reset();
      return;
    }
    if (shot === 'fight') {
      // The Super, landing in the new arena: RYUJI vs SABLE on the frost
      // shrine — a Super strike connecting with a gold burst, a combo
      // callout and a fireball in flight behind it.
      this.picks = { p1: 'ryuji', p2: 'sable' };
      this.arena = 'frost';
      this.startMatch();
      this.state = 'fight'; this.stateT = 0; this.banner = null;
      const [a, b] = this.fighters;
      a.x = 520; b.x = 780;
      a.hp = 88; a.shownHp = 88; b.hp = 63; b.shownHp = 63;
      a.meter = 0; b.meter = 65;
      this.timer = 41 * 60;
      this.combo = [3, 0];
      a.attack = 'super'; a.attackT = 12; a.state = 'super'; a.stateT = 12;
      b.state = 'hit'; b.stateT = 2; b.flash = 5; b.vx = 4;
      this.projectiles.push({ x: 640, y: 500, vx: -9, owner: 1, damage: 12 });
      Effects.superBurst(748, 500, a.accent);
      Effects.text(748, 460, '22', '#ffd23e', 34);
      Effects.text(748, 420, 'SUPER!', '#ffd23e', 40);
      Effects.text(748, 490, '3 HITS!', a.accent, 30);
      return;
    }
    if (shot === 'special') {
      this.startMatch();
      this.state = 'fight'; this.stateT = 0; this.banner = null;
      const [a, b] = this.fighters;
      a.x = 420; b.x = 900;
      a.meter = 8; b.meter = 30;
      this.timer = 52 * 60;
      a.state = 'special'; a.stateT = 0; a.attack = 'special'; a.attackT = 12;
      this.projectiles.push({ x: 770, y: 500, vx: 9, owner: 0, damage: 12 });
      b.state = 'block';
      Effects.spark(770, 500, '#ffb347', 10);
      Effects.spark(730, 500, '#ffd23e', 6);
      return;
    }
    if (shot === 'ko') {
      this.startMatch();
      const [a, b] = this.fighters;
      a.wins = 2; b.wins = 0;
      a.hp = 64; a.shownHp = 64; b.hp = 0; b.shownHp = 0;
      b.state = 'ko'; b.x = 820; b.y = GAME_CONFIG.groundY;
      a.state = 'win';
      // A two-round match leaves a tally: KAI landed more, MIRA took him
      // down to 64 health across the two rounds.
      a.hits = 16; a.fireballs = 2; a.damageDealt = 142;
      b.hits = 11; b.fireballs = 1; b.damageDealt = 36;
      this.timer = 0;
      this.winner = 0;
      this.banner = null;
      this.state = 'matchEnd';
      this.stateT = 0;
      return;
    }
  },

  startMatch() {
    this.demo = false;
    this.hitStop = 0;
    // Fresh brains every match, so the CPU's temperament is never the same.
    AI.reset();
    // The fighters come from the select screen's picks.
    this.fighters = [
      new Fighter(this.picks.p1, GAME_CONFIG.slots.left),
      new Fighter(this.picks.p2, GAME_CONFIG.slots.right),
    ];
    this.fighters[0].wins = 0;
    this.fighters[1].wins = 0;
    this.round = 1;
    this.winner = -1;
    this.startRound();
  },

  // Attract mode: on the title screen the two fighters play each other,
  // driven by the CPU brain, so the game is alive before anyone presses a key.
  startDemo() {
    this.demo = true;
    AI.reset();
    const [a, b] = this.fighters;
    a.reset(GAME_CONFIG.slots.left, 1);
    b.reset(GAME_CONFIG.slots.right, -1);
    this.projectiles = [];
    this.timer = GAME_CONFIG.roundTime * 60;
    this.demoEndT = 0;
  },

  updateDemo() {
    const [a, b] = this.fighters;
    a.update(AI.input(0, a, b, this.t), b);
    b.update(AI.input(1, b, a, this.t), a);
    this.separate(a, b);
    this.resolveHits(a, b);
    this.resolveHits(b, a);
    this.launchProjectiles();
    this.updateProjectiles();
    // A demo round never ends: a knocked-out fighter gets back up after a beat.
    if (a.hp <= 0 || b.hp <= 0) {
      this.demoEndT += 1;
      if (this.demoEndT > 70) {
        a.reset(GAME_CONFIG.slots.left, 1);
        b.reset(GAME_CONFIG.slots.right, -1);
        this.projectiles = [];
        this.demoEndT = 0;
      }
    } else {
      this.demoEndT = 0;
    }
  },

  // Fireballs whose fighters queued one this frame.
  launchProjectiles() {
    for (const f of this.fighters) {
      if (f.pendingProjectile) {
        f.pendingProjectile = false;
        this.projectiles.push({
          x: f.x + f.facing * 70, y: f.y - 108, vx: f.facing * 9, owner: this.fighters.indexOf(f), damage: 12,
          color: f.accent,
        });
        f.fireballs += 1;
        Effects.ring(f.x + f.facing * 70, f.y - 108, f.accent);
        // The named special is shouted as it leaves the hands.
        Effects.text(f.x, f.y - 190, f.special, f.accent, 26);
        Sound.play('fireball');
      }
    }
  },

  startRound() {
    const [a, b] = this.fighters;
    a.reset(GAME_CONFIG.slots.left, 1);
    b.reset(GAME_CONFIG.slots.right, -1);
    this.projectiles = [];
    this.timer = GAME_CONFIG.roundTime * 60;
    this.combo = [0, 0];
    this.lastHit = [-999, -999];
    this.state = 'intro';
    this.stateT = 0;
    this.banner = { text: `ROUND ${this.round}`, sub: '', big: false };
    this.firstHitDone = false;
    // Round 1 explains the stakes; later rounds warn of match point.
    if (this.round === 1) this.banner.sub = 'First to 2 rounds takes the match';
    const onMatchPoint = this.fighters.findIndex((f) => f.wins >= GAME_CONFIG.roundsToWin - 1);
    if (onMatchPoint >= 0) this.banner.sub = `${this.fighters[onMatchPoint].name} is on match point`;
  },

  togglePause() {
    if (['fight', 'intro', 'roundEnd'].includes(this.state)) this.paused = !this.paused;
  },

  // From the pause screen, T abandons the match and goes back to the
  // title so a new fighter and arena can be picked. The demo restarts
  // fresh behind the title, as if the match never happened.
  quitToTitle() {
    if (!this.paused) return;
    this.paused = false;
    this.demo = false;
    this.state = 'title';
    this.stateT = 0;
    this.projectiles = [];
    this.banner = null;
  },

  update() {
    if (this.paused) return;
    this.t += 1;
    this.stateT += 1;
    Effects.update();
    Arena.update(this.t);
    // KO slow motion: the round-end drama plays at half speed for a beat.
    if (this.slowmo > 0) {
      this.slowmo -= 1;
      if (this.slowmo % 2 === 0) return;
    }

    if (this.state === 'title') {
      if (!this.demo) this.startDemo();
      this.updateDemo();
      if (Input.wasPressed('Enter')) { Sound.play('click'); this.state = 'select'; Select.reset(); this.stateT = 0; return; }
      // H opens the how-to-play panel over the title.
      if (Input.wasPressed('KeyH')) { Sound.play('click'); this.state = 'help'; this.stateT = 0; return; }
      // C switches between a second human player and the CPU opponent.
      if (Input.wasPressed('KeyC')) { this.cpuMode = !this.cpuMode; Sound.play('click'); return; }
      if (Input.clicked && this.startButton) {
        const b = this.startButton;
        if (Input.mouseX >= b.x && Input.mouseX <= b.x + b.w && Input.mouseY >= b.y && Input.mouseY <= b.y + b.h) { Sound.play('click'); this.state = 'select'; Select.reset(); this.stateT = 0; }
      }
      return;
    }

    if (this.state === 'help') {
      // The demo keeps fighting behind the help panel. H, ENTER,
      // BACKSPACE, ESC or a click closes the panel and goes back.
      if (!this.demo) this.startDemo();
      this.updateDemo();
      if (Input.wasPressed('KeyH') || Input.wasPressed('Enter') || Input.wasPressed('Backspace') || Input.wasPressed('Escape') || Input.clicked) { Sound.play('click'); this.state = 'title'; this.stateT = 0; return; }
      return;
    }

    if (this.state === 'select') {
      // The demo keeps fighting behind the panel while players choose.
      if (!this.demo) this.startDemo();
      this.updateDemo();
      const done = Select.update(this);
      if (done === 'title') { this.state = 'title'; this.stateT = 0; return; }
      if (done === 'start') { this.state = 'vs'; this.stateT = 0; return; }
      return;
    }

    if (this.state === 'vs') {
      // The versus screen: ENTER or a click skips straight to the fight,
      // otherwise the bout starts by itself after a beat. The first few
      // frames ignore input so the confirming key or click cannot skip it.
      if (this.stateT >= 8 && (Input.wasPressed('Enter') || Input.clicked)) { Sound.play('click'); this.startMatch(); return; }
      if (this.stateT >= 100) { this.startMatch(); return; }
      return;
    }

    if (this.state === 'matchEnd') {
      for (const f of this.fighters) f.update(null, this.fighters[1 - this.fighters.indexOf(f)]);
      // The champion gets a shower of golden embers and confetti.
      if (this.winner >= 0 && this.t % 10 === 0) {
        const w = this.fighters[this.winner];
        Effects.spark(w.x + (Math.random() - 0.5) * 140, w.y - 130 - Math.random() * 70, '#ffd23e', 3);
      }
      if (this.winner >= 0 && this.t % 45 === 0) {
        const w = this.fighters[this.winner];
        Effects.confetti(w.x, w.y - 150);
      }
      if (Input.wasPressed('KeyR')) { Sound.play('click'); this.startMatch(); return; }
      // T goes back to the title so a new fighter and arena can be picked.
      if (Input.wasPressed('KeyT')) { Sound.play('click'); this.state = 'title'; this.stateT = 0; return; }
      if (Input.clicked && this.rematchButton) {
        const b = this.rematchButton;
        if (Input.mouseX >= b.x && Input.mouseX <= b.x + b.w && Input.mouseY >= b.y && Input.mouseY <= b.y + b.h) { Sound.play('click'); this.startMatch(); }
      }
      return;
    }

    if (this.state === 'intro') {
      if (this.stateT === 70) { this.banner = { text: 'FIGHT!', sub: '', big: true }; Sound.play('round'); }
      if (this.stateT >= 100) { this.state = 'fight'; this.stateT = 0; this.banner = null; }
      return;
    }

    if (this.state === 'roundEnd') {
      for (const f of this.fighters) f.update(null, this.fighters[1 - this.fighters.indexOf(f)]);
      if (this.stateT >= 110) {
        if (this.winner >= 0) { this.state = 'matchEnd'; this.stateT = 0; Sound.play('win'); }
        else { this.round += 1; this.startRound(); }
      }
      return;
    }

    // state === 'fight'
    // Last ten seconds: a tick every second, dust from walking feet.
    if (this.timer <= 600 && this.timer > 0 && this.timer % 60 === 0) Sound.play('tick');
    for (const f of this.fighters) if (f.state === 'walk' && this.t % 14 === 0) Effects.dust(f.x, f.y);
    // Hit-stop: heavy hits freeze the action for a few frames.
    if (this.hitStop > 0) { this.hitStop -= 1; return; }
    const [a, b] = this.fighters;
    const ia = Input.frame('p1');
    // In a VS CPU match the second fighter is driven by the CPU brain.
    const ib = this.cpuMode ? AI.input(1, b, a, this.t) : Input.frame('p2');
    a.update(ia, b);
    b.update(ib, a);
    for (const f of this.fighters) {
      if (f.justJumped) { f.justJumped = false; Sound.play('jump'); }
    }
    this.separate(a, b);
    this.resolveHits(a, b);
    this.resolveHits(b, a);
    this.launchProjectiles();
    this.updateProjectiles();
    this.timer -= 1;
    if (this.timer <= 0) this.endRound(this.timeoutWinner());
    else {
      // Both fighters down at once is a double KO, not a win for either.
      const down = this.fighters.filter((f) => f.hp <= 0);
      if (down.length === 2) this.endRound(-1);
      else if (down.length === 1) this.endRound(1 - this.fighters.indexOf(down[0]));
    }
  },

  // Keep the fighters from walking through each other.
  separate(a, b) {
    const overlap = 56 - Math.abs(a.x - b.x);
    if (overlap > 0 && a.state !== 'ko' && b.state !== 'ko') {
      const push = overlap / 2;
      if (a.x < b.x) { a.x -= push; b.x += push; }
      else { a.x += push; b.x -= push; }
    }
  },

  // One attacker's active hit box against the defender's body box.
  resolveHits(att, def) {
    const box = att.attackBox();
    if (!box || att.hasHit) return;
    const body = def.bodyBox();
    const hit = box.x < body.x + body.w && box.x + box.w > body.x && box.y < body.y + body.h && box.y + box.h > body.y;
    if (!hit) return;
    att.hasHit = true;
    const m = GAME_CONFIG.moves[att.attack];
    // Caught before takeHit flips the defender to 'hit': were they mid-swing?
    const wasAttacking = ['punch', 'kick', 'uppercut', 'special', 'super'].includes(def.state);
    const blocked = def.state === 'block' && def.facing !== att.facing;
    // Damage scales with the attacker's power stat. A counter hit — the
    // defender was mid-swing — deals half again as much, and a hit inside
    // a combo scales down a little, so no single opening takes a whole bar.
    const ai2 = this.fighters.indexOf(att);
    const comboCount = (this.t - this.lastHit[ai2] < 90) ? this.combo[ai2] + 1 : 1;
    let dmg = Math.round(m.damage * att.power);
    if (wasAttacking) dmg = Combos.counterDamage(dmg);
    dmg = Combos.scaledDamage(dmg, comboCount);
    // Match statistics: every landed blow counts toward the end screen.
    att.hits += 1;
    att.damageDealt += dmg;
    const hx = box.x + (att.facing === 1 ? box.w : 0);
    def.takeHit(dmg, m.knock * att.facing, blocked);
    // Only a move that builds meter adds to it here: a special's and a
    // Super's cost was already paid when the move started.
    if (m.meter > 0) att.meter = Math.min(100, att.meter + m.meter);
    if (blocked) {
      Effects.spark(hx, body.y + 60, '#7fd4ff', 8);
      Effects.text(hx, body.y + 30, 'BLOCK', '#7fd4ff');
      Sound.play('block');
    } else {
      Effects.spark(hx, body.y + 60, '#ffd23e', 16);
      Effects.ring(hx, body.y + 60, att.accent);
      Effects.text(hx, body.y + 30, String(dmg), '#ffd23e', dmg >= 9 ? 34 : 26);
      Effects.addShake(m.damage * 0.5);
      // A Super is the big moment: gold burst, a callout, a longer freeze.
      if (att.attack === 'super') {
        Effects.superBurst(hx, body.y + 60, att.accent);
        Effects.text(hx, body.y - 110, 'SUPER!', '#ffd23e', 40);
        Effects.addShake(12);
        Effects.addFlash(1);
        this.hitStop = 8;
        Sound.play('super');
      } else if (att.attack !== 'special') {
        Sound.play(att.attack);
      }
      Sound.play('hit');
      // First blood of the round earns its own callout.
      if (!this.firstHitDone) {
        this.firstHitDone = true;
        Effects.text(hx, body.y - 50, 'FIRST HIT!', '#ffffff', 26);
      }
      // Hitting a foe mid-swing is a counter hit.
      if (wasAttacking) {
        Effects.text(hx, body.y - 80, 'COUNTER!', '#ff7a3c', 30);
        Sound.play('counter');
      }
      // Combo counter: hits within 90 ticks of each other chain up.
      this.combo[ai2] = comboCount;
      this.lastHit[ai2] = this.t;
      if (this.combo[ai2] >= 2) Effects.text(hx, body.y - 10, `${this.combo[ai2]} HITS!`, att.accent, 30);
      // Heavy hits freeze the action, flash the screen and burst wide.
      // A Super already set a longer freeze above, so it is left alone.
      if (att.attack === 'super') {
        Effects.burst(hx, body.y + 60, att.accent);
      } else if (dmg >= 9) {
        this.hitStop = 5;
        Effects.addFlash(0.7);
        Effects.burst(hx, body.y + 60, att.accent);
      } else {
        this.hitStop = 3;
      }
      // An uppercut launches the foe into the air.
      if (m.launch && def.hp > 0) {
        def.vy = -8; def.onGround = false;
        Effects.text(hx, body.y - 40, 'LAUNCH!', att.accent, 28);
        Effects.dust(def.x, def.y);
      }
    }
  },

  updateProjectiles() {
    for (const p of this.projectiles) {
      p.x += p.vx;
      if (Math.random() < 0.6) Effects.spark(p.x, p.y, p.color || '#ffb347', 1);
      const def = this.fighters[1 - p.owner];
      const body = def.bodyBox();
      if (p.x > body.x && p.x < body.x + body.w && p.y > body.y && p.y < body.y + body.h) {
        const blocked = def.state === 'block' && def.facing !== (p.vx > 0 ? 1 : -1);
        // A fireball hits with its owner's power stat, like any other move.
        const dmg = Math.round(p.damage * this.fighters[p.owner].power);
        def.takeHit(dmg, 8 * (p.vx > 0 ? 1 : -1), blocked);
        // Match statistics: the fireball counts as a landed hit for its owner.
        this.fighters[p.owner].hits += 1;
        this.fighters[p.owner].damageDealt += dmg;
        Effects.spark(p.x, p.y, '#ffd23e', 18);
        Effects.text(p.x, p.y - 24, String(dmg), '#ffd23e', 26);
        Effects.addShake(5);
        if (!blocked) {
          Sound.play('hit');
          Effects.addFlash(0.4);
          this.hitStop = 4;
        } else {
          Sound.play('block');
        }
        p.dead = true;
      }
      if (p.x < -40 || p.x > GAME_CONFIG.width + 40) p.dead = true;
    }
    // Fireball meets fireball: both burst into sparks.
    for (let i = 0; i < this.projectiles.length; i++) {
      for (let j = i + 1; j < this.projectiles.length; j++) {
        const p = this.projectiles[i], q = this.projectiles[j];
        if (p.owner !== q.owner && Math.abs(p.x - q.x) < 24 && Math.abs(p.y - q.y) < 24) {
          p.dead = true; q.dead = true;
          Effects.spark((p.x + q.x) / 2, (p.y + q.y) / 2, '#ff9d00', 22);
          Effects.ring((p.x + q.x) / 2, (p.y + q.y) / 2, '#ffffff');
          Effects.addShake(6);
          Sound.play('block');
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
  },

  timeoutWinner() {
    const [a, b] = this.fighters;
    if (a.hp === b.hp) return -1;
    return a.hp > b.hp ? 0 : 1;
  },

  endRound(winnerIdx) {
    this.roundWinner = winnerIdx;
    if (winnerIdx >= 0) {
      this.fighters[winnerIdx].wins += 1;
      this.fighters[winnerIdx].state = 'win';
      this.fighters[winnerIdx].stateT = 0;
    }
    const ko = this.fighters.some((f) => f.hp <= 0);
    this.banner = winnerIdx >= 0
      ? { text: ko ? 'K.O.!' : 'TIME UP', sub: `${this.fighters[winnerIdx].name} takes round ${this.round}`, big: true }
      : { text: 'DRAW', sub: 'Round replayed', big: true };
    // A flawless round earns its own callout.
    if (ko && winnerIdx >= 0 && this.fighters[winnerIdx].hp >= 100) {
      this.banner = { text: 'PERFECT!', sub: `${this.fighters[winnerIdx].name} takes round ${this.round} without a scratch`, big: true };
      Sound.play('perfect');
    }
    // Both fighters down at once is a double KO.
    if (winnerIdx < 0 && this.fighters.every((f) => f.hp <= 0)) {
      this.banner = { text: 'DOUBLE K.O.!', sub: 'Round replayed', big: true };
    }
    if (ko) {
      Sound.play('ko'); Effects.addFlash(1);
      // Slow motion plus a shockwave ring where the loser fell.
      this.slowmo = 45;
      const loser = this.fighters.findIndex((f) => f.hp <= 0);
      Effects.ring(this.fighters[loser].x, this.fighters[loser].y - 70, '#ffffff');
    }
    if (winnerIdx >= 0 && this.fighters[winnerIdx].wins >= GAME_CONFIG.roundsToWin) {
      this.winner = winnerIdx;
    }
    this.state = 'roundEnd';
    this.stateT = 0;
    Effects.addShake(6);
  },

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (Effects.shake > 0) ctx.translate((Math.random() - 0.5) * Effects.shake, (Math.random() - 0.5) * Effects.shake);
    // On the select screen the background previews the hovered arena.
    const arenaKey = this.state === 'select' ? GAME_CONFIG.arenas[Select.arenaCursor].key : this.arena;
    Render.background(ctx, this.t, arenaKey);
    // Low health: the screen edges throb red while the fight is on.
    const hurt = this.fighters.find((f) => f.hp <= 25 && f.hp > 0);
    if (hurt && this.state === 'fight') {
      const pulse = 0.10 + 0.08 * Math.sin(this.t / 10);
      const edge = ctx.createRadialGradient(640, 360, 280, 640, 360, 760);
      edge.addColorStop(0, 'rgba(255,40,40,0)');
      edge.addColorStop(1, `rgba(255,40,40,${pulse.toFixed(3)})`);
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, 1280, 720);
    }
    // A Super in progress: the screen edges glow gold while it lands.
    const superFighter = this.fighters.find((f) => f.state === 'super');
    if (superFighter && this.state === 'fight') {
      const gold = ctx.createRadialGradient(640, 360, 280, 640, 360, 760);
      gold.addColorStop(0, 'rgba(255,210,62,0)');
      gold.addColorStop(1, 'rgba(255,210,62,0.28)');
      ctx.fillStyle = gold;
      ctx.fillRect(0, 0, 1280, 720);
    }
    if (this.state === 'title' || this.state === 'help') {
      for (const f of this.fighters) Render.shadow(ctx, f);
      for (const f of this.fighters) Render.fighter(ctx, f, this.t);
      Effects.draw(ctx);
      Render.title(ctx, this);
      // On the title screen the demo fighters wear CPU tags.
      ctx.font = 'bold 20px Arial, sans-serif';
      ctx.textAlign = 'center';
      for (const f of this.fighters) {
        ctx.fillStyle = f.accent;
        ctx.fillText('CPU', f.x, f.y - 170);
      }
      // The live demo score rides in its own dark pill above the floor
      // emblem, so the two lines of text never sit on each other.
      const score = `Demo bout — ${this.fighters[0].name} ${this.fighters[0].wins} : ${this.fighters[1].wins} ${this.fighters[1].name}`;
      ctx.font = 'bold 18px Arial, sans-serif';
      const sw = ctx.measureText(score).width;
      ctx.fillStyle = 'rgba(8,4,24,0.55)';
      ctx.beginPath(); ctx.roundRect(640 - sw / 2 - 16, 626, sw + 32, 30, 15); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText(score, 640, 648);
      // The how-to-play panel sits on top of the title screen.
      if (this.state === 'help') Render.help(ctx);
    } else if (this.state === 'select') {
      // The demo keeps running behind the panel, but the fighters stay
      // hidden: their heads would poke out below the cards.
      Effects.draw(ctx);
      Select.draw(ctx, this, this.t);
    } else if (this.state === 'vs') {
      // Versus screen: the picked fighters face off over the arena.
      Render.vs(ctx, this, this.t);
    } else {
      for (const f of this.fighters) Render.shadow(ctx, f);
      for (const f of this.fighters) Render.fighter(ctx, f, this.t);
      for (const p of this.projectiles) Render.fireball(ctx, p);
      Effects.draw(ctx);
      Render.hud(ctx, this);
    }
    if (this.banner) Render.banner(ctx, this.banner.text, this.banner.sub, this.banner.big);
    if (this.paused) Render.banner(ctx, 'PAUSED', 'press P to resume', false);
    if (this.paused) {
      // The pause screen repeats the controls so nobody has to guess.
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = '17px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · J uppercut · H fireball', 640, 400);
      ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · U uppercut · O fireball', 640, 426);
      ctx.fillText('press T to quit to the title and pick new fighters', 640, 452);
    }
    if (this.state === 'matchEnd') Render.matchEnd(ctx, this);
    ctx.restore();
    // Footer hint during a fight.
    if (this.state === 'fight') {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '15px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · J uppercut · H fireball      P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · U uppercut · O fireball      M mute · P pause', 640, 706);
    }
  },
};

window.addEventListener('DOMContentLoaded', () => Game.init());
