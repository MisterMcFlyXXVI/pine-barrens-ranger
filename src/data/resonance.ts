/**
 * Valley Resonance: data for the three paths ("Keep the Quiet" / "The Hollow Choir" /
 * "Strip the Ridge"), the four Cryptid Altars and their boons, the Choir's three
 * tiers and what each convert wears, the path-exclusive gear, the epilogues for the
 * two new endings, and the town's remarks. Rules live in src/engine/resonance.ts.
 *
 * The core game never depends on any of this: the campaign, Elias, the Rail Pass,
 * the Deep Seam, tools, donations, the Ledger and every festival work on all three
 * paths.
 */
import type { MapId } from './mapgen';
import type { MaskFace } from './outfits';
import type { ItemDef } from './items';

export type ResPath = 'preservation' | 'worship' | 'exploitation';
export const RES_PATHS: readonly ResPath[] = ['preservation', 'worship', 'exploitation'];

export const PATH_NAME: Record<ResPath, string> = {
  preservation: 'KEEP THE QUIET',
  worship: 'THE HOLLOW CHOIR',
  exploitation: 'STRIP THE RIDGE',
};

/** The guardrail: drift past this only through a pivotal act, and the path locks. */
export const LOCK_AT = 50;
/** The tracker opens in Act III, or as soon as anything moves the needle. */
export const TRACKER_ACT = 3;

/* ---------------- The Hollow Choir ---------------- */

export type ChoirId = 'pippa' | 'sam' | 'clara' | 'toby' | 'barnaby' | 'walter' | 'liesl' | 'matthias' | 'ruth' | 'rowan' | 'mabel' | 'gideon' | 'agnes' | 'garrett' | 'vance';
export interface ChoirMember { id: ChoirId; tier: 1 | 2 | 3 | 4; name: string; mask?: MaskFace }

/** 14 townsfolk in three tiers, and Elias last (tier 4: only the Unburdened Lantern brings him). */
export const CHOIR: readonly ChoirMember[] = [
  { id: 'pippa', tier: 1, name: 'Pippa' }, { id: 'sam', tier: 1, name: 'Sam' }, { id: 'clara', tier: 1, name: 'Dr. Okafor' },
  { id: 'toby', tier: 1, name: 'Toby' }, { id: 'barnaby', tier: 1, name: 'Barney' },
  { id: 'walter', tier: 2, name: 'Opa Walter', mask: 'stag' }, { id: 'liesl', tier: 2, name: 'Omi Liesl', mask: 'owl' },
  { id: 'matthias', tier: 2, name: 'Matthias', mask: 'bear' }, { id: 'ruth', tier: 2, name: 'Ruth', mask: 'goat' },
  { id: 'rowan', tier: 2, name: 'Rowan', mask: 'moth' },
  { id: 'mabel', tier: 3, name: 'Mabel' }, { id: 'gideon', tier: 3, name: 'Gideon' }, { id: 'agnes', tier: 3, name: 'Agnes' },
  { id: 'garrett', tier: 3, name: 'Reverend Garrett' },
  { id: 'vance', tier: 4, name: 'Elias' },
];
export const CHOIR_BY_ID: Readonly<Record<string, ChoirMember>> = Object.fromEntries(CHOIR.map((m) => [m.id, m]));
/** Everyone the Choir can hold (the percentages are of this). */
export const CHOIR_SIZE = CHOIR.length;
/** Tier 3 needs half the valley already humming. */
export const TIER3_NEEDS = Math.ceil(CHOIR_SIZE / 2);
/** Elias needs three quarters of the town (11 of the 14 townsfolk) humming first. */
export const ELIAS_NEEDS = 11;
/** What a Tier 2 keeper takes alongside the Sigil. */
export const TIER2_OFFERINGS: readonly string[] = ['wild_honeycomb', 'apple_butter', 'silver_silk'];

