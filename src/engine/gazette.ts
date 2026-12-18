/**
 * The Pine Hollow Gazette: one folded page on the diner counter. A weather
 * brag, the classifieds, what's on at the chapel and the calendar, and a
 * rumor column that keeps up with what you've been doing.
 */
import type { Game } from './game';
import { EVENTS } from '../data/calendar';
import { WEATHER_LABEL } from '../data/weather';
import { PRESENCE } from '../data/presence';
import { HOLLER_CRYPTIDS } from '../data/cryptids';
import { MAP_NAMES } from '../data/maps';
import type { TimeTag, Weather } from '../data/weather';
import { hash2 } from '../util';
import { storyHeadlines } from './storyBarks';

const CLASSIFIEDS: readonly string[] = [
  'LOST: one orange cat, answers to "Biscuit," does not answer to anything else. Last seen judging the Haddix chickens.',
  'FOUND: one tractor tire, very large, in the creek behind the store. Owner please claim. It is in the way.',
  'FOR SALE: banjo, 4 strings, slightly haunted. 15 dollars or a good pie.',
  'WANTED: someone to explain to Barney Finch\'s dog that the mail carrier is a friend.',
  'FREE: zucchini. So much zucchini. Please. Leave your porch light on and we will find you.',
  'LOST: reading glasses, probably on my head. If you see me, tell me. -- A. Vance',
  'TRADE: one good rock for one pepperoni roll. See Sam. Rock is very good.',
  'WANTED: anyone who knows how to tune a church piano that has been outside since 1978.',
  'NOTICE: the Whistle-Stop will be out of cranberry pie until further notice, because the Ranger keeps buying it.',
  'FOR SALE: 1974 pickup, runs on hope and starting fluid. Ask at the Outfitter.',
];

const RUMORS_GENERIC: readonly string[] = [
  'Someone says they saw something on the ridge last week. Someone always does.',
  'The radio tower light skipped a blink Tuesday night. Three people called it in. The tower people say it did not.',
  'Mrs. Haddix reports her hens laid nothing for two days and then all at once laid twenty. She is not asking questions.',
];

const TIME_WORD: Record<TimeTag, string> = {
  DAWN: 'around dawn', DAY: 'around daylight', DUSK: 'around dusk', NIGHT: 'after dark', WITCHING: 'in the witching hour',
};
const AIR_WORD: Record<Weather, string> = {
  CLEAR: 'clear weather', FOG: 'fog', RAIN: 'rain', STORM: 'storms', SNOW: 'snow',
};

/**
 * A field lead, not a name: where and when the least-logged tier of species is
 * being seen, so the last few entries in the Dex are findable rather than
 * guesswork. Summons and entries locked behind other three-star entries are
 * left out, since those have their own rules.
 */
export function fieldLead(game: Game): string | null {
  const unlogged = HOLLER_CRYPTIDS.filter((c) => !game.dex[c.id]?.logged && !c.summon && !c.requires?.length);
  if (!unlogged.length) return null;
  const lowest = Math.min(...unlogged.map((c) => c.tier));
  const pool = unlogged.filter((c) => c.tier === lowest);
  const day = game.clock.day;
  const c = pool[Math.floor(hash2(day, 23, 7) * pool.length)];
  const map = c.maps[Math.floor(hash2(day, 31, 11) * c.maps.length)];
  const time = c.times === 'ANY' ? 'at any hour' : TIME_WORD[c.times[Math.floor(hash2(day, 37, 13) * c.times.length)]];
  const air = c.weather === 'ANY'
    ? 'any weather'
    : AIR_WORD[c.weather[Math.floor(hash2(day, 41, 17) * c.weather.length)]];
  return `Nobody in town has a photograph of it, but something has been working the ${MAP_NAMES[map]} ${time}, and it does not mind ${air}. A lens would settle the argument.`;
}

