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
  id: '2026-12-field-notes',
  kicker: 'FIELD NOTES & FIRST WEEK · DEC 2026',
  notes: [
    'The Photo Album can save a print now. Open any print and press F, or tap SAVE THIS PRINT: the framed photograph, its stamp and its field note go to your files as a picture, or straight to your phone\'s share sheet. Every print is its own photograph, so every one is worth keeping.',
    "The Gazette's rumor column carries FIELD NOTES most mornings now: which part of the valley something unlogged has been working, at what hour, and in what weather. No names. A lens would settle it.",
    'A new FIRST WEEK page in the Journal (D) sets out the opening eight jobs -- sleep, till a bed, plant a lure crop, meet someone, log a creature, donate a specimen, get a roll developed, have Gideon rework a tool -- and ticks them off from what your save already knows. It retires once the week is done; NEXT STEPS still takes over after that.',
    'And every few days, on the right map at the right hour, something crosses the country ahead of you: a shape over the treeline, a pair of pale legs in the gap, eyes at the orchard edge. It is not a clue and you cannot photograph it. Stand still and watch it go.',
    'Under the hood the game now loads its content in pieces (the encyclopedia, the cryptid art, the Deep Seam) so browsers can cache them separately instead of re-downloading one big file.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
