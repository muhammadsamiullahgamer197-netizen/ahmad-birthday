let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  }
  return audioCtx;
}

function resume(): AudioContext {
  const ctx = getCtx();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// ─── Firework: rising whoosh (call when rocket launches) ───────────────────
export function playRocketWhoosh(durationMs = 1200) {
  const ctx = resume();
  const t = ctx.currentTime;
  const dur = durationMs / 1000;

  const bufLen = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  // Bandpass that sweeps UP as rocket rises
  const bpf = ctx.createBiquadFilter();
  bpf.type = "bandpass";
  bpf.frequency.setValueAtTime(300, t);
  bpf.frequency.exponentialRampToValueAtTime(5000, t + dur * 0.8);
  bpf.Q.value = 4;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.18, t + 0.08);
  gain.gain.linearRampToValueAtTime(0.22, t + dur * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

  noise.connect(bpf);
  bpf.connect(gain);
  gain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + dur + 0.05);
}

// ─── Firework: explosive boom (call when rocket bursts) ────────────────────
export function playFireworkBoom() {
  const ctx = resume();
  const t = ctx.currentTime;

  // Sub-bass thud
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = "sine";
  sub.frequency.setValueAtTime(80, t);
  sub.frequency.exponentialRampToValueAtTime(20, t + 0.4);
  subGain.gain.setValueAtTime(1.0, t);
  subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(t);
  sub.stop(t + 0.5);

  // Crack / snap layer
  const snapBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
  const snapData = snapBuf.getChannelData(0);
  for (let i = 0; i < snapData.length; i++) snapData[i] = Math.random() * 2 - 1;
  const snap = ctx.createBufferSource();
  snap.buffer = snapBuf;
  const snapFilter = ctx.createBiquadFilter();
  snapFilter.type = "highpass";
  snapFilter.frequency.value = 1500;
  const snapGain = ctx.createGain();
  snapGain.gain.setValueAtTime(0.8, t);
  snapGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
  snap.connect(snapFilter);
  snapFilter.connect(snapGain);
  snapGain.connect(ctx.destination);
  snap.start(t);

  // Crackle tail — sparkle noise that fades out
  const crackBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate);
  const crackData = crackBuf.getChannelData(0);
  for (let i = 0; i < crackData.length; i++) {
    crackData[i] = Math.random() < 0.04 ? (Math.random() * 2 - 1) : 0;
  }
  const crackle = ctx.createBufferSource();
  crackle.buffer = crackBuf;
  const crackFilter = ctx.createBiquadFilter();
  crackFilter.type = "bandpass";
  crackFilter.frequency.value = 3500 + Math.random() * 2000;
  crackFilter.Q.value = 0.8;
  const crackGain = ctx.createGain();
  crackGain.gain.setValueAtTime(0.5, t + 0.05);
  crackGain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
  crackle.connect(crackFilter);
  crackFilter.connect(crackGain);
  crackGain.connect(ctx.destination);
  crackle.start(t + 0.05);
  crackle.stop(t + 1.25);
}

// Keep old name as alias
export const playFirework = playFireworkBoom;

// ─── Cake cutting: whoosh + slice + thud ───────────────────────────────────
export function playCakeCut() {
  const ctx = resume();
  const t = ctx.currentTime;

  // Slice whoosh
  const sliceBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.25), ctx.sampleRate);
  const sliceData = sliceBuf.getChannelData(0);
  for (let i = 0; i < sliceData.length; i++) sliceData[i] = Math.random() * 2 - 1;
  const sliceNoise = ctx.createBufferSource();
  sliceNoise.buffer = sliceBuf;
  const sliceFilter = ctx.createBiquadFilter();
  sliceFilter.type = "highpass";
  sliceFilter.frequency.setValueAtTime(3000, t);
  sliceFilter.frequency.exponentialRampToValueAtTime(800, t + 0.25);
  const sliceGain = ctx.createGain();
  sliceGain.gain.setValueAtTime(0.6, t);
  sliceGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  sliceNoise.connect(sliceFilter);
  sliceFilter.connect(sliceGain);
  sliceGain.connect(ctx.destination);
  sliceNoise.start(t);
  sliceNoise.stop(t + 0.28);

  // Thud
  const thud = ctx.createOscillator();
  const thudGain = ctx.createGain();
  thud.type = "sine";
  thud.frequency.setValueAtTime(90, t + 0.22);
  thud.frequency.exponentialRampToValueAtTime(25, t + 0.55);
  thudGain.gain.setValueAtTime(0.7, t + 0.22);
  thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
  thud.connect(thudGain);
  thudGain.connect(ctx.destination);
  thud.start(t + 0.22);
  thud.stop(t + 0.65);
}

