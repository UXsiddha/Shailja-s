/* Music in the qila: a slow alap in Raag Yaman over a tanpura, synthesised with Web Audio,
 * so there is no recording to license. (Set about.music.src to play a recording instead.)
 *
 *  - Tanpura: four strings plucked in the usual cycle (Pa, Sa, Sa, low Sa), each a stack of
 *    harmonics with the bright, buzzing middle partials of the jawari, decaying slowly.
 *  - Alap: a breathy, flute-like voice (bansuri) singing slow phrases of Yaman, gliding
 *    between notes (meend), with vibrato growing on long notes, then resting.
 *  - A generated hall reverb, a soft master level, slow fades in and out.
 *
 * Browsers only let sound start after a click or key press on the page: unlock() is called
 * on the first one, and state() says 'blocked' until then. */

type State = 'off' | 'playing' | 'blocked';

const SA = 138.59;                         // C#3
const R: Record<string, number> = {         // just intonation, Yaman (tivra Ma)
  'N.': 15 / 16, 'D.': 5 / 6, 'P.': 3 / 4,
  S: 1, R: 9 / 8, G: 5 / 4, M: 45 / 32, P: 3 / 2, D: 5 / 3, N: 15 / 8, "S'": 2, "R'": 9 / 4,
};
/* slow alap phrases: [note, beats]; '-' is a rest */
const PHRASES: [string, number][][] = [
  [['N.', 2.5], ['R', 2], ['G', 3.5], ['R', 1.5], ['S', 4]],
  [['N.', 1.5], ['R', 1.5], ['G', 2], ['M', 2.5], ['G', 1.5], ['R', 2], ['G', 4]],
  [['G', 2], ['M', 2], ['D', 3], ['P', 2.5], ['M', 1.5], ['G', 3.5]],
  [['M', 1.5], ['D', 2], ['N', 2.5], ["S'", 4], ['N', 1.5], ['D', 2], ['P', 3.5]],
  [['P', 2], ['M', 1.5], ['G', 2], ['R', 2.5], ['N.', 2], ['R', 1.5], ['S', 5]],
];
const BEAT = 0.85;                         // seconds: slow, vilambit

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bus: GainNode | null = null;           // everything goes here, then dry + reverb
let timer = 0, nextPluck = 0, pluckI = 0, nextPhrase = 0, phraseI = 0;
let want = false;                          // the switch
let media: HTMLAudioElement | null = null;
const listeners = new Set<(s: State) => void>();

export function state(): State {
  if (!want) return 'off';
  return ctx && ctx.state === 'running' ? 'playing' : 'blocked';
}
const emit = () => listeners.forEach(fn => fn(state()));
export const onMusic = (fn: (s: State) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

function impulse(c: AudioContext, secs: number) {
  const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
  }
  return b;
}

function build(src: string) {
  if (ctx) return;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);
  bus = ctx.createGain();
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 3.2);
  const wet = ctx.createGain(); wet.gain.value = 0.42;
  const dry = ctx.createGain(); dry.gain.value = 0.75;
  bus.connect(dry).connect(master);
  bus.connect(verb).connect(wet).connect(master);
  if (src) {
    media = new Audio(src); media.loop = true; media.crossOrigin = 'anonymous';
    ctx.createMediaElementSource(media).connect(master);
  }
  ctx.onstatechange = emit;
}

/** one tanpura string: harmonics with a jawari buzz, slow decay */
function pluck(f: number, t: number, level: number) {
  const c = ctx!, g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.03);
  g.gain.exponentialRampToValueAtTime(level * 0.35, t + 1.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 5.2);
  const pan = c.createStereoPanner(); pan.pan.value = -0.25 + Math.random() * 0.5;
  g.connect(pan).connect(bus!);
  for (let h = 1; h <= 9; h++) {
    const o = c.createOscillator(), og = c.createGain();
    o.frequency.value = f * h * (1 + (Math.random() - 0.5) * 0.0012);
    // the jawari: middle partials ring brighter than a plain string's 1/h
    og.gain.value = (1 / h) * (h >= 3 && h <= 7 ? 1.9 : 1) * 0.16;
    o.connect(og).connect(g);
    o.start(t); o.stop(t + 5.4);
  }
}

