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
  id: '2026-12-danger-and-the-hollow',
  kicker: 'DANGER IN THE WOODS & A HOLLOW THAT TALKS BACK · DEC 2026',
  notes: [
    'Some cryptids are dangerous now. Red eyes in the dark mean one of them, the woods go quiet around it, and your dog growls instead of barking. If its Startle fills, it charges: you wake somewhere safe, found by a neighbor, a little poorer (never more than a quarter of your coin), with part of your pack spilled where you fell. Go back for it.',
    'You wake SHAKEN: Startle builds faster for the day. A warm meal, a seat in the chapel or a night\'s sleep settles it. Town and the cabin yard are always safe.',
    'Out in the wilds after dark, away from light, something may follow you. Footsteps that stop a beat after you stop. Get to a lantern post, a fire, a handcar stop, or home. A better lantern buys you time.',
    'Tricksters steal now and then, and the things they take usually turn up again a few days later. The Wendigo, Indrid Cold and the Mothman each have their own way of making a night strange.',
    'FIELD RISK in Settings: GENTLE turns all of this off, WILD makes it harsher.',
    'The hollow between encounters: sounds at night from the cabin, things left on your porch by morning (explained once you log what left them), listener calls on Clara\'s show, and radio rumors in the Dex.',
    'Rare small things: a raccoon in your crate, a ghost-light that leads somewhere, letters from a ranger who was here before you, a neighbor having a bad day, a traveler on the station bench, first frost, first fireflies, a rainbow after a storm.',
    'The Pine Hollow Gazette on the diner counter, handwritten notes on the Bulletin Board, footprints in snow and mud, cold breath, creaking boardwalks, doors that sound like themselves, a mailbox flag that goes up for mail, and each region with its own sounds. The title screen follows your season.',
    'And the small stuff: deer that freeze and stare before they bolt, boots that stay dark after the creek, a rain barrel that fills in storms and runs dry in a drought, an unmade bed in the morning, a porch swing that keeps swaying after you get up, a hawk\'s shadow over the yard, a wisp drifting over the Glades that is only a wisp, and a traveler you can walk up to on the station platform.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
