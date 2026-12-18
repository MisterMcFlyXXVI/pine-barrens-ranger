/**
 * Act II, "Restoring Pine Holler": the county review as a small-town mystery.
 *
 * Five beats around the donation arc (all optional, none of them gates the act: the required
 * objectives and the festival gating stay exactly as campaign.ts has them):
 *   1. ~6   The county notice in the mailbox, and the dark sign at the diner (`a2_diner`).
 *   2. ~12  The station's freight book: survey stakes, a "culvert" chain, a collector (`a2_freight`).
 *   3. ~15+ What the town remembers (talk to six neighbours, each deepened by Harlan's torn pages 4-6
 *           and by their heart scenes), and Victor Voss's quick coin (`voss_a2`).
 *   4. ~18  Pruitt's walk-through and the Town Square rally (`a2_walk`, `a2_rally`).
 *   5. ~21+ Festival week: stalls, chatter, Ezri and Pike arriving (`prep`, npcs.ts), then the night.
 *
 * Words live in data/act2.ts. Every timed moment closes on its own if you weren't there
 * (`act2Missed`), shows in the QUEST LOG (`act2Threads`) and holds the Rail Pass (`act2Timed`).
 */
import type { Game } from './game';
import type { Beat, StoryLetter } from './storyBeats';
import { ask, say, give } from './storyBeats';
import { conduct, past, setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend } from './friends';
import type { FriendId } from '../data/friends';
import { dexTotals } from './dex';
import { buyersBarred } from './resonance';
import { dateOf } from './storyThreads';
import { Dialog } from '../ui/menus';
import {
  DINER_OPEN, DINER_CHOICES, DINER_CLOSE, freightPages, FREIGHT_AGNES, FREIGHT_PRUITT, WEB, WEB_ORDER, WEB_ENOUGH, WEB_DONE,
  VOSS2_LETTER, VOSS2_TALK, VOSS2_TOOK, VOSS2_REFUSED, VOSS2_OPEN, WALK_LETTER, rallyTallyLines, RALLY_OPEN, RALLY_VERDICT, RALLY_SPEECH,
  RALLY_CLOSE, RALLY_MISSED, festivalOpen, LOG_FREIGHT, LOG_WEB, LOG_RALLY, LOG_VOSS, REMARKS, RESTORATION_LETTERS, type Tier,
} from '../data/act2';

const h = (hh: number, mm = 0) => hh * 60 + mm;
const VOSS_PRICE = 1800;

/** Act II proper: the review is on and the first festival hasn't happened. */
const live = (g: Game) => g.progress.act === 2 && !g.progress.flags.has('festival');

/** Open any friendship scenes a gain unlocked (they stack under whatever plays next). */
function warm(g: Game, who: string, n: number): void {
  for (const s of befriend(g, who as FriendId, n)) g.openOverlay(new Dialog(s));
}

/* ================================================================== */
/* Beat 1: the county notice, and the dark sign                        */
/* ================================================================== */

const A2_DINER: Beat = {
  id: 'a2_diner', cast: ['mabel', 'gideon', 'barnaby'], map: 'DINER_INT',
  when: (t) => t.minutes >= h(11) && t.minutes < h(20),
  req: (g) => live(g) && g.progress.flags.has('read_county6') && g.progress.donations < 18,
  run: (g) => {
    const neon = g.progress.flags.has('proj_neon');
    const keys = ['hope', 'work', 'plain'];
    ask(g, DINER_OPEN(neon), DINER_CHOICES(neon, past(g)).map((c, i) => ({
      label: c.label,
      fn: () => { setSt(g, 'doubt', keys[i]); warm(g, c.friend[0], c.friend[1]); },
      say: [...c.say, ...DINER_CLOSE],
    })));
  },
};

/* ================================================================== */
/* Beat 2: the freight book                                            */
/* ================================================================== */

const A2_FREIGHT: Beat = {
  id: 'a2_freight', cast: ['barnaby'], map: 'PINE_HOLLOW_TOWN', near: [66, 34, 9],
  when: (t) => t.minutes >= h(8) && t.minutes < h(18),
  req: (g) => live(g) && g.progress.donations >= 12 && g.progress.donations < 22,
  run: (g) => {
    const p = g.progress;
    setSt(g, 'a2_freight', '1');
    // A repaired handcar stop anywhere on the line means Harlan's walk can be ridden again.
    const line = [...p.flags].some((f) => f.startsWith('stop_'));
    say(g, freightPages({ station: p.flags.has('proj_station'), line, pruitt: p.flags.has('inspector_done') }));
    give(g, 'freight_ledger');
  },
};

