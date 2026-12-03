/**
 * The Angler's table: every fish (and crab) that bites, where, when, and how it fights.
 *
 * `waters` are the kinds of water (see `waterAt` in engine/outdoors.ts); `when` gates a
 * species on the cast (time, season, weather, tide, where the bobber landed). `size` is
 * the shadow you see in the water and `behavior` is how it moves on the catch bar.
 * `len` is the usual length range in inches (lunkers can top it a little).
 */
import type { ItemDef } from './items';
import type { TidePhase } from '../engine/tide';
import type { TimeTag, Weather } from './weather';

export type Water = 'creek' | 'lake' | 'deep' | 'cave' | 'alpine' | 'bay';
export type FishSize = 'small' | 'medium' | 'large' | 'lunker';
export type Behavior = 'smooth' | 'darting' | 'sinker' | 'floater' | 'erratic';
export type FishRegion = 'valley' | 'barrens' | 'tidewater';

/** Everything known about one cast: the conditions a species checks. */
export interface CastCtx {
  tags: readonly TimeTag[];
  season: string;
  weather: Weather;
  /** Zones under the bobber (deep, lake, shoal, sandbar...). */
  zones: readonly string[];
  /** The bobber is 4+ tiles out (a long cast). */
  far: boolean;
  /** The bobber is on open water (not shallows or a flooded flat). */
  open: boolean;
  /** The tide right now (Tidewater only). */
  tide: TidePhase | null;
  /** A pier piling or a bell buoy within 3 tiles of the bobber. */
  structure: boolean;
  /** The bobber is in a bubble frenzy. */
  frenzy: boolean;
  map: string;
}

export interface FishInfo {
  id: string;
  waters: readonly Water[];
  weight: number;
  size: FishSize;
  behavior: Behavior;
  /** Usual length in inches [min, max]. */
  len: [number, number];
  /** 0..1: how hard it fights before rod and skill. */
  diff: number;
  region: FishRegion;
  /** Gate on the cast; absent = always. */
  when?: (c: CastCtx) => boolean;
  /** A weight multiplier for the cast (lunkers at high water, bluefish in a frenzy...). */
  boost?: (c: CastCtx) => number;
  rare?: boolean;
  /** Released, never kept (the endangered candy darter). */
  release?: boolean;
  /** The catalogue's hint line: where and when. */
  hint: string;
}

const day = (c: CastCtx) => c.tags.includes('DAY');
const dusk = (c: CastCtx) => c.tags.includes('DUSK');
const dawn = (c: CastCtx) => c.tags.includes('DAWN');
const night = (c: CastCtx) => c.tags.includes('NIGHT');
const wet = (c: CastCtx) => c.weather === 'RAIN' || c.weather === 'STORM';
const warm = (c: CastCtx) => c.season === 'Summer' || c.season === 'Fall';
const highWater = (c: CastCtx) => c.tide === 'HIGH' || c.tide === 'RISING';
const deepWater = (c: CastCtx) => c.zones.includes('deep') || (c.far && c.open);

