export class AudioBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.engineOsc = null;
    this.engineGain = null;
    this.musicTimer = 0;
    this.musicStep = 0;
    this.enabled = true;
    this.started = false;
  }

  ensure() {
    if (!this.enabled) return null;
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      this.context = new AudioContext();
      this.master = this.context.createGain();
      this.master.gain.value = 0.34;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === 'suspended') this.context.resume();
    return this.context;
  }

  start() {
    const ctx = this.ensure();
    if (!ctx || this.started) return;
    this.started = true;
    this.engineOsc = ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 360;
    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineOsc.connect(filter).connect(this.engineGain).connect(this.master);
    this.engineOsc.start();
  }

  updateEngine(speedRatio, drift, boost) {
    if (!this.context || !this.engineOsc) return;
    const now = this.context.currentTime;
    const rpm = 48 + speedRatio * 112 + (boost ? 22 : 0);
    this.engineOsc.frequency.setTargetAtTime(rpm, now, 0.04);
    this.engineGain.gain.setTargetAtTime(0.018 + speedRatio * 0.04 + (drift ? 0.015 : 0), now, 0.05);
  }

  blip(frequency = 520, duration = 0.08, type = 'triangle', gain = 0.06) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(amp).connect(this.master);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  noiseHit(duration = 0.12, gain = 0.08) {
    const ctx = this.ensure();
    if (!ctx) return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const amp = ctx.createGain();
    amp.gain.value = gain;
    source.connect(amp).connect(this.master);
    source.start();
  }

  countdownTick(final = false) {
    this.blip(final ? 720 : 430, final ? 0.22 : 0.11, 'square', final ? 0.08 : 0.055);
  }

  featChime() {
    this.blip(740, 0.12, 'sine', 0.06);
    setTimeout(() => this.blip(990, 0.16, 'sine', 0.05), 90);
  }

  finishChime() {
    [523, 659, 784, 1046].forEach((freq, index) => setTimeout(() => this.blip(freq, 0.18, 'triangle', 0.065), index * 105));
  }

  updateMusic(dt, racing) {
    if (!this.context || !this.started) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    const scale = racing ? [196, 220, 262, 294, 330, 392, 440] : [147, 196, 220, 262, 330];
    const pattern = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 3, 5, 4, 2, 1, 2];
    const note = scale[pattern[this.musicStep % pattern.length] % scale.length];
    this.blip(note, 0.16, 'triangle', racing ? 0.022 : 0.016);
    if (this.musicStep % 4 === 0) this.blip(note / 2, 0.28, 'sine', 0.018);
    this.musicStep += 1;
    this.musicTimer = racing ? 0.235 : 0.34;
  }
}
