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
  id: '2026-12-living-world',
  kicker: 'THE LIVING WORLD',
  notes: [
    'Every corner of the valley got a closer look. Town pavers come in worn and patched bricks, damp round the fountain; dirt roads have wagon ruts, loose pebbles and grass creeping in at the edges; boardwalks and bridges show their grain, nails, moss and sunken boards; the rail line has real ties and ballast; cliffs and scree on the Ridge and the Barrens show strata and lichen; and coal faces underground glint and seep.',
    'New trees: towering white pines and old-growth hemlocks, big spreading oaks, tall red spruce and young saplings of each, plus trees that lean and knot, with roots at their feet, petals under the orchard in spring and windfall apples, acorns and cones in the fall. The old stone walls vary block by block, with moss on the caps, ferns along the base and rubble where they have fallen in.',
    'More life about: fish jump in the creeks and the bay, songbirds perch on fences and walls and scatter when you come close, gulls sit the old pier pilings, squirrels and chipmunks bolt up the trunks, hares freeze and bound off across the Barrens heath, a hawk circles over the Ridge, and bats come out over the woods and town at dusk. Animals at rest breathe: your companion, grazing deer, the goat and cow, and the Barrens sheep. Down in the Deep Seam, beetles crawl, drips ring the water and the props sift dust now and then.',
    "Weather you can feel: spring leaves and summer fluff on the wind, dust motes in the Old Growth light, flurries in winter, spindrift on the High Barrens and salt spray at Tidewater, and fog that creeps through the hemlocks, the Glades and the marsh. The town fountain sparkles, a weathervane turns on the chapel steeple, the chapel glows with candles on evenings once it is roofed, the radio tower's guy wires catch the sun, and the Point Light sweeps the bay at night. Porch chimes and washing lines toss harder when the wind and rain pick up.",
    'Grass bends flat where you walk and springs back behind you. Your boots now sound like the ground: grass, dirt, gravel and ballast, stone pavers, planks and mud. They kick up dust only on dry ground or at a run, and splash through puddles after rain and the tide pools on the flats.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
