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
  id: '2026-12-no-dead-ends',
  kicker: 'STEADIER WEATHER & SUPPLIES · DEC 2026',
  notes: [
    'WEATHER YOU CAN WAIT FOR: the valley now never goes long without fog. A foggy morning and a foggy (or snowy) evening come round about once a week, a storm at least every ten days, and a clear morning every few days. Fog-loving cryptids, the Wendigo\'s witching-hour summoning and the foggy-night merchants are never far off.',
    'SUPPLIES: Gideon now sells Plant Fiber and Bog Iron, the Glades turn up Bog Slime most mornings, and rusty rocks out there hold Bog Iron too. Boulders and Radio Ridge outcrops are good for Smoky Quartz and Banded Agate once your pickaxe is reworked.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
