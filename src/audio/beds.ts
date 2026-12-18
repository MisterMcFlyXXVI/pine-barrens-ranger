/**
 * Ambient beds: continuous, looped layers of world sound under the one-shot
 * ambience (no audio files; each loop is rendered once from code).
 *
 *   creek    running water and bubbles, louder as you near a stream (and panned toward it)
 *   wind     a moving, gusting wind on high ground and in weather
 *   crickets a chorus that hushes when you walk through it and comes back behind you
 *   chatter  the diner at mealtimes: murmured talk and cutlery
 *   hearth   the woodstove ticking and crackling indoors
 *   surf     a slow wash of small waves at Tidewater
 *   storm    low thunder-roll rumble and steady rain outside (soft through the walls)
 *
 * The game sets each bed's level and pan every frame (`beds.set`); levels glide.
 * Beds go through sfx's muffle filter, so the outdoors heard from inside is low and dull.
 */
import { sfx } from './sfx';

export type BedId = 'creek' | 'wind' | 'crickets' | 'chatter' | 'hearth' | 'surf' | 'storm';
export const BEDS: readonly BedId[] = ['creek', 'wind', 'crickets', 'chatter', 'hearth', 'surf', 'storm'];

interface Live { src: AudioBufferSourceNode; gain: GainNode; pan: StereoPannerNode | null; extra: AudioScheduledSourceNode[]; vol: number; p: number }

