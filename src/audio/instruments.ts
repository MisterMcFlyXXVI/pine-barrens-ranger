/**
 * Synthesized folk instruments for the score (no audio files).
 *
 * Plucked strings (mountain dulcimer, banjo, guitar, zither) use the
 * Karplus-Strong algorithm: a burst of shaped noise circulates in a delay line
 * one period long, losing a little energy and brightness on every pass, which is
 * what a real plucked string does. Each (instrument, note) is rendered once into
 * an AudioBuffer and cached, so playing it costs one buffer source.
 *
 * Bowed and reed instruments (fiddle, harmonica, accordion, concertina) are built
 * live from oscillators: a sawtooth with delayed vibrato for the fiddle, a reedy
 * square with breath and tremolo for the harmonica, two detuned saws for the
 * accordion's musette, a square and triangle for the concertina. The bell is a
 * struck sine with two inharmonic partials.
 */
export type Inst = 'osc' | 'dulcimer' | 'banjo' | 'guitar' | 'zither' | 'fiddle' | 'harmonica' | 'accordion' | 'concertina' | 'bell';

export const INST_NAMES: Record<Inst, string> = {
  osc: 'Soft Synth', dulcimer: 'Mountain Dulcimer', banjo: 'Banjo', guitar: 'Guitar', zither: 'Alpine Zither',
  fiddle: 'Fiddle', harmonica: 'Harmonica', accordion: 'Accordion', concertina: 'Concertina', bell: 'Bells',
};

interface KS {
  /** Seconds rendered. */ len: number;
  /** Seconds for the string to fall 60 dB. */ t60: number;
  /** Excitation brightness, 0..1 (a one-pole lowpass on the noise burst). */ bright: number;
  /** Pick position as a fraction of the string (comb-filters the burst: near the bridge is twangy). */ pick: number;
  /** Loss filter weighting: 0.5 is the classic average; higher keeps the top end ringing longer. */ stretch: number;
  /** Output level relative to a triangle wave. */ level: number;
}
const KS_DEF: Partial<Record<Inst, KS>> = {
  // A noter-and-drone dulcimer: soft pick, long sweet ring.
  dulcimer: { len: 2.0, t60: 1.9, bright: 0.45, pick: 0.22, stretch: 0.5, level: 2.2 },
  // Banjo: bright, close to the bridge, short (the head damps it).
  banjo: { len: 1.0, t60: 0.7, bright: 0.85, pick: 0.1, stretch: 0.55, level: 3.2 },
  // Flat-top guitar: warm, mid pick, a long tail.
  guitar: { len: 2.0, t60: 1.6, bright: 0.38, pick: 0.28, stretch: 0.5, level: 2.2 },
  // Zither: bright and long, played with a thumb pick.
  zither: { len: 2.4, t60: 2.3, bright: 0.7, pick: 0.15, stretch: 0.58, level: 1.0 },
};
export const isPlucked = (i: Inst): boolean => !!KS_DEF[i];

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const CACHE_MAX = 120;
const cache = new WeakMap<BaseAudioContext, Map<string, { buf: AudioBuffer; rate: number }>>();
const noiseBufs = new WeakMap<BaseAudioContext, AudioBuffer>();

function noiseFor(ac: BaseAudioContext): AudioBuffer {
  let b = noiseBufs.get(ac);
  if (!b) {
    b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseBufs.set(ac, b);
  }
  return b;
}

