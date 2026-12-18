/**
 * Artisan goods, machines, tree taps, cellar aging and the cabin's new rooms.
 * Data only: the engine is src/engine/artisan.ts, the art src/graphics/artisanSprites.ts.
 * (This file must not import items.ts: items.ts imports it.)
 */
import type { ItemDef } from './items';
import { DRYING_RECIPES, BARREL_RECIPES, SEASONED_RECIPES } from './tobacco';

/* ------------------------------------------------------------------ */
/* New items                                                           */
/* ------------------------------------------------------------------ */

export const ARTISAN_ITEMS: readonly ItemDef[] = [
  // Tree taps
  { id: 'tree_tap', name: 'Tree Tap & Pail', kind: 'placeable', price: 0, stack: 20, desc: 'A copper spile and a tin pail. Face a maple, birch or pitch pine and press A to tap it. Come back every few days.' },
  { id: 'maple_sap', name: 'Maple Sap', kind: 'forage', price: 18, stack: 99, desc: 'Thin, faintly sweet sap from a sugar maple. Boil it down in the apple butter kettle, or sell it as is.' },
  { id: 'birch_water', name: 'Birch Water', kind: 'forage', price: 14, stack: 99, edible: 15, desc: '+15 energy. Clear, cold and very slightly sweet, straight from a sweet birch.' },
  // Sorghum
  { id: 'sorghum_cane', name: 'Sorghum Cane', kind: 'crop', price: 30, stack: 99, desc: 'Tall red-headed cane. Run it through the sorghum mill for syrup.' },
  // Machine goods
  { id: 'apple_butter', name: 'Spiced Apple Butter', kind: 'food', price: 140, stack: 50, edible: 45, buff: 'lucky', desc: '+45 energy. Lucky: double Rare Variant odds today. Dark, thick and cinnamon-heavy, stirred for hours in copper. Ages well in the root cellar.' },
  { id: 'maple_syrup', name: 'Maple Syrup', kind: 'food', price: 120, stack: 50, edible: 30, desc: '+30 energy. Forty gallons of sap to one of syrup, give or take. Worth it.' },
  { id: 'sweet_cider', name: 'Sweet Cider', kind: 'food', price: 85, stack: 50, edible: 30, desc: '+30 energy. Cloudy, fresh-pressed Golden Delicious. The Albatwitch would trade its soul for a jug. Ages well in the root cellar.' },
  { id: 'cranberry_cordial', name: 'Cranberry Cordial', kind: 'food', price: 95, stack: 50, edible: 28, desc: '+28 energy. Bright, tart, Glades-red. Esther says it fixes everything but heartbreak.' },
  { id: 'sorghum_syrup', name: 'Golden Sorghum Syrup', kind: 'food', price: 130, stack: 50, edible: 35, desc: '+35 energy. Biscuit gold, thick as August. Every holler used to have a mill.' },
  { id: 'pickled_ramps', name: 'Pickled Ramps', kind: 'food', price: 70, stack: 50, edible: 25, desc: '+25 energy. Spring in a jar, garlic-loud. Something that weeps in the rainy woods will not resist.' },
  { id: 'chow_chow', name: 'Chow-Chow', kind: 'food', price: 110, stack: 50, edible: 35, desc: '+35 energy. Sweet-hot mountain relish of corn and peppers. Goes on beans, goes on everything.' },
  { id: 'canned_goods', name: 'Canned Mushrooms', kind: 'food', price: 120, stack: 50, edible: 40, desc: '+40 energy. Glow-shrooms put up in brine. They still glow a little, in the dark of the pantry.' },
  { id: 'smoked_egg', name: 'Smoked Egg', kind: 'food', price: 45, stack: 50, edible: 35, desc: '+35 energy. Brown eggs hung in hickory smoke until the whites turn amber and taste of campfire.' },
  { id: 'smoked_cheese', name: 'Smoked Cheese', kind: 'food', price: 260, stack: 50, edible: 60, desc: '+60 energy. A wheel of farmhouse cheese smoked over hickory until the rind goes gold.' },
  { id: 'lantern_fuel', name: 'High-Proof Lantern Fuel', kind: 'material', price: 260, stack: 50, desc: 'For lantern fuel. Strictly. In the Deep Seam a splash fills your headlamp twice over. Ages well in the root cellar. Sells very well, quietly.' },
  // Darkroom
  { id: 'darkroom_chems', name: 'Developer & Fixer', kind: 'material', price: 6, stack: 99, desc: 'A paper packet of developer and a bottle of fixer: enough to develop one roll in a home darkroom. Caleb stocks them.' },
  // Kitchen meals (multi-ingredient)
  { id: 'sunday_supper', name: 'Sunday Supper', kind: 'food', price: 240, stack: 20, edible: 160, buff: 'haul', desc: '+160 energy. Long Haul. Venison, ramps, corn and an egg custard after. You will want a nap.' },
  { id: 'stack_cake', name: 'Apple Stack Cake', kind: 'food', price: 260, stack: 20, edible: 120, buff: 'lucky', desc: '+120 energy. Lucky. Seven thin layers with apple butter between. A wedding cake, in the old days.' },
  { id: 'biscuits_sorghum', name: 'Biscuits & Sorghum', kind: 'food', price: 180, stack: 20, edible: 110, buff: 'calm', desc: '+110 energy. Steady Nerves. Hot biscuits, cold butter, a river of sorghum.' },
  { id: 'ramp_scramble', name: 'Ramp & Egg Scramble', kind: 'food', price: 90, stack: 20, edible: 70, buff: 'stealth', desc: '+70 energy. Stealth. The cryptids smell you coming from a mile off. Somehow it helps.' },
];

