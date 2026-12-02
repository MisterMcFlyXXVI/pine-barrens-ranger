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
  id: '2026-12-sell-and-rain',
  kicker: 'SELLING & RAINY DAYS · DEC 2026',
  notes: [
    'The Shipping Bin opens now: press A on it, then tap anything in your bag to put the whole stack in. Changed your mind? Take it back out any time before bed. Payment still arrives at dawn.',
    'Gideon buys too. Choose SELL at his counter and he pays on the spot, at the same price; anything you sold him today you can buy back for what he paid.',
    'Rain waters the whole garden whenever it falls, even beds you till or plant while it\'s raining, and rain that starts in the evening.',
    'Fixes: Buster really does run home when you find him, the fishing messages no longer get cut off, and some old signs and lines that still talked about the Machete now say Scythe.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
