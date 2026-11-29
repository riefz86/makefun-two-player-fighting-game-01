// Neon Dojo — the second arena: Rain Rooftop.
// A night rooftop in the rain: streaks fall, splash where they land, and
// lightning flashes the sky every few seconds. The rooftop floor is wet,
// so the city lights puddle on it. Rain is its own weather system, updated
// once a frame by Game and painted behind the fighters.
const Arena = {
  drops: [],
  splashes: [],
  flash: 0,
  nextFlash: 420,
  bolt: null,
  ready: false,

  // Fill the sky with the first rain so the arena never starts dry.
  init() {
    if (this.ready) return;
    this.ready = true;
    for (let i = 0; i < 90; i++) {
      this.drops.push({
        x: Math.random() * 1360 - 40,
        y: Math.random() * 720,
        len: 14 + Math.random() * 14,
        spd: 13 + Math.random() * 6,
      });
    }
  },

  // One frame of weather: drops fall and splash, lightning counts down.
  update(t) {
    this.init();
    for (const d of this.drops) {
      d.y += d.spd;
      d.x -= 2.5;
      if (d.y > 622) {
        this.splashes.push({ x: d.x, y: 622, life: 10, r: 2 });
        d.y = -20 - Math.random() * 40;
        d.x = Math.random() * 1360 - 40;
        d.len = 14 + Math.random() * 14;
        d.spd = 13 + Math.random() * 6;
      }
    }
    for (const s of this.splashes) { s.life -= 1; s.r += 0.9; }
    this.splashes = this.splashes.filter((s) => s.life > 0);
    if (this.splashes.length > 46) this.splashes.splice(0, this.splashes.length - 46);
    // Lightning: strike, then wait a few seconds for the next one.
    this.nextFlash -= 1;
    if (this.nextFlash <= 0) {
      this.flash = 1;
      this.nextFlash = 420 + Math.floor(Math.random() * 480);
      const bx = 180 + Math.random() * 920;
      this.bolt = [];
      let x = bx, y = 0;
      while (y < 330) {
        this.bolt.push([x, y]);
        x += (Math.random() - 0.5) * 56;
        y += 34 + Math.random() * 30;
      }
      this.bolt.push([x, y]);
    }
    if (this.flash > 0) {
      this.flash *= 0.86;
      if (this.flash < 0.03) { this.flash = 0; this.bolt = null; }
    }
  },

  // The whole night rooftop, painted back to front.
  paintRain(ctx, t) {
    const W = GAME_CONFIG.width, H = GAME_CONFIG.height, g = GAME_CONFIG.groundY;
    // Night sky.
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, '#070718');
    sky.addColorStop(0.6, '#16224d');
    sky.addColorStop(1, '#2c3a6e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, g + 2);
    // Stars, twinkling.
    for (let i = 0; i < 50; i++) {
      const sx = (i * 257) % 1280, sy = (i * 131) % 220;
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t / 40 + i));
      ctx.fillStyle = '#dfe6ff';
      ctx.fillRect(sx, sy, 1 + (i % 3) * 0.6, 1 + (i % 3) * 0.6);
    }
    ctx.globalAlpha = 1;
    // Moon and its halo, high on the right.
    const halo = ctx.createRadialGradient(1020, 110, 12, 1020, 110, 150);
    halo.addColorStop(0, 'rgba(220,230,255,0.30)');
    halo.addColorStop(1, 'rgba(220,230,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(860, -40, 320, 300);
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath(); ctx.arc(1020, 110, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9d2f2';
    ctx.beginPath(); ctx.arc(1006, 100, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1034, 122, 6, 0, Math.PI * 2); ctx.fill();
    // Dark clouds drifting under the moon.
    ctx.fillStyle = 'rgba(10,12,30,0.85)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * 0.1 + i * 520) % 1560) - 140;
      ctx.beginPath(); ctx.ellipse(cx, 90 + i * 60, 150, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 90, 98 + i * 60, 110, 18, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Skyline silhouettes, two depths, windows lit against the rain.
    ctx.fillStyle = '#0d1230';
    const far = [[0, 400, 90, 220], [90, 350, 70, 270], [170, 420, 110, 200], [300, 370, 80, 250], [900, 380, 90, 240], [1000, 340, 80, 280], [1100, 410, 100, 210], [1210, 370, 70, 250]];
    for (const [x, y, w, h] of far) ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#080a1e';
    const near = [[40, 460, 120, 160], [220, 490, 90, 130], [980, 480, 110, 140], [1140, 460, 90, 160]];
    for (const [x, y, w, h] of near) ctx.fillRect(x, y, w, h);
    // Windows: warm yellow, a few cold cyan.
    for (let i = 0; i < 46; i++) {
      const x = 20 + ((i * 137) % 1240), y = 370 + ((i * 89) % 120);
      if ((i * 7) % 3 === 0) {
        ctx.fillStyle = (i % 5 === 0) ? '#7fd4ff' : '#ffd23e';
        ctx.globalAlpha = 0.5 + 0.4 * Math.abs(Math.sin(t / 50 + i));
        ctx.fillRect(x, y, 7, 9);
      }
    }
    ctx.globalAlpha = 1;
    // A pink neon sign on a far rooftop.
    ctx.fillStyle = 'rgba(255,90,200,0.25)';
    ctx.fillRect(1000, 300, 130, 46);
    ctx.fillStyle = '#ff5ac8';
    ctx.font = 'bold 26px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NEON', 1065, 332);
    // Lightning bolt while the flash is bright.
    if (this.bolt && this.flash > 0.45) {
      ctx.strokeStyle = `rgba(240,244,255,${this.flash.toFixed(3)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(this.bolt[0][0], this.bolt[0][1]);
      for (const [bx, by] of this.bolt) ctx.lineTo(bx, by);
      ctx.stroke();
    }
    // Wet rooftop floor: dark slabs with puddles catching the sky.
    const floor = ctx.createLinearGradient(0, g, 0, H);
    floor.addColorStop(0, '#262b40');
    floor.addColorStop(1, '#12142a');
    ctx.fillStyle = floor;
    ctx.fillRect(0, g, W, H - g);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
    for (let y = g + 20; y < H; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = 'rgba(127,180,255,0.10)';
    ctx.fillRect(0, g, W, 10);
    // Puddles: still ellipses with a bright sky streak.
    for (const [px, py, pw] of [[300, 662, 120], [700, 676, 150], [1050, 656, 100]]) {
      ctx.fillStyle = 'rgba(127,180,255,0.16)';
      ctx.beginPath(); ctx.ellipse(px, py, pw, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220,230,255,0.28)';
      ctx.fillRect(px - pw / 2 + 12, py - 2, pw - 24, 2);
    }
    // Rain streaks, slanted with the wind.
    ctx.strokeStyle = 'rgba(180,200,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const d of this.drops) {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4, d.y + d.len);
    }
    ctx.stroke();
    // Splash rings where drops land.
    for (const s of this.splashes) {
      ctx.globalAlpha = Math.max(0, s.life / 10) * 0.7;
      ctx.strokeStyle = '#bcd0ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r, s.r * 0.35, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // The flash itself, then the same corner vignette as the dojo.
    if (this.flash > 0) {
      ctx.fillStyle = `rgba(220,230,255,${(this.flash * 0.22).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    const vig = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  },
};
