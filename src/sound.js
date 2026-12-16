// Synthétiseur audio TV (Web Audio API) + retour haptique mobile

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  vibrate(pattern) {
    if (!this.muted && navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  }

  playTone(freq, duration = 0.12, type = 'sine', gainVal = 0.18, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tick() {
    this.playTone(950, 0.035, 'triangle', 0.14);
    this.vibrate(8);
  }

  ding(index = 0) {
    const base = 587.33 + index * 55;
    this.playTone(base, 0.28, 'sine', 0.22);
    this.playTone(base * 1.5, 0.22, 'triangle', 0.1, 0.03);
    this.vibrate(18);
  }

  buzz() {
    this.playTone(150, 0.32, 'sawtooth', 0.16);
    this.playTone(118, 0.35, 'sawtooth', 0.14, 0.04);
    this.vibrate([40, 30, 60]);
  }

  bankrupt() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const notes = [440, 392, 349, 293, 220, 146];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'sawtooth', 0.14, i * 0.09);
    });
    this.vibrate([80, 40, 120]);
  }

  special() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.18, i * 0.07);
    });
    this.vibrate([20, 20, 40]);
  }

  winRound() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
    notes.forEach((n, i) => {
      this.playTone(n, 0.3, 'triangle', 0.22, delays[i]);
    });
    this.vibrate([30, 30, 30, 40, 90]);
  }

  countdownTick(urgent = false) {
    this.playTone(urgent ? 880 : 660, 0.08, 'square', urgent ? 0.14 : 0.08);
  }
}

export const sound = new SoundEngine();
