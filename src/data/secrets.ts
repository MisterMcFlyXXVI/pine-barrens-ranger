/**
 * Fourteen things the valley keeps for whoever looks closely: five hidden
 * wearables, four lost letters, and five little rituals and stashes.
 * Engine: engine/secrets.ts. Art: graphics/secretSprites.ts.
 * Must not import items.ts (items.ts pulls SECRET_ITEMS in).
 */
import type { ItemDef } from './items';
import type { MapId } from './mapgen';
import { O } from './tiles';

export const SECRET_ITEMS: readonly ItemDef[] = [
  { id: 'armistice_postcard', name: '1918 Armistice Postcard', kind: 'keepsake', price: 0, stack: 1, desc: 'An unmailed postcard of the C&O depot, dated November 11, 1918, to a soldier who never read it. Show it to Nora or Esther.' },
  { id: 'moonshine_ledger', name: "Moonshiner's Ledger", kind: 'keepsake', price: 0, stack: 1, desc: 'A little oilcloth tally book from the dry years, full of birds and bean rows. Opa Walter might make sense of it over tea.' },
  { id: 'survey_notes', name: "Surveyor's Field Notes", kind: 'keepsake', price: 0, stack: 1, desc: 'A 1931 field book from a survey party that tried, and failed, to measure a Wampahoofus.' },
  { id: 'rail_letters', name: 'Rail-Tie Love Letters', kind: 'keepsake', price: 0, stack: 1, desc: 'A bundle of letters tied with red ribbon: a C&O telegraph operator and a Pine Hollow schoolteacher, 1952-53.' },
  { id: 'rubber_ball', name: 'Chewed Rubber Ball', kind: 'keepsake', price: 0, stack: 1, desc: 'Red once. Somebody\'s dog buried it by the creek a long time ago and never forgot where.' },
  { id: 'brass_button', name: 'C&O Brass Button', kind: 'keepsake', price: 0, stack: 1, desc: 'A uniform button with the Chesapeake & Ohio\'s initials. A dog\'s idea of treasure, and a good one.' },
  { id: 'soup_bone', name: 'Old Soup Bone', kind: 'keepsake', price: 0, stack: 1, desc: 'Boiled white by the creek and the years. Your companion looks at it like it\'s the crown jewels.' },
];

export type SecretKind = 'wear' | 'letter' | 'world';

export interface SecretDef {
  id: string;
  title: string;
  kind: SecretKind;
  map: MapId;
  /** Where it's placed (searching outward for open ground if that tile is taken). */
  at?: [number, number];
  /** The object placed there (none for rituals that use the ground or an existing fixture). */
  obj?: number;
  /** Placed into a wall instead of on open ground. */
  wall?: boolean;
  /** A one-time find comes out of the world once taken (turned earth). */
  goneAfter?: boolean;
  /** Shown on the Journal page while undiscovered. */
  where: string;
  /** The wardrobe piece or keepsake it gives. */
  gives?: string;
}

export const SECRETS: readonly SecretDef[] = [
  // ---- Wearables ----
  { id: 'brakeman', title: "C&O Brakeman's Cap & Kerchief", kind: 'wear', map: 'PINE_HOLLOW_TOWN', at: [74, 68], obj: O.TRACK_CHEST, gives: 'brakeman_cap', where: 'Pine Hollow: where the town tracks give out, past the station.' },
  { id: 'tinfoil', title: 'Tin-Foil Quiet Zone Hat', kind: 'wear', map: 'RADIO_RIDGE_AND_CROSSROADS', at: [23, 5], obj: O.GEN_SHED, gives: 'tinfoil_hat', where: 'Radio Ridge: inside the tower fence.' },
  { id: 'oilskins', title: 'Bog-Wader Oilskins', kind: 'wear', map: 'CRANBERRY_BOG_AND_SPRINGS', at: [74, 67], obj: O.OILSKIN_BUNDLE, gives: 'oilskins', where: 'Cranberry Glades: out on the southeast water.' },
  { id: 'flannel', title: "1920s Timber Cruiser's Flannel", kind: 'wear', map: 'OLD_GROWTH_AND_SAWMILL', at: [19, 61], obj: O.MOSS_STUMP, gives: 'cruiser_flannel', where: 'Old Growth: a grassy clearing in the southwest.' },
  { id: 'mask', title: 'Mothman Festival Mask', kind: 'wear', map: 'PINE_TRAIL_AND_ORCHARD', at: [74, 7], obj: O.WALL_NICHE, wall: true, gives: 'mothman_mask', where: 'Pine Trail: the orchard wall, northeast corner.' },
  // ---- Lost letters ----
  { id: 'postcard', title: 'Unmailed 1918 Armistice Postcard', kind: 'letter', map: 'PINE_HOLLOW_TOWN', at: [22, 17], obj: O.TIN_BOX, gives: 'armistice_postcard', where: 'Pine Hollow: among the old headstones by the chapel.' },
  { id: 'ledger', title: "Prohibition Moonshiner's Ledger", kind: 'letter', map: 'CABIN_YARD', at: [11, 49], obj: O.LOOSE_EARTH, goneAfter: true, gives: 'moonshine_ledger', where: 'Your own yard: the pines in the southwest corner.' },
  { id: 'survey', title: '"Sidehill" Surveyor\'s Field Notes', kind: 'letter', map: 'RADIO_RIDGE_AND_CROSSROADS', at: [5, 46], obj: O.SURVEY_SATCHEL, gives: 'survey_notes', where: 'Radio Ridge: high on the rocks out west.' },
  { id: 'letters', title: '1950s Rail-Tie Love Letters', kind: 'letter', map: 'PINE_TRAIL_AND_ORCHARD', at: [15, 25], obj: O.WALL_NICHE, wall: true, gives: 'rail_letters', where: 'Pine Trail: the broken stone walls in the west.' },
  // ---- The valley's rituals and stashes ----
  { id: 'crossroads', title: 'Crossroads Midnight Ritual', kind: 'world', map: 'RADIO_RIDGE_AND_CROSSROADS', where: 'Radio Ridge: the heart of the Crossroads, when the clock strikes twelve.' },
  { id: 'skipping', title: 'Skipping Stones', kind: 'world', map: 'CRANBERRY_BOG_AND_SPRINGS', where: 'Cranberry Glades: the little round pools of the springs.' },
  { id: 'whistle', title: 'Sawmill Ghost Whistle', kind: 'world', map: 'OLD_GROWTH_AND_SAWMILL', at: [42, 40], obj: O.SAW_BOILER, where: 'Old Growth: the old boiler on the sawmill floor.' },
  { id: 'wish', title: 'Founders Fountain Wishes', kind: 'world', map: 'PINE_HOLLOW_TOWN', where: 'Pine Hollow: the fountain in the square.' },
  { id: 'stash', title: "A Dog's Buried Stash", kind: 'world', map: 'CABIN_YARD', at: [47, 28], obj: O.LOOSE_EARTH, goneAfter: true, where: 'Your own yard: the creek bank, just north of the footbridge.' },
];

