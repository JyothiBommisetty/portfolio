// Procedural Web Audio API synthesizer — zero external audio file dependencies

class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private lastStepTime = 0;

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideTo?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  footstep() {
    const now = performance.now();
    if (now - this.lastStepTime < 260) return;
    this.lastStepTime = now;
    const pitch = 150 + Math.random() * 45;
    this.playTone(pitch, 0.05, 'triangle', 0.03, 0, pitch * 0.65);
  }

  click() {
    this.playTone(520, 0.06, 'triangle', 0.06, 0, 640);
  }

  snap() {
    this.playTone(440, 0.07, 'sine', 0.09, 0, 720);
    this.playTone(880, 0.09, 'triangle', 0.06, 0.04);
  }

  interact() {
    this.playTone(392, 0.08, 'sine', 0.07, 0);
    this.playTone(523.25, 0.11, 'sine', 0.07, 0.06);
  }

  gentleError() {
    this.playTone(260, 0.12, 'triangle', 0.07, 0, 200);
  }

  pickup() {
    this.playTone(523.25, 0.09, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.09, 'triangle', 0.08, 0.07);
    this.playTone(783.99, 0.15, 'sine', 0.09, 0.14);
  }

  puzzleSolved() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.085, i * 0.08);
    });
  }

  keyCollect() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((n, i) => {
      this.playTone(n, 0.24, 'sine', 0.09, i * 0.075);
    });
  }

  doorOpen() {
    this.playTone(220, 0.16, 'triangle', 0.08, 0, 330);
    this.playTone(330, 0.22, 'sine', 0.08, 0.12, 494);
  }

  grandVictory() {
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, i) => {
      this.playTone(n, 0.55, 'triangle', 0.07, i * 0.09);
    });
  }
}

export const soundEngine = new SoundEngine();
