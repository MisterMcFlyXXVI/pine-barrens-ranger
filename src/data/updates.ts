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
  id: '2027-05-field-observation',
  kicker: 'ENCOUNTERS: FIELD OBSERVATION THROUGH THE CAMCORDER',
  notes: [
    'Each region now has its own backdrop behind the creature: ridge lines and misty pines, the radio tower, hemlock trunks, Glades reeds, Barrens heath and crags, the Tidewater sea line. They follow the hour (lantern glow at night) and the weather, and the grain and vignette deepen after dark.',
    'ZOOM is a real choice. Tap ZOOM (or press TAB / the DEX pill) for 1.0x wide or 2.0x tight. Tight reads fine tells and shows which moves answer them, but a sudden lunge or shift startles you a little more.',
    'You can now see its stance, whether the turn is an OPENING, STEADY or GUARDED, and a plain line on what it is about to do. A dot by each move shows how it should go: green safe, grey untried, amber off-mood, red risky.',
    'After every turn, TURN RESULT lists each Trust and Startle change with the reason. Using the same move three turns running dulls it, so read the rhythm.',
    'Logging ends on ENTRY SAVED. If it bolts or wanders off, you watch it slip into the brush or mist.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
