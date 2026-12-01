/**
 * Small, rare things that make the hollow feel unscripted: a raccoon on the
 * porch, a ghost-light that leads somewhere, letters from a ranger who was
 * here before you, a neighbour having a bad day, a traveler at the station,
 * and the first frost, the first fireflies, a rainbow after a storm.
 */
import type { Game } from './game';
import { ITEMS } from '../data/items';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { hash2 } from '../util';

/* ------------------------------------------------------------------ */
/* Overnight                                                           */
/* ------------------------------------------------------------------ */

const LOOSE = new Set(['bait', 'forage', 'crop', 'food']);

/** Morning lines: the raccoon, the first frost, the rainbow. Runs after the day has turned. */
export function odditiesOvernight(game: Game, stormYesterday: boolean): string[] {
  const out: string[] = [];
  const p = game.progress, day = game.clock.day, dos = ((day - 1) % 28) + 1, season = game.clock.season;
  // A raccoon gets into the Storage Crate, now and then.
  if (Math.random() < 0.05 && (p.days.raccoon ?? -99) < day - 10) {
    const st = game.storage.slots.map((s, i) => [s, i] as const).filter(([s]) => s && LOOSE.has(ITEMS[s.id]?.kind ?? ''));
    if (st.length) {
      const [s, i] = st[Math.floor(Math.random() * st.length)];
      game.storage.removeAt(i, 1);
      p.days.raccoon = day;
      out.push(`A raccoon got into your Storage Crate last night. One ${ITEMS[s!.id].name} is gone. Tiny muddy handprints on the lid, and a half-eaten apple by way of apology.`);
    }
  }
  if (season === 'Fall' && dos >= 20 && !p.days[`frost_${Math.floor((day - 1) / 112)}`]) {
    p.days[`frost_${Math.floor((day - 1) / 112)}`] = day;
    out.push('First frost. Every blade of grass in the yard is furred white, and your breath hangs in the air when you step out.');
  }
  if (stormYesterday && game.dayWeather.morning === 'CLEAR') {
    p.days.rainbow = day;
    out.push('The storm has blown through. A double rainbow stands over the ridge this morning.');
  }
  return out;
}

/** The first fireflies of summer: a toast, once a year, the first warm dusk. */
export function firefliesTick(game: Game): void {
  const p = game.progress, day = game.clock.day;
  const k = `fireflies_${Math.floor((day - 1) / 112)}`;
  if (game.clock.season !== 'Summer' || p.days[k] || game.clock.phase() !== 'dusk' || game.cur.def.indoor) return;
  p.days[k] = day;
  const pet = p.pet && p.pet.along ? ` ${p.pet.name} snaps at one and misses.` : '';
  game.toast(`The first fireflies of summer are coming up out of the grass.${pet}`);
}

/* ------------------------------------------------------------------ */
/* Letters from the ranger before you                                  */
/* ------------------------------------------------------------------ */

/** Tucked in hollow logs, one at a time, signed "R." Each holds a real tip. */
const R_LETTERS: readonly string[] = [
  'A note in a jelly jar, rolled tight: "Whoever has the fire-watch cabin now: the clover patch by the orchard wall grows back fastest. The Jackalopes know it too. -R."',
  '"Second note. The bog boardwalk is safe at night if you keep a lantern up. The things out there do not like the light. The things UNDER the boardwalk are another matter. -R."',
  '"If the woods go quiet, turn around. I learned that the long way. The quiet is the only warning you get. -R."',
  '"Ramps grow thick on the north slope of the Old Growth in spring. Ruth Haddix will trade you good money for them, or better, a pie. -R."',
  '"Clara Okafor develops film for free. She is the best friend a ranger can have, and she will deny it. -R."',
  '"Last note. I could not stay. You can. Plant something that takes a long time to grow. -R."',
];

