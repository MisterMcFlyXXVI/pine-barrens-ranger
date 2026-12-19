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
  id: '2027-07-can-make-and-stuck-controls',
  kicker: 'CAN MAKE FILTER AND STUCK-CONTROL FIXES',
  notes: [
    'The Porch Workbench and the cabin stove (including the Full Kitchen range) have a new CAN MAKE filter. Press V, or tap the chip beside your gold, to show only what you can make right now from your bag, the Storage Crate and the pantry. It works on every tab, and the menu remembers your choice.',
    'Fixed: your ranger could keep walking or running in one direction after you let go. On phones, a touch that iOS never reported as lifted (a swipe to the home bar, a notification, leaving the app) no longer leaves the D-pad or RUN held, and touching the pad again clears it. On keyboards, Cmd, switching windows and text boxes no longer leave a key stuck.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
