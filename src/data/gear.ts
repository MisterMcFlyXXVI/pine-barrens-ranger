/**
 * Tool tiers at Gideon's forge, and the numbers each tier changes.
 * (Field gear sold over the counter -- camera, boots, rod -- lives in economy.ts UPGRADES.)
 * Engine: src/engine/forge.ts (forge, charging, tool effects). Must not import items.ts.
 */
import type { ItemDef } from './items';

/** The five tools Gideon reworks (tier stored in progress.tools[line], 0-3). */
export type ForgeLine = 'hoe' | 'can' | 'axe' | 'pick' | 'machete';
export const FORGE_LINES: readonly ForgeLine[] = ['hoe', 'can', 'axe', 'pick', 'machete'];

export const FORGE_ITEM: Record<ForgeLine, string> = { hoe: 'hoe', can: 'watering_can', axe: 'felling_axe', pick: 'pickaxe', machete: 'machete' };

export const TIER_METAL = ['Tin', 'Wrought Iron', 'Coke-Fired Steel', 'Masterwork Blue-Steel'] as const;

export const FORGE_NAMES: Record<ForgeLine, readonly string[]> = {
  hoe: ['Tin Hoe', 'Wrought-Iron Hoe', 'Coke-Fired Mattock', 'Blue-Steel Mattock'],
  can: ['Tin Watering Can', 'Copper Watering Can', 'Coke-Fired Watering Can', 'Blue-Steel Watering Can'],
  axe: ['Rusted Felling Axe', 'Wrought-Iron Axe', 'Coke-Fired Axe', 'Blue-Steel Felling Axe'],
  pick: ['Rusted Pickaxe', 'Wrought-Iron Pickaxe', 'Coke-Fired Pick', 'Blue-Steel Pickaxe'],
  machete: ['Rusty Scythe', 'Wrought-Iron Scythe', 'Coke-Fired Brush Hook', 'Blue-Steel Brush Hook'],
};

/** What each tier does (shown at the forge). */
export const FORGE_DESC: Record<ForgeLine, readonly string[]> = {
  hoe: ['Tills one tile.', 'Hold A to charge: till a 1x3 row.', 'Charge to a 3x3 square; now and then turns up clay or a geode.', 'Charge to a 3x6 plot.'],
  can: ['Waters one tile. Holds 20.', 'Holds 40. Hold A to charge: water a 1x3 row.', 'Holds 70. Charge to a 3x3 square.', 'Holds 120. Charge to a 3x6 area, and it fills without a swing at the creek.'],
  axe: ['Chops yard trees in 6 swings. Clears stumps and logs.', 'Trees in 4 swings. Splits the heavy deadfall that blocks old shortcuts.', 'Trees in 2 swings, with extra timber: cabin rooms, the barn and the Ledger need about a hundred.', 'Trees in one swing, more timber, and sometimes honeycomb or resin from the trunk.'],
  pick: ['Breaks small rocks and slag.', 'Breaks the big boulders blocking shortcuts.', 'Breaks slate and iron outcrops.', 'Everything in one strike, with a chance of quartz or agate.'],
  machete: ['Cuts tall grass (for hay), brush and briars.', 'A wider arc: cuts the tiles to either side too, and more hay.', 'Sweeps ripe crops in its arc into your bag (never harms bushes).', 'A 3x3 sweep that also picks ripe berry canes.'],
};

/** Coin and Appalachian materials to go up one tier (index = the new tier). */
export const FORGE_COST: ReadonlyArray<{ gold: number; mats: Array<[string, number]> }> = [
  { gold: 0, mats: [] },
  { gold: 250, mats: [['bog_iron', 1], ['charred_wood', 2]] },
  { gold: 650, mats: [['smoky_quartz', 1], ['scrap_copper', 2], ['calcined_coal', 2]] },
  { gold: 1500, mats: [['banded_agate', 1], ['calcined_coal', 4]] },
];

export const CAN_CAP = [20, 40, 70, 120];
/** Axe and pickaxe damage per swing by tier (trees have 12 hp: 6 / 4 / 2 / 1 chops). */
export const CHOP_DMG = [2, 3, 6, 12];
/** Scythe damage by tier (brush, briars, rhododendron). */
export const SCYTHE_DMG = [1, 2, 3, 4];
export const TREE_HP = 12;
/** Hay per tall-grass tuft by scythe tier (chance, then a second at the top tiers). */
export const HAY_CHANCE = [0.5, 0.8, 1, 1];
/** Seconds of holding A for each charge step. */
export const CHARGE_STEP = 0.45;

export const GEAR_ITEMS: readonly ItemDef[] = [
  { id: 'felling_axe', name: 'Felling Axe', kind: 'tool', tool: 'axe', price: 0, stack: 1, desc: 'Chops trees in your yard and clears stumps, logs and old lumber. Gideon can rework it at the forge.' },
  { id: 'pickaxe', name: 'Pickaxe', kind: 'tool', tool: 'pick', price: 0, stack: 1, desc: 'Breaks rocks, slag and, once reworked at Gideon\'s forge, boulders and outcrops.' },
  { id: 'loaner_hoe', name: 'Gideon\'s Loaner Hoe', kind: 'tool', tool: 'hoe', price: 0, stack: 1, desc: 'A plain old hoe off Gideon\'s wall, for while yours is at the forge. Works like your own did. He\'ll want it back.' },
  { id: 'loaner_can', name: 'Gideon\'s Loaner Can', kind: 'tool', tool: 'can', price: 0, stack: 1, desc: 'A dented watering can off Gideon\'s wall, for while yours is at the forge. Works like your own did. He\'ll want it back.' },
  { id: 'cranberry_spinner', name: 'Cranberry Spinner', kind: 'bait', price: 12, stack: 50, desc: 'A copper spinner with a cranberry-red skirt. Clips onto a Master Angler rod: faster bites and better fish.' },
];
