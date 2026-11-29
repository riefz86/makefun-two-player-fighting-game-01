// Neon Dojo — keyboard and mouse input for both players.
// Keys are read by code (event.code), edges (just pressed) are consumed once
// per frame by the game loop, held keys stay true while down.
const Input = {
  keys: {},
  pressed: {},
  mouseX: 0,
  mouseY: 0,
  clicked: false,

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!e.repeat) {
        this.pressed[e.code] = true;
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
  frame(player) {
    const c = GAME_CONFIG.controls[player];
    const move = (this.keys[c.right] ? 1 : 0) - (this.keys[c.left] ? 1 : 0);
    return {
      move,
      jump: !!this.pressed[c.jump],
      block: !!this.keys[c.block],
      punch: !!this.pressed[c.punch],
      kick: !!this.pressed[c.kick],
      uppercut: !!this.pressed[c.uppercut],
      special: !!this.pressed[c.special],
    };
  },

  // Edge-triggered keys used by menus (Enter to start, R to rematch).
  wasPressed(code) { return !!this.pressed[code]; },

  // Called at the end of every frame: edges and clicks live for one frame only.
  endFrame() {
    this.pressed = {};
    this.clicked = false;
  },
};
