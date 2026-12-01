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
import { skillLevel, prof, gainXp } from './skills';
import type { Game } from './game';
import { CRYPTIDS, CRYPTID_BY_ID, CryptidDef } from '../data/cryptids';
import { ITEMS } from '../data/items';
import { DARKROOM_HINT, FRAME_MEMORY, HUNCH_DAYS, HUNCH_MEMORY, READS_PER_BATCH, WILD_COOLDOWN, WILD_NAMES, wildVariant } from '../data/film';
import type { FilmFrame } from '../data/film';
import { hash2 } from '../util';
import { stars } from './dex';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';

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

/**
 * A frame shot in the open world, out of an encounter: tracks, a rubbed tree, a
 * flattened nest. Costs one roll like any exposure, but it is only a hunch, so
 * its negative never names the animal (see readWild). Returns true the first
 * time a frame is ever exposed, so the caller can point at the darkroom.
 */
export function exposeWild(game: Game, subject: string, variant = 0): boolean {
  const f = game.progress.film;
  if (!game.inv.remove('film_roll', 1)) return false;
  f.exposed++;
  // The hunch is settled now, not when the negative is read: the same animal, every time.
  const hint = pickHint(game, game.cur.id, variant);
  f.frames.push({ cryptid: '', map: game.cur.id, wild: true, hint });
  f.hunches.push({ map: game.cur.id, variant, hint, day: game.clock.day, resolved: false });
  while (f.hunches.length > HUNCH_MEMORY) f.hunches.shift();
  game.progress.flags.add('wild_shot');
  if (f.frames.length > FRAME_MEMORY) f.frames.shift();
  if (game.progress.flags.has('film_hint')) return false;
  game.progress.flags.add('film_hint');
  game.toast(`One frame exposed: ${subject}. Dr. Okafor develops film over the diner.`);
  return true;
}

/** The four things a wild frame can be of, picked by where you stand. */
const WILD_SUBJECTS: readonly string[] = [
  'tracks pressed into the soft ground',
  'a rub of bark at shoulder height and a bent fern stem',
  'a nest of flattened grass under the low branches',
  'three long prints in the mud of a creek stone',
];

