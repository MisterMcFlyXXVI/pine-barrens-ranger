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
  id: '2027-06-new-names',
  kicker: 'NEW FIRST NAMES, AND ACT II: THE COUNTY AUDIT',
  notes: [
    'Much of the town has new first names. Agnes is Nora, Barney is Artie, Mabel is Ida, Gideon is Caleb, Clara is Amara, Pippa is Tessa, Sam is Leo, Ruth is Esther, Toby is Milo and Rowan is Reid.',
    'Elias is now Harlan Vance, Harlan Pruitt is Lloyd, Anton Voss is Victor, Dana Marsh is Tessa and Sterling Pike is Everett. Last names, roles and your save are unchanged.',
    'Act II is a small-town mystery. A county notice reaches the mailbox early, and the diner talks it over. Artie brings out the Station Freight Book.',
    'Four neighbours each hold a piece of Harlan\'s story. A quiet-coin offer may come by letter, and the woods remember what you do with it.',
    'Inspector Pruitt walks the town and asks what you have rebuilt. Your restorations decide how the rally goes, and the festival opens with your answer.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
