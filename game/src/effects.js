// Neon Dojo — hit sparks, floating damage numbers and screen shake.
const Effects = {
  particles: [],
  texts: [],
  shake: 0,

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

  text(x, y, str, color) {
    this.texts.push({ x, y, str, color, life: 40 });
  },

  addShake(amount) {
    this.shake = Math.min(14, this.shake + amount);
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
      ctx.font = 'bold 26px Arial, sans-serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#111';
      ctx.strokeText(t.str, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.str, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  },
};
