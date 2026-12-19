/**
 * Story beats: scenes that play when you walk into the right place at the right
 * time and the story calls for them (a choice to make, a letter in the box, a
 * consequence landing). The cast walks over to you (Townsfolk.summon), the way
 * heart scenes work. At most one beat a day unless a beat is `urgent`.
 *
 * Beats live in the story* modules (storyPast, storyAct2, storyMain, storyElias, storyTown,
 * storyYear2, storyResonance); this file holds the engine, the letters and shared helpers.
 */
import type { Game } from './game';
import type { MapId } from '../data/mapgen';
import type { SceneTime } from '../data/heartScenes';
import { sceneTime } from './heartScenes';
import { eventStop } from './calendar';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { ITEMS } from '../data/items';
import { PAST_BEATS, PAST_LETTERS } from './storyPast';
import { MAIN_BEATS, MAIN_LETTERS, mainOvernight } from './storyMain';
import { ELIAS_BEATS } from './storyElias';
import { TOWN_BEATS, TOWN_LETTERS } from './storyTown';
import { YEAR2_BEATS, YEAR2_LETTERS } from './storyYear2';
import { ACT2_BEATS, ACT2_LETTERS } from './storyAct2';
import { MINE_BEATS } from './storyMine';
import { RAIL_BEATS } from './rail';
import { TIDE_BEATS } from './tidewater';
import { GHOST_BEATS } from './ghost';
import { RESONANCE_BEATS } from './storyResonance';
import { missedOvernight, timedSoon } from './storyThreads';

export interface Beat {
  id: string;
  /** Townsfolk who walk over for it. */
  cast?: string[];
  /** Where (null = anywhere). */
  map: MapId | readonly MapId[] | null;
  /** Centre + radius in tiles. */
  near?: [number, number, number];
  when?: (t: SceneTime) => boolean;
  req: (game: Game) => boolean;
  run: (game: Game) => void;
  /** Plays even if another beat played today. */
  urgent?: boolean;
  /** Plays even if one of its cast is away at a town event (a vote waits for no festival). */
  eventOk?: boolean;
  /** Can play again (the beat clears or sets its own done-flag). */
  repeat?: boolean;
}

export interface StoryLetter {
  id: string;
  ready: (game: Game) => boolean;
  read: (game: Game) => void;
}

const BEATS: Beat[] = [];
const LETTERS: StoryLetter[] = [];
let wired = false;
function wire(): void {
  if (wired) return;
  wired = true;
  BEATS.push(...PAST_BEATS, ...ACT2_BEATS, ...MAIN_BEATS, ...ELIAS_BEATS, ...TOWN_BEATS, ...MINE_BEATS, ...YEAR2_BEATS, ...RAIL_BEATS, ...TIDE_BEATS, ...GHOST_BEATS, ...RESONANCE_BEATS);
  LETTERS.push(...PAST_LETTERS, ...ACT2_LETTERS, ...MAIN_LETTERS, ...TOWN_LETTERS, ...YEAR2_LETTERS);
}

export const done = (game: Game, id: string) => game.progress.flags.has(`beat_${id}`);
const mapOk = (b: Beat, m: MapId) => b.map === null || (typeof b.map === 'string' ? b.map === m : b.map.includes(m));

/** Called twice a second with the campaign tick. */
export function beatTick(game: Game): void {
  wire();
  if (game.mode !== 'play' || game.overlays.length || game.fading) return;
  if (game.townsfolk.summoning()) return;
  const p = game.progress, pl = game.player, m = game.cur.id;
  const t = sceneTime(game);
  const today = p.days.beat === game.clock.day;
  for (const b of BEATS) {
    if ((today && !b.urgent) || (!b.repeat && done(game, b.id))) continue;
    if (!mapOk(b, m) || (b.when && !b.when(t))) continue;
    if (b.near && Math.hypot(pl.tx - b.near[0], pl.ty - b.near[1]) > b.near[2]) continue;
    if (!b.eventOk && b.cast?.some((id) => eventStop(game, id))) continue;
    if (!b.req(game)) continue;
    const go = () => {
      if (!b.urgent) p.days.beat = game.clock.day;
      if (!b.repeat) p.flags.add(`beat_${b.id}`);
      b.run(game);
    };
    const cast = (b.cast ?? []).filter((id) => game.townsfolk.npcs.some((n) => n.def.id === id));
    if (cast.length) game.townsfolk.summon(game, cast, go, 6);
    else go();
    return;
  }
}

/* ---------------- Letters ---------------- */

export function storyMail(game: Game): StoryLetter | null {
  wire();
  return LETTERS.find((l) => !game.progress.flags.has(`read_${l.id}`) && l.ready(game)) ?? null;
}

