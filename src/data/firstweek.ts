/**
 * The first-week card: eight things that turn a brand-new save into a working
 * ranger's routine. Every step reads state the save already keeps (no new save
 * fields, no extra bookkeeping), so old saves and new ones behave alike. The
 * Journal shows the page until it is finished, then it retires.
 */
import type { Game } from '../engine/game';

export interface WeekStep {
  id: string;
  /** Short uppercase row label, in the Journal's voice. */
  title: string;
  /** One line of plain direction, shown under the next unfinished step. */
  hint: string;
  done: (g: Game) => boolean;
}

const yardPlots = (g: Game) => g.maps.get('CABIN_YARD')?.plots ?? [];

export const WEEK_STEPS: readonly WeekStep[] = [
  {
    id: 'sleep', title: 'SLEEP IN THE CABIN',
    hint: 'The bed by the stove ends the day, saves your game and waters the garden.',
    done: (g) => g.clock.day > 1,
  },
  {
    id: 'till', title: 'TILL A GARDEN BED',
    hint: 'Hoe the open ground in the yard, or the old plots behind the cabin.',
    done: (g) => yardPlots(g).some((p) => p.tilled),
  },
  {
    id: 'plant', title: 'PLANT A LURE CROP',
    hint: 'Clover and catnip are what the shy things come for. Buy seed at the Outfitter.',
    done: (g) => yardPlots(g).some((p) => p.crop !== null),
  },
  {
    id: 'talk', title: 'MEET SOMEONE IN TOWN',
    hint: 'Mabel keeps the Whistle-Stop, Gideon the Outfitter, Agnes the museum.',
    done: (g) => Object.values(g.progress.friends).some((f) => f.talk > 0),
  },
  {
    id: 'log', title: 'LOG YOUR FIRST CRYPTID',
    hint: 'Follow a clue in the wilds and bring its Trust to 100% in the camcorder.',
    done: (g) => Object.values(g.dex).some((e) => e.logged),
  },
  {
    id: 'donate', title: 'DONATE A SPECIMEN',
    hint: 'Agnes fills a glass case at the Historical Society for every specimen.',
    done: (g) => g.progress.donated.size > 0,
  },
  {
    id: 'film', title: 'GET A ROLL DEVELOPED',
    hint: 'Clara develops exposed film overnight in the darkroom over the diner.',
    done: (g) => g.progress.film.developed > 0,
  },
  {
    id: 'forge', title: 'HAVE GIDEON REWORK A TOOL',
    hint: 'Hand him a tool at the forge and pick it up the next morning. Tools do not hurry.',
    done: (g) => (['hoe', 'can', 'axe', 'pick', 'machete'] as const).some((line) => (g.progress.tools[line] ?? 0) >= 1),
  },
];

export function weekDone(g: Game): number {
  return WEEK_STEPS.reduce((n, s) => n + (s.done(g) ? 1 : 0), 0);
}

export function weekComplete(g: Game): boolean {
  return weekDone(g) === WEEK_STEPS.length;
}
