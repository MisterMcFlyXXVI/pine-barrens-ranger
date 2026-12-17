/**
 * The homestead expansion: crop seasons, fruit trees, berry canes, the small
 * barn and its animals, fertilizers, and the new goods and stove recipes.
 * Data only (engine: src/engine/farm.ts, art: src/graphics/farmSprites.ts).
 * Must not import items.ts (items.ts imports this file).
 */
import type { ItemDef } from './items';

export const SEASON_NAMES = ['Spring', 'Summer', 'Fall', 'Winter'] as const;

/** Each crop's home seasons: full speed there, half speed anywhere else. Nothing dies. */
export const CROP_SEASONS: Record<string, readonly number[]> = {
  clover: [0, 1], catnip: [0, 1], moss: [0, 2], corn: [1], shroom: [2, 3],
  pepper: [1], cranberry: [2, 3], sorghum: [1, 2], moonberry: [2, 3],
  tobacco: [1, 2], squash: [2, 3],
};

export function seasonsLabel(s: readonly number[]): string {
  return s.map((k) => SEASON_NAMES[k]).join(' & ');
}

/** Days a bed lies tilled and empty before it goes back to grass (or plain soil in the old garden). */
export const IDLE_REVERT = 3;

/* ------------------------------------------------------------------ */
/* Fruit trees                                                         */
/* ------------------------------------------------------------------ */

export type TreeKind = 'apple' | 'pawpaw' | 'pear' | 'peach' | 'persimmon';

export interface TreeDef {
  id: TreeKind;
  name: string;
  sapling: string;
  fruit: string;
  /** Fruiting seasons. */
  seasons: readonly number[];
  /** Fruit and leaf colours for the art. */
  fruitColor: number;
  blossom: number;
}

/** Days from sapling to a bearing tree (about one season). */
export const TREE_MATURE = 28;
/** Fruit a tree holds before it stops setting more. */
export const TREE_MAX_FRUIT = 3;

export const TREES: readonly TreeDef[] = [
  { id: 'apple', name: 'Golden Delicious Apple', sapling: 'sapling_apple', fruit: 'wild_apple', seasons: [2], fruitColor: 7, blossom: 6 },
  { id: 'pawpaw', name: 'Pawpaw', sapling: 'sapling_pawpaw', fruit: 'pawpaw', seasons: [2], fruitColor: 8, blossom: 10 },
  { id: 'pear', name: 'Pear', sapling: 'sapling_pear', fruit: 'pear', seasons: [1], fruitColor: 7, blossom: 6 },
  { id: 'peach', name: 'Peach', sapling: 'sapling_peach', fruit: 'peach', seasons: [1], fruitColor: 8, blossom: 15 },
  { id: 'persimmon', name: 'American Persimmon', sapling: 'sapling_persimmon', fruit: 'persimmon', seasons: [2, 3], fruitColor: 8, blossom: 7 },
];
export const TREE_BY_ID: Record<TreeKind, TreeDef> = Object.fromEntries(TREES.map((t) => [t.id, t])) as Record<TreeKind, TreeDef>;
export const TREE_BY_SAPLING: Record<string, TreeDef> = Object.fromEntries(TREES.map((t) => [t.sapling, t]));

/* ------------------------------------------------------------------ */
/* Berry canes                                                         */
/* ------------------------------------------------------------------ */

export type CaneKind = 'blackberry' | 'raspberry';
export interface CaneDef { id: CaneKind; name: string; start: string; fruit: string; color: number }
export const CANES: readonly CaneDef[] = [
  { id: 'blackberry', name: 'Blackberry Canes', start: 'cane_blackberry', fruit: 'blackberry', color: 0 },
  { id: 'raspberry', name: 'Wild Raspberry Canes', start: 'cane_raspberry', fruit: 'raspberry', color: 10 },
];
export const CANE_BY_START: Record<string, CaneDef> = Object.fromEntries(CANES.map((c) => [c.start, c]));
export const CANE_BY_ID: Record<CaneKind, CaneDef> = Object.fromEntries(CANES.map((c) => [c.id, c])) as Record<CaneKind, CaneDef>;
/** Days before a new patch bears; days between pickings in summer; chance a night that a patch sends up a new cane; most patches. */
export const CANE_SETTLE = 7;
export const CANE_REPICK = 3;
export const CANE_SPREAD = 0.04;
export const CANE_MAX = 30;