/** Press A on a hollow log: now and then, the next letter from R. */
export function rLetter(game: Game, i: number): boolean {
  const p = game.progress, n = p.days.rletters ?? 0;
  if (n >= R_LETTERS.length || p.days.rletter_day === game.clock.day) return false;
  if (hash2(i, game.clock.day, 77) > (n === 0 ? 0.5 : 0.25)) return false;
  p.days.rletters = n + 1;
  p.days.rletter_day = game.clock.day;
  sfx.open();
  game.openOverlay(new Dialog([R_LETTERS[n], `(Letter ${n + 1} of ${R_LETTERS.length} from "R." You tuck it into your Field Journal.)`]));
  return true;
}

export function rLettersFound(game: Game): number { return game.progress.days.rletters ?? 0; }

/* ------------------------------------------------------------------ */
/* Ghost-light                                                         */
/* ------------------------------------------------------------------ */

/**
 * A faint light just off the trail at night. Walk toward it and it moves on,
 * a few times, then goes out over a small cache. Follow it, or don't.
 */
export class GhostLight {
  x = 0; y = 0;
  hops = 0;
  on = false;
  private map = '';
  private checkT = 5;

  update(game: Game, dt: number): void {
    const m = game.cur, ph = game.clock.phase(), p = game.progress;
    if (m.id !== this.map) { this.on = false; this.map = m.id; }
    if (!m.def.wild || m.def.indoor || (ph !== 'night' && ph !== 'witching')) { this.on = false; return; }
    if (!this.on) {
      this.checkT -= dt;
      if (this.checkT > 0) return;
      this.checkT = 30;
      if ((p.days.ghostlight ?? -99) > game.clock.day - 6 || Math.random() > 0.25) return;
      if (this.place(game, 8, 12)) { this.on = true; this.hops = 0; p.days.ghostlight = game.clock.day; }
      return;
    }
    const pl = game.player;
    if (Math.abs(pl.tx - this.x) + Math.abs(pl.ty - this.y) > 2) return;
    this.hops++;
    if (this.hops >= 4) {
      this.on = false;
      const coin = 20 + Math.floor(Math.random() * 50);
      game.gold += coin;
      const extra = ['scrap_copper', 'crushed_quartz', 'pine_resin'][Math.floor(Math.random() * 3)];
      const left = game.inv.add(extra, 1);
      if (left) game.storage.add(extra, 1);
      sfx.trustChime();
      game.openOverlay(new Dialog([
        'The light settles at the foot of an old stump and goes out, the way a candle does, without hurry.',
        `Under the leaves, a rusted coffee can. Inside: ${coin}g in old coins, and some ${ITEMS[extra].name}. Somebody hid this a long time ago, and somebody wanted you to have it.`,
      ]));
      return;
    }
    if (!this.place(game, 4, 7)) this.on = false;
    else sfx.spatial(0, 0.3, () => sfx.chimes());
  }

