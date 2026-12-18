/**
 * Procedural background music (no audio files). Each track is composed in code
 * from a scale, a chord progression and a seeded melody, then played by a small
 * look-ahead Web Audio scheduler on synthesized folk instruments (instruments.ts).
 *
 * A track is a song of four 8-bar sections from one seed: A (the tune), A' (the
 * same motif, new answers), B (a bridge on the other chords) and C (a sparse
 * breakdown), played in a form like A A' A B A' C, two to three minutes before
 * it comes round again. Region tracks then rest for 30-90 seconds of plain world
 * sound before starting over.
 *
 * The score follows the moment: the season recolours it (spring brighter, summer
 * lazier, fall turns minor in the bridge, winter thins out and adds bells), the
 * time of day changes the lead (a fiddle at dusk in town) and slows it at night,
 * the weather mixes it live (rain muffles and drops the drums, storms add a low
 * rumble, fog thins it to the pad), and encounters follow Trust and Startle.
 * Stingers (dawn, a new place, a heart, a Dex entry, a Ledger project, the train)
 * play short phrases in the key of whatever is playing.
 */
import { sfx } from './sfx';
import { playInst, prewarm, isPlucked, type Inst } from './instruments';

export type TrackId = 'title' | 'cabin' | 'town' | 'woods' | 'trail' | 'station' | 'bog' | 'ridge' | 'night' | 'interior'
  | 'encounter' | 'encounter_warm' | 'festival' | 'mine' | 'mine_warm' | 'mine_hymn' | 'barrens' | 'tidewater' | 'gorge';
export type Season = 'Spring' | 'Summer' | 'Fall' | 'Winter';
export type Wx = 'CLEAR' | 'RAIN' | 'STORM' | 'FOG' | 'SNOW';
export type TimeOfDay = 'day' | 'dusk' | 'night';
export type StingerKind = 'dawn' | 'region' | 'heart' | 'dex' | 'ledger' | 'train' | 'log';

/** What the game tells the music each frame. */
export interface MusicCtx {
  season: Season; weather: Wx; time: TimeOfDay;
  indoor?: boolean;
  /** Encounter meters, 0-100. */
  trust?: number; startle?: number;
}
export const DEFAULT_CTX: MusicCtx = { season: 'Spring', weather: 'CLEAR', time: 'day' };

type Role = 'pad' | 'bass' | 'arp' | 'lead' | 'bell' | 'tense';
interface Note { s: number; m: number; l: number; v?: number }
interface Voice { role: Role; inst: Inst; wave: OscillatorType; gain: number; notes: Note[]; pluck?: boolean; detune?: number; pad?: boolean }
type Drum = 'kick' | 'snare' | 'hat' | 'static' | 'drip' | 'heart' | 'cricket' | 'wind' | 'hiss' | 'brush' | 'thump' | 'crackle' | 'rumble';
interface Section { voices: Voice[]; drums: Array<{ s: number; k: Drum; v?: number }> }
interface Song {
  id: TrackId; bpm: number; swing: number; root: number; mode: number[];
  sections: Section[]; form: number[]; lead: Inst; cutoff: number;
  /** Rests between passes (region tracks). */ rest: boolean;
  /** Heartbeat that follows Startle (encounters). */ heart: boolean;
}

const MUSIC_KEY = 'pbr_music';
export const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const MINOR = [0, 2, 3, 5, 7, 8, 10];
export const DORIAN = [0, 2, 3, 5, 7, 9, 10];
export const MIXO = [0, 2, 4, 5, 7, 9, 10];
const STEPS = 128;

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Scale-degree -> MIDI note (degrees can run past an octave either way). */
function scaleFn(root: number, mode: number[]): (deg: number) => number {
  return (d) => { const o = Math.floor(d / 7); const i = ((d % 7) + 7) % 7; return root + o * 12 + mode[i]; };
}

interface Spec {
  seed: number; bpm: number; root: number; mode: number[]; prog: number[];
  bass: 'boomchick' | 'drone' | 'walk' | 'pulse' | 'none';
  arp: 'roll' | 'up' | 'down' | 'sparse' | 'none';
  melody: 'busy' | 'lyric' | 'sparse' | 'none';
  drums: 'reel' | 'march' | 'drive' | 'none' | 'drips' | 'static' | 'ambient' | 'lofi';
  /** Lazy swing on the off-beat sixteenths, 0..0.5 of a step (lo-fi feel). */
  swing?: number;
  melodyWave?: OscillatorType; arpWave?: OscillatorType; melodyGain?: number;
  /** A slow, soft chord pad under everything (default on). */
  pad?: boolean;
  /** Instruments (default the soft synth). */
  lead?: Inst; arpInst?: Inst; bassInst?: Inst;
  /** Lead at dusk (a fiddle for the evening) and at night. */
  duskLead?: Inst; nightLead?: Inst;
  /** The bridge's chords and mode (fall turns it minor). */
  bridge?: number[]; bridgeMode?: number[];
  /** Winter bells over the top. */
  bells?: boolean;
  /** A held, uneasy fiddle under an encounter, brought up by Startle. */
  tense?: boolean;
  /** Warm-filter cutoff (Hz). */
  cutoff?: number;
  form?: number[];
  rest?: boolean;
}

/*
 * The sound of the holler is low and mellow: nothing in the score climbs above these.
 * (The old title theme peaked at F5, ~700 Hz; the melody now tops out a sixth lower.)
 */
const MELODY_CEIL = 67; // G4, ~392 Hz
const ARP_CEIL = 62;    // D4, ~294 Hz
const PAD_CEIL = 60;    // C4
const BASS_FLOOR = 43;  // G2, ~98 Hz: phone speakers can't play much lower
const fold = (m: number, ceil: number) => { while (m > ceil) m -= 12; return m; };

const ROLL = [0, 1, 2, 1, 0, 2, 1, 2];