// ─── Chomp ─────────────────────────────────────────────────────────────────
export function playChomp() {
  const ctx = resume();
  const t = ctx.currentTime;
  const bufLen = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const env = Math.sin((i / bufLen) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "peaking";
  filter.frequency.value = 900;
  filter.gain.value = 12;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.45, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(t);
  noise.stop(t + 0.16);
}

// ─── Party horn ────────────────────────────────────────────────────────────
export function playPartyHorn() {
  const ctx = resume();
  const t = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.value = f;
    const st = t + i * 0.11;
    gain.gain.setValueAtTime(0, st);
    gain.gain.linearRampToValueAtTime(0.2, st + 0.04);
    gain.gain.setValueAtTime(0.2, st + 0.09);
    gain.gain.linearRampToValueAtTime(0, st + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(st);
    osc.stop(st + 0.2);
  });
}

// ─── Real Happy Birthday to You — full song with harmonics ─────────────────
// C C D C F E | C C D C G F | C C C' A F E D | Bb Bb A F G F
export function playHappyBirthday(volume = 0.35) {
  const ctx = resume();
  const t = ctx.currentTime + 0.1;
  const BPM = 100;
  const BEAT = 60 / BPM;
  const Q = BEAT / 2; // eighth note
  const H = BEAT;     // quarter note
  const DH = BEAT * 1.5; // dotted quarter
  const HH = BEAT * 2;   // half note

  // Full melody with accurate timing
  const melody: [number, number][] = [
    // "Hap-py  Birth-day  to   you"
    [261.63, Q], [261.63, Q], [293.66, H], [261.63, H], [349.23, H], [329.63, HH],
    // "Hap-py  Birth-day  to   you"
    [261.63, Q], [261.63, Q], [293.66, H], [261.63, H], [392.00, H], [349.23, HH],
    // "Hap-py  Birth-day  dear  Ah-mad"
    [261.63, Q], [261.63, Q], [523.25, H], [440.00, H], [349.23, H], [329.63, H], [293.66, HH],
    // "Hap-py  Birth-day  to    you"
    [466.16, Q], [466.16, Q], [440.00, H], [349.23, H], [392.00, H], [349.23, HH + H],
  ];

  const masterGain = ctx.createGain();
  masterGain.gain.value = volume;

  // Reverb-like convolver for richness
  const convLen = ctx.sampleRate * 1.2;
  const convBuf = ctx.createBuffer(2, convLen, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = convBuf.getChannelData(ch);
    for (let i = 0; i < convLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / convLen, 3);
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = convBuf;
  const convGain = ctx.createGain();
  convGain.gain.value = 0.25;
  masterGain.connect(convolver);
  convolver.connect(convGain);
  convGain.connect(ctx.destination);
  masterGain.connect(ctx.destination);

  let time = t;
  melody.forEach(([freq, dur]) => {
    const noteStart = time;
    const noteEnd = time + dur - 0.03;

    // Fundamental + harmonics (piano-like timbre)
    [1, 2, 3, 4, 5].forEach((harmonic, hi) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = hi === 0 ? "sine" : "triangle";
      osc.frequency.value = freq * harmonic;
      const amp = [1, 0.5, 0.25, 0.12, 0.06][hi];
      gain.gain.setValueAtTime(0, noteStart);
      gain.gain.linearRampToValueAtTime(amp, noteStart + 0.015);
      gain.gain.exponentialRampToValueAtTime(amp * 0.6, noteStart + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, noteEnd);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(noteStart);
      osc.stop(noteEnd + 0.05);
    });

    time += dur;
  });
}

// ─── Ambient pad ───────────────────────────────────────────────────────────
let bgOscillators: OscillatorNode[] = [];
let bgGain: GainNode | null = null;
let bgPlaying = false;

export function startAmbientMusic() {
  if (bgPlaying) return;
  bgPlaying = true;
  const ctx = resume();
  bgGain = ctx.createGain();
  bgGain.gain.setValueAtTime(0, ctx.currentTime);
  bgGain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2);
  bgGain.connect(ctx.destination);

  [130.81, 164.81, 196.00, 246.94, 329.63].forEach((f, i) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    osc.detune.value = (i % 2 === 0 ? 1 : -1) * 6;
    osc.connect(bgGain!);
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