/** a phrase of the alap on a breathy flute voice, gliding between notes */
function phrase(notes: [string, number][], t: number) {
  const c = ctx!;
  const o = c.createOscillator(), o2 = c.createOscillator();
  o.type = 'sine'; o2.type = 'triangle';
  const g = c.createGain(), g2 = c.createGain(); g2.gain.value = 0.18;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  // vibrato
  const lfo = c.createOscillator(), lfoG = c.createGain();
  lfo.frequency.value = 5.2; lfoG.gain.value = 0;
  lfo.connect(lfoG); lfoG.connect(o.frequency); lfoG.connect(o2.detune);
  // breath: filtered noise riding along
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = c.createBufferSource(); noise.buffer = nb; noise.loop = true;
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
  const ng = c.createGain(); ng.gain.value = 0;
  noise.connect(bp).connect(ng).connect(lp);
  o.connect(g); o2.connect(g2).connect(g); g.connect(lp);
  const pan = c.createStereoPanner(); pan.pan.value = 0.12;
  lp.connect(pan).connect(bus!);

  let at = t;
  const base = SA * 2;
  g.gain.setValueAtTime(0, t);
  notes.forEach(([n, beats], i) => {
    const f = base * R[n], d = beats * BEAT;
    if (i === 0) { o.frequency.setValueAtTime(f, at); o2.frequency.setValueAtTime(f * 2, at); }
    else {   // meend: a slow glide into the note
      o.frequency.setTargetAtTime(f, at, 0.09); o2.frequency.setTargetAtTime(f * 2, at, 0.09);
    }
    bp.frequency.setTargetAtTime(f * 2, at, 0.1);
    // each note swells and eases, never quite stopping
    g.gain.setTargetAtTime(0.085, at, 0.18);
    g.gain.setTargetAtTime(0.06, at + d * 0.6, d * 0.3);
    ng.gain.setTargetAtTime(0.012, at, 0.1);
    ng.gain.setTargetAtTime(0.005, at + 0.3, 0.3);
    // vibrato grows on long notes
    lfoG.gain.setTargetAtTime(0, at, 0.05);
    if (d > 1.6) lfoG.gain.setTargetAtTime(f * 0.006, at + d * 0.45, d * 0.25);
    at += d;
  });
  g.gain.setTargetAtTime(0, at - 0.4, 0.5);
  ng.gain.setTargetAtTime(0, at - 0.4, 0.3);
  const end = at + 3;
  [o, o2, lfo, noise].forEach(n => { n.start(t); n.stop(end); });
  return at;
}

function schedule() {
  const c = ctx!, ahead = c.currentTime + 1.5;
  const strings = [SA * 0.75, SA, SA, SA * 0.5];          // Pa, Sa, Sa, low Sa
  while (nextPluck < ahead) {
    pluck(strings[pluckI % 4], nextPluck, pluckI % 4 === 3 ? 0.5 : 0.36);
    nextPluck += pluckI % 4 === 3 ? 1.6 : 1.15;
    pluckI++;
  }
  if (nextPhrase < ahead) {
    const ends = phrase(PHRASES[phraseI % PHRASES.length], nextPhrase);
    phraseI++;
    nextPhrase = ends + 2.5 + Math.random() * 3;          // rest between phrases
  }
}

function start() {
  const c = ctx!;
  if (media) { media.play().catch(() => {}); }
  else if (!timer) {
    nextPluck = c.currentTime + 0.1; pluckI = 0;
    nextPhrase = c.currentTime + 6;                        // the drone settles first
    schedule();
    timer = window.setInterval(schedule, 400);
  }
  master!.gain.cancelScheduledValues(c.currentTime);
  master!.gain.setTargetAtTime(0.22, c.currentTime, 1.1);  // ~3s fade in
}
function stop() {
  if (!ctx || !master) return;
  const c = ctx;
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setTargetAtTime(0, c.currentTime, 0.45);     // ~1.5s fade out
  window.setTimeout(() => {
    if (want && audible) return;
    clearInterval(timer); timer = 0;
    media?.pause();
  }, 1800);
}

let audible = false;   // the qila is on screen and the tab is visible
let src = '';

/** call on the first click or key press anywhere: browsers need a gesture for sound */
export function unlock() {
  build(src);
  ctx?.resume().then(() => { emit(); sync(); }).catch(() => {});
}
function sync() {
  if (!ctx) { emit(); return; }
  if (want && audible && ctx.state === 'running') start(); else stop();
  emit();
}
export function setup(musicSrc: string) { src = musicSrc; }
export function setWanted(on: boolean) {
  want = on;
  try { localStorage.setItem('ss-music', on ? 'on' : 'off'); } catch { /* storage blocked */ }
  if (on) unlock();       // the switch itself is a click, so this can start sound
  sync();
}
export function setAudible(on: boolean) { audible = on; sync(); }
export function initialWant() {
  try { return localStorage.getItem('ss-music') !== 'off'; } catch { return true; }
}
export function initWant(on: boolean) { want = on; }