/** What a convert says when they take the Sigil (by tier, then a personal line). */
export const CONVERT_LINES: Record<ChoirId, string[]> = {
  pippa: ['PIPPA: "[happy] It HUMS. Sam, it hums! Rule six: the ranger is allowed to say the secret word."', 'She pins a red glass bead to her jacket, right over her heart. "Like Mothman\'s eyes. So he knows we\'re on his side."'],
  sam: ['SAM: "I knew it. I knew it the whole time. I said it and nobody wrote it down."', 'He holds the Sigil up to his ear. "...It\'s like the springs. Like the springs are inside it."'],
  clara: ['CLARA: "[surprised] There\'s a carrier under the static. There always was. I just never had the... key."', 'She turns the Sigil over and over. "I\'m a folklorist. I\'m supposed to write these down, not sing them." A long pause. "Ask me again at dusk."'],
  toby: ['TOBY: "The light in the bog. The one I followed. It was this colour." He swallows. "It wasn\'t trying to drown me. It was trying to show me something."'],
  barnaby: ['BARNEY: "[sad] Junie used to say the ridge sang on clear nights. I told her it was the wires." He closes his fist around the Sigil. "I\'d like to hear it with her ears, just once."'],
  walter: ['OPA WALTER: "In the Allgaeu we carved faces for the winter to look at, so it would look away from us." He weighs the Sigil, and the offering. "Here, I think, we carve them so the ridge can see us. Ja. I will carve one."'],
  liesl: ['OMI LIESL: "[smirk] Mein Gott, Walter, you old goat, you knew." She pins the Sigil to her shawl. "I will bake for them. Things that hum like that are always hungry."'],
  matthias: ['MATTHIAS: "Elias taught me to carve, you know. He said every piece of wood already has a face in it." He looks at the Sigil a long time. "He never said whose."'],
  ruth: ['RUTH: "Earl dug Walter out of that mine with his bare hands and never once said a word about what he heard down there." She sets the offering down. "I think I\'m about to hear it."'],
  rowan: ['ROWAN: "[surprised] I came up here for a fire-watch job and a quiet year." A crooked smile. "Okay. Okay. Show me the words."'],
  mabel: ['MABEL: "[stern] I have served pancakes to everybody in this valley for thirty-one years and I am NOT about to be the last one who doesn\'t know the song." She takes the Sigil. "Show me the print again. Slower."'],
  gideon: ['GIDEON: "I spent eleven years in No. 3. I know what the mountain sounds like when it\'s deciding." He looks at the Gold print a long while. "...That\'s what this is. It decided."'],
  agnes: ['AGNES: "[sad] I catalogued every one of them. Behind glass." She touches the print\'s edge. "I thought keeping them was the same as knowing them, dear. It isn\'t, is it."'],
  garrett: ['REVEREND GARRETT: "Every hymn I know is about a light in the dark that does not leave." He turns the Sigil in his big hands. "I will not call it God. I will call it neighbour. The rest is between me and the Lord."'],
  vance: [],
};

/* ---------------- The Cryptid Altars ---------------- */

export type BoonId = 'calm' | 'fog' | 'rare' | 'storm';
export interface AltarDef {
  id: 'town' | 'glades' | 'hemlock' | 'crossroads';
  map: MapId;
  /** Where it stands (placement searches a few tiles out for open, off-path ground). */
  at: [number, number];
  name: string;
  boon: BoonId;
  /** What it takes: item ids, or 'print' (a 3-star Gold print, shown and kept). */
  takes: readonly string[] | 'print' | 'fish';
  takesText: string;
  dormant: string;
  awake: string;
}

