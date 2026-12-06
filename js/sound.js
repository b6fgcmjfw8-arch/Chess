// sound.js — all sounds are synthesized with WebAudio (no audio files).
// iOS only lets audio start from a user gesture, so call unlock() from the first tap.

import { isMuted, setMuted } from "./storage.js";

let ctx = null;

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

/** Create/resume the AudioContext. Safe to call many times. */
export function unlock() {
  const c = getCtx();
  if (c && c.state !== "running") c.resume().catch(() => {});
}

/** Play one enveloped oscillator note. */
function tone({ freq, freq2 = null, start = 0, dur = 0.15, type = "sine", gain = 0.2 }) {
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freq2) osc.frequency.exponentialRampToValueAtTime(freq2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A short burst of filtered noise (used for the piece "click"). */
function click(gain = 0.25) {
  const c = getCtx();
  if (!c) return;
  const len = Math.floor(c.sampleRate * 0.05);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

const SOUNDS = {
  move: () => { click(0.35); tone({ freq: 200, freq2: 120, dur: 0.08, type: "triangle", gain: 0.2 }); },
  select: () => tone({ freq: 660, dur: 0.05, type: "sine", gain: 0.08 }),
  correct: () => {
    [523.25, 659.25, 783.99].forEach((f, i) => tone({ freq: f, start: i * 0.09, dur: 0.28, type: "triangle", gain: 0.2 }));
  },
  wrong: () => {
    tone({ freq: 170, freq2: 95, dur: 0.28, type: "sawtooth", gain: 0.12 });
    tone({ freq: 175, freq2: 100, start: 0.02, dur: 0.28, type: "square", gain: 0.05 });
  },
  tap: () => tone({ freq: 440, dur: 0.05, type: "triangle", gain: 0.1 }),
  fanfare: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    const times = [0, 0.12, 0.24, 0.36, 0.55, 0.67, 0.8];
    notes.forEach((f, i) => tone({ freq: f, start: times[i], dur: i === notes.length - 1 ? 0.7 : 0.2, type: "triangle", gain: 0.22 }));
    [261.63, 329.63, 392].forEach((f) => tone({ freq: f, start: 0.8, dur: 0.7, type: "sine", gain: 0.12 }));
  },
};

export function play(name) {
  if (isMuted()) return;
  unlock();
  try { SOUNDS[name] && SOUNDS[name](); } catch { /* audio must never break the app */ }
}

export { isMuted, setMuted };
