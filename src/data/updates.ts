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
  id: '2027-04-gold-photo-hint',
  kicker: 'FINDING THE GOLD PHOTO',
  notes: [
    'The Flash Photo was easy to miss: it lives in the encounter\'s DOCUMENT button (third button), which starts out as Quick Sketch. You can swap it any time with KIT > DOCUMENT.',
    'Now, the first time Trust gets high enough for a Gold Photo and you have film, the game puts FLASH PHOTO in that slot for you and says so. Shoot before Trust reaches 100, when the encounter ends.',
    'The rubbed-tree camera clue has been redrawn, so the scraped bark no longer looks like a box on the trunk.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
