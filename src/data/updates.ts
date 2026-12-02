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
  id: '2026-12-tool-shapes',
  kicker: 'TOOLS & HIGH GROUND · DEC 2026',
  notes: [
    'The Cranberry Glades and the Old Growth have hills now, like Radio Ridge. The Sulphur Springs sit on a rock shelf above the bog, with stone steps up and warm travertine ledges to hop down inside.',
    "Climb the old ladder up the Glades Rim for a view over the whole bog, or Grandfather Hemlock's roots up its knoll in the Old Growth. No rope needed for either.",
    "The sawmill and the mine foothills stand on benches above the woods, and there's a rockhouse overhang in the west where hunters have sheltered for a very long time.",
    "Deep Seam: an old manway ladder on Level 1 (the things down there can't climb) and gob slumps on Level 2 you can hop down but not climb back up.",
    'Every tool has been redrawn, with a look for each tier Gideon reworks it to: pale tin, dark wrought iron with rust freckles, bright coke-fired steel with a copper fitting, then blue-steel with a moonlit edge and a chip of quartz in the butt.',
    'The PICKAXE has two opposed spikes now instead of a curved head that read as a scythe, the AXE a real wedge, the HOE a flat blade set across its handle, and the WATERING CAN a body, an arched handle, a long spout and a rose at the end of it.',
    "The Machete line is drawn for what Gideon calls it: a long-handled SCYTHE with a swept blade at Rusty and Wrought-Iron, then a copper-banded BRUSH HOOK at Coke-Fired and Blue-Steel. Your bag names the tier you're carrying and the forge shows the next tier's shape before you hand the tool over; Barney's rods run from a plain cane pole to the Master Angler, and the bow and Deer Rifle got the same pass.",
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