export const FISHES: readonly FishInfo[] = [
  /* ---- Creeks ---- */
  { id: 'brook_trout', waters: ['creek', 'alpine'], weight: 5, size: 'small', behavior: 'darting', len: [6, 12], diff: 0.35, region: 'valley', hint: 'Cold creeks, any hour. Also the High Barrens brook.' },
  { id: 'creek_chub', waters: ['creek', 'lake', 'cave'], weight: 5, size: 'small', behavior: 'smooth', len: [3, 8], diff: 0.12, region: 'valley', hint: 'Creeks and still water, any hour.' },
  { id: 'mottled_sculpin', waters: ['creek'], weight: 4, size: 'small', behavior: 'sinker', len: [2.5, 5], diff: 0.2, region: 'valley', hint: 'Creek riffles, all day and night. Hugs the bottom.' },
  { id: 'blacknose_dace', waters: ['creek'], weight: 4, size: 'small', behavior: 'darting', len: [2, 4], diff: 0.25, region: 'valley', when: day, hint: 'Creeks, by day.' },
  { id: 'brown_trout', waters: ['creek'], weight: 3, size: 'medium', behavior: 'smooth', len: [10, 24], diff: 0.45, region: 'valley', when: (c) => dusk(c) || wet(c), hint: 'Creeks at dusk, or any time it rains.' },
  { id: 'candy_darter', waters: ['creek'], weight: 0.6, size: 'small', behavior: 'erratic', len: [2, 3.2], diff: 0.55, region: 'valley', rare: true, release: true,
    when: (c) => (c.season === 'Spring' || c.season === 'Summer') && c.weather === 'CLEAR' && !night(c), hint: 'Rare. Clear creek riffles, spring and summer days. Endangered: always let it go.' },
  /* ---- The bog lake & canal ---- */
  { id: 'smallmouth_bass', waters: ['lake', 'deep'], weight: 4, size: 'medium', behavior: 'darting', len: [10, 20], diff: 0.45, region: 'valley', hint: 'The bog lake, the canal and the deep pool.' },
  { id: 'bluegill', waters: ['lake'], weight: 5, size: 'small', behavior: 'smooth', len: [4, 10], diff: 0.15, region: 'valley', when: (c) => !night(c), hint: 'The bog lake and canal, by day.' },
  { id: 'pumpkinseed', waters: ['lake'], weight: 4, size: 'small', behavior: 'floater', len: [4, 9], diff: 0.2, region: 'valley', when: (c) => !night(c), hint: 'The bog lake and canal, by day. Feeds near the top.' },
  { id: 'black_crappie', waters: ['lake'], weight: 3, size: 'medium', behavior: 'smooth', len: [6, 14], diff: 0.35, region: 'valley', when: (c) => dawn(c) || dusk(c), hint: 'The bog lake at dawn and dusk.' },
  { id: 'channel_catfish', waters: ['lake', 'deep'], weight: 4, size: 'large', behavior: 'sinker', len: [14, 30], diff: 0.5, region: 'valley', when: night, hint: 'The lake and deep pool after dark.' },
  /* ---- The deep pool ---- */
  { id: 'rock_bass', waters: ['deep'], weight: 4, size: 'small', behavior: 'darting', len: [6, 11], diff: 0.35, region: 'valley', when: (c) => day(c) || dusk(c), hint: 'The deep pool, day and dusk.' },
  { id: 'walleye', waters: ['deep'], weight: 3, size: 'large', behavior: 'sinker', len: [14, 28], diff: 0.55, region: 'valley', when: (c) => night(c) || c.weather === 'FOG' || wet(c), hint: 'The deep pool at night, or in fog or rain.' },
  { id: 'muskie', waters: ['deep'], weight: 1, size: 'lunker', behavior: 'erratic', len: [30, 50], diff: 0.85, region: 'valley', rare: true, boost: (c) => (c.far ? 1.6 : 1), hint: 'Rare. The deep pool, any hour. Cast long.' },
  { id: 'longnose_gar', waters: ['deep'], weight: 0.8, size: 'lunker', behavior: 'erratic', len: [24, 60], diff: 0.8, region: 'valley', rare: true,
    when: (c) => warm(c) && dusk(c), hint: 'Rare. The deep pool at dusk, summer and fall.' },
  /* ---- The Old Works (cave water) ---- */
  { id: 'cave_crayfish', waters: ['cave'], weight: 5, size: 'small', behavior: 'sinker', len: [2, 5], diff: 0.15, region: 'valley', hint: 'The black lake of the Old Works.' },
  { id: 'blind_cavefish', waters: ['cave'], weight: 2, size: 'medium', behavior: 'floater', len: [2, 4], diff: 0.6, region: 'valley', hint: 'The black lake of the Old Works. Shy and quick.' },
  /* ---- The High Barrens (Rail Pass Stop 1) ---- */
  { id: 'golden_trout', waters: ['alpine'], weight: 4, size: 'medium', behavior: 'darting', len: [10, 20], diff: 0.45, region: 'barrens', hint: 'The High Barrens brook and the snowmelt pool.' },
  { id: 'alpine_char', waters: ['alpine'], weight: 2, size: 'medium', behavior: 'sinker', len: [10, 22], diff: 0.55, region: 'barrens', hint: 'Deep, cold pools on the Barrens.' },
  /* ---- Tidewater (Rail Pass Stop 2) ---- */
  { id: 'blue_crab', waters: ['bay'], weight: 4, size: 'small', behavior: 'darting', len: [4, 8], diff: 0.2, region: 'tidewater', hint: 'Anywhere in the marsh and the bay shallows.' },
  { id: 'oyster_toadfish', waters: ['bay'], weight: 2, size: 'small', behavior: 'sinker', len: [6, 12], diff: 0.25, region: 'tidewater', hint: 'Around oyster shell and the old pier.', boost: (c) => (c.structure ? 2 : 1) },
  { id: 'atlantic_croaker', waters: ['bay'], weight: 5, size: 'small', behavior: 'smooth', len: [8, 16], diff: 0.2, region: 'tidewater', when: (c) => !night(c), hint: 'The marsh guts and the bay, by day. It croaks.' },
  { id: 'summer_flounder', waters: ['bay'], weight: 3, size: 'medium', behavior: 'sinker', len: [14, 26], diff: 0.45, region: 'tidewater',
    when: (c) => c.map === 'TIDEWATER_BAY' && (day(c) || dusk(c)) && (c.zones.includes('sandbar') || c.zones.includes('shoal') || !c.open), hint: 'Sandy flats and shoals off the bay beach, day and dusk.' },
  { id: 'weakfish', waters: ['bay'], weight: 3, size: 'medium', behavior: 'darting', len: [12, 26], diff: 0.45, region: 'tidewater', when: (c) => c.map !== 'TIDEWATER_MARSH' && (dawn(c) || dusk(c)), hint: 'The bay and harbor at dawn and dusk.' },
  { id: 'striped_bass', waters: ['bay'], weight: 2, size: 'large', behavior: 'smooth', len: [18, 40], diff: 0.55, region: 'tidewater', when: (c) => c.map !== 'TIDEWATER_MARSH' || highWater(c), boost: (c) => (c.structure ? 1.6 : 1), hint: 'The bay and the coal pier; the marsh at high water.' },
  { id: 'bluefish', waters: ['bay'], weight: 2, size: 'medium', behavior: 'erratic', len: [12, 30], diff: 0.6, region: 'tidewater', when: (c) => c.map !== 'TIDEWATER_MARSH' && c.open && (day(c) || c.weather === 'FOG'), boost: (c) => (c.frenzy ? 4 : 1), hint: 'Open bay water by day or in fog. Chases bubble frenzies.' },
  { id: 'red_drum', waters: ['bay'], weight: 1.6, size: 'large', behavior: 'sinker', len: [18, 45], diff: 0.65, region: 'tidewater', when: (c) => (dusk(c) || night(c)) && deepWater(c), boost: (c) => (highWater(c) ? 2 : 1), hint: 'Deep channels at dusk and night, best on a high or rising tide.' },
  { id: 'cobia', waters: ['bay'], weight: 0.7, size: 'lunker', behavior: 'erratic', len: [30, 60], diff: 0.85, region: 'tidewater', rare: true,
    when: (c) => c.map === 'TIDEWATER_BAY' && warm(c) && !night(c) && c.zones.includes('deep') && c.structure, boost: (c) => (highWater(c) ? 1.8 : 1), hint: 'Rare. The deepest outer bay by the bell buoys, summer and fall days.' },
];

