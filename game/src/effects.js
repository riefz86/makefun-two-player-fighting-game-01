// Neon Dojo — hit sparks, floating damage numbers, screen shake and flash.
const Effects = {
  particles: [],
  texts: [],
  shake: 0,
  flash: 0,

  spark(x, y, color, count) {
    for (let i = 0; i < (count || 14); i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 6;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
        life: 14 + Math.random() * 10, max: 24, color, size: 2 + Math.random() * 3,
      });
    }
  },

  ring(x, y, color) {
    this.particles.push({ x, y, vx: 0, vy: 0, life: 18, max: 18, color, size: 6, ring: true });
  },

  text(x, y, str, color, size) {
    this.texts.push({ x, y, str, color, life: 40, size: size || 26 });
  },

  // A heavy hit: a wide burst of sparks in three colors plus a shockwave ring.
  burst(x, y, color) {
    const colors = [color, '#ffffff', '#ffd23e'];
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 3 + Math.random() * 6;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2,
        life: 16 + Math.random() * 10, max: 26, color: colors[i % 3], size: 3 + Math.random() * 2,
      });
    }
    this.ring(x, y, color);
  },

  // A Super's burst: a big ring, gold particles and a wide flash.
  superBurst(x, y, color) {
    this.burst(x, y, '#ffd23e');
    this.ring(x, y, color);
    this.addFlash(0.5);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.particles.push({ x, y, vx: Math.cos(a) * (3 + Math.random() * 3), vy: Math.sin(a) * (3 + Math.random() * 3), life: 22, max: 22, color: '#fff3c4', size: 3 });
    }
  },

  // A soft puff of floor dust when a fighter lands hard.
  dust(x, y) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 36, y: y - 2 - Math.random() * 4,
        vx: (Math.random() - 0.5) * 3, vy: -0.5 - Math.random() * 1.5,
        life: 12 + Math.random() * 8, max: 20, color: '#b9a68f', size: 3 + Math.random() * 2,
      });
    }
  },

  // A multicolour celebration burst for the match winner.
  confetti(x, y) {
    const colors = ['#ffd23e', '#ff5a3c', '#37d67a', '#7fd4ff', '#ff7ad9'];
    for (let i = 0; i < 24; i++) {
      const c = colors[i % colors.length];
      this.spark(x + (Math.random() - 0.5) * 90, y - Math.random() * 50, c, 1);
    }
    this.ring(x, y, '#ffffff');
  },

  addShake(amount) {
    this.shake = Math.min(14, this.shake + amount);
  },

  addFlash(amount) {
    this.flash = Math.min(1, this.flash + amount);
  },

  update() {
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life -= 1;
      if (p.ring) p.size += 3;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.texts) { t.y -= 1.2; t.life -= 1; }
    this.texts = this.texts.filter((t) => t.life > 0);
    this.shake *= 0.86;
    if (this.shake < 0.3) this.shake = 0;
    this.flash *= 0.82;
    if (this.flash < 0.02) this.flash = 0;
  },

  draw(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      if (p.ring) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.strokeStyle = p.color;
        ctx.stroke();
      } else {
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, t.life / 20);
      ctx.font = `bold ${t.size || 26}px Arial, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#111';
      ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    // White flash over the whole arena on heavy hits.
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${(this.flash * 0.35).toFixed(3)})`;
      ctx.fillRect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height);
    }
  },
};
