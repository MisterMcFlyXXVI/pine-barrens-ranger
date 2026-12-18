/**
 * Keeping the story honest about time:
 *  - `missedOvernight`: visitors who come for a few days, and moments with a date, close on
 *    their own if you weren't there (the story records it, and someone mentions it).
 *  - `storyThreads`: open threads with their deadlines, for the Journal's QUEST LOG.
 *  - `storyLeads`: the ones worth doing today, for NEXT STEPS.
 */
import type { Game } from './game';
import { setSt, st } from './story';
import { remember } from './storyBarks';
import { boardLeft } from './storyMain';
import { DAYS_PER_SEASON } from './clock';
import { act2Missed, act2Threads, act2Timed } from './storyAct2';

const SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];
/** "Fall 28" for an absolute day number. */
export function dateOf(day: number): string {
  return `${SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4]} ${((day - 1) % DAYS_PER_SEASON) + 1}`;
}

/** Overnight: things you weren't there for. Returns morning-summary lines. */
export function missedOvernight(g: Game): string[] {
  const p = g.progress, d = g.clock.day, out: string[] = [];
  const gone = (key: string, last: number | undefined) => last !== undefined && d > last && !st(g, key);
  if (gone('iron', p.days.carver !== undefined ? p.days.carver + 3 : undefined)) {
    setSt(g, 'iron', 'missed'); p.flags.add('carver_gone');
    out.push('The TV producer waited three days on the station platform for you, and left.');
  }
  if (gone('voss', p.days.voss !== undefined ? p.days.voss + 3 : undefined)) {
    setSt(g, 'voss', 'missed'); p.flags.add('voss_gone');
    out.push('The collector, Mr. Voss, left town without his photograph.');
  }
  if (gone('pruitt', p.days.pruitt2)) {
    setSt(g, 'pruitt', 'missed');
    out.push('Lloyd Pruitt waited on the platform all Saturday and rode back down with the mail truck.');
  }
  if (gone('rowan', p.days.rowan !== undefined ? p.days.rowan + 6 : undefined)) {
    setSt(g, 'rowan', 'alone'); p.flags.add('rowan_gone'); p.days.rowan_met = d;
    out.push('The new ranger, Reid, set up camp past the orchard without ever meeting you. Artie showed them around.');
  }
  if (p.days.tower_vote !== undefined && d > p.days.tower_vote && !p.flags.has('tower_decided')) {
    p.flags.add('tower_decided'); setSt(g, 'tower', 'built'); setSt(g, 'tower_missed', '1');
    out.push('The town voted on the tower last night without you. It passed. There will be a red light on the summit by fall.');
  }
  out.push(...act2Missed(g));
  return out;
}

remember(
  { key: 'iron', value: 'missed', npc: 'barnaby', line: 'That TV fella sat on my platform three days waiting on you. Drank all my coffee. Left. Can\'t say I\'m sorry.' },
  { key: 'iron', value: 'missed', log: { title: '*The TV Man', text: 'A TV producer came up the mountain to film the white one and waited three days for me on the platform. I never went. Maybe that was its own kind of answer.' } },
  { key: 'voss', value: 'missed', npc: 'agnes', line: 'A man in a very expensive coat asked me where to find you. I said I couldn\'t possibly say. I could. I didn\'t.' },
  { key: 'pruitt', value: 'missed', npc: 'mabel', line: 'That county man waited all Saturday on the platform. I sent Milo with a pie. He ate it alone. Poor thing.' },
  { key: 'rowan', value: 'alone', npc: 'rowan', line: 'You never came by the platform. That\'s okay. Artie showed me the trails. He says you\'re worth knowing anyway.' },
  { key: 'rowan', value: 'alone', log: { title: '*The New Ranger', text: 'Reid Ash set up camp past the orchard without ever meeting me. Artie showed them around. They asked after me anyway.' } },
  { key: 'tower_missed', value: '1', npc: 'agnes', line: 'You weren\'t at the vote, dear. The tower passed. I\'m not angry. I just thought you\'d want a say.' },
);

export interface Thread { text: string; hot: boolean }