export const ALTARS: readonly AltarDef[] = [
  {
    id: 'town', map: 'PINE_HOLLOW_TOWN', at: [37, 10], name: 'Wayside Altar', boon: 'calm',
    takes: ['wild_honeycomb', 'wild_apple', 'cranberries', 'pawpaw', 'persimmon', 'pear', 'peach', 'blackberry', 'wild_blueberry'],
    takesText: 'honeycomb or fruit',
    dormant: 'A knee-high fieldstone table behind the Historical Society, half sunk in clover. Someone scratched a moth into the top a long time ago. There are old wax drips in the moth\'s wings.',
    awake: 'The Wayside Altar. The moth scratched into the top is filled with fresh wax, and the clover around it grows in a ring.',
  },
  {
    id: 'glades', map: 'CRANBERRY_BOG_AND_SPRINGS', at: [12, 8], name: 'Spring Altar', boon: 'fog',
    takes: 'fish',
    takesText: 'a rare or large fish',
    dormant: 'A travertine basin above the Sulphur Springs, rimmed with orange crust. It is too regular to be natural. A trickle of warm water runs through it and out again.',
    awake: 'The Spring Altar. Warm water brims in the basin, and steam stands up off it in the shape of a slow, turning figure.',
  },
  {
    id: 'hemlock', map: 'OLD_GROWTH_AND_SAWMILL', at: [52, 31], name: 'Hemlock Altar', boon: 'rare',
    takes: ['river_geode', 'coal_geode', 'quartz_nodule', 'crushed_quartz', 'smoky_quartz', 'banded_agate'],
    takesText: 'a geode or quartz',
    dormant: 'A hemlock stump as wide as a kitchen table, hollowed into a bowl. Quartz pebbles have been pressed into the bark all round it, the way a child might decorate a sandcastle.',
    awake: 'The Hemlock Altar. The quartz in the bark glows faintly, in no colour you could name.',
  },
  {
    id: 'crossroads', map: 'RADIO_RIDGE_AND_CROSSROADS', at: [43, 70], name: 'Crossroads Altar', boon: 'storm',
    takes: 'print', takesText: 'a 3-star Gold print (shown, then kept)',
    dormant: 'A flat stone at the edge of the Crossroads, beside the dead tree. Four grooves are cut into it, one for each road. Someone has left a rusted radio tube in the north groove.',
    awake: 'The Crossroads Altar. The radio tube in the north groove glows dull orange, and the stone is warm to the touch, even at night.',
  },
];
export const ALTAR_BY_ID: Readonly<Record<string, AltarDef>> = Object.fromEntries(ALTARS.map((a) => [a.id, a]));

export const BOON_NAME: Record<BoonId, string> = { calm: 'CALM AURA', fog: 'FOG-CALLER', rare: 'RARE-VARIANT RESONANCE', storm: 'STORM-SUMMONER' };
export const BOON_DESC: Record<BoonId, string> = {
  calm: 'Every encounter today starts at +15 Trust.',
  fog: 'Fog rolls in this evening, whatever the forecast said.',
  rare: 'Rare variants are twice as likely today.',
  storm: 'A thunderstorm comes over the ridge this evening.',
};

/* ---------------- Path gear ---------------- */

export interface PathGear { id: string; path: ResPath; name: string; kind: 'outfit' | 'hat' | 'gear'; perk: string; from: string }
export const PATH_GEAR: readonly PathGear[] = [
  { id: 'steward_mantle', path: 'preservation', name: "Ranger Steward's Mantle", kind: 'outfit', perk: 'Encounters start 10 Startle calmer.', from: 'Agnes, once the wild trusts you (Act III, Keep the Quiet).' },
  { id: 'archivist_lens', path: 'preservation', name: "Agnes's Archivist Lens", kind: 'hat', perk: 'A Gold photo needs 10 less Trust.', from: 'Agnes, after fifteen gentle logs (Keep the Quiet).' },
  { id: 'moth_cloak', path: 'worship', name: 'Moth-Wing Cloak', kind: 'outfit', perk: 'Night encounters start at +10 Trust.', from: 'Left on your porch the morning after the Choir is founded.' },
  { id: 'lantern_hood', path: 'worship', name: 'Red-Eyed Lantern Hood', kind: 'hat', perk: 'Rare variants a quarter likelier after dark.', from: 'The Choir, when your path locks.' },
  { id: 'collector_case', path: 'exploitation', name: "Voss's Collector Case", kind: 'gear', perk: 'Tabloid prints sell for double.', from: 'A courier from A. Voss Fine Prints (Strip the Ridge, 25%).' },
  { id: 'signal_booster', path: 'exploitation', name: 'Allegheny Signal Booster', kind: 'gear', perk: 'Shipments and prints pay 50% more.', from: 'Allegheny Wireless, when you sign the exclusivity ledger.' },
];
export const PATH_GEAR_BY_ID: Readonly<Record<string, PathGear>> = Object.fromEntries(PATH_GEAR.map((g) => [g.id, g]));

