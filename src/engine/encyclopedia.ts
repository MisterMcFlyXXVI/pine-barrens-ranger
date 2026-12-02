/**
 * The Hollow Encyclopedia at work (data: src/data/encyclopedia.ts, UI: src/ui/encyclopedia.ts).
 * Entries unlock the first time you meet their subject: checked twice a second from the
 * campaign tick, saved in `progress.encyclopedia`. A save that already qualifies for some
 * entries gets them silently the first time (flag `ency_seeded`); after that each new
 * unlock says "Encyclopedia updated: <title>".
 */
import { isRegional } from '../data/regional';
import type { Game } from './game';
import { ENCYCLOPEDIA, type EncEntry, type Unlock, type EncTab } from '../data/encyclopedia';
import { eventNow } from './calendar';

function holds(game: Game, id: string): boolean {
  if (game.inv.count(id) + game.storage.count(id) + game.cellar.count(id) + game.pantry.count(id) + (game.rail.kit?.satchel[id] ?? 0) > 0) return true;
  const d = game.progress.digs;
  return d.artifacts.includes(id) || d.minerals.includes(id) || d.shipped.includes(id) || d.crafted.includes(id);
}

function met(game: Game, u: Unlock): boolean {
  const p = game.progress;
  if ('any' in u) return u.any.some((x) => met(game, x));
  if ('dex' in u) { const e = isRegional(u.dex) ? game.rail.dex[u.dex] : game.dex[u.dex]; return !!e && (e.seen || e.logged); }
  if ('items' in u) return u.items.some((id) => holds(game, id));
  if ('event' in u) return p.days[`event_${u.event}`] !== undefined || (eventNow(game)?.id === u.event && game.cur.id === 'PINE_HOLLOW_TOWN');
  if ('visit' in u) return p.visited.has(u.visit) || game.cur.id === u.visit;
  if ('flag' in u) return p.flags.has(u.flag);
  if ('service' in u) return p.sermons.length > 0 || p.days.service !== undefined;
  if ('churchDay' in u) {
    const c = game.clock;
    const today = u.churchDay === 'decoration' ? c.season === 'Spring' && c.dayOfSeason === 21 : c.season === 'Summer' && c.dayOfSeason === 14;
    return today && p.days.service === c.day;
  }
  if ('placed' in u) return game.getMap('CABIN_YARD').countPlaced(u.placed) > 0;
  return false;
}

export const isUnlocked = (game: Game, e: EncEntry): boolean => game.progress.encyclopedia.has(e.id);

/** Twice a second: unlock anything newly met. */
export function encyclopediaTick(game: Game): void {
  const have = game.progress.encyclopedia;
  const fresh: EncEntry[] = [];
  for (const e of ENCYCLOPEDIA) if (!have.has(e.id) && met(game, e.when)) { have.add(e.id); fresh.push(e); }
  const f = game.progress.flags;
  if (!f.has('ency_seeded')) {
    f.add('ency_seeded');
    if (fresh.length) game.toast(`The Hollow Encyclopedia is in your Journal: ${fresh.length} ${fresh.length === 1 ? 'entry' : 'entries'} already discovered.`);
    return;
  }
  if (!fresh.length) return;
  game.toast(fresh.length === 1 ? `Encyclopedia updated: ${fresh[0].title}` : `Encyclopedia updated: ${fresh[0].title} and ${fresh.length - 1} more`);
}

export function counts(game: Game, tab?: EncTab): { got: number; all: number } {
  const list = tab ? ENCYCLOPEDIA.filter((e) => e.tab === tab) : ENCYCLOPEDIA;
  return { got: list.filter((e) => game.progress.encyclopedia.has(e.id)).length, all: list.length };
}

export const unread = (game: Game, e: EncEntry): boolean => game.progress.encyclopedia.has(e.id) && !game.progress.flags.has(`enc_read_${e.id}`);
