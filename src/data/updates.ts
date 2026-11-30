/**
 * Release notes for the "What's new" notice (src/ui/updateNotice.ts).
 *
 * Bump `id` in the same commit as any release that should announce itself:
 * the notice is remembered per id in localStorage, so a new id shows it once
 * on the next launch. Leave it unchanged for a build with no player-facing
 * changes, and the note stays quiet.
 */
export interface GameUpdate {
  id: string;
  kicker: string;
  notes: string[];
  /** Cryptid ids for the optional sprite strip; leave out for a non-art update. */
  preview?: string[];
}

export const UPDATE: GameUpdate = {
  id: '2026-11-town-film-and-faith',
  kicker: 'THE TOWN, FILM & THE CIRCUIT RIDER · NOV 2026',
  notes: [
    'The town has grown up a little: six distinct houses and paint jobs, porches and dormers, telegraph poles and slack wires, a hydrant, coal bins, and a chapel on the hill with a churchyard and five stories in the stones.',
    'The town changes with the seasons: wreaths and coloured lights in the candle season, pumpkins in the fall, snow on the roofs, and repainted storefronts when a grant comes through.',
    'Something watches from the alley mouths and the churchyard after dark, and something heavy crosses the lanes before dawn. Look for the eyes. Look for the prints.',
    'Flash photos now leave exposed frames. Dr. Okafor develops film in her darkroom over the diner: drop a roll off, collect the negatives the next morning — free, because the university pays for the chemicals.',
    'Every developed strip is a lead. Clara reads the background of your frames and names a cryptid that walks that ground, its hours, and the bait it wants. The first frame you ever shoot tells you where to take the film.',
    'The General Store and the Diner both mention the darkroom, and Clara always has a FILM line. No chance discovery required.',
    'Reverend Amos Garrett rides the Elk circuit and preaches in the old churchyard on Sundays at 11, weather willing — a tall, thin old man in a wide black hat, with a beard he has clearly been growing since the last revival.',
    'Sit through a service for a sermon, a hymn of your choosing, and a Sabbath calm that steadies your nerve with cryptids for the rest of the day. Rain cancels; he takes dinner at the Whistle-Stop instead.',
    'New in the Journal: a FIELD MANUAL (H) that puts every system in plain words — film, wild clues, trust, the town, the service, restoration, weather — and a NEXT STEPS page that says what is worth doing right now. Nothing important lives only in a toast that already faded.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
