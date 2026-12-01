/**
 * Ranger skills: five of them, levels 1-10, each with a perk at 2/3/4/6/7/8/9
 * and a profession choice at 5 and 10 (the level-10 pair depends on the
 * level-5 pick). Effects are applied where each system lives; `prof(game, id)`
 * and `skillLevel(game, skill)` (engine/skills.ts) are the checks.
 */
export type SkillId = 'tracking' | 'fieldcraft' | 'fishing' | 'homestead' | 'folklore';
export const SKILL_IDS: readonly SkillId[] = ['tracking', 'fieldcraft', 'fishing', 'homestead', 'folklore'];

export const SKILL_NAME: Record<SkillId, string> = {
  tracking: 'TRACKING', fieldcraft: 'FIELD CRAFT', fishing: 'FISHING', homestead: 'HOMESTEADING', folklore: 'FOLKLORE',
};

/** Total XP needed to reach each level (index = level). Level 1 is free. */
export const XP_AT: readonly number[] = [0, 0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];

export interface Profession { id: string; name: string; desc: string }

/** Level-5 pair, and the level-10 pair offered after each level-5 pick. */
export const PROFESSIONS: Record<SkillId, { five: [Profession, Profession]; ten: Record<string, [Profession, Profession]> }> = {
  tracking: {
    five: [
      { id: 'patient', name: 'Patient Observer', desc: '+20% Trust from camera and stealth actions.' },
      { id: 'nightwalker', name: 'Night Walker', desc: 'At dusk and after: shy clues take longer to spook and the night stalker is 35% slower to close in.' },
    ],
    ten: {
      patient: [
        { id: 'quiet', name: 'Quiet Presence', desc: 'Rare Variants start encounters at +15 Trust.' },
        { id: 'naturalist', name: 'Master Naturalist', desc: 'Gold Flash Photos from 65% Trust (not 75%), and specimens sell for 15% more.' },
      ],
      nightwalker: [
        { id: 'shadow', name: 'Shadow Step', desc: 'Your footsteps never alarm a clue, even running.' },
        { id: 'ridge', name: 'Ridge Runner', desc: '+15% walking speed outdoors after dusk.' },
      ],
    },
  },
  fieldcraft: {
    five: [
      { id: 'forager', name: 'Woods-Wise Forager', desc: '25% chance of a double find when foraging.' },
      { id: 'tinker', name: 'Tinker & Trapper', desc: 'Each material in a Workbench craft has a 25% chance to be saved.' },
    ],
    ten: {
      forager: [
        { id: 'botanist', name: "Botanist's Eye", desc: 'Everything you forage is at least Silver.' },
        { id: 'dowsing', name: 'Dowsing Instinct', desc: 'Forage and wild frames shimmer at dawn and dusk.' },
      ],
      tinker: [
        { id: 'outfitter', name: 'Master Outfitter', desc: 'Bait you toss in an encounter has a 50% chance not to be used up.' },
        { id: 'salvager', name: 'Salvager', desc: '+30% chance of an extra scrap, quartz, nail or coal from anything you break or salvage.' },
      ],
    },
  },
  fishing: {
    five: [
      { id: 'angler', name: 'Creek Angler', desc: 'Fish sell for 25% more.' },
      { id: 'stillwater', name: 'Stillwater Caster', desc: 'The green catch zone is 35% wider.' },
    ],
    ten: {
      angler: [
        { id: 'trophy', name: 'Trophy Catcher', desc: 'Much better odds of Gold fish.' },
        { id: 'bogfisher', name: 'Bog Fisher', desc: 'Sometimes the line brings up something sunken: quartz, copper, old nails, coins.' },
      ],
      stillwater: [
        { id: 'trophy', name: 'Trophy Catcher', desc: 'Much better odds of Gold fish.' },
        { id: 'bogfisher', name: 'Bog Fisher', desc: 'Sometimes the line brings up something sunken: quartz, copper, old nails, coins.' },
      ],
    },
  },
  homestead: {
    five: [
      { id: 'preserver', name: 'Artisan Preserver', desc: 'Smoked goods and honey sell for 25% more.' },
      { id: 'greenthumb', name: 'Green Thumb', desc: 'Watered crops have a 20% chance to grow an extra day overnight, and better quality odds.' },
    ],
    ten: {
      preserver: [
        { id: 'cellar', name: 'Cellar Master', desc: 'The smokehouse gives a second piece a quarter of the time.' },
        { id: 'stockman', name: 'Stockman', desc: 'Eggs, honey and orchard apples come in one quality tier higher.' },
      ],
      greenthumb: [
        { id: 'cellar', name: 'Cellar Master', desc: 'The smokehouse gives a second piece a quarter of the time.' },
        { id: 'stockman', name: 'Stockman', desc: 'Eggs, honey and orchard apples come in one quality tier higher.' },
      ],
    },
  },
  folklore: {
    five: [
      { id: 'chronicler', name: 'Town Chronicler', desc: '+20% friendship from gifts and chats.' },
      { id: 'scholar', name: 'Archive Scholar', desc: 'Agnes pays a research stipend for each donation (more for rarer finds).' },
    ],
    ten: {
      chronicler: [
        { id: 'keeper', name: 'Keeper of the Hollow', desc: 'The Sunday service calm lasts three days.' },
        { id: 'intuition', name: "Folklorist's Intuition", desc: 'A wild frame tells you its hours and ground the moment you shoot it.' },
      ],
      scholar: [
        { id: 'keeper', name: 'Keeper of the Hollow', desc: 'The Sunday service calm lasts three days.' },
        { id: 'intuition', name: "Folklorist's Intuition", desc: 'A wild frame tells you its hours and ground the moment you shoot it.' },
      ],
    },
  },
};

