// Neon Dojo — character and arena select.
// After the title, each player picks one of four fighters, then the arena.
// In a VS CPU match (C on the title) the computer picks player two's
// fighter itself, so the player goes straight to the arena.
// The CPU demo keeps fighting behind the panel, so the screen stays alive
// while the players choose. P1 moves with A / D and confirms with F, P2
// with the arrow keys and K; ENTER confirms the current step, BACKSPACE
// goes one step back, and clicking a card picks it straight away.
const Select = {
  step: 'p1', // 'p1' | 'p2' | 'arena'
  p1Cursor: 0,
  p2Cursor: 1,
  arenaCursor: 0,
  picks: { p1: 'kai', p2: 'mira' },
  arena: 'dojo',
  blink: 0,
  previews: {},

  roster() { return Object.keys(GAME_CONFIG.fighters); },
  arenas() { return GAME_CONFIG.arenas; },

  reset() {
    this.step = 'p1';
    this.p1Cursor = 0;
    this.p2Cursor = 1;
    this.arenaCursor = 0;
    this.picks = { p1: 'kai', p2: 'mira' };
    this.arena = 'dojo';
    this.blink = 0;
    this.previews = {};
  },

  // A standing fighter to preview inside a card: feet on the card's floor.
  preview(key, x, y, facing) {
    const f = new Fighter(key, x);
    f.y = y;
    f.facing = facing;
    f.state = 'idle';
    f.stateT = 0;
    return f;
  },

  // Card rectangles, shared by update (clicks) and draw.
  cardRect(i) {
    const w = 240, h = 320, gap = 20;
    const total = 4 * w + 3 * gap;
    const x0 = (GAME_CONFIG.width - total) / 2;
    return { x: x0 + i * (w + gap), y: 150, w, h };
  },

  // Arena cards on one row, centred, for as many arenas as the
  // configuration offers: the row grows from two cards to three.
  arenaRect(i) {
    const n = GAME_CONFIG.arenas.length;
    const w = 300, h = 110, gap = 40;
    const total = n * w + (n - 1) * gap;
    const x0 = (GAME_CONFIG.width - total) / 2;
    return { x: x0 + i * (w + gap), y: 500, w, h };
  },

  inside(r, mx, my) {
    return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
  },

  // One frame of choosing. Returns 'start' when the arena is confirmed,
  // 'title' when the player backs out of the first step, else null.
  update(game) {
    this.blink += 1;
    const roster = this.roster();
    const back = Input.wasPressed('Backspace');
    if (this.step === 'p1') {
      if (Input.wasPressed('KeyA')) { this.p1Cursor = (this.p1Cursor + roster.length - 1) % roster.length; Sound.play('click'); }
      if (Input.wasPressed('KeyD')) { this.p1Cursor = (this.p1Cursor + 1) % roster.length; Sound.play('click'); }
      if (Input.clicked) {
        for (let i = 0; i < roster.length; i++) {
          if (this.inside(this.cardRect(i), Input.mouseX, Input.mouseY)) {
            this.p1Cursor = i;
            return this.confirmP1(game);
          }
        }
      }
      if (Input.wasPressed('KeyF') || Input.wasPressed('Enter')) return this.confirmP1(game);
      if (back) return 'title';
      return null;
    }
    if (this.step === 'p2') {
      // VS CPU: the computer picks its own fighter at random, so the
      // player goes straight to choosing the arena.
      if (game.cpuMode) {
        const pool = roster.filter((k) => k !== this.picks.p1);
        this.picks.p2 = pool[Math.floor(Math.random() * pool.length)];
        this.p2Cursor = roster.indexOf(this.picks.p2);
        Sound.play('pick');
        this.step = 'arena';
        return null;
      }
      if (Input.wasPressed('ArrowLeft')) { this.p2Cursor = (this.p2Cursor + roster.length - 1) % roster.length; Sound.play('click'); }
      if (Input.wasPressed('ArrowRight')) { this.p2Cursor = (this.p2Cursor + 1) % roster.length; Sound.play('click'); }
      if (Input.clicked) {
        for (let i = 0; i < roster.length; i++) {
          if (this.inside(this.cardRect(i), Input.mouseX, Input.mouseY)) {
            this.p2Cursor = i;
            return this.confirmP2(game);
          }
        }
      }
      if (Input.wasPressed('KeyK') || Input.wasPressed('Enter')) return this.confirmP2(game);
      if (back) { this.step = 'p1'; Sound.play('click'); }
      return null;
    }
    // step === 'arena'
    const n = this.arenas().length;
    if (Input.wasPressed('KeyA') || Input.wasPressed('ArrowLeft')) { this.arenaCursor = (this.arenaCursor + n - 1) % n; Sound.play('click'); }
    if (Input.wasPressed('KeyD') || Input.wasPressed('ArrowRight')) { this.arenaCursor = (this.arenaCursor + 1) % n; Sound.play('click'); }
    if (Input.clicked) {
      for (let i = 0; i < n; i++) {
        if (this.inside(this.arenaRect(i), Input.mouseX, Input.mouseY)) {
          this.arenaCursor = i;
          return this.confirmArena(game);
        }
      }
    }
    if (Input.wasPressed('KeyF') || Input.wasPressed('KeyK') || Input.wasPressed('Enter')) return this.confirmArena(game);
    if (back) { this.step = game.cpuMode ? 'p1' : 'p2'; Sound.play('click'); }
    return null;
  },

  confirmP1(game) {
    this.picks.p1 = this.roster()[this.p1Cursor];
    Sound.play('pick');
    this.step = 'p2';
    return null;
  },

  confirmP2(game) {
    this.picks.p2 = this.roster()[this.p2Cursor];
    Sound.play('pick');
    this.step = 'arena';
    return null;
  },

  confirmArena(game) {
    this.arena = this.arenas()[this.arenaCursor].key;
    game.picks = { p1: this.picks.p1, p2: this.picks.p2 };
    game.arena = this.arena;
    Sound.play('pick');
    return 'start';
  },

  // Stat bars: the config carries a 1-5 display value per stat.
  statBar(ctx, x, y, label, value, color) {
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(label, x, y);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(x + 44, y - 10, 120, 9);
    ctx.fillStyle = color;
    ctx.fillRect(x + 44, y - 10, 120 * (value / 5), 9);
  },

  // One fighter card: name, style, a live preview and three stat bars.
  drawCard(ctx, key, i, t) {
    const r = this.cardRect(i);
    const def = GAME_CONFIG.fighters[key];
    const pickedP1 = this.picks.p1 === key && this.step !== 'p1';
    const pickedP2 = this.picks.p2 === key && this.step === 'arena';
    const isP1Cursor = this.step === 'p1' && this.p1Cursor === i;
    const isP2Cursor = this.step === 'p2' && this.p2Cursor === i;
    const dim = this.step === 'arena';
    // Panel.
    ctx.fillStyle = dim ? 'rgba(16,12,40,0.72)' : 'rgba(16,12,40,0.88)';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
    ctx.fillStyle = def.color;
    ctx.fillRect(r.x, r.y, r.w, 6);
    // Name and style.
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(def.name, r.x + r.w / 2, r.y + 42);
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillStyle = def.accent;
    ctx.fillText(def.style, r.x + r.w / 2, r.y + 66);
    // The named fireball special, under the style.
    ctx.font = 'italic 14px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText(`Fireball: ${def.special}`, r.x + r.w / 2, r.y + 88);
    // Live preview: the fighter stands on the card's floor, idling.
    const fx = r.x + r.w / 2, fy = r.y + 252;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(fx, fy + 6, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
    const facing = i < 2 ? 1 : -1;
    const prev = this.preview(key, fx, fy, facing);
    Render.fighter(ctx, prev, t);
    // Stat bars under the preview.
    const bx = r.x + 34;
    this.statBar(ctx, bx, r.y + 282, 'SPD', def.bars.spd, '#7fd4ff');
    this.statBar(ctx, bx, r.y + 300, 'PWR', def.bars.pwr, '#ff5a3c');
    this.statBar(ctx, bx, r.y + 318, 'RNG', def.bars.rng, '#37d67a');
    // Picked badges.
    ctx.font = 'bold 16px Arial, sans-serif';
    if (pickedP1) {
      ctx.fillStyle = '#2f7bff';
      ctx.beginPath(); ctx.roundRect(r.x + 12, r.y + 12, 52, 26, 6); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('P1 ✓', r.x + 38, r.y + 31);
    }
    if (pickedP2) {
      ctx.fillStyle = '#ff3b4e';
      ctx.beginPath(); ctx.roundRect(r.x + r.w - 64, r.y + 12, 52, 26, 6); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('P2 ✓', r.x + r.w - 38, r.y + 31);
    }
    // Cursor frames, pulsing so the current chooser is obvious.
    const pulse = 0.65 + 0.35 * Math.sin(this.blink / 10);
    if (isP1Cursor) {
      ctx.strokeStyle = `rgba(47,123,255,${pulse.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14); ctx.stroke();
      ctx.fillStyle = '#2f7bff';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText('▼ P1', r.x + r.w / 2, r.y - 14);
    }
    if (isP2Cursor) {
      ctx.strokeStyle = `rgba(255,59,78,${pulse.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14); ctx.stroke();
      ctx.fillStyle = '#ff3b4e';
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillText('▼ P2', r.x + r.w / 2, r.y - 14);
    }
  },

  // One arena card: a sky swatch, the name and its tagline.
  drawArenaCard(ctx, arena, i) {
    const r = this.arenaRect(i);
    const chosen = this.step === 'arena' && this.arenaCursor === i;
    ctx.fillStyle = 'rgba(16,12,40,0.88)';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.fill();
    // Sky swatch: dusk gradient for the dojo, night blue for the rooftop,
    // rose pink for the blossom grove.
    const sw = ctx.createLinearGradient(r.x, r.y, r.x, r.y + 52);
    if (arena.key === 'rain') {
      sw.addColorStop(0, '#070718');
      sw.addColorStop(1, '#2c3a6e');
    } else if (arena.key === 'blossom') {
      sw.addColorStop(0, '#6b3a72');
      sw.addColorStop(1, '#d97a9c');
    } else if (arena.key === 'frost') {
      sw.addColorStop(0, '#0e1a3a');
      sw.addColorStop(1, '#5fb8a6');
    } else {
      sw.addColorStop(0, '#7b2d8b');
      sw.addColorStop(1, '#ffb347');
    }
    ctx.fillStyle = sw;
    ctx.beginPath(); ctx.roundRect(r.x + 10, r.y + 10, r.w - 20, 44, 8); ctx.fill();
    if (arena.key === 'rain') {
      ctx.strokeStyle = 'rgba(180,200,255,0.8)';
      ctx.lineWidth = 2;
      for (let k = 0; k < 8; k++) {
        const rx = r.x + 30 + k * 32;
        ctx.beginPath(); ctx.moveTo(rx, r.y + 16); ctx.lineTo(rx - 3, r.y + 48); ctx.stroke();
      }
    } else if (arena.key === 'blossom') {
      // Pink petals drifting over the grove's dusk sky.
      ctx.fillStyle = '#ffb7d5';
      const spots = [[40, 20, 4], [90, 32, 5], [140, 18, 4], [190, 38, 5], [230, 24, 4], [120, 44, 3], [200, 14, 3]];
      for (const [dx, dy, rr] of spots) {
        ctx.beginPath(); ctx.ellipse(r.x + dx, r.y + dy, rr, rr * 0.55, 0.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffd6e8';
      ctx.beginPath(); ctx.arc(r.x + r.w - 50, r.y + 32, 12, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ffd9a0';
      ctx.beginPath(); ctx.arc(r.x + r.w - 50, r.y + 32, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(arena.name, r.x + r.w / 2, r.y + 78);
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(arena.tag, r.x + r.w / 2, r.y + 100);
    if (chosen) {
      const pulse = 0.65 + 0.35 * Math.sin(this.blink / 10);
      ctx.strokeStyle = `rgba(255,210,62,${pulse.toFixed(3)})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.roundRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14); ctx.stroke();
    }
  },

  // The whole select screen over the live demo.
  draw(ctx, game, t) {
    ctx.fillStyle = 'rgba(10,6,32,0.62)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    const header = this.step === 'arena' ? 'CHOOSE THE ARENA' : 'CHOOSE YOUR FIGHTER';
    ctx.font = 'bold 56px Arial, sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#111';
    ctx.strokeText(header, 640, 108);
    const grad = ctx.createLinearGradient(0, 60, 0, 112);
    grad.addColorStop(0, '#7fd4ff');
    grad.addColorStop(1, '#ffd23e');
    ctx.fillStyle = grad;
    ctx.fillText(header, 640, 108);
    // Step indicator.
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillStyle = this.step === 'p1' ? '#7fd4ff' : 'rgba(255,255,255,0.5)';
    ctx.fillText('1 · PLAYER 1', 400, 138);
    ctx.fillStyle = this.step === 'p2' ? '#ff8a94' : 'rgba(255,255,255,0.5)';
    ctx.fillText('2 · PLAYER 2', 640, 138);
    ctx.fillStyle = this.step === 'arena' ? '#ffd23e' : 'rgba(255,255,255,0.5)';
    ctx.fillText('3 · ARENA', 880, 138);
    // Same fighter twice is a mirror match.
    if (this.step === 'arena' && this.picks.p1 === this.picks.p2) {
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillStyle = '#ffd23e';
      ctx.fillText('MIRROR MATCH!', 640, 168);
    }
    const roster = this.roster();
    for (let i = 0; i < roster.length; i++) this.drawCard(ctx, roster[i], i, t);
    const arenas = this.arenas();
    for (let i = 0; i < arenas.length; i++) this.drawArenaCard(ctx, arenas[i], i);
    // One hint line for the current step, clear of the floor emblem below.
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    if (this.step === 'p1') ctx.fillText('PLAYER 1:  A / D choose  •  F confirm  •  click a card  •  BACKSPACE back to title  •  ENTER confirms', 640, 642);
    else if (this.step === 'p2') ctx.fillText('PLAYER 2:  ← / → choose  •  K confirm  •  click a card  •  BACKSPACE go back  •  ENTER confirms', 640, 642);
    else ctx.fillText('ARENA:  A / D or ← / → choose  •  F or K confirm  •  click a card  •  BACKSPACE go back  •  ENTER confirms', 640, 642);
  },
};
