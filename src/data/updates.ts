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
  id: '2027-03-split-stacks',
  kicker: 'SPLIT STACKS',
  notes: [
    'You can now part with just some of a stack. In the Shipping Bin, at Gideon\'s counter, in the Storage Crate, Root Cellar and Pantry, and in your bag, press V or tap SPLIT.',
    'A slider opens at half the stack: slide it, use - and +, or the arrow keys, then press A to ship, sell, move or take back that many. The coins it fetches add up as you slide.',
    'Splitting in your bag puts the new stack in your hand, ready to set down in any empty slot.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
