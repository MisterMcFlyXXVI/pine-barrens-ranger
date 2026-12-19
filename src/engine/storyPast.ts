/**
 * What you carry from before: Artie asking again on old saves, the one scene
 * or letter your past gets in the middle of the year (with a choice that
 * echoes through the log, the finale and the epilogue), the bonfire toast,
 * and the townsfolk who remember both.
 */
import type { Game } from './game';
import type { Beat, StoryLetter } from './storyBeats';
import { ask, awayBlock, awayDays, give, say } from './storyBeats';
import { askWhy, past, setSt, st } from './story';
import { PAST_EVENTS, PASTS, REASK, TOAST_ASK, TOAST_ECHO, TOAST_REPLY, toastChoices, PAST_BARKS, type Past, type PastChoice } from '../data/backstory';
import type { LogEntry } from '../data/campaign';
import { friendState } from './friends';
import { POINTS_PER_HEART, FRIENDS, type FriendId } from '../data/friends';

const h = (hh: number, mm = 0) => hh * 60 + mm;
const DAY = (t: { minutes: number }) => t.minutes >= h(9) && t.minutes < h(18);

/** Resolve the mid-year scene for your past. */
function choosePast(game: Game, c: PastChoice): void {
  setSt(game, 'past_choice', c.key);
  game.progress.days.past_event = game.clock.day;
  if (c.cost) game.gold -= c.cost;
  if (c.keep) game.afterOverlays(() => give(game, c.keep!));
  if (c.away) {
    const why = awayBlock(game, c.away);
    if (why) { game.gold += c.cost ?? 0; game.notice(`You can't get away for ${c.away} days with ${why} so close. See to it first.`); return; }
    // The reply's last page is the homecoming; the rest happens before you go.
    say(game, c.reply.slice(0, 1));
    awayDays(game, c.away, c.reply.slice(1));
    return;
  }
  say(game, c.reply);
}

function pastScene(game: Game, p: Past): void {
  const ev = PAST_EVENTS[p];
  ask(game, [`~ ${ev.title.toUpperCase()} ~`, ...ev.lines], ev.choices.map((c) => ({
    label: c.label,
    locked: c.cost && game.gold < c.cost ? `you need ${c.cost}g` : c.away && awayBlock(game, c.away) ? `can't get away with ${awayBlock(game, c.away)} so close` : undefined,
    fn: () => choosePast(game, c),
  })));
}

const pastIs = (game: Game, ...ps: Past[]) => { const p = past(game); return !!p && ps.includes(p); };
const ready = (game: Game, day: number) => game.clock.day >= day && !st(game, 'past_choice');

export const PAST_BEATS: Beat[] = [
  {
    // Saves from before the rewrite: Artie never heard the rest.
    id: 'reask', cast: ['barnaby'], map: ['PINE_HOLLOW_TOWN', 'CABIN_YARD'], urgent: true,
    when: DAY, req: (g) => !past(g) && g.clock.day >= 2,
    run: (g) => askWhy(g, [...REASK], () => undefined),
  },
  {
    id: 'past_spouse', cast: ['ruth'], map: 'PINE_HOLLOW_TOWN', near: [38, 26, 5],
    when: (t) => t.minutes >= h(17) && t.minutes < h(20, 30),
    req: (g) => pastIs(g, 'spouse') && ready(g, 14), run: (g) => pastScene(g, 'spouse'),
  },
  {
    id: 'past_child', cast: ['pippa', 'sam'], map: 'CABIN_YARD',
    when: (t) => !t.wet && t.minutes >= h(15, 30) && t.minutes < h(18),
    req: (g) => pastIs(g, 'child') && ready(g, 21), run: (g) => pastScene(g, 'child'),
  },
  {
    id: 'past_bald', map: 'RADIO_RIDGE_AND_CROSSROADS', near: [31, 17, 7],
    when: (t) => t.minutes >= h(7) && t.minutes < h(19),
    req: (g) => pastIs(g, 'friend', 'noise') && ready(g, 10), run: (g) => pastScene(g, past(g)!),
  },
  {
    id: 'past_cruelty', cast: ['barnaby'], map: 'PINE_HOLLOW_TOWN', near: [66, 34, 7],
    when: (t) => t.minutes >= h(9) && t.minutes < h(17),
    req: (g) => pastIs(g, 'cruelty') && ready(g, 12), run: (g) => pastScene(g, 'cruelty'),
  },
];

const letterFor = (p: Past, day: number): StoryLetter => ({
  id: `past_${p}`,
  ready: (g) => pastIs(g, p) && ready(g, day),
  read: (g) => pastScene(g, p),
});

export const PAST_LETTERS: StoryLetter[] = [letterFor('sibling', 18), letterFor('crash', 16), letterFor('theft', 16), letterFor('gambling', 14), letterFor('city', 18)];

/* ---------------- The bonfire toast ---------------- */

/** At the first festival, before Nora gives you the map: you're asked to say a few words. */
export function bonfireToast(game: Game, then: () => void): void {
  const opts = toastChoices(past(game));
  ask(game, [...TOAST_ASK], opts.map((o) => ({
    label: o.label,
    fn: () => {
      setSt(game, 'toast', o.key);
      game.progress.days.toast = game.clock.day;
      say(game, [`You: "${o.said}"`, TOAST_REPLY[o.key]]);
      game.afterOverlays(then);
    },
  })));
}

/* ---------------- Remembering ---------------- */

/** A townsperson's once-only remark about your past or your toast (barks.ts asks). */
export function pastBark(game: Game, id: string): { key: string; line: string } | null {
  const p = past(game);
  const hearts = id in FRIENDS ? friendState(game, id as FriendId).pts / POINTS_PER_HEART : 0;
  if (p && hearts >= 2) {
    const b = PAST_BARKS[p].find((x) => x.npc === id);
    if (b) return { key: `past_${p}`, line: b.line };
  }
  const t = st(game, 'toast');
  const d = game.progress.days.toast;
  if (t && d !== undefined && game.clock.day - d >= 3) {
    const e = TOAST_ECHO[t];
    if (e && e.npc === id) return { key: `toast_${t}`, line: e.line };
  }
  return null;
}

/** Entries for the ranger's log from the story so far ('*' = before the festival). */
export function pastLog(game: Game): LogEntry[] {
  const out: LogEntry[] = [];
  const p = past(game), c = st(game, 'past_choice');
  if (p && c) {
    const ch = PAST_EVENTS[p].choices.find((x) => x.key === c);
    if (ch) out.push({ title: `*${PAST_EVENTS[p].title}`, text: ch.log });
  }
  return out;
}

/** The epilogue line for your past (null if the scene never happened). */
export function pastEpilogue(game: Game): string | null {
  const p = past(game), c = st(game, 'past_choice');
  if (!p || !c) return null;
  return PAST_EVENTS[p].choices.find((x) => x.key === c)?.epilogue ?? null;
}

/** What you carry, as one phrase for other scenes ("your twin", "Paul"...). */
export function pastNoun(game: Game): string {
  const p = past(game);
  return p ? { spouse: 'the one you married', sibling: 'your twin', child: 'your little one', friend: 'your friend', crash: 'Paul', theft: 'Dale', gambling: 'your family', city: 'the city', cruelty: 'the cruelty you left', noise: 'the noise' }[p] : 'what you left';
}

export { PASTS };
