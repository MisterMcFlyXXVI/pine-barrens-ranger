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
  id: '2026-12-rail-pass-barrens',
  kicker: "THE RANGER'S RAIL PASS · STOP 1: THE HIGH BARRENS",
  notes: [
    'The old line runs again. Once the station is restored and the Grant has fixed the rail car (Act III on), Opa Walter has somewhere to take you: the High Barrens, eleven miles up the Spruce Knob branch. Tickets at the depot booth.',
    'Up top: a little Swiss mountain village, a windswept plateau of blueberry heath, bogs and flagged spruce, and the sandstone Crags. Stay as long as you like and sleep at the Hutte; you get a regional kit (crampons, a loden cape, an alphorn and a specimen satchel) that stays on the mountain when you go home.',
    'Six creatures from real German and Alpine folklore, logged in their own Regional Dex (the Dex\'s new tab). Walter has a story to tell you about his Uncle Josef, and why he stayed.',
    'Everything you earn comes home: a Tyrolean hat, an Allgaeu loden coat, a carved Wolpertinger for the yard, a postcard, pennants for the porch, a record, and two recipes. While you\'re away, Gideon feeds the animals for 1g each a day, and beds no sprinkler reaches can dry out.',
  ],
  preview: ['wolpertinger', 'elwetritsch', 'moosleute', 'tatzelwurm', 'bergmonch', 'nachtkrapp'],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
