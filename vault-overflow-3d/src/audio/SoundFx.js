// Процедурные звуковые эффекты на WebAudio — без единого аудиофайла.
// Контекст создаётся/будится по первому жесту пользователя (keydown/pointer),
// все методы безопасны до инициализации и при выключенном звуке (клавиша M).
export class SoundFx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 1; // 0..1 из настроек
  }

  ensure() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freq, dur = 0.08, type = 'square', vol = 0.04, delay = 0, slideTo = null) {
    if (!this.enabled || !this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol * (this.volume ?? 1), t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  shoot(energy) {
    if (energy) this.tone(920, 0.09, 'sawtooth', 0.035, 0, 240);
    else this.tone(210, 0.08, 'sawtooth', 0.04, 0, 95);
  }

  hit() { this.tone(1350, 0.05, 'square', 0.03); }
  miss() { this.tone(170, 0.07, 'square', 0.02, 0, 120); }
  pickup() { this.tone(660, 0.07, 'square', 0.035); this.tone(990, 0.09, 'square', 0.035, 0.07); }
  reward() { [523, 659, 784].forEach((f, i) => this.tone(f, 0.1, 'square', 0.035, i * 0.08)); }
  gift() { this.tone(740, 0.09, 'sine', 0.045); this.tone(1100, 0.12, 'sine', 0.045, 0.09); }
  use() { this.tone(520, 0.08, 'sine', 0.04, 0, 760); }
  click() { this.tone(820, 0.03, 'square', 0.02); }
  objective() { this.tone(784, 0.09, 'sine', 0.04); this.tone(1046, 0.14, 'sine', 0.04, 0.09); }
  down() { this.tone(300, 0.25, 'sawtooth', 0.05, 0, 70); }
}