/** Compose one 8-bar (128-step) section from a spec. `motif` seeds the tune's statement, `answer` its replies. */
function compose(sp: Spec, motif: number, answer: number): Section {
  const r = rng(answer * 31 + 7);
  const deg = scaleFn(sp.root, sp.mode);
  const low = (d: number) => { let m = deg(d - 7); while (m < BASS_FLOOR) m += 12; return m; };
  const bass: Note[] = [], arp: Note[] = [], mel: Note[] = [], pad: Note[] = [], bell: Note[] = [], tense: Note[] = [];
  const drums: Section['drums'] = [];
  sp.prog.forEach((c, b) => {
    const s0 = b * 16;
    const chord = [c, c + 2, c + 4];
    if (sp.bass === 'boomchick') for (let k = 0; k < 4; k++) bass.push({ s: s0 + k * 4, m: low(chord[k % 2 === 0 ? 0 : 2]), l: 3 });
    if (sp.bass === 'drone') bass.push({ s: s0, m: low(c), l: 16, v: 0.8 });
    if (sp.bass === 'walk') for (let k = 0; k < 4; k++) bass.push({ s: s0 + k * 4, m: low(c + [0, 2, 4, 2][k]), l: 4 });
    if (sp.bass === 'pulse') for (let k = 0; k < 8; k++) bass.push({ s: s0 + k * 2, m: low(c + (k === 7 ? 4 : 0)), l: 1 });
    // Arpeggio / "banjo roll" / a dulcimer's strum.
    if (sp.arp === 'roll') for (let k = 0; k < 16; k++) arp.push({ s: s0 + k, m: fold(deg(chord[ROLL[k % 8]]), ARP_CEIL), l: 2, v: k % 4 === 0 ? 1 : 0.65 });
    if (sp.arp === 'up') for (let k = 0; k < 8; k++) arp.push({ s: s0 + k * 2, m: fold(deg(chord[k % 3]), ARP_CEIL), l: 3 });
    if (sp.arp === 'down') for (let k = 0; k < 8; k++) arp.push({ s: s0 + k * 2, m: fold(deg(chord[2 - (k % 3)] + (k % 4 === 0 ? 7 : 0)), ARP_CEIL), l: 3, v: k % 4 === 0 ? 1 : 0.75 });
    if (sp.arp === 'sparse') for (const k of [0, 6, 10]) arp.push({ s: s0 + k, m: fold(deg(chord[Math.floor(r() * 3)] + 7), ARP_CEIL), l: 8, v: 0.6 });
    // Pad: root and fifth (plus the third, softly), held the whole bar.
    if (sp.pad !== false) for (const [d, v] of [[c, 0.9], [c + 4, 0.65], [c + 2, 0.45], [c + 6, 0.35]] as const) pad.push({ s: s0, m: fold(deg(d), PAD_CEIL), l: 16, v });
    // Winter bells: a chord tone every other bar, and an answer.
    if (sp.bells && b % 2 === 0) { bell.push({ s: s0, m: fold(deg(chord[Math.floor(r() * 3)] + 7), MELODY_CEIL), l: 8, v: 0.8 }); if (r() < 0.5) bell.push({ s: s0 + 10, m: fold(deg(chord[Math.floor(r() * 3)] + 7), MELODY_CEIL), l: 6, v: 0.5 }); }
    // Encounter unease: a fiddle holding the root against a semitone.
    if (sp.tense && b % 2 === 0) { tense.push({ s: s0, m: fold(deg(c), 57), l: 30, v: 0.9 }); tense.push({ s: s0 + 4, m: fold(deg(c), 57) + 1, l: 26, v: 0.5 }); }
    // Drums
    if (sp.drums === 'reel') for (let k = 0; k < 8; k++) drums.push({ s: s0 + k * 2, k: k % 2 ? 'hat' : k % 4 === 0 ? 'kick' : 'snare', v: k % 2 ? 0.5 : 1 });
    if (sp.drums === 'march') { drums.push({ s: s0, k: 'kick' }, { s: s0 + 8, k: 'snare' }); for (let k = 0; k < 4; k++) drums.push({ s: s0 + k * 4 + 2, k: 'hat', v: 0.5 }); }
    if (sp.drums === 'drive') for (let k = 0; k < 16; k += 2) drums.push({ s: s0 + k, k: k % 8 === 0 ? 'kick' : k % 8 === 4 ? 'snare' : 'hat', v: k % 4 ? 0.5 : 1 });
    // Lo-fi: a soft thump on 1 and the and-of-3, a brushed snare on 2 and 4, a few lazy ghost brushes.
    if (sp.drums === 'lofi') {
      drums.push({ s: s0, k: 'thump' }, { s: s0 + 10, k: 'thump', v: 0.7 }, { s: s0 + 4, k: 'brush' }, { s: s0 + 12, k: 'brush' });
      for (const k of [2, 6, 14]) if (r() < 0.6) drums.push({ s: s0 + k, k: 'brush', v: 0.3 });
      if (b % 4 === 3 && r() < 0.6) drums.push({ s: s0 + 15, k: 'thump', v: 0.5 });
    }
    // The record's own sound: a few soft crackles every bar, on every track.
    for (let k = 0; k < 3; k++) if (r() < 0.8) drums.push({ s: s0 + Math.floor(r() * 16), k: 'crackle', v: 0.4 + r() * 0.6 });
    if (sp.drums === 'drips' && r() < 0.7) drums.push({ s: s0 + Math.floor(r() * 16), k: 'drip' });
    if (sp.drums === 'static' && b % 2 === 0) drums.push({ s: s0 + 8, k: 'static' });
    // Held-breath ambience: a slow heartbeat, tape hiss, crickets and the wind.
    if (sp.drums === 'ambient') {
      drums.push({ s: s0, k: 'heart' }, { s: s0 + 3, k: 'heart', v: 0.6 }, { s: s0, k: 'hiss' });
      if (b % 2 === 1) drums.push({ s: s0 + 6, k: 'wind' });
      for (let k = 0; k < 3; k++) if (r() < 0.55) drums.push({ s: s0 + Math.floor(r() * 16), k: 'cricket', v: 0.5 + r() * 0.5 });
    }
  });
  // Melody: an A A' B A phrase over 8 bars, chord tones on strong beats, stepwise in between.
  if (sp.melody !== 'none') {
    const rhythms = sp.melody === 'busy'
      ? [[0, 2, 4, 6, 8, 10, 12, 14], [0, 3, 4, 6, 8, 11, 12], [0, 2, 3, 4, 8, 10, 12]]
      : sp.melody === 'lyric' ? [[0, 4, 6, 8, 12], [0, 6, 8, 12], [0, 2, 4, 8]] : [[0, 8], [4, 12], [0]];
    const phrase = (bar: number, seed: number): Note[] => {
      const pr = rng(seed);
      const out: Note[] = [];
      const c = sp.prog[bar];
      const rh = rhythms[Math.floor(pr() * rhythms.length)];
      let cur = c + 7 + [0, 2, 4][Math.floor(pr() * 3)];
      rh.forEach((s, i) => {
        const next = rh[i + 1] ?? 16;
        if (s % 4 === 0) { const tones = [c + 7, c + 9, c + 11]; cur = tones.reduce((a, t) => (Math.abs(t - cur) < Math.abs(a - cur) ? t : a), tones[0]); }
        else cur += pr() < 0.5 ? 1 : -1;
        out.push({ s: bar * 16 + s, m: fold(deg(cur), MELODY_CEIL), l: Math.max(1, next - s - (sp.melody === 'busy' ? 0 : 1)) });
      });
      return out;
    };
    const motifs = [motif * 7 + 1, motif * 7 + 2];
    for (let b = 0; b < sp.prog.length; b++) {
      const half = b % 4;
      // Bars 0-1 and 4-5 state the motif; 2-3 and 6-7 answer it (the answers are what a variation changes).
      const seed = half < 2 ? motifs[half] : answer * 13 + b * 3 + Math.floor(b / 4);
      mel.push(...phrase(b, seed));
    }
  }
  const voices: Voice[] = [];
  if (pad.length) voices.push({ role: 'pad', inst: 'osc', wave: 'sine', gain: 0.07, notes: pad, pad: true, detune: 6 });
  if (bass.length) voices.push({ role: 'bass', inst: sp.bassInst ?? 'osc', wave: 'triangle', gain: sp.bassInst ? 0.34 : 0.5, notes: bass, pluck: sp.bass === 'boomchick' || sp.bass === 'pulse' });
  if (arp.length) voices.push({ role: 'arp', inst: sp.arpInst ?? 'osc', wave: sp.arpWave ?? 'triangle', gain: (sp.arp === 'roll' ? 0.13 : 0.14) * (sp.arpInst && isPlucked(sp.arpInst) ? 0.6 : 1), notes: arp, pluck: true });
  if (mel.length) voices.push({ role: 'lead', inst: sp.lead ?? 'osc', wave: sp.melodyWave ?? 'triangle', gain: sp.melodyGain ?? 0.18, notes: mel, pluck: sp.melody === 'busy', detune: 4 });
  if (bell.length) voices.push({ role: 'bell', inst: 'bell', wave: 'sine', gain: 0.07, notes: bell });
  if (tense.length) voices.push({ role: 'tense', inst: 'fiddle', wave: 'sawtooth', gain: 0.1, notes: tense });
  return { voices, drums };
}