/** Render a bed's loop (mono). Loops are long enough not to be heard as loops. */
function render(id: BedId, sr: number): Float32Array {
  const secs = id === 'surf' ? 10 : id === 'chatter' ? 9 : id === 'wind' || id === 'storm' ? 8 : 6;
  const L = Math.floor(secs * sr);
  const y = new Float32Array(L);
  const rnd = () => Math.random() * 2 - 1;
  const add = (at: number, len: number, fn: (i: number, t: number) => number) => {
    for (let i = 0; i < len; i++) y[(at + i) % L] += fn(i, i / sr);
  };
  if (id === 'creek') {
    // A bed of soft rushing noise (a leaky integrator takes the hiss off)...
    let b = 0;
    for (let i = 0; i < L; i++) { b = b * 0.96 + rnd() * 0.2; y[i] = b * 0.6 + rnd() * 0.12; }
    // ...and bubbles: tiny rising sine chirps.
    const n = secs * 14;
    for (let k = 0; k < n; k++) {
      const at = Math.floor(Math.random() * L), len = Math.floor(sr * (0.015 + Math.random() * 0.03));
      const f0 = 350 + Math.random() * 600, amp = 0.15 + Math.random() * 0.35;
      let ph = 0;
      add(at, len, (i, t) => { const f = f0 * (1 + 2.2 * t / (len / sr)); ph += 2 * Math.PI * f / sr; return Math.sin(ph) * amp * Math.sin(Math.PI * i / len); });
    }
  } else if (id === 'wind') {
    for (let i = 0; i < L; i++) y[i] = rnd();
  } else if (id === 'crickets') {
    // Three crickets, each with its own pitch and pace.
    for (let c = 0; c < 3; c++) {
      const f = 3900 + c * 260 + Math.random() * 120, period = 0.55 + c * 0.17 + Math.random() * 0.1;
      const pulses = 3 + c % 2, amp = 0.35 - c * 0.06;
      for (let t0 = Math.random() * period; t0 < secs; t0 += period * (0.9 + Math.random() * 0.2)) {
        for (let p = 0; p < pulses; p++) {
          const at = Math.floor((t0 + p * 0.048) * sr), len = Math.floor(sr * 0.028);
          add(at, len, (i, t) => Math.sin(2 * Math.PI * f * t) * amp * Math.sin(Math.PI * i / len));
        }
      }
    }
  } else if (id === 'chatter') {
    // Five voices talking in turns: a buzzy carrier at a speaking pitch, shaped into syllables.
    for (let v = 0; v < 5; v++) {
      const f0 = 105 + Math.random() * 120;
      let t = Math.random() * 1.5;
      while (t < secs) {
        const burst = 0.8 + Math.random() * 2.2, rate = 3.5 + Math.random() * 2.5;
        const at = Math.floor(t * sr), len = Math.floor(burst * sr);
        let ph = 0;
        add(at, len, (i, tt) => {
          const f = f0 * (1 + 0.08 * Math.sin(2 * Math.PI * 0.7 * tt) + 0.04 * Math.sin(2 * Math.PI * rate * 0.5 * tt));
          ph += f / sr;
          const saw = 2 * (ph % 1) - 1;
          const syl = Math.max(0, Math.sin(2 * Math.PI * rate * tt)) ** 1.5;
          const edge = Math.min(1, i / (sr * 0.1), (len - i) / (sr * 0.1));
          return saw * syl * edge * 0.12;
        });
        t += burst + 0.4 + Math.random() * 2;
      }
    }
    // Cutlery on plates, now and then.
    for (let k = 0; k < secs * 0.8; k++) {
      const at = Math.floor(Math.random() * L), len = Math.floor(sr * 0.12), f = 2400 + Math.random() * 1400;
      add(at, len, (_i, t) => Math.sin(2 * Math.PI * f * t) * 0.08 * Math.exp(-t * 40));
    }
  } else if (id === 'hearth') {
    let b = 0;
    for (let i = 0; i < L; i++) { b = b * 0.995 + rnd() * 0.02; y[i] = b * 0.5; }
    for (let k = 0; k < secs * 9; k++) {
      const at = Math.floor(Math.random() * L), len = Math.floor(sr * (0.002 + Math.random() * 0.01)), amp = 0.2 + Math.random() * 0.6;
      add(at, len, (i) => rnd() * amp * (1 - i / len));
    }
  } else if (id === 'storm') {
    // A low, rolling rumble with a curtain of steady rain over it and a gust now and then.
    let b = 0;
    for (let i = 0; i < L; i++) {
      const t = i / sr;
      b = b * 0.994 + rnd() * 0.028;
      y[i] = b * 0.85 + rnd() * 0.032 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.13 * t));
    }
    for (let k = 0; k < secs; k++) {
      const at = Math.floor(Math.random() * L), len = Math.floor(sr * (0.5 + Math.random() * 1.1));
      add(at, len, (_i, t) => rnd() * 0.1 * Math.sin(Math.PI * t / (len / sr)) ** 1.5);
    }
  } else if (id === 'surf') {
    // Two waves in ten seconds: a swell of wash, then the hiss of the backrush.
    let b = 0;
    for (let i = 0; i < L; i++) {
      const t = i / sr, ph = (t % 5) / 5;
      const env = ph < 0.35 ? Math.sin(Math.PI * ph / 0.7) : Math.exp(-(ph - 0.35) * 4) * (0.85 + 0.15 * Math.sin(t * 7));
      b = b * 0.9 + rnd() * 0.3;
      y[i] = (b * 0.7 + rnd() * 0.15 * (ph > 0.35 ? 1 : 0.4)) * (0.15 + env);
    }
  }
  // Crossfade the seam so the loop never clicks.
  const xf = Math.floor(sr * 0.25);
  for (let i = 0; i < xf; i++) { const k = i / xf; y[i] = y[i] * k + y[L - xf + i] * (1 - k); }
  const out = y.subarray(0, L - xf);
  let peak = 0; for (let i = 0; i < out.length; i++) peak = Math.max(peak, Math.abs(out[i]));
  if (peak > 0) for (let i = 0; i < out.length; i++) out[i] /= peak;
  return out;
}

/** Each bed's filter and loudness at full level. */
const SHAPE: Record<BedId, { type: BiquadFilterType; f: number; q: number; gain: number }> = {
  creek: { type: 'bandpass', f: 1300, q: 0.45, gain: 0.5 },
  wind: { type: 'lowpass', f: 480, q: 1.4, gain: 0.5 },
  crickets: { type: 'highpass', f: 2500, q: 0.5, gain: 0.25 },
  chatter: { type: 'lowpass', f: 1100, q: 0.6, gain: 0.5 },
  hearth: { type: 'lowpass', f: 2600, q: 0.5, gain: 0.35 },
  surf: { type: 'lowpass', f: 1000, q: 0.5, gain: 0.5 },
  storm: { type: 'lowpass', f: 520, q: 0.8, gain: 0.42 },
};

