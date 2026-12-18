/**
 * Procedural chiptune SFX — pure Web Audio API (square / triangle / filtered
 * noise). No audio files. Call `unlock()` from a user gesture first.
 */
export type Surface = 'grass' | 'wood' | 'bog' | 'sand' | 'stone' | 'gravel';

const MUTE_KEY = 'pbr_muted';

export type Wave = OscillatorType;

/** The acoustic space you're standing in: each gets its own generated echo (see `setRoom`). */
export type Room = 'open' | 'woods' | 'ridge' | 'town' | 'cabin' | 'hall' | 'chapel' | 'mine' | 'boardwalk' | 'heath';
interface RoomDef {
  /** Seconds to fall 60 dB. */ t60: number;
  /** Echo level. */ wet: number;
  /** Seconds before the first reflection. */ pre: number;
  /** How quickly the tail darkens, 0 (bright) .. 1 (very dark). */ dark: number;
  /** A distinct slap-back echo (the mine's hard walls), seconds. */ slap?: number;
}
export const ROOMS: Record<Room, RoomDef> = {
  open: { t60: 0.5, wet: 0, pre: 0, dark: 0.5 },
  // Trees scatter sound back softly and swallow the highs.
  woods: { t60: 0.9, wet: 0.1, pre: 0.012, dark: 0.75 },
  // Wide open air: a long, faint return off the far slopes.
  ridge: { t60: 1.8, wet: 0.09, pre: 0.09, dark: 0.6 },
  heath: { t60: 0.8, wet: 0.05, pre: 0.05, dark: 0.5 },
  // Clapboard and brick on Main Street.
  town: { t60: 0.55, wet: 0.08, pre: 0.008, dark: 0.45 },
  // Small and warm: logs, quilts and a woodstove.
  cabin: { t60: 0.32, wet: 0.12, pre: 0.003, dark: 0.7 },
  // Shops, the diner, the museum, homes.
  hall: { t60: 0.6, wet: 0.13, pre: 0.006, dark: 0.55 },
  // The chapel: plaster and pine, a long soft ring.
  chapel: { t60: 2.4, wet: 0.26, pre: 0.02, dark: 0.45 },
  // The mine: cold rock, a slap off the rib and a ringing drift.
  mine: { t60: 1.2, wet: 0.24, pre: 0.01, dark: 0.55, slap: 0.11 },
  // Tidewater's boardwalks: dry, the open water takes the sound away.
  boardwalk: { t60: 0.22, wet: 0.05, pre: 0.004, dark: 0.3 },
};

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

class Sfx {
  private ac: AudioContext | null = null;
  private master: GainNode | null = null;
  /** Separate volume knobs under the master: sound effects and music. */
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  /** World sounds (through the room's echo) and UI sounds (always dry). */
  private world: GainNode | null = null;
  private uiBus: GainNode | null = null;
  /** Ambient beds pass through a muffle filter (the outdoors, heard from inside). */
  private bedIn: GainNode | null = null;
  private muffleF: BiquadFilterNode | null = null;
  private room: Room = 'open';
  private roomFx: { conv: ConvolverNode; wet: GainNode } | null = null;
  private irs = new Map<Room, AudioBuffer>();
  /** The next sounds are UI (dry), and the jitter for the next sounds (pitch and volume multipliers). */
  private dry = false;
  private jp = 1;
  private jv = 1;
  /** Round-robin counter for impacts. */
  private rr = 0;
  /** The key of the music that's playing: UI sounds are tuned to it. */
  private key = { root: 55, mode: MAJOR_SCALE };
  private vol = { music: 0.8, sfx: 0.8 };
  private noiseBuf: AudioBuffer | null = null;
  muted: boolean;
  private stepFlip = false;
  /** Spatial placement for the next sounds (see `spatial`): -1 left .. 1 right, and a volume scale. */
  private pan = 0;
  private vs = 1;

  /** Play `fn`'s sounds from somewhere: panned left/right and quieter with distance. */
  spatial(pan: number, vol: number, fn: () => void): void {
    if (vol <= 0.02) return;
    this.pan = Math.max(-1, Math.min(1, pan)); this.vs = Math.max(0, Math.min(1, vol));
    try { fn(); } finally { this.pan = 0; this.vs = 1; }
  }

  /** The output for one sound: through a stereo panner when it's placed off-centre, disconnected when the source ends. */
  private out(ac: AudioContext, src?: AudioScheduledSourceNode): AudioNode {
    const dest = (this.dry ? this.uiBus : this.world) ?? this.sfxBus ?? this.master!;
    if (!this.pan || typeof ac.createStereoPanner !== 'function') return dest;
    const pn = ac.createStereoPanner();
    pn.pan.value = this.pan;
    pn.connect(dest);
    if (src) src.onended = () => { try { pn.disconnect(); } catch { /* already gone */ } };
    return pn;
  }

  constructor() {
    let m = false;
    try { m = localStorage.getItem(MUTE_KEY) === '1'; } catch { /* storage may be blocked */ }
    this.muted = m;
  }