export const FISH_BY_ID: Readonly<Record<string, FishInfo>> = Object.fromEntries(FISHES.map((f) => [f.id, f]));

/** Every fish's size (for shadows): lunkers and large fish also grow on a high or rising tide. */
export const SIZE_RANK: Record<FishSize, number> = { small: 0, medium: 1, large: 2, lunker: 3 };

/* ------------------------------------------------------------------ */
/* New items                                                           */
/* ------------------------------------------------------------------ */

export const FISH_ITEMS: readonly ItemDef[] = [
  { id: 'mottled_sculpin', name: 'Mottled Sculpin', kind: 'forage', price: 14, stack: 99, desc: 'A big-headed, bug-eyed little bottom fish, mottled like a creek stone. It props itself on its fins in the riffles.' },
  { id: 'blacknose_dace', name: 'Blacknose Dace', kind: 'forage', price: 10, stack: 99, desc: 'A slip of a minnow with a black stripe nose to tail. Quick as a thought.' },
  { id: 'brown_trout', name: 'Brown Trout', kind: 'forage', price: 55, stack: 99, desc: 'A butter-brown trout with red and black spots. Brought over from Europe in the 1880s; wary, and bites best at dusk or in the rain.' },
  { id: 'candy_darter', name: 'Candy Darter', kind: 'forage', price: 0, stack: 99, desc: 'Barred red, blue-green and orange like a stick of rock candy. Endangered. You let it go.' },
  { id: 'bluegill', name: 'Bluegill', kind: 'forage', price: 16, stack: 99, desc: 'A palm-sized sunfish with a dark ear flap and a blue chin. Every child\'s first fish.' },
  { id: 'pumpkinseed', name: 'Pumpkinseed Sunfish', kind: 'forage', price: 18, stack: 99, desc: 'Orange-bellied, blue-streaked, with a bright red spot on the ear. Feeds near the top.' },
  { id: 'black_crappie', name: 'Black Crappie', kind: 'forage', price: 30, stack: 99, desc: 'A speckled, papery-mouthed panfish that schools at dawn and dusk. Sweet, white fillets.' },
  { id: 'rock_bass', name: 'Rock Bass', kind: 'forage', price: 26, stack: 99, desc: 'The "redeye": a thick little bass with ruby eyes that lives among the rocks of the deep pool.' },
  { id: 'walleye', name: 'Walleye', kind: 'forage', price: 70, stack: 99, desc: 'Glassy-eyed and golden, it sees in the dark and bites at night and in murky weather.' },
  { id: 'longnose_gar', name: 'Longnose Gar', kind: 'forage', price: 140, stack: 99, desc: 'A living fossil: armoured in diamond scales, all needle-toothed snout. Basks at dusk in summer.' },
  // ---- Stove dishes ----
  { id: 'crispy_panfish', name: 'Crispy Panfish', kind: 'food', price: 70, stack: 20, edible: 50, buff: 'haul', desc: '+50 energy. Long Haul: tools cost 1 energy today. Little fish fried whole in brown butter till the fins crunch.' },
  { id: 'dace_cakes', name: 'Dace & Ramp Fish Cakes', kind: 'food', price: 60, stack: 20, edible: 45, buff: 'stealth', desc: '+45 energy. Stealth: -25% Startle gains today. Minnows, ramps and egg, pattied and pan-fried.' },
  { id: 'herb_walleye', name: 'Herb-Baked Walleye', kind: 'food', price: 150, stack: 20, edible: 80, buff: 'calm', desc: '+80 energy. Steady Nerves: +20% Trust gains today. Baked in butter under a blanket of mountain mint.' },
  { id: 'trout_chowder', name: 'Smoked Trout Chowder', kind: 'food', price: 140, stack: 20, edible: 95, buff: 'lucky', desc: '+95 energy. Lucky: double Rare Variant odds today. Trout smoked over the stove, corn and fresh milk.' },
  { id: 'antique_tackle', name: 'Antique Fishing Tackle', kind: 'material', price: 90, stack: 99, desc: 'A tin of old tackle off the bottom: a wooden plug lure, a brass spoon, a hand-tied fly. Somebody\'s granddad lost this.' },
];

