/**
 * ChristFire Studio-Grade Procedural WebAudio Synthesizer Engine
 * Features Master Dynamics Compressor, Stereo Cathedral Hall Reverb Bus,
 * Percussive Cyber-Cathedral Soundtrack, and Multi-Layered Combat SFX.
 * 100% Procedural Web Audio API — Zero external audio files or bandwidth required.
 * © 2026 Vann Family Ventures LLC.
 */

export type MusicMode = 'off' | 'lobby' | 'battle' | 'phase2';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbSendGain: GainNode | null = null;
  private dryBus: GainNode | null = null;

  private soundEnabled: boolean = true;
  private musicEnabled: boolean = true;
  private volume: number = 0.72;
  private musicMode: MusicMode = 'off';
  private musicTimer: number | null = null;
  private musicStep: number = 0;
  private lastHoverAt: number = 0;

  private initCtx(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.setupMasterChain(this.ctx);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private setupMasterChain(a: AudioContext) {
    try {
      const compressor = a.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, a.currentTime);
      compressor.knee.setValueAtTime(18, a.currentTime);
      compressor.ratio.setValueAtTime(4.5, a.currentTime);
      compressor.attack.setValueAtTime(0.004, a.currentTime);
      compressor.release.setValueAtTime(0.16, a.currentTime);

      const masterGain = a.createGain();
      masterGain.gain.setValueAtTime(this.volume, a.currentTime);

      const dryBus = a.createGain();
      dryBus.gain.setValueAtTime(0.92, a.currentTime);

      const reverbSend = a.createGain();
      reverbSend.gain.setValueAtTime(0.28, a.currentTime);

      const convolver = a.createConvolver();
      convolver.buffer = this.createCathedralImpulse(a, 1.35, 2.6);

      const reverbFilter = a.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.setValueAtTime(3400, a.currentTime);

      dryBus.connect(compressor);
      reverbSend.connect(convolver);
      convolver.connect(reverbFilter);
      reverbFilter.connect(compressor);

      compressor.connect(masterGain);
      masterGain.connect(a.destination);

      this.compressor = compressor;
      this.masterGain = masterGain;
      this.dryBus = dryBus;
      this.reverbNode = convolver;
      this.reverbSendGain = reverbSend;
    } catch {
      // Fallback safely if WebAudio nodes are partially unsupported
    }
  }

  private createCathedralImpulse(a: AudioContext, durationSec: number, decay: number): AudioBuffer {
    const rate = a.sampleRate;
    const length = Math.max(1, Math.floor(rate * durationSec));
    const impulse = a.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay);
        // Subtle early reflection bloom + warm decaying tail
        const early = i < rate * 0.03 ? 0.55 : 1.0;
        data[i] = (Math.random() * 2 - 1) * env * early;
      }
    }
    return impulse;
  }

  private getOutputNode(a: AudioContext, useReverb: boolean = false): AudioNode {
    if (useReverb && this.reverbSendGain && this.dryBus) {
      return this.dryBus;
    }
    return this.dryBus || this.compressor || a.destination;
  }

  private connectWithReverb(
    a: AudioContext,
    source: AudioNode,
    reverbAmt: number = 0,
    pan: number = 0
  ) {
    let routed: AudioNode = source;
    if (pan !== 0 && typeof a.createStereoPanner === 'function') {
      const panner = a.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), a.currentTime);
      source.connect(panner);
      routed = panner;
    }
    const dry = this.getOutputNode(a);
    routed.connect(dry);
    if (reverbAmt > 0 && this.reverbSendGain) {
      const send = a.createGain();
      send.gain.setValueAtTime(reverbAmt, a.currentTime);
      routed.connect(send);
      send.connect(this.reverbSendGain);
    }
  }

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopMusicLoop();
    } else if (this.musicEnabled && this.musicMode !== 'off') {
      this.startMusicLoop();
    }
  }

  public isSoundEnabled(): boolean {
    return this.soundEnabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusicLoop();
    } else if (this.soundEnabled && this.musicMode !== 'off') {
      this.startMusicLoop();
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setMusicMode(mode: MusicMode) {
    if (this.musicMode === mode && this.musicTimer !== null) return;
    this.musicMode = mode;
    this.musicStep = 0;
    this.stopMusicLoop();
    if (mode !== 'off' && this.soundEnabled && this.musicEnabled) {
      this.startMusicLoop();
    }
  }

  public stopMusic() {
    this.musicMode = 'off';
    this.stopMusicLoop();
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  // ==================== PROCEDURAL PERCUSSION (KICK / SNARE / HI-HAT) ====================
  private playKick(gainAmt: number = 0.2) {
    if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const a = this.ctx;
      const now = a.currentTime;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

      gain.gain.setValueAtTime(Math.max(0.001, gainAmt), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      this.connectWithReverb(a, gain, 0.08);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch {
      // guarded
    }
  }

  private playSnare(gainAmt: number = 0.11) {
    if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const a = this.ctx;
      const now = a.currentTime;
      const len = Math.floor(a.sampleRate * 0.14);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.8);
      }
      const src = a.createBufferSource();
      src.buffer = buf;

      const bp = a.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850, now);
      bp.Q.setValueAtTime(0.9, now);

      const gain = a.createGain();
      gain.gain.setValueAtTime(Math.max(0.001, gainAmt), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      src.connect(bp);
      bp.connect(gain);
      this.connectWithReverb(a, gain, 0.25);
      src.start(now);

      // Tight snare body tone
      const body = a.createOscillator();
      const bodyGain = a.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(195, now);
      body.frequency.exponentialRampToValueAtTime(110, now + 0.07);
      bodyGain.gain.setValueAtTime(gainAmt * 0.55, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      body.connect(bodyGain);
      this.connectWithReverb(a, bodyGain, 0.12);
      body.start(now);
      body.stop(now + 0.1);
    } catch {
      // guarded
    }
  }

  private playHiHat(gainAmt: number = 0.045, open: boolean = false) {
    if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const a = this.ctx;
      const now = a.currentTime;
      const dur = open ? 0.14 : 0.05;
      const len = Math.floor(a.sampleRate * dur);
      const buf = a.createBuffer(1, len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = a.createBufferSource();
      src.buffer = buf;

      const hp = a.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(6800, now);

      const gain = a.createGain();
      gain.gain.setValueAtTime(Math.max(0.0005, gainAmt), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(hp);
      hp.connect(gain);
      this.connectWithReverb(a, gain, 0.1);
      src.start(now);
    } catch {
      // guarded
    }
  }

  private playMusicVoice(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainAmt: number,
    filterHz: number,
    reverbAmt: number = 0.25
  ) {
    if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const a = this.ctx;
      const now = a.currentTime;
      const osc = a.createOscillator();
      const filter = a.createBiquadFilter();
      const gain = a.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterHz * 1.35, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterHz * 0.65), now + duration);

      const target = Math.max(0.0005, gainAmt);
      gain.gain.setValueAtTime(0.0005, now);
      gain.gain.exponentialRampToValueAtTime(target, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      this.connectWithReverb(a, gain, reverbAmt);

      osc.start(now);
      osc.stop(now + duration + 0.04);
    } catch {
      // ignore if audio context unavailable
    }
  }

  private playChoirPad(notes: number[], duration: number, gainAmt: number, filterHz: number) {
    if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      const a = this.ctx;
      const now = a.currentTime;
      const filter = a.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterHz, now);
      filter.Q.setValueAtTime(1.2, now);

      const padGain = a.createGain();
      const target = Math.max(0.0004, gainAmt);
      padGain.gain.setValueAtTime(0.0004, now);
      padGain.gain.linearRampToValueAtTime(target, now + Math.min(0.45, duration * 0.3));
      padGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      filter.connect(padGain);
      this.connectWithReverb(a, padGain, 0.72);

      notes.forEach((freq, idx) => {
        const osc = a.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(idx % 2 === 0 ? -5 : 5, now);
        osc.connect(filter);
        osc.start(now);
        osc.stop(now + duration + 0.05);
      });
    } catch {
      // ignore
    }
  }

  private startMusicLoop() {
    this.stopMusicLoop();
    if (typeof window === 'undefined') return;

    const intervalMs =
      this.musicMode === 'phase2' ? 195 : this.musicMode === 'battle' ? 245 : 500;

    // D-minor sacred cyber-cathedral motifs + cathedral choir chords
    const lobbyArp = [293.66, 349.23, 440.0, 523.25, 587.33, 440.0, 349.23, 440.0];
    const lobbyBass = [73.42, 73.42, 87.31, 87.31, 65.41, 65.41, 82.41, 82.41];
    const lobbyChoir: number[][] = [
      [293.66, 349.23, 440.0], // Dm
      [261.63, 349.23, 440.0], // F
      [261.63, 329.63, 392.0], // C
      [220.0, 329.63, 440.0],  // Am
    ];

    const battleBass = [73.42, 73.42, 110.0, 73.42, 87.31, 87.31, 98.0, 82.41];
    const battleLeadA = [293.66, 0, 349.23, 440.0, 523.25, 0, 440.0, 392.0];
    const battleLeadB = [587.33, 0, 523.25, 440.0, 440.0, 349.23, 329.63, 0];
    const battleChoir: number[][] = [
      [293.66, 440.0, 587.33],
      [233.08, 349.23, 466.16],
      [261.63, 392.0, 523.25],
      [220.0, 329.63, 440.0],
    ];

    const phase2Bass = [73.42, 146.83, 73.42, 110.0, 87.31, 174.61, 82.41, 164.81];
    const phase2LeadA = [587.33, 554.37, 587.33, 698.46, 659.25, 587.33, 554.37, 440.0];
    const phase2LeadB = [698.46, 659.25, 587.33, 880.0, 783.99, 698.46, 659.25, 554.37];
    const phase2Choir: number[][] = [
      [293.66, 440.0, 554.37, 698.46],
      [220.0, 329.63, 440.0, 554.37],
    ];

    this.musicTimer = window.setInterval(() => {
      if (!this.soundEnabled || !this.musicEnabled || this.volume <= 0) return;
      if (!this.ctx || this.ctx.state !== 'running') return;

      const idx = this.musicStep % 8;
      const bar = Math.floor(this.musicStep / 8) % 4;

      if (this.musicMode === 'lobby') {
        if (idx === 0 || idx === 4) {
          const chordIdx = Math.floor(this.musicStep / 4) % lobbyChoir.length;
          this.playChoirPad(lobbyChoir[chordIdx], 2.2, 0.042, 820);
        }
        if (idx % 2 === 0) {
          this.playMusicVoice(lobbyBass[idx], 1.1, 'triangle', 0.055, 340, 0.35);
        }
        this.playMusicVoice(lobbyArp[idx], 0.7, 'sine', 0.036, 1300, 0.65);
      } else if (this.musicMode === 'battle') {
        // Percussive battle pulse
        if (idx === 0 || idx === 3 || idx === 6) this.playKick(0.18);
        if (idx === 2 || idx === 6) this.playSnare(0.085);
        this.playHiHat(idx % 2 === 0 ? 0.032 : 0.02, idx === 7);

        if (idx === 0) {
          this.playChoirPad(battleChoir[bar % battleChoir.length], 2.0, 0.038, 960);
        }
        this.playMusicVoice(battleBass[idx], 0.24, 'sawtooth', 0.055, 480, 0.14);
        const leadSeq = bar % 2 === 0 ? battleLeadA : battleLeadB;
        const lead = leadSeq[idx];
        if (lead > 0) {
          this.playMusicVoice(lead, 0.3, 'triangle', 0.044, 1650, 0.48);
        }
      } else if (this.musicMode === 'phase2') {
        // High-octane Enraged Boss rhythm
        if (idx === 0 || idx === 2 || idx === 5) this.playKick(0.22);
        if (idx === 4 || idx === 7) this.playSnare(0.11);
        this.playHiHat(idx % 2 === 0 ? 0.042 : 0.028, idx === 3 || idx === 7);

        if (idx === 0) {
          this.playChoirPad(phase2Choir[bar % phase2Choir.length], 1.55, 0.048, 1250);
        }
        this.playMusicVoice(phase2Bass[idx], 0.19, 'sawtooth', 0.064, 680, 0.15);
        const leadSeq = bar % 2 === 0 ? phase2LeadA : phase2LeadB;
        this.playMusicVoice(leadSeq[idx], 0.22, 'sawtooth', 0.038, 2100, 0.45);
      }
      this.musicStep = (this.musicStep + 1) % 64;
    }, intervalMs);
  }

  public tone(
    freq: number,
    duration: number = 0.2,
    type: OscillatorType = 'sine',
    volMultiplier: number = 0.25,
    delay: number = 0,
    reverbAmt: number = 0.22,
    pan: number = 0
  ) {
    if (!this.soundEnabled || this.volume <= 0) return;
    try {
      const a = this.initCtx();
      const osc = a.createOscillator();
      const gain = a.createGain();
      const start = a.currentTime + delay;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);

      const targetGain = Math.max(0.001, volMultiplier);
      gain.gain.setValueAtTime(0.0008, start);
      gain.gain.exponentialRampToValueAtTime(targetGain, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      this.connectWithReverb(a, gain, reverbAmt, pan);

      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch {
      // AudioContext might be blocked until user gesture
    }
  }

  private pitchSweep(
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volMultiplier: number = 0.28,
    delay: number = 0,
    reverbAmt: number = 0.25,
    pan: number = 0
  ) {
    if (!this.soundEnabled || this.volume <= 0) return;
    try {
      const a = this.initCtx();
      const osc = a.createOscillator();
      const gain = a.createGain();
      const start = a.currentTime + delay;

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, startFreq), start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volMultiplier), start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      this.connectWithReverb(a, gain, reverbAmt, pan);

      osc.start(start);
      osc.stop(start + duration + 0.05);
    } catch {
      // guarded
    }
  }

  public noise(
    duration: number = 0.2,
    volMultiplier: number = 0.2,
    isHigh: boolean = false,
    delay: number = 0,
    reverbAmt: number = 0.25,
    pan: number = 0
  ) {
    if (!this.soundEnabled || this.volume <= 0) return;
    try {
      const a = this.initCtx();
      const start = a.currentTime + delay;
      const bufferSize = Math.max(1, Math.floor(a.sampleRate * duration));
      const buffer = a.createBuffer(1, bufferSize, a.sampleRate);
      const data = buffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (isHigh ? Math.pow(1 - i / bufferSize, 0.7) : 1 - i / bufferSize);
      }

      const noiseSource = a.createBufferSource();
      noiseSource.buffer = buffer;

      const filter = a.createBiquadFilter();
      filter.type = isHigh ? 'highpass' : 'lowpass';
      filter.frequency.setValueAtTime(isHigh ? 2600 : 520, start);

      const gain = a.createGain();
      gain.gain.setValueAtTime(Math.max(0.001, volMultiplier), start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      noiseSource.connect(filter);
      filter.connect(gain);
      this.connectWithReverb(a, gain, reverbAmt, pan);

      noiseSource.start(start);
    } catch {
      // AudioContext guarded
    }
  }

  // ==================== COMMERCIAL COMBAT & UI SOUND PRESETS ====================

  public click() {
    this.tone(920, 0.045, 'triangle', 0.1, 0, 0.15);
    this.tone(1380, 0.035, 'sine', 0.06, 0.012, 0.18);
  }

  public cardHover() {
    const now = performance.now();
    if (now - this.lastHoverAt < 65) return;
    this.lastHoverAt = now;
    this.tone(1180, 0.032, 'sine', 0.038, 0, 0.2);
  }

  public cardLaunch() {
    // Spatial left-to-right holy projectile launch sweep
    this.pitchSweep(260, 980, 0.22, 'triangle', 0.19, 0, 0.35, -0.45);
    this.noise(0.18, 0.15, true, 0.02, 0.3, -0.2);
    this.tone(660, 0.18, 'sine', 0.12, 0.05, 0.4, 0.25);
  }

  public strike() {
    // Sub punch + crisp impact snap + filtered body thump
    this.pitchSweep(150, 44, 0.24, 'sine', 0.52, 0, 0.15);
    this.noise(0.16, 0.34, false, 0, 0.2);
    this.tone(320, 0.09, 'triangle', 0.18, 0.01, 0.22);
  }

  public comboStrike(comboCount: number = 1) {
    // Escalating pentatonic resonance chime that climbs with combo streak!
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
    const idx = Math.min(pentatonic.length - 1, Math.max(0, comboCount - 1));
    const freq = pentatonic[idx];
    this.tone(freq, 0.28, 'triangle', 0.16, 0.02, 0.55);
    this.tone(freq * 1.5, 0.22, 'sine', 0.09, 0.06, 0.6);
  }

  public critImpact() {
    // Metallic cathedral blade ring + seismic sub drop + radiant chord sparkle
    this.pitchSweep(180, 38, 0.34, 'sine', 0.6, 0, 0.2);
    this.noise(0.24, 0.38, true, 0, 0.38);
    this.tone(1567.98, 0.42, 'triangle', 0.22, 0.01, 0.65);
    this.tone(2093.0, 0.38, 'sine', 0.18, 0.045, 0.7);
    this.tone(2637.02, 0.32, 'sine', 0.12, 0.09, 0.72);
  }

  public guardBreak() {
    // Massive Guard-Break war horn + crystal shatter + 46Hz seismic bass slam
    this.pitchSweep(110, 46, 0.55, 'sine', 0.68, 0, 0.25);
    this.noise(0.45, 0.44, true, 0, 0.45);
    this.tone(220, 0.55, 'sawtooth', 0.2, 0.02, 0.5);
    this.tone(329.63, 0.55, 'sawtooth', 0.17, 0.04, 0.55);
    this.tone(440, 0.62, 'triangle', 0.22, 0.06, 0.65);
    this.tone(1760, 0.35, 'sine', 0.16, 0.08, 0.7);
    this.tone(2349.32, 0.32, 'sine', 0.14, 0.13, 0.72);
  }

  public feverSurge() {
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((f, i) => {
      this.tone(f, 0.38, 'triangle', 0.18, i * 0.055, 0.65);
    });
    this.pitchSweep(110, 220, 0.32, 'sine', 0.25, 0, 0.4);
  }

  public phase2Roar() {
    this.noise(0.65, 0.35, false, 0, 0.4);
    this.pitchSweep(98, 42, 0.78, 'sawtooth', 0.28, 0, 0.45);
    this.pitchSweep(196, 138.59, 0.68, 'sawtooth', 0.18, 0.08, 0.55);
    this.tone(293.66, 0.55, 'triangle', 0.15, 0.16, 0.6);
  }

  public verse(verseCount: number = 0) {
    const boost = 1 + (verseCount % 10) * 0.05;
    const chords = [523.25, 659.25, 783.99, 1046.5];
    chords.forEach((freq, idx) => {
      this.tone(freq * boost, 0.52, 'sine', 0.18, idx * 0.065, 0.65);
    });
    this.tone(261.63 * boost, 0.55, 'triangle', 0.14, 0, 0.5);
  }

  public shatter() {
    this.noise(0.45, 0.42, true, 0, 0.45);
    this.tone(1850, 0.35, 'sine', 0.2, 0, 0.6);
    this.tone(2480, 0.28, 'triangle', 0.16, 0.04, 0.65);
    this.tone(3120, 0.22, 'sine', 0.12, 0.08, 0.65);
    this.pitchSweep(130, 48, 0.38, 'sine', 0.54, 0.01, 0.2);
  }

  public thunder() {
    this.noise(0.62, 0.48, false, 0, 0.45);
    this.noise(0.18, 0.26, true, 0, 0.35);
    this.pitchSweep(130, 44, 0.65, 'sawtooth', 0.36, 0, 0.35);
    this.tone(110, 0.45, 'triangle', 0.26, 0.04, 0.4);
  }

  public shield() {
    this.tone(587.33, 0.42, 'sine', 0.18, 0, 0.55);
    this.tone(880.0, 0.42, 'triangle', 0.15, 0.035, 0.6);
    this.tone(1174.66, 0.38, 'sine', 0.11, 0.07, 0.65);
    this.tone(293.66, 0.5, 'triangle', 0.14, 0.02, 0.45);
  }

  public crown() {
    // Majestic VannDiamond Crown brass + harp arpeggio + divine seismic bass
    const royalNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    royalNotes.forEach((f, i) => {
      this.tone(f, 0.65, 'triangle', 0.22, i * 0.075, 0.72);
    });
    this.pitchSweep(110, 52, 0.85, 'sine', 0.55, 0.12, 0.3);
    this.noise(0.38, 0.22, true, 0.08, 0.55);
  }

  public hurt() {
    this.pitchSweep(155, 72, 0.28, 'sawtooth', 0.26, 0, 0.22);
    this.tone(88, 0.3, 'sine', 0.3, 0.03, 0.18);
  }

  public pray() {
    // Sacred cathedral bell with metallic overtone
    this.tone(1174.66, 0.95, 'sine', 0.22, 0, 0.8);
    this.tone(587.33, 1.05, 'triangle', 0.18, 0.025, 0.75);
    this.tone(293.66, 1.25, 'sine', 0.16, 0.05, 0.7);
    this.tone(2349.32, 0.45, 'sine', 0.08, 0.01, 0.82);
  }

  public victory() {
    // Triumphant brass & cathedral choir fanfare
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    fanfare.forEach((f, i) => {
      this.tone(f, 0.55, 'triangle', 0.24, i * 0.095, 0.68);
    });
    this.tone(261.63, 1.1, 'sawtooth', 0.14, 0.45, 0.55);
    this.tone(523.25, 1.1, 'triangle', 0.22, 0.46, 0.65);
    this.tone(783.99, 1.1, 'triangle', 0.2, 0.48, 0.7);
    this.tone(1046.5, 1.2, 'sine', 0.3, 0.5, 0.78);
  }

  public defeat() {
    // Solemn descending cathedral organ cadence
    const notes = [440.0, 392.0, 349.23, 293.66];
    notes.forEach((f, i) => {
      this.tone(f, 0.7, 'triangle', 0.18, i * 0.18, 0.72);
    });
    this.tone(146.83, 1.25, 'sine', 0.26, 0.52, 0.6);
  }

  public powerUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      this.tone(f, 0.36, 'triangle', 0.2, i * 0.06, 0.55);
    });
  }

  public dodgePerfect() {
    // Crystalline parry clang + ascending golden chime
    this.tone(1046.5, 0.18, 'triangle', 0.28, 0, 0.55);
    this.tone(1318.5, 0.26, 'sine', 0.3, 0.06, 0.65);
    this.tone(1567.98, 0.34, 'sine', 0.26, 0.12, 0.72);
    this.tone(2093.0, 0.28, 'sine', 0.15, 0.18, 0.72);
    this.noise(0.08, 0.18, true, 0, 0.35);
  }

  public dodgeGood() {
    this.tone(659.25, 0.2, 'triangle', 0.22, 0, 0.4);
    this.tone(880.0, 0.26, 'sine', 0.22, 0.065, 0.48);
  }

  public dodgeMiss() {
    this.pitchSweep(120, 58, 0.32, 'sawtooth', 0.3, 0, 0.2);
    this.noise(0.22, 0.28, false, 0, 0.22);
  }

  public qteAlert() {
    this.tone(880, 0.09, 'triangle', 0.14, 0, 0.3);
    this.tone(1318.5, 0.12, 'sine', 0.14, 0.07, 0.45);
  }

  public bossWarning() {
    // Sub-bass cinematic boom + twin alert klaxon pulses + resonant dark reveal chord
    this.noise(0.55, 0.3, false, 0, 0.35);
    this.pitchSweep(92, 46, 0.72, 'sine', 0.52, 0, 0.25);
    this.tone(330, 0.14, 'sawtooth', 0.13, 0.05, 0.35);
    this.tone(440, 0.16, 'triangle', 0.15, 0.16, 0.4);
    this.tone(330, 0.14, 'sawtooth', 0.13, 0.36, 0.35);
    this.tone(440, 0.18, 'triangle', 0.16, 0.48, 0.4);
    // Portrait lock-in dark fifth impact
    this.tone(110, 0.9, 'sawtooth', 0.22, 0.62, 0.55);
    this.tone(164.81, 0.9, 'triangle', 0.2, 0.64, 0.6);
    this.tone(329.63, 0.72, 'sine', 0.14, 0.66, 0.7);
  }

  // ==================== SIGNATURE SACRED WEAPON & FIGHT-SCENE ABILITY SFX ====================

  public swordSlash() {
    // Ringing steel draw + razor air-cut sweep + resonant golden impact
    this.pitchSweep(2400, 620, 0.16, 'sawtooth', 0.18, 0, 0.42);
    this.noise(0.14, 0.3, true, 0, 0.35);
    this.pitchSweep(170, 48, 0.26, 'sine', 0.55, 0.05, 0.2);
    this.tone(1318.5, 0.35, 'triangle', 0.16, 0.04, 0.62);
    this.tone(1975.5, 0.28, 'sine', 0.12, 0.07, 0.68);
  }

  public jerichoHorn() {
    // Monumental ancient brass war-trumpet fifths echoing through stone vault + wall collapse sub-rumble
    this.tone(146.83, 0.78, 'sawtooth', 0.24, 0, 0.58);
    this.tone(220.0, 0.75, 'sawtooth', 0.2, 0.025, 0.62);
    this.tone(293.66, 0.72, 'triangle', 0.22, 0.05, 0.68);
    this.tone(440.0, 0.65, 'sawtooth', 0.14, 0.08, 0.72);
    this.noise(0.55, 0.36, false, 0.14, 0.45);
    this.pitchSweep(96, 36, 0.6, 'sine', 0.62, 0.12, 0.25);
  }

  public slingShot() {
    // Taut leather whip crack + whistling projectile + precision crystal crit snap
    this.pitchSweep(380, 1480, 0.14, 'triangle', 0.2, 0, 0.32);
    this.noise(0.08, 0.28, true, 0.09, 0.3);
    this.pitchSweep(210, 52, 0.22, 'sine', 0.52, 0.12, 0.2);
    this.tone(2093.0, 0.28, 'sine', 0.18, 0.13, 0.65);
  }

  public tidalSurge() {
    // Sweeping parted-sea ocean swell + crystalline water harp restoration cascade
    this.noise(0.65, 0.28, false, 0, 0.55);
    this.noise(0.45, 0.18, true, 0.08, 0.62);
    const waterHarp = [523.25, 587.33, 659.25, 783.99, 1046.5, 1174.66];
    waterHarp.forEach((f, i) => {
      this.tone(f, 0.46, 'sine', 0.14, 0.05 + i * 0.055, 0.74);
    });
  }

  public chariotInferno() {
    // Roaring whirlwind flame ignition + triumphant blazing fifths + ember crackle
    this.noise(0.58, 0.38, false, 0, 0.42);
    this.noise(0.32, 0.22, true, 0.08, 0.5);
    this.pitchSweep(88, 176, 0.36, 'sawtooth', 0.24, 0, 0.45);
    this.tone(293.66, 0.55, 'sawtooth', 0.18, 0.06, 0.55);
    this.tone(440.0, 0.55, 'triangle', 0.2, 0.1, 0.62);
    this.tone(587.33, 0.6, 'triangle', 0.2, 0.15, 0.7);
  }

  public thornBastion() {
    // Heavy forged golden shield slam + shimmering radiant thorn-aura chime
    this.pitchSweep(140, 46, 0.32, 'sine', 0.56, 0, 0.25);
    this.tone(440.0, 0.45, 'triangle', 0.2, 0.02, 0.55);
    this.tone(659.25, 0.48, 'sine', 0.18, 0.06, 0.65);
    this.tone(987.77, 0.44, 'sine', 0.14, 0.11, 0.7);
    this.tone(1479.98, 0.38, 'sine', 0.1, 0.16, 0.75);
  }

  public weakpointBreak() {
    // High-precision weakpoint exploit shatter chime
    this.tone(1174.66, 0.16, 'triangle', 0.22, 0, 0.5);
    this.tone(1760.0, 0.24, 'sine', 0.24, 0.045, 0.68);
    this.tone(2349.32, 0.32, 'sine', 0.2, 0.09, 0.74);
    this.noise(0.16, 0.24, true, 0.04, 0.45);
  }

  public tacticalFocus() {
    // Focused cyber-cathedral scanner lock chord
    this.pitchSweep(320, 960, 0.2, 'sine', 0.16, 0, 0.45);
    this.tone(783.99, 0.28, 'triangle', 0.16, 0.06, 0.58);
    this.tone(1174.66, 0.32, 'sine', 0.14, 0.11, 0.65);
  }

  public extraAction() {
    // Exhilarating ascending crystalline chord for BONUS ACTION ("ACT AGAIN!")
    const notes = [659.25, 880.0, 1174.66, 1567.98, 2093.0];
    notes.forEach((f, i) => {
      this.tone(f, 0.34, 'triangle', 0.2, i * 0.048, 0.72);
    });
    this.pitchSweep(220, 440, 0.26, 'sine', 0.24, 0, 0.5);
  }

  public tagInAssist() {
    // Heroic Fellowship Tag-In brass arrival + cyan-gold portal whoosh
    this.noise(0.28, 0.22, true, 0, 0.5);
    this.pitchSweep(180, 740, 0.22, 'triangle', 0.2, 0, 0.45);
    this.tone(293.66, 0.48, 'sawtooth', 0.16, 0.04, 0.55);
    this.tone(440.0, 0.48, 'triangle', 0.22, 0.07, 0.62);
    this.tone(587.33, 0.52, 'triangle', 0.22, 0.1, 0.7);
    this.tone(880.0, 0.45, 'sine', 0.16, 0.14, 0.72);
  }

  public cataclysmInterrupt() {
    // Massive counter-shatter shockwave canceling Boss Cataclysm
    this.pitchSweep(140, 38, 0.5, 'sine', 0.7, 0, 0.25);
    this.noise(0.42, 0.45, true, 0, 0.48);
    this.tone(1318.5, 0.4, 'triangle', 0.24, 0.02, 0.68);
    this.tone(1760.0, 0.38, 'sine', 0.22, 0.06, 0.74);
    this.tone(2637.02, 0.34, 'sine', 0.18, 0.11, 0.78);
  }

  public contractComplete() {
    // Golden cathedral chime arpeggio for completing a mid-battle Tactical Contract
    const boon = [587.33, 739.99, 880.0, 1174.66, 1760.0];
    boon.forEach((f, i) => {
      this.tone(f, 0.42, 'sine', 0.19, i * 0.055, 0.75, (i - 2) * 0.22);
    });
  }

  public shieldBreak3D() {
    // Spatial right-side crystalline Gloom Shield shatter + resonant cathedral sub-boom
    this.noise(0.46, 0.45, true, 0, 0.55, 0.42);
    this.pitchSweep(145, 42, 0.44, 'sine', 0.62, 0.01, 0.25, 0.35);
    this.tone(2217.46, 0.32, 'triangle', 0.19, 0.01, 0.72, 0.55);
    this.tone(2793.83, 0.28, 'sine', 0.15, 0.045, 0.76, 0.25);
    this.tone(3520.0, 0.24, 'sine', 0.11, 0.08, 0.78, 0.65);
  }

  public phase2RelicDrop() {
    // Radiant Sanctuary Relic Blessing descent harp fanfare
    const harp = [440.0, 554.37, 659.25, 880.0, 1108.73, 1318.51];
    harp.forEach((f, i) => {
      this.tone(f, 0.52, 'triangle', 0.17, i * 0.05, 0.78, -0.35 + i * 0.14);
    });
  }

  public stanceShift(stance: 'ASSAULT' | 'AEGIS' | 'OVERCLOCK') {
    // Distinct stereo-panned tactical stance ignition signature
    if (stance === 'ASSAULT') {
      // Aggressive solar-crimson blade unsheathe + rising fifth power chord
      this.noise(0.16, 0.22, true, 0, 0.35, -0.25);
      this.pitchSweep(220, 660, 0.16, 'sawtooth', 0.18, 0, 0.4, -0.2);
      this.tone(440.0, 0.28, 'triangle', 0.2, 0.04, 0.55, 0.2);
      this.tone(659.25, 0.32, 'sine', 0.18, 0.07, 0.65, 0.35);
    } else if (stance === 'AEGIS') {
      // Crystalline sapphire sanctuary dome lock-in
      this.pitchSweep(180, 95, 0.24, 'sine', 0.32, 0, 0.3, 0);
      this.tone(329.63, 0.42, 'triangle', 0.2, 0.02, 0.72, -0.3);
      this.tone(493.88, 0.42, 'sine', 0.18, 0.05, 0.76, 0.3);
      this.tone(987.77, 0.34, 'sine', 0.12, 0.09, 0.8, 0);
    } else {
      // High-voltage emerald-cyan kinetic overdrive whine + twin pulse
      this.pitchSweep(320, 1280, 0.22, 'triangle', 0.2, 0, 0.45, -0.35);
      this.tone(587.33, 0.24, 'sawtooth', 0.14, 0.03, 0.5, 0.35);
      this.tone(1174.66, 0.3, 'sine', 0.16, 0.08, 0.72, 0);
      this.tone(1760.0, 0.26, 'sine', 0.12, 0.12, 0.76, 0.25);
    }
  }

  public elementalReaction() {
    // Stereo dual-element plasma convergence vortex + harmonic crystalline detonation
    this.pitchSweep(190, 920, 0.24, 'triangle', 0.24, 0, 0.55, -0.5);
    this.pitchSweep(240, 1180, 0.24, 'sine', 0.22, 0.02, 0.6, 0.5);
    this.noise(0.32, 0.34, true, 0.06, 0.52, 0.25);
    this.pitchSweep(135, 38, 0.42, 'sine', 0.58, 0.08, 0.3, 0.2);
    const triad = [659.25, 987.77, 1318.51, 1975.53];
    triad.forEach((f, i) => {
      this.tone(f, 0.46, 'triangle', 0.18, 0.08 + i * 0.035, 0.78, -0.4 + i * 0.26);
    });
  }

  public omegaExecution() {
    // Apocalyptic golden-crimson judgment horn + sub-bass drop + triple lightning crack
    this.pitchSweep(155, 32, 0.72, 'sine', 0.82, 0, 0.35, 0);
    this.noise(0.58, 0.52, true, 0.02, 0.58, 0.15);
    // Brass judgment fifths
    this.tone(146.83, 0.78, 'sawtooth', 0.24, 0.02, 0.62, -0.35);
    this.tone(220.0, 0.78, 'sawtooth', 0.22, 0.04, 0.64, 0.35);
    this.tone(293.66, 0.72, 'triangle', 0.24, 0.06, 0.7, 0);
    // Triple high-voltage heavenly lightning cracks
    [0.04, 0.13, 0.22].forEach((delay, idx) => {
      this.pitchSweep(2400 - idx * 250, 420, 0.14, 'sawtooth', 0.18, delay, 0.45, (idx - 1) * 0.45);
      this.tone(1760 + idx * 440, 0.36, 'sine', 0.16, delay + 0.02, 0.8, (1 - idx) * 0.35);
    });
  }

  public laneClaim(laneIndex: 0 | 1 | 2) {
    // Stereo-panned sanctuary conduit capture chime (Left / Center / Right)
    const pan = laneIndex === 0 ? -0.48 : laneIndex === 2 ? 0.48 : 0;
    this.pitchSweep(260, 520, 0.16, 'triangle', 0.16, 0, 0.48, pan);
    this.tone(523.25, 0.32, 'triangle', 0.18, 0.03, 0.65, pan);
    this.tone(783.99, 0.36, 'sine', 0.16, 0.07, 0.72, pan);
  }

  public lanePurify(laneIndex: 0 | 1 | 2) {
    // Corrupted rift shatter + radiant purification bloom panned to lane
    const pan = laneIndex === 0 ? -0.52 : laneIndex === 2 ? 0.52 : 0;
    this.noise(0.24, 0.26, true, 0, 0.42, pan);
    this.pitchSweep(180, 980, 0.24, 'triangle', 0.2, 0.02, 0.58, pan);
    [587.33, 880.0, 1174.66, 1760.0].forEach((f, i) => {
      this.tone(f, 0.42, 'sine', 0.16, 0.04 + i * 0.035, 0.78, pan * 0.7);
    });
  }

  public dominionSurge() {
    // Full-sanctuary 3/3 Dominion golden cathedral fanfare
    this.pitchSweep(130, 44, 0.5, 'sine', 0.56, 0, 0.3, 0);
    const chord = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66];
    chord.forEach((f, i) => {
      this.tone(f, 0.68, i < 2 ? 'sawtooth' : 'triangle', i < 2 ? 0.15 : 0.19, i * 0.04, 0.82, -0.45 + i * 0.18);
    });
  }

  public reactiveTrigger() {
    // High-stakes reactive counter-trap metallic clash + lightning riposte
    this.noise(0.22, 0.36, true, 0, 0.42, -0.15);
    this.pitchSweep(1900, 320, 0.18, 'sawtooth', 0.22, 0, 0.48, -0.25);
    this.tone(1046.5, 0.32, 'triangle', 0.22, 0.02, 0.7, 0.25);
    this.tone(1567.98, 0.36, 'sine', 0.2, 0.06, 0.76, 0.4);
  }
}

export const soundEngine = new SoundEngine();
