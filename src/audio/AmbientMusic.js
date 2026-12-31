// Composição ambiente generativa em Web Audio API (Piano Feltro + Pad de Cordas + Reverb de Sala)
// Licença própria do projeto (100% livre de direitos autorais externos).

const NOTE_FREQ = {
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// Progressão cinematográfica emotiva (estilo piano minimalista: Fmaj9 -> C/E -> Dm9 -> Bbmaj7)
const PROGRESSION = [
  {
    pad: ['F3', 'A3', 'C4', 'E4'],
    melody: [
      { note: 'F4', beat: 0, vel: 0.55 },
      { note: 'C5', beat: 0.75, vel: 0.62 },
      { note: 'A4', beat: 1.5, vel: 0.5 },
      { note: 'G4', beat: 2.25, vel: 0.68 },
      { note: 'A4', beat: 3.0, vel: 0.54 },
      { note: 'C5', beat: 3.5, vel: 0.48 },
    ],
  },
  {
    pad: ['E3', 'G3', 'C4', 'E4'],
    melody: [
      { note: 'E4', beat: 0, vel: 0.52 },
      { note: 'G4', beat: 0.75, vel: 0.58 },
      { note: 'C5', beat: 1.5, vel: 0.66 },
      { note: 'E5', beat: 2.25, vel: 0.72 },
      { note: 'D5', beat: 3.25, vel: 0.56 },
    ],
  },
  {
    pad: ['D3', 'A3', 'D4', 'F4'],
    melody: [
      { note: 'D4', beat: 0, vel: 0.56 },
      { note: 'A4', beat: 0.75, vel: 0.6 },
      { note: 'F5', beat: 1.5, vel: 0.7 },
      { note: 'E5', beat: 2.5, vel: 0.62 },
      { note: 'C5', beat: 3.25, vel: 0.52 },
    ],
  },
  {
    pad: ['Bb2', 'F3', 'Bb3', 'D4'],
    melody: [
      { note: 'Bb3', beat: 0, vel: 0.54 },
      { note: 'F4', beat: 0.75, vel: 0.58 },
      { note: 'D5', beat: 1.5, vel: 0.68 },
      { note: 'C5', beat: 2.5, vel: 0.6 },
      { note: 'A4', beat: 3.25, vel: 0.5 },
    ],
  },
];

export class AmbientMusic {
  constructor({ onStateChange } = {}) {
    this.ctx = null;
    this.masterGain = null;
    this.dryGain = null;
    this.wetGain = null;
    this.convolver = null;

    this.enabled = true; // preferência do usuário
    this.playing = false;
    this.ducked = false;
    this.barIndex = 0;
    this.timerId = null;
    this.onStateChange = onStateChange;

    this.beatSec = 60 / 66; // 66 BPM — calmo, íntimo e contemplativo
    this.barSec = this.beatSec * 4;
    this.noiseBuffer = null;
  }

  _getNoiseBuffer() {
    if (!this.ctx) return null;
    if (this.noiseBuffer) return this.noiseBuffer;
    const rate = this.ctx.sampleRate;
    const len = Math.floor(rate * 0.6);
    const buf = this.ctx.createBuffer(1, len, rate);
    const data = buf.getChannelData(0);
    // Ruído rosa suave (textura orgânica de fibra de papel, sem chiado digital áspero)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  // Som tátil realista de folha de papel couché/algodão sendo virada
  playPageTurn() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx.state !== 'running') return;

    const noiseBuf = this._getNoiseBuffer();
    if (!noiseBuf) return;

    const now = this.ctx.currentTime + 0.005;
    const jitter = 0.92 + Math.random() * 0.16;

    // 1) Fricção suave da folha deslizando no ar (varredura de filtro)
    const src = this.ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.setValueAtTime(jitter, now);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.setValueAtTime(0.85, now);
    bp.frequency.setValueAtTime(1350 * jitter, now);
    bp.frequency.exponentialRampToValueAtTime(460 * jitter, now + 0.24);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.07, now + 0.14);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.27);

    src.connect(bp);
    bp.connect(lp);
    lp.connect(env);
    env.connect(this.ctx.destination);

    src.start(now);
    src.stop(now + 0.29);
  }

  // Som mais encorpado de capa dura abrindo/fechando + primeira folha acomodando
  playBookOpen() {
    if (!this.enabled) return;
    this._initContext();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime + 0.005;

    // Corpo grave sutil da capa dura
    const thump = this.ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(125, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.11);

    const thumpEnv = this.ctx.createGain();
    thumpEnv.gain.setValueAtTime(0.0001, now);
    thumpEnv.gain.linearRampToValueAtTime(0.11, now + 0.012);
    thumpEnv.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    thump.connect(thumpEnv);
    thumpEnv.connect(this.ctx.destination);
    thump.start(now);
    thump.stop(now + 0.14);

    // Folha acomodando logo após a capa abrir
    this.playPageTurn();
  }

  _initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    this.dryGain = this.ctx.createGain();
    this.dryGain.gain.value = 0.55;
    this.dryGain.connect(this.masterGain);

    this.wetGain = this.ctx.createGain();
    this.wetGain.gain.value = 0.65;
    this.convolver = this.ctx.createConvolver();
    this.convolver.buffer = this._createReverbImpulse(3.2, 2.4);
    this.convolver.connect(this.wetGain);
    this.wetGain.connect(this.masterGain);
  }

  _createReverbImpulse(durationSec, decay) {
    const rate = this.ctx.sampleRate;
    const length = Math.floor(rate * durationSec);
    const impulse = this.ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        // Ruído suavizado (low-pass simples) para cauda aveludada sem brilho metálico
        const white = Math.random() * 2 - 1;
        prev = prev * 0.72 + white * 0.28;
        data[i] = prev * env;
      }
    }
    return impulse;
  }

  _playFeltPianoNote(freq, startTime, velocity = 0.6) {
    if (!this.ctx || !freq) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1250 + velocity * 550, startTime);
    filter.frequency.exponentialRampToValueAtTime(380, startTime + 2.8);

    const env = this.ctx.createGain();
    const peak = 0.11 * velocity;
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peak, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 3.4);

    // Fundamental + 2º harmônico suave para timbre de piano feltro
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.14;

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);

    filter.connect(env);
    env.connect(this.dryGain);
    env.connect(this.convolver);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + 3.5);
    osc2.stop(startTime + 3.5);
  }

  _playWarmPad(noteNames, startTime, duration) {
    if (!this.ctx) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, startTime);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.038, startTime + 1.4);
    env.gain.setValueAtTime(0.038, startTime + duration - 1.2);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration + 0.6);

    filter.connect(env);
    env.connect(this.dryGain);
    env.connect(this.convolver);

    noteNames.forEach((n, idx) => {
      const freq = NOTE_FREQ[n];
      if (!freq) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 4, startTime);
      osc.connect(filter);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.7);
    });
  }

  _scheduleNextBar() {
    if (!this.playing || !this.ctx) return;
    const bar = PROGRESSION[this.barIndex % PROGRESSION.length];
    const now = this.ctx.currentTime + 0.06;

    this._playWarmPad(bar.pad, now, this.barSec);
    bar.melody.forEach((m) => {
      const freq = NOTE_FREQ[m.note];
      this._playFeltPianoNote(freq, now + m.beat * this.beatSec, m.vel);
    });

    this.barIndex += 1;
    this.timerId = window.setTimeout(() => this._scheduleNextBar(), this.barSec * 1000);
  }

  async tryStart() {
    if (!this.enabled) return false;
    this._initContext();
    if (!this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }
    if (this.ctx.state !== 'running') return false;

    if (!this.playing) {
      this.playing = true;
      const targetVol = this.ducked ? 0.0001 : 0.75;
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(targetVol, this.ctx.currentTime + 1.8);
      this._scheduleNextBar();
      this.onStateChange?.(true);
    }
    return true;
  }

  stop() {
    this.playing = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    }
    this.onStateChange?.(false);
  }

  toggle() {
    if (this.playing && this.enabled) {
      this.enabled = false;
      this.stop();
    } else {
      this.enabled = true;
      this.tryStart();
    }
    return this.enabled;
  }

  setDucked(shouldDuck) {
    this.ducked = Boolean(shouldDuck);
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(this.ducked ? 0.0001 : 0.75, now + 0.6);
  }
}
