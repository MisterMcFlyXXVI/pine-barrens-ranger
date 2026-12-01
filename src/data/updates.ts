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
  id: '2026-12-homestead-expansion',
  kicker: 'THE HOMESTEAD EXPANSION · DEC 2026',
  notes: [
    'GARDEN ANYWHERE: hoe any open ground in the Cabin Yard to dig a bed. Beds right by the creek or pond are damp bog soil for Swamp Moss. A bed left empty for three nights goes back to grass. Your old garden and everything growing in it are just where you left them.',
    'SEASONS: every seed now has home seasons, shown on the packet and in the shop. Out of season a crop grows at half speed, but nothing ever dies.',
    'SPRINKLERS & FERTILIZER: craft a Basic or Rotary Sprinkler on the Workbench HOME tab to water beds every morning. Work in Rich Compost or Barn Manure for Silver and Gold odds, or Wood Ash to grow faster.',
    'FRUIT TREES & BERRIES: Golden Delicious, Pear and Peach saplings at the Outfitter, Pawpaw and American Persimmon from Opa Walter (wait for the first frost!). Blackberry and wild raspberry canes fruit every summer and slowly spread. Put a bench in a tree\'s shade.',
    'EGGS & ANIMALS: eggs are real food now, with four new stove recipes, and Ruth\'s hens all have names. Build a Small Barn from the HOME tab, then ask Ruth about a goat, and later a cow. Fork in hay, give them a scratch every day, and churn butter and press cheese from their milk.',
    'TOWN KEEPSAKES: bring Ruth five Gold ramps at the Ramp Feed, let Mabel taste a jar of Gold apple butter at the Stir-Off, and keep eight Sundays before Old Christmas. Each earns a keepsake that does something.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
