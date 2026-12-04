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
  id: '2027-03-drive-up-fix',
  kicker: 'THE DRIVE UP',
  notes: [
    'The road no longer goes dark behind Barney\'s questions on the drive up: the whole conversation plays over the moving windshield, and the red eyes in the headlights come after his last word.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
