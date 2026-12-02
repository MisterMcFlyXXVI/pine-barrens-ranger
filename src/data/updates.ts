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
  id: '2026-12-valley-secrets',
  kicker: 'SECRETS OF THE VALLEY · DEC 2026',
  notes: [
    'Pine Holler keeps fourteen secrets now: five hidden things to wear, four lost letters, and five little rituals and stashes, from the end of the town tracks to the top of Radio Ridge.',
    'New Journal page: LOST LETTERS & SECRETS lists them all, gives a hint for each one you haven\'t found, and lets you reread the letters. Some letters are worth showing to the right person in town.',
    'Each hidden wearable has a small perk (and townsfolk will have opinions about at least two of them).',
    'Heads up: working outdoors in the rain now costs one extra energy per swing, unless you\'re dressed for it.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
