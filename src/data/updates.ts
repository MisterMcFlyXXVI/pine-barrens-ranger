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
  id: '2026-12-festival-games',
  kicker: 'FESTIVAL GAMES · DEC 2026',
  notes: [
    'Every festival now has a contest to play, once per festival day. Each one works with the keyboard or by tapping the screen.',
    'RAMP FEED (Spring 14): a 60-second Wild Ramp Hunt in the roped-off woods. Golden-leaf ramps count five; mind the poison ivy. Ruth\'s top prize is the Golden Ramp Trowel.',
    'APPLE BUTTER STIR-OFF (Fall 6): Kettle Rhythm. Stir on the beat and keep the fire in the green while Ruth and Mabel judge, for Gold apple butter and the Copper Ladle trophy.',
    'BUCKWHEAT FESTIVAL (Fall 24-25): show six things from your bag at the Grange Display (Agnes, Gideon and Mabel judge; everything comes home with you), and cast three times in Barney\'s Fishing Derby.',
    'FOLKLORE FESTIVAL: Dr. Clara\'s Track & Call Quiz. Name five creatures from silhouettes, signs and field-tape calls to win Rare Variant Lures.',
    'OLD CHRISTMAS (Winter 6): ring the carol back to Reverend Garrett on the hand bells, in the chapel once it has a roof. Ring every note right for the Pewter Hand Bell.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
