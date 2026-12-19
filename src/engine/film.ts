/**
 * The film loop: shoot → drop the roll off with Amara → collect the negatives.
 *
 * A Flash Photo is an exposure, and an undeveloped exposure is only a picture of
 * what you already saw. The darkroom is where film earns its keep: Amara reads
 * the background of your frames and tells you what else was standing there --
 * a cryptid you haven't logged, its hours, its ground, and the bait it wants.
 *
 * The loop is meant to be found, not guessed at: the General Store and Diner
 * signs both mention the darkroom, Amara always has a FILM line, and the first
 * frame you ever expose says so in the viewfinder.
 */
import { skillLevel, prof, gainXp } from './skills';
import type { Game } from './game';
import { CRYPTIDS, CRYPTID_BY_ID, CryptidDef } from '../data/cryptids';
import { REGIONAL, isRegional } from '../data/regional';
import { ITEMS } from '../data/items';
import { DARKROOM_HINT, FRAME_MEMORY, HUNCH_DAYS, HUNCH_MEMORY, READS_PER_BATCH, STAKE_MEMORY, WILD_COOLDOWN, WILD_NAMES, wildVariant } from '../data/film';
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
  BARRENS_VILLAGE: 'High Barrens Village',
  BARRENS_PLATEAU: 'the High Barrens',
  BARRENS_CRAGS: 'the Crags',
  TIDEWATER_VILLAGE: 'Tidewater village',
  TIDEWATER_MARSH: 'the Salt Marsh',
  TIDEWATER_BAY: 'the Bay & the Bars',
  TIDEWATER_GAUGE: 'the old tide-gauge house',
  GHOST_VILLAGE: 'Cinderbank',
  GHOST_GORGE: 'the Gorge',
  MINE_L4: 'the Old Works',
};

/** Which Dex an entry lives in (Holler or regional). */
const dexFor = (game: Game, id: string) => (isRegional(id) ? game.rail.dex[id] : game.dex[id]);

type DarkStop = 'barrens' | 'tidewater' | 'ghost';
interface Darkroom { reader: string; place: string; agent: string; idle: string; holler: boolean }
function darkroomFor(game: Game, stop?: DarkStop): Darkroom {
  const s = stop ?? game.rail.trip?.stop;
  if (s === 'barrens') return { reader: 'THE KAESEREI', place: 'the Kaeserei back room', agent: 'The depot agent', idle: 'The Kaeserei\'s darkroom: a red lamp, three tanks and a line for drying. Expose a frame, or leave a trail camera at a wild spot, and bring the film back.', holler: false };
  if (s === 'tidewater') return { reader: 'THE CHANDLERY', place: 'the chandlery back room', agent: 'The chandler', idle: 'The chandlery\'s darkroom: salts, a red lamp and a line over a basin. Expose a frame, or leave a trail camera at a wild spot, and bring the film back.', holler: false };
  if (s === 'ghost') return { reader: 'THE COMPANY STORE', place: 'the company store back room', agent: 'Ada', idle: 'The company store\'s darkroom: a red safelight, a deep sink and a line strung across the back room. Expose a frame, or leave a trail camera at a wild spot, and bring the film back.', holler: false };
  return { reader: 'DR. OKAFOR', place: 'the diner darkroom', agent: 'Amara', idle: DARKROOM_HINT, holler: true };
}
const darkHint = (game: Game): string => darkroomFor(game).holler ? DARKROOM_HINT : 'Drop the roll off at the stop\'s darkroom; the negatives are ready the next morning.';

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
  game.toast(`One frame exposed: ${subject}. ${darkroomFor(game).holler ? 'Dr. Okafor develops film over the diner.' : 'The stop\'s darkroom develops film overnight.'}`);
  return true;
}

/** Set a trail camera at a wild spot: spends one roll, and the night turns it into a hunch. */
function leaveStakeout(game: Game, x: number, y: number, variant: number): boolean {
  const f = game.progress.film;
  if (f.stakeouts.some((s) => s.map === game.cur.id && s.x === x && s.y === y)) {
    game.notice('A trail camera is already set here. Give it the night.');
    return false;
  }
  if (!game.inv.remove('film_roll', 1)) { sfx.error(); game.notice('No film rolls left to leave in the camera.'); return false; }
  f.stakeouts.push({ map: game.cur.id, x, y, variant, day: game.clock.day });
  while (f.stakeouts.length > STAKE_MEMORY) f.stakeouts.shift();
  return true;
}

