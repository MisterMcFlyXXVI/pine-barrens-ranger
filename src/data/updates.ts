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
  id: '2026-12-back-drift',
  kicker: 'THE BACK DRIFT · DEC 2026',
  notes: [
    'The rusted gate at the old No. 3 entrance in the Old Growth finally means something. It\'s still caved in, and nobody gets down that way.',
    'But once the Deep Seam is open, there\'s a way UP: on Level 1, west of the first room off the north heading, an old manway climbs to daylight and lets you squeeze out past the fallen gate into the hemlocks.',
    'It only goes one way. The way in is always the Lamp House above town, and the In-and-Out Board is still there for any checks in your pocket.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
