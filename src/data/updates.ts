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
  id: '2026-12-chapel-roof-wild-film',
  kicker: 'THE CHAPEL ROOF, WILD FILM & A READABLE MANUAL · DEC 2026',
  notes: [
    'A fifth Restoration Ledger project: the CHAPEL ROOF & BELL. Fund it and the town puts new tin on the roof, takes the boards off the windows, and hangs the bell rope where anyone can reach it.',
    'Reverend D. Garrett finally gets his bell. Once the roof is on, rain no longer calls off the Sunday service: it moves indoors, and he rings the bell at the close — four times, for the ones who are not there to hear it.',
    'WILD PHOTOGRAPHY. Tracks, a rubbed tree, a flattened nest: face one and press A to shoot a frame without an encounter. Clara cannot name that animal from a print, so the negative is a hunch instead — its hours, its ground, and the bait it favors — and only a real sighting puts it in the Dex.',
    'Your bag now shows the film at a glance: how many frames are shot, how many are at the darkroom, and how many developed strips are waiting at the diner. No more walking across town to check.',
    'The Field Manual marks unread entries with a star, so you can see what you have not read yet — and NEXT STEPS counts them.',
    'New manual page: HUNTING — BOW & RIFLE. Range, noise, ammunition, what a deer costs you in bag space, and why the rifle clears a map of cryptids for the day.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
