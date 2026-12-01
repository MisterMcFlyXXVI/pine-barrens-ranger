/**
 * Live leads for the Field Manual page: the handful of things that are worth
 * doing right now, worked out from the save rather than remembered. Time-limited
 * things come first (the Sunday service, negatives waiting at the diner), then
 * whatever the player is already partway through.
 */
import type { Game } from './game';
import { SERVICE_END, SERVICE_START } from '../data/church';
import { PROJECTS } from '../data/restoration';
import { funded, projectGold } from './restoration';
import { haveCount } from './materials';
import { oriSummary } from './orientation';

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

  // The service is the one thing with a clock on it.
  if (c.weekday === 'Sun' && p.days.service !== c.day && c.minutes < SERVICE_END) {
    // The chapel only shelters the service once the town has roofed it (Ledger P5).
    const roofed = funded(game, 'chapel');
    const where = roofed ? 'in the chapel' : 'in the old churchyard';
    if (wet && !roofed) {
      out.push({ text: 'CHURCH: rained out. Reverend Garrett is at the diner until one.' });
    } else if (c.minutes < SERVICE_START) {
      out.push({ hot: true, text: roofed
        ? 'CHURCH: service at 11 in the chapel, rain or shine. Reverend Garrett is up the tower with the bell rope.'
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

  const ori = oriSummary(game);
  if (ori) out.push({ text: ori });

  // A project you could walk into the Historical Society and fund today.
  const ready = PROJECTS.find((proj) => proj.id !== 'mine' && !funded(game, proj.id)
    && game.gold >= projectGold(game, proj) && proj.mats.every(([it, n]) => haveCount(game, it) >= n));
  if (ready) out.push({ text: `LEDGER: you have what ${ready.title} needs. Fund it at the Historical Society.` });

  return out.slice(0, 3);
}