export const SECRET_BY_ID: Readonly<Record<string, SecretDef>> = Object.fromEntries(SECRETS.map((s) => [s.id, s]));

/** The letters themselves, for the Journal's LOST LETTERS page (and the first read). */
export const LETTER_TEXT: Readonly<Record<string, string[]>> = {
  postcard: [
    'A penny postcard of the C&O depot, the stamp never cancelled. The pencil is still sharp on it:',
    '"Nov. 11, 1918. Dearest Amos, the bell at the church has been ringing since eleven o\'clock and will not stop. They say it is over. Mama is crying and laughing both and Pastor let us all ring it. Come home on the first train. I will be on the platform in my blue coat so you will know me. Yours always, Lettie."',
    'Underneath, in a different pencil, much later and much smaller: "He died at Camp Lee of the influenza, Oct. 30. The telegram came Nov. 12. I never sent this. L.C."',
  ],
  ledger: [
    'An oilcloth tally book, swollen and stained. Rows of little birds and bean drawings, dates in the margin from 1921 to 1926, and initials: I.V.',
    'Half the birds are owls. One page has nothing on it but a drawing of a man in a hat with the word REVENUE crossed out three times.',
  ],
  survey: [
    'U.S. Coast & Geodetic Survey field book, Party 14, August 1931. The early pages are neat triangulation figures. Then:',
    '"Aug. 19. Local guide insists the animal crossing the bench is a WAMPAHOOFUS and that its legs are shorter on the uphill side. Laughed. Aug. 20. Not laughing. Attempted to set the plane table level beside it. It leaned with the table."',
    '"Aug. 21. Chained its stride: 4 ft 2 in on the left, 5 ft 7 in on the right. Chained it again going the other way round the hill. Figures reversed. Aug. 22. It will only go clockwise. Recommend the Survey adopt it as a standard of slope."',
    '"Aug. 23. Benchmark set on the rock. Animal sat on it. Have recorded the elevation of the animal. Party requests transfer to Kansas."',
  ],
  letters: [
    'Letters tied with red hair ribbon, the envelopes addressed in two hands. His: block capitals in telegrapher\'s pencil, "MISS J. ARBOGAST, PINE HOLLOW SCHOOL." Hers: schoolroom cursive, "MR. H. DADE, C&O TOWER, CASS."',
    '"Dear Miss Arbogast, it is quiet up here at the tower between the 4:10 and the 7:55, and I have read your note about the spelling bee four times. I am sorry the Kessler boy missed on NECESSARY. I always spell it with the wire: two S, one C, and a long pause. Your friend, H. Dade."',
    '"Dear Mr. Dade, you may call me June, as everyone else in the county does, including the boy who misspelled necessary. The children want to know if you can send a message to the moon. I said only if it\'s a short one. J."',
    'The last one is not a letter at all. It is a yellow train-order form, the kind the tower hooped up to the engineers, filled out in his block capitals: "TO JUNE ARBOGAST AT PINE HOLLOW. WILL YOU. H." Across it, in her cursive, one word: "Yes."',
  ],
};

/** The Founders Fountain: an old-time fortune and a little luck for the day. */
export const FORTUNES: ReadonlyArray<{ kind: 'luck' | 'fish' | 'forage'; text: string }> = [
  { kind: 'luck', text: 'A whippoorwill on the roof means somebody\'s coming. Today it\'s something rare. (Rare variants a little likelier today.)' },
  { kind: 'luck', text: 'Your right palm itches: money coming, or a good find. Granny would say don\'t scratch it. (Rare variants a little likelier today.)' },
  { kind: 'fish', text: 'Wind from the west, fish bite best. Wind from the east, they bite the least. It\'s blowing west for you. (Fish bite quicker today.)' },
  { kind: 'fish', text: 'Spit on the bait and say the creek\'s name. The creek doesn\'t have one, so say yours. (Fish bite quicker today.)' },
  { kind: 'forage', text: 'Plant by the signs, pick by the moon, and look under the leaves your neighbour walked past. (A little extra luck foraging today.)' },
  { kind: 'forage', text: 'A redbird crossing your path is a visit from somebody you miss. Follow where it went. (A little extra luck foraging today.)' },
];
