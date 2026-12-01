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
  id: '2026-12-coke-fired',
  kicker: 'COKE-FIRED STEEL · DEC 2026',
  notes: [
    'Gideon\'s forge runs hotter now. The middle tier is COKE-FIRED STEEL, and it and Blue-Steel both need Calcined Coal.',
    'Build a BEEHIVE COKE OVEN on the Workbench HOME tab, like the brick ovens that lined the coal hollows. Three lumps of coal in, two of Calcined Coal out by morning.',
    'Coal comes from Gideon\'s counter and the slag heaps by the old mine. Once the Deep Seam is open, there\'s plenty more underground.',
    'Tools you\'ve already upgraded keep their tier. New Encyclopedia entry: Beehive Coke Ovens.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