/* ================================================================== */
/* Beat 3: what the town remembers, and Voss's quick coin              */
/* ================================================================== */

export function webCount(g: Game): number { return WEB_ORDER.filter((id) => st(g, `web_${id}`) !== undefined).length; }

/** The six neighbours, once each: a held freight book goes to Nora or Pruitt first. */
export function act2Talk(g: Game, id: string): boolean {
  const p = g.progress;
  if (p.act !== 2) return false;
  if (g.selected?.id === 'freight_ledger') {
    if (id === 'agnes' && st(g, 'freight_agnes') === undefined) {
      setSt(g, 'freight_agnes', '1'); warm(g, 'agnes', 60); say(g, FREIGHT_AGNES); return true;
    }
    if (id === 'inspector' && st(g, 'freight_pruitt') === undefined) {
      setSt(g, 'freight_pruitt', '1'); say(g, FREIGHT_PRUITT); return true;
    }
  }
  // Pruitt on his walk-through day: talking to him starts it, wherever you are in the Square.
  if (id === 'inspector' && rallyToday(g)) { runRally(g); return true; }
  // Mr. Voss, while he waits on the platform.
  if (id === 'voss' && vossWaiting(g)) { voss2Talk(g); return true; }
  // The web never stands in the way of the festival night's bonfire scene.
  const w = WEB[id];
  if (!w || p.donations < 15 || g.isFestival() || st(g, `web_${id}`) !== undefined) return false;
  setSt(g, `web_${id}`, '1');
  const deep = w.page !== undefined && p.pages.has(w.page);
  const pages = [...w.plain];
  if (deep && w.withPage) pages.push(...w.withPage);
  else if (w.page !== undefined) pages.push('(A torn page of his that goes with this may still be lying along his old walk.)');
  if (w.heart && p.flags.has(w.heart[0])) pages.push(w.heart[1]);
  if (webCount(g) >= WEB_ENOUGH && st(g, 'a2_web_done') === undefined) {
    setSt(g, 'a2_web_done', '1');
    pages.push(...WEB_DONE);
    g.toast('You have heard enough of the town out on Harlan to see the shape of it.');
  }
  warm(g, id, deep ? w.friend : Math.round(w.friend / 2));
  say(g, pages);
  return true;
}

const vossWaiting = (g: Game): boolean => {
  const d = g.progress.days.voss_a2;
  return d !== undefined && st(g, 'voss2') === undefined && g.clock.day >= d && g.clock.day <= d + 3;
};

const VOSS2_CARD: StoryLetter = {
  id: 'voss_a2',
  // A collector with a good offer. Locked to the Hollow Choir, outside buyers never come.
  ready: (g) => live(g) && g.progress.donations >= 16 && g.progress.donations < 24 && !buyersBarred(g)
    && st(g, 'voss2') === undefined && (webCount(g) >= 2 || g.progress.donations >= 18),
  read: (g) => {
    g.progress.days.voss_a2 = g.clock.day + 1;
    say(g, VOSS2_LETTER);
  },
};

function voss2Talk(g: Game): void {
  const n = dexTotals(g.dex).logged;
  ask(g, VOSS2_TALK(n), [
    { label: `Sell the notes. (+${VOSS_PRICE.toLocaleString()}g)`, fn: () => {
      setSt(g, 'voss2', 'took'); g.progress.days.voss2_day = g.clock.day;
      conduct(g, 'sold'); g.gold += VOSS_PRICE; g.progress.flags.add('voss2_gone');
      g.openOverlay(new Dialog(VOSS2_TOOK));
    } },
    { label: 'No. The where is not for sale.', fn: () => {
      setSt(g, 'voss2', 'refused'); conduct(g, 'refused'); g.progress.flags.add('voss2_gone');
      g.openOverlay(new Dialog(VOSS2_REFUSED));
    } },
    { label: 'The Society\'s notebooks are open to anyone. Free.', fn: () => {
      setSt(g, 'voss2', 'open'); conduct(g, 'refused'); g.progress.flags.add('voss2_gone');
      warm(g, 'agnes', 50);
      g.openOverlay(new Dialog(VOSS2_OPEN));
    } },
  ]);
}

/** Encounter startle from the strangers Voss's buyers sent into the woods (after a sale). */
export function vossWary(g: Game): number {
  const d = g.progress.days.voss2_day;
  return st(g, 'voss2') === 'took' && d !== undefined && g.clock.day - d < 28 ? 6 : 0;
}

