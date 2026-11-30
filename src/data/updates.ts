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
  id: '2026-11-cryptid-art',
  kicker: 'CRYPTID FIELD GUIDE UPDATE · NOV 2026',
  notes: [
    '32 of 37 cryptids redrawn with bolder silhouettes, clearer faces and four idle frames each.',
    'Every redrawn cryptid has fresh albino and static-charged variants.',
    "The Fresno Nightcrawler and Will-o'-the-Wisp were rebuilt from the folklore.",
    'Next: the last five cryptids, including Sasquatch and The Weaver.',
  ],
  preview: ['jackalope', 'mothman', 'nightcrawler', 'wisp'],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
