/**
 * Film: every Flash Photo spends a roll and leaves the frame on it, and the
 * frames come back as developed negatives from Dr. Okafor's darkroom over the
 * diner. This is only the state that has to survive a save; the loop itself is
 * in src/engine/film.ts.
 */

import { hash2 } from '../util';

export interface FilmFrame {
  /** The cryptid that was in the frame (so a negative can be about something you actually saw). */
  cryptid: string;
  /** The map it was taken on: the negatives name the neighbours you didn't notice. */
  map: string;
  /**
   * Shot in the open world rather than in an encounter: tracks, a rubbed tree, a
   * flattened nest. A wild frame is a hunch, so its negative stays vague and
   * never names the animal (see readWild in src/engine/film.ts).
   */
  wild?: boolean;
  /** The species a wild frame is a hunch about (picked when the frame was shot, so it never changes). */
  hint?: string;
}

/** A trail camera left at a wild-frame spot for the night (Audit Content Pass 3). */
export interface Stakeout {
  map: string;
  x: number;
  y: number;
  variant: number;
  /** The day it was set; the night after turns it into a hunch. */
  day: number;
}

/** What a wild frame leaves behind once shot: a hunch that closes when you log that species. */
export interface Hunch {
  map: string;
  /** Which of the four wild-frame looks (tracks, rubbed bark, nest, creek prints). */
  variant: number;
  /** The species it was about. Never shown before you have logged it. */
  hint: string;
  day: number;
  resolved: boolean;
}

export interface FilmState {
  /** Exposures shot and still on you, waiting for the darkroom. */
  exposed: number;
  /** Where the recent frames were taken, newest last (a short ring, for the negatives). */
  frames: FilmFrame[];
  /** Rolls dropped with Clara and not yet developed. */
  dropRolls: number;
  /** The day they were dropped off. */
  dropDay: number;
  /** The first morning they can be picked up. */
  readyDay: number;
  /** Developed strips waiting at the diner. */
  strips: number;
  /** Lifetime strips developed (for the flavour line on the notice). */
  developed: number;
  /** Wild-frame hunches, oldest first. */
  hunches: Hunch[];
  /** Trail cameras out overnight, oldest first. */
  stakeouts: Stakeout[];
}

/** How many hunches are remembered, and how long an unanswered one lasts. */
export const HUNCH_MEMORY = 12;
export const HUNCH_DAYS = 28;
/** The four things a wild frame can show, matching the four overworld sprites. */
export const WILD_NAMES = ['tracks', 'rubbed tree', 'flattened nest', 'creek prints'] as const;
/** Same hash everywhere, so the sprite you see and the frame you shoot always agree. */
export const wildVariant = (x: number, y: number): number => Math.floor(hash2(x, y, 41) * 4) % 4;
/** Days a shot wild spot needs before it has fresh sign again. */
export const WILD_COOLDOWN = 3;
export const WILD_HINT = 'Tracks, a rubbed tree or a flattened nest at the edge of cover make good frames too: face one, press A, and one roll buys a hunch about what passed.';

/** How many recent frames the negatives remember (a short strip, not a ledger). */
export const FRAME_MEMORY = 24;
/** Most negatives Clara will read out in one sitting; the rest are marked in the Dex. */
export const READS_PER_BATCH = 3;

export const STAKE_HINT = 'Leave a film roll at a wild spot (tracks, a rubbed tree, a flattened nest) and the trail camera keeps watch: whatever passes in the night leaves a hunch by morning.';
export const STAKE_MEMORY = 6;

export const freshFilm = (): FilmState => ({
  exposed: 0, frames: [], dropRolls: 0, dropDay: 0, readyDay: 0, strips: 0, developed: 0, hunches: [], stakeouts: [],
});

const count = (n: unknown): number => (typeof n === 'number' && isFinite(n) && n > 0 ? Math.floor(n) : 0);

export function loadFilm(d: Partial<FilmState> | null | undefined): FilmState {
  const f = freshFilm();
  if (!d) return f;
  f.exposed = count(d.exposed);
  f.frames = (Array.isArray(d.frames) ? d.frames : [])
    .filter((x) => x && typeof x.map === 'string')
    .slice(-FRAME_MEMORY)
    .map((x) => ({ cryptid: typeof x.cryptid === 'string' ? x.cryptid : '', map: x.map, wild: x.wild === true, hint: typeof x.hint === 'string' ? x.hint : undefined }));
  f.hunches = (Array.isArray(d.hunches) ? d.hunches : [])
    .filter((h) => h && typeof h.map === 'string' && typeof h.hint === 'string')
    .slice(-HUNCH_MEMORY)
    .map((h) => ({ map: h.map, variant: count(h.variant) % 4, hint: h.hint, day: count(h.day), resolved: h.resolved === true }));
  f.stakeouts = (Array.isArray(d.stakeouts) ? d.stakeouts : [])
    .filter((s) => s && typeof s.map === 'string' && typeof s.x === 'number' && typeof s.y === 'number')
    .slice(-STAKE_MEMORY)
    .map((s) => ({ map: s.map, x: count(s.x), y: count(s.y), variant: count(s.variant) % 4, day: count(s.day) }));
  f.dropRolls = count(d.dropRolls);
  f.dropDay = count(d.dropDay);
  f.readyDay = count(d.readyDay);
  f.strips = count(d.strips);
  f.developed = count(d.developed);
  return f;
}

/** The one line every player should meet before they have to guess at the darkroom. */
export const DARKROOM_HINT = 'Dr. Okafor develops film in the darkroom over the diner: drop a roll off, collect the negatives the next morning. Up the Rail Pass, the Kaeserei and the Tidewater chandlery keep darkrooms too.';
