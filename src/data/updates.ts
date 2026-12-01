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
  id: '2026-12-ranger-skills',
  kicker: 'RANGER SKILLS, PROFESSIONS & GOLD STARS · DEC 2026',
  notes: [
    'FIVE RANGER SKILLS: Tracking, Field Craft, Fishing, Homesteading and Folklore. Each levels from 1 to 10 as you work, with a perk or a new recipe along the way. See them on the new SKILLS page of your Journal.',
    'PROFESSIONS at levels 5 and 10: two paths per skill, chosen for good. Patient Observer or Night Walker, Woods-Wise Forager or Tinker & Trapper, Creek Angler or Stillwater Caster, and more. The choice comes up at bedtime, or from the Journal.',
    'SILVER AND GOLD: crops, fish, forage, eggs and honey now come in three grades. Silver sells and feeds for 35% more, Gold for 75% more, and friends notice a Gold gift. Your existing saves keep everything as plain grade, and skills are credited from what you have already done.',
    'Also new since the last update: dangerous cryptids that can knock you down (and the FIELD RISK setting), something that follows you at night, porch visitors and night sounds, the Pine Hollow Gazette, letters from a ranger named R., a ghost-light, a traveler at the station, and a lot of small touches around the hollow.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
