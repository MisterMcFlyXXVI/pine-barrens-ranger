/**
 * Live leads for the Field Manual page: the handful of things that are worth
 * doing right now, worked out from the save rather than remembered. Time-limited
 * things come first (the Sunday service, negatives waiting at the diner), then
 * whatever the player is already partway through.
 */
import type { Game } from './game';
import { SERVICE_END, SERVICE_START } from '../data/church';
import { PROJECTS } from '../data/restoration';
import { funded, lockedWhy, projectGold } from './restoration';
import { haveCount } from './materials';
import { oriSummary } from './orientation';
import { hunchLead } from './film';
import { venueNow } from './church';
import { MAP_NAMES } from '../data/maps';
import { MANUAL } from '../data/manual';
import { farmLead } from './farm';
import { forgeLead } from './forge';
import { railLead } from './rail';
import { storyLeads } from './storyThreads';
import { resonanceLead } from './resonance';

export interface Lead {
  text: string;
  /** Time-limited: worth doing today. */
  hot?: boolean;
}

export function leads(game: Game): Lead[] {
  const out: Lead[] = [];
  const p = game.progress, c = game.clock;
  const w = game.weatherNow();
  const wet = w === 'RAIN' || w === 'STORM';
  for (const l of storyLeads(game)) if (l.hot) out.push(l);

  // The service is the one thing with a clock on it.
  if (c.weekday === 'Sun' && p.days.service !== c.day && c.minutes < SERVICE_END) {
    // The chapel only shelters the service once the town has roofed it (Ledger P5).
    const roofed = funded(game, 'chapel');
    const venue = venueNow(game);
    const where = venue.where === 'chapel' ? 'in the chapel' : 'out in the churchyard';
    if (wet && !roofed) {
      out.push({ text: 'CHURCH: rained out. Reverend Garrett is at the diner until one.' });
    } else if (c.minutes < SERVICE_START) {
      out.push({ hot: true, text: venue.reason === 'graveside' ? 'CHURCH: a graveside service at 11, out in the yard, for the twelve.'
        : venue.reason ? 'CHURCH: service at 11 out in the churchyard today, weather willing.'
        : roofed ? 'CHURCH: service at 11 in the chapel, rain or shine. Reverend Garrett is up the tower with the bell rope.'
        : 'CHURCH: service at 11 in the old churchyard. Reverend Garrett is setting out chairs.' });
    } else {
      out.push({ hot: true, text: `CHURCH: the service is on now, ${where}.` });
    }
  }

  // Film: the darkroom is the reason to carry a camera, so say where it stands.
  const f = p.film;
  const frames = (n: number) => `${n} frame${n === 1 ? '' : 's'}`;
  if (f.strips > 0) {
    out.push({
      hot: true,
      text: `FILM: ${f.strips} developed strip${f.strips === 1 ? '' : 's'} waiting at the diner. Ask Dr. Okafor for the negatives.`,
    });
  } else if (f.exposed > 0) {
    out.push({ text: `FILM: ${frames(f.exposed)} exposed on you. Dr. Okafor develops them overnight at the diner.` });
  }

  if (p.spill) out.push({ hot: true, text: `YOUR PACK: still lying where you fell on the ${MAP_NAMES[p.spill.map]}. Go back for it.` });
  if (p.days.shaken === c.day) out.push({ text: 'SHAKEN: eat something warm or sit in the chapel to steady your hands.' });

  const hunch = hunchLead(game);
  if (hunch) out.push({ text: hunch });
  else if (game.inv.count('film_roll') > 0 && !p.flags.has('wild_shot')) {
    out.push({ text: 'FILM: you are carrying film. A glint at the edge of cover (tracks, a rubbed tree, a nest) makes a good frame: face it and press A.' });
  }

  const forge = forgeLead(game);
  if (forge) out.push(forge);
  const farm = farmLead(game);
  if (farm) out.push(farm);
  const rail = railLead(game);
  if (rail) out.push(rail);
  const resLead = resonanceLead(game);
  if (resLead) out.push(resLead);

  const ori = oriSummary(game);
  if (ori) out.push({ text: ori });

  // A project you could walk into the Historical Society and fund today.
  const ready = PROJECTS.find((proj) => !lockedWhy(game, proj) && !funded(game, proj.id)
    && game.gold >= projectGold(game, proj) && proj.mats.every(([it, n]) => haveCount(game, it) >= n));
  if (ready) out.push({ text: `LEDGER: you have what ${ready.title} needs. Fund it at the Historical Society.` });

  for (const l of storyLeads(game)) if (!l.hot && out.length < 3) out.push(l);
  return out.slice(0, 4);
}

/** New game: whatever is already open counts as seen, so the first toast is for something that actually changed. */
export function seedManual(game: Game): void {
  const f = game.progress.flags;
  for (const e of MANUAL) if (!e.show || e.show(game)) f.add(`manual_seen_${e.id}`);
  f.add('manual_seeded');
}

/**
 * A page of the Field Manual just became useful: say so once. A save that was
 * already past a page's `show` is seeded silently (no flood of toasts), except
 * for pages marked `announce`, which exist because they were added later.
 */
export function manualTick(game: Game): void {
  const f = game.progress.flags;
  const seeded = f.has('manual_seeded');
  const fresh: string[] = [];
  for (const e of MANUAL) {
    if (e.show && !e.show(game)) continue;
    const seen = `manual_seen_${e.id}`;
    if (f.has(seen)) continue;
    f.add(seen);
    if (!seeded && !e.announce) continue;
    f.add(`manual_new_${e.id}`);
    fresh.push(e.title);
  }
  f.add('manual_seeded');
  if (fresh.length) game.toast(`Field Manual updated: ${fresh.join(', ')}`);
}
