/**
 * The three keepsakes the town hands out at its gatherings, earned by what
 * you've done rather than a contest: Ruth's Golden Ramp Trowel (Ramp Feed, five
 * Gold ramps), Mabel's Copper Ladle (Apple Butter Stir-Off, a jar of Gold apple
 * butter), Reverend Garrett's Pewter Hand Bell (Old Christmas, eight Sundays).
 * Offered as extra choices at the event stall (calendar.ts `eventStallAt`).
 */
import type { Game } from './game';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { TROWEL_RAMPS, BELL_SERVICES } from '../data/townPrizes';

type Choice = { label: string; fn: () => void };

/** How many of an item you carry at a given quality. */
function goldCount(game: Game, id: string): number {
  return game.inv.slots.reduce((a, s) => a + (s && s.id === id && (s.q ?? 0) === 2 ? s.n : 0), 0);
}

/** Take Gold-quality items out of the bag. */
function takeGold(game: Game, id: string, n: number): void {
  for (let i = game.inv.slots.length - 1; i >= 0 && n > 0; i--) {
    const s = game.inv.slots[i];
    if (s && s.id === id && (s.q ?? 0) === 2) { const k = Math.min(n, s.n); game.inv.removeAt(i, k); n -= k; }
  }
}

function award(game: Game, id: string, pages: string[]): void {
  const left = game.inv.add(id, 1);
  if (left) game.storage.add(id, left);
  sfx.fanfare();
  game.openOverlay(new Dialog(pages));
}

/** Extra stall choices for today's gathering. */
export function prizeChoices(game: Game, eventId: string): Choice[] {
  const out: Choice[] = [];
  if (eventId === 'ramp_feed' && !game.keepsake('golden_trowel')) {
    const have = goldCount(game, 'wild_onion');
    out.push({ label: 'Show Ruth your ramps', fn: () => {
      if (have < TROWEL_RAMPS) {
        sfx.blip();
        game.openOverlay(new Dialog([
          'RUTH: "Every spring I give the Golden Trowel to whoever brings me the best ramps of the year. Not the most. The best."',
          `RUTH: "Bring me ${TROWEL_RAMPS} Gold ones, firm and purple at the neck, and it's yours. ${have ? `You've got ${have} on you. Getting there.` : 'Look on the shady north slopes, early in the morning.'}"`,
        ]));
        return;
      }
      takeGold(game, 'wild_onion', TROWEL_RAMPS);
      award(game, 'golden_trowel', [
        `Ruth turns your ${TROWEL_RAMPS} ramps over one at a time, sniffs one, and nods at the skillet crew.`,
        'RUTH: "Now that\'s a ramp. Earl would have wanted to know where you found them, and you\'d have been right not to tell him." She presses a brass trowel into your hand.',
        '(GOLDEN RAMP TROWEL: wild ramps you forage now come up two at a time. Your ramps go in the skillet for the feed.)',
      ]);
    } });
  }
  if (eventId === 'apple_butter' && !game.keepsake('copper_ladle')) {
    const have = goldCount(game, 'apple_butter');
    out.push({ label: 'Let Mabel taste yours', fn: () => {
      if (!have) {
        sfx.blip();
        game.openOverlay(new Dialog([
          'MABEL: "The Copper Ladle goes to whoever brings me a jar that\'s better than mine. Nobody has, the last few years."',
          'MABEL: "Make it in your own kettle. Bring me a Gold jar: dark all the way through, not a speck scorched. A good cellar helps."',
        ]));
        return;
      }
      takeGold(game, 'apple_butter', 1);
      award(game, 'copper_ladle', [
        'Mabel opens your jar, takes a spoonful, and closes her eyes. Ruth takes a spoonful. Nobody says anything for a while.',
        'MABEL: "...It\'s better than mine. Don\'t you tell a soul." She takes the long copper ladle down off the kettle and scratches your name on the handle with a nail.',
        '(COPPER LADLE: your apple butter kettle makes one more jar a batch. Mabel keeps your jar for the diner.)',
      ]);
    } });
  }
  if (eventId === 'old_christmas' && !game.keepsake('pewter_bell')) {
    const heard = game.progress.sermons.length;
    out.push({ label: 'Speak with the Reverend', fn: () => {
      if (heard < BELL_SERVICES) {
        sfx.blip();
        game.openOverlay(new Dialog([
          'Reverend Garrett has ridden in for Old Christmas, snow on his hat brim, a cup of cider in each hand. He gives you one.',
          `REVEREND GARRETT: "Good to see you here. Come and sit with us of a Sunday, when you can. ${heard ? `You've kept ${heard} with us so far.` : 'Eleven o\'clock, by the chapel.'} It does a body good to be counted."`,
        ]));
        return;
      }
      award(game, 'pewter_bell', [
        'Reverend Garrett finds you by the gazebo and takes a small pewter hand bell out of his coat, worn smooth at the handle.',
        `REVEREND GARRETT: "You've sat with us ${heard} Sundays now. You've been counted among us, and I mean to say so. This rang in my first church, in a valley a lot like this one. Ring it when you need the quiet."`,
        '(PEWTER HAND BELL: ring the chapel bell rope and the calm of the service settles on you for the day.)',
      ]);
    } });
  }
  return out;
}
