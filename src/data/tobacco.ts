/**
 * Heirloom tobacco, winter squash, the hang-drying rack and the charred oak
 * whiskey barrel (fresh -> seasoned -> fresh again), and Perique.
 * Data only: machines run through src/engine/artisan.ts, art is in
 * src/graphics/artisanSprites.ts. (Must not import items.ts: items.ts imports it.)
 */
import type { ItemDef, CropDef } from './items';

export const TOBACCO_CROPS: readonly CropDef[] = [
  { id: 'tobacco', name: 'Heirloom Tobacco', seed: 'seed_tobacco', produce: 'fresh_burley', days: 6, seedPrice: 40, sellPrice: 55, yield: [1, 2],
    lore: 'Old white burley, saved seed to seed. Broad leaves for hanging and curing. Things that den in old timber, or roost on high roofs, are said to come to its smoke.' },
  { id: 'squash', name: 'Winter Squash', seed: 'seed_squash', produce: 'winter_squash', days: 5, seedPrice: 30, sellPrice: 50, yield: [1, 1],
    lore: 'A rambling vine and a hard-shelled squash that keeps all winter in a cool corner.' },
];

export const TOBACCO_ITEMS: readonly ItemDef[] = [
  { id: 'fresh_burley', name: 'Fresh Burley Leaf', kind: 'crop', price: 55, stack: 99,
    desc: 'A broad, sticky green leaf. Not for eating. Hang it on a drying rack to cure. Tossed in the field, its smell carries: something spiny that dens in old timber, and something with a metal beak, are said to come to it.' },
  { id: 'winter_squash', name: 'Winter Squash', kind: 'crop', price: 50, stack: 99,
    desc: 'A heavy, ribbed squash with a shell like a boot heel. Roast it with maple syrup on the cabin stove.' },
  { id: 'cured_burley', name: 'Cured Golden Burley', kind: 'material', price: 115, stack: 99,
    desc: 'Air-cured on the rack until it went from green to tan to gold. Smells like a barn in October. A seasoned whiskey barrel could make something rarer of it.' },
  { id: 'aged_whiskey', name: 'Aged Holler Whiskey', kind: 'material', price: 220, stack: 50,
    desc: 'Lantern fuel that sat four days in charred oak and came out amber and soft. Not for lanterns any more. Ages further in the root cellar.' },
  { id: 'perique', name: 'Perique Tobacco', kind: 'material', price: 420, stack: 50,
    desc: 'Golden burley pressed hard into a whiskey barrel and left to ferment in its own juice: near-black, twisted, fierce and fruity. A pinch goes a long way.' },
  { id: 'roasted_squash', name: 'Roasted Squash & Maple', kind: 'food', price: 150, stack: 20, edible: 75, buff: 'calm',
    desc: '+75 energy. Steady Nerves. Winter squash roasted soft, with maple syrup gone dark and sticky at the edges.' },
  { id: 'perique_censer', name: 'Perique Hearth Censer', kind: 'keepsake', price: 0, stack: 1,
    desc: 'A little pierced-tin censer on a chain, with a pinch of Perique smouldering in it. Carry it in your bag: on the first turn of an encounter its slow, sweet smoke settles an AGITATED creature.' },
];

/** The Workbench HOME tab and the machine engine use these (see MACHINES in artisan.ts). */
export const DRYING_RECIPES = [
  { inputs: [['fresh_burley', 1]] as Array<[string, number]>, out: 'cured_burley', n: 1, days: 2 },
  { inputs: [['fresh_burley', 5]] as Array<[string, number]>, out: 'cured_burley', n: 5, days: 2 },
];
export const BARREL_RECIPES = [
  { inputs: [['lantern_fuel', 1]] as Array<[string, number]>, out: 'aged_whiskey', n: 2, days: 4 },
];
export const SEASONED_RECIPES = [
  { inputs: [['cured_burley', 3]] as Array<[string, number]>, out: 'perique', n: 2, days: 5 },
];

/** First Perique: the rare achievement. */
export const ACADIAN_FLAG = 'ach_acadian_secret';
export const ACADIAN_TEXT = [
  'RARE ACHIEVEMENT: THE ACADIAN SECRET.',
  'You knock the hoops loose and the barrel breathes out: whiskey, fruit, something like figs and leather. The burley has gone near-black under the press. Perique, the way a few families in one Louisiana parish have made it for two hundred years.',
  'You keep back a pinch and fold it into a little tin censer. Lit, it smoulders slow and sweet. (PERIQUE HEARTH CENSER: carry it, and on the first turn of an encounter its smoke settles an AGITATED creature.)',
];