export function gazettePages(game: Game): string[] {
  const day = game.clock.day, season = game.clock.season, dos = ((day - 1) % 28) + 1, p = game.progress;
  const w = game.dayWeather;
  const pick = <T>(xs: readonly T[], salt: number) => xs[Math.floor(hash2(day, salt, 61) * xs.length)];
  const brag = w.morning === 'CLEAR' ? 'Clear skies. The editor takes full credit.' : w.morning === 'RAIN' || w.morning === 'STORM' ? 'Rain. The gardens are grateful. The editor is not.' : w.morning === 'FOG' ? 'Fog in the hollow, thick enough to lose a mule in. Keep the lights on.' : `${WEATHER_LABEL[w.morning]}. Dress for it.`;
  const out = [
    `THE PINE HOLLOW GAZETTE. ${season.toUpperCase()} ${dos}. ONE CENT, OR WHATEVER IS IN YOUR POCKET. WEATHER: ${brag}`,
    `CLASSIFIEDS. ${CLASSIFIEDS[day % CLASSIFIEDS.length]} ${CLASSIFIEDS[(day + 3) % CLASSIFIEDS.length]}`,
  ];
  // The front page keeps up with the town's story (and yours).
  const heads = storyHeadlines(game);
  if (heads.length) out.splice(1, 0, `FRONT PAGE. ${heads[Math.floor(hash2(day, 17, 5) * heads.length)]}`);
  // What's on.
  const season0 = Math.floor((day - 1) / 28) % 4;
  const next = EVENTS.filter((e) => e.season === season0 && e.days[0] >= dos).sort((a, b) => a.days[0] - b.days[0])[0];
  const sunday = 7 - ((day - 1) % 7);
  const notices = [`CHURCH: Sunday service at 11${p.flags.has('proj_chapel') ? ', in the chapel, rain or shine' : ' in the churchyard, weather allowing'}${sunday === 7 ? ' (that\'s today)' : sunday === 1 ? ' (tomorrow)' : ''}. Covered dish to follow.`];
  if (next) notices.push(`COMING UP: ${next.name}, ${season} ${next.days.join('-')}. ${next.place}.`);
  out.push(`TOWN NOTICES. ${notices.join(' ')}`);
  // The rumor column keeps up with you.
  const unlogged = Object.keys(PRESENCE).filter((id) => !game.dex[id]?.logged);
  const logged = HOLLER_CRYPTIDS.filter((c) => game.dex[c.id]?.logged).length;
  const rumor = p.spill ? 'Word is the new ranger took a tumble in the woods this week and lived to tell it. The editor wishes to remind everyone that the woods are not a petting zoo.'
    : logged >= 30 ? `The new ranger has now logged ${logged} creatures. Agnes Vance has had to order more glass.`
    : unlogged.length && hash2(day, 9, 3) < 0.6 ? `HEARD AROUND TOWN: ${PRESENCE[pick(unlogged, 4)].call}`
    : pick(RUMORS_GENERIC, 5);
  out.push(`RUMOR & HEARSAY. ${rumor}`);
  // Most days, a usable lead toward a species still missing from the Dex.
  const lead = fieldLead(game);
  if (lead && hash2(day, 53, 19) < 0.7) out.push(`FIELD NOTES. ${lead}`);
  return out;
}

/** A handwritten note on the Bulletin Board (different every few days). */
const NOTES: readonly [string, string][] = [
  ['CRAYON NOTE', 'TRADE: 1 PEPPERONI ROL FOR 1 GOOD ROCK. ROCK IS VERY GOOD. ASK SAM. (Pippa has added: "it is a normal rock")'],
  ['NOTE IN PENCIL', 'Whoever keeps leaving ramps on the Miners\' Memorial: thank you. -- R.H.'],
  ['TYPED CARD', 'PIANO LESSONS. Patient teacher. Will not tell your mother. Inquire at the Meissgeier house, ask for Liesl.'],
  ['NOTE ON A NAPKIN', 'Lost: one glove, left, brown. If found please return to the diner. It has been with me for 30 years. -- B.F.'],
  ['INDEX CARD', 'Junior Cryptid Club meets Saturdays. New members welcome. You do NOT have to be a kid. (Please do not bring the Ranger\'s camera without asking.)'],
  ['SCRAP OF GRAPH PAPER', 'Has anyone else heard the humming down by the springs, on the old dial, after midnight? Asking for a research grant. -- C.O.'],
];

export function boardNote(game: Game): [string, string] {
  return NOTES[Math.floor(game.clock.day / 3) % NOTES.length];
}