/** Overnight: every trail camera that sat out a night yields a species hunch. */
export function stakeoutOvernight(game: Game): string[] {
  const f = game.progress.film;
  if (!f.stakeouts.length) return [];
  const due = f.stakeouts.filter((s) => game.clock.day > s.day);
  if (!due.length) return [];
  f.stakeouts = f.stakeouts.filter((s) => game.clock.day <= s.day);
  for (const s of due) {
    const hint = pickHint(game, s.map, s.variant);
    f.hunches.push({ map: s.map, variant: s.variant, hint, day: game.clock.day, resolved: false });
    while (f.hunches.length > HUNCH_MEMORY) f.hunches.shift();
  }
  return [due.length === 1
    ? `The trail camera on ${PLACE[due[0].map] ?? 'the trail'} was tripped in the night: fresh sign to follow. (Check your hunches.)`
    : `${due.length} trail cameras were tripped in the night: fresh sign to follow. (Check your hunches.)`];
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
      'Caleb sells film at the General Store counter, six rolls for 40g.',
      darkHint(game),
    ]));
    return;
  }
  const variant = wildVariant(x, y);
  const subject = WILD_SUBJECTS[variant];
  const staked = game.progress.film.stakeouts.some((s) => s.map === game.cur.id && s.x === x && s.y === y);
  const dk = darkroomFor(game);
  sfx.blip();
  game.openOverlay(new Dialog([
    `You crouch over ${subject}. Whatever made it is not here now, but the shape of it is.`,
    staked
      ? 'A trail camera is already watching this spot. Come back tomorrow, or frame it now.'
      : `Frame it? (One roll. ${dk.agent === 'Amara' ? 'Dr. Okafor' : 'The darkroom'} develops film overnight.) Or leave a trail camera: one roll for a whole night's watch.`,
  ], [
    { label: 'Shoot the frame', fn: () => {
      game.progress.days[key] = game.clock.day; exposeWild(game, subject, variant); sfx.shutter(); gainXp(game, 'tracking', 8);
      // Folklorist's Intuition: the hours and the ground, right away.
      const h = prof(game, 'intuition') ? game.progress.film.hunches.at(-1) : undefined;
      const hc = h ? CRYPTID_BY_ID[h.hint] : undefined;
      game.openOverlay(new Dialog([
        `Click. The shutter sounds very loud out here. You have ${subject} on one frame, and no name to write under it.`,
        hc ? `Your gut reads it before any darkroom could: whatever left this keeps to ${vagueHour(hc)}, and walks ${PLACE[hc.maps[0]] ?? 'these woods'}. (Folklorist's Intuition)` : `That is what the darkroom is for. ${dk.reader === 'DR. OKAFOR' ? 'Dr. Okafor' : 'The shopkeeper'} reads the background of a frame better than you can by eye.`,
      ]));
    } },
    ...(staked ? [] : [{ label: 'Leave a trail camera (1 roll)', fn: () => {
      if (!leaveStakeout(game, x, y, variant)) return;
      sfx.blip();
      game.openOverlay(new Dialog([
        `You wedge the little camera under a root, lens set on the ${subject}, and tie a red rag to the branch so you can find it again.`,
        'Come back after a night: whatever passes will leave sign enough for a hunch. (You can also frame this spot yourself, if you have the film.)',
      ]));
    } }]),
    { label: 'Leave it alone', fn: () => undefined },
  ]));
}

/** Hand the exposed rolls to Amara. Returns how many. */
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

/** The species pool for a map: Valley cryptids in the Holler, the regional ones at a Rail Pass stop. */
function poolFor(map: string): readonly CryptidDef[] {
  if (map.startsWith('BARRENS_') || map.startsWith('TIDEWATER_') || map.startsWith('GHOST_')) return REGIONAL;
  if (map === 'MINE_L4') return CRYPTIDS;
  return CRYPTIDS.filter((c) => !c.deep);
}

/** The cryptids that share a map with the frame, unlogged ones first. */
function candidates(game: Game, map: string): CryptidDef[] {
  const all = poolFor(map);
  const there = all.filter((c) => c.maps.some((m) => m === map));
  if (!there.length) return [...all];
  const open = there.filter((c) => !dexFor(game, c.id)?.logged);
  if (open.length) return open;
  const unfinished = there.filter((c) => stars(dexFor(game, c.id)) < 3);
  return unfinished.length ? unfinished : there;
}

