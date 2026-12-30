/**
 * Pure Web Audio API Plastic Beads ASMR Sound Synthesizer.
 * - Zero external MP3 files required
 * - Lazy-initializes AudioContext strictly upon user gesture (iOS/Chrome autoplay compliant)
 * - Default state is always muted (enabled = false)
 * - Hardened with try/catch AudioContext guards, suspend on mute, strict voice cap,
 *   volume clamping, chime cooldown, and explicit node disconnect on `onended`.
 */

class AudioAsmrEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = false;
  private lastRustleTs = 0;
  private lastClickTs = 0;
  private lastChimeTs = 0;
  private activeVoices = 0;
  private readonly maxVoices = 12;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.floor(sampleRate * 0.25);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private safeDisconnect(...nodes: Array<AudioNode | null | undefined>): void {
    for (const node of nodes) {
      if (!node) continue;
      try {
        node.disconnect();
      } catch {
        // Ignore already-disconnected nodes
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.ensureContext();
    } else if (this.ctx && this.ctx.state === "running") {
      this.ctx.suspend().catch(() => {});
    }
    return this.enabled;
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    if (next) {
      this.playPlasticClick(0.9);
    }
    return next;
  }

  /**
   * 1. Plastic Click: Crisp miniature Perler bead "tick/tok"
   *    820Hz -> 295Hz fast drop in 25ms + short bandpass noise transient
   */
  public playPlasticClick(volume = 1): void {
    if (!this.enabled || this.activeVoices >= this.maxVoices) return;
    const nowPerf = performance.now();
    if (nowPerf - this.lastClickTs < 30) return;
    this.lastClickTs = nowPerf;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const safeVol = Math.max(0.05, Math.min(1, Number.isFinite(volume) ? volume : 1));
    const now = ctx.currentTime;
    const pitchJitter = 0.94 + Math.random() * 0.14;

    // Tactile plastic body resonance (Triangle oscillator)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(820 * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(295 * pitchJitter, now + 0.025);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(0.11 * safeVol, now + 0.002);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    this.activeVoices++;
    osc.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      this.safeDisconnect(osc, oscGain);
    };
    osc.start(now);
    osc.stop(now + 0.036);

    // Subtle crisp plastic surface transient via bandpass noise
    if (this.noiseBuffer && this.activeVoices < this.maxVoices) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2800 * pitchJitter, now);
      filter.Q.setValueAtTime(3.2, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.055 * safeVol, now + 0.0015);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      this.activeVoices++;
      noise.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        this.safeDisconnect(noise, filter, nGain);
      };
      noise.start(now);
      noise.stop(now + 0.022);
    }
  }

  /**
   * 2. Beads Rustle: Soft plastic bead sweep/brush sound
   *    Bandpass-filtered white noise (~2400Hz), 32-50ms duration, strict >= 80ms throttle
   */
  public playBeadsRustle(intensity = 0.8): void {
    if (!this.enabled || this.activeVoices >= this.maxVoices) return;
    const nowPerf = performance.now();
    if (nowPerf - this.lastRustleTs < 80) return;
    this.lastRustleTs = nowPerf;

    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const clamped = Math.max(0.25, Math.min(1, Number.isFinite(intensity) ? intensity : 0.8));
    const duration = 0.032 + Math.random() * 0.018; // 32-50ms

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2200 + Math.random() * 480, now);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.048 * clamped, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    this.activeVoices++;
    noise.onended = () => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
      this.safeDisconnect(noise, filter, gain);
    };
    const offset = Math.random() * 0.14;
    noise.start(now, offset, duration + 0.01);

    // Subtle soft bead clink undertone
    if (this.activeVoices < this.maxVoices) {
      const tinyOsc = ctx.createOscillator();
      const tinyGain = ctx.createGain();
      tinyOsc.type = "sine";
      const baseHz = 1150 + Math.random() * 520;
      tinyOsc.frequency.setValueAtTime(baseHz, now);
      tinyOsc.frequency.exponentialRampToValueAtTime(baseHz * 0.62, now + 0.018);

      tinyGain.gain.setValueAtTime(0.0001, now);
      tinyGain.gain.linearRampToValueAtTime(0.022 * clamped, now + 0.002);
      tinyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

      tinyOsc.connect(tinyGain);
      tinyGain.connect(ctx.destination);
      this.activeVoices++;
      tinyOsc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        this.safeDisconnect(tinyOsc, tinyGain);
      };
      tinyOsc.start(now);
      tinyOsc.stop(now + 0.026);
    }
  }

  /**
   * 3. Timer Complete Chime: Clean minimalist two-note fifth bell (C6 -> G6)
   *    Protected by >= 500ms cooldown and voice cap.
   */
  public playTimerCompleteChime(): void {
    if (!this.enabled) return;
    const nowPerf = performance.now();
    if (nowPerf - this.lastChimeTs < 500) return;
    this.lastChimeTs = nowPerf;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [
      { freq: 1046.5, delay: 0, dur: 1.25, vol: 0.11 }, // C6
      { freq: 1567.98, delay: 0.17, dur: 1.55, vol: 0.1 }, // G6 (perfect fifth)
    ];

    for (const n of notes) {
      if (this.activeVoices >= this.maxVoices) break;
      const start = now + n.delay;

      // Fundamental pure sine chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(n.vol, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      this.activeVoices++;
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
        this.safeDisconnect(osc, gain);
      };
      osc.start(start);
      osc.stop(start + n.dur + 0.04);

      // Delicate crystalline harmonic shimmer (2x overtone)
      if (this.activeVoices < this.maxVoices) {
        const overtone = ctx.createOscillator();
        const oGain = ctx.createGain();
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(n.freq * 2, start);

        oGain.gain.setValueAtTime(0.0001, start);
        oGain.gain.linearRampToValueAtTime(n.vol * 0.18, start + 0.008);
        oGain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.45);

        overtone.connect(oGain);
        oGain.connect(ctx.destination);
        this.activeVoices++;
        overtone.onended = () => {
          this.activeVoices = Math.max(0, this.activeVoices - 1);
          this.safeDisconnect(overtone, oGain);
        };
        overtone.start(start);
        overtone.stop(start + n.dur * 0.5);
      }
    }
  }
}

export const audioAsmr = new AudioAsmrEngine();
