/**
 * The film loop: shoot → drop the roll off with Clara → collect the negatives.
 *
 * A Flash Photo is an exposure, and an undeveloped exposure is only a picture of
 * what you already saw. The darkroom is where film earns its keep: Clara reads
 * the background of your frames and tells you what else was standing there --
 * a cryptid you haven't logged, its hours, its ground, and the bait it wants.
 *
 * The loop is meant to be found, not guessed at: the General Store and Diner
 * signs both mention the darkroom, Clara always has a FILM line, and the first
 * frame you ever expose says so in the viewfinder.
 */
import type { Game } from './game';
import { CRYPTIDS, CryptidDef } from '../data/cryptids';
import { ITEMS } from '../data/items';
import { DARKROOM_HINT, FRAME_MEMORY, READS_PER_BATCH } from '../data/film';
import { hash2 } from '../util';
import { stars } from './dex';

const PLACE: Record<string, string> = {
  CABIN_YARD: 'your cabin clearing',
  PINE_TRAIL_AND_ORCHARD: 'the Pine Trail & Orchard',
  CRANBERRY_BOG_AND_SPRINGS: 'the Cranberry Glades',
  OLD_GROWTH_AND_SAWMILL: 'the Old Growth',
  RADIO_RIDGE_AND_CROSSROADS: 'Radio Ridge',
  PINE_HOLLOW_TOWN: 'town',
};

function when(c: CryptidDef): string {
  if (c.times === 'ANY') return 'at any hour';
  const first = c.times[0];
  return first === 'DAWN' ? 'at dawn' : first === 'DAY' ? 'by day' : first === 'DUSK' ? 'at dusk' : first === 'NIGHT' ? 'at night' : 'in the Witching Hour';
}

/**
 * A frame was exposed: remember where and of what, and say the darkroom's name
 * the first time (returns true so the encounter can put it in the viewfinder).
 */
export function exposeFilm(game: Game, cryptid: string): boolean {
  const f = game.progress.film;
  f.exposed++;
  f.frames.push({ cryptid, map: game.cur.id });
  if (f.frames.length > FRAME_MEMORY) f.frames.shift();
  if (game.progress.flags.has('film_hint')) return false;
  game.progress.flags.add('film_hint');
  return true;
}

/** Hand the exposed rolls to Clara. Returns how many. */
export function dropFilm(game: Game): number {
  const f = game.progress.film;
  const n = f.exposed;
  if (n <= 0) return 0;
  f.exposed = 0;
  f.dropRolls += n;
  f.dropDay = game.clock.day;
  f.readyDay = game.clock.day + 1;
  return n;
}

/** Overnight: the fixer bath does its work. Returns how many strips are now waiting. */
export function developFilm(game: Game): number {
  const f = game.progress.film;
  if (f.dropRolls <= 0 || f.readyDay > game.clock.day) return 0;
  f.strips += f.dropRolls;
  f.developed += f.dropRolls;
  f.dropRolls = 0;
  return f.strips;
}

/** The cryptids that share a map with the frame, unlogged ones first. */
function candidates(game: Game, map: string): CryptidDef[] {
  const there = CRYPTIDS.filter((c) => c.maps.some((m) => m === map));
  if (!there.length) return [...CRYPTIDS];
  const open = there.filter((c) => !game.dex[c.id]?.logged);
  if (open.length) return open;
  const unfinished = there.filter((c) => stars(game.dex[c.id]) < 3);
  return unfinished.length ? unfinished : there;
}

/** One negative's worth of news: a species, its hours, its ground, its bait. */
function readNegative(game: Game, map: string, seed: number, taken: Set<string>): { cryptid: string; name: string; lines: string[] } | null {
  const pool = candidates(game, map).filter((c) => !taken.has(c.id));
  const list = pool.length ? pool : candidates(game, map);
  if (!list.length) return null;
  const c = list[Math.floor(hash2(seed, list.length, 17) * list.length) % list.length];
  taken.add(c.id);
  game.markRumor(c.id);
  const place = PLACE[map] ?? c.zones?.[0] ?? 'the wilds';
  const lure = ITEMS[c.lures[0]]?.name ?? c.lures[0];
  return {
    cryptid: c.id,
    name: c.name,
    lines: [
      `NEGATIVE: No.${String(c.num).padStart(2, '0')} ${c.name} -- ${when(c)}, ${place}${c.zones?.length ? ` (${c.zones[0]})` : ''}. It comes for ${lure}.`,
      `DR. OKAFOR: "Look behind your subject. Whatever made that print likes ${lure}. If you want it in the frame on purpose, that's where I'd start."`,
    ],
  };
}

/**
 * Read the developed strips out loud. Consumes them, notes every species in the
 * Dex, and caps the spoken hints so a dozen rolls don't become a lecture.
 */
export function collectFilm(game: Game): string[] {
  const f = game.progress.film;
  if (f.strips <= 0) return ['No negatives waiting.'];
  const strips = f.strips;
  f.strips = 0;
  const day = game.clock.day;
  const frames = f.frames.length ? [...f.frames] : [];
  const maps = frames.length ? frames : [{ cryptid: '', map: 'PINE_TRAIL_AND_ORCHARD' }];
  const taken = new Set<string>();
  const pages: string[] = [
    `Clara clips ${strips === 1 ? 'a strip' : `${strips} strips`} of negatives to a wire over the counter. They are still faintly cool.`,
  ];
  const reads = Math.min(strips, READS_PER_BATCH);
  for (let i = 0; i < reads; i++) {
    // Read the most recent frames first, so the negatives are about the ground you were just on.
    const frame = maps[(maps.length - 1 - (i % maps.length) + maps.length) % maps.length];
    const read = readNegative(game, frame.map, day + i * 13, taken);
    if (read) pages.push(...read.lines);
  }
  const rest = strips - reads;
  if (rest > 0) {
    pages.push(`${rest} more strip${rest === 1 ? '' : 's'} she reads off on her own and marks in your Dex: "${strips > READS_PER_BATCH ? 'You shoot a lot of foliage, Ranger.' : ''}"`);
    // Still note a species for every remaining strip, so no roll is spent for nothing.
    for (let i = 0; i < rest; i++) {
      const frame = maps[(maps.length - 1 - ((reads + i) % maps.length) + maps.length) % maps.length];
      readNegative(game, frame.map, day + (reads + i) * 13, taken);
    }
  }
  pages.push('(New leads are noted in your Cryptid-Dex. The short version: ' + DARKROOM_HINT + ')');
  f.frames = [];
  return pages;
}
