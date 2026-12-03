import type { FlowerSlug } from "@/data/assets-manifest";

/**
 * Procedural Web Audio API botanical soundscape engine.
 * Generates a warm conservatory ambient bed (lush pad + gentle breeze + soft harp droplets)
 * plus delicate tactile SFX for Petal Storm transitions, curved stem flights, and gift wrapping.
 */

// Frequencies in Hz for lush major-9th voicings tailored to each of the 6 floral universes
const UNIVERSE_CHORDS: Record<FlowerSlug, number[]> = {
  roses: [146.83, 220.0, 277.18, 329.63, 369.99], // Dmaj9 (warm twilight crimson)
  peonies: [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj9 (soft rosewood)
  sunflowers: [196.0, 293.66, 369.99, 440.0, 493.88], // Gmaj9 (golden warmth)
  lavender: [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9 (airy violet calm)
  lilies: [155.56, 233.08, 293.66, 349.23, 392.0], // Ebmaj9 (porcelain stillness)
  tulips: [164.81, 246.94, 311.13, 369.99, 415.3], // Emaj9 (warm coral glow)
};

class BotanicalSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private padGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeLfo: OscillatorNode | null = null;
  private dropletTimer: number | null = null;
  private currentSlug: FlowerSlug = "roses";
  private isPlaying = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 24;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.25;

    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = "lowpass";
    warmthFilter.frequency.value = 2100;
    warmthFilter.Q.value = 0.5;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.createImpulseResponse(ctx, 3.0, 2.4);

    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.52;

    warmthFilter.connect(compressor);
    warmthFilter.connect(reverb);
    reverb.connect(reverbReturn);
    reverbReturn.connect(compressor);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.reverbNode = reverb;

    // Expose input node via warmthFilter stored on pad chain
    this.padGain = ctx.createGain();
    this.padGain.gain.value = 0.16;
    this.padGain.connect(warmthFilter);

    return ctx;
  }

  private createImpulseResponse(
    ctx: AudioContext,
    durationSec: number,
    decay: number,
  ): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    return impulse;
  }

  private createPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private startAmbientLayers(ctx: AudioContext) {
    if (!this.padGain || !this.masterGain) return;

    // 1. Warm harmonic pad tuned to active universe
    this.stopAmbientLayers();
    const chord = UNIVERSE_CHORDS[this.currentSlug];
    const now = ctx.currentTime;

    chord.slice(0, 4).forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4.5, now);

      voiceGain.gain.value = idx === 0 ? 0.24 : 0.14;
      panner.pan.value = (idx - 1.5) * 0.28;

      osc.connect(voiceGain);
      voiceGain.connect(panner);
      panner.connect(this.padGain!);
      osc.start(now);

      this.padOscs.push(osc);
    });

    // 2. Soft greenhouse breeze (filtered pink noise swept slowly by an LFO)
    const noiseBuffer = this.createPinkNoiseBuffer(ctx, 6);
    const breeze = ctx.createBufferSource();
    breeze.buffer = noiseBuffer;
    breeze.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.value = 380;
    breezeFilter.Q.value = 0.8;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.14;

    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.08; // 12.5s breathing wave
    lfoDepth.gain.value = 160;
    lfo.connect(lfoDepth);
    lfoDepth.connect(breezeFilter.frequency);

    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(this.padGain);

    breeze.start(now);
    lfo.start(now);

    this.breezeSource = breeze;
    this.breezeLfo = lfo;

    // 3. Delicate sporadic botanical harp/chime droplets
    const scheduleDroplet = () => {
      if (!this.isPlaying || !this.ctx || !this.padGain) return;
      this.playSoftDroplet();
      const nextMs = 3400 + Math.random() * 3800;
      this.dropletTimer = window.setTimeout(scheduleDroplet, nextMs);
    };
    this.dropletTimer = window.setTimeout(scheduleDroplet, 1200);
  }

  private stopAmbientLayers() {
    if (this.dropletTimer !== null) {
      window.clearTimeout(this.dropletTimer);
      this.dropletTimer = null;
    }
    this.padOscs.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // ignore if already stopped
      }
    });
    this.padOscs = [];

    if (this.breezeSource) {
      try {
        this.breezeSource.stop();
        this.breezeSource.disconnect();
      } catch {
        // ignore
      }
      this.breezeSource = null;
    }

    if (this.breezeLfo) {
      try {
        this.breezeLfo.stop();
        this.breezeLfo.disconnect();
      } catch {
        // ignore
      }
      this.breezeLfo = null;
    }
  }

  private playSoftDroplet() {
    if (!this.ctx || !this.padGain || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chord = UNIVERSE_CHORDS[this.currentSlug];
    const baseFreq = chord[Math.floor(Math.random() * chord.length)] * (Math.random() > 0.45 ? 2 : 4);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pan = ctx.createStereoPanner();

    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    pan.pan.value = (Math.random() - 0.5) * 1.1;

    osc.connect(gain);
    gain.connect(pan);
    pan.connect(this.padGain);

    osc.start(now);
    osc.stop(now + 2.7);
  }

  public async start(slug: FlowerSlug): Promise<boolean> {
    this.currentSlug = slug;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.startAmbientLayers(ctx);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.75, now + 1.4);
    return true;
  }

  public stop() {
    this.isPlaying = false;
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.65);

    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.stopAmbientLayers();
      }
    }, 700);
  }

  public setUniverse(slug: FlowerSlug) {
    this.currentSlug = slug;
    if (!this.ctx || !this.isPlaying || this.padOscs.length === 0) return;
    const chord = UNIVERSE_CHORDS[slug];
    const now = this.ctx.currentTime;
    this.padOscs.forEach((osc, idx) => {
      const targetFreq = chord[idx % chord.length];
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.linearRampToValueAtTime(targetFreq, now + 1.8);
    });
  }

  public playPetalStorm(slug: FlowerSlug) {
    if (!this.ctx || !this.padGain || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Silky wind gust sweep
    const noiseBuffer = this.createPinkNoiseBuffer(ctx, 1.5);
    const gust = ctx.createBufferSource();
    gust.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(280, now);
    filter.frequency.exponentialRampToValueAtTime(1150, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(340, now + 1.35);

    const gustGain = ctx.createGain();
    gustGain.gain.setValueAtTime(0.0001, now);
    gustGain.gain.linearRampToValueAtTime(0.42, now + 0.45);
    gustGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);

    gust.connect(filter);
    filter.connect(gustGain);
    gustGain.connect(this.padGain);
    gust.start(now);
    gust.stop(now + 1.45);

    // Two gentle wind-chime harmonics for the incoming universe
    const chord = UNIVERSE_CHORDS[slug];
    [chord[2] * 2, chord[4] * 2].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + 0.52 + i * 0.14);
      g.gain.setValueAtTime(0.0001, now + 0.52 + i * 0.14);
      g.gain.linearRampToValueAtTime(0.11, now + 0.58 + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.4 + i * 0.14);
      osc.connect(g);
      g.connect(this.padGain!);
      osc.start(now + 0.52 + i * 0.14);
      osc.stop(now + 2.5 + i * 0.14);
    });
  }

  public playStemAdd(slug: FlowerSlug) {
    if (!this.ctx || !this.padGain || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const chord = UNIVERSE_CHORDS[slug];
    const note = chord[Math.floor(Math.random() * chord.length)] * 2;

    // Soft airy whoosh + delicate petal chime on landing
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(note * 0.96, now + 0.48);
    osc.frequency.exponentialRampToValueAtTime(note, now + 0.56);

    gain.gain.setValueAtTime(0.0001, now + 0.48);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.54);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

    osc.connect(gain);
    gain.connect(this.padGain);
    osc.start(now + 0.48);
    osc.stop(now + 1.9);
  }

  public playGiftWrap(slug: FlowerSlug) {
    if (!this.ctx || !this.padGain || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Gentle linen paper fold rustle
    const paperNoise = this.createPinkNoiseBuffer(ctx, 0.9);
    const src = ctx.createBufferSource();
    src.buffer = paperNoise;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(900, now + 0.28);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.28);
    g.gain.linearRampToValueAtTime(0.16, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.padGain);
    src.start(now + 0.28);
    src.stop(now + 1.1);

    // Warm ascending 3-note resolution as the "Wrapped with love." tag appears
    const chord = UNIVERSE_CHORDS[slug];
    [chord[1] * 2, chord[2] * 2, chord[4] * 2].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const t = now + 1.15 + i * 0.12;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      noteGain.gain.setValueAtTime(0.0001, t);
      noteGain.gain.linearRampToValueAtTime(0.11, t + 0.05);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);
      osc.connect(noteGain);
      noteGain.connect(this.padGain!);
      osc.start(t);
      osc.stop(t + 2.4);
    });
  }

  public destroy() {
    this.isPlaying = false;
    this.stopAmbientLayers();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.reverbNode = null;
    this.padGain = null;
  }
}

export const soundscape = new BotanicalSoundscape();