/** Open the next story letter (returns false if there isn't one). */
export function readStoryMail(game: Game): boolean {
  const l = storyMail(game);
  if (!l) return false;
  game.progress.flags.add(`read_${l.id}`);
  sfx.confirm();
  l.read(game);
  return true;
}

/* ---------------- Helpers for beats ---------------- */

export interface Option {
  label: string;
  /** Pages shown after picking it. */
  say?: string[];
  /** Runs when picked (before `say` shows). */
  fn?: () => void;
  /** Greyed and refused, with this reason. */
  locked?: string;
}

/** A scene with a choice at the end. */
export function ask(game: Game, pages: string[], options: Option[]): void {
  game.openOverlay(new Dialog(pages, options.map((o) => ({
    label: o.locked ? `${o.label} (${o.locked})` : o.label,
    fn: () => {
      if (o.locked) { sfx.error(); game.openOverlay(new Dialog([`You can't do that right now: ${o.locked}.`])); game.afterOverlays(() => ask(game, pages.slice(-1), options)); return; }
      sfx.confirm();
      o.fn?.();
      if (o.say?.length) game.openOverlay(new Dialog(o.say));
    },
  }))));
}

export function say(game: Game, pages: string[]): void {
  game.openOverlay(new Dialog(pages));
}

/** Put a keepsake in the bag (or the crate when the bag is full). */
export function give(game: Game, id: string, n = 1): void {
  const left = game.inv.add(id, n);
  if (left) { game.storage.add(id, left); game.toast(`${ITEMS[id].name} went to your Storage Crate (bag full).`); }
  else game.toast(`You got ${ITEMS[id].name}.`);
}

/** Why you can't leave the valley for `n` days right now (a dated story moment falls inside the trip), or null. */
export function awayBlock(game: Game, n: number): string | null {
  if (game.progress.days.finale === game.clock.day) return 'the finale at the station';
  return timedSoon(game, n);
}

/**
 * You're away from Pine Hollow for a few days: the nights pass (crops grow,
 * mail comes, the town carries on), and Artie drives you home from the Elkins depot.
 */
export function awayDays(game: Game, n: number, back: string[]): void {
  // Never run the "days away" hop while a Rail Pass trip is in progress: the trip's own
  // overnight and return path stays in charge of the clock, beds and the kit.
  if (game.rail.trip) return;
  // A dated story appointment inside the trip window: you can't be gone over it.
  const block = awayBlock(game, n);
  if (block) { game.afterOverlays(() => { sfx.error(); game.openOverlay(new Dialog([`You can't get away for ${n} days with ${block} so close. See to it first; the road will still be there after.`])); }); return; }
  game.afterOverlays(() => {
    sfx.whistle();
    game.transition(() => {
      const lines: string[] = [];
      for (let i = 0; i < n; i++) lines.push(...game.overnight(false).lines);
      game.clock.minutes = 17 * 60;
      game.enterMap('CABIN_YARD', 29, 19, 'down');
      game.banner.t = 0;
      game.saveGame();
      sfx.morning();
      game.openOverlay(new Dialog([`${n} days away. Artie\'s pickup rattles up the cabin road in the late afternoon light.`, ...back]));
      if (lines.length) game.toast(`While you were away: ${lines.slice(0, 2).join(' ')}`);
    });
  });
}

/** Days since a story key was set to a day number. */
export function since(game: Game, key: string): number {
  const d = game.progress.days[key];
  return d === undefined ? -1 : game.clock.day - d;
}

/** Overnight story bookkeeping: deadlines, omens, slow consequences (morning summary lines). */
export function storyOvernight(game: Game): string[] {
  wire();
  return [...mainOvernight(game), ...missedOvernight(game), ...OVERNIGHT.flatMap((f) => f(game))];
}
const OVERNIGHT: Array<(game: Game) => string[]> = [];
/** Story modules add their own overnight steps. */
export function onOvernight(f: (game: Game) => string[]): void { OVERNIGHT.push(f); }

/**
 * Act II letters can come from what you did, not only from donation counts:
 * the story moves when something happens. (Letters still arrive at their count if not.)
 */
export function earlyLetter(game: Game, id: string): boolean {
  const p = game.progress, f = p.flags;
  switch (id) {
    case 'clara3': return p.album.some((x) => x.variant === 'normal');
    case 'agnes6': return [...p.pages].filter((n) => n > 0).length >= 3;
    case 'kids9': return f.has('heart_kids1');
    case 'gideon15': return p.visited.has('OLD_GROWTH_AND_SAWMILL') && p.donations >= 10;
    case 'mabel18': return f.has('inspector_done') && p.donations >= 15;
    case 'ruth21': return f.has('heart_ruth2');
    default: return false;
  }
}