/* ================================================================== */
/* Beat 4: Pruitt's walk-through and the Town Square rally             */
/* ================================================================== */

const WALK_CARD: StoryLetter = {
  id: 'a2_walk',
  ready: (g) => live(g) && g.progress.flags.has('inspector_done') && g.progress.flags.has('read_mabel18')
    && g.progress.donations >= 18 && g.progress.donations < 24 && st(g, 'rally') === undefined && g.progress.days.walk === undefined,
  read: (g) => {
    const day = g.clock.day + 3;
    g.progress.days.walk = day;
    say(g, WALK_LETTER(dateOf(day)));
  },
};

const rallyToday = (g: Game): boolean => g.progress.act === 2 && g.progress.days.walk === g.clock.day && st(g, 'rally') === undefined;

/** How much of Pine Hollow Pruitt can see working: the three Ledger restorations, the museum (Gift Shop flag), and its cases. */
export function rallyTally(g: Game) {
  const f = g.progress.flags;
  return { neon: f.has('proj_neon'), station: f.has('proj_station'), gazebo: f.has('proj_gazebo'), museum: f.has('proj_museum'), cases: g.progress.donations };
}

export function tierOf(t: ReturnType<typeof rallyTally>): Tier {
  const n = Number(t.neon) + Number(t.station) + Number(t.gazebo);
  return n >= 2 ? 'strong' : n === 1 ? 'fair' : 'thin';
}

const FUND: Record<Tier, number> = { strong: 400, fair: 200, thin: 80 };
const LOWER: Record<Tier, Tier> = { strong: 'fair', fair: 'thin', thin: 'thin' };

function runRally(g: Game): void {
  if (!rallyToday(g)) return;
  g.progress.flags.add('beat_a2_rally');
  const t = rallyTally(g);
  const tier = tierOf(t);
  ask(g, [...RALLY_OPEN, ...rallyTallyLines(t), ...RALLY_VERDICT[tier]], RALLY_SPEECH.map((sp) => ({
    label: sp.label,
    fn: () => {
      // Offering "proof" of the folklore is Harlan's shortcut: the walk-through reads worse for it.
      const final = sp.tone === 'proof' ? LOWER[tier] : tier;
      setSt(g, 'rally', final); setSt(g, 'rally_tone', sp.tone);
      g.gold += FUND[final];
      if (sp.tone === 'credit') for (const id of ['mabel', 'gideon', 'ruth', 'agnes']) warm(g, id, 15);
      g.openOverlay(new Dialog([...sp.say, ...RALLY_CLOSE(final, FUND[final])]));
    },
  })));
}

const A2_RALLY: Beat = {
  id: 'a2_rally', cast: ['inspector', 'mabel', 'agnes', 'ruth', 'gideon'], map: 'PINE_HOLLOW_TOWN', near: [36, 29, 10], urgent: true,
  when: (t) => t.minutes >= h(10) && t.minutes < h(16, 30),
  req: (g) => rallyToday(g),
  run: runRally,
};

/* ================================================================== */
/* Beat 5: festival week                                               */
/* ================================================================== */

/** The festival's opening pages, before Nora takes you aside by the bonfire. */
export function act2Echo(g: Game): string[] {
  const p = g.progress;
  return festivalOpen({
    tier: st(g, 'rally') ?? 'missed',
    voss: st(g, 'voss2'),
    pages: [4, 5, 6].every((n) => p.pages.has(n)),
    web: st(g, 'a2_web_done') !== undefined,
  });
}

/** Called with the campaign tick: keeps the story keys the townsfolk's remarks read in step with the town. */
export function act2Tick(g: Game): void {
  const p = g.progress, f = p.flags;
  // The museum's own restoration milestone: its Gift Shop opens at 16 specimens.
  if (!f.has('proj_museum') && g.progress.has('giftshop')) f.add('proj_museum');
  if (p.act !== 2) return;
  if (f.has('read_county6') && st(g, 'a2_notice') === undefined) setSt(g, 'a2_notice', '1');
  for (const id of ['neon', 'station', 'gazebo', 'museum']) if (f.has(`proj_${id}`) && st(g, `a2_p_${id}`) === undefined) setSt(g, `a2_p_${id}`, '1');
  // Stalls go up in three days after Ida's letter; the town talks about each stage.
  const stage = g.prepStage();
  if (stage >= 0 && !f.has('festival') && st(g, 'prep') !== String(stage)) setSt(g, 'prep', String(stage));
}

/* ================================================================== */
/* Time: what closes by itself, what the QUEST LOG shows               */
/* ================================================================== */

