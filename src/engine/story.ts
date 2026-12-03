/**
 * Story state: the choices you've made (progress.story), what you carry from
 * before (`past`), and how you've treated the wild (progress.conduct, read by
 * `regard`). Everything here is small helpers; the scenes that set these live
 * in engine/storyBeats.ts.
 */
import type { Game } from './game';
import { PASTS, PASTS_OF, REASON_TEXT, REASON_OF, type Past } from '../data/backstory';
import { REASONS, type Reason } from '../data/campaign';
import { Dialog } from '../ui/menus';
import { resonanceConduct } from './resonance';

export function st(game: Game, key: string): string | undefined { return game.progress.story[key]; }
export function setSt(game: Game, key: string, value: string): void { game.progress.story[key] = value; }
export function is(game: Game, key: string, value: string): boolean { return game.progress.story[key] === value; }

/** What you lost or left behind (null on a save that hasn't said yet). */
export function past(game: Game): Past | null {
  const v = game.progress.story.past as Past | undefined;
  return v && v in PASTS ? v : null;
}

/* ---------------- Conduct: how you treat the wild ---------------- */

/**
 * Kinds counted. Care: `refused` (an offer to sell the wild out), `freed` (irons, snares),
 * `healed`, `spared` (a deer you let go), `gentle` (a log with no Startle spike).
 * Harm: `scared` (a creature bolting from you), `forced` (knocked down after spooking one),
 * `rifle` (a rifle shot where cryptids live), `sold`, `exposed` (leading people to a Warden).
 */
export type ConductKind = 'refused' | 'freed' | 'healed' | 'spared' | 'gentle' | 'scared' | 'forced' | 'rifle' | 'sold' | 'exposed';
const HARM: ReadonlySet<ConductKind> = new Set(['scared', 'forced', 'rifle', 'sold', 'exposed']);
const WEIGHT: Partial<Record<ConductKind, number>> = { exposed: 4, sold: 3, healed: 3, refused: 2, freed: 2, gentle: 0.25, scared: 0.5, rifle: 0.5 };

export function conduct(game: Game, kind: ConductKind, n = 1): void {
  game.progress.conduct[kind] = (game.progress.conduct[kind] ?? 0) + n;
  // Valley Resonance: harm drifts toward Strip the Ridge, care back toward the quiet.
  resonanceConduct(game, kind, n);
}

/** Care minus harm, weighted (a big betrayal outweighs a lot of small kindnesses). */
export function conductScore(game: Game): number {
  let s = 0;
  for (const [k, v] of Object.entries(game.progress.conduct)) {
    const w = WEIGHT[k as ConductKind] ?? 1;
    s += HARM.has(k as ConductKind) ? -v * w : v * w;
  }
  return s;
}

export type Regard = 'kind' | 'mixed' | 'careless';
/** How the wild sees you. Never shown as a number. */
export function regard(game: Game): Regard {
  const s = conductScore(game);
  return s >= 4 ? 'kind' : s <= -4 ? 'careless' : 'mixed';
}

/* ---------------- Why you came ---------------- */

/** Barney's question and its follow-up; `then` runs as soon as you've answered both (his reply is still on screen). */
export function askWhy(game: Game, opening: string[], then: () => void): void {
  const pickReason = (r: Reason) => () => {
    game.progress.reason = r;
    const t = REASON_TEXT[r];
    game.openOverlay(new Dialog([`You: "${t.said}"`, ...t.follow], PASTS_OF[r].map((p) => ({ label: PASTS[p].label, fn: pickPast(p) }))));
  };
  const pickPast = (p: Past) => () => {
    game.progress.story.past = p;
    game.progress.reason = REASON_OF[p];
    game.openOverlay(new Dialog([`You: "${PASTS[p].said}"`, ...PASTS[p].barney]));
    then();
  };
  game.openOverlay(new Dialog(opening, REASONS.map((r) => ({ label: REASON_TEXT[r].label, fn: pickReason(r) }))));
}

/** A line from what you carry, or a fallback for saves that never said. */
export function pastLine<T>(game: Game, pick: (p: Past) => T, fallback: T): T {
  const p = past(game);
  return p ? pick(p) : fallback;
}