const majorish = (m: number[]) => m[2] === 4;
const minorOf = (m: number[]) => (m === MAJOR ? MINOR : m === MIXO ? DORIAN : MINOR);
const breakdownDrums = (d: Spec['drums']): Spec['drums'] => (d === 'drips' || d === 'static' || d === 'ambient' ? d : 'none');

/** Build the four sections of a song. */
function songOf(id: TrackId, sp: Spec): Song {
  const bridge = sp.bridge ?? (majorish(sp.mode) ? [3, 3, 4, 4, 5, 5, 3, 4] : [5, 5, 6, 6, 2, 2, 4, 4]);
  const A = compose(sp, sp.seed, sp.seed);
  const A2 = compose({ ...sp, arp: sp.arp === 'up' ? 'down' : sp.arp }, sp.seed, sp.seed + 500);
  const B = compose({ ...sp, prog: bridge, mode: sp.bridgeMode ?? sp.mode }, sp.seed + 900, sp.seed + 900);
  const C = compose({ ...sp, drums: breakdownDrums(sp.drums), bass: sp.bass === 'none' ? 'none' : 'drone', arp: sp.arp === 'none' ? 'none' : 'sparse', melody: sp.melody === 'none' ? 'none' : 'sparse' }, sp.seed, sp.seed + 77);
  return {
    id, bpm: sp.bpm, swing: sp.swing ?? 0.18, root: sp.root, mode: sp.mode,
    sections: [A, A2, B, C], form: sp.form ?? [0, 1, 0, 2, 1, 3],
    lead: sp.lead ?? sp.arpInst ?? 'osc', cutoff: sp.cutoff ?? 1150, rest: !!sp.rest, heart: sp.drums === 'ambient',
  };
}

