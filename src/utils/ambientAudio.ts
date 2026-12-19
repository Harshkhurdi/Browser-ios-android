/**
 * Polyphonic Web Audio API ambient chord synthesizer for Prism Slash.
 * Produces warm, calm pad chords (Dmaj9, Gmaj7, Cmaj9, Fm7) with subtle
 * lowpass filter breathing and smooth attack/release envelopes.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private activeOscillators: OscillatorNode[] = [];
  private activeVoiceGain: GainNode | null = null;
  private volume = 0.65;
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume * 0.22;

        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.value = 680;
        this.filter.Q.value = 0.7;

        this.lfo = this.ctx.createOscillator();
        this.lfo.type = 'sine';
        this.lfo.frequency.value = 0.14;

        this.lfoGain = this.ctx.createGain();
        this.lfoGain.gain.value = 140;

        this.lfo.connect(this.lfoGain);
        this.lfoGain.connect(this.filter.frequency);
        this.lfo.start();

        this.filter.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  public startChord(frequencies: number[], filterCutoff = 680): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.filter) {
      this.isPlaying = true;
      return;
    }

    this.stopVoices(0.28);

    const now = ctx.currentTime;
    this.filter.frequency.setTargetAtTime(filterCutoff, now, 0.4);

    const voiceGain = ctx.createGain();
    voiceGain.gain.setValueAtTime(0.0001, now);
    voiceGain.gain.exponentialRampToValueAtTime(1.0, now + 0.65);
    voiceGain.connect(this.filter);

    const createdOscs: OscillatorNode[] = [];
    const perVoiceScale = 0.24 / Math.max(frequencies.length, 1);

    frequencies.forEach((freq, idx) => {
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const noteGain = ctx.createGain();

      oscA.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);

      oscB.type = idx % 2 === 0 ? 'triangle' : 'sine';
      oscB.frequency.setValueAtTime(freq, now);
      oscB.detune.setValueAtTime(idx % 2 === 0 ? 5.5 : -5.5, now);

      noteGain.gain.setValueAtTime(perVoiceScale, now);

      oscA.connect(noteGain);
      oscB.connect(noteGain);
      noteGain.connect(voiceGain);

      oscA.start(now);
      oscB.start(now);

      createdOscs.push(oscA, oscB);
    });

    this.activeOscillators = createdOscs;
    this.activeVoiceGain = voiceGain;
    this.isPlaying = true;
  }

  private stopVoices(releaseSec = 0.25): void {
    if (!this.ctx || !this.activeVoiceGain) return;
    const now = this.ctx.currentTime;
    const oldGain = this.activeVoiceGain;
    const oldOscs = this.activeOscillators;

    try {
      oldGain.gain.cancelScheduledValues(now);
      oldGain.gain.setValueAtTime(Math.max(oldGain.gain.value, 0.0001), now);
      oldGain.gain.exponentialRampToValueAtTime(0.0001, now + releaseSec);
      oldOscs.forEach((osc) => {
        try {
          osc.stop(now + releaseSec + 0.05);
        } catch {
          // ignore already stopped
        }
      });
    } catch {
      // ignore context teardown issues
    }

    this.activeOscillators = [];
    this.activeVoiceGain = null;
  }

  public pause(): void {
    this.stopVoices(0.22);
    this.isPlaying = false;
  }

  public setVolume(nextVolume: number): void {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.22, this.ctx.currentTime, 0.06);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const ambientAudio = new AmbientAudioEngine();
