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
  id: '2027-03-ranger-post',
  kicker: 'THE RANGER\'S POST',
  notes: [
    'The character creation screen now asks "Who\'s taking the Ranger\'s post?" instead of the old fire-watch wording.',
    'The heading is measured before it is drawn, so it stays on one line on the narrowest screens rather than running into the panel edge.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