const SPECS: Record<TrackId, Spec> = {
  // Moonlit mystery for the title screen: slow, low, a held breath, a dulcimer far off.
  title: { seed: 3, bpm: 58, root: 50, mode: MINOR, prog: [0, 5, 3, 4, 0, 5, 3, 4], bass: 'drone', arp: 'sparse', melody: 'lyric', drums: 'none', melodyWave: 'sine', melodyGain: 0.2, arpInst: 'dulcimer', form: [0, 1, 2, 3] },
  // Homestead in G: a mountain dulcimer on the porch, unhurried, over a walking bass.
  cabin: { seed: 11, bpm: 76, root: 55, mode: MAJOR, prog: [0, 5, 3, 4, 0, 5, 1, 4], bass: 'walk', arp: 'up', melody: 'lyric', drums: 'lofi', swing: 0.3, lead: 'dulcimer', arpInst: 'dulcimer', melodyGain: 0.17, cutoff: 1350, rest: true },
  // Town in C: banjo and guitar on Main Street, brushes on the snare; a fiddle when the lamps come on.
  town: { seed: 21, bpm: 82, root: 48, mode: MAJOR, prog: [0, 5, 3, 4, 0, 5, 3, 4], bass: 'walk', arp: 'up', melody: 'lyric', drums: 'lofi', swing: 0.3, lead: 'banjo', arpInst: 'guitar', duskLead: 'fiddle', nightLead: 'fiddle', melodyGain: 0.15, cutoff: 1450, rest: true },
  // By the depot: a harmonica over a guitar's train-time strum.
  station: { seed: 1873, bpm: 88, root: 50, mode: MIXO, prog: [0, 0, 3, 0, 4, 3, 0, 4], bass: 'boomchick', arp: 'up', melody: 'lyric', drums: 'none', lead: 'harmonica', arpInst: 'guitar', bassInst: 'guitar', melodyGain: 0.14, cutoff: 1350, rest: true },
  // The Pine Trail & orchard in D: fingerpicked guitar and a little banjo.
  trail: { seed: 37, bpm: 80, root: 50, mode: MAJOR, prog: [0, 3, 0, 4, 5, 3, 4, 4], bass: 'walk', arp: 'roll', melody: 'lyric', drums: 'none', lead: 'guitar', arpInst: 'banjo', duskLead: 'fiddle', melodyGain: 0.17, cutoff: 1400, rest: true },
  // Under the hemlocks (the Old Growth) in A dorian: a lonesome fiddle and a guitar's few notes.
  woods: { seed: 31, bpm: 68, root: 45, mode: DORIAN, prog: [0, 0, 3, 3, 0, 0, 6, 4], bass: 'drone', arp: 'sparse', melody: 'lyric', drums: 'none', lead: 'fiddle', arpInst: 'guitar', melodyGain: 0.17, rest: true },
  // Damp, dripping glades in E minor: a dulcimer over the drips.
  bog: { seed: 41, bpm: 60, root: 52, mode: MINOR, prog: [0, 0, 5, 5, 3, 3, 4, 4], bass: 'drone', arp: 'up', melody: 'sparse', drums: 'drips', melodyWave: 'sine', melodyGain: 0.18, arpInst: 'dulcimer', rest: true },
  // Radio Ridge: mixolydian, with static on the wind and a zither ringing off the rocks.
  ridge: { seed: 51, bpm: 66, root: 51, mode: MIXO, prog: [0, 6, 0, 6, 3, 6, 4, 4], bass: 'drone', arp: 'sparse', melody: 'sparse', drums: 'static', melodyWave: 'sine', melodyGain: 0.16, arpInst: 'guitar', rest: true },
  // Night in the wilds (kept for old records; regions now have their own nights).
  night: { seed: 61, bpm: 52, root: 45, mode: MINOR, prog: [0, 0, 5, 5, 0, 0, 1, 1], bass: 'drone', arp: 'sparse', melody: 'none', drums: 'none', arpWave: 'sine', rest: true },
  // Cozy indoors: the stove ticking, a guitar in the corner.
  interior: { seed: 71, bpm: 72, root: 53, mode: MAJOR, prog: [0, 3, 4, 0, 5, 3, 4, 0], bass: 'walk', arp: 'up', melody: 'lyric', drums: 'lofi', swing: 0.28, melodyWave: 'sine', melodyGain: 0.18, arpInst: 'guitar', rest: true },
  // Encounters: not battle music. Through the camcorder you hold your breath: heartbeat, crickets, wind, tape hiss.
  // Trust brings in the pad and a dulcimer; Startle brings in the fiddle and quickens the heart.
  encounter: { seed: 81, bpm: 60, root: 50, mode: MINOR, prog: [0, 0, 5, 5, 3, 3, 1, 1], bass: 'none', arp: 'sparse', melody: 'lyric', drums: 'ambient', arpWave: 'sine', lead: 'dulcimer', melodyGain: 0.15, tense: true, form: [0, 1, 0, 2] },
  // ...and once it trusts you, the same music in the major.
  encounter_warm: { seed: 81, bpm: 60, root: 50, mode: MAJOR, prog: [0, 0, 5, 5, 3, 3, 4, 4], bass: 'none', arp: 'sparse', melody: 'lyric', drums: 'ambient', arpWave: 'sine', lead: 'dulcimer', melodyGain: 0.16, tense: true, form: [0, 1, 0, 2] },
  // The Deep Seam: a low drone, water dripping and a slow heartbeat. No melody.
  mine: { seed: 314, bpm: 50, root: 45, mode: MINOR, prog: [0, 0, 1, 1, 0, 0, 5, 5], bass: 'drone', arp: 'none', melody: 'none', drums: 'drips' },
  // Half the board OUT: the drone gets a slow guitar under it, a little warmth.
  mine_warm: { seed: 315, bpm: 54, root: 45, mode: DORIAN, prog: [0, 0, 3, 3, 0, 0, 4, 4], bass: 'drone', arp: 'sparse', melody: 'none', drums: 'drips', arpWave: 'sine', arpInst: 'guitar' },
  // The seam sealed (and Memorial Night): a slow miners' hymn on the harmonica.
  mine_hymn: { seed: 316, bpm: 60, root: 50, mode: MAJOR, prog: [0, 3, 4, 0, 5, 3, 4, 0], bass: 'drone', arp: 'none', melody: 'lyric', drums: 'none', lead: 'harmonica', melodyGain: 0.16 },
  // The High Barrens: an alpine Laendler, oom-pah bass under a zither roll, an accordion with the tune.
  barrens: { seed: 1869, bpm: 84, root: 50, mode: MAJOR, prog: [0, 4, 4, 0, 0, 3, 4, 0], bass: 'boomchick', arp: 'roll', melody: 'lyric', drums: 'none', lead: 'accordion', arpInst: 'zither', melodyGain: 0.15, cutoff: 1400, rest: true },
  // Tidewater: a slow capstan shanty in Dorian on a concertina, a guitar rolling like the swell.
  tidewater: { seed: 1927, bpm: 70, root: 50, mode: DORIAN, prog: [0, 0, 6, 6, 3, 3, 4, 0], bass: 'drone', arp: 'roll', melody: 'lyric', drums: 'march', lead: 'concertina', arpInst: 'guitar', melodyGain: 0.15, rest: true },
  gorge: { seed: 1958, bpm: 64, root: 45, mode: MINOR, prog: [0, 0, 3, 3, 5, 5, 4, 0], bass: 'drone', arp: 'sparse', melody: 'sparse', drums: 'ambient', lead: 'guitar', arpInst: 'zither', melodyGain: 0.12, cutoff: 1200, rest: true },
  // Folklore Festival: a fireside reel, fiddle on the tune, a banjo roll and a guitar's boom-chick.
  festival: { seed: 91, bpm: 92, root: 50, mode: MIXO, prog: [0, 0, 6, 6, 0, 0, 3, 4], bass: 'boomchick', arp: 'roll', melody: 'lyric', drums: 'lofi', swing: 0.25, lead: 'fiddle', arpInst: 'banjo', bassInst: 'guitar', melodyGain: 0.15, cutoff: 1500 },
};

/** Tracks that keep their colour whatever the season (moments, not places). */
const FIXED = new Set<TrackId>(['title', 'encounter', 'encounter_warm', 'mine', 'mine_warm', 'mine_hymn']);

/** The season's colour on a spec. */
function seasonal(sp: Spec, s: Season): Spec {
  const cut = sp.cutoff ?? 1150;
  if (s === 'Spring') return { ...sp, bpm: sp.bpm + 4, cutoff: cut + 200 };
  if (s === 'Summer') return { ...sp, bpm: sp.bpm - 4, swing: Math.min(0.42, (sp.swing ?? 0.18) + 0.06), melody: sp.melody === 'busy' ? 'lyric' : sp.melody };
  if (s === 'Fall') return { ...sp, bridgeMode: minorOf(sp.mode), cutoff: cut - 100 };
  return { ...sp, bpm: sp.bpm - 6, drums: breakdownDrums(sp.drums), arp: sp.arp === 'none' ? 'none' : 'sparse', bells: true, cutoff: cut - 150 };
}

