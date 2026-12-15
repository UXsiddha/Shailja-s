/* All sound is synthesised with WebAudio — no audio files.
 * Off by default. The AudioContext is created only on the first enable. */
import { store } from './store';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambience: { stop: () => void } | null = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  return ctx;
}

function startAmbience() {
  if (!ctx || !master || ambience) return;
  const c = ctx;
  const bus = c.createGain(); bus.gain.value = 0.05;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.4;
  bus.connect(lp).connect(master);
  // soft pad: a quiet major-ninth chord, slowly breathing
  const notes = [130.81, 196.0, 246.94, 293.66];
  const oscs = notes.map((f, i) => {
    const o = c.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
    const g = c.createGain(); g.gain.value = 0.25;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.05 + i * 0.013;
    const lg = c.createGain(); lg.gain.value = 0.12; lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(bus); o.start(); lfo.start();
    return [o, lfo];
  }).flat();
  ambience = { stop: () => { oscs.forEach(o => { try { o.stop(); } catch { /* already stopped */ } }); bus.disconnect(); } };
}

export async function setSound(on: boolean) {
  store.set({ sound: on });
  if (!on && !ctx) return;
  const c = ensure();
  if (c.state === 'suspended') await c.resume();
  if (on) startAmbience();
  const now = c.currentTime;
  master!.gain.cancelScheduledValues(now);
  master!.gain.setTargetAtTime(on ? 1 : 0, now, 0.25);
}

type Sfx = 'tick' | 'press' | 'lamp' | 'sip' | 'whoosh' | 'pop' | 'chime';
/** Short UI sounds. Fire on the same frame as the visual change (harmony). */
export function sfx(kind: Sfx) {
  if (!store.get().sound || !ctx || !master) return;
  const c = ctx, t = c.currentTime;
  const out = c.createGain(); out.connect(master);
  const env = (peak: number, a: number, d: number) => {
    out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(peak, t + a); out.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  };
  if (kind === 'chime') {
    // a few tubes struck one after another: pentatonic notes, each a sine with a quiet inharmonic overtone and a long, soft decay
    const notes = [1046.5, 1174.7, 1318.5, 1568.0, 1760.0];
    const n = 3 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const f = notes[(Math.random() * notes.length) | 0], at = t + i * (0.07 + Math.random() * 0.12);
      const g = c.createGain(); g.connect(master);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.05, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);
      [1, 2.76].forEach((m, j) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; const og = c.createGain(); og.gain.value = j ? 0.18 : 1; o.connect(og).connect(g); o.start(at); o.stop(at + 2.3); });
    }
    out.disconnect();
    return;
  }
  if (kind === 'tick' || kind === 'press' || kind === 'pop') {
    const o = c.createOscillator(); o.type = 'sine';
    const f = kind === 'tick' ? 1800 : kind === 'press' ? 700 : 520;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (kind === 'pop' ? 1.8 : 0.6), t + 0.08);
    env(kind === 'tick' ? 0.03 : 0.08, 0.004, 0.09); o.connect(out); o.start(t); o.stop(t + 0.15);
  } else {
    // filtered noise bursts: lamp click, sip, whoosh
    const len = kind === 'whoosh' ? 0.9 : kind === 'sip' ? 0.35 : 0.06;
    const buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
    const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass';
    bp.frequency.setValueAtTime(kind === 'lamp' ? 2400 : kind === 'sip' ? 500 : 300, t);
    if (kind === 'whoosh') bp.frequency.exponentialRampToValueAtTime(2600, t + len);
    bp.Q.value = kind === 'lamp' ? 6 : 1.2;
    env(kind === 'lamp' ? 0.25 : 0.12, kind === 'whoosh' ? 0.25 : 0.005, len);
    src.connect(bp).connect(out); src.start(t); src.stop(t + len + 0.05);
  }
}
