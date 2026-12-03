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
  id: '2027-03-resonance',
  kicker: 'VALLEY RESONANCE',
  notes: [
    'How you treat the wild now turns the whole valley one of three ways: Keep the Quiet, the Hollow Choir, or Strip the Ridge. A new Journal page, VALLEY RESONANCE, shows which way it leans (from Act III, or as soon as something moves it).',
    'Nothing is fixed until the halfway mark. Gentle logs pull the needle back, and each path has a way to step back. At 50% the valley asks you once, plainly, before it locks. The campaign, Elias, the Rail Pass, the Deep Seam, the museum, the Ledger and every festival stay open on all three paths.',
    'Four Cryptid Altars stand behind the Historical Society, above the Sulphur Springs, in the Old Growth hemlocks and at the Crossroads. Wake them with offerings for a day\'s boon: a calm aura, a fog, a storm, or twice the rare variants.',
    'The Hollow Choir: find the Crossroads\' midnight tune with a Gold print in your pocket, then give Lantern Sigils to the people you\'re closest to. Converts wear Mothman pins and paper lanterns, carved masks, and hooded cloaks after dark, and the town changes with them.',
    'Each path brings its own Field Kit move (Steward Focus, Attune, Flash-Rig), its own gear, its own festival nights and its own dawn after the finale. Ten more cryptids have signature tells in the viewfinder, among them Mothman, the Grafton Monster, the Snallygaster and the Sheepsquatch.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