/** The time of day on a spec: the evening lead, and a slower, sparser night. */
function timed(sp: Spec, t: TimeOfDay): Spec {
  if (t === 'dusk') return sp.duskLead ? { ...sp, lead: sp.duskLead } : sp;
  if (t === 'night') return {
    ...sp, bpm: Math.round(sp.bpm * 0.82), drums: breakdownDrums(sp.drums), melody: sp.melody === 'none' ? 'none' : 'sparse',
    arp: sp.arp === 'none' ? 'none' : 'sparse', bass: sp.bass === 'none' ? 'none' : 'drone', lead: sp.nightLead ?? sp.lead,
    cutoff: (sp.cutoff ?? 1150) - 150, form: [0, 3, 2, 3],
  };
  return sp;
}

const songs = new Map<string, Song>();
function songFor(id: TrackId, ctx: MusicCtx): Song {
  const fixed = FIXED.has(id);
  const key = fixed ? id : `${id}|${ctx.season}|${ctx.time}`;
  let s = songs.get(key);
  if (!s) {
    s = songOf(id, fixed ? SPECS[id] : timed(seasonal(SPECS[id], ctx.season), ctx.time));
    songs.set(key, s);
  }
  return s;
}

const midiHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Live mix by role for the weather, the room and the encounter meters. */
function mixFor(song: Song, ctx: MusicCtx): { role: Record<Role, number>; drums: number; cutoff: number; rumble: boolean } {
  const role: Record<Role, number> = { pad: 1, bass: 1, arp: 1, lead: 1, bell: 1, tense: 0 };
  let drums = 1, cut = 1;
  const w = ctx.weather;
  const inside = !!ctx.indoor;
  if (w === 'RAIN') { if (!inside) { drums = 0; role.arp = 0.75; } cut = inside ? 0.9 : 0.7; }
  if (w === 'STORM') { if (!inside) { drums = 0; role.arp = 0.6; role.bass = 0.8; } cut = inside ? 0.85 : 0.6; }
  if (w === 'FOG' && !inside) { role.arp = 0; role.bass = 0.5; drums = 0.3; role.lead = 0.85; role.pad = 1.3; }
  if (w === 'SNOW' && !inside) { drums = 0.4; cut = 0.85; }
  if (song.heart) {
    const trust = ctx.trust ?? 0, startle = ctx.startle ?? 0;
    role.pad = 0.25 + 0.75 * clamp01((trust - 15) / 30);
    role.lead = clamp01((trust - 45) / 25);
    role.tense = clamp01((startle - 45) / 30);
    role.arp = 1 - 0.5 * clamp01((startle - 60) / 30);
  }
  return { role, drums, cutoff: song.cutoff * cut, rumble: w === 'STORM' };
}

/** A short phrase: [degree, step, length] (degrees from the key's root, folded under the melody ceiling). */
const STINGERS: Record<StingerKind, { notes: Array<[number, number, number]>; chord?: boolean; inst?: Inst }> = {
  dawn: { notes: [[0, 0, 3], [2, 3, 3], [4, 6, 3], [7, 9, 10]], chord: true },
  region: { notes: [[4, 0, 2], [5, 2, 2], [4, 4, 2], [2, 6, 2], [4, 8, 10]], chord: true },
  heart: { notes: [[2, 0, 2], [4, 2, 2], [7, 4, 3], [6, 7, 1], [7, 8, 10]], chord: true },
  dex: { notes: [[0, 0, 1], [2, 1, 1], [4, 2, 2], [2, 4, 1], [4, 5, 1], [7, 6, 10]], chord: true },
  ledger: { notes: [[0, 0, 2], [2, 2, 2], [4, 4, 2], [5, 6, 2], [4, 8, 2], [7, 10, 10]], chord: true },
  train: { notes: [[4, 0, 3], [6, 0, 3], [2, 4, 2], [4, 6, 6], [6, 6, 6], [0, 13, 8]], inst: 'harmonica' },
  log: { notes: [[0, 0, 2], [4, 2, 2], [2, 4, 2], [5, 6, 2], [7, 8, 12]], chord: true },
};

class Music {
  enabled: boolean;
  /** The Jukebox's choice, overriding the game's while it's open. */
  preview: { id: TrackId; ctx: MusicCtx } | null = null;
  private song: Song | null = null;
  private songKey = '';
  private ctx: MusicCtx = DEFAULT_CTX;
  private bus: GainNode | null = null;
  /** Ducking under dialogue, menus and stingers; every track passes through it. */
  private mix: GainNode | null = null;
  private duckTarget = 1;
  private duckNow = 1;
  private stingerUntil = 0;
  private step = 0;
  private nextTime = 0;
  private timer: number | null = null;
  private noise: AudioBuffer | null = null;
  /** The warm filter and echo nodes of the playing track. */
  private fx: AudioNode[] = [];
  private warm: BiquadFilterNode | null = null;
  private lfo: OscillatorNode | null = null;
  /** Wow & flutter depth (cents), patched into every note's detune. */
  private wobble: GainNode | null = null;
  /** Where in the form we are, and the silence after a pass. */
  private formPos = 0;
  private restUntil = 0;
  private resting = false;

  constructor() {
    let v: string | null = null;
    try { v = localStorage.getItem(MUSIC_KEY); } catch { /* ignore */ }
    this.enabled = v !== '0';
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    try { localStorage.setItem(MUSIC_KEY, on ? '1' : '0'); } catch { /* ignore */ }
    if (!on) this.stop();
  }

  /** How far to bring the music down (1 = full): under dialogue and menus. */
  setDuck(level: number): void { this.duckTarget = level; }

  /** What's playing, for the Jukebox. */
  info(): { id: TrackId | null; section: string; bar: number; pass: string; lead: Inst | null; resting: boolean } {
    const s = this.song;
    if (!s) return { id: null, section: '', bar: 0, pass: '', lead: null, resting: false };
    const sec = s.form[this.formPos % s.form.length];
    return { id: s.id, section: ['A', "A'", 'B', 'C'][sec], bar: Math.floor((this.step % STEPS) / 16) + 1, pass: `${(this.formPos % s.form.length) + 1}/${s.form.length}`, lead: s.lead, resting: this.resting };
  }

