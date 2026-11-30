// Neon Dojo — synthesized sound effects (WebAudio, no audio files, no network).
// Every sound is built from oscillators and filtered noise at play time, so
// the game stays a set of static files. The context is created on the first
// user gesture (browsers require one) and stays silent before that.
const Sound = {
  ctx: null,
  master: null,
  muted: false,
  unlocked: false,

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      this.master.connect(this.ctx.destination);
      this.unlocked = true;
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* audio unavailable: the game stays silent */ }
  },

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.9;
    return this.muted;
  },

  // A short oscillator note, optionally sliding from f to f2.
  tone(f, f2, dur, type, vol, delay) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t0 + dur);
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  },

  // A filtered noise burst (impacts, whooshes, booms).
  noise(dur, vol, freq, freq2, delay) {
    if (!this.ctx || !this.master) return;
    const t0 = this.ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq || 1000, t0);
    if (freq2) filter.frequency.exponentialRampToValueAtTime(freq2, t0 + dur);
    filter.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  },

  // One named effect. Unknown names are ignored.
  play(name) {
    if (!this.ctx || !this.master || this.muted) return;
    switch (name) {
      case 'punch':
        this.noise(0.08, 0.25, 900);
        this.tone(170, 70, 0.09, 'sine', 0.3);
        break;
      case 'kick':
        this.noise(0.12, 0.3, 480);
        this.tone(120, 45, 0.14, 'sine', 0.35);
        break;
      case 'uppercut':
        this.tone(200, 640, 0.13, 'square', 0.12);
        this.noise(0.14, 0.22, 700, 2600);
        break;
      case 'fireball':
        this.noise(0.28, 0.2, 400, 2600);
        this.tone(280, 880, 0.22, 'sawtooth', 0.07);
        break;
      case 'super':
        // A Super: a rising sawtooth sweep under a noise boom.
        this.tone(140, 1200, 0.5, 'sawtooth', 0.16);
        this.noise(0.45, 0.4, 200, 1800);
        break;
      case 'block':
        this.tone(1250, 0, 0.05, 'square', 0.1);
        this.tone(820, 0, 0.06, 'square', 0.08, 0.03);
        break;
      case 'hit':
        this.tone(95, 50, 0.1, 'triangle', 0.25);
        break;
      case 'jump':
        this.tone(300, 520, 0.09, 'sine', 0.09);
        break;
      case 'round':
        this.tone(196, 0, 0.8, 'sine', 0.22);
        this.tone(392, 0, 0.55, 'sine', 0.09);
        this.tone(98, 0, 0.9, 'triangle', 0.12);
        break;
      case 'ko':
        this.tone(220, 40, 0.5, 'sawtooth', 0.28);
        this.noise(0.4, 0.3, 300, 90);
        this.tone(523, 0, 0.14, 'square', 0.12, 0.45);
        this.tone(659, 0, 0.14, 'square', 0.12, 0.58);
        this.tone(784, 0, 0.2, 'square', 0.12, 0.71);
        break;
      case 'win':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0, 0.16, 'square', 0.1, i * 0.11));
        break;
      case 'counter':
        this.tone(660, 990, 0.07, 'square', 0.1);
        this.tone(990, 1320, 0.09, 'square', 0.1, 0.06);
        this.noise(0.06, 0.15, 1800, 3200);
        break;
      case 'tick':
        this.tone(1050, 0, 0.04, 'square', 0.08);
        break;
      case 'perfect':
        [880, 1108, 1318, 1760].forEach((f, i) => this.tone(f, 0, 0.14, 'triangle', 0.12, i * 0.09));
        break;
      case 'click':
        this.tone(820, 0, 0.04, 'square', 0.07);
        break;
      case 'pick':
        // Two rising notes when a fighter or arena is confirmed.
        this.tone(523, 0, 0.09, 'square', 0.1);
        this.tone(784, 0, 0.14, 'square', 0.1, 0.08);
        break;
      default:
        break;
    }
  },
};
