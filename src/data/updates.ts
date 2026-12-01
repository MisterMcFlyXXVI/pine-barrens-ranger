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
  id: '2026-12-ridge-climb',
  kicker: 'RADIO RIDGE RISES · DEC 2026',
  notes: [
    'Radio Ridge is a real mountain now: four terraces, from the Crossroads at the bottom up past two rock faces to the tower and the High Bald on the summit.',
    'Stone steps on the switchbacks and the old C&O grade cut go both ways. LEDGES and SCREE CHUTES only go down: walk off one and you hop, but there\'s no climbing back.',
    'New: the CLIMBING ROPE (Outfitter, or braid one on the Workbench). Clip it to the old pitons on the cliffs to climb up or rappel down: up Eagle Rock in the High Cliffs, to Hawk\'s Shelf, and between the terraces.',
    'Everything you need for the story is still on the trail. The ropes lead to the quiet places nobody else climbs to.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