  /** Must be called from a user gesture (key / pointer) to satisfy autoplay rules. */
  unlock(): void {
    if (!this.ac) {
      const w = window as unknown as { webkitAudioContext?: typeof AudioContext };
      const Ctor = window.AudioContext ?? w.webkitAudioContext;
      if (!Ctor) return;
      this.ac = new Ctor();
      this.master = this.ac.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.ac.destination);
      this.sfxBus = this.ac.createGain();
      this.sfxBus.gain.value = this.curve(this.vol.sfx);
      this.sfxBus.connect(this.master);
      this.musicBus = this.ac.createGain();
      this.musicBus.gain.value = this.curve(this.vol.music);
      this.musicBus.connect(this.master);
      this.world = this.ac.createGain();
      this.world.connect(this.sfxBus);
      this.uiBus = this.ac.createGain();
      this.uiBus.connect(this.sfxBus);
      this.muffleF = this.ac.createBiquadFilter();
      this.muffleF.type = 'lowpass'; this.muffleF.frequency.value = 12000; this.muffleF.Q.value = 0.4;
      this.bedIn = this.ac.createGain();
      this.bedIn.connect(this.muffleF).connect(this.sfxBus);
      const room = this.room; this.room = 'open'; this.setRoom(room);
      const len = this.ac.sampleRate;
      this.noiseBuf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ac.state === 'suspended') void this.ac.resume();
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch { /* ignore */ }
    if (this.master && this.ac) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ac.currentTime, 0.02);
    return this.muted;
  }

  /** Shared output for the music engine (muting the master silences both). */
  output(): { ac: AudioContext; dest: AudioNode } | null {
    return this.ac && this.musicBus ? { ac: this.ac, dest: this.musicBus } : null;
  }

  /** Where ambient beds plug in (see beds.ts); null until audio is unlocked. */
  bedOutput(): { ac: AudioContext; dest: AudioNode } | null {
    return this.ac && this.bedIn && !this.muted ? { ac: this.ac, dest: this.bedIn } : null;
  }

  /** Indoors, the outdoor beds come through the walls: low and muffled. */
  muffle(on: boolean): void {
    if (!this.ac || !this.muffleF) return;
    const f = on ? 480 : 12000;
    if (Math.abs(this.muffleF.frequency.value - f) > 50) this.muffleF.frequency.setTargetAtTime(f, this.ac.currentTime, 0.25);
  }

  /** Generate an impulse response: two channels of decaying noise, darkening as it dies, plus any slap-back. */
  private impulse(ac: AudioContext, r: Room): AudioBuffer {
    const hit = this.irs.get(r);
    if (hit) return hit;
    const d = ROOMS[r], sr = ac.sampleRate;
    const len = Math.max(0.1, d.t60 * 1.1 + d.pre + (d.slap ?? 0) * 3);
    const L = Math.floor(len * sr);
    const buf = ac.createBuffer(2, L, sr);
    for (let ch = 0; ch < 2; ch++) {
      const y = buf.getChannelData(ch);
      let lp = 0, energy = 0;
      const p0 = Math.floor(d.pre * sr);
      for (let i = p0; i < L; i++) {
        const t = (i - p0) / sr;
        const env = Math.exp(-6.9 * t / d.t60);
        // The tail loses its highs: the lowpass coefficient falls with time.
        const a = Math.max(0.03, 0.9 - d.dark * Math.min(1, t / (d.t60 * 0.6)) * 0.85);
        lp += a * ((Math.random() * 2 - 1) - lp);
        y[i] = lp * env;
      }
      if (d.slap) for (const [k, amp] of [[1, 0.55], [2, 0.28], [3, 0.12]] as const) {
        const at = Math.floor((d.pre + d.slap * k + ch * 0.004) * sr);
        for (let j = 0; j < 40 && at + j < L; j++) y[at + j] += amp * (1 - j / 40) * (Math.random() * 0.6 + 0.4) * (j % 2 ? -1 : 1);
      }
      for (let i = 0; i < L; i++) energy += y[i] * y[i];
      // Unit energy, so the room's `wet` sets how loud the echo is against the dry sound.
      const k = energy > 0 ? 1 / Math.sqrt(energy) : 0;
      for (let i = 0; i < L; i++) y[i] *= k;
    }
    this.irs.set(r, buf);
    return buf;
  }

  /** Move into another acoustic space: the echo crossfades over half a second. */
  /** Hold one room whatever the game asks (the Jukebox), or null to let go. */
  lockRoom(r: Room | null): void { this.roomLock = null; if (r) this.setRoom(r); this.roomLock = r; }
  private roomLock: Room | null = null;
  get currentRoom(): Room { return this.room; }

  setRoom(r: Room): void {
    if (this.roomLock) return;
    if (r === this.room) return;
    this.room = r;
    const ac = this.ac;
    if (!ac || !this.world || !this.sfxBus) return;
    const old = this.roomFx;
    if (old) { old.wet.gain.setTargetAtTime(0, ac.currentTime, 0.2); setTimeout(() => { try { this.world?.disconnect(old.conv); } catch { /* gone */ } old.conv.disconnect(); old.wet.disconnect(); }, 1500); }
    this.roomFx = null;
    const d = ROOMS[r];
    if (d.wet <= 0) return;
    const conv = ac.createConvolver();
    conv.normalize = false;
    conv.buffer = this.impulse(ac, r);
    const wet = ac.createGain();
    wet.gain.setValueAtTime(0, ac.currentTime);
    wet.gain.setTargetAtTime(d.wet, ac.currentTime, 0.2);
    this.world.connect(conv); conv.connect(wet).connect(this.sfxBus);
    this.roomFx = { conv, wet };
  }

  /** The music's key, so blips, coins and chimes sit in tune with it. */
  setKey(root: number, mode: number[]): void { this.key = { root, mode }; }

  /** The pitch of a scale degree of the current key, in the octave nearest `near` Hz. */
  private kHz(deg: number, near: number): number {
    const { root, mode } = this.key;
    const o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7;
    let m = root + o * 12 + mode[i];
    const target = 69 + 12 * Math.log2(near / 440);
    while (m < target - 6) m += 12;
    while (m > target + 6) m -= 12;
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  /** Play `fn`'s sounds dry (UI: no room echo). */
  private ui(fn: () => void): void { const was = this.dry; this.dry = true; try { fn(); } finally { this.dry = was; } }

  /** Play `fn`'s sounds with a little random pitch, volume and timing, so repeats don't sound like a loop. */
  private vary(fn: () => void, p = 0.05, v = 0.18): void {
    this.jp = 1 + (Math.random() * 2 - 1) * p; this.jv = 1 + (Math.random() * 2 - 1) * v;
    try { fn(); } finally { this.jp = 1; this.jv = 1; }
  }

  /** Perceptual-ish volume curve (0-1 in, gain out). */
  private curve(v: number): number { return v <= 0 ? 0 : v * v; }

  /** Music and sound-effect volume, 0-100 each (Settings). */
  setVolumes(music: number, sfxVol: number): void {
    this.vol = { music: music / 100, sfx: sfxVol / 100 };
    if (!this.ac) return;
    this.musicBus?.gain.setTargetAtTime(this.curve(this.vol.music), this.ac.currentTime, 0.03);
    this.sfxBus?.gain.setTargetAtTime(this.curve(this.vol.sfx), this.ac.currentTime, 0.03);
  }

  private ready(): AudioContext | null {
    if (!this.ac || !this.master || this.muted) return null;
    return this.ac;
  }

  private tone(type: Wave, f0: number, f1: number, dur: number, vol: number, delay = 0): void {
    vol *= this.vs * this.jv; f0 *= this.jp; f1 *= this.jp;
    const ac = this.ready();
    if (!ac || !this.master) return;
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out(ac, o));
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  private noise(dur: number, vol: number, type: BiquadFilterType, f0: number, f1 = f0, q = 1, delay = 0): void {
    vol *= this.vs * this.jv; f0 *= this.jp; f1 *= this.jp;
    const ac = this.ready();
    if (!ac || !this.master || !this.noiseBuf) return;
    const t = ac.currentTime + delay;
    const src = ac.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.out(ac, src));
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  /* ---- movement ---- */
  step(surface: Surface): void { this.vary(() => this.stepRaw(surface), 0.07, 0.22); }
  private stepRaw(surface: Surface): void {
    this.stepFlip = !this.stepFlip;
    const v = this.stepFlip ? 1 : 0.85;
    switch (surface) {
      case 'grass':
        this.noise(0.05, 0.09 * v, 'bandpass', 2400 * v, 1400, 1.2);
        break;
      case 'sand':
        this.noise(0.06, 0.08 * v, 'highpass', 3200, 2000, 0.8);
        break;
      case 'stone':
        // Pavers: a short hard tap with a little heel scuff.
        this.tone('square', 420 * v, 300, 0.025, 0.035);
        this.noise(0.03, 0.05 * v, 'bandpass', 1800, 1200, 2);
        break;
      case 'gravel':
        // Ballast and scree: a crunch of small stones.
        this.noise(0.09, 0.09 * v, 'bandpass', 2600 * v, 900, 0.7);
        this.noise(0.04, 0.05, 'highpass', 4200, 3000, 1, 0.03);
        break;
      case 'wood':
        this.tone('triangle', 190 * v, 120, 0.05, 0.12);
        this.noise(0.025, 0.05, 'highpass', 3000);
        break;
      case 'bog':
        // Two squelches, so it isn't one sound on repeat.
        if (Math.random() < 0.5) { this.noise(0.12, 0.12, 'lowpass', 900, 220, 4); this.tone('sine', 110 * v, 60, 0.1, 0.1, 0.02); }
        else { this.noise(0.16, 0.1, 'lowpass', 650, 160, 6); this.tone('sine', 85 * v, 48, 0.14, 0.09, 0.03); }
        break;
    }
  }

  /** A creature's call, by temperament (kept soft: heard at a distance, or through the camcorder mic). */
  creature(kind: string): void {
    if (kind === 'predator') { this.noise(0.55, 0.05, 'lowpass', 320, 140, 2); this.tone('square', 72, 54, 0.5, 0.025); }
    else if (kind === 'skittish') { this.tone('triangle', 1800, 2500, 0.06, 0.03); this.tone('triangle', 1900, 2600, 0.06, 0.03, 0.12); }
    else if (kind === 'spectral') { this.tone('triangle', 560, 880, 0.35, 0.03); this.tone('triangle', 880, 520, 0.4, 0.025, 0.35); }
    else if (kind === 'territorial') { this.noise(0.22, 0.06, 'bandpass', 520, 380, 3); this.noise(0.22, 0.06, 'bandpass', 480, 340, 3, 0.32); }
    else { this.tone('triangle', 330, 300, 0.25, 0.035); this.tone('triangle', 330, 290, 0.3, 0.03, 0.4); }
  }
  /** Radio static, swelling and fading. */
  radioStatic(): void { this.noise(0.6, 0.05, 'bandpass', 3000, 900, 1); this.tone('square', 660, 640, 0.05, 0.02, 0.5); }
  /** Knock knock. */
  knock(): void { this.noise(0.05, 0.12, 'lowpass', 400, 200, 3); this.noise(0.05, 0.12, 'lowpass', 400, 200, 3, 0.16); }
  /** A frog hopping into the water. */
  plop(): void { this.vary(() => this.plopRaw(), 0.12); }
  private plopRaw(): void { this.tone('triangle', 620, 180, 0.09, 0.07); this.noise(0.08, 0.05, 'bandpass', 900, 400, 2, 0.03); }
  /** The chapel bell: a struck fundamental with two inharmonic partials, left to ring. */
  churchBell(): void {
    for (const [f, d, v] of [[196, 0, 0.5], [293, 0.01, 0.28], [392, 0.02, 0.2], [523, 0.03, 0.12], [784, 0.04, 0.06]] as const) {
      this.tone('triangle', f, f, 1.6, v, d);
      this.tone('sine', f * 2.01, f * 2.0, 1.1, v * 0.35, d);
    }
    this.noise(0.08, 0.05, 'bandpass', 2400, 1200, 2);
  }

  /** Porch wind chimes. */
  chimes(): void { for (const [k, f] of [[0, 1568], [1, 1976], [2, 1760], [3, 2349]] as const) this.tone('triangle', f, f, 0.5, 0.025, k * 0.11 + Math.random() * 0.05); }
  bump(): void { this.tone('square', 90, 70, 0.06, 0.05); }

  /** Small birds taking off: a few quick wingbeats. */
  flutter(): void { for (let k = 0; k < 4; k++) this.noise(0.05, 0.04, 'bandpass', 2400 + k * 200, 1400, 1.5, k * 0.06); }
  rustle(): void {
    this.noise(0.18, 0.08, 'bandpass', 3800, 1800, 2);
    this.noise(0.12, 0.05, 'bandpass', 2600, 4200, 2, 0.06);
  }

  /* ---- tools ---- */
  swing(): void { this.vary(() => this.noise(0.12, 0.08, 'bandpass', 600, 2600, 1.5), 0.1); }

  till(): void {
    this.vary(() => {
      this.tone('square', 120, 60, 0.08, 0.1);
      this.noise(0.14, 0.14, 'lowpass', 700, 200, 1);
      // Clods landing a beat later.
      this.noise(0.05, 0.05, 'lowpass', 900, 400, 1, 0.12 + Math.random() * 0.05);
    });
  }

  water(): void {
    this.vary(() => {
      this.noise(0.28, 0.09, 'highpass', 2500, 5000, 0.7);
      for (let i = 0; i < 4; i++) this.tone('triangle', 900 + Math.random() * 700, 600, 0.05, 0.05, 0.03 + i * 0.05 + Math.random() * 0.02);
    });
  }

  refill(): void {
    for (let i = 0; i < 5; i++) this.tone('sine', 220 + i * 70, 330 + i * 90, 0.09, 0.1, i * 0.07);
    this.noise(0.4, 0.05, 'lowpass', 600, 1400, 2);
  }

  /** An axe or scythe biting: three tunings in turn, each a little different every time. */
  chop(): void {
    const k = this.rr++ % 3;
    this.vary(() => {
      const f = [320, 290, 345][k];
      // The bite, the wood's knock, and a splinter.
      this.tone('square', f, f * 0.44, 0.06, 0.1);
      this.noise(0.08, 0.12, 'bandpass', [2600, 2300, 2800][k], 1200, 2);
      this.tone('triangle', f * 0.55, f * 0.4, 0.09, 0.05, 0.01);
      if (Math.random() < 0.4) this.noise(0.04, 0.04, 'highpass', 4200, 3500, 1, 0.05);
    });
  }

  /** A tree coming down: the last bite, the crack of the hinge, the long creak, the fall, the leaves. */
  fell(): void {
    this.chop();
    this.noise(0.09, 0.12, 'highpass', 2800, 1800, 1, 0.08);
    this.tone('square', 900, 180, 0.05, 0.05, 0.08);
    this.tone('sawtooth', 150, 92, 1.0, 0.03, 0.25);
    this.noise(1.0, 0.04, 'bandpass', 420, 260, 6, 0.25);
    this.noise(0.7, 0.26, 'lowpass', 340, 70, 1, 1.25);
    this.tone('sine', 95, 45, 0.45, 0.16, 1.25);
    this.noise(0.6, 0.06, 'bandpass', 3400, 1800, 1.5, 1.3);
  }

  rockHit(): void {
    const k = this.rr++ % 3;
    this.vary(() => {
      const f = [560, 520, 600][k];
      this.tone('square', f, f * 0.9, 0.04, 0.08);
      this.tone('triangle', f * 2.5, f * 2.15, 0.12, 0.06, 0.01);
      this.noise(0.05, 0.08, 'highpass', 4000);
      // Chips skittering off.
      for (let i = 0; i < 2; i++) this.noise(0.02, 0.03, 'highpass', 5000, 4000, 1, 0.06 + i * 0.05 + Math.random() * 0.03);
    }, 0.04);
  }

  /** The reel's ratchet: a quick run of pawl clicks. */
  reel(): void {
    this.vary(() => { for (let k = 0; k < 6; k++) { this.noise(0.012, 0.05, 'bandpass', 3200, 3000, 4, k * 0.034); this.tone('square', 2300, 2100, 0.008, 0.012, k * 0.034); } }, 0.05);
  }

  crumble(): void {
    this.noise(0.3, 0.16, 'lowpass', 1400, 200, 1);
    this.tone('square', 140, 50, 0.2, 0.08);
  }

  plant(): void {
    this.tone('triangle', 420, 640, 0.06, 0.12);
    this.tone('triangle', 640, 860, 0.06, 0.1, 0.06);
    this.noise(0.06, 0.05, 'lowpass', 800);
  }

  harvest(): void {
    this.tone('sine', 220, 880, 0.08, 0.14);
    [[0, 523], [2, 659], [4, 784]].forEach(([d, near], i) => { const f = this.kHz(d, near); this.tone('square', f, f, 0.06, 0.06, 0.06 + i * 0.05); });
  }

  coin(): void {
    this.ui(() => {
      const a = this.kHz(4, 988), b = this.kHz(0, 1319);
      this.tone('square', a, a, 0.06, 0.07);
      this.tone('square', b, b, 0.14, 0.07, 0.06);
    });
  }

  eat(): void {
    for (let i = 0; i < 3; i++) this.noise(0.05, 0.1, 'bandpass', 1200 + i * 200, 800, 3, i * 0.11);
    this.tone('triangle', 520, 780, 0.1, 0.08, 0.36);
  }

  /* ---- UI ---- */
  blip(): void { this.ui(() => { const f = this.kHz(0, 880); this.tone('square', f, f, 0.03, 0.05); }); }
  type(): void { this.ui(() => this.tone('square', 1200 + Math.random() * 120, 1200, 0.015, 0.025)); }
  /** The hound pup: two little yips. */
  /** A skill level-up: a soft rising arpeggio (low, warm). */
  levelUp(): void { this.ui(() => [[0, 196], [2, 247], [4, 294], [7, 392]].forEach(([d, near], i) => { const f = this.kHz(d, near); this.tone('triangle', f, f, 0.22, 0.06, i * 0.09); })); }

  /** A low growl from the dark (or from your own dog, at the treeline). */
  growl(): void { this.noise(0.7, 0.07, 'lowpass', 260, 140, 4); this.tone('sawtooth', 70, 62, 0.7, 0.03); }
  /** Something heavy stepping behind you, a beat out of time with your own. */
  stalkStep(): void { this.noise(0.09, 0.09, 'lowpass', 380, 160, 2); this.tone('sine', 82, 60, 0.08, 0.04); }
  /** Something heavy pushing through brush just off-screen. */
  brush(): void { this.noise(0.35, 0.05, 'bandpass', 900, 500, 1.5); }

  bark(): void { this.tone('square', 700, 520, 0.07, 0.05); this.tone('square', 760, 560, 0.07, 0.05, 0.12); }
  /** The raven: a soft, gravelly caw. */
  caw(): void { this.noise(0.22, 0.05, 'bandpass', 900, 700, 3); this.tone('sawtooth', 330, 260, 0.2, 0.025); }
  /** A speaker's typing voice: their pitch, wobbling a little like speech. */
  voice(wave: Wave, f: number, lilt: number): void {
    this.ui(() => {
      const k = 1 + (Math.random() * 2 - 1) * lilt;
      // Buzzy waves sit quieter; a low voice (Buster's woof) drops in pitch and lasts a touch longer.
      const low = f < 200;
      this.tone(wave, f * k, f * k * (low ? 0.78 : Math.random() < 0.3 ? 0.92 : 1.02), low ? 0.07 : 0.04, wave === 'square' || wave === 'sawtooth' ? 0.022 : 0.04);
    });
  }
  confirm(): void { this.ui(() => { const a = this.kHz(2, 660), b = this.kHz(4, 990); this.tone('square', a, a, 0.05, 0.07); this.tone('square', b, b, 0.08, 0.07, 0.05); }); }
  cancel(): void { this.ui(() => { const a = this.kHz(4, 520), b = this.kHz(0, 350); this.tone('square', a, a, 0.05, 0.06); this.tone('square', b, b, 0.08, 0.06, 0.05); }); }
  error(): void { this.ui(() => { this.tone('square', 140, 120, 0.16, 0.08); this.tone('square', 147, 125, 0.16, 0.05); }); }
  open(): void { this.ui(() => { const a = this.kHz(0, 330); this.tone('triangle', a, a * 2, 0.08, 0.1); }); }
  /** The cabin's screen door: a spring creak and a wooden slap. */
  screenDoor(): void { this.tone('triangle', 520, 380, 0.18, 0.025); this.noise(0.05, 0.14, 'lowpass', 900, 300, 2, 0.2); }
  /** A heavy door on old hinges (the chapel, the museum, the station). */
  heavyDoor(): void { this.tone('sawtooth', 120, 95, 0.4, 0.02); this.noise(0.12, 0.12, 'lowpass', 300, 120, 2, 0.32); }
  /** A woodpecker, somewhere up a dead snag. */
  woodpecker(): void { for (let k = 0; k < 7; k++) this.noise(0.015, 0.07, 'bandpass', 1500, 1200, 6, k * 0.06); }
  /** Spring peepers and a bullfrog under them. */
  frogs(): void { for (let k = 0; k < 5; k++) this.tone('sine', 2500 + Math.random() * 400, 2900, 0.05, 0.015, k * 0.14 + Math.random() * 0.05); this.tone('square', 98, 92, 0.3, 0.025, 0.5); }
  /** Wind singing in the tower guy-wires. */
  wire(): void { this.tone('sine', 330, 336, 2.2, 0.018); this.tone('sine', 495, 490, 2.2, 0.01, 0.2); }
  /** A freight horn, far down the valley. */
  horn(): void { this.tone('sawtooth', 233, 233, 1.8, 0.012); this.tone('sawtooth', 294, 294, 1.8, 0.01); this.tone('sawtooth', 349, 349, 1.8, 0.008); }
  /** A hawk, high and far. */
  hawk(): void { this.tone('sine', 2200, 1400, 0.9, 0.02); }
  /** Summer cicadas sawing in the pines. */
  cicada(): void {
    for (let k = 0; k < 24; k++) this.tone('triangle', 5100 + Math.sin(k * 0.55) * 320, 4900, 0.03, 0.007 + (k % 5 === 0 ? 0.005 : 0), k * 0.032);
    this.noise(0.8, 0.01, 'highpass', 4800, 4200, 1);
  }
  /** A wild turkey gobbling from the brush. */
  turkey(): void { this.tone('sawtooth', 185, 150, 0.08, 0.022); this.tone('sawtooth', 172, 140, 0.11, 0.018, 0.12); this.noise(0.1, 0.025, 'bandpass', 900, 600, 3, 0.02); }
  /** Canada geese calling on the wing. */
  goose(): void { this.tone('sawtooth', 540, 440, 0.17, 0.02); this.tone('sawtooth', 510, 420, 0.2, 0.016, 0.22); }

  door(): void { this.noise(0.18, 0.1, 'lowpass', 500, 180, 2); this.tone('triangle', 160, 110, 0.12, 0.1, 0.04); }

  sleep(): void {
    [392, 330, 262, 196].forEach((f, i) => this.tone('triangle', f, f, 0.32, 0.1, i * 0.24));
  }

  morning(): void {
    [262, 330, 392, 523, 659].forEach((f, i) => this.tone('triangle', f, f, 0.22, 0.09, i * 0.12));
    this.tone('square', 784, 784, 0.3, 0.04, 0.62);
  }

  /* ---- ambience ---- */
  cricket(): void {
    for (let i = 0; i < 3; i++) this.tone('sine', 4200, 4100, 0.025, 0.02, i * 0.05);
  }

  bird(): void {
    const b = 1800 + Math.random() * 900;
    this.tone('sine', b, b * 1.4, 0.07, 0.03);
    this.tone('sine', b * 1.2, b * 0.9, 0.09, 0.025, 0.1);
  }

  thunder(): void {
    this.noise(1.6, 0.3, 'lowpass', 420, 60, 0.7);
    this.noise(0.9, 0.18, 'lowpass', 900, 120, 1, 0.08);
  }

  /** Thunder heard from indoors: low, soft and round, with the crack gone. */
  thunderIndoors(): void {
    this.noise(2.0, 0.09, 'lowpass', 180, 50, 0.6);
    this.noise(1.1, 0.045, 'lowpass', 260, 70, 1, 0.1);
  }

  /** The opening phrase of a hymn, sung low and soft (all below G4). Public-domain tunes: Amazing Grace, Wayfaring Stranger, Shall We Gather. */
  hymnTune(id: string): void {
    const TUNES: Record<string, ReadonlyArray<readonly [number, number]>> = {
      amazing_grace: [[196, 0.5], [262, 0.9], [330, 0.3], [262, 0.3], [330, 0.9], [294, 0.5], [262, 1.0]],
      wayfaring_stranger: [[220, 0.5], [220, 0.5], [262, 0.5], [330, 0.9], [330, 0.4], [294, 0.4], [262, 0.5], [220, 1.0]],
      shall_we_gather: [[262, 0.5], [262, 0.5], [330, 0.5], [392, 0.9], [330, 0.4], [262, 0.5], [294, 0.5], [262, 1.0]],
    };
    let t = 0;
    for (const [f, d] of TUNES[id] ?? []) { this.tone('triangle', f, f, d * 0.9, 0.05, t); this.tone('sine', f / 2, f / 2, d * 0.9, 0.03, t); t += d * 0.62; }
  }

  /** Rain heard through walls: a soft, low patter. */
  rainIndoors(): void {
    for (let i = 0; i < 3; i++) this.noise(0.06, 0.018, 'lowpass', 1400 + Math.random() * 500, 900, 1, Math.random() * 0.3);
  }

  /** Rain on a tin roof: quick, ringing ticks over a low drum. */
  rainTin(): void {
    for (let i = 0; i < 6; i++) { const f = 1900 + Math.random() * 1400; this.tone('triangle', f, f * 0.8, 0.025, 0.012, Math.random() * 0.33); }
    this.noise(0.3, 0.02, 'bandpass', 1800, 1500, 1.2);
  }

  /** The chapel bell from far off: only the low partials, soft, with a thin echo. */
  bellFar(v = 0.3): void {
    for (const [f, d, g] of [[196, 0, 0.5], [293, 0.01, 0.25]] as const) {
      this.tone('sine', f, f, 2.2, v * g, d);
      this.tone('sine', f, f, 2.2, v * g * 0.35, d + 0.55);
    }
  }

  rain(): void {
    for (let i = 0; i < 4; i++) this.noise(0.05, 0.03, 'highpass', 4000 + Math.random() * 2000, 3000, 1, Math.random() * 0.4);
  }

  wade(): void {
    this.vary(() => {
      this.noise(0.18, 0.1, 'bandpass', 900, 300, 2);
      this.tone('sine', 300, 180, 0.08, 0.05, 0.04);
    }, 0.1);
  }

  shake(): void {
    this.noise(0.3, 0.1, 'bandpass', 2600, 1200, 1.5);
    this.tone('triangle', 200, 120, 0.1, 0.06, 0.18);
  }

  summon(): void {
    [196, 233, 185, 147].forEach((f, i) => this.tone('triangle', f, f * 0.98, 0.4, 0.09, i * 0.22));
    this.noise(1.2, 0.06, 'bandpass', 300, 900, 4, 0.2);
  }

  /* ---- encounter cues ---- */
  alert(): void { this.tone('square', 880, 1760, 0.06, 0.09); this.tone('square', 1760, 1760, 0.1, 0.07, 0.07); }
  shutter(): void { this.noise(0.04, 0.2, 'highpass', 5000); this.tone('square', 2000, 400, 0.05, 0.06, 0.04); }
  /* ---- The Deep Seam ---- */
  /** A drop of water off the roof into a puddle. */
  drip(): void { const f = 1400 + Math.random() * 900; this.tone('sine', f, f * 0.55, 0.12, 0.035); this.tone('sine', f * 1.5, f * 0.7, 0.05, 0.012, 0.02); }
  /** Old timber taking weight. */
  creak(): void { const f = 150 + Math.random() * 60; this.tone('sawtooth', f, f * 0.82, 0.55, 0.018); this.noise(0.5, 0.025, 'bandpass', 420, 260, 6); }
  /** A pick on coal, far away down a drift. */
  pickClink(): void { for (let k = 0; k < 3; k++) this.tone('square', 2100 + Math.random() * 300, 1900, 0.03, 0.012, k * 0.42); }
  /** The Foreman's brass shift whistle, flat and wavering. */
  whistle(): void { this.tone('sawtooth', 880, 830, 0.9, 0.05); this.tone('square', 932, 870, 0.9, 0.035); this.tone('sine', 466, 440, 0.9, 0.03); this.noise(0.9, 0.03, 'bandpass', 1800, 1500, 3); }
  /** The Crossroads at midnight: a faint old string-band tune through the static (kept low and soft). */
  oldTune(): void {
    this.noise(4.2, 0.025, 'bandpass', 2600, 1800, 1);
    const tune: Array<[number, number]> = [[294, 0], [330, 1], [370, 2], [392, 3], [370, 4], [330, 5], [294, 6], [247, 7.5], [294, 8], [330, 9], [294, 10], [247, 11], [220, 12], [247, 13], [294, 14.5]];
    for (const [f, b] of tune) this.tone('triangle', f, f * 0.985, 0.24, 0.022, 0.3 + b * 0.24);
    for (let k = 0; k < 8; k++) this.tone('square', k % 2 ? 147 : 196, 150, 0.06, 0.012, 0.3 + k * 0.48);
  }
  /** The sawmill's donkey-boiler whistle: low, long and a little cracked. */
  steamWhistle(): void { this.tone('sawtooth', 233, 220, 1.8, 0.045); this.tone('square', 277, 262, 1.8, 0.025); this.tone('sine', 117, 110, 1.8, 0.03); this.noise(1.8, 0.035, 'bandpass', 1200, 900, 2); }
  /** One hop of a skipped stone (later skips softer). */
  skip(k: number): void { this.tone('triangle', 700 - k * 40, 300, 0.05, 0.05 / (1 + k * 0.3), k * 0.22); }
  /** Brass tags clinking in your pocket. */
  tagClink(): void { this.tone('triangle', 2600, 2500, 0.05, 0.03); this.tone('triangle', 3100, 3000, 0.05, 0.022, 0.05); }
  /** Homestead: a hen's cluck. */
  cluck(): void { this.tone('square', 520, 380, 0.05, 0.03); this.tone('square', 560, 420, 0.07, 0.03, 0.09); }
  /** Homestead: the fire pit taking hold. */
  crackle(): void { for (let k = 0; k < 6; k++) this.noise(0.03, 0.05, 'highpass', 2200 + Math.random() * 1500, 1800, 1, k * 0.07 + Math.random() * 0.04); }
  /** Homestead: the cuckoo clock (two falling notes, n times). */
  cuckoo(n = 2): void { for (let k = 0; k < n; k++) { this.tone('sine', 784, 784, 0.12, 0.05, k * 0.45); this.tone('sine', 622, 622, 0.18, 0.05, k * 0.45 + 0.16); } }
  /** Homestead: a short banjo roll (bright, plucked). */
  banjo(): void {
    const tune = [392, 494, 587, 784, 587, 494, 392, 440, 587, 740, 587, 440, 392];
    tune.forEach((f, k) => this.tone('square', f, f * 0.995, 0.09, 0.03, k * 0.11));
  }
  /** The canary, happy. */
  canary(): void { for (let k = 0; k < 3; k++) { const f = 2900 + Math.random() * 500; this.tone('sine', f, f * 1.15, 0.06, 0.03, k * 0.08); } }
  /** The canary, silent, rattling its bars. */
  cageRattle(): void { for (let k = 0; k < 4; k++) this.tone('square', 1300 + k * 40, 1250, 0.02, 0.025, k * 0.05); }
  /** Sounding Bar on solid slate. */
  tapRing(): void { this.tone('triangle', 1760, 1700, 0.5, 0.09); this.tone('sine', 3520, 3400, 0.3, 0.03); }
  /** Sounding Bar on something hollow. */
  tapThud(): void { this.tone('sine', 140, 80, 0.25, 0.16); this.noise(0.18, 0.08, 'lowpass', 500, 150, 2); }
  /** The roof coming in. */
  caveIn(): void { this.noise(1.6, 0.22, 'lowpass', 600, 60, 1); this.tone('sawtooth', 70, 40, 1.4, 0.08); for (let k = 0; k < 6; k++) this.noise(0.08, 0.1, 'bandpass', 900, 500, 2, 0.1 + k * 0.18); }
  /** A Coal-Chewer's ember-throat rasp. */
  chew(): void { this.noise(0.2, 0.04, 'bandpass', 700, 400, 5); this.tone('sawtooth', 95, 80, 0.2, 0.02); }
  /** Your own breathing: in, out. `tight` when it's ragged (bad air, something close). */
  breath(tight: boolean): void {
    this.noise(tight ? 0.28 : 0.5, tight ? 0.035 : 0.022, 'bandpass', 900, 1300, 1.2);
    this.noise(tight ? 0.32 : 0.6, tight ? 0.03 : 0.018, 'bandpass', 700, 450, 1.2, tight ? 0.34 : 0.65);
  }
  /** Footsteps below: coal crunch, a ring off the rail, a splash in seep water. */
  mineStep(kind: 'coal' | 'rail' | 'splash', loud: boolean): void {
    const v = loud ? 1.6 : 1;
    if (kind === 'coal') { this.noise(0.05, 0.09 * v, 'bandpass', 2600, 1200, 1.5); this.noise(0.03, 0.05 * v, 'highpass', 4000, 3000, 1, 0.02); }
    else if (kind === 'rail') { this.tone('triangle', 1900, 1850, 0.12, 0.035 * v); this.noise(0.03, 0.04 * v, 'highpass', 3500); }
    else { this.noise(0.14, 0.08 * v, 'lowpass', 1400, 400, 3); this.tone('sine', 520, 260, 0.08, 0.03 * v, 0.03); }
  }
  /** The Foreman's tally chain dragging on coal. */
  chain(): void { for (let k = 0; k < 4; k++) this.tone('square', 1400 + Math.random() * 400, 1200, 0.03, 0.02, k * 0.06); this.noise(0.25, 0.03, 'lowpass', 400, 200, 2); }
  /** Iron wheels on the haulage rail. */
  cartRattle(): void { this.noise(0.08, 0.07, 'bandpass', 1800, 1100, 3); this.tone('square', 210, 190, 0.05, 0.03); }
  /** A sputtering carbide flame. */
  hiss(): void { this.noise(0.4, 0.03, 'highpass', 5000, 3000, 1); }
  /** A lump of coal thrown and clattering down. */
  clatter(): void { for (let k = 0; k < 4; k++) this.noise(0.05, 0.08 - k * 0.015, 'bandpass', 2200 - k * 200, 1200, 2, k * 0.09); }
  /** The blasting box's crank, then the shot. */
  crank(): void { for (let k = 0; k < 6; k++) this.tone('square', 220 + k * 60, 200 + k * 60, 0.06, 0.05, k * 0.09); }
  /** The Carved Alphorn Call: one long, low, wavering note that rolls away over the heath. */
  alphorn(): void { this.tone('sawtooth', 147, 147, 1.6, 0.035); this.tone('triangle', 220, 221, 1.6, 0.05, 0.05); this.tone('sine', 294, 293, 1.2, 0.03, 0.4); this.noise(1.4, 0.012, 'bandpass', 600, 500, 2); }
  /** The Brass Foghorn: a long, low, two-tone groan that rolls out over the water. */
  foghorn(): void { this.tone('sawtooth', 110, 108, 1.8, 0.05); this.tone('square', 147, 145, 1.8, 0.025, 0.05); this.tone('sine', 98, 98, 2.2, 0.04, 0.6); this.noise(1.6, 0.015, 'lowpass', 500, 300, 1); }
  /** A gull, somewhere over the water. */
  gull(): void { this.tone('triangle', 1400, 900, 0.18, 0.03); this.tone('triangle', 1300, 850, 0.22, 0.03, 0.25); }
  /** Little waves on sand. */
  surf(): void { this.noise(1.4, 0.03, 'lowpass', 900, 300, 1); }
  /** A rubber stamp on the Rail Pass card. */
  stamp(): void { this.noise(0.06, 0.12, 'lowpass', 900, 300, 1); this.tone('sine', 180, 120, 0.08, 0.06); }
  /** Rail joints under the wheels: clack-clack. */
  clack(): void { this.noise(0.03, 0.06, 'bandpass', 1500, 900, 3); this.noise(0.03, 0.05, 'bandpass', 1300, 800, 3, 0.11); this.tone('square', 140, 120, 0.03, 0.015); }
  trustChime(): void { this.ui(() => [[0, 784], [2, 988], [4, 1175]].forEach(([d, near], i) => { const f = this.kHz(d, near); this.tone('triangle', f, f, 0.2, 0.08, i * 0.07); })); }
  fanfare(): void {
    this.ui(() => [[0, 523], [0, 523], [0, 523], [2, 659], [4, 784], [2, 659], [4, 784], [7, 1047]].forEach(([d, near], i) => { const f = this.kHz(d, near); this.tone('square', f, f, i === 7 ? 0.5 : 0.11, 0.07, i * 0.11); }));
  }
}

export const sfx = new Sfx();
