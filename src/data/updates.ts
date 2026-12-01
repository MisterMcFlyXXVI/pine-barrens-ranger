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
  id: '2026-12-choices-and-consequences',
  kicker: 'CHOICES & CONSEQUENCES · DEC 2026',
  notes: [
    'Why did you come to Pine Holler? Barney asks again, and this time there\'s more to say: someone you lost, mistakes you made, or a world you had to get away from. Each story is your own, and it follows you through the whole year.',
    'Real choices, with real costs: a TV producer wants the white one on camera, the county board has a deadline, a collector wants your rarest photograph, and a man in green offers you the short way. The town remembers what you chose.',
    'The finale listens to everything you did. Learn the frequencies yourself, say what you mean, and see which dawn you get. Then: a town meeting, an apology, a tower vote, and a new ranger who answered the same ad you did.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
