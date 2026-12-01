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
  id: '2026-12-digs-and-the-year-end',
  kicker: 'DIG SPOTS, GEODES & GIDEON\'S YEAR-END · DEC 2026',
  notes: [
    'DIG SPOTS: little tufts of turned earth with worm-curls turn up across the valley every morning, more after rain and in the spring thaw. With your hoe on you, press A to dig: clay, old coins, torn almanac pages, geodes, and pieces of the valley\'s past.',
    'GEODES: Gideon cracks river geodes, coal-seam geodes and quartz nodules at his forge for 25g apiece (ask him). At Field Craft 7 you can crack them yourself. Twelve minerals to find inside.',
    'Two new wings at the Historical Society: VALLEY ARTIFACTS and HOLLOW MINERALS, twelve cases each, with rewards from Agnes at 4, 8 and 12.',
    'Your RANGER\'S RECORD now tracks HOLLOW COMPLETION across five parts of the game, and shows the next closest things to finish.',
    'At the end of every Winter, Gideon walks up to your porch with his notebook and scores your year. Earn up to four iron-oak stars for the plaque over your mantel. Four stars earns his Masterwork Forge Lantern.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
