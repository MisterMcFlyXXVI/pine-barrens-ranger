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
  id: '2027-06-county-audit',
  kicker: 'ACT II: THE COUNTY AUDIT',
  notes: [
    'Restoring the town is now a small-town mystery. A county notice reaches the mailbox early, and Mabel, Gideon and Barney talk it over at the diner.',
    'Barney hands you the Station Freight Book. Four townsfolk each hold a piece of Elias\'s story: talk to Agnes, Barney, Gideon and Ruth, and read your journal pages.',
    'A quiet-coin offer may come by letter. What you do with it is remembered by the woods and the town.',
    'Inspector Pruitt walks the town and asks what you have rebuilt. Your restorations decide how the rally goes, and the festival opens with your answer.',
    'Nothing is missed for good: moments you were away for close on their own and show on your Quest Log.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
