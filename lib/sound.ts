/** Original score and interface sounds, synthesised in the browser. No audio files are loaded. */
export type Track = "ambient" | "pulse";
export type Sfx = "tick" | "click" | "slide" | "enter";

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
// Dm9, Bbmaj7, Fmaj9, C6/9: slow and unresolved, so the loop has no obvious seam.
const chords = [[38, 57, 60, 64, 65], [34, 57, 58, 62, 65], [41, 55, 57, 60, 64], [36, 55, 57, 62, 64]];
const scale = [69, 72, 74, 76, 77, 81, 84];
export const barLength: Record<Track, number> = { ambient: 5.6, pulse: 2.4 };

const level: Record<Track, number> = { ambient: 1.7, pulse: 1.25 };

type Bus = { ctx: BaseAudioContext; dry: AudioNode; wet: AudioNode; noise: AudioBuffer };

export function makeBus(ctx: BaseAudioContext, out: AudioNode): Bus {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0, low = 0; i < len; i++) { low += (Math.random() * 2 - 1 - low) * 0.35; d[i] = low * (1 - i / len) ** 2.6; }
  }
  const verb = ctx.createConvolver(), wet = ctx.createGain(), dry = ctx.createGain();
  verb.buffer = ir;
  wet.connect(verb).connect(out);
  dry.connect(out);
  return { ctx, dry, wet, noise };
}

function tone(b: Bus, o: { t: number; f: number; len: number; gain: number; type?: OscillatorType; attack?: number; cut?: number; wet?: number; detune?: number; pan?: number; to?: number }) {
  const osc = b.ctx.createOscillator(), g = b.ctx.createGain(), lp = b.ctx.createBiquadFilter(), p = b.ctx.createStereoPanner();
  const a = o.attack ?? 0.01;
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.f, o.t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, o.t + o.len);
  osc.detune.value = o.detune ?? 0;
  lp.type = "lowpass"; lp.frequency.value = o.cut ?? 6000;
  p.pan.value = o.pan ?? 0;
  g.gain.setValueAtTime(0.0001, o.t);
  g.gain.linearRampToValueAtTime(o.gain, o.t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, o.t + o.len);
  osc.connect(lp).connect(g).connect(p);
  p.connect(b.dry);
  if (o.wet) { const s = b.ctx.createGain(); s.gain.value = o.wet; p.connect(s).connect(b.wet); }
  osc.start(o.t); osc.stop(o.t + o.len + 0.05);
}
function hiss(b: Bus, o: { t: number; len: number; gain: number; f: number; to?: number; q?: number; attack?: number; type?: BiquadFilterType }) {
  const s = b.ctx.createBufferSource(), f = b.ctx.createBiquadFilter(), g = b.ctx.createGain();
  s.buffer = b.noise; s.loop = true;
  f.type = o.type ?? "bandpass"; f.Q.value = o.q ?? 0.8;
  f.frequency.setValueAtTime(o.f, o.t);
  if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, o.t + o.len);
  g.gain.setValueAtTime(0.0001, o.t);
  g.gain.linearRampToValueAtTime(o.gain, o.t + (o.attack ?? 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, o.t + o.len);
  s.connect(f).connect(g).connect(b.dry);
  s.start(o.t, Math.random()); s.stop(o.t + o.len + 0.05);
}

export function playBar(b: Bus, track: Track, bar: number, t: number) {
  const len = barLength[track];
  if (track === "ambient") {
    const [root, ...notes] = chords[bar % 4];
    notes.forEach((n, i) => [-6, 6].forEach((d) =>
      tone(b, { t: t + i * 0.09, f: hz(n), len: len * 1.35, gain: 0.03, type: "sawtooth", attack: 1.7, cut: 620 + 90 * i, detune: d, pan: d / 9, wet: 0.5 })));
    tone(b, { t, f: hz(root), len: len * 0.95, gain: 0.15, attack: 0.25, cut: 300 });
    const beat = len / 8;
    [0, 4.5].forEach((s) => tone(b, { t: t + s * beat, f: 96, to: 42, len: 0.3, gain: 0.2, cut: 400 }));
    [2, 6].forEach((s) => hiss(b, { t: t + s * beat, len: 0.16, gain: 0.035, f: 2100, q: 0.6 }));
    for (let s = 0; s < 8; s++) {
      hiss(b, { t: t + (s + (s % 2) * 0.12) * beat, len: 0.05, gain: 0.007 + 0.006 * Math.random(), f: 7500, type: "highpass" });
      if (Math.random() < 0.42) {
        const f = hz(scale[Math.floor(Math.random() * scale.length)]), at = t + s * beat, pan = Math.random() * 1.2 - 0.6;
        tone(b, { t: at, f, len: 1.9, gain: 0.05, pan, wet: 0.8, cut: 2400 });
        tone(b, { t: at, f: f * 2, len: 0.6, gain: 0.011, pan, wet: 0.6 });
      }
    }
    return;
  }
  const [root, ...notes] = chords[Math.floor(bar / 2) % 4], step = len / 16;
  for (let s = 0; s < 16; s++) {
    const at = t + s * step, sweep = 700 + 900 * (0.5 + 0.5 * Math.sin((bar * 16 + s) / 20));
    if (s % 4 === 0) tone(b, { t: at, f: 130, to: 44, len: 0.24, gain: 0.26, cut: 500 });
    if (s % 8 === 4) hiss(b, { t: at, len: 0.2, gain: 0.05, f: 1700, q: 0.5 });
    if (s % 2 === 0) tone(b, { t: at, f: hz(root), len: step * 1.8, gain: 0.1, type: "sawtooth", cut: 380 });
    if (s % 4 === 2) hiss(b, { t: at, len: 0.05, gain: 0.02, f: 8000, type: "highpass" });
    const arp = notes[[0, 2, 1, 3][s % 4]] + (s % 8 > 3 ? 12 : 0);
    tone(b, { t: at, f: hz(arp + 12), len: step * 2.2, gain: 0.034, type: "square", cut: sweep, wet: 0.45, pan: s % 2 ? 0.35 : -0.35 });
  }
  if (bar % 2 === 0) notes.forEach((n) => tone(b, { t, f: hz(n), len: len * 2.1, gain: 0.022, type: "sawtooth", attack: 0.7, cut: 800, wet: 0.5 }));
}

