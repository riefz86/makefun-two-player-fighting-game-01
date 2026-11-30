// Neon Dojo — keyboard and mouse input for both players.
// Keys are read by code (event.code), edges (just pressed) are consumed once
// per frame by the game loop, held keys stay true while down.
const Input = {
  keys: {},
  pressed: {},
  mouseX: 0,
  mouseY: 0,
  clicked: false,
  // Buffered attack and jump presses: a press stays live for a few frames,
  // so a move tapped just before the fighter is free to act still comes
  // out. The buffer is spent once the move starts (see consume).
  buffer: {},

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.pressed[e.code] = true;
        // Attack and jump presses enter the buffer, so a tap a few frames
        // early is not lost when the fighter is still recovering.
        if (['KeyF', 'KeyG', 'KeyJ', 'KeyH', 'KeyK', 'KeyL', 'KeyU', 'KeyO', 'KeyW', 'ArrowUp'].includes(e.code)) {
          this.buffer[e.code] = GAME_CONFIG.cancelWindow + 2;
        }
        Sound.unlock();
        if (e.code === 'KeyM') Sound.toggleMute();
        if (e.code === 'KeyP') Game.togglePause();
        // T quits to the title from the pause screen (and from the
        // match-end screen, where the game itself also listens for it).
        if (e.code === 'KeyT') Game.quitToTitle();
      }
      this.keys[e.code] = true;
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (GAME_CONFIG.width / r.width);
      this.mouseY = (e.clientY - r.top) * (GAME_CONFIG.height / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX - r.left) * (GAME_CONFIG.width / r.width);
      this.mouseY = (e.clientY - r.top) * (GAME_CONFIG.height / r.height);
      this.clicked = true;
      Sound.unlock();
    });
    window.addEventListener('blur', () => { this.keys = {}; });
  },

  // One frame of one player's controls: movement, jump/block held, attacks edge.
  // Attack and jump edges read the buffer as well as the fresh press, so a
  // move tapped just before the fighter could act still comes out.
  frame(player) {
    const c = GAME_CONFIG.controls[player];
    const move = (this.keys[c.right] ? 1 : 0) - (this.keys[c.left] ? 1 : 0);
    const live = (code) => !!this.pressed[code] || (this.buffer[code] || 0) > 0;
    return {
      player,
      move,
      jump: live(c.jump),
      block: !!this.keys[c.block],
      punch: live(c.punch),
      kick: live(c.kick),
      uppercut: live(c.uppercut),
      special: live(c.special),
    };
  },

  // Spend a buffered press once its move has started, so one tap is one swing.
  consume(player, kind) {
    const c = GAME_CONFIG.controls[player];
    if (c && c[kind]) this.buffer[c[kind]] = 0;
  },

  // Edge-triggered keys used by menus (Enter to start, R to rematch).
  wasPressed(code) { return !!this.pressed[code]; },

  // Called at the end of every frame: edges and clicks live for one frame only,
  // and buffered presses count down toward expiring.
  endFrame() {
    this.pressed = {};
    this.clicked = false;
    for (const code of Object.keys(this.buffer)) {
      if (this.buffer[code] > 0) this.buffer[code] -= 1;
    }
  },
};