export const SORGHUM_CROP = { id: 'sorghum', name: 'Sorghum', seed: 'seed_sorghum', produce: 'sorghum_cane', days: 6, seedPrice: 40, sellPrice: 30, yield: [2, 3] as [number, number], lore: 'Mill it into syrup.' };

/* ------------------------------------------------------------------ */
/* Machines                                                            */
/* ------------------------------------------------------------------ */

export type MachineId = 'kettle' | 'press' | 'mill' | 'canner' | 'still' | 'churn' | 'cheese' | 'coke' | 'drying' | 'barrel' | 'seasoned';

export interface Process { inputs: Array<[string, number]>; out: string; n: number; days: number }

export const MACHINES: Record<MachineId, { name: string; item: string; verb: string; recipes: readonly Process[] }> = {
  kettle: { name: 'Copper Apple Butter Kettle', item: 'deco_kettle', verb: 'simmering', recipes: [
    { inputs: [['wild_apple', 3], ['sweet_sap', 1]], out: 'apple_butter', n: 2, days: 2 },
    { inputs: [['wild_apple', 3], ['maple_sap', 1]], out: 'apple_butter', n: 2, days: 2 },
    { inputs: [['maple_sap', 4]], out: 'maple_syrup', n: 1, days: 1 },
  ] },
  press: { name: 'Timber Cider Press', item: 'deco_press', verb: 'pressing', recipes: [
    { inputs: [['wild_apple', 3]], out: 'sweet_cider', n: 2, days: 1 },
    { inputs: [['cranberries', 4]], out: 'cranberry_cordial', n: 2, days: 1 },
  ] },
  mill: { name: 'Cast-Iron Sorghum Mill', item: 'deco_mill', verb: 'boiling down', recipes: [
    { inputs: [['sorghum_cane', 3]], out: 'sorghum_syrup', n: 1, days: 2 },
  ] },
  canner: { name: 'Canning Rack & Mason Jars', item: 'deco_canner', verb: 'sealing', recipes: [
    { inputs: [['wild_onion', 3]], out: 'pickled_ramps', n: 2, days: 2 },
    { inputs: [['sweet_corn', 2], ['ghost_pepper', 1]], out: 'chow_chow', n: 2, days: 2 },
    { inputs: [['glow_shroom', 3]], out: 'canned_goods', n: 2, days: 2 },
  ] },
  still: { name: 'Copper Mountain Still', item: 'deco_still', verb: 'running', recipes: [
    { inputs: [['sweet_corn', 4]], out: 'lantern_fuel', n: 1, days: 3 },
    { inputs: [['wild_apple', 5]], out: 'lantern_fuel', n: 1, days: 3 },
    { inputs: [['cranberries', 6]], out: 'lantern_fuel', n: 1, days: 3 },
  ] },
  coke: { name: 'Beehive Coke Oven', item: 'deco_coke_oven', verb: 'baking down', recipes: [
    { inputs: [['coal_lump', 3]], out: 'calcined_coal', n: 2, days: 1 },
  ] },
  drying: { name: 'Tobacco Hang Drying Rack', item: 'deco_drying_rack', verb: 'curing', recipes: DRYING_RECIPES },
  barrel: { name: 'Charred Oak Whiskey Barrel', item: 'deco_whiskey_barrel', verb: 'aging', recipes: BARREL_RECIPES },
  seasoned: { name: 'Seasoned Whiskey Barrel', item: 'deco_seasoned_barrel', verb: 'fermenting', recipes: SEASONED_RECIPES },
  churn: { name: 'Butter Churn', item: 'deco_churn', verb: 'churning', recipes: [
    { inputs: [['cow_milk', 2]], out: 'butter', n: 1, days: 1 },
    { inputs: [['goat_milk', 2]], out: 'butter', n: 1, days: 1 },
  ] },
  cheese: { name: 'Cheese Press', item: 'deco_cheese', verb: 'pressing', recipes: [
    { inputs: [['cow_milk', 3]], out: 'cheese', n: 1, days: 3 },
    { inputs: [['goat_milk', 3]], out: 'goat_cheese', n: 1, days: 2 },
  ] },
};

