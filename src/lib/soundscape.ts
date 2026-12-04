import type { FlowerSlug } from "@/data/assets-manifest";

/**
 * Procedural Web Audio API soundscape tailored for a calm, sunlit, cheerful floral garden:
 * - Warm major 6/9 sunlit pad bed
 * - Gentle kalimba / music-box melodic arpeggio swaying slowly (~64 BPM feel)
 * - Feather-light morning breeze & delicate garden shimmer sparkles
 * - Uplifting botanical SFX for Petal Storm, curved stem flight, and gift wrapping
 */

interface UniverseScale {
  pad: number[]; // Warm sunlit mid-register chord (Hz)
  melody: number[]; // Cheerful major pentatonic / 6-9 garden notes (Hz)
}

const UNIVERSE_SCALES: Record<FlowerSlug, UniverseScale> = {
  roses: {
    pad: [293.66, 369.99, 440.0, 493.88], // Dmaj6 (D4, F#4, A4, B4)
    melody: [293.66, 369.99, 440.0, 493.88, 587.33, 659.25], // D major pent + 9
  },
  peonies: {
    pad: [349.23, 440.0, 523.25, 587.33], // Fmaj6 (F4, A4, C5, D5)
    melody: [349.23, 440.0, 523.25, 587.33, 698.46, 783.99], // F major pent + 9
  },
  sunflowers: {
    pad: [196.0, 293.66, 392.0, 493.88], // G major sunlit open voicing
    melody: [392.0, 440.0, 493.88, 587.33, 659.25, 783.99], // G major pentatonic
  },
  lavender: {
    pad: [261.63, 329.63, 392.0, 493.88], // Cmaj7 (airy, calm & bright)
    melody: [261.63, 329.63, 392.0, 440.0, 523.25, 587.33], // C major pent + 9
  },
  lilies: {
    pad: [311.13, 392.0, 466.16, 523.25], // Ebmaj6 (pure porcelain shimmer)
    melody: [311.13, 392.0, 466.16, 523.25, 622.25, 698.46], // Eb major pent + 9
  },
  tulips: {
    pad: [329.63, 415.3, 493.88, 554.37], // Emaj6 (warm spring coral)
    melody: [329.63, 369.99, 415.3, 493.88, 554.37, 659.25], // E major pentatonic
  },
};

// Gentle swaying arpeggio index pattern (creates a calm, hopeful 8-step floral motif)
const MELODY_PATTERN = [0, 2, 4, 3, 5, 4, 2, 1];

// Romantic waltz-like progression chords (Fmaj7 -> Dm9 -> Bbmaj7 -> Csus4/C) transposed lightly per universe
const ROMANTIC_CHORDS: number[][] = [
  [174.61, 261.63, 329.63, 440.0, 523.25, 659.25], // Fmaj7
  [146.83, 220.0, 261.63, 329.63, 440.0, 587.33], // Dm9
  [233.08, 293.66, 349.23, 440.0, 523.25, 698.46], // Bbmaj7
  [196.0, 261.63, 329.63, 392.0, 440.0, 523.25], // C6 / G bass
];

const ROMANTIC_WALTZ_STEPS = [0, 2, 4, 5, 4, 3];

class BotanicalSoundscape {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mixBus: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeLfo: OscillatorNode | null = null;
  private melodyTimer: number | null = null;
  private sparkleTimer: number | null = null;
  private melodyStep = 0;
  private currentSlug: FlowerSlug = "roses";
  private isPlaying = false;
  private isRomanticMode = false;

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
    compressor.threshold.value = -16;
    compressor.knee.value = 22;
    compressor.ratio.value = 2.5;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.25;

    // Bright yet silky lowpass so upper chimes stay airy without harshness
    const silkFilter = ctx.createBiquadFilter();
    silkFilter.type = "lowpass";
    silkFilter.frequency.value = 3400;
    silkFilter.Q.value = 0.4;