class Beds {
  private live = new Map<BedId, Live>();
  private bufs = new Map<BedId, AudioBuffer>();
  private ac: AudioContext | null = null;
  /** The Jukebox's levels, overriding the game's while it's open. */
  solo: Map<BedId, number> | null = null;

  /** Set a bed's level (0..1) and pan (-1..1). Call every frame; changes glide. */
  set(id: BedId, vol: number, pan = 0): void {
    if (this.solo) { vol = this.solo.get(id) ?? 0; pan = 0; }
    const out = sfx.bedOutput();
    if (!out || out.ac.state !== 'running') { if (!out) this.stopAll(); return; }
    if (this.ac !== out.ac) { this.stopAll(); this.ac = out.ac; this.bufs.clear(); }
    let b = this.live.get(id);
    if (!b) {
      if (vol < 0.005) return;
      b = this.start(out.ac, out.dest, id);
    }
    const t = out.ac.currentTime;
    if (Math.abs(vol - b.vol) > 0.004) { b.gain.gain.setTargetAtTime(vol * SHAPE[id].gain, t, 0.6); b.vol = vol; }
    if (b.pan && Math.abs(pan - b.p) > 0.03) { b.pan.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.3); b.p = pan; }
  }

  /** Everything off at once (the title screen). */
  silence(): void { for (const id of this.live.keys()) this.set(id, 0); }

  private start(ac: AudioContext, dest: AudioNode, id: BedId): Live {
    let buf = this.bufs.get(id);
    if (!buf) {
      const data = render(id, ac.sampleRate);
      buf = ac.createBuffer(1, data.length, ac.sampleRate);
      buf.getChannelData(0).set(data);
      this.bufs.set(id, buf);
    }
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = true;
    const sh = SHAPE[id];
    const f = ac.createBiquadFilter(); f.type = sh.type; f.frequency.value = sh.f; f.Q.value = sh.q;
    const gain = ac.createGain(); gain.gain.value = 0;
    const pan = typeof ac.createStereoPanner === 'function' ? ac.createStereoPanner() : null;
    // The wind gusts: a slow swell on its own gain stage before the level.
    const shape = ac.createGain(); shape.gain.value = 1;
    src.connect(f).connect(shape).connect(gain);
    if (pan) gain.connect(pan).connect(dest); else gain.connect(dest);
    const extra: AudioScheduledSourceNode[] = [];
    if (id === 'wind') {
      // Its colour drifts...
      const lfo = ac.createOscillator(), depth = ac.createGain();
      lfo.frequency.value = 0.13; depth.gain.value = 260;
      lfo.connect(depth).connect(f.frequency); lfo.start(); extra.push(lfo);
      // ...and it comes in gusts.
      const gust = ac.createOscillator(), gd = ac.createGain();
      gust.frequency.value = 0.071; gd.gain.value = 0.35;
      shape.gain.value = 0.65;
      gust.connect(gd).connect(shape.gain); gust.start(); extra.push(gust);
    }
    if (id === 'creek') {
      // A slow swell in the water's sound.
      const lfo = ac.createOscillator(), depth = ac.createGain();
      lfo.frequency.value = 0.09; depth.gain.value = 300;
      lfo.connect(depth).connect(f.frequency); lfo.start(); extra.push(lfo);
    }
    src.start(0, Math.random() * buf.duration);
    const live: Live = { src, gain, pan, extra, vol: 0, p: 0 };
    this.live.set(id, live);
    return live;
  }

  private stopAll(): void {
    for (const b of this.live.values()) {
      try { b.src.stop(); for (const e of b.extra) e.stop(); } catch { /* already stopped */ }
      b.src.disconnect(); b.gain.disconnect(); b.pan?.disconnect();
    }
    this.live.clear();
  }
}

export const beds = new Beds();
