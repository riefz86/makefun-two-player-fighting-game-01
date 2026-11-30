// Neon Dojo — everything drawn: arena, fighters, projectiles, HUD, banners.
// Fighters are drawn as vector characters (gi, belt, headband, limbs) posed by
// their current state, so every screenshot shows the fight, not a sprite.
const Render = {
  // Dusk arena: gradient sky, low sun, city skyline, a torii gate and lanterns.
  // The rain rooftop and the blossom grove live in Arena; this picks the
  // arena by key.
  background(ctx, t, arena) {
    if (arena === 'rain') { Arena.paintRain(ctx, t); return; }
    if (arena === 'blossom') { Arena.paintBlossom(ctx, t); return; }
    if (arena === 'frost') { Arena.paintFrost(ctx, t); return; }
    const W = GAME_CONFIG.width, H = GAME_CONFIG.height, g = GAME_CONFIG.groundY;
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, '#1b1040');
    sky.addColorStop(0.55, '#7b2d8b');
    sky.addColorStop(0.8, '#e85d3d');
    sky.addColorStop(1, '#ffb347');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, g + 2);
    // Moon halo behind the low sun.
    const halo = ctx.createRadialGradient(640, 470, 20, 640, 470, 190);
    halo.addColorStop(0, 'rgba(255,200,120,0.35)');
    halo.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(440, 270, 400, 400);
    // Sun.
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.arc(640, 470, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9d5c';
    ctx.beginPath(); ctx.arc(640, 470, 70, 0, Math.PI * 2); ctx.fill();
    // Distant mountains, darker than the sky.
    ctx.fillStyle = '#241145';
    const peaks = [[0, 470], [140, 380], [300, 470], [420, 400], [560, 470], [760, 390], [920, 470], [1060, 410], [1280, 470]];
    ctx.beginPath();
    ctx.moveTo(0, g);
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    ctx.lineTo(W, g);
    ctx.closePath();
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = 'rgba(255,180,200,0.10)';
    for (let i = 0; i < 3; i++) {
      const cx = ((t * 0.12 + i * 460) % 1440) - 80;
      ctx.beginPath(); ctx.ellipse(cx, 150 + i * 55, 110, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + 60, 158 + i * 55, 80, 16, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Skyline silhouettes, two depths.
    ctx.fillStyle = '#2a1650';
    const far = [[0, 380, 90, 240], [90, 330, 70, 290], [170, 400, 110, 220], [300, 350, 80, 270], [900, 360, 90, 260], [1000, 320, 80, 300], [1100, 390, 100, 230], [1210, 350, 70, 270]];
    for (const [x, y, w, h] of far) ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#1a0d33';
    const near = [[40, 440, 120, 180], [220, 470, 90, 150], [980, 460, 110, 160], [1140, 440, 90, 180]];
    for (const [x, y, w, h] of near) ctx.fillRect(x, y, w, h);
    // Windows.
    ctx.fillStyle = '#ffd23e';
    for (let i = 0; i < 46; i++) {
      const x = 20 + ((i * 137) % 1240), y = 350 + ((i * 89) % 130);
      if ((i * 7) % 3 === 0) ctx.fillRect(x, y, 7, 9);
    }
    // Torii gate, right side.
    const gateGlow = ctx.createRadialGradient(1125, 450, 10, 1125, 450, 130);
    gateGlow.addColorStop(0, 'rgba(255,80,60,0.28)');
    gateGlow.addColorStop(1, 'rgba(255,80,60,0)');
    ctx.fillStyle = gateGlow;
    ctx.fillRect(995, 320, 260, 260);
    ctx.fillStyle = '#c62f3b';
    ctx.fillRect(1060, 380, 130, 14);
    ctx.fillRect(1072, 394, 106, 10);
    ctx.fillRect(1082, 394, 12, 110);
    ctx.fillRect(1156, 394, 12, 110);
    ctx.fillStyle = '#8f1d27';
    ctx.fillRect(1076, 504, 118, 8);
    // Paper lanterns, swaying gently.
    for (const [lx, phase] of [[180, 0], [320, 1.4], [980, 2.6]]) {
      const sway = Math.sin(t / 55 + phase) * 5;
      ctx.strokeStyle = '#3a2b1c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx, 300); ctx.lineTo(lx + sway, 330); ctx.stroke();
      ctx.fillStyle = '#ff5a3c';
      ctx.beginPath(); ctx.ellipse(lx + sway, 352, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.fillRect(lx + sway - 22, 346, 44, 5);
      ctx.fillRect(lx + sway - 22, 372, 44, 5);
    }
    // Ground: wooden dojo floor with boards and a center emblem.
    const floor = ctx.createLinearGradient(0, g, 0, H);
    floor.addColorStop(0, '#6b4a2f');
    floor.addColorStop(1, '#3d2716');
    ctx.fillStyle = floor;
    ctx.fillRect(0, g, W, H - g);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
    for (let y = g + 18; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,210,62,0.5)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(640, 668, 150, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,210,62,0.75)';
    ctx.font = 'bold 20px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('NEON DOJO', 640, 675);
    // Floor sheen and rising embers.
    ctx.fillStyle = 'rgba(255,210,62,0.06)';
    ctx.fillRect(0, g, W, 12);
    for (let i = 0; i < 14; i++) {
      const ex = (i * 173 + 40) % 1280;
      const ey = 610 - ((t * 0.4 + i * 67) % 250);
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 30 + i));
      ctx.fillStyle = '#ffb347';
      ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Vignette: darkened corners so the fighters read first.
    const vig = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  },

  shadow(ctx, f) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, GAME_CONFIG.groundY + 8, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  // One fighter, posed by state. Limbs are thick round-capped strokes;
  // the gi is a filled torso with a belt, the head a circle with a headband.
  // Bulk scales the torso: RYUJI is broad, SABLE is slim.
  fighter(ctx, f, t) {
    const dir = f.facing;
    const phase = { kai: 0, mira: 2, ryuji: 4, sable: 1 }[f.key] || 0;
    const bob = f.state === 'idle' ? Math.sin(t / 18 + phase) * 2 : 0;
    const crouch = f.state === 'block' ? 16 : 0;
    const hipY = f.y - 72 + bob + crouch;
    const shoulderY = f.y - 118 + bob + crouch;
    const headY = f.y - 138 + bob + crouch;
    const bulk = f.bulk || 1;
    const halfW = 24 * bulk;
    ctx.save();
    // A Super in progress wears a gold aura, so the screen reads it as a
    // big moment instead of just another swing.
    if (f.state === 'super') {
      const aura = ctx.createRadialGradient(f.x, f.y - 80, 12, f.x, f.y - 80, 120);
      aura.addColorStop(0, f.accent);
      aura.addColorStop(1, 'rgba(255,210,62,0)');
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(f.x, f.y - 80, 120, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (f.flash > 0) ctx.globalAlpha = 0.55 + (f.flash % 2) * 0.45;

    if (f.state === 'ko') {
      // Lying flat on the floor.
      ctx.lineCap = 'round';
      ctx.strokeStyle = f.color; ctx.lineWidth = 26;
      ctx.beginPath(); ctx.moveTo(f.x - 52 * dir, f.y - 12); ctx.lineTo(f.x + 40 * dir, f.y - 12); ctx.stroke();
      ctx.strokeStyle = f.skin; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(f.x - 52 * dir, f.y - 12); ctx.lineTo(f.x - 78 * dir, f.y - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.x + 40 * dir, f.y - 12); ctx.lineTo(f.x + 62 * dir, f.y - 2); ctx.lineTo(f.x + 70 * dir, f.y - 14); ctx.stroke();
      ctx.fillStyle = f.skin;
      ctx.beginPath(); ctx.arc(f.x - 84 * dir, f.y - 16, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = f.accent; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(f.x - 84 * dir, f.y - 24); ctx.lineTo(f.x - 100 * dir, f.y - 34); ctx.stroke();
      ctx.restore();
      return;
    }

    // Legs.
    const step = f.state === 'walk' ? Math.sin(f.walkCycle / 6) * 16 : 0;
    const legSpread = f.state === 'block' ? 26 : 14;
    ctx.lineCap = 'round';
    ctx.strokeStyle = f.dark; ctx.lineWidth = 13;
    const footY = f.y - 2;
    const frontFootX = f.x + dir * (legSpread + step);
    const backFootX = f.x - dir * (legSpread - step);
    if (f.state === 'jump') {
      ctx.beginPath(); ctx.moveTo(f.x - 8, hipY); ctx.lineTo(f.x + dir * 16, hipY + 26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.x + 8, hipY); ctx.lineTo(f.x - dir * 10, hipY + 28); ctx.stroke();
    } else if (f.state === 'kick') {
      // Back leg planted, front leg extended straight ahead.
      ctx.beginPath(); ctx.moveTo(f.x - 6, hipY); ctx.lineTo(backFootX, footY); ctx.stroke();
      ctx.strokeStyle = f.skin; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(f.x + 6, hipY); ctx.lineTo(f.x + dir * 96, f.y - 96); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(f.x - 8, hipY); ctx.lineTo(frontFootX, footY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(f.x + 8, hipY); ctx.lineTo(backFootX, footY); ctx.stroke();
    }

    // Torso (gi) with belt, lapel and belt knot. Width follows the bulk.
    const lean = f.state === 'hit' ? -dir * 10 : (f.state === 'kick' ? -dir * 8 : (f.state === 'uppercut' ? -dir * 12 : dir * 2));
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.roundRect(f.x - halfW + lean * 0.4, shoulderY, halfW * 2, hipY - shoulderY + 16, 10);
    ctx.fill();
    ctx.strokeStyle = f.dark; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(f.x - 10 + lean * 0.4, shoulderY + 4);
    ctx.lineTo(f.x + lean * 0.4, shoulderY + 26);
    ctx.lineTo(f.x + 10 + lean * 0.4, shoulderY + 4);
    ctx.stroke();
    ctx.fillStyle = f.belt;
    ctx.fillRect(f.x - halfW + lean * 0.4, hipY - 2, halfW * 2, 9);
    ctx.fillStyle = f.dark;
    ctx.fillRect(f.x - 5 + lean * 0.4, hipY - 5, 10, 14);

    // Arms by state.
    ctx.strokeStyle = f.color; ctx.lineWidth = 12;
    const sx = f.x + lean * 0.4, sy = shoulderY + 10;
    const guardX = f.x + dir * 30, guardY = shoulderY + 22;
    if (f.state === 'punch') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 74, sy + 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 14, sy + 34); ctx.stroke();
      ctx.fillStyle = f.skin;
      ctx.beginPath(); ctx.arc(f.x + dir * 78, sy + 2, 9, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'special') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 58, sy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x + dir * 58, sy + 16); ctx.stroke();
      ctx.fillStyle = f.accent;
      ctx.beginPath(); ctx.arc(f.x + dir * 62, sy + 11, 12, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'super') {
      // Both arms thrown forward, fist glowing gold: the Super pose.
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 66, sy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x + dir * 66, sy + 12); ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.arc(f.x + dir * 70, sy + 6, 14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,210,62,0.8)';
      ctx.beginPath(); ctx.arc(f.x + dir * 70, sy + 6, 20, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = f.accent;
    } else if (f.state === 'block') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(guardX, guardY - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(guardX, guardY + 8); ctx.stroke();
    } else if (f.state === 'uppercut') {
      // Front fist driven straight up, body arched back, back arm guarding low.
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 10, sy - 56); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 16, sy + 34); ctx.stroke();
      ctx.fillStyle = f.skin;
      ctx.beginPath(); ctx.arc(f.x + dir * 10, sy - 60, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = f.accent;
      ctx.beginPath(); ctx.arc(f.x + dir * 10, sy - 60, 5, 0, Math.PI * 2); ctx.fill();
    } else if (f.state === 'hit') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x - dir * 26, sy - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 20, sy - 6); ctx.stroke();
    } else if (f.state === 'win') {
      // Both fists in the air.
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 14, sy - 54); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 20, sy - 48); ctx.stroke();
      ctx.fillStyle = f.skin;
      ctx.beginPath(); ctx.arc(f.x + dir * 14, sy - 58, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(f.x - dir * 20, sy - 52, 8, 0, Math.PI * 2); ctx.fill();
    } else {
      const swing = f.state === 'walk' ? Math.sin(f.walkCycle / 6) * 8 : Math.sin(t / 20) * 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 20, sy + 26 + swing); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 16, sy + 28 - swing); ctx.stroke();
    }

    // Head + headband with fluttering tails.
    ctx.fillStyle = f.skin;
    ctx.beginPath(); ctx.arc(f.x + lean * 0.4, headY, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.accent;
    ctx.fillRect(f.x - 16 + lean * 0.4, headY - 8, 32, 6);
    const flutter = Math.sin(t / 9) * 4;
    ctx.strokeStyle = f.accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(f.x - dir * 14 + lean * 0.4, headY - 5);
    ctx.lineTo(f.x - dir * 34, headY + 2 + flutter); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(f.x - dir * 14 + lean * 0.4, headY - 2);
    ctx.lineTo(f.x - dir * 30, headY + 12 - flutter); ctx.stroke();
    // Eyes face the opponent.
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(f.x + dir * 6 + lean * 0.4, headY - 2, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // A fireball in its owner's colours: every fighter's special looks
  // different in flight, so KAI's bolt is blue and SABLE's arc is violet.
  fireball(ctx, p) {
    const col = p.color || '#ffb347';
    const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
    grad.addColorStop(0, '#fff7ae');
    grad.addColorStop(0.35, col);
    grad.addColorStop(0.7, col);
    grad.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(p.x - 14, p.y, 6, 0, Math.PI * 2); ctx.fill();
  },

  // Health bars, names, timer, round pips and meter bars.
  hud(ctx, game) {
    const [a, b] = game.fighters;
    ctx.textAlign = 'left';
    this.healthBar(ctx, 36, 26, 480, 26, a, false, game.t);
    this.healthBar(ctx, 1280 - 36 - 480, 26, 480, 26, b, true, game.t);
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    // Alignment is set explicitly: healthBar leaves it as 'right' for P2.
    ctx.textAlign = 'left';
    ctx.fillText(a.name, 40, 82);
    ctx.textAlign = 'right';
    ctx.fillText(b.name, 1240, 82);
    // Timer.
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.stroke();
    // Final ten seconds: the timer ring throbs red.
    if (game.timer <= 600 && game.state === 'fight') {
      ctx.strokeStyle = `rgba(255,70,70,${(0.55 + 0.45 * Math.sin(game.t / 8)).toFixed(3)})`;
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(640, 44, 38, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(game.timer / 60))), 640, 55);
    // Round pips.
    for (let i = 0; i < GAME_CONFIG.roundsToWin; i++) {
      ctx.fillStyle = i < a.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(120 + i * 26, 100, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < b.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(1160 - i * 26, 100, 9, 0, Math.PI * 2); ctx.fill();
    }
    // Meter bars.
    this.meterBar(ctx, 36, 106, 300, 10, a, game.t);
    this.meterBar(ctx, 1280 - 36 - 300, 106, 300, 10, b, game.t);
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.textAlign = 'left';
    ctx.fillText('METER', 40, 132);
    ctx.textAlign = 'right';
    ctx.fillText('METER', 1240, 132);
  },

  healthBar(ctx, x, y, w, h, f, flip, t) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    // Trailing damage (yellow) then current health.
    const shown = (f.shownHp / 100) * w;
    const real = (f.hp / 100) * w;
    ctx.fillStyle = '#c62f3b';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffd23e';
    if (flip) ctx.fillRect(x + w - shown, y, shown, h);
    else ctx.fillRect(x, y, shown, h);
    ctx.fillStyle = f.hp > 30 ? '#37d67a' : '#ff5a3c';
    if (flip) ctx.fillRect(x + w - real, y, real, h);
    else ctx.fillRect(x, y, real, h);
    // Bright edge where the real health ends.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    if (flip) ctx.fillRect(x + w - real - 2, y, 2, h);
    else ctx.fillRect(x + real, y, 2, h);
    // Low health: the frame pulses red.
    if (f.hp <= 30 && f.hp > 0) {
      ctx.strokeStyle = `rgba(255,60,60,${(0.45 + 0.4 * Math.sin((t || 0) / 8)).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    // Numeric health at the bar's inner end, clear of the fighter's name.
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.textAlign = flip ? 'left' : 'right';
    ctx.fillText(String(Math.ceil(f.hp)), flip ? x : x + w, y + h + 18);
  },

  meterBar(ctx, x, y, w, h, f, t) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    // A full meter burns gold instead of blue: the Super is ready.
    ctx.fillStyle = f.meter >= 100 ? '#ffd23e' : '#2f7bff';
    const mw = (f.meter / 100) * w;
    ctx.fillRect(x, y, mw, h);
    if (f.meter >= 50) {
      // Dark outline so the label reads over bright sky, sun or moon.
      ctx.font = 'bold 11px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#111';
      const label = f.meter >= 100 ? 'SUPER READY' : 'SPECIAL READY';
      const pulse = f.meter >= 100 ? 0.65 + 0.35 * Math.sin((t || 0) / 8) : 1;
      ctx.fillStyle = `rgba(255,210,62,${pulse.toFixed(3)})`;
      ctx.strokeText(label, x + w / 2, y + h + 14);
      ctx.fillText(label, x + w / 2, y + h + 14);
    }
  },

  banner(ctx, text, sub, big) {
    ctx.textAlign = 'center';
    ctx.font = `bold ${big ? 92 : 64}px Arial, sans-serif`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#111';
    ctx.strokeText(text, 640, 300);
    ctx.fillStyle = big ? '#ffd23e' : '#fff';
    ctx.fillText(text, 640, 300);
    if (sub) {
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeText(sub, 640, 350);
      ctx.fillStyle = '#fff';
      ctx.fillText(sub, 640, 350);
    }
  },

  title(ctx, game) {
    ctx.fillStyle = 'rgba(10,6,32,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.font = 'bold 110px Arial, sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#111';
    ctx.strokeText('NEON DOJO', 640, 190);
    const grad = ctx.createLinearGradient(0, 110, 0, 200);
    grad.addColorStop(0, '#7fd4ff');
    grad.addColorStop(1, '#ffd23e');
    ctx.fillStyle = grad;
    ctx.fillText('NEON DOJO', 640, 190);
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('TWO-PLAYER FIGHTING GAME', 640, 240);
    ctx.font = '20px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('First to win 2 rounds takes the match  •  60 second rounds  •  a full meter unleashes a Super', 640, 278);
    // Controls.
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillStyle = '#7fd4ff';
    ctx.fillText('PLAYER 1', 400, 340);
    ctx.fillStyle = '#ff8a94';
    ctx.fillText('PLAYER 2', 880, 340);
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('A / D move   W jump   S block', 400, 372);
    ctx.fillText('F punch   G kick   J uppercut   H fireball', 400, 400);
    ctx.fillText('← / → move   ↑ jump   ↓ block', 880, 372);
    ctx.fillText('K punch   L kick   U uppercut   O fireball', 880, 400);
    // Start button.
    const pulse = 1 + Math.sin(game.t / 14) * 0.03;
    ctx.save();
    ctx.translate(640, 500);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.roundRect(-150, -32, 300, 64, 12); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('CHOOSE FIGHTER', 0, 11);
    ctx.restore();
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('or press ENTER  •  click CHOOSE or press R after a match to play again', 640, 580);
    ctx.fillStyle = Sound.muted ? '#ff8a94' : '#7fd4ff';
    ctx.fillText(`CPU demo fight playing behind this title  •  4 fighters  •  4 arenas  •  mode: ${game.cpuMode ? 'VS CPU' : '2 PLAYERS'} (press C to switch)  •  sound ${Sound.muted ? 'OFF' : 'ON'} (M)  •  press H for how to play`, 640, 612);
    game.startButton = { x: 490, y: 468, w: 300, h: 64 };
  },

  matchEnd(ctx, game) {
    ctx.fillStyle = 'rgba(10,6,32,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    const w = game.fighters[game.winner];
    ctx.textAlign = 'center';
    ctx.font = 'bold 88px Arial, sans-serif';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#111';
    ctx.strokeText(`${w.name} WINS!`, 640, 235);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(`${w.name} WINS!`, 640, 235);
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`Rounds  ${game.fighters[0].wins}  —  ${game.fighters[1].wins}`, 640, 290);
    // The winner's own words, under the score.
    ctx.font = 'italic 22px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(`"${w.winQuote}"`, 640, 325);
    // Match statistics: hits landed, fireballs thrown, damage dealt.
    ctx.font = '20px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 2; i++) {
      const f = game.fighters[i];
      const fireWord = f.fireballs === 1 ? 'fireball' : 'fireballs';
      ctx.fillText(`${f.name} — ${f.hits} hits · ${f.fireballs} ${fireWord} · ${f.damageDealt} damage`, 640, 368 + i * 28);
    }
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.roundRect(490, 440, 300, 64, 12); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('REMATCH', 640, 482);
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('or press R to fight again  •  press T for the title to pick new fighters', 640, 545);
    game.rematchButton = { x: 490, y: 440, w: 300, h: 64 };
  },

  // The versus screen: both picked fighters face off with a tale of the
  // tape — speed, power and reach compared side by side — before the
  // first round begins. ENTER skips it.
  vs(ctx, game, t) {
    ctx.fillStyle = 'rgba(10,6,32,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    const [pk1, pk2] = [game.picks.p1, game.picks.p2];
    const [d1, d2] = [GAME_CONFIG.fighters[pk1], GAME_CONFIG.fighters[pk2]];
    const arena = GAME_CONFIG.arenas.find((a) => a.key === game.arena) || GAME_CONFIG.arenas[0];
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('FIRST TO 2 ROUNDS', 640, 110);
    // The two fighters, standing on the floor and facing each other.
    const f1 = new Fighter(pk1, 330);
    f1.y = GAME_CONFIG.groundY; f1.facing = 1; f1.state = 'idle'; f1.stateT = 0;
    const f2 = new Fighter(pk2, 950);
    f2.y = GAME_CONFIG.groundY; f2.facing = -1; f2.state = 'idle'; f2.stateT = 0;
    this.shadow(ctx, f1);
    this.shadow(ctx, f2);
    this.fighter(ctx, f1, t);
    this.fighter(ctx, f2, t);
    // Names and styles above the fighters.
    ctx.font = 'bold 44px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(d1.name, 330, 200);
    ctx.fillText(d2.name, 950, 200);
    ctx.font = 'bold 18px Arial, sans-serif';
    ctx.fillStyle = d1.accent;
    ctx.fillText(d1.style, 330, 230);
    ctx.fillStyle = d2.accent;
    ctx.fillText(d2.style, 950, 230);
    // Each fighter's named fireball special, under the style.
    ctx.font = 'italic 16px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText(`Fireball: ${d1.special}`, 330, 256);
    ctx.fillText(`Fireball: ${d2.special}`, 950, 256);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(`Super: ${d1.super}`, 330, 282);
    ctx.fillText(`Super: ${d2.super}`, 950, 282);
    // In a VS CPU match the second fighter is the computer's pick.
    if (game.cpuMode) {
      ctx.font = 'bold 18px Arial, sans-serif';
      ctx.fillStyle = '#ffd23e';
      ctx.fillText('CPU OPPONENT', 950, 306);
    }
    // The big VS in the middle.
    ctx.font = 'bold 96px Arial, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#111';
    ctx.strokeText('VS', 640, 380);
    const vgrad = ctx.createLinearGradient(0, 300, 0, 390);
    vgrad.addColorStop(0, '#ffd23e');
    vgrad.addColorStop(1, '#ff5a28');
    ctx.fillStyle = vgrad;
    ctx.fillText('VS', 640, 380);
    // Where the fight happens.
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`in the ${arena.name}`, 640, 436);
    // One line of flavour for the arena.
    ctx.font = 'italic 16px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText(arena.flavor, 640, 464);
    // Tale of the tape: three stats, P1's bars growing left from the
    // centre, P2's growing right, so the longer side is winning the stat.
    const stats = [['SPD', 'spd'], ['PWR', 'pwr'], ['RNG', 'rng']];
    stats.forEach(([label, key], row) => {
      const y = 486 + row * 30;
      ctx.font = 'bold 16px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText(label, 640, y + 5);
      for (let s = 0; s < 5; s++) {
        const filled1 = s < d1.bars[key];
        const filled2 = s < d2.bars[key];
        ctx.fillStyle = filled1 ? '#2f7bff' : 'rgba(255,255,255,0.15)';
        ctx.fillRect(640 - 34 - (s + 1) * 26, y - 8, 22, 12);
        ctx.fillStyle = filled2 ? '#ff3b4e' : 'rgba(255,255,255,0.15)';
        ctx.fillRect(640 + 34 + s * 26, y - 8, 22, 12);
      }
    });
    // Controls recap, so nobody walks into round 1 guessing.
    ctx.font = '16px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick · J uppercut · H fireball', 640, 590);
    ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick · U uppercut · O fireball', 640, 614);
    // Skip hint.
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText('press ENTER to start the fight now', 640, 640);
  },

  // How to play: the rules, the controls, the moves and the arenas, on one
  // panel over the title screen. H or ENTER closes it again.
  help(ctx) {
    ctx.fillStyle = 'rgba(10,6,32,0.72)';
    ctx.fillRect(0, 0, 1280, 720);
    // Panel.
    ctx.fillStyle = 'rgba(16,12,40,0.95)';
    ctx.beginPath(); ctx.roundRect(280, 60, 720, 620, 16); ctx.fill();
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(280, 60, 720, 620, 16); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.fillText('HOW TO PLAY', 640, 122);
    const head = (y, text) => {
      ctx.font = 'bold 19px Arial, sans-serif';
      ctx.fillStyle = '#7fd4ff';
      ctx.textAlign = 'left';
      ctx.fillText(text, 320, y);
    };
    const body = (y, text) => {
      ctx.font = '17px Arial, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.textAlign = 'left';
      ctx.fillText(text, 320, y);
    };
    head(168, 'THE MATCH');
    body(194, 'First to win 2 rounds takes the match. Each round lasts 60 seconds.');
    body(218, 'If time runs out, the fighter with more health wins the round.');
    head(262, 'CONTROLS');
    body(288, 'Player 1:  A / D move  •  W jump  •  S block  •  F punch  •  G kick');
    body(312, '              J uppercut  •  H fireball');
    body(336, 'Player 2:  ← / → move  •  ↑ jump  •  ↓ block  •  K punch  •  L kick');
    body(360, '              U uppercut  •  O fireball');
    body(384, 'Press C on the title to fight the CPU instead of a second player.');
    head(404, 'MOVES');
    body(430, 'Punch is fast and short. Kick reaches further. Uppercut launches');
    body(454, 'the foe into the air. Fireball flies across the whole arena and');
    body(478, 'costs half a meter bar — every fighter has a named fireball in');
    body(502, 'their own colour: KAI Azure Bolt, MIRA Ember Rush, RYUJI Verdant');
    body(526, 'Crash, SABLE Violet Arc.');
    body(550, 'A landed blow can cancel into its chain: punch into kick into');
    body(574, 'uppercut, or any landed normal into a fireball. Counter hits');
    body(598, 'deal half again as much damage. A full meter unleashes the Super.');
    head(626, 'ARENAS & TIPS');
    body(652, 'Pick Neon Dojo, Rain Rooftop, Cherry Blossom or Frost Shrine.');
    body(676, 'Blocking cuts damage to a fifth and shoves you back a step.');
    // Close hint, under the panel.
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.textAlign = 'center';
    ctx.fillText('press H or ENTER to go back', 640, 692);
  },
};