/* ---------------- Words ---------------- */

/** Brief, cryptic banners when the needle moves. */
export const SHIFT_BANNER: Record<ResPath, readonly string[]> = {
  worship: ['THE RIDGE HUMS A LITTLE LOUDER', 'SOMETHING IN THE FOG TURNS TOWARD TOWN', 'A LANTERN IS LIT THAT WAS NOT LIT BEFORE'],
  exploitation: ['A PHONE RINGS SOMEWHERE IN TOWN', 'THE STATIC THINS ON THE PORCH RADIO', 'THE RIDGE GOES QUIET, LISTENING'],
  preservation: ['THE VALLEY SETTLES', 'THE QUIET HOLDS', 'THE WOODS LET OUT A BREATH'],
};

export const GUARDRAIL_TEXT: Record<'worship' | 'exploitation', string[]> = {
  worship: [
    'THE VALLEY IS LISTENING.',
    'Pine Holler is at a turning point. If you do this, the town and the ridge will be bound to each other for good: the Choir will hum in every home, and no outside buyer will cross the county line again.',
    'Crossing this line LOCKS THE HOLLOW CHOIR. The other paths\' exclusive gear and endings will be closed to you. Everything else (the campaign, Elias, the Rail Pass, the Deep Seam, the museum, the Ledger, every festival) stays open.',
  ],
  exploitation: [
    'THE VALLEY IS LISTENING.',
    'Pine Holler is at a turning point. If you sign, the ridge\'s secrets go out over the wire: buyers, crews and signal will come up the Elkins road, and the Quiet Zone will begin to fade.',
    'Crossing this line LOCKS STRIP THE RIDGE. The other paths\' exclusive gear and endings will be closed to you. Everything else (the campaign, Elias, the Rail Pass, the Deep Seam, the museum, the Ledger, every festival) stays open.',
  ],
};

export const EPILOGUE_CHOIR: readonly string[] = [
  'At dawn the fog does not lift from Pine Holler. It settles, the way a dog settles at the foot of a bed.',
  'The county letters stop coming. Nobody answers the ones that do. The Elkins road grows over at the bend, and the town lets it.',
  'In the Town Square the old fountain is a shrine now: a moth carved in white oak, a black hound carved in dark oak at its foot, candles hung from every lamp. Jackalopes doze on the bench. Something tall and pale folds itself under the gazebo every evening, like a guest who knows where the coats go.',
  'Up on the ridge, Elias sits by the warden cabin\'s window and listens. He can hear the town humming. He is not ready to come down to it. Not yet. Not without a light to carry.',
  'Pine Holler is not a town that has cryptids any more. It is a place where people and the wild keep the same hours.',
];

export const EPILOGUE_COMMERCIAL: readonly string[] = [
  'By the time the sun is up there are three news vans on Main Street, and a line outside the Whistle-Stop that goes round the block.',
  'Allegheny Wireless runs fibre up the old C&O grade. The porch radio still works, mostly. Some nights it only plays the weather from Elkins.',
  'Elias comes down to the platform at dawn, the way he promised. He has to push through a tour group to reach Agnes. He holds on to her anyway.',
  'Pine Holler is solvent for the first time since 1978. The museum has a gift shop with a gift shop. The ridge is quieter than it has ever been: not hushed, but empty, like a house after the movers.',
  'Some of them still come down to the creek at night. Fewer every year. You know the ones that do by name, and you never write those names down.',
];

