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
  id: '2027-04-tobacco-barrel',
  kicker: 'TOBACCO, SQUASH & THE WHISKEY BARREL',
  notes: [
    'Two new seeds at Gideon\'s counter and in the mail-order catalogue. Heirloom Tobacco grows in summer and fall (6 days) into Fresh Burley Leaf, which you can toss as bait in the field. Winter Squash grows in fall and winter (5 days).',
    'At the stove, Winter Squash and Maple Syrup make Roasted Squash & Maple: +75 energy and Steady Nerves.',
    'At Homesteading 3 the Workbench HOME tab builds a Tobacco Hang Drying Rack. Hang Fresh Burley Leaf on it and it cures to Cured Golden Burley in 2 days.',
    'The HOME tab also builds a Charred Oak Whiskey Barrel. One High-Proof Lantern Fuel from the still ages in it for 4 days into two Aged Holler Whiskey, and the barrel comes out seasoned: darker, with a chalk mark.',
    'Pack three Cured Golden Burley into a seasoned barrel and in 5 days you have two Perique Tobacco. Then the barrel is ready for whiskey again.',
    'Your first Perique earns a rare achievement, a new Hollow Encyclopedia entry and a keepsake that settles an agitated creature on the first turn of an encounter.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