    const reverb = ctx.createConvolver();
    reverb.buffer = this.createImpulseResponse(ctx, 2.5, 2.8);

    const reverbReturn = ctx.createGain();
    reverbReturn.gain.value = 0.42;

    silkFilter.connect(compressor);
    silkFilter.connect(reverb);
    reverb.connect(reverbReturn);
    reverbReturn.connect(compressor);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = masterGain;

    this.mixBus = ctx.createGain();
    this.mixBus.gain.value = 0.22;
    this.mixBus.connect(silkFilter);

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
        data[i] = (Math.random() * 2 - 1) * env * 0.42;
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
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  /**
   * Plays a warm marimba/kalimba-like plucked tone (pure fundamental + soft 2nd harmonic).
   */
  private playKalimbaNote(freq: number, volume: number, panValue: number, delaySec = 0) {
    if (!this.ctx || !this.mixBus) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delaySec;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g1 = ctx.createGain();
    const g2 = ctx.createGain();
    const pan = ctx.createStereoPanner();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, t);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, t);

    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(volume, t + 0.025);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + 1.85);

    // Gentle wooden overtone that decays quickly
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(volume * 0.18, t + 0.012);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

    pan.pan.setValueAtTime(panValue, t);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(pan);
    g2.connect(pan);
    pan.connect(this.mixBus);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 1.95);
    osc2.stop(t + 0.4);
  }

  private startAmbientLayers(ctx: AudioContext) {
    if (!this.mixBus) return;
    this.stopAmbientLayers();

    const scale = UNIVERSE_SCALES[this.currentSlug];
    const now = ctx.currentTime;

    // 1. Warm sunlit major 6/9 harmonic cushion (very soft so melody shines)
    scale.pad.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 3.5, now);

      voiceGain.gain.value = idx === 0 ? 0.13 : 0.09;
      panner.pan.value = (idx - 1.5) * 0.25;

      osc.connect(voiceGain);
      voiceGain.connect(panner);
      panner.connect(this.mixBus!);
      osc.start(now);

      this.padOscs.push(osc);
    });

    // 2. Feather-light morning garden breeze (higher, airy, subtle)
    const noiseBuffer = this.createPinkNoiseBuffer(ctx, 6);
    const breeze = ctx.createBufferSource();
    breeze.buffer = noiseBuffer;
    breeze.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = "bandpass";
    breezeFilter.frequency.value = 920;
    breezeFilter.Q.value = 0.7;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.065;

    const lfo = ctx.createOscillator();
    const lfoDepth = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.11;
    lfoDepth.gain.value = 280;
    lfo.connect(lfoDepth);
    lfoDepth.connect(breezeFilter.frequency);

    breeze.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(this.mixBus);

    breeze.start(now);
    lfo.start(now);
    this.breezeSource = breeze;
    this.breezeLfo = lfo;

    // 3. Calm, cheerful swaying kalimba / music-box garden melody
    const tickMelody = () => {
      if (!this.isPlaying || !this.ctx) return;
      const activeScale = UNIVERSE_SCALES[this.currentSlug];
      const noteIdx = MELODY_PATTERN[this.melodyStep % MELODY_PATTERN.length];
      const freq = activeScale.melody[noteIdx % activeScale.melody.length];
      const pan = Math.sin(this.melodyStep * 0.75) * 0.38;

      this.playKalimbaNote(freq, 0.14, pan);
      this.melodyStep += 1;

      // Gentle lilting rhythm (slight breath at phrase ends)
      const isPhraseEnd = this.melodyStep % 4 === 0;
      const nextStepMs = isPhraseEnd ? 1150 : 720;
      this.melodyTimer = window.setTimeout(tickMelody, nextStepMs);
    };
    this.melodyTimer = window.setTimeout(tickMelody, 450);

    // 4. Occasional sunlit two-note spring sparkle (like fluttering petals/birdsong)
    const scheduleSparkle = () => {
      if (!this.isPlaying || !this.ctx) return;
      const activeScale = UNIVERSE_SCALES[this.currentSlug];
      const baseIdx = Math.floor(Math.random() * (activeScale.melody.length - 1));
      const f1 = activeScale.melody[baseIdx] * 2;
      const f2 = activeScale.melody[baseIdx + 1] * 2;
      const pan = (Math.random() - 0.5) * 0.9;

      this.playKalimbaNote(f1, 0.055, pan, 0);
      this.playKalimbaNote(f2, 0.065, pan * 0.7, 0.16);

      const nextMs = 4200 + Math.random() * 3600;
      this.sparkleTimer = window.setTimeout(scheduleSparkle, nextMs);
    };
    this.sparkleTimer = window.setTimeout(scheduleSparkle, 2400);
  }

  private stopAmbientLayers() {
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
    if (this.sparkleTimer !== null) {
      window.clearTimeout(this.sparkleTimer);
      this.sparkleTimer = null;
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

    if (!this.isPlaying || this.isRomanticMode) {
      this.isPlaying = true;
      this.isRomanticMode = false;
      this.melodyStep = 0;
      this.startAmbientLayers(ctx);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.8, now + 1.2);
    return true;
  }

  /**
   * Starts a lush, tender romantic felt-piano & harp waltz progression for the dedicated /gift reveal page.
   */
  public async startRomantic(slug: FlowerSlug): Promise<boolean> {
    this.currentSlug = slug;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.mixBus) return false;

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }

    this.stopAmbientLayers();
    this.isPlaying = true;
    this.isRomanticMode = true;
    this.melodyStep = 0;

    const now = ctx.currentTime;
    const initialChord = ROMANTIC_CHORDS[0];

    // Warm string-like romantic pad (4 sine voices gliding gently between chords)
    initialChord.slice(0, 4).forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const voiceGain = ctx.createGain();
      const panner = ctx.createStereoPanner();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);

      voiceGain.gain.value = idx === 0 ? 0.16 : 0.11;
      panner.pan.value = (idx - 1.5) * 0.25;

      osc.connect(voiceGain);
      voiceGain.connect(panner);
      panner.connect(this.mixBus!);
      osc.start(now);
      this.padOscs.push(osc);
    });

    // Tender 6-beat waltz arpeggio cycling gracefully across the 4-chord progression
    const tickRomanticWaltz = () => {
      if (!this.isPlaying || !this.isRomanticMode || !this.ctx) return;

      const chordIndex =
        Math.floor(this.melodyStep / ROMANTIC_WALTZ_STEPS.length) % ROMANTIC_CHORDS.length;
      const stepInBar = this.melodyStep % ROMANTIC_WALTZ_STEPS.length;
      const chord = ROMANTIC_CHORDS[chordIndex];

      // On downbeat of each bar, glide warm pad smoothly to the new romantic chord
      if (stepInBar === 0) {
        const t = this.ctx.currentTime;
        this.padOscs.forEach((osc, idx) => {
          osc.frequency.cancelScheduledValues(t);
          osc.frequency.linearRampToValueAtTime(chord[idx % chord.length], t + 1.1);
        });
      }

      const noteFreq = chord[ROMANTIC_WALTZ_STEPS[stepInBar] % chord.length];
      const pan = Math.sin(this.melodyStep * 0.55) * 0.35;
      const vol = stepInBar === 0 ? 0.17 : 0.12;
      this.playKalimbaNote(noteFreq, vol, pan);

      this.melodyStep += 1;
      const nextMs = stepInBar === ROMANTIC_WALTZ_STEPS.length - 1 ? 920 : 620;
      this.melodyTimer = window.setTimeout(tickRomanticWaltz, nextMs);
    };

    this.melodyTimer = window.setTimeout(tickRomanticWaltz, 250);

    // Occasional high harp harmonic shimmer
    const scheduleRomanticShimmer = () => {
      if (!this.isPlaying || !this.isRomanticMode || !this.ctx) return;
      const chordIdx =
        Math.floor(this.melodyStep / ROMANTIC_WALTZ_STEPS.length) % ROMANTIC_CHORDS.length;
      const chord = ROMANTIC_CHORDS[chordIdx];
      this.playKalimbaNote(chord[4] * 2, 0.055, -0.3, 0);
      this.playKalimbaNote(chord[5] * 2, 0.06, 0.3, 0.22);
      this.sparkleTimer = window.setTimeout(scheduleRomanticShimmer, 5200);
    };
    this.sparkleTimer = window.setTimeout(scheduleRomanticShimmer, 2600);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.85, now + 1.4);
    return true;
  }

  public stop() {
    this.isPlaying = false;
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.6);

    window.setTimeout(() => {
      if (!this.isPlaying) {
        this.stopAmbientLayers();
      }
    }, 650);
  }

  public setUniverse(slug: FlowerSlug) {
    this.currentSlug = slug;
    if (!this.ctx || !this.isPlaying || this.padOscs.length === 0) return;
    const scale = UNIVERSE_SCALES[slug];
    const now = this.ctx.currentTime;
    this.padOscs.forEach((osc, idx) => {
      const targetFreq = scale.pad[idx % scale.pad.length];
      osc.frequency.cancelScheduledValues(now);
      osc.frequency.linearRampToValueAtTime(targetFreq, now + 1.4);
    });
  }

  public playPetalStorm(slug: FlowerSlug) {
    if (!this.ctx || !this.mixBus || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Airy sunlit petal sweep
    const noiseBuffer = this.createPinkNoiseBuffer(ctx, 1.35);
    const gust = ctx.createBufferSource();
    gust.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(640, now + 1.25);

    const gustGain = ctx.createGain();
    gustGain.gain.setValueAtTime(0.0001, now);
    gustGain.gain.linearRampToValueAtTime(0.24, now + 0.35);
    gustGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);

    gust.connect(filter);
    filter.connect(gustGain);
    gustGain.connect(this.mixBus);
    gust.start(now);
    gust.stop(now + 1.35);

    // Cheerful ascending flutter of 4 garden chimes
    const scale = UNIVERSE_SCALES[slug];
    [0, 2, 3, 5].forEach((idx, i) => {
      const freq = scale.melody[idx % scale.melody.length] * (i >= 2 ? 2 : 1);
      this.playKalimbaNote(freq, 0.11, (i - 1.5) * 0.3, 0.35 + i * 0.11);
    });
  }

  public playStemAdd(slug: FlowerSlug) {
    if (!this.ctx || !this.mixBus || !this.isPlaying) return;
    const scale = UNIVERSE_SCALES[slug];
    const idx = Math.floor(Math.random() * (scale.melody.length - 1));
    // Crisp cheerful double-note pop on landing
    this.playKalimbaNote(scale.melody[idx], 0.13, -0.15, 0.45);
    this.playKalimbaNote(scale.melody[idx + 1] * 2, 0.09, 0.15, 0.56);
  }

  public playGiftWrap(slug: FlowerSlug) {
    if (!this.ctx || !this.mixBus || !this.isPlaying) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Gentle crisp linen paper fold
    const paperNoise = this.createPinkNoiseBuffer(ctx, 0.85);
    const src = ctx.createBufferSource();
    src.buffer = paperNoise;

    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(1100, now + 0.25);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now + 0.25);
    g.gain.linearRampToValueAtTime(0.14, now + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.mixBus);
    src.start(now + 0.25);
    src.stop(now + 1.0);

    // Joyful 4-note music-box flourish as "Wrapped with love." appears
    const scale = UNIVERSE_SCALES[slug];
    [0, 1, 2, 4].forEach((idx, i) => {
      const freq = scale.melody[idx % scale.melody.length] * (i === 3 ? 2 : 1);
      this.playKalimbaNote(freq, 0.12, (i - 1.5) * 0.22, 1.05 + i * 0.13);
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
    this.mixBus = null;
  }
}

export const soundscape = new BotanicalSoundscape();