  private output(): { ac: AudioContext; dest: AudioNode } | null {
    const out = sfx.output();
    if (!out) return null;
    if (!this.mix) {
      this.mix = out.ac.createGain();
      this.mix.gain.value = 1;
      this.mix.connect(out.dest);
    }
    return { ac: out.ac, dest: this.mix };
  }

  /** Call every frame with the track that fits the moment; switches with a crossfade. */
  play(id: TrackId, ctx: MusicCtx = DEFAULT_CTX): void {
    if (this.preview) { id = this.preview.id; ctx = this.preview.ctx; }
    if (!this.enabled || sfx.muted) { if (this.song) this.stop(); return; }
    const out = this.output();
    if (!out || out.ac.state !== 'running') return;
    const { ac } = out;
    // Ducking (smoothly), with stingers taking the music further down while they play.
    const duck = this.duckTarget * (ac.currentTime < this.stingerUntil ? 0.3 : 1);
    if (Math.abs(duck - this.duckNow) > 0.01 && this.mix) { this.mix.gain.setTargetAtTime(duck, ac.currentTime, ac.currentTime < this.stingerUntil ? 0.08 : 0.35); this.duckNow = duck; }
    this.ctx = ctx;
    const song = songFor(id, ctx);
    const key = FIXED.has(id) ? id : `${id}|${ctx.season}|${ctx.time}`;
    if (key === this.songKey && this.song) {
      // Same piece: only the live mix moves (the warm filter follows the weather).
      const m = mixFor(song, ctx);
      if (this.warm && Math.abs(this.warm.frequency.value - m.cutoff) > 20) this.warm.frequency.setTargetAtTime(m.cutoff, ac.currentTime, 1.2);
      return;
    }
    // A season or time-of-day change on the same track keeps its place in the form.
    const sameTrack = this.song?.id === id;
    const keep = sameTrack ? { step: this.step, form: this.formPos } : null;
    this.stop();
    this.start(ac, out.dest, song, key, keep);
  }

  private start(ac: AudioContext, dest: AudioNode, song: Song, key: string, keep: { step: number; form: number } | null): void {
    if (!this.noise) {
      this.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    // Render the plucked strings this song needs before its first bar.
    for (const sec of song.sections) for (const v of sec.voices) prewarm(ac, v.inst, new Set(v.notes.map((n) => n.m)));
    sfx.setKey(song.root, song.mode);
    this.bus = ac.createGain();
    this.bus.gain.setValueAtTime(0.0001, ac.currentTime);
    this.bus.gain.exponentialRampToValueAtTime(0.6, ac.currentTime + 2);
    // Warmth: roll off the top end, then a soft echo that dissolves into the dark.
    const warm = ac.createBiquadFilter();
    warm.type = 'lowpass'; warm.frequency.value = mixFor(song, this.ctx).cutoff; warm.Q.value = 0.5;
    // Tape: a soft saturation curve.
    const tape = ac.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
    tape.curve = curve;
    // Wow & flutter: one slow wobble every note follows.
    const lfo = ac.createOscillator(), depth = ac.createGain();
    lfo.type = 'sine'; lfo.frequency.value = 0.45; depth.gain.value = 9; // cents
    lfo.connect(depth); lfo.start();
    this.wobble = depth;
    const delay = ac.createDelay(1.5), fb = ac.createGain(), wet = ac.createGain(), dark = ac.createBiquadFilter();
    delay.delayTime.value = Math.min(1.2, (60 / song.bpm) * 0.75); // a dotted eighth
    fb.gain.value = 0.38; wet.gain.value = 0.32;
    dark.type = 'lowpass'; dark.frequency.value = 900;
    this.bus.connect(tape); tape.connect(warm);
    warm.connect(dest);
    warm.connect(delay); delay.connect(dark); dark.connect(fb); fb.connect(delay); dark.connect(wet); wet.connect(dest);
    this.fx = [warm, delay, fb, wet, dark, tape, depth];
    this.warm = warm;
    this.lfo = lfo;
    this.song = song;
    this.songKey = key;
    this.step = keep ? keep.step : 0;
    this.formPos = keep ? keep.form : 0;
    this.resting = false;
    this.nextTime = ac.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(), 30);
  }

  stop(): void {
    if (this.timer !== null) { clearInterval(this.timer); this.timer = null; }
    const out = sfx.output();
    if (this.bus && out) {
      const b = this.bus;
      b.gain.cancelScheduledValues(out.ac.currentTime);
      b.gain.setTargetAtTime(0.0001, out.ac.currentTime, 0.25);
      const fx = this.fx, lfo = this.lfo;
      setTimeout(() => { b.disconnect(); for (const n of fx) n.disconnect(); lfo?.stop(); lfo?.disconnect(); }, 4000);
    }
    this.fx = []; this.lfo = null; this.wobble = null; this.warm = null;
    this.bus = null;
    this.song = null;
    this.songKey = '';
  }

  private schedule(): void {
    const out = sfx.output();
    const song = this.song;
    if (!out || !this.bus || !song) return;
    const { ac } = out;
    const stepDur = 60 / song.bpm / 4;
    if (this.resting) {
      if (ac.currentTime < this.restUntil) return;
      // Back in, from the top.
      this.resting = false; this.step = 0; this.formPos = 0;
      this.bus.gain.cancelScheduledValues(ac.currentTime);
      this.bus.gain.setValueAtTime(0.0001, ac.currentTime);
      this.bus.gain.exponentialRampToValueAtTime(0.6, ac.currentTime + 3);
      this.nextTime = ac.currentTime + 0.1;
    }
    if (this.nextTime < ac.currentTime - 0.5) this.nextTime = ac.currentTime + 0.05; // tab was asleep
    const mix = mixFor(song, this.ctx);
    while (this.nextTime < ac.currentTime + 0.15) {
      const s = this.step % STEPS;
      if (s === 0 && this.step > 0) {
        this.formPos++;
        // A full pass: region tracks rest a while and let the world be heard.
        if (song.rest && this.formPos % song.form.length === 0 && !this.preview) {
          this.resting = true;
          this.restUntil = ac.currentTime + 30 + Math.random() * 60;
          this.bus.gain.setTargetAtTime(0.0001, ac.currentTime + 1, 1.2);
          return;
        }
      }
      const sec = song.sections[song.form[this.formPos % song.form.length]];
      // Swing: the off-beat sixteenths land late, lazily.
      const at = this.nextTime + (s % 2 === 1 ? song.swing * stepDur : 0);
      for (const v of sec.voices) {
        const g = mix.role[v.role];
        if (g <= 0.02) continue;
        for (const n of v.notes) if (n.s === s) this.note(ac, v, n, at, stepDur, g);
      }
      for (const d of sec.drums) if (d.s === s) {
        const k = d.k;
        const quiet = k === 'crackle' || k === 'drip' || k === 'heart' || k === 'hiss' || k === 'wind' || k === 'cricket' || k === 'static';
        const dv = (d.v ?? 1) * (quiet ? 1 : mix.drums);
        if (dv > 0.02) this.drum(ac, k, dv * (k === 'heart' ? 1 + 0.4 * clamp01(((this.ctx.startle ?? 0) - 30) / 70) : 1), at);
      }
      // Startle quickens the heart: a second beat pair at half time, then on every beat.
      if (song.heart) {
        const st = this.ctx.startle ?? 0, b = s % 16;
        if ((st > 40 && (b === 8 || b === 11)) || (st > 75 && (b === 4 || b === 7 || b === 12 || b === 15))) this.drum(ac, 'heart', b % 4 === 0 ? 1 : 0.6, at);
      }
      // Storm: a low rumble rolling under the piece.
      if (mix.rumble && s % 32 === 0 && Math.random() < 0.6) this.drum(ac, 'rumble', 1, at + Math.random() * stepDur * 4);
      this.step++;
      this.nextTime += stepDur;
    }
  }

