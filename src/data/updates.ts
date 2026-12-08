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
  id: '2027-03-curator-desk',
  kicker: 'SPLIT STACKS & THE CURATOR\'S DESK',
  notes: [
    'You can now part with just some of a stack. In the Shipping Bin, at Gideon\'s counter, in the Storage Crate, Root Cellar and Pantry, and in your bag, press V or tap SPLIT.',
    'A slider opens at half the stack: slide it, use - and +, or the arrow keys, then press A to ship, sell, move or take back that many. The coins it fetches add up as you slide.',
    'Splitting in your bag puts the new stack in your hand, ready to set down in any empty slot.',
    'Agnes now has something to say about every piece you give the Historical Society: each of the 37 specimens, every artifact and every mineral, and a welcome for the very first. Milestone awards follow her words instead of cutting them off.',
    'Seeds, crops, forage and baits no longer name the cryptids they draw. They give a hint instead, and once a creature\'s favourite bait is in your Dex, the item says so.',
    'The Porch Workbench has a new ORDER SEEDS choice. Mail-order seeds now come on the morning mail truck: a parcel waits on your porch when you wake. Not home in bed that night? Gideon signs for it and brings it by.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