/** Render one plucked note (cached per context, instrument and MIDI note). */
function pluckBuffer(ac: BaseAudioContext, inst: Inst, midi: number): { buf: AudioBuffer; rate: number } | null {
  const def = KS_DEF[inst];
  if (!def) return null;
  let m = cache.get(ac);
  if (!m) { m = new Map(); cache.set(ac, m); }
  const key = `${inst}:${midi}`;
  const hit = m.get(key);
  if (hit) { m.delete(key); m.set(key, hit); return hit; }
  // Rendered at 22 kHz at most: the score sits under G4 and the warm filter rolls off near 1.5 kHz,
  // so nothing is lost, and the cache is half the size on a phone.
  const sr = Math.min(ac.sampleRate, 22050), f = midiHz(midi);
  // The averaging loss filter adds half a sample of delay; the leftover fraction is fixed with playbackRate.
  const N = Math.max(4, Math.floor(sr / f - 0.5));
  const rate = f / (sr / (N + 0.5));
  const L = Math.floor(def.len * sr);
  const y = new Float32Array(L);
  // A seeded burst so the same note always sounds the same (it's "the same string").
  let s = (midi * 2654435761 + inst.length * 97) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 * 2 - 1; };
  let lp = 0;
  for (let i = 0; i < N; i++) { lp += def.bright * (rnd() - lp); y[i] = lp; }
  // Pick position: subtract a delayed copy of the burst (kills the harmonics with a node there).
  const pk = Math.max(1, Math.floor(N * def.pick));
  for (let i = N - 1; i >= pk; i--) y[i] -= y[i - pk] * 0.9;
  // Remove the burst's DC so the string doesn't thump.
  let mean = 0; for (let i = 0; i < N; i++) mean += y[i]; mean /= N;
  for (let i = 0; i < N; i++) y[i] -= mean;
  const g = Math.pow(0.001, N / (sr * def.t60));
  const a = def.stretch, b = 1 - a;
  for (let i = N; i < L; i++) y[i] = g * (a * y[i - N] + b * y[i - N - 1 < 0 ? 0 : i - N - 1]);
  // Fade the last 60 ms so the buffer never clicks off.
  const fade = Math.min(L, Math.floor(sr * 0.06));
  for (let i = 0; i < fade; i++) y[L - 1 - i] *= i / fade;
  let peak = 0; for (let i = 0; i < L; i++) peak = Math.max(peak, Math.abs(y[i]));
  const k = peak > 0 ? def.level / peak : 0;
  const buf = ac.createBuffer(1, L, sr);
  const d = buf.getChannelData(0);
  for (let i = 0; i < L; i++) d[i] = y[i] * k;
  const out = { buf, rate };
  m.set(key, out);
  // Keep the most recent notes only (about 25 MB at most).
  if (m.size > CACHE_MAX) m.delete(m.keys().next().value as string);
  return out;
}

/** Render the plucked notes a piece will need, ahead of time (so the first bar doesn't stutter). */
export function prewarm(ac: BaseAudioContext, inst: Inst, midis: Iterable<number>): void {
  if (!isPlucked(inst)) return;
  for (const m of midis) pluckBuffer(ac, inst, m);
}

/**
 * Play one note on an instrument into `dest` at time `t` for `dur` seconds.
 * `vel` is the peak gain; `wobble` (cents) is patched into the pitch for tape wow.
 */