/** Overnight: moments with a date that you weren't there for. */
export function act2Missed(g: Game): string[] {
  const p = g.progress, d = g.clock.day, out: string[] = [];
  if (p.days.voss_a2 !== undefined && d > p.days.voss_a2 + 3 && st(g, 'voss2') === undefined) {
    setSt(g, 'voss2', 'missed'); p.flags.add('voss2_gone');
    out.push('The collector, Mr. Voss, left the platform without a word. A card was left on the bench.');
  }
  if (p.days.walk !== undefined && d > p.days.walk && st(g, 'rally') === undefined) {
    setSt(g, 'rally', 'missed');
    out.push(RALLY_MISSED);
  }
  return out;
}

interface ThreadLine { text: string; hot: boolean }

export function act2Threads(g: Game): ThreadLine[] {
  const p = g.progress, d = g.clock.day, out: ThreadLine[] = [];
  if (!live(g)) return out;
  const v = p.days.voss_a2;
  if (v !== undefined && st(g, 'voss2') === undefined && d >= v && d <= v + 3) out.push({ text: `A collector is waiting on the station platform again, 10 to 4 (until ${dateOf(v + 3)}).`, hot: v + 3 - d <= 1 });
  const w = p.days.walk;
  if (w !== undefined && st(g, 'rally') === undefined && d <= w) out.push({ text: `Lloyd Pruitt walks the Town Square at ten on ${dateOf(w)}. He'll see what the town has made working.`, hot: w - d <= 1 });
  if (p.flags.has('read_county6') && st(g, 'doubt') === undefined && p.donations < 18) out.push({ text: 'Ida, Caleb and Artie are worried about the county notice. Visit the Whistle-Stop one afternoon.', hot: false });
  if (p.donations >= 12 && p.donations < 22 && st(g, 'a2_freight') === undefined) out.push({ text: 'Artie has something from the station\'s freight book to show you.', hot: false });
  if (p.donations >= 15 && st(g, 'a2_web_done') === undefined) out.push({ text: `Harlan's trail: ${webCount(g)}/${WEB_ENOUGH} neighbours have said what they remember (Nora, Artie, Caleb, Esther, Ida, Amara).`, hot: false });
  return out;
}

/** A timed Act II moment within `within` days (the Rail Pass won't sell a ticket over it). */
export function act2Timed(g: Game, within: number): string | null {
  const p = g.progress, d = g.clock.day;
  const v = p.days.voss_a2;
  if (v !== undefined && st(g, 'voss2') === undefined && d >= v - within && d <= v + 3) return 'the collector on the station platform';
  const w = p.days.walk;
  if (w !== undefined && st(g, 'rally') === undefined && w >= d && w - d <= within) return 'Pruitt\'s walk through the Town Square';
  return null;
}

/** A mailbox note the morning after a restoration milestone (neon, station, gazebo, museum). */
const restorationCard = (kind: 'neon' | 'station' | 'gazebo' | 'museum'): StoryLetter => ({
  id: `a2_p_${kind}`,
  ready: (g) => live(g) && g.progress.flags.has(`proj_${kind}`),
  read: (g) => { say(g, RESTORATION_LETTERS[kind](!buyersBarred(g))); },
});
const RESTORATION_CARDS: StoryLetter[] = (['neon', 'station', 'gazebo', 'museum'] as const).map(restorationCard);

export const ACT2_BEATS: Beat[] = [A2_DINER, A2_FREIGHT, A2_RALLY];
export const ACT2_LETTERS: StoryLetter[] = [VOSS2_CARD, WALK_CARD, ...RESTORATION_CARDS];

/* ================================================================== */
/* The town remembers                                                  */
/* ================================================================== */

remember(
  ...REMARKS.map((r) => ({ key: r.key, value: r.value, npc: r.npc, line: r.line })),
  { key: 'a2_freight', value: '1', log: LOG_FREIGHT },
  { key: 'a2_web_done', value: '1', log: LOG_WEB },
  { key: 'rally', value: 'strong', log: LOG_RALLY.strong },
  { key: 'rally', value: 'fair', log: LOG_RALLY.fair },
  { key: 'rally', value: 'thin', log: LOG_RALLY.thin },
  { key: 'rally', value: 'missed', log: LOG_RALLY.missed },
  { key: 'voss2', value: 'took', log: LOG_VOSS.took },
  { key: 'voss2', value: 'refused', log: LOG_VOSS.refused },
  { key: 'voss2', value: 'open', log: LOG_VOSS.open },
  { key: 'voss2', value: 'missed', log: LOG_VOSS.missed },
);