export function playSfx(b: Bus, name: Sfx, t: number) {
  if (name === "tick") tone(b, { t, f: 1900, to: 1500, len: 0.035, gain: 0.018 });
  if (name === "click") { tone(b, { t, f: 620, to: 240, len: 0.07, gain: 0.11 }); hiss(b, { t, len: 0.02, gain: 0.05, f: 3200 }); }
  if (name === "slide") hiss(b, { t, len: 0.34, gain: 0.07, f: 500, to: 2600, q: 1.4, attack: 0.1 });
  if (name === "enter") { hiss(b, { t, len: 1.5, gain: 0.08, f: 240, to: 3600, q: 0.9, attack: 0.7 }); [57, 64, 69].forEach((n, i) => tone(b, { t: t + 0.12 * i, f: hz(n), len: 2.4, gain: 0.07, attack: 0.05, wet: 0.9 })); }
}

let live: { ctx: AudioContext; master: GainNode; analyser: AnalyserNode; bus: Bus; fx: Bus; music: GainNode } | null = null;
let timer = 0, bar = 0, next = 0, on = false, current: Track = "ambient";

function boot(track: Track) {
  if (live) return live;
  const ctx = new AudioContext(), master = ctx.createGain(), analyser = ctx.createAnalyser(), limiter = ctx.createDynamicsCompressor(), music = ctx.createGain(), fx = ctx.createGain();
  fx.gain.value = 1.8;
  fx.connect(master);
  analyser.fftSize = 512;
  master.gain.value = 0;
  music.gain.value = level[track];
  music.connect(master);
  master.connect(limiter).connect(analyser).connect(ctx.destination);
  document.addEventListener("visibilitychange", () => { if (on) void (document.hidden ? ctx.suspend() : ctx.resume()); });
  return (live = { ctx, master, analyser, music, bus: makeBus(ctx, music), fx: makeBus(ctx, fx) });
}
function pump() {
  if (!live) return;
  while (next < live.ctx.currentTime + 1.5) { playBar(live.bus, current, bar++, next); next += barLength[current]; }
}
export function startSound(track: Track) {
  const l = boot(track), now = l.ctx.currentTime, change = on && track !== current;
  if (on && !change) return;
  if (change) {
    // Bars already scheduled belong to the old track, so give the new one its own channel.
    const old = l.music;
    old.gain.setTargetAtTime(0, now, 0.25);
    setTimeout(() => old.disconnect(), 2500);
    l.music = l.ctx.createGain(); l.music.gain.value = level[track]; l.music.connect(l.master); l.bus = makeBus(l.ctx, l.music);
  }
  on = true; current = track; bar = 0; next = Math.max(next * +!change, now + 0.1);
  if (change) next = now + 0.3;
  void l.ctx.resume();
  l.master.gain.cancelScheduledValues(now);
  l.master.gain.setTargetAtTime(0.75, now, 0.5);
  clearInterval(timer); timer = window.setInterval(pump, 300); pump();
}
export function stopSound() {
  if (!live || !on) return;
  on = false; clearInterval(timer);
  const l = live;
  l.master.gain.cancelScheduledValues(l.ctx.currentTime);
  l.master.gain.setTargetAtTime(0, l.ctx.currentTime, 0.12);
  setTimeout(() => { if (!on) void l.ctx.suspend(); }, 700);
}
export const sfx = (name: Sfx) => { if (live && on) playSfx(live.fx, name, live.ctx.currentTime + 0.005); };
export const wave = (into: Uint8Array<ArrayBuffer>) => { if (!live || !on) return false; live.analyser.getByteTimeDomainData(into); return true; };
