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
  id: '2026-12-loose-ends',
  kicker: 'LOOSE ENDS · DEC 2026',
  notes: [
    'Your QUEST LOG now has STORY THREADS: who is waiting for you and until when, an omen for tomorrow, a keepsake in your pack someone should see. NEXT STEPS points at them too.',
    'If you miss a visitor or a date, the story moves on without you, and the town notices. Nothing quietly vanishes anymore.',
    'Things people talk about are really there now: Elias\'s station clock, two brooms on the platform, Rowan\'s camp, your toast painted by the diner, and Agnes\'s drawer in the Archive.',
    'Gideon lends you a hoe or watering can while yours is at the forge. Catnip, Sweet Corn and Moonberries pay a little better. Three new Encyclopedia entries.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
