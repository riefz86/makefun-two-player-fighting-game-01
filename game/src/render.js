// Neon Dojo — everything drawn: arena, fighters, projectiles, HUD, banners.
// Fighters are drawn as vector characters (gi, belt, headband, limbs) posed by
// their current state, so every screenshot shows the fight, not a sprite.
const Render = {
  // Dusk arena: gradient sky, low sun, city skyline, a torii gate and lanterns.
  background(ctx, t) {
    const W = GAME_CONFIG.width, H = GAME_CONFIG.height, g = GAME_CONFIG.groundY;
    const sky = ctx.createLinearGradient(0, 0, 0, g);
    sky.addColorStop(0, '#1b1040');
    sky.addColorStop(0.55, '#7b2d8b');
    sky.addColorStop(0.8, '#e85d3d');
    sky.addColorStop(1, '#ffb347');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, g + 2);
    // Sun.
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath(); ctx.arc(640, 470, 86, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9d5c';
    ctx.beginPath(); ctx.arc(640, 470, 70, 0, Math.PI * 2); ctx.fill();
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
  },

  shadow(ctx, f) {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, GAME_CONFIG.groundY + 8, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  },

  // One fighter, posed by state. Limbs are thick round-capped strokes;
  // the gi is a filled torso with a belt, the head a circle with a headband.
  fighter(ctx, f, t) {
    const dir = f.facing;
    const bob = f.state === 'idle' ? Math.sin(t / 18 + (f.key === 'mira' ? 2 : 0)) * 2 : 0;
    const crouch = f.state === 'block' ? 16 : 0;
    const hipY = f.y - 72 + bob + crouch;
    const shoulderY = f.y - 118 + bob + crouch;
    const headY = f.y - 138 + bob + crouch;
    ctx.save();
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

    // Torso (gi) with belt.
    const lean = f.state === 'hit' ? -dir * 10 : (f.state === 'kick' ? -dir * 8 : dir * 2);
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.roundRect(f.x - 24 + lean * 0.4, shoulderY, 48, hipY - shoulderY + 16, 10);
    ctx.fill();
    ctx.fillStyle = f.belt;
    ctx.fillRect(f.x - 24 + lean * 0.4, hipY - 2, 48, 9);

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
    } else if (f.state === 'block') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(guardX, guardY - 14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(guardX, guardY + 8); ctx.stroke();
    } else if (f.state === 'hit') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x - dir * 26, sy - 22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 20, sy - 6); ctx.stroke();
    } else if (f.state === 'win') {
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(f.x + dir * 10, sy - 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy + 12); ctx.lineTo(f.x - dir * 18, sy + 30); ctx.stroke();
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

  fireball(ctx, p) {
    const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
    grad.addColorStop(0, '#fff7ae');
    grad.addColorStop(0.35, '#ffb347');
    grad.addColorStop(0.7, '#ff5a28');
    grad.addColorStop(1, 'rgba(255,80,40,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(p.x, p.y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(p.x - 14, p.y, 6, 0, Math.PI * 2); ctx.fill();
  },

  // Health bars, names, timer, round pips and meter bars.
  hud(ctx, game) {
    const [a, b] = game.fighters;
    ctx.textAlign = 'left';
    this.healthBar(ctx, 36, 26, 480, 26, a, false);
    this.healthBar(ctx, 1280 - 36 - 480, 26, 480, 26, b, true);
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(a.name, 40, 82);
    ctx.textAlign = 'right';
    ctx.fillText(b.name, 1240, 82);
    // Timer.
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(640, 44, 34, 0, Math.PI * 2); ctx.stroke();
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
    this.meterBar(ctx, 36, 106, 300, 10, a);
    this.meterBar(ctx, 1280 - 36 - 300, 106, 300, 10, b);
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillStyle = '#ffd23e';
    ctx.textAlign = 'left';
    ctx.fillText('METER', 40, 132);
    ctx.textAlign = 'right';
    ctx.fillText('METER', 1240, 132);
  },

  healthBar(ctx, x, y, w, h, f, flip) {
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
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  },

  meterBar(ctx, x, y, w, h, f) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#2f7bff';
    const mw = (f.meter / 100) * w;
    ctx.fillRect(x, y, mw, h);
    if (f.meter >= 50) {
      ctx.fillStyle = '#ffd23e';
      ctx.font = 'bold 11px Arial, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('SPECIAL READY', x + w / 2, y + h + 14);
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
    ctx.fillText('First to win 2 rounds takes the match  •  60 second rounds', 640, 278);
    // Controls.
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillStyle = '#7fd4ff';
    ctx.fillText('PLAYER 1 — KAI', 400, 340);
    ctx.fillStyle = '#ff8a94';
    ctx.fillText('PLAYER 2 — MIRA', 880, 340);
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('A / D move   W jump   S block', 400, 372);
    ctx.fillText('F punch   G kick   H fireball', 400, 400);
    ctx.fillText('← / → move   ↑ jump   ↓ block', 880, 372);
    ctx.fillText('K punch   L kick   O fireball', 880, 400);
    // Start button.
    const pulse = 1 + Math.sin(game.t / 14) * 0.03;
    ctx.save();
    ctx.translate(640, 500);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.roundRect(-150, -32, 300, 64, 12); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('START FIGHT', 0, 11);
    ctx.restore();
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('or press ENTER  •  click START or press R after a match to play again', 640, 580);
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
    ctx.strokeText(`${w.name} WINS!`, 640, 260);
    ctx.fillStyle = '#ffd23e';
    ctx.fillText(`${w.name} WINS!`, 640, 260);
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(`Rounds  ${game.fighters[0].wins}  —  ${game.fighters[1].wins}`, 640, 315);
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.roundRect(490, 360, 300, 64, 12); ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillText('REMATCH', 640, 402);
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText('or press R to fight again', 640, 470);
    game.rematchButton = { x: 490, y: 360, w: 300, h: 64 };
  },
};