/* ------------------------------------------------------------------ */
/* The small barn                                                      */
/* ------------------------------------------------------------------ */

/** The barn's footprint (anchor bottom-left), its paddock fence and the gate gap. */
export interface TileRect { x: number; y: number; w: number; h: number }
export const BARN: TileRect = { x: 9, y: 14, w: 4, h: 3 };
export const PADDOCK: TileRect = { x: 7, y: 16, w: 9, h: 8 };
export const GATE: { x: number; y: number } = { x: 15, y: 20 };
export const LOFT_MAX = 60;
export const MANURE_MAX = 12;

export type AnimalKind = 'goat' | 'cow';
export interface AnimalDef { kind: AnimalKind; name: string; price: number; milk: string; desc: string }
export const ANIMALS: Record<AnimalKind, AnimalDef> = {
  goat: { kind: 'goat', name: 'Clementine', price: 400, milk: 'goat_milk', desc: 'a Nubian doe with ears like a spaniel' },
  cow: { kind: 'cow', name: 'Buttercup', price: 1200, milk: 'cow_milk', desc: 'a Jersey heifer the colour of a fawn' },
};
/** Days with the goat before Esther will part with a cow. */
export const COW_AFTER = 7;

export const HEN_NAMES = ['Dolly', 'Loretta', 'Patsy', 'Tammy', 'Reba', 'June'] as const;

/* ------------------------------------------------------------------ */
/* Items                                                               */
/* ------------------------------------------------------------------ */

const sapling = (id: string, name: string, fruitWhen: string, extra = ''): ItemDef => ({
  id, name: `${name} Sapling`, kind: 'placeable', price: 0, stack: 9,
  desc: `Plant it in the Cabin Yard with clear ground all around it. Bears in about a season, then fruits every ${fruitWhen}, year after year.${extra}`,
});

