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
  id: '2026-11-encounter-redesign',
  kicker: 'CRYPTID ENCOUNTER UPDATE · NOV 2026',
  notes: [
    'Every turn in the viewfinder now costs 3 in-game minutes, so the clock keeps running while you work a cryptid.',
    'Cryptids telegraph what they are about to do — approach, display, feint, watch, forage, withdraw or charge — and answering the right way is what earns Trust.',
    'A display, a forage or a legendary signature tell opens a PHOTO WINDOW: flash then and the print is guaranteed Gold.',
    'Film is finite now: six exposures to a roll, sold at the General Store and the Outfitter.',
    'PUSH IN once an encounter for a big Trust jump — and hold your ground when a predator charges instead of giving it the turn.',
    'Bolt from a species, or force a retreat, and it stays warier for three days. The eight legendaries now have their own tells and phases.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