/** What each in-between level gives you (applied in engine checks by level). */
export const PERKS: Record<SkillId, Partial<Record<number, string>>> = {
  tracking: {
    2: 'Quiet approaches start 4 Startle lower.',
    3: 'Logging a cryptid sometimes turns up a spare film roll.',
    4: 'Shy clues give you one more step of warning.',
    6: 'Encounters start at +5 Trust.',
    7: 'The night stalker is 10% slower to close in.',
    8: 'Wild frames freshen a day sooner.',
    9: 'Encounters start at +10 Trust (instead of +5).',
  },
  fieldcraft: {
    2: 'Foraging gives 1 energy back.',
    3: 'Recipe: Quick Arrows (no nail needed).',
    4: 'Better odds of Silver forage.',
    6: 'Hollow logs turn something up more often.',
    7: 'Recipe: Trail Snares (4 for the price of 2).',
    8: 'Better odds of Gold forage.',
    9: 'Clearing and salvage drops are a little more generous.',
  },
  fishing: {
    2: 'Bites come 15% faster.',
    3: 'Better odds of Silver fish.',
    4: 'One more miss before a fish gets away.',
    6: 'Bites come 30% faster.',
    7: 'Better odds of Gold fish.',
    8: 'Recipe: Fish Fry at the stove (chub or bass + corn).',
    9: 'Every catch gives 3 energy back.',
  },
  homestead: {
    2: 'Harvesting gives 1 energy back.',
    3: 'Better odds of Silver crops.',
    4: 'Eggs and honey come in Silver more often.',
    6: 'Harvests sometimes give one extra.',
    7: 'Better odds of Gold crops.',
    8: 'Tilling and chopping cost 1 energy instead of 2.',
    9: 'Eggs and honey are at least Silver.',
  },
  folklore: {
    2: 'Daily chats give 50% more friendship.',
    3: 'Agnes pays 10g for each donation, for your trouble.',
    4: 'The Sunday service gives +10 more energy.',
    6: 'Gifts they love give 25% more friendship.',
    7: 'The darkroom reads one extra negative a visit.',
    8: 'The Sunday calm is stronger (+30% Trust, not +20%).',
    9: 'Birthday gifts count three times (not two and a half).',
  },
};
