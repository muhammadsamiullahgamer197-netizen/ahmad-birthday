let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

function resume() {
  const ctx = getCtx();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function playFirework() {
  const ctx = resume();
  const t = ctx.currentTime;

  // Boom bass thud
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(120, t);
  osc.frequency.exponentialRampToValueAtTime(30, t + 0.25);
  gain.gain.setValueAtTime(0.6, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.4);

  // Sparkle burst — white noise filtered
  const bufLen = ctx.sampleRate * 0.5;
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(3000 + Math.random() * 2000, t);
  filter.Q.value = 1;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.3, t);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.5);
}

export function playBirthdayFanfare() {
  const ctx = resume();
  const t = ctx.currentTime;
  // Happy Birthday melody (simplified: C4-C4-D4-C4-F4-E4)
  const notes = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 392, 392, 349.23, 261.63, 293.66, 261.63, 440, 392];
  const durations = [0.2, 0.2, 0.4, 0.4, 0.4, 0.8, 0.2, 0.2, 0.4, 0.4, 0.4, 0.8, 0.4, 0.8];
  let time = t;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(0.25, time + 0.02);
    gain.gain.setValueAtTime(0.25, time + durations[i] - 0.05);
    gain.gain.linearRampToValueAtTime(0, time + durations[i]);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + durations[i]);
    time += durations[i];
  });
}

export function playCakeCut() {
  const ctx = resume();
  const t = ctx.currentTime;

  // Whoosh / slice sound
  const bufLen = ctx.sampleRate * 0.3;
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.setValueAtTime(2000, t);
  filter.frequency.exponentialRampToValueAtTime(400, t + 0.3);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.5, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.3);

  // Thud when cake lands
  const osc = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(80, t + 0.25);
  osc.frequency.exponentialRampToValueAtTime(30, t + 0.55);
  g2.gain.setValueAtTime(0.5, t + 0.25);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
  osc.connect(g2);
  g2.connect(ctx.destination);
  osc.start(t + 0.25);
  osc.stop(t + 0.6);
}

export function playChomp() {
  const ctx = resume();
  const t = ctx.currentTime;

  // Crunchy munch sound
  const bufLen = ctx.sampleRate * 0.12;
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufLen) * Math.PI);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "peaking";
  filter.frequency.value = 800;
  filter.gain.value = 10;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.4, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.14);
}

export function playPartyHorn() {
  const ctx = resume();
  const t = ctx.currentTime;
  const freqs = [523.25, 659.25, 783.99, 1046.5];
  freqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = f;
    const st = t + i * 0.12;
    gain.gain.setValueAtTime(0, st);
    gain.gain.linearRampToValueAtTime(0.2, st + 0.04);
    gain.gain.setValueAtTime(0.2, st + 0.1);
    gain.gain.linearRampToValueAtTime(0, st + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(st);
    osc.stop(st + 0.2);
  });
}

let bgOscillators: OscillatorNode[] = [];
let bgGain: GainNode | null = null;
let bgPlaying = false;

export function startAmbientMusic() {
  if (bgPlaying) return;
  bgPlaying = true;
  const ctx = resume();
  bgGain = ctx.createGain();
  bgGain.gain.setValueAtTime(0, ctx.currentTime);
  bgGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 2);
  bgGain.connect(ctx.destination);

  // Gentle chord pad — Cmaj7
  const chordFreqs = [130.81, 164.81, 196.00, 246.94, 329.63];
  chordFreqs.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const vibGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    // Slight detune for warmth
    osc.detune.value = (i % 2 === 0 ? 1 : -1) * 5;
    vibGain.gain.value = 1;
    osc.connect(vibGain);
    vibGain.connect(bgGain!);
    osc.start();
    bgOscillators.push(osc);
  });
}

export function stopAmbientMusic() {
  bgPlaying = false;
  const ctx = getCtx();
  if (bgGain) {
    bgGain.gain.setValueAtTime(bgGain.gain.value, ctx.currentTime);
    bgGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
  }
  setTimeout(() => {
    bgOscillators.forEach((o) => { try { o.stop(); } catch (_) {} });
    bgOscillators = [];
    bgGain = null;
  }, 1200);
}

export function isMusicPlaying() { return bgPlaying; }
