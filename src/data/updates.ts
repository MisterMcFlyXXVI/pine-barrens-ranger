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
  id: '2026-12-record-prints-weather-sound',
  kicker: "THE RANGER'S RECORD, FRAMED PRINTS & WEATHER YOU CAN HEAR · DEC 2026",
  notes: [
    "A new Journal page: the RANGER'S RECORD, a pencilled tally of days, sightings, specimens, prints, film, sermons and the miners you have brought up.",
    'FRAMED PRINTS. Craft one at the Workbench (HOME tab) and hang it on the cabin wall: each frame shows a different Gold print from your Photo Album, with its field note.',
    'Weather has a voice indoors now: rain muffled through the cabin walls, drumming on the chapel tin roof, and on Sundays the chapel bell carries over the hollow at five to eleven.',
    'Hymns have tunes: pick one at the service and you hear its opening phrase. Clara has a Saturday-night and a Sunday-evening line on the porch radio.',
    'Settings: TEXT SIZE. Large text doubles the dialogue size and splits long speeches across more pages.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