  private place(game: Game, rmin: number, rmax: number): boolean {
    const m = game.cur, pl = game.player;
    for (let k = 0; k < 40; k++) {
      const a = Math.random() * Math.PI * 2, r = rmin + Math.random() * (rmax - rmin);
      const x = Math.round(pl.tx + Math.cos(a) * r), y = Math.round(pl.ty + Math.sin(a) * r);
      if (m.inBounds(x, y) && !m.blocked(x, y) && !m.portalAt(x, y)) { this.x = x; this.y = y; return true; }
    }
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* A neighbour's bad day                                               */
/* ------------------------------------------------------------------ */

const BAD_DAY: Record<string, [string, string]> = {
  gideon: ['GIDEON: "Anvil won\'t ring true this morning. Something in the steel, or something in me. Don\'t mind me."', 'GIDEON: He turns it over in his big hands. "...Huh. Well. That helps, actually." He almost smiles.'],
  agnes: ['AGNES: "Somebody\'s child put a fingerprint on every single case in the east wing. Every. Single. One."', 'AGNES: "Oh. Oh, that\'s thoughtful. Sit with me a minute while I polish. You can hand me the cloth."'],
  mabel: ['MABEL: "Burned the first two batches of biscuits. First time in eleven years. I\'m blaming the weather."', 'MABEL: "Now that\'s a kindness. Sit, sit. The third batch is coming out right, I can feel it."'],
  barnaby: ['BARNEY: "Woke up thinking about the last train out of here. 1971. Funny what comes back."', 'BARNEY: "Well, now. Buster, look what we got." He blinks a few times. "Thank you, Ranger."'],
  clara: ['CLARA: "My grant renewal came back. \'Insufficient evidence of public interest.\' In a town that calls my show every night."', 'CLARA: "Okay. Okay, that actually helped. I\'m going to quote you in my appeal. Anonymously. Probably."'],
  ruth: ['RUTH: "It would have been Earl\'s birthday today. I\'m fine. I\'m making his pie anyway."', 'RUTH: She holds it a long moment. "He\'d have liked you. Come by for a slice later. There\'s too much for one."'],
};

/** One townsperson a week has a bad day (deterministic). */
export function badDayNpc(game: Game): string | null {
  const day = game.clock.day;
  if (day % 7 !== 3) return null;
  const ids = Object.keys(BAD_DAY);
  return ids[Math.floor(hash2(day, 5, 13) * ids.length)];
}

export function badDayLine(game: Game, id: string): string | null {
  return badDayNpc(game) === id ? BAD_DAY[id][0] : null;
}

/** A gift on their bad day lands extra warmly. */
export function badDayThanks(game: Game, id: string): string | null {
  if (badDayNpc(game) !== id || game.progress.days[`badday_${id}`] === game.clock.day) return null;
  game.progress.days[`badday_${id}`] = game.clock.day;
  return BAD_DAY[id][1];
}

/* ------------------------------------------------------------------ */
/* A traveler at the station                                           */
/* ------------------------------------------------------------------ */

interface Traveler { who: string; story: string; wants: string; gives: string; line: string }
const TRAVELERS: readonly Traveler[] = [
  { who: 'a hitchhiker with a guitar case', story: '"Heading to Elkins. Been walking since Marlinton. Saw something white and woolly cross the road near Cass. Didn\'t stop to ask its name."', wants: 'pepperoni_roll', gives: 'scrap_copper', line: 'He trades you a coil of old copper guitar string, "for luck, or a radio."' },
  { who: 'a woman with a sketchbook and muddy boots', story: '"I draw old railroad bridges. This line has the prettiest trestles in three counties. Shame nothing runs on it."', wants: 'wild_apple', gives: 'crushed_quartz', line: 'She gives you a pocketful of quartz chips she picked up under the trestle.' },
  { who: 'an old man in a C&O cap', story: '"I fired engines on this line in \'52. Pine Hollow was the last water stop before the grade. You could hear the whistle all the way up the ridge."', wants: 'buckwheat_cakes', gives: 'iron_nail', line: 'He presses a handful of old square-cut rail spikes into your hand. "Still good iron."' },
];

/** Once in a while, a traveler sits on the station bench for a day. */
export function travelerToday(game: Game): Traveler | null {
  const day = game.clock.day;
  if (day < 6 || day % 9 !== 5) return null;
  return TRAVELERS[Math.floor(day / 9) % TRAVELERS.length];
}

/** The bench on the station platform where travelers wait, and the far end of the platform they walk in from. */
const BENCH: [number, number] = [67, 35];
const FROM: [number, number] = [70, 46];
const ARRIVE = 9 * 60, SIT = 9 * 60 + 20, RISE = 16 * 60 + 40, GONE = 17 * 60;

/** Where today's traveler is (tile-fractional), walking in, sitting, or walking off; null if not here. */
export function travelerPos(game: Game): { x: number; y: number; walking: boolean; dir: 'up' | 'down' } | null {
  if (!travelerToday(game)) return null;
  const m = game.clock.minutes;
  if (m < ARRIVE || m >= GONE) return null;
  const lerp = (k: number) => ({ x: FROM[0] + (BENCH[0] - FROM[0]) * k, y: FROM[1] + (BENCH[1] - FROM[1]) * k });
  if (m < SIT) return { ...lerp((m - ARRIVE) / (SIT - ARRIVE)), walking: true, dir: 'up' };
  if (m >= RISE) return { ...lerp(1 - (m - RISE) / (GONE - RISE)), walking: true, dir: 'down' };
  return { x: BENCH[0], y: BENCH[1], walking: false, dir: 'down' };
}

/** How each traveler looks (drawn with the townsfolk sprite baker). */
export function travelerLook(game: Game): { look: { outfit: string; hat: string }; appearance: { build: 'a' | 'b'; skin: number; hair: number; hairStyle: 'short' | 'long' | 'bald' | 'beard' | 'longbeard' | 'ponytail' } } | null {
  const t = travelerToday(game);
  if (!t) return null;
  const k = TRAVELERS.indexOf(t);
  return [
    { look: { outfit: 'npc_explorer', hat: 'npc_red_cap' }, appearance: { build: 'a' as const, skin: 1, hair: 2, hairStyle: 'beard' as const } },
    { look: { outfit: 'npc_cardigan', hat: 'none' }, appearance: { build: 'b' as const, skin: 3, hair: 0, hairStyle: 'ponytail' as const } },
    { look: { outfit: 'npc_conductor', hat: 'npc_conductor_cap' }, appearance: { build: 'a' as const, skin: 2, hair: 4, hairStyle: 'longbeard' as const } },
  ][k] ?? null;
}

/** Facing the traveler (sitting or walking) on the platform? */
export function travelerAt(game: Game, tx: number, ty: number): boolean {
  if (game.cur.id !== 'PINE_HOLLOW_TOWN') return false;
  const p = travelerPos(game);
  return !!p && Math.round(p.x) === tx && Math.round(p.y) === ty;
}

/** Talk to today's traveler: their story once, and a trade. */
export function travelerTalk(game: Game): void {
  const t = travelerToday(game), p = game.progress;
  if (!t) return;
  if (p.days.traveler === game.clock.day) {
    game.openOverlay(new Dialog([p.days.traded === game.clock.day ? '"Thanks again, friend. Pine Hollow\'s all right."' : '"Still here. Train schedule says \'eventually.\'"']));
    return;
  }
  p.days.traveler = game.clock.day;
  const has = game.inv.count(t.wants) > 0;
  game.openOverlay(new Dialog([
    `${t.who[0].toUpperCase()}${t.who.slice(1)}, resting on the station bench out of the wind.`,
    t.story,
    `They eye your bag. "Wouldn't have a ${ITEMS[t.wants].name} to spare, would you?"`,
  ], has ? [
    { label: `Give a ${ITEMS[t.wants].name}`, fn: () => {
      game.inv.remove(t.wants, 1);
      const left = game.inv.add(t.gives, 1);
      if (left) game.storage.add(t.gives, 1);
      p.days.traded = game.clock.day;
      sfx.trustChime();
      game.openOverlay(new Dialog([t.line, '"Pine Hollow. I\'ll remember it."']));
    } },
    { label: 'Wish them well', fn: () => undefined },
  ] : undefined));
}

/** Arriving in town on a traveler's day: a hint they're there. */
export function travelerTick(game: Game): void {
  const p = game.progress;
  if (game.cur.id !== 'PINE_HOLLOW_TOWN' || p.days.travelerHint === game.clock.day || !travelerPos(game)) return;
  p.days.travelerHint = game.clock.day;
  game.toast('A stranger is waiting on the station platform today.');
}

/* ------------------------------------------------------------------ */
/* A wisp over the Glades that is only a wisp                          */
/* ------------------------------------------------------------------ */

/** At dusk and after, over the Glades, a little light drifts by and fades. Nothing comes of it. */
export function wispTick(game: Game, dt: number): void {
  const w = game.wisp;
  if (w) { w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt + Math.sin(w.t * 1.3) * 0.15; if (w.t > 14) game.wisp = null; return; }
  if (game.cur.id !== 'CRANBERRY_BOG_AND_SPRINGS' || game.clock.phase() === 'day' || Math.random() > dt / 40) return;
  const pl = game.player, a = Math.random() * Math.PI * 2;
  game.wisp = { x: pl.x + Math.cos(a) * 90, y: pl.y + Math.sin(a) * 60, vx: -Math.cos(a) * 9 + (Math.random() - 0.5) * 6, vy: -Math.sin(a) * 5, t: 0 };
}