  private note(ac: AudioContext, v: Voice, n: Note, t: number, stepDur: number, mixGain: number): void {
    if (!this.bus) return;
    const dur = n.l * stepDur;
    const peak = v.gain * (n.v ?? 1) * mixGain;
    if (v.inst !== 'osc') { playInst(ac, this.bus, v.inst, n.m, t, dur, peak, this.wobble); return; }
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = v.wave;
    o.frequency.setValueAtTime(midiHz(n.m), t);
    if (v.detune) o.detune.setValueAtTime(v.detune, t);
    const wob = this.wobble;
    if (wob) { wob.connect(o.detune); o.onended = () => { try { wob.disconnect(o.detune); } catch { /* already gone */ } }; }
    g.gain.setValueAtTime(0.0001, t);
    if (v.pad) {
      // Swell in, hold, and fade out over the next bar's swell.
      g.gain.exponentialRampToValueAtTime(peak, t + Math.min(1.2, dur * 0.4));
      g.gain.setValueAtTime(peak, t + dur * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.6);
      o.connect(g).connect(this.bus);
      o.start(t); o.stop(t + dur + 0.7);
      return;
    }
    g.gain.exponentialRampToValueAtTime(peak, t + (v.pluck ? 0.012 : 0.06));
    if (v.pluck) g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.35, Math.min(dur * 1.4, 0.8)));
    else { g.gain.setValueAtTime(peak, t + Math.max(0.08, dur - 0.14)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.12); }
    o.connect(g).connect(this.bus);
    o.start(t); o.stop(t + Math.max(dur, 0.8) + 0.2);
  }

  private drum(ac: AudioContext, k: Drum, vol: number, t: number): void {
    if (!this.bus) return;
    if (k === 'heart') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(104, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32 * vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.22);
      return;
    }
    if (k === 'cricket') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(2900, t);
      g.gain.setValueAtTime(0.0001, t);
      for (let i = 0; i < 3; i++) { const t0 = t + i * 0.055; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.012 * vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035); }
      o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.2);
      return;
    }
    if (k === 'thump') {
      // A muffled lo-fi kick: low sine, slow fall, no click.
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42 * vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.32);
      return;
    }
    if (k === 'kick' || k === 'drip') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = k === 'kick' ? 'sine' : 'triangle';
      o.frequency.setValueAtTime(k === 'kick' ? 110 : 880, t);
      o.frequency.exponentialRampToValueAtTime(k === 'kick' ? 45 : 380, t + (k === 'kick' ? 0.14 : 0.1));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((k === 'kick' ? 0.4 : 0.09) * vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g).connect(this.bus); o.start(t); o.stop(t + 0.16);
      return;
    }
    if (!this.noise) return;
    const src = ac.createBufferSource(); src.buffer = this.noise;
    const f = ac.createBiquadFilter(), g = ac.createGain();
    const len = k === 'crackle' ? 0.012 : k === 'brush' ? 0.22 : k === 'hat' ? 0.05 : k === 'snare' ? 0.16 : k === 'wind' ? 2.6 : k === 'hiss' ? 0.95 : k === 'rumble' ? 3.2 : 0.5;
    f.type = k === 'hat' || k === 'hiss' ? 'highpass' : k === 'wind' || k === 'brush' || k === 'crackle' || k === 'rumble' ? 'lowpass' : 'bandpass';
    f.frequency.setValueAtTime(k === 'hat' ? 3200 : k === 'hiss' ? 3500 : k === 'wind' ? 320 : k === 'snare' ? 1000 : k === 'brush' ? 1400 : k === 'crackle' ? 1800 : k === 'rumble' ? 260 : 1600, t);
    if (k === 'static') f.frequency.exponentialRampToValueAtTime(400, t + len);
    if (k === 'wind') f.frequency.exponentialRampToValueAtTime(640, t + len * 0.5);
    if (k === 'rumble') f.frequency.exponentialRampToValueAtTime(140, t + len);
    const peak = (k === 'crackle' ? 0.03 : k === 'brush' ? 0.045 : k === 'hat' ? 0.025 : k === 'snare' ? 0.06 : k === 'wind' ? 0.08 : k === 'hiss' ? 0.008 : k === 'rumble' ? 0.12 : 0.035) * vol;
    const attack = k === 'wind' ? len * 0.45 : k === 'hiss' ? 0.2 : k === 'rumble' ? 0.6 : k === 'brush' ? 0.03 : 0.002;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    if (k === 'wind' || k === 'hiss' || k === 'rumble') src.loop = true;
    src.connect(f).connect(g).connect(this.bus); src.start(t, Math.random() * 0.5); src.stop(t + len + 0.02);
  }

  /**
   * A short phrase in the key of what's playing (or G major), on the track's own lead
   * unless the stinger has its own (the train's harmonica) or one is given (a logged
   * cryptid's own instrument). The music ducks under it.
   */
  stinger(kind: StingerKind, inst?: Inst): boolean {
    if (!this.enabled || sfx.muted) return false;
    const out = this.output();
    if (!out || out.ac.state !== 'running') return false;
    const { ac } = out;
    const def = STINGERS[kind];
    const root = this.song?.root ?? 55, mode = this.song?.mode ?? MAJOR;
    const lead = inst ?? def.inst ?? (this.song && this.song.lead !== 'osc' ? this.song.lead : 'dulcimer');
    const deg = scaleFn(root, mode);
    const place = (d: number) => { let m = fold(deg(d + 7), MELODY_CEIL); while (m < 50) m += 12; return m; };
    const stepDur = 0.15, t0 = ac.currentTime + 0.05;
    // Its own warm bus, straight to the music output (ducking doesn't touch it).
    const bus = ac.createGain(); bus.gain.value = 0.75;
    const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 1500;
    bus.connect(warm).connect(sfx.output()!.dest);
    let end = 0;
    for (const n of def.notes) {
      const [d, s, l] = n;
      prewarm(ac, lead, [place(d)]);
      playInst(ac, bus, lead, place(d), t0 + s * stepDur, l * stepDur, isPlucked(lead) ? 0.2 : 0.17);
      end = Math.max(end, (s + l) * stepDur);
    }
    if (def.chord) {
      // A soft held chord under it: root, third, fifth.
      for (const d of [0, 2, 4]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'sine'; o.frequency.value = midiHz(fold(deg(d), PAD_CEIL));
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.3); g.gain.setValueAtTime(0.05, t0 + end); g.gain.exponentialRampToValueAtTime(0.0001, t0 + end + 1.2);
        o.connect(g).connect(bus); o.start(t0); o.stop(t0 + end + 1.3);
      }
    }
    this.stingerUntil = ac.currentTime + end + 0.6;
    setTimeout(() => { bus.disconnect(); }, (end + 4) * 1000);
    return true;
  }

  /** A slow scale on one instrument, for the Jukebox. */
  demo(inst: Inst): void {
    const out = sfx.output();
    if (!out || out.ac.state !== 'running' || sfx.muted) return;
    const { ac } = out;
    const deg = scaleFn(55, MAJOR);
    const bus = ac.createGain(); bus.gain.value = 0.8;
    const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 1600;
    bus.connect(warm).connect(out.dest);
    const t0 = ac.currentTime + 0.05;
    [0, 2, 4, 5, 7, 4, 2, 0].forEach((d, k) => { const m = fold(deg(d - 7), MELODY_CEIL); prewarm(ac, inst, [m]); playInst(ac, bus, inst, m, t0 + k * 0.3, 0.28, isPlucked(inst) ? 0.22 : 0.18); });
    this.stingerUntil = ac.currentTime + 2.6;
    setTimeout(() => bus.disconnect(), 7000);
  }
}