/** Tidewater fish: live in the bushel basket like the rest of the Rail Pass finds. */
export const TIDE_FISH_ITEMS: readonly ItemDef[] = [
  { id: 'atlantic_croaker', name: 'Atlantic Croaker', kind: 'forage', price: 22, stack: 99, desc: 'A silvery-bronze drum that grunts when you lift it out of the water. The bay\'s bread-and-butter fish.' },
  { id: 'summer_flounder', name: 'Summer Flounder (Fluke)', kind: 'forage', price: 50, stack: 99, desc: 'Flat, with both eyes on top: it lies buried in the sand and changes colour to match it.' },
  { id: 'weakfish', name: 'Weakfish (Sea Trout)', kind: 'forage', price: 45, stack: 99, desc: 'Speckled purple and gold; called "weak" for its soft mouth, which tears free of a hook.' },
  { id: 'bluefish', name: 'Bluefish', kind: 'forage', price: 40, stack: 99, desc: 'Blue-green and all teeth. Bluefish run in packs and churn the water white chasing bait.' },
  { id: 'red_drum', name: 'Red Drum (Channel Bass)', kind: 'forage', price: 80, stack: 99, desc: 'Copper-red with a black spot by the tail. Big ones drum so loud you can hear them through a hull.' },
  { id: 'cobia', name: 'Cobia', kind: 'forage', price: 180, stack: 99, desc: 'A long brown fish like a shark at a glance, that loves to cruise round buoys and pilings. The bay\'s summer trophy.' },
];
