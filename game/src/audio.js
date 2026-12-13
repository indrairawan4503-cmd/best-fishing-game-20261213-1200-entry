// audio.js — one job: every sound the creek makes, generated with WebAudio.
// No audio files, no network: oscillators and filtered noise, nothing else.

let ctx = null;
let muted = false;

/** Create the audio context on the first user gesture (browsers require it). */
export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

/** A short sine blip that slides from `from` Hz to `to` Hz. */
function blip(freqFrom, freqTo, dur, gainVal, type = 'sine') {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), t + dur);
  gain.gain.setValueAtTime(gainVal, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A burst of filtered noise, for splashes. */
function noiseBurst(dur, gainVal, filterFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

/** The bobber hitting the water. */
export function playSplash() {
  noiseBurst(0.35, 0.25, 900);
  blip(320, 90, 0.25, 0.12, 'sine');
}

/** A fish nibbling: two soft plips. */
export function playNibble() {
  blip(660, 520, 0.09, 0.15);
  setTimeout(() => blip(700, 540, 0.09, 0.15), 110);
}

/** The bite! A bright rising plip that reads across the room. */
export function playBite() {
  blip(520, 980, 0.16, 0.22, 'triangle');
  setTimeout(() => blip(780, 1180, 0.14, 0.18, 'triangle'), 90);
}

/** One click of the reel while the line is being wound in. */
export function playReelClick() {
  blip(1400, 1100, 0.03, 0.06, 'square');
}

/** The line snapping: a sharp twang. */
export function playSnap() {
  blip(900, 120, 0.3, 0.25, 'sawtooth');
  noiseBurst(0.15, 0.2, 2400);
}

/** The catch fanfare: a little creek-side arpeggio. */
export function playCatch() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => setTimeout(() => blip(f, f, 0.22, 0.16, 'triangle'), i * 110));
}

/** Coins landing in the tin. */
export function playCoins() {
  blip(1568, 1568, 0.08, 0.14, 'sine');
  setTimeout(() => blip(2093, 2093, 0.12, 0.14, 'sine'), 90);
}

/** The shop bell over the tackle-shop door. */
export function playShopBell() {
  blip(1175, 1175, 0.3, 0.12, 'sine');
  setTimeout(() => blip(1568, 1568, 0.4, 0.1, 'sine'), 140);
}

/** Dawn chorus: a soft two-note bird call at the start of a day. */
export function playDawn() {
  blip(1800, 2400, 0.18, 0.07, 'sine');
  setTimeout(() => blip(2200, 1600, 0.22, 0.06, 'sine'), 220);
}
