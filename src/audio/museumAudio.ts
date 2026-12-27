export type HallId = 'cover' | 'monet' | 'hokusai' | 'vangogh' | 'rousseau' | 'song' | 'ticket';

/**
 * Chamber Piano, Eastern Guqin Harmonics & Tailored Natural Ambience Engine (Web Audio API)
 * Zero external audio dependencies — unlocks gracefully on first tap in WeChat/iOS/Android.
 */
class MuseumAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;
  private delayNode: DelayNode | null = null;
  private loopTimer: number | null = null;
  private currentHall: HallId = 'cover';
  private step = 0;
  private muted = false;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      // Warm concert-hall stereo echo tail
      this.delayNode = this.ctx.createDelay(1.2);
      this.delayNode.delayTime.value = 0.36;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.32;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      this.delayNode.connect(lp);
      lp.connect(fb);
      fb.connect(this.delayNode);
      lp.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.32;
      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.delayNode);

      this.initNaturalAmbience();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private initNaturalAmbience(): void {
    if (!this.ctx || !this.masterGain) return;
    const len = this.ctx.sampleRate * 4;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + w * 0.5362) * 0.036;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    this.noiseFilter = this.ctx.createBiquadFilter();
    this.noiseFilter.type = 'lowpass';
    this.noiseFilter.frequency.value = 380;

    this.noiseGain = this.ctx.createGain();
    this.noiseGain.gain.value = 0.12;

    src.connect(this.noiseFilter);
    this.noiseFilter.connect(this.noiseGain);
    this.noiseGain.connect(this.masterGain);
    src.start();
  }

  public unlockAndStart(hall: HallId = 'cover'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.setHall(hall);
    if (!this.started) {
      this.started = true;
      this.startChamberLoop();
    }
  }

  public setHall(hall: HallId): void {
    this.currentHall = hall;
    if (!this.ctx || !this.noiseFilter || !this.noiseGain) return;
    const now = this.ctx.currentTime;
    if (hall === 'hokusai') {
      // Ocean swell surf
      this.noiseFilter.type = 'lowpass';
      this.noiseFilter.frequency.setTargetAtTime(520, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.24, now, 0.7);
    } else if (hall === 'monet') {
      // Quiet Giverny garden pond water & breeze
      this.noiseFilter.type = 'bandpass';
      this.noiseFilter.frequency.setTargetAtTime(640, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.14, now, 0.7);
    } else if (hall === 'vangogh') {
      // Provence autumn wind through plane trees
      this.noiseFilter.type = 'bandpass';
      this.noiseFilter.frequency.setTargetAtTime(780, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.16, now, 0.7);
    } else if (hall === 'rousseau') {
      // Humid tropical rain canopy
      this.noiseFilter.type = 'bandpass';
      this.noiseFilter.frequency.setTargetAtTime(1100, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.15, now, 0.7);
    } else if (hall === 'song') {
      // Tranquil Eastern ink courtyard silence
      this.noiseFilter.type = 'lowpass';
      this.noiseFilter.frequency.setTargetAtTime(280, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.08, now, 0.7);
    } else {
      this.noiseFilter.type = 'lowpass';
      this.noiseFilter.frequency.setTargetAtTime(320, now, 0.7);
      this.noiseGain.gain.setTargetAtTime(0.09, now, 0.7);
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, ctx.currentTime, 0.06);
    }
    if (!this.muted && !this.started) {
      this.unlockAndStart(this.currentHall);
    }
    return this.muted;
  }

  private playPianoNote(freq: number, startTime: number, dur: number, vol: number, timbre: 'piano' | 'guqin' = 'piano'): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const og = this.ctx.createGain();

    osc.type = timbre === 'guqin' ? 'triangle' : 'sine';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + (timbre === 'guqin' ? 0.015 : 0.025));
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + dur);

    og.gain.setValueAtTime(0.0001, startTime);
    og.gain.linearRampToValueAtTime(vol * 0.22, startTime + 0.02);
    og.gain.exponentialRampToValueAtTime(0.0001, startTime + dur * 0.65);

    osc.connect(g);
    overtone.connect(og);
    g.connect(this.musicGain);
    og.connect(this.musicGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + dur + 0.05);
    overtone.stop(startTime + dur + 0.05);
  }

  private startChamberLoop(): void {
    if (this.loopTimer !== null) window.clearInterval(this.loopTimer);

    // Debussy-inspired Impressionist chamber arpeggios & Eastern pentatonic guqin phrases
    const monetNotes = [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 220.0, 293.66, 392.0, 440.0, 523.25, 440.0, 392.0, 0];
    const songNotes = [293.66, 329.63, 440.0, 0, 587.33, 493.88, 440.0, 329.63, 293.66, 0, 392.0, 440.0, 587.33, 0, 440.0, 0];
    const hokusaiNotes = [220.0, 246.94, 329.63, 392.0, 440.0, 329.63, 246.94, 0, 196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 0];

    this.loopTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const isEast = this.currentHall === 'song' || this.currentHall === 'hokusai';
      const seq = this.currentHall === 'song' ? songNotes : this.currentHall === 'hokusai' ? hokusaiNotes : monetNotes;
      const note = seq[this.step % seq.length];
      this.step++;
      if (note > 0) {
        this.playPianoNote(note, now, isEast ? 1.85 : 1.45, 0.17, isEast ? 'guqin' : 'piano');
      }
    }, 640);
  }

  public playPinSelect(idx = 0): void {
    const ctx = this.ensureContext();
    if (!ctx || this.muted) return;
    const notes = [440, 523.25, 587.33, 659.25];
    this.playPianoNote(notes[idx % notes.length], ctx.currentTime, 0.9, 0.22, 'piano');
  }

  public playStampSeal(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    // Soft physical ink-stamp thud + warm celebratory triad
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.12);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);

    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      this.playPianoNote(f, now + 0.08 + i * 0.07, 1.3, 0.16, 'guqin');
    });
  }
}

export const museumAudio = new MuseumAudioEngine();