export function playInst(ac: BaseAudioContext, dest: AudioNode, inst: Inst, midi: number, t: number, dur: number, vel: number, wobble?: AudioNode | null): void {
  const f = midiHz(midi);
  const tie = (p: AudioParam | undefined, nodeEnd: AudioScheduledSourceNode) => {
    if (!wobble || !p) return;
    wobble.connect(p);
    nodeEnd.onended = () => { try { wobble.disconnect(p); } catch { /* already gone */ } };
  };
  const pk = pluckBuffer(ac, inst, midi);
  if (pk) {
    const g = ac.createGain();
    g.gain.value = vel;
    g.connect(dest);
    const play = (rate: number, gain: number, delay: number) => {
      const src = ac.createBufferSource();
      src.buffer = pk.buf;
      src.playbackRate.value = rate;
      let node: AudioNode = src;
      if (gain !== 1) { const gg = ac.createGain(); gg.gain.value = gain; src.connect(gg); node = gg; }
      node.connect(g);
      tie((src as AudioBufferSourceNode & { detune?: AudioParam }).detune, src);
      src.start(t + delay);
      src.stop(t + delay + pk.buf.duration);
    };
    play(pk.rate, 1, 0);
    // A dulcimer's melody string is a doubled course, a hair apart; the zither rings a sympathetic octave.
    if (inst === 'dulcimer') play(pk.rate * 1.0026, 0.55, 0.004);
    if (inst === 'zither') play(pk.rate * 2.001, 0.18, 0.002);
    // A note cut short (a damped strum) is faded out by hand.
    const hold = Math.max(dur, 0.12);
    if (hold < pk.buf.duration - 0.1 && inst === 'banjo') { g.gain.setValueAtTime(vel, t + hold); g.gain.setTargetAtTime(0.0001, t + hold, 0.12); }
    return;
  }
  const g = ac.createGain();
  g.connect(dest);
  const end = t + dur;
  const env = (peak: number, attack: number, release: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, Math.max(t + attack, end - 0.02));
    g.gain.exponentialRampToValueAtTime(0.0001, end + release);
  };
  const osc = (type: OscillatorType, freq: number, cents: number, to: AudioNode, stopAt: number): OscillatorNode => {
    const o = ac.createOscillator();
    o.type = type; o.frequency.value = freq; o.detune.value = cents;
    o.connect(to); tie(o.detune, o);
    o.start(t); o.stop(stopAt);
    return o;
  };
  if (inst === 'fiddle') {
    // Bowed: a sawtooth through a body filter, vibrato that blooms after the bow settles.
    const body = ac.createBiquadFilter(); body.type = 'lowpass'; body.frequency.value = 1500; body.Q.value = 1.1;
    const bite = ac.createBiquadFilter(); bite.type = 'peaking'; bite.frequency.value = 900; bite.gain.value = 4; bite.Q.value = 1.2;
    body.connect(bite).connect(g);
    const o = osc('sawtooth', f, 0, body, end + 0.25);
    const vib = ac.createOscillator(), depth = ac.createGain();
    vib.frequency.value = 5.4; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(0, t + 0.18); depth.gain.linearRampToValueAtTime(16, t + 0.5);
    vib.connect(depth).connect(o.detune); vib.start(t); vib.stop(end + 0.25);
    // Rosin: a breath of bow noise on the attack.
    const n = ac.createBufferSource(); n.buffer = noiseFor(ac);
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = f * 3; nf.Q.value = 2;
    const ng = ac.createGain(); ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(0.25, t + 0.04); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    n.connect(nf).connect(ng).connect(g); n.start(t, Math.random() * 0.5); n.stop(t + 0.3);
    env(vel * 0.75, Math.min(0.12, dur * 0.4), 0.18);
    return;
  }
  if (inst === 'harmonica') {
    // A free reed: a square through a cupped-hands bandpass, a little breath and hand tremolo.
    const cup = ac.createBiquadFilter(); cup.type = 'bandpass'; cup.frequency.value = Math.max(600, f * 3); cup.Q.value = 0.7;
    cup.connect(g);
    osc('square', f, 0, cup, end + 0.2);
    osc('square', f, 9, cup, end + 0.2);
    const n = ac.createBufferSource(); n.buffer = noiseFor(ac); n.loop = true;
    const nf = ac.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 1800; nf.Q.value = 0.8;
    const ng = ac.createGain(); ng.gain.value = 0.06;
    n.connect(nf).connect(ng).connect(cup); n.start(t, Math.random() * 0.5); n.stop(end + 0.2);
    env(vel * 0.75, 0.05, 0.12);
    const trem = ac.createOscillator(), tg = ac.createGain();
    trem.frequency.value = 4.6; tg.gain.value = vel * 0.08;
    trem.connect(tg).connect(g.gain); trem.start(t + 0.15); trem.stop(end + 0.2);
    return;
  }
  if (inst === 'accordion') {
    // Musette: two reeds tuned a little apart (the shimmer), and a third an octave down.
    const box = ac.createBiquadFilter(); box.type = 'lowpass'; box.frequency.value = 1700; box.Q.value = 0.6;
    box.connect(g);
    osc('sawtooth', f, -8, box, end + 0.2);
    osc('sawtooth', f, 8, box, end + 0.2);
    const low = ac.createGain(); low.gain.value = 0.45; low.connect(box);
    osc('square', f / 2, 0, low, end + 0.2);
    env(vel * 0.55, 0.06, 0.1);
    return;
  }
  if (inst === 'concertina') {
    // Smaller and dryer than the accordion: one reed pair, barely apart.
    const box = ac.createBiquadFilter(); box.type = 'lowpass'; box.frequency.value = 1400; box.Q.value = 0.7;
    box.connect(g);
    osc('square', f, -3, box, end + 0.2);
    osc('triangle', f, 4, box, end + 0.2);
    env(vel * 0.5, 0.04, 0.1);
    return;
  }
  if (inst === 'bell') {
    // A small hand bell: struck, ringing out regardless of the written length.
    const ring = 2.4;
    for (const [mul, gain] of [[1, 1], [2.76, 0.22], [5.4, 0.06]] as const) {
      const pg = ac.createGain(); pg.gain.value = gain; pg.connect(g);
      osc('sine', f * mul, 0, pg, t + ring + 0.1);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel * 0.7, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + ring);
    return;
  }
  // 'osc' is the plain soft synth the music engine draws itself; as a fallback here, a soft triangle.
  osc('triangle', f, 0, g, end + 0.2);
  env(vel, 0.04, 0.1);
}
