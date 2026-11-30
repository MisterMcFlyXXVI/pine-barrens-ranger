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
  /** Cryptid ids shown in the preview strip. */
  preview: string[];
}

export const UPDATE: GameUpdate = {
  id: '2026-11-cryptid-art-complete',
  kicker: 'CRYPTID FIELD GUIDE UPDATE · NOV 2026',
  notes: [
    'All 37 cryptids are now redrawn with bolder silhouettes, clearer faces and four idle frames each.',
    'The last five: Slide-Rock Bolter, Skunk Ape, Grafton Monster, Sasquatch (Elder) and The Weaver.',
    'Every redrawn cryptid has fresh albino and static-charged variants.',
    'Same 16-colour palette, 24×24 sprites and procedural art — no external images.',
  ],
  preview: ['bolter', 'skunk_ape', 'grafton', 'sasquatch', 'weaver'],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