/** Goods the root cellar's racks will age from plain to Silver to Gold (cheese, butter, and Tidewater dairy). */
export const AGEABLE: ReadonlySet<string> = new Set(['apple_butter', 'sweet_cider', 'lantern_fuel', 'cheese', 'goat_cheese', 'tide_cheese', 'tide_butter', 'maple_syrup', 'sorghum_syrup', 'aged_whiskey']);
/** Cellar Master: taking these down has a 25% chance of one extra piece. */
export const CELLAR_BONUS: ReadonlySet<string> = new Set(['tide_cheese', 'tide_butter']);
/** Days on a rack for each grade step (Cellar Master: 25% faster). */
export const AGE_DAYS = 7;

/* ------------------------------------------------------------------ */
/* Tree taps                                                           */
/* ------------------------------------------------------------------ */

export const TAP_YIELD: Record<'maple' | 'birch' | 'pine', { out: string; every: number; name: string }> = {
  maple: { out: 'maple_sap', every: 2, name: 'sugar maple' },
  birch: { out: 'birch_water', every: 3, name: 'sweet birch' },
  pine: { out: 'pine_resin', every: 3, name: 'pitch pine' },
};

/* ------------------------------------------------------------------ */
/* Cabin & outbuilding upgrades (Workbench HOME tab)                   */
/* ------------------------------------------------------------------ */

export type UpgradeId = 'kitchen' | 'study' | 'cellar' | 'shed' | 'barn';

export interface CabinUpgrade { id: UpgradeId; name: string; gold: number; mats: Array<[string, number]>; desc: string; done: string; needs?: UpgradeId }

export const CABIN_UPGRADES: readonly CabinUpgrade[] = [
  { id: 'shed', name: 'Artisan Shed', gold: 300, mats: [['timber', 10], ['iron_nail', 6]],
    desc: 'Caleb cuts the padlock off the old tool shed, patches the roof and sets a workbench along one wall. Machines can go inside, out of the weather.',
    done: 'The old tool shed stands open and swept, with a new door on new hinges. Caleb has chalked "ARTISAN SHED" on the lintel, a little crooked.' },
  { id: 'kitchen', name: 'Full Kitchen', gold: 600, mats: [['timber', 14], ['iron_nail', 8], ['field_stone', 10]],
    desc: 'A real kitchen off the west wall: a big six-lid range, a pantry, and room to cook the long recipes, three and four ingredients at a time.',
    done: 'There is a door in the west wall now, and behind it a kitchen that smells of new pine and stove black. The big range is already warm.' },
  { id: 'study', name: 'Side Study', gold: 800, mats: [['timber', 12], ['iron_nail', 6], ['crushed_quartz', 2]],
    desc: 'A small study off the east wall: wall space for framed prints, a keepsake shelf, and a darkroom bench under a red safelight (Amara would have to show you how to use it).',
    done: 'A study off the east wall: a long wall for prints, shelves, and a sink and bench under a dark red bulb. Amara will want to see it.' },
  { id: 'cellar', name: 'Root Cellar', gold: 1000, mats: [['field_stone', 20], ['timber', 8], ['iron_nail', 4]], needs: 'kitchen',
    desc: 'Stone steps down to a cool, dry cellar under the kitchen floor. Aging racks turn apple butter, cider, syrup, lantern fuel, cheese and Tidewater butter from plain to Silver to Gold, given time.',
    done: 'Stone steps lead down from the corner of the cabin to a cellar that holds the cold like a cupped hand. Six oak racks, empty and waiting.' },
  { id: 'barn', name: 'Small Barn', gold: 1500, mats: [['timber', 24], ['iron_nail', 12], ['field_stone', 10]],
    desc: 'A red board-and-batten barn with a hay loft, on the open ground west of the garden, and a fenced paddock in front. Then Esther Haddix will see about a goat, and later a cow. (Keep that ground clear of beds and decorations.)',
    done: 'A small red barn stands west of the garden, smelling of new boards and the first forkful of hay, with a split-rail paddock out front. Esther Haddix will want to hear about it.' },
];
export const UPGRADE_BY_ID: Record<UpgradeId, CabinUpgrade> = Object.fromEntries(CABIN_UPGRADES.map((u) => [u.id, u])) as Record<UpgradeId, CabinUpgrade>;
