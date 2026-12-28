/**
 * One shared "level" for everything that reacts to sound: the subwoofer cone
 * and the light bars. When music is off it breathes slowly. When it is on the
 * level comes from a real analyser over a synthesised bass line.
 */
let ctx: AudioContext | null = null;
let analyser: AnalyserNode | null = null;
let master: GainNode | null = null;
/** Speaker volume. It sits after the analyser, so the visuals keep their full swing at any loudness. */
let out: GainNode | null = null;
const VOLUME = 0.2;
let bins: Uint8Array<ArrayBuffer> | null = null;
let timer = 0;
let step = 0;
let next = 0;
let last = 0;
let calm = false;

export const bass = { level: 0, playing: false };
const listeners = new Set<() => void>();
export const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
const emit = () => listeners.forEach((f) => f());

if (typeof window !== "undefined") calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 16 steps: semitone offsets from F1, null is a rest
const LINE = [0, null, null, 0, null, null, 3, null, 0, null, null, -2, null, null, -4, null];

function hit(t: number, semi: number) {
  if (!ctx || !master) return;
  const f = 43.65 * Math.pow(2, semi / 12);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const shape = ctx.createWaveShaper();
  const curve = new Float32Array(257);
  for (let i = 0; i < 257; i++) curve[i] = Math.tanh((i / 128 - 1) * 2.4);
  shape.curve = curve;
  o.frequency.setValueAtTime(f * 3.2, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
  o.connect(g).connect(shape).connect(master);
  o.start(t);
  o.stop(t + 0.65);
}
function tick(t: number, loud: number) {
  if (!ctx || !master) return;
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 6);
  const s = ctx.createBufferSource();
  s.buffer = b;
  const h = ctx.createBiquadFilter();
  h.type = "highpass";
  h.frequency.value = 7500;
  const g = ctx.createGain();
  g.gain.value = loud;
  s.connect(h).connect(g).connect(master);
  s.start(t);
}

function setup() {
  if (!ctx) {
    ctx = new AudioContext();
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.5;
    bins = new Uint8Array(analyser.frequencyBinCount);
    master = ctx.createGain();
    master.gain.value = 0.55;
    out = ctx.createGain();
    out.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(analyser).connect(out).connect(ctx.destination);
  }
  return ctx;
}

export async function startBass() {
  if (bass.playing) return;
  const ctx = setup();
  bass.playing = true;
  emit();
  await ctx.resume();
  if (!bass.playing) return;
  out!.gain.cancelScheduledValues(ctx.currentTime);
  out!.gain.setTargetAtTime(VOLUME, ctx.currentTime, 0.7);
  step = 0;
  next = ctx.currentTime + 0.05;
  const s = 60 / 142 / 2;
  timer = window.setInterval(() => {
    while (ctx && next < ctx.currentTime + 0.18) {
      const n = LINE[step % 16];
      if (n !== null) hit(next, n);
      if (step % 2 === 0) tick(next, step % 8 === 4 ? 0.5 : 0.14);
      step++;
      next += s;
    }
  }, 60);
}

export function stopBass() {
  if (!bass.playing || !ctx || !out) return;
  bass.playing = false;
  clearInterval(timer);
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  window.setTimeout(() => !bass.playing && ctx?.suspend(), 500);
  emit();
}

const KEY = "ds-sound";
/** The visitor's own choice. It is remembered, so someone who turned the sound off is not surprised again. */
export function toggleBass() {
  const on = !bass.playing;
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
  if (on) void startBass();
  else stopBass();
}

/**
 * Starts the bass without a click where the browser allows it. Most browsers keep
 * a page silent until the first click, tap or key press, so otherwise it starts then.
 */
export function autoBass() {
  try { if (localStorage.getItem(KEY) === "off") return () => {}; } catch {}
  const events = ["pointerdown", "pointerup", "keydown"] as const;
  let live = true;
  const off = () => {
    live = false;
    events.forEach((e) => window.removeEventListener(e, attempt, true));
  };
  const attempt = (e?: Event) => {
    // The sound buttons handle their own clicks
    if (e?.target instanceof Element && e.target.closest("[data-bass]")) return off();
    void setup().resume().then(() => {
      if (!live) return;
      off();
      if (!document.hidden) void startBass();
    });
  };
  events.forEach((e) => window.addEventListener(e, attempt, true));
  attempt();
  return off;
}

/** Call once per frame from any visual. Safe to call from several. */
export function readLevel(now: number) {
  if (now - last < 8) return bass.level;
  last = now;
  let target: number;
  if (bass.playing && analyser && bins) {
    analyser.getByteFrequencyData(bins);
    target = Math.min(1, ((bins[0] + bins[1] + bins[2]) / 3 / 255) ** 2 * 1.25);
  } else target = calm ? 0.2 : 0.16 + 0.1 * Math.sin(now * 0.0016) + 0.05 * Math.sin(now * 0.0041);
  bass.level += (target - bass.level) * (target > bass.level ? 0.55 : 0.16);
  return bass.level;
}
