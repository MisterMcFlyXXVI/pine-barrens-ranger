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
  id: '2027-03-meissgeier-ledger',
  kicker: 'THE MEISSGEIER LEDGER',
  notes: [
    'Page 8 of the Deep Seam ledger now tells the truth about February 1914: the Superintendent approved robbing the pillars, and Josef Meissgeier refused to put his name to it. Read the clerk\'s line to Opa Walter, or let him find it with his own eyes.',
    'Opa Walter\'s road is clearer: he left Germany in \'48 after his father died, spent fourteen years in Pennsylvania (where he met Liesl), and came up to Pine Hollow in 1962 to claim his Great-Uncle Josef\'s old place and work No. 3.',
    'The chalk in the old works now agrees with the clerk: the crosscuts were sealed on 12 March 1914, and Clement Vance\'s last morning mark carries the same date.',
    'The character creator asks "Who\'s taking the Ranger\'s post?", and Barney asks about the same post on the drive up.',
    'On the drive up, the road and the pines keep rolling past the windshield while Barney asks why you came, instead of freezing until you answer.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
