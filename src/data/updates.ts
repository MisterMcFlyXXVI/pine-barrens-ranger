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
  id: '2026-12-high-and-low',
  kicker: 'HIGH GROUND & LOW · DEC 2026',
  notes: [
    'The Cranberry Glades and the Old Growth have hills now, like Radio Ridge. The Sulphur Springs sit on a rock shelf above the bog, with stone steps up and warm travertine ledges to hop down inside.',
    'Climb the old ladder up the Glades Rim for a view over the whole bog, or Grandfather Hemlock\'s roots up its knoll in the Old Growth. No rope needed for either.',
    'The sawmill and the mine foothills stand on benches above the woods, and there\'s a rockhouse overhang in the west where hunters have sheltered for a very long time.',
    'Deep Seam: an old manway ladder on Level 1 (the things down there can\'t climb) and gob slumps on Level 2 you can hop down but not climb back up.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