export const music = new Music();

/** Every track id, for the Jukebox. */
export const TRACKS = Object.keys(SPECS) as TrackId[];

/** Lowest and highest note (MIDI) a track plays, by role: for checking the score stays low. */
export function trackRange(id: TrackId, ctx: MusicCtx = DEFAULT_CTX): Record<string, [number, number]> {
  const out: Record<string, [number, number]> = {};
  for (const sec of songFor(id, ctx).sections) for (const v of sec.voices) {
    const ms = v.notes.map((n) => n.m);
    const cur = out[v.role];
    out[v.role] = [Math.min(cur?.[0] ?? 999, ...ms), Math.max(cur?.[1] ?? 0, ...ms)];
  }
  return out;
}

/** The instrument a logged cryptid's phrase is played on, by where it lives. */
export function instForMap(mapId: string): Inst {
  if (mapId.startsWith('CABIN')) return 'dulcimer';
  if (mapId.startsWith('PINE_TRAIL')) return 'banjo';
  if (mapId.startsWith('CRANBERRY')) return 'dulcimer';
  if (mapId.startsWith('OLD_GROWTH')) return 'fiddle';
  if (mapId.startsWith('RADIO_RIDGE')) return 'guitar';
  if (mapId.startsWith('MINE') || mapId.startsWith('COAL')) return 'harmonica';
  if (mapId.startsWith('BARRENS')) return 'zither';
  if (mapId.startsWith('TIDEWATER')) return 'concertina';
  if (mapId.startsWith('PINE_HOLLOW')) return 'banjo';
  return 'guitar';
}

/**
 * Render `seconds` of a track into an OfflineAudioContext through the same tape and warm
 * filter (no echo): for checking levels and range without ears (see the Jukebox notes).
 */
export async function renderTrack(id: TrackId, ctx: MusicCtx = DEFAULT_CTX, seconds = 20, sampleRate = 22050, only?: string, asOsc = false): Promise<AudioBuffer> {
  const ac = new OfflineAudioContext(1, Math.floor(seconds * sampleRate), sampleRate);
  const song = songFor(id, ctx);
  const m = new Music() as unknown as { bus: GainNode; noise: AudioBuffer; wobble: GainNode | null; ctx: MusicCtx };
  const bus = ac.createGain(); bus.gain.value = 0.6;
  const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = mixFor(song, ctx).cutoff; warm.Q.value = 0.5;
  const tape = ac.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
  tape.curve = curve;
  bus.connect(tape).connect(warm).connect(ac.destination);
  const noise = ac.createBuffer(1, sampleRate, sampleRate);
  const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  m.bus = bus; m.noise = noise; m.wobble = null; m.ctx = ctx;
  for (const sec of song.sections) for (const v of sec.voices) prewarm(ac, v.inst, new Set(v.notes.map((n) => n.m)));
  const priv = m as unknown as { note(ac: BaseAudioContext, v: Voice, n: Note, t: number, sd: number, g: number): void; drum(ac: BaseAudioContext, k: Drum, v: number, t: number): void };
  const mix = mixFor(song, ctx);
  const stepDur = 60 / song.bpm / 4;
  for (let step = 0, t = 0.05; t < seconds; step++, t += stepDur) {
    const s = step % STEPS;
    const sec = song.sections[song.form[Math.floor(step / STEPS) % song.form.length]];
    const at = t + (s % 2 === 1 ? song.swing * stepDur : 0);
    for (const v0 of sec.voices) {
      if (only && v0.role !== only) continue;
      const v = asOsc ? { ...v0, inst: 'osc' as Inst } : v0;
      const g = mix.role[v.role]; if (g > 0.02) for (const n of v.notes) if (n.s === s) priv.note(ac, v, n, at, stepDur, g);
    }
    if (!only) for (const d of sec.drums) if (d.s === s) priv.drum(ac, d.k, (d.v ?? 1), at);
  }
  return ac.startRendering();
}
