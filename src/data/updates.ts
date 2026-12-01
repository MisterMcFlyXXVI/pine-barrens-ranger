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
  id: '2026-12-forge-and-gear',
  kicker: 'GIDEON\'S FORGE, NEW TOOLS & SHORTCUTS · DEC 2026',
  notes: [
    'NEW TOOLS: a Felling Axe (stumps, logs and the trees in your yard) and a Pickaxe (rocks and stone) are waiting by your door. Your machete is now a Scythe: grass, brush, briars, and hay for the barn.',
    'GIDEON\'S FORGE: ask Gideon to Upgrade tools. Hand one in with coin and valley minerals and pick it up next morning: Wrought Iron, Tempered Steel, then Masterwork Blue-Steel. Bog Iron is on Gideon\'s counter and in the Glades\' rusty rocks; boulders and Radio Ridge outcrops hold the quartz and agate for the higher tiers.',
    'HOLD A with an upgraded Hoe or Watering Can to charge it and work a whole row, square or plot at once. Cans hold up to 120.',
    'SHORTCUTS: the old shortcut trails in the Pine Trail and the Old Growth are now blocked by heavy deadfall and boulders that need a reworked axe or pickaxe. There\'s no walking around them any more, and once cleared they stay open.',
    'GEAR: Dr. Okafor has camcorder lenses (Telephoto, Low-Light, the Master Naturalist Rig). Boots and fishing rods go up three tiers at the Outfitter and Barney\'s, and the Master Angler rod takes a lure.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
