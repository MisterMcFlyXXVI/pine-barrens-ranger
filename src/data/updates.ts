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
  id: '2026-12-homestead-artisans',
  kicker: 'MACHINES, NEW ROOMS & A HOME DARKROOM · DEC 2026',
  notes: [
    'FIVE MACHINES from the Workbench HOME tab: the apple butter kettle, the cider press, the sorghum mill, the canning rack and the copper still (strictly for lantern fuel). Set them in the yard or the new Artisan Shed and come back in a day or three. Sorghum seeds are at the Outfitter.',
    'TREE TAPS: sugar maples, sweet birches and pitch pines give sap, birch water and resin every few days.',
    'BUILD ONTO THE CABIN (HOME tab, Gideon works overnight): the ARTISAN SHED, a FULL KITCHEN with a six-lid range, four-ingredient meals and a pantry, a SIDE STUDY with a keepsake shelf and a darkroom, and a ROOT CELLAR whose racks age cider, apple butter, syrup and lantern fuel up to Gold.',
    'THE HOME DARKROOM: once Clara has shown you how, develop your film overnight in your own study. She still reads the negatives best.',
    'Also new: RANGER SKILLS and professions, Silver and Gold goods, dangerous cryptids and the FIELD RISK setting, and a hollow full of new sounds, visitors and small surprises.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