/** Morning-after cards for the two new endings (epilogueCards adds these). */
export const PATH_EPILOGUE_CARD: Record<'choir' | 'commercial', string> = {
  choir: 'THE HOLLOW CHOIR: every lamp in the square burns violet-green after dusk now. The Choir gathers at the fountain shrine at eleven and hums until one, and the woods hum back.',
  commercial: 'STRIP THE RIDGE: Pine Hollow made the evening news in four states. Mabel bought a second griddle. Gideon sold the slag heap to a man from Ohio. The Quiet Zone sign by the station has a sticker over it now.',
};

/** The town's remarks, said once each (barks.ts). */
export const RES_BARKS: Record<string, string[]> = {
  worship_drift: [
    'Funny thing. I keep dreaming about the ridge. Not bad dreams. Just... the ridge, waiting.',
    'Somebody left a little paper lantern on the bench outside the Society last night. Didn\'t blow out all night, Agnes says.',
    'You hear the hum, on clear nights? Up past the Crossroads? I used to think it was the tower.',
  ],
  worship_locked: [
    'Eleven o\'clock at the fountain. You\'ll come? It\'s better with all of us.',
    'Had a Jackalope eat out of my hand this morning. Didn\'t even think twice about it. Neither did it.',
    'The county sent another man up. He turned round at the bend. Said the fog was "uncooperative."',
  ],
  exploit_drift: [
    'Fella at the diner asked if I knew where the Mothman sleeps. Offered me forty dollars. Forty!',
    'There\'s a man from Charleston photographing the Society\'s windows. Not the cases. The windows.',
    'You can get one bar of signal on the station roof now, if you stand on one leg.',
  ],
  exploit_locked: [
    'Tour bus at nine, tour bus at two. I\'ve started charging for the bathroom.',
    'Allegheny says we\'ll have streaming by spring. Lord help us all. I\'m excited.',
    'Haven\'t heard a whippoorwill in a month. Too many headlights, I guess.',
  ],
  preservation: [
    'Whatever you\'re doing out there, ranger, keep doing it. The woods feel like they\'re breathing easy.',
    'Saw a fox and a Jackalope drink from the same puddle on the trail. Didn\'t even look at each other. Like old neighbours.',
  ],
};

/** Festival nights, by path (who says what at the bonfire). */
export const FESTIVAL_RES: Record<'worship' | 'exploitation' | 'preservation', string> = {
  worship: 'The festival bonfire burns low and violet. Half the town is masked. When the music stops, nobody claps: they hum. Rare variants come right up to the firelight tonight.',
  exploitation: 'The festival has sponsors now: a banner for Allegheny Wireless over the bonfire, a camera crew by the gazebo. The rare ones keep to the treeline tonight.',
  preservation: 'The festival bonfire crackles, the fiddles go, and out past the lamplight the woods are full of eyes, curious and unafraid. Rare variants are out in numbers tonight.',
};

/* ---------------- Items ---------------- */


