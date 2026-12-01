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
  id: '2026-12-chapel-nave-wild-hunches',
  kicker: 'THE CHAPEL NAVE, WILD HUNCHES & THE LEDGER LIST · DEC 2026',
  notes: [
    'THE CHAPEL IS OPEN. Fund the Chapel Roof & Bell and you can walk right in: pews, a lectern, a hymn board, the bell rope by the door, a brass plaque, and the memorial stone for the ones who were never brought up. Pull the rope up to four times a day. Sit in a pew to rest, or to wait out the rain.',
    'The Sunday service now meets indoors in any weather once the roof is on. Outdoors only for a reason: a graveside service for the twelve after the Deep Seam is sealed, Decoration Day (Spring 21), and Homecoming (Summer 14).',
    'WILD FRAMES have four looks now (tracks, a rubbed tree, a flattened nest, creek prints) and each frame carries a hunch. Log the animal later and the hunch pays off with a free roll of film.',
    'NEXT STEPS nudges you when you carry film but have never shot a wild frame, and counts new Field Manual pages. A toast tells you when a new page opens.',
    'The Restoration Ledger can add a project\'s missing materials to your Materials List, and NEXT STEPS flags projects you can fund right now.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
