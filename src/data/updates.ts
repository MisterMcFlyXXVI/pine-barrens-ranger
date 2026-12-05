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
  id: '2027-03-town-rumors',
  kicker: 'TOWN TALK',
  notes: [
    'Townsfolk tell their sightings in their own words now: Agnes digs them out of old clippings, Buster stiffens on the trail for Barney, Mabel\'s crate gets raided, Walter meets things while picking herbs.',
    'Not everyone has news every day. A few folks will on any given morning, and a chat is just a chat the rest of the time.',
    'Strangers only whisper the where and when. At 2 hearts, or right after a gift they like, people tell you the whole story, bait and all, and your Cryptid-Dex jots it down for you.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