/** One negative's worth of news: a species, its hours, its ground, its bait. */
function readNegative(game: Game, map: string, seed: number, taken: Set<string>, reader: string): { cryptid: string; name: string; lines: string[] } | null {
  const pool = candidates(game, map).filter((c) => !taken.has(c.id));
  const list = pool.length ? pool : candidates(game, map);
  if (!list.length) return null;
  const c = list[Math.floor(hash2(seed, list.length, 17) * list.length) % list.length];
  taken.add(c.id);
  if (!isRegional(c.id)) game.markRumor(c.id);
  const place = PLACE[map] ?? c.zones?.[0] ?? 'the wilds';
  const lure = ITEMS[c.lures[0]]?.name ?? c.lures[0];
  return {
    cryptid: c.id,
    name: c.name,
    lines: [
      `NEGATIVE: No.${String(c.num).padStart(2, '0')} ${c.name} -- ${when(c)}, ${place}${c.zones?.length ? ` (${c.zones[0]})` : ''}. It comes for ${lure}.`,
      `${reader}: "Look behind your subject. Whatever made that print likes ${lure}. If you want it in the frame on purpose, that's where I'd start."`,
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
  'NEGATIVE: a print in soft ground and four inches of shape at the edge of the frame. "Not enough animal to name," Amara says. "Plenty enough to follow."',
  'NEGATIVE: a rubbed tree, a bent stem, one clear print. Amara turns it sideways and frowns. "I would not put a name in a ledger on this. I would put boots on."',
];
const WILD_OPENERS_RAIL: readonly string[] = [
  'NEGATIVE: tracks, and the back half of something that did not stay. The shopkeeper holds it up to the lamp a long time. "That is not a picture of it. That is a picture of where it was."',
  'NEGATIVE: a print in soft ground and four inches of shape at the edge of the frame. "Not enough animal to name," the shopkeeper says. "Plenty enough to follow."',
  'NEGATIVE: a rubbed tree, a bent stem, one clear print. The shopkeeper turns it sideways and frowns. "I would not put a name in a ledger on this. I would put boots on."',
];

/**
 * A wild frame's negative: real news about hours, ground and bait, but no name
 * and no Dex entry. It is a hunch you can act on, and the only way to turn it
 * into a species is to get the animal itself in a frame.
 */
function readWild(game: Game, frame: FilmFrame, seed: number, taken: Set<string>, reader: string): { lines: string[] } | null {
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
  const openers = isRegional(c.id) ? WILD_OPENERS_RAIL : WILD_OPENERS;
  return {
    lines: [
      openers[Math.floor(hash2(seed, openers.length, 31) * openers.length) % openers.length],
      `${reader}: "I cannot name that one, Ranger, and I will not guess. But the frame tells me three things. Whatever left this keeps to ${vagueHour(c)}. The prints come up out of ${zone} and go back into it. And it had been at the ${lure} before you got there. Sit on the ${lure} in ${vagueHour(c)}, and you may get a face instead of a heel."`,
      '(A wild frame is a hunch, not a sighting: no name and no Dex entry. A close frame of the animal will do the rest.)',
    ],
  };
}

/**
 * Read the developed strips out loud. Consumes them, notes every species in the
 * Dex, and caps the spoken hints so a dozen rolls don't become a lecture.
 */
export function collectFilm(game: Game, stop?: DarkStop): string[] {
  const f = game.progress.film;
  if (f.strips <= 0) return ['No negatives waiting.'];
  const strips = f.strips;
  f.strips = 0;
  const day = game.clock.day;
  const dk = darkroomFor(game, stop);
  const frames = f.frames.length ? [...f.frames] : [];
  const maps = frames.length ? frames : [{ cryptid: '', map: dk.holler ? 'PINE_TRAIL_AND_ORCHARD' : game.cur.id }];
  const taken = new Set<string>();
  const pages: string[] = [
    dk.holler
      ? `Amara clips ${strips === 1 ? 'a strip' : `${strips} strips`} of negatives to a wire over the counter. They are still faintly cool.`
      : `In ${dk.place}, ${dk.agent} clips ${strips === 1 ? 'a strip' : `${strips} strips`} of negatives to a line over the tank. They are still faintly cool.`,
  ];
  const reads = Math.min(strips, READS_PER_BATCH + (skillLevel(game, 'folklore') >= 7 ? 1 : 0));
  let named = 0;
  for (let i = 0; i < reads; i++) {
    // Read the most recent frames first, so the negatives are about the ground you were just on.
    const frame = maps[(maps.length - 1 - (i % maps.length) + maps.length) % maps.length];
    if (!frame.wild) named++;
    const read = frame.wild ? readWild(game, frame, day + i * 13, taken, dk.reader) : readNegative(game, frame.map, day + i * 13, taken, dk.reader);
    if (read) pages.push(...read.lines);
  }
  const rest = strips - reads;
  if (rest > 0) {
    pages.push(`${rest} more strip${rest === 1 ? '' : 's'} ${dk.holler ? 'she reads' : 'read'} off on ${dk.holler ? 'her' : 'their'} own and marks in your Dex: "${strips > READS_PER_BATCH ? 'You shoot a lot of foliage, Ranger.' : ''}"`);
    // Still note a species for every remaining strip, so no roll is spent for nothing.
    for (let i = 0; i < rest; i++) {
      const frame = maps[(maps.length - 1 - ((reads + i) % maps.length) + maps.length) % maps.length];
      if (!frame.wild) named++;
      if (frame.wild) readWild(game, frame, day + (reads + i) * 13, taken, dk.reader);
      else readNegative(game, frame.map, day + (reads + i) * 13, taken, dk.reader);
    }
  }
  const hint = dk.holler ? DARKROOM_HINT : 'Drop a roll off at the stop\'s darkroom; collect the negatives the next morning.';
  pages.push(named > 0
    ? '(New leads are noted in your Cryptid-Dex. The short version: ' + hint + ')'
    : '(Wild frames never name an animal. They narrow the hunt: ' + hint + ')');
  f.frames = [];
  return pages;
}

/** A Rail Pass darkroom (the Kaeserei or the chandlery): collect, drop off, or the empty-room line. */
export function railDarkroom(game: Game, stop: DarkStop): void {
  const f = game.progress.film;
  const dk = darkroomFor(game, stop);
  sfx.blip();
  if (f.strips > 0) {
    game.openOverlay(new Dialog(collectFilm(game, stop)));
    return;
  }
  if (f.exposed > 0) {
    const n = dropFilm(game);
    sfx.water();
    game.openOverlay(new Dialog([
      `${dk.place} smells of fixer and old stone. ${dk.agent} takes your ${n === 1 ? 'roll' : `${n} rolls`} of exposed film with a nod.`,
      'The negatives will be ready tomorrow morning. Come back and ask after them.',
    ]));
    return;
  }
  if (f.dropRolls > 0) {
    game.openOverlay(new Dialog([`Still in the bath. ${dk.agent} taps the tank: "Tomorrow morning. The fixer keeps its own hours."`]));
    return;
  }
  game.openOverlay(new Dialog([dk.idle]));
}


/** A species that could have left a wild frame on this map: unlogged first, never a summoned mythic, never one already hinted. */
function pickHint(game: Game, map: string, variant: number): string {
  const open = new Set(game.progress.film.hunches.filter((h) => !h.resolved).map((h) => h.hint));
  const base = candidates(game, map).filter((c) => c.tier < 4);
  const pool = base.filter((c) => !open.has(c.id));
  const list = pool.length ? pool : base.length ? base : poolFor(map).filter((c) => c.tier < 4);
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
  const who = game.rail.trip ? 'The darkroom' : 'Amara';
  return `The ${WILD_NAMES[h.variant]} you framed on ${PLACE[h.map] ?? 'the trail'} was a ${def.name} after all. ${who} sends a roll of film for the good guess.`;
}

/** NEXT STEPS: the newest open hunch, as far as it can be said without naming the animal. */
export function hunchLead(game: Game): string | null {
  const h = [...game.progress.film.hunches].reverse().find((x) => !x.resolved);
  const c = h ? CRYPTID_BY_ID[h.hint] : null;
  if (!h || !c) return null;
  return `HUNCH: the ${WILD_NAMES[h.variant]} on ${PLACE[h.map] ?? 'the trail'} keeps to ${vagueHour(c)}. Watch for a clue then.`;
}
