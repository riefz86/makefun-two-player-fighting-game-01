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
  // Cherry blossom petals, drifting down over the third arena.
  petals: [],
  // Snowflakes falling over the frost shrine, the fourth arena.
  flakes: [],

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
    // The blossom grove starts in full bloom: petals everywhere.
    const petalColors = ['#ffb7d5', '#ff9ecf', '#ffd6e8', '#ff8fc0'];
    for (let i = 0; i < 70; i++) {
      this.petals.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        size: 3 + Math.random() * 4,
        fall: 0.5 + Math.random() * 0.9,
        sway: 0.6 + Math.random() * 1.2,
        phase: Math.random() * Math.PI * 2,
        color: petalColors[i % petalColors.length],
        spin: (Math.random() - 0.5) * 0.06,
        angle: Math.random() * Math.PI,
      });
    }
    // The frost shrine starts mid-blizzard: snowflakes everywhere.
    for (let i = 0; i < 80; i++) {
      this.flakes.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        size: 1.5 + Math.random() * 2.5,
        fall: 0.7 + Math.random() * 1.1,
        sway: 0.4 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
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
    // Blossom petals drift down and sway side to side as they fall.
    // A petal that reaches the floor is reborn at the top of the sky,
    // so the grove is always in bloom.
    for (const p of this.petals) {
      p.y += p.fall;
      p.x += Math.sin(t / 30 + p.phase) * p.sway;
      p.angle += p.spin;
      if (p.y > 640) {
        p.y = -12;
        p.x = Math.random() * 1280;
      }
      if (p.x < -20) p.x = 1300;
      if (p.x > 1300) p.x = -20;
    }
    // Frost shrine snow: flakes drift down and sway, reborn at the top.
    for (const f of this.flakes) {
      f.y += f.fall;
      f.x += Math.sin(t / 36 + f.phase) * f.sway;
      if (f.y > 640) { f.y = -8; f.x = Math.random() * 1280; }
      if (f.x < -16) f.x = 1296;
      if (f.x > 1296) f.x = -16;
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

  // The cherry blossom grove at dusk: pink petals over a warm garden.
  paintBlossom(ctx, t) {
    const W = GAME_CONFIG.width, H = GAME_CONFIG.height, g = GAME_CONFIG.groundY;
    // A soft dusk sky, rose at the horizon and lavender overhead.
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, '#241a4d');
    sky.addColorStop(0.55, '#6b3a72');
    sky.addColorStop(1, '#d97a9c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, g + 2);
    // A low pale sun sinking behind the hills.
    ctx.fillStyle = 'rgba(255,214,170,0.9)';
    ctx.beginPath(); ctx.arc(1010, 470, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,170,0.25)';
    ctx.beginPath(); ctx.arc(1010, 470, 92, 0, Math.PI * 2); ctx.fill();
    // Rounded hills, darker in front.
    const hill = (y0, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, g + 2);
      ctx.lineTo(0, y0 + 120);
      ctx.bezierCurveTo(280, y0, 620, y0 + 130, 1280, y0 + 40);
      ctx.lineTo(1280, g + 2);
      ctx.closePath(); ctx.fill();
    };
    hill(400, '#4a2a55');
    hill(470, '#33204a');
    // A stone pagoda on the right hill, lit windows glowing warm.
    ctx.fillStyle = '#1c1426';
    ctx.fillRect(1080, 330, 90, 170);
    for (let i = 0; i < 3; i++) {
      const ry = 330 - i * 26;
      ctx.fillStyle = '#2a1c38';
      ctx.beginPath();
      ctx.moveTo(1060, ry + 24); ctx.lineTo(1190, ry + 24); ctx.lineTo(1170, ry); ctx.lineTo(1080, ry); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd9a0';
    for (let i = 0; i < 3; i++) ctx.fillRect(1104 + (i % 2) * 34, 370 + i * 44, 14, 18);
    // Two blossom trees frame the fighting ground.
    const tree = (tx, flip) => {
      ctx.strokeStyle = '#2a1620';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(tx, g + 2); ctx.lineTo(tx + (flip ? -26 : 26), 430); ctx.stroke();
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(tx + (flip ? -26 : 26), 430); ctx.lineTo(tx + (flip ? -70 : 70), 350); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx + (flip ? -26 : 26), 430); ctx.lineTo(tx + (flip ? 10 : -10), 340); ctx.stroke();
      // Canopy: clusters of pink blossoms.
      const puffs = [[-70, 350, 62], [10, 340, 58], [-20, 300, 66], [50, 380, 48], [-110, 390, 44]];
      for (const [dx, dy, r] of puffs) {
        ctx.fillStyle = '#ff9ecf';
        ctx.beginPath(); ctx.arc(tx + dx, dy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffb7d5';
        ctx.beginPath(); ctx.arc(tx + dx - 14, dy - 12, r * 0.62, 0, Math.PI * 2); ctx.fill();
      }
    };
    tree(120, false);
    tree(1160, true);
    // Stone lanterns guarding the floor's edge.
    const lantern = (lx) => {
      ctx.fillStyle = '#241a30';
      ctx.fillRect(lx - 8, 540, 16, 80);
      ctx.fillRect(lx - 22, 500, 44, 40);
      ctx.fillStyle = '#ffe6a8';
      ctx.fillRect(lx - 12, 512, 24, 18);
      ctx.fillStyle = '#241a30';
      ctx.beginPath(); ctx.moveTo(lx - 30, 500); ctx.lineTo(lx + 30, 500); ctx.lineTo(lx + 16, 478); ctx.lineTo(lx - 16, 478); ctx.closePath(); ctx.fill();
    };
    lantern(210);
    lantern(1070);
    // A warm wooden floor, scattered with fallen petals.
    const floor = ctx.createLinearGradient(0, g, 0, H);
    floor.addColorStop(0, '#8a5240');
    floor.addColorStop(1, '#4a2a20');
    ctx.fillStyle = floor;
    ctx.fillRect(0, g, W, H - g);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = g + 14; y < H; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let i = 0; i < 26; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#ff9ecf' : '#ffb7d5';
      const px = (i * 173) % 1280;
      const py = g + 12 + ((i * 37) % 84);
      ctx.beginPath(); ctx.ellipse(px, py, 5, 2.5, (i % 5) * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    // The floor emblem, so the grove still signs its name.
    ctx.strokeStyle = 'rgba(255,183,213,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(640, 668, 150, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,183,213,0.55)';
    ctx.font = 'bold 15px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CHERRY BLOSSOM', 640, 673);
    // Falling petals in front of everything.
    for (const p of this.petals) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Gentle corner vignette, like the other arenas.
    const vig2 = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vig2.addColorStop(0, 'rgba(0,0,0,0)');
    vig2.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = vig2;
    ctx.fillRect(0, 0, W, H);
  },

  // Frost Shrine: snow, aurora and stone lanterns. The fourth arena keeps
  // the same floor line (y=640) and dark edges as the others, so the
  // fighters read the same against it.
  paintFrost(ctx, t) {
    const W = 1280, H = 720;
    // Night sky, deep indigo at the top down to a teal horizon.
    const sky = ctx.createLinearGradient(0, 0, 0, 560);
    sky.addColorStop(0, '#0a1230');
    sky.addColorStop(0.6, '#14264e');
    sky.addColorStop(1, '#1d4e5e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 560);
    // Stars, twinkling at different phases.
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % 1280, sy = (i * 97) % 240 + 12;
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t / 40 + i));
      ctx.fillStyle = '#e8f2ff';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;
    // The aurora: three ribbons of light drifting across the sky.
    const ribbons = [
      { y: 110, amp: 26, hue: 'rgba(64,224,150,0.20)', phase: 0 },
      { y: 170, amp: 32, hue: 'rgba(120,180,255,0.16)', phase: 2.1 },
      { y: 230, amp: 20, hue: 'rgba(190,120,255,0.13)', phase: 4.2 },
    ];
    for (const r of ribbons) {
      ctx.fillStyle = r.hue;
      ctx.beginPath();
      ctx.moveTo(0, r.y);
      for (let x = 0; x <= 1280; x += 32) {
        ctx.lineTo(x, r.y + Math.sin(x / 190 + t / 55 + r.phase) * r.amp);
      }
      for (let x = 1280; x >= 0; x -= 32) {
        ctx.lineTo(x, r.y + 46 + Math.sin(x / 190 + t / 55 + r.phase) * r.amp);
      }
      ctx.closePath();
      ctx.fill();
    }
    // Snow-capped mountains along the horizon.
    ctx.fillStyle = '#1b2f52';
    const peaks = [[-40, 470], [140, 330], [360, 470], [560, 350], [780, 470], [980, 340], [1180, 470], [1360, 400]];
    for (let i = 0; i < peaks.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(peaks[i][0], 560);
      ctx.lineTo(peaks[i][1], peaks[i + 1][0]);
      ctx.lineTo(peaks[i + 1][0], 560);
      ctx.closePath();
      ctx.fill();
      // Snow on the peak.
      ctx.fillStyle = '#dfeaf5';
      ctx.beginPath();
      ctx.moveTo(peaks[i][1] - 26, peaks[i + 1][0] + 52);
      ctx.lineTo(peaks[i][1], peaks[i + 1][0]);
      ctx.lineTo(peaks[i][1] + 26, peaks[i + 1][0] + 52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1b2f52';
    }
    // Stone lanterns at the edges, their warm windows glowing.
    for (const lx of [96, 1184]) {
      const flicker = 0.75 + 0.25 * Math.sin(t / 24 + lx);
      ctx.fillStyle = '#5d6b7a';
      ctx.fillRect(lx - 22, 470, 44, 170);
      ctx.fillRect(lx - 32, 440, 64, 32);
      ctx.fillRect(lx - 38, 418, 76, 26);
      ctx.fillStyle = '#dfeaf5';
      ctx.fillRect(lx - 38, 414, 76, 8);
      ctx.fillStyle = '#f7c873';
      ctx.globalAlpha = flicker;
      ctx.fillRect(lx - 14, 448, 28, 20);
      ctx.globalAlpha = 1;
      const glow = ctx.createRadialGradient(lx, 458, 4, lx, 458, 60);
      glow.addColorStop(0, `rgba(247,200,115,${(0.35 * flicker).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(247,200,115,0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(lx, 458, 60, 0, Math.PI * 2); ctx.fill();
    }
    // A torii gate in snow, far behind the fighters.
    ctx.fillStyle = '#8a2f3c';
    ctx.fillRect(600, 470, 80, 12);
    ctx.fillRect(618, 482, 10, 70);
    ctx.fillRect(652, 482, 10, 70);
    ctx.fillRect(596, 552, 88, 10);
    ctx.fillStyle = '#dfeaf5';
    ctx.fillRect(600, 466, 80, 6);
    // The snow floor: pale blue-white, darker toward the back.
    const floor = ctx.createLinearGradient(0, 560, 0, 720);
    floor.addColorStop(0, '#b9cfe4');
    floor.addColorStop(1, '#7e9cc0');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 560, W, 160);
    // Snow drifts along the floor.
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [dx, dy, dr] of [[220, 640, 90], [640, 676, 130], [1060, 648, 100], [420, 700, 110], [900, 700, 120]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, dr, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Falling snow in front of the stage.
    ctx.fillStyle = '#ffffff';
    for (const f of this.flakes) {
      ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Gentle corner vignette, like the other arenas.
    const vig3 = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vig3.addColorStop(0, 'rgba(0,0,0,0)');
    vig3.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = vig3;
    ctx.fillRect(0, 0, W, H);
  },
};
