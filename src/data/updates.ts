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
  kicker: 'TOOLS WITH SOME SHAPE TO THEM · DEC 2026',
  notes: [
    'Every tool has been redrawn so it reads at a glance on the hotbar, and so does every tier Gideon reworks it to. Tin is pale and plain, wrought iron is dark with rust freckles, coke-fired steel is bright with a copper fitting, and blue-steel carries a moonlit edge and a chip of quartz in the butt.',
    'The PICKAXE is a handle with two opposed spikes now, instead of a curved head that read as a scythe. The AXE has a real wedge, the HOE a flat blade set across its handle, and the WATERING CAN a body, an arched handle, a long spout and a rose at the end of it.',
    'The Machete line is drawn for what Gideon calls it: a long-handled SCYTHE with a swept blade at the Rusty and Wrought-Iron tiers, then a hooked BRUSH HOOK — copper-banded, with a chip of quartz in the butt — at Coke-Fired and Blue-Steel.',
    "Your bag names the tool by the tier you're actually carrying, and Gideon's forge shows the next tier's shape before you hand the tool over.",
    "Barney's rods get their own progression: a plain cane pole without a reel, then split-cane, then a brass reel, then the Master Angler with a spinner clipped on.",
    'The bow and rifle got the same pass: a drawn stave and string for the bow, and a scoped breech, wooden stock and long barrel for the Deer Rifle.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
