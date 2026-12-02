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
  id: '2026-12-rail-pass-tidewater',
  kicker: "THE RANGER'S RAIL PASS · STOP 2: TIDEWATER",
  notes: [
    'The line runs east, all the way to the Chesapeake. Finish Opa Walter\'s story on the Barrens (or reach Act IV) and Barney turns up an old coal-pier manifest at the depot. Tickets 250g, then 150g.',
    'A foggy oyster village at the end of the C&O, a salt marsh and an open bay with a real tide: low water uncovers the flats and the sandbars, high water floods them. Row anywhere in your skiff, tong oysters, and blow the foghorn to push back the sea fog.',
    'A ragged coastline with surf lapping the beaches, ghost crabs and fiddlers that scuttle off to their burrows when you come near, sandpipers working the tide line, and the bones of an oyster bugeye driven up the beach in the storm of \'33. The houses are bay houses: a boarding house with a glassed-in storm-window porch and a widow\'s walk, a cottage up on stilts above the flood line, a soft-crab shanty out over the water, and the old life-saving station on Cedar Island.',
    'Captain Maeve Callahan, keeper of the Point Light, has a sixty-year-old mystery about a lost collier full of Pine Hollow coal. Five new coastal creatures for the Regional Dex, from sea-serpent sightings to selkie tales.',
    'Bring home a sou\'wester and a cable-knit sweater, a ship in a bottle, a lighthouse print, the Hinton\'s bell for your porch, a shanty record and two recipes, plus an Honorary C&O Rail Pass: half fare on every repeat trip.',
    'Back up the line, the High Barrens village gets its Alpine look: a Swiss chalet Hutte, a half-timbered cheese house with a pretzel sign, an onion-domed Mountain Hall and a Maibaum on the green. Sandstone tors and pinnacles across the Sods, a summer flock of sheep, groundhogs and ravens, and somewhere in the laurel, a moonshiner\'s hut from the dry years.',
  ],
  preview: ['gloucester_serpent', 'phantom_schooner', 'tide_mermaid', 'teach_light', 'selkie'],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
