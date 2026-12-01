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
  id: '2026-12-hollow-encyclopedia',
  kicker: 'THE HOLLOW ENCYCLOPEDIA · DEC 2026',
  notes: [
    'A new page in your Journal: the HOLLOW ENCYCLOPEDIA, 107 entries on the real history and culture behind the game.',
    'Where every legend comes from (from the Herrick brothers\' jackalope to Point Pleasant\'s Mothman), the foods (pepperoni rolls, ramps, stack cake, springerle), the old feast days, the Quiet Zone and the Cranberry Glades, the artifacts and minerals you dig up, and the plants, fish and hymns of the hollow.',
    'Every entry starts locked and opens the first time you meet it: spot the creature, eat or cook the dish, go to the gathering, catch the fish. Anything you have already found is unlocked for you.',
    'Playing sideways on a phone or tablet? The touch controls now sit in grips on either side of the screen, so the D-pad, buttons and page pills never cover a menu, a conversation or the viewfinder.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