export const RES_ITEMS: readonly ItemDef[] = [
  { id: 'lantern_sigil', name: 'Lantern Sigil', kind: 'material', price: 0, stack: 20, desc: 'A copper ring wound round a sliver of quartz and a glowing cap. It hums when you hold it near your ear. Given to a townsperson, it asks them to join the Hollow Choir.' },
  { id: 'unburdened_lantern', name: 'Unburdened Lantern', kind: 'keepsake', price: 0, stack: 1, desc: 'Elias\'s radio key, wound into a lantern with silk and a Sigil. Carry it up Radio Ridge to the warden cabin, and give it to him.' },
  { id: 'exclusivity_ledger', name: 'Exclusivity Ledger', kind: 'keepsake', price: 0, stack: 1, desc: 'Allegheny Wireless & A. Voss Fine Prints: exclusive rights to the ridge, its signal and its pictures. Use it from the hotbar to sign it, or to tear it up.' },
  { id: 'tabloid_print', name: 'Tabloid Print', kind: 'material', price: 90, stack: 99, desc: 'A Flash-Rig shot, glossy and lurid. Buyers on the Elkins road pay well for them. Ship it.' },
  { id: 'collector_case', name: "Voss's Collector Case", kind: 'keepsake', price: 0, stack: 1, desc: 'Plum leather, a monogram: A.V. Tabloid prints sell for double while you walk the Strip the Ridge path.' },
  { id: 'signal_booster', name: 'Allegheny Signal Booster', kind: 'keepsake', price: 0, stack: 1, desc: 'A company-issue repeater in a weatherproof box. Shipments and prints pay 50% more while you walk the Strip the Ridge path.' },
  { id: 'quiet_stone', name: 'The Quiet Stone', kind: 'keepsake', price: 0, stack: 1, desc: 'A smooth fieldstone from the Wayside Altar, warm in your pocket. The valley knows your promise: encounters start 5 Startle calmer while you keep the quiet.' },
];

/* ---------------- Save state ---------------- */

/** Saved on `progress` (every field optional in the save, so older saves load as Keep the Quiet at 0%). */
export interface ResonanceSave {
  resonancePath: ResPath;
  /** 0-100: how far the valley has turned from Keep the Quiet toward `resonancePath`. */
  resonanceScore: number;
  /** Crossed the guardrail: the path can no longer be walked back. */
  resonanceLocked: boolean;
  /** The first Lantern Sigil has been given. */
  choirFounded: boolean;
  /** Choir members, in the order they joined (ChoirId). */
  convertedNpcs: string[];
  /** Boon id -> the day it holds; 'off_<altar>' -> the day of that altar's last offering. */
  altarBoons: Record<string, number>;
  /** The Unburdened Lantern has been made. */
  eliasLanternCrafted: boolean;
  /** Altars woken (altar ids). */
  altarsAwake: string[];
}

export function freshResonance(): ResonanceSave {
  return { resonancePath: 'preservation', resonanceScore: 0, resonanceLocked: false, choirFounded: false, convertedNpcs: [], altarBoons: {}, eliasLanternCrafted: false, altarsAwake: [] };
}

/** Defensive load: anything missing or malformed falls back to the fresh value. */
export function loadResonance(d: Partial<ResonanceSave> | undefined): ResonanceSave {
  const r = freshResonance();
  if (!d || typeof d !== 'object') return r;
  if (RES_PATHS.includes(d.resonancePath as ResPath)) r.resonancePath = d.resonancePath as ResPath;
  if (typeof d.resonanceScore === 'number' && isFinite(d.resonanceScore)) r.resonanceScore = Math.max(0, Math.min(100, d.resonanceScore));
  r.resonanceLocked = !!d.resonanceLocked && r.resonancePath !== 'preservation';
  r.choirFounded = !!d.choirFounded;
  r.convertedNpcs = Array.isArray(d.convertedNpcs) ? d.convertedNpcs.filter((x): x is string => typeof x === 'string' && x in CHOIR_BY_ID) : [];
  r.convertedNpcs = [...new Set(r.convertedNpcs)];
  if (d.altarBoons && typeof d.altarBoons === 'object') for (const [k, v] of Object.entries(d.altarBoons)) if (typeof v === 'number' && isFinite(v)) r.altarBoons[k] = v;
  r.eliasLanternCrafted = !!d.eliasLanternCrafted;
  r.altarsAwake = Array.isArray(d.altarsAwake) ? [...new Set(d.altarsAwake.filter((x): x is string => typeof x === 'string' && x in ALTAR_BY_ID))] : [];
  if (r.resonanceScore === 0 && !r.resonanceLocked) r.resonancePath = 'preservation';
  return r;
}