/** Interacting with a wild frame on the map: spend a roll, or leave it alone. */
export function wildShot(game: Game, x: number, y: number): void {
  // A spot you just shot has no fresh sign for a few days.
  const key = `wf_${game.cur.id}_${x}_${y}`;
  const last = game.progress.days[key];
  const cool = WILD_COOLDOWN - (skillLevel(game, 'tracking') >= 8 ? 1 : 0);
  if (last !== undefined && game.clock.day - last < cool) {
    sfx.blip();
    game.openOverlay(new Dialog([`You already framed this one. Whatever passed through has not been back: the sign here is stale. Give it ${cool - (game.clock.day - last)} more day${cool - (game.clock.day - last) === 1 ? '' : 's'}.`]));
    return;
  }
  if (game.inv.count('film_roll') <= 0) {
    sfx.error();
    game.openOverlay(new Dialog([
      'Your camera is loaded and empty. Something has been through here, but you have no film to keep it.',
      'Gideon sells film at the General Store counter, six rolls for 40g.',
      DARKROOM_HINT,
    ]));
    return;
  }
  const variant = wildVariant(x, y);
  const subject = WILD_SUBJECTS[variant];
  sfx.blip();
  game.openOverlay(new Dialog([
    `You crouch over ${subject}. Whatever made it is not here now, but the shape of it is.`,
    'Frame it? (One roll. Dr. Okafor develops film overnight at the diner.)',
  ], [
    { label: 'Shoot the frame', fn: () => {
      game.progress.days[key] = game.clock.day; exposeWild(game, subject, variant); sfx.shutter(); gainXp(game, 'tracking', 8);
      // Folklorist's Intuition: the hours and the ground, right away.
      const h = prof(game, 'intuition') ? game.progress.film.hunches.at(-1) : undefined;
      const hc = h ? CRYPTID_BY_ID[h.hint] : undefined;
      game.openOverlay(new Dialog([
        `Click. The shutter sounds very loud out here. You have ${subject} on one frame, and no name to write under it.`,
        hc ? `Your gut reads it before any darkroom could: whatever left this keeps to ${vagueHour(hc)}, and walks ${PLACE[hc.maps[0]] ?? 'these woods'}. (Folklorist's Intuition)` : 'That is what the darkroom is for. Dr. Okafor reads the background of a frame better than you can by eye.',
      ]));
    } },
    { label: 'Leave it alone', fn: () => undefined },
  ]));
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
  // Hunches nobody answered fade after a month; answered ones are kept for the Record page.
  f.hunches = f.hunches.filter((h) => h.resolved || game.clock.day - h.day <= HUNCH_DAYS);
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

/** A vague hour, phrased to sit inside "keeps to __" and "in __". */
function vagueHour(c: CryptidDef): string {
  if (c.times === 'ANY') return 'whatever hour it likes';
  const first = c.times[0];
  return first === 'DAWN' ? 'the grey before sunup' : first === 'DAY' ? 'full daylight' : first === 'DUSK' ? 'the blue hour' : first === 'NIGHT' ? 'the hours after the last porch light' : 'the small hours';
}

/** Three ways a wild negative can read, so a roll of them is not one sentence repeated. */
const WILD_OPENERS: readonly string[] = [
  'NEGATIVE: tracks, and the back half of something that did not stay. Dr. Okafor holds it up to the window a long time. "That is not a picture of it. That is a picture of where it was."',
  'NEGATIVE: a print in soft ground and four inches of shape at the edge of the frame. "Not enough animal to name," Clara says. "Plenty enough to follow."',
  'NEGATIVE: a rubbed tree, a bent stem, one clear print. Clara turns it sideways and frowns. "I would not put a name in a ledger on this. I would put boots on."',
];

/**
 * A wild frame's negative: real news about hours, ground and bait, but no name
 * and no Dex entry. It is a hunch you can act on, and the only way to turn it
 * into a species is to get the animal itself in a frame.
 */
function readWild(game: Game, frame: FilmFrame, seed: number, taken: Set<string>): { lines: string[] } | null {
  const map = frame.map;
  let c: CryptidDef | undefined = frame.hint ? CRYPTID_BY_ID[frame.hint] : undefined;
  if (!c) {
    // A frame shot before hunches were remembered: settle one now, and keep it.
    const pool = candidates(game, map).filter((x) => !taken.has(x.id));
    const list = pool.length ? pool : candidates(game, map);
    if (!list.length) return null;
    c = list[Math.floor(hash2(seed, list.length, 23) * list.length) % list.length];
    frame.hint = c.id;
    game.progress.film.hunches.push({ map, variant: 0, hint: c.id, day: game.clock.day, resolved: false });
    while (game.progress.film.hunches.length > HUNCH_MEMORY) game.progress.film.hunches.shift();
  }
  taken.add(c.id);
  const zone = c.zones?.[0] ?? PLACE[map] ?? 'the tree line';
  const lure = ITEMS[c.lures[0]]?.name ?? c.lures[0];
  return {
    lines: [
      WILD_OPENERS[Math.floor(hash2(seed, WILD_OPENERS.length, 31) * WILD_OPENERS.length) % WILD_OPENERS.length],
      `DR. OKAFOR: "I cannot name that one, Ranger, and I will not guess. But the frame tells me three things. Whatever left this keeps to ${vagueHour(c)}. The prints come up out of ${zone} and go back into it. And it had been at the ${lure} before you got there. Sit on the ${lure} in ${vagueHour(c)}, and you may get a face instead of a heel."`,
      '(A wild frame is a hunch, not a sighting: no name and no Dex entry. A close frame of the animal will do the rest.)',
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
  const reads = Math.min(strips, READS_PER_BATCH + (skillLevel(game, 'folklore') >= 7 ? 1 : 0));
  let named = 0;
  for (let i = 0; i < reads; i++) {
    // Read the most recent frames first, so the negatives are about the ground you were just on.
    const frame = maps[(maps.length - 1 - (i % maps.length) + maps.length) % maps.length];
    if (!frame.wild) named++;
    const read = frame.wild ? readWild(game, frame, day + i * 13, taken) : readNegative(game, frame.map, day + i * 13, taken);
    if (read) pages.push(...read.lines);
  }
  const rest = strips - reads;
  if (rest > 0) {
    pages.push(`${rest} more strip${rest === 1 ? '' : 's'} she reads off on her own and marks in your Dex: "${strips > READS_PER_BATCH ? 'You shoot a lot of foliage, Ranger.' : ''}"`);
    // Still note a species for every remaining strip, so no roll is spent for nothing.
    for (let i = 0; i < rest; i++) {
      const frame = maps[(maps.length - 1 - ((reads + i) % maps.length) + maps.length) % maps.length];
      if (!frame.wild) named++;
      if (frame.wild) readWild(game, frame, day + (reads + i) * 13, taken);
      else readNegative(game, frame.map, day + (reads + i) * 13, taken);
    }
  }
  pages.push(named > 0
    ? '(New leads are noted in your Cryptid-Dex. The short version: ' + DARKROOM_HINT + ')'
    : '(Wild frames never name an animal. They narrow the hunt: ' + DARKROOM_HINT + ')');
  f.frames = [];
  return pages;
}


/** A species that could have left a wild frame on this map: unlogged first, never a summoned mythic, never one already hinted. */
function pickHint(game: Game, map: string, variant: number): string {
  const open = new Set(game.progress.film.hunches.filter((h) => !h.resolved).map((h) => h.hint));
  const base = candidates(game, map).filter((c) => c.tier < 4);
  const pool = base.filter((c) => !open.has(c.id));
  const list = pool.length ? pool : base.length ? base : CRYPTIDS.filter((c) => c.tier < 4);
  return list[Math.floor(hash2(game.clock.day, variant + 7, map.length) * list.length) % list.length].id;
}

/** The species is in the album now: close any hunches that were about it. Returns a toast, or null. */
export function resolveHunches(game: Game, def: CryptidDef): string | null {
  const open = game.progress.film.hunches.filter((h) => !h.resolved && h.hint === def.id);
  if (!open.length) return null;
  for (const h of open) h.resolved = true;
  const h = open[0];
  const left = game.inv.add('film_roll', 1);
  if (left > 0) game.storage.add('film_roll', 1);
  return `The ${WILD_NAMES[h.variant]} you framed on ${PLACE[h.map] ?? 'the trail'} was a ${def.name} after all. Clara sends a roll of film for the good guess.`;
}

/** NEXT STEPS: the newest open hunch, as far as it can be said without naming the animal. */
export function hunchLead(game: Game): string | null {
  const h = [...game.progress.film.hunches].reverse().find((x) => !x.resolved);
  const c = h ? CRYPTID_BY_ID[h.hint] : null;
  if (!h || !c) return null;
  return `HUNCH: the ${WILD_NAMES[h.variant]} on ${PLACE[h.map] ?? 'the trail'} keeps to ${vagueHour(c)}. Watch for a clue then.`;
}