export const FARM_ITEMS: readonly ItemDef[] = [
  // Fertilizers
  { id: 'compost', name: 'Rich Compost', kind: 'material', price: 10, stack: 99, desc: 'Black, crumbly and alive. Use it on a tilled bed: better odds of Silver crops.' },
  { id: 'wood_ash', name: 'Wood Ash', kind: 'material', price: 6, stack: 99, desc: 'Sifted stove ash, full of potash. Use it on a tilled bed: the crop grows about a quarter faster.' },
  { id: 'manure', name: 'Barn Manure', kind: 'material', price: 12, stack: 99, desc: 'Well-rotted and steaming on a cold morning. Use it on a tilled bed: real odds of Gold crops.' },
  // Fruit trees & canes
  sapling('sapling_apple', 'Golden Delicious', 'fall', ' The Golden Delicious was found in Clay County, West Virginia, in 1912.'),
  sapling('sapling_pawpaw', 'Pawpaw', 'fall'),
  sapling('sapling_pear', 'Pear', 'summer'),
  sapling('sapling_peach', 'Peach', 'summer'),
  sapling('sapling_persimmon', 'American Persimmon', 'fall into winter', ' Before the first frost the fruit is chalk-mouth bitter; after it, honey.'),
  { id: 'cane_blackberry', name: 'Blackberry Cane', kind: 'placeable', price: 0, stack: 20, desc: 'A thorny root-cutting. Plant it in the yard: it fruits every summer and slowly spreads into the open ground beside it.' },
  { id: 'cane_raspberry', name: 'Wild Raspberry Cane', kind: 'placeable', price: 0, stack: 20, desc: 'A black-cap raspberry cutting. Plant it in the yard: it fruits every summer and slowly spreads into the open ground beside it.' },
  // Fruit
  { id: 'pear', name: 'Pear', kind: 'forage', price: 32, stack: 99, edible: 14, desc: 'An old Seckel-type pear, small and spicy-sweet. Something small in the orchard will take it, at a pinch.' },
  { id: 'peach', name: 'Peach', kind: 'forage', price: 38, stack: 99, edible: 16, desc: 'Fuzzy, blushing, and running down your wrist before you finish it.' },
  { id: 'persimmon', name: 'Ripe Persimmon', kind: 'forage', price: 45, stack: 99, edible: 20, desc: 'Soft as pudding after the frost and sweet as dates. The seeds, split, forecast the winter: spoon, fork or knife.' },
  { id: 'green_persimmon', name: 'Unripe Persimmon', kind: 'forage', price: 6, stack: 99, desc: 'Picked before the first frost. One bite and your whole mouth turns to chalk. Wait for the frost.' },
  { id: 'blackberry', name: 'Blackberries', kind: 'forage', price: 22, stack: 99, edible: 10, desc: 'Fat, black, warm from the sun. Worth every scratch.' },
  { id: 'raspberry', name: 'Wild Raspberries', kind: 'forage', price: 26, stack: 99, edible: 10, desc: 'Black-cap raspberries, seedy and intense. The good jam kind.' },
  // Barn
  { id: 'hay', name: 'Hay', kind: 'material', price: 4, stack: 99, desc: 'Cut and cured meadow grass. Fork it into the barn loft and the animals eat from it every night they can\'t graze.' },
  { id: 'goat_milk', name: 'Goat Milk', kind: 'food', price: 70, stack: 50, edible: 25, desc: '+25 energy. Rich and a little grassy. Churn it, press it, or drink it.' },
  { id: 'cow_milk', name: 'Fresh Milk', kind: 'food', price: 90, stack: 50, edible: 30, desc: '+30 energy. Jersey milk, the cream rising before you get it to the house.' },
  { id: 'butter', name: 'Churned Butter', kind: 'food', price: 160, stack: 50, edible: 30, desc: '+30 energy. Pale gold, salted, pressed with a wooden mold of a wheat sheaf.' },
  { id: 'cheese', name: 'Farmhouse Cheese', kind: 'food', price: 230, stack: 50, edible: 50, desc: '+50 energy. A cloth-bound wheel of cow\'s milk cheese. Ages well on a root cellar rack.' },
  { id: 'goat_cheese', name: 'Goat Cheese', kind: 'food', price: 190, stack: 50, edible: 45, desc: '+45 energy. Soft, tangy, rolled in wild thyme. Ages well on a root cellar rack.' },
  // Egg dishes (stove)
  { id: 'fried_eggs', name: 'Fried Eggs', kind: 'food', price: 50, stack: 20, edible: 45, desc: '+45 energy. Two eggs in bacon grease, crispy at the edges, runny in the middle.' },
  { id: 'biscuits_gravy', name: 'Biscuits & Gravy', kind: 'food', price: 140, stack: 20, edible: 95, buff: 'haul', desc: '+95 energy. Long Haul. Sausage gravy, black pepper, and biscuits that could stop a door.' },
  { id: 'spring_scramble', name: 'Spring Ramp Scramble', kind: 'food', price: 75, stack: 20, edible: 60, buff: 'stealth', desc: '+60 energy. Stealth. Ramps and eggs in a cast-iron skillet: the smell of a West Virginia April.' },
  { id: 'deviled_eggs', name: 'Deviled Eggs', kind: 'food', price: 95, stack: 20, edible: 50, buff: 'calm', desc: '+50 energy. Steady Nerves. Paprika on top, the way every church supper has them.' },
  { id: 'berry_cobbler', name: 'Berry Cobbler', kind: 'food', price: 150, stack: 20, edible: 80, buff: 'lucky', desc: '+80 energy. Lucky. Blackberries under a biscuit crust, purple juice bubbling up the sides.' },
];

/** Shop stock: the Outfitter (saplings, canes, fertilizer, hay) and Esther's barn goods. */
export const FARM_STORE_STOCK: ReadonlyArray<{ id: string; cost: number; qty?: number }> = [
  { id: 'sapling_apple', cost: 380 }, { id: 'sapling_pear', cost: 420 }, { id: 'sapling_peach', cost: 450 },
  { id: 'cane_blackberry', cost: 90 }, { id: 'compost', cost: 25, qty: 2 }, { id: 'wood_ash', cost: 20, qty: 2 }, { id: 'hay', cost: 30, qty: 5 },
];
/** Opa Walter's native trees and canes (his porch, the bald, or at home). */
export const WALTER_FARM_STOCK: ReadonlyArray<{ id: string; cost: number }> = [
  { id: 'sapling_pawpaw', cost: 400 }, { id: 'sapling_persimmon', cost: 480 }, { id: 'cane_raspberry', cost: 100 },
];
