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
  id: '2027-04-tap-twice',
  kicker: 'TAP TWICE, YARD VISITORS & CLEARER ENCOUNTERS',
  notes: [
    'Cryptids you have fully logged sometimes drop by the cabin yard (a Jackalope in the clover on clear early mornings, and others). Walk up next to one and press A: sit with it for its gift as before, or RAISE THE CAMCORDER for a calm encounter and another shot at a Rare Variant or specimen.',
    'The squirrels and chipmunks at the foot of the trees are smaller and drawn as real squirrels now (one rusty colour with a curled tail), so they no longer look like little antlered rabbits.',
    'Shipping Bin, selling to Gideon, the Storage Crate, cellar, pantry and your bag: one tap now picks an item and shows its name and description. Tap it again to ship, sell, move or pick it up. No more selling something by accident just to see what it is.',
    'Each turn in an encounter is judged twice: once on whether your move suits the creature\'s mood (its stance), and once on whether you timed it to what it was doing (the line above it, like IT EDGES CLOSER).',
    'Those two used to read like they contradicted each other ("doesn\'t respond well", then "you read the moment right"). Now the second message says it is about timing and links to the first with "But" or "too", for example: "The Mimic Call isn\'t what the SHY Jackalope wants. But your timing was right for its approach, so it settles a little anyway."',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