/** Open story threads, soonest first. */
export function storyThreads(g: Game): Thread[] {
  const p = g.progress, d = g.clock.day, out: Thread[] = [];
  const until = (last: number, what: string) => ({ text: `${what} (until ${dateOf(last)}).`, hot: last - d <= 1 });
  if (p.days.carver !== undefined && !st(g, 'iron') && d >= p.days.carver) out.push(until(p.days.carver + 3, 'A TV producer is waiting on the station platform, 9 to 5'));
  if (p.days.voss !== undefined && !st(g, 'voss') && d >= p.days.voss) out.push(until(p.days.voss + 3, 'A collector is waiting on the station platform, 10 to 4'));
  if (p.days.pruitt2 !== undefined && !st(g, 'pruitt')) out.push({ text: `Lloyd Pruitt will be on the station platform on ${dateOf(p.days.pruitt2)}, from 9.`, hot: p.days.pruitt2 === d });
  if (p.days.rowan !== undefined && !st(g, 'rowan') && d >= p.days.rowan) out.push(until(p.days.rowan + 6, 'The new ranger is on the station platform'));
  const left = boardLeft(g);
  if (left !== null && left >= 0) out.push({ text: `The county board meets ${dateOf(d + left)}. Hold the Folklore Festival before then.`, hot: left <= 3 });
  const omen = st(g, 'omen');
  if (omen && p.days.omen !== undefined) {
    const where = { fire: 'the High Bald on Radio Ridge, around noon', buster: 'Pine Trail, in the morning', kids: 'the Glades boardwalk, at dusk' }[omen] ?? 'somewhere';
    out.push({ text: `Indrid's omen: ${where}, ${p.days.omen === d ? 'TODAY' : dateOf(p.days.omen)}.`, hot: p.days.omen === d });
  }
  if (p.days.tower_vote !== undefined && !p.flags.has('tower_decided')) out.push({ text: `The tower vote: the chapel, ${dateOf(p.days.tower_vote)} at 7 PM. Talk to people first.`, hot: p.days.tower_vote === d });
  out.push(...act2Threads(g));
  if (st(g, 'sheep') === 'once') {
    const ok = (p.days.sheep_salve ?? 0) + 3;
    out.push({ text: d >= ok ? 'The white one\'s leg needs one more treatment. Hold Bone-Knit Salve when you log it.' : `The white one's leg needs one more treatment, after ${dateOf(ok)}.`, hot: false });
  }
  if (g.keepsake('rusted_irons') && !st(g, 'irons_shown')) out.push({ text: p.flags.has('finale') ? 'Harlan\'s last irons are in your pack. Hold them and talk to Harlan.' : 'Harlan\'s last irons are in your pack. Hold them and talk to Nora.', hot: false });
  if (st(g, 'check312') === 'carried' && g.keepsake('check_312')) out.push({ text: 'Opa Walter\'s check 312 is in your pack. Hold it and talk to him.', hot: false });
  if (st(g, 'check312') === 'wait') out.push({ text: 'Opa Walter may be ready to climb the mine road with you, some dusk.', hot: false });
  return out.sort((a, b) => Number(b.hot) - Number(a.hot));
}

/** A timed story moment that falls within `within` days (the Rail Pass won't sell a ticket over one), or null. */
export function timedSoon(g: Game, within: number): string | null {
  const p = g.progress, d = g.clock.day;
  const near = (day: number | undefined) => day !== undefined && day - d <= within && day >= d;
  const open = (day: number | undefined, last: number | undefined) => day !== undefined && d >= day - within && last !== undefined && d <= last;
  if (p.days.carver !== undefined && !st(g, 'iron') && open(p.days.carver, p.days.carver + 3)) return 'the TV producer on the station platform';
  if (p.days.voss !== undefined && !st(g, 'voss') && open(p.days.voss, p.days.voss + 3)) return 'the collector on the station platform';
  if (p.days.pruitt2 !== undefined && !st(g, 'pruitt') && near(p.days.pruitt2)) return 'Lloyd Pruitt\'s visit';
  if (p.days.rowan !== undefined && !st(g, 'rowan') && open(p.days.rowan, p.days.rowan + 6)) return 'the new ranger waiting on the platform';
  const left = boardLeft(g);
  if (left !== null && left >= 0 && left <= within) return 'the county board meeting';
  const act2 = act2Timed(g, within);
  if (act2) return act2;
  if (st(g, 'omen') && near(p.days.omen)) return 'Indrid\'s omen';
  if (p.days.tower_vote !== undefined && !p.flags.has('tower_decided') && near(p.days.tower_vote)) return 'the tower vote';
  return null;
}

/** Threads worth doing today, for NEXT STEPS. */
export function storyLeads(g: Game): Array<{ text: string; hot: boolean }> {
  return storyThreads(g).slice(0, 2).map((t) => ({ text: `STORY: ${t.text}`, hot: t.hot }));
}
