/**
 * Phase 3 economy: Workbench recipes, Traveling Merchant blueprints,
 * Outfitter tool upgrades, shop stock, diner menu, and Historical Society
 * donation milestones.
 */
import { DECO_RECIPES } from './homestead';
import { FORGE_LINES, type ForgeLine } from './gear';
import { FARM_STORE_STOCK, WALTER_FARM_STOCK } from './farm';

export interface Recipe {
  id: string;
  out: string;
  qty: number;
  inputs: Array<[string, number]>;
  /** Blueprint id required (merchant-exclusive). */
  blueprint?: string;
  /** Where it's made: the Porch Workbench (default) or the cabin stove. */
  station?: 'stove';
  /** Taught by a townsperson instead of bought: the story flag that unlocks it, and who teaches it. */
  taught?: { flag: string; by: string };
  /** A homestead decoration (Workbench HOME tab). */
  homestead?: boolean;
  /** Locked until this cryptid has a 3-star Dex entry. */
  dex?: string;
  /** Unlocked by a skill level (Ranger Skills). */
  skill?: [string, number];
  /** Only on the big range in the Full Kitchen. */
  kitchen?: boolean;
}

/** Standard Porch Workbench recipes (CLAUDE.md §6) + a couple of quality-of-life extras. */
export const RECIPES: readonly Recipe[] = [
  { id: 'r_venison', out: 'smoked_venison', qty: 1, inputs: [['foraged_meat', 1], ['pine_resin', 1], ['mineral_salt', 1]] },
  { id: 'r_snare', out: 'snare', qty: 2, inputs: [['plant_fiber', 3], ['iron_nail', 1]] },
  { id: 'r_arrows', out: 'arrow', qty: 5, inputs: [['plant_fiber', 2], ['iron_nail', 1], ['charred_wood', 1]] },
  // ---- Unlocked by Ranger Skills ----
  { id: 'r_quick_arrows', out: 'arrow', qty: 5, inputs: [['plant_fiber', 3], ['charred_wood', 1]], skill: ['fieldcraft', 3] },
  { id: 'r_trail_snares', out: 'snare', qty: 4, inputs: [['plant_fiber', 3], ['iron_nail', 1]], skill: ['fieldcraft', 7] },
  // ---- Cabin stove ----
  { id: 'c_stew', out: 'venison_stew', qty: 1, station: 'stove', inputs: [['raw_venison', 1], ['wild_onion', 1], ['sweet_corn', 1]] },
  { id: 'c_trout', out: 'fried_trout', qty: 1, station: 'stove', inputs: [['brook_trout', 1], ['sweet_corn', 1]] },
  { id: 'c_squash', out: 'roasted_squash', qty: 1, station: 'stove', inputs: [['winter_squash', 1], ['maple_syrup', 1]] },
  { id: 'c_pie', out: 'rabbit_pot_pie', qty: 1, station: 'stove', inputs: [['cottontail', 1], ['wild_onion', 1], ['foraged_egg', 1]] },
  { id: 'c_dumplings', out: 'squirrel_dumplings', qty: 1, station: 'stove', inputs: [['squirrel', 1], ['sweet_corn', 1]] },
  { id: 'c_catfish', out: 'catfish_hushpuppies', qty: 1, station: 'stove', inputs: [['channel_catfish', 1], ['sweet_corn', 1], ['foraged_egg', 1]] },
  { id: 'c_grouse', out: 'grouse_apples', qty: 1, station: 'stove', inputs: [['grouse', 1], ['wild_apple', 2]] },
  { id: 'c_pawpaw', out: 'pawpaw_bread', qty: 1, station: 'stove', inputs: [['pawpaw', 2], ['foraged_egg', 1]] },
  { id: 'c_fishfry_chub', out: 'fried_trout', qty: 1, station: 'stove', inputs: [['creek_chub', 2], ['sweet_corn', 1]], skill: ['fishing', 8] },
  { id: 'c_fishfry_bass', out: 'fried_trout', qty: 1, station: 'stove', inputs: [['smallmouth_bass', 1], ['sweet_corn', 1]], skill: ['fishing', 8] },
  // ---- The Angler's Catalogue ----
  { id: 'c_panfish_bg', out: 'crispy_panfish', qty: 1, station: 'stove', inputs: [['bluegill', 1], ['butter', 1]] },
  { id: 'c_panfish_ps', out: 'crispy_panfish', qty: 1, station: 'stove', inputs: [['pumpkinseed', 1], ['butter', 1]] },
  { id: 'c_panfish_sc', out: 'crispy_panfish', qty: 1, station: 'stove', inputs: [['mottled_sculpin', 2], ['butter', 1]] },
  { id: 'c_dace_cakes', out: 'dace_cakes', qty: 2, station: 'stove', inputs: [['blacknose_dace', 2], ['wild_onion', 1], ['foraged_egg', 1]] },
  { id: 'c_walleye', out: 'herb_walleye', qty: 1, station: 'stove', inputs: [['walleye', 1], ['mountain_mint', 1], ['butter', 1]] },
  { id: 'c_chowder_bk', out: 'trout_chowder', qty: 1, station: 'stove', inputs: [['brook_trout', 1], ['sweet_corn', 1], ['cow_milk', 1]] },
  { id: 'c_chowder_br', out: 'trout_chowder', qty: 1, station: 'stove', inputs: [['brown_trout', 1], ['sweet_corn', 1], ['cow_milk', 1]] },
  { id: 'k_supper', out: 'sunday_supper', qty: 1, station: 'stove', kitchen: true, inputs: [['raw_venison', 1], ['wild_onion', 1], ['sweet_corn', 1], ['foraged_egg', 1]] },
  { id: 'k_stackcake', out: 'stack_cake', qty: 1, station: 'stove', kitchen: true, inputs: [['apple_butter', 1], ['foraged_egg', 2], ['sweet_corn', 1]] },
  { id: 'k_biscuits', out: 'biscuits_sorghum', qty: 2, station: 'stove', kitchen: true, inputs: [['sorghum_syrup', 1], ['foraged_egg', 1], ['sweet_corn', 1]] },
  { id: 'k_scramble', out: 'ramp_scramble', qty: 1, station: 'stove', kitchen: true, inputs: [['wild_onion', 2], ['foraged_egg', 2]] },
  { id: 'r_tap', out: 'tree_tap', qty: 2, inputs: [['scrap_copper', 1], ['iron_nail', 1]] },
  // ---- Homestead expansion: fertilizer and egg dishes ----
  { id: 'r_spinner', out: 'cranberry_spinner', qty: 3, inputs: [['cranberries', 2], ['scrap_copper', 1]] },
  { id: 'r_rope', out: 'climbing_rope', qty: 1, inputs: [['plant_fiber', 8], ['iron_nail', 1]] },
  { id: 'r_compost', out: 'compost', qty: 2, inputs: [['plant_fiber', 3], ['wild_clover', 1]] },
  { id: 'r_ash', out: 'wood_ash', qty: 3, inputs: [['charred_wood', 2]] },
  { id: 'c_fried_eggs', out: 'fried_eggs', qty: 1, station: 'stove', inputs: [['foraged_egg', 2]] },
  { id: 'c_biscuits_gravy', out: 'biscuits_gravy', qty: 1, station: 'stove', inputs: [['foraged_egg', 1], ['cow_milk', 1], ['sweet_corn', 1]] },
  { id: 'c_spring_scramble', out: 'spring_scramble', qty: 1, station: 'stove', inputs: [['wild_onion', 1], ['foraged_egg', 2]] },
  { id: 'c_deviled_eggs', out: 'deviled_eggs', qty: 2, station: 'stove', inputs: [['foraged_egg', 3], ['ghost_pepper', 1]] },
  { id: 'c_cobbler', out: 'berry_cobbler', qty: 1, station: 'stove', inputs: [['blackberry', 3], ['foraged_egg', 1], ['sweet_corn', 1]] },
  { id: 'c_smoke_venison', out: 'smoked_venison', qty: 2, station: 'stove', inputs: [['raw_venison', 1], ['pine_resin', 1], ['mineral_salt', 1]] },
  { id: 'c_haunch', out: 'rabbit_haunch', qty: 2, station: 'stove', inputs: [['cottontail', 1], ['pine_resin', 1]] },
  { id: 'c_smoke_fish', out: 'smoked_fish', qty: 2, station: 'stove', inputs: [['creek_chub', 2], ['pine_resin', 1]] },
  { id: 'r_mash', out: 'fermented_mash', qty: 1, inputs: [['cranberries', 1], ['wild_apple', 1]] },
  { id: 'r_egg', out: 'sulfur_egg', qty: 1, inputs: [['foraged_egg', 1], ['mineral_salt', 1]] },
  { id: 'r_battery', out: 'battery_pack', qty: 1, inputs: [['scrap_copper', 1], ['glow_shroom', 1], ['visitor_scale', 1]] },
  { id: 'r_totem', out: 'lure_totem', qty: 1, inputs: [['charred_wood', 1], ['wild_honeycomb', 1], ['wild_acorn', 1]] },
  { id: 'r_rod', out: 'lightning_rod', qty: 1, inputs: [['scrap_copper', 3], ['iron_nail', 1]] },
  { id: 'r_chime', out: 'antler_chime', qty: 1, inputs: [['frost_rim_antler', 1], ['silver_silk', 1], ['pine_resin', 1]] },
  { id: 'r_mask', out: 'scent_mask', qty: 1, inputs: [['catnip_mint', 1], ['swamp_moss', 1], ['charred_wood', 1]] },
  { id: 'r_lens', out: 'thermal_lens', qty: 1, inputs: [['glow_shroom', 1], ['crushed_quartz', 1], ['scrap_copper', 1]] },
  { id: 'r_brass', out: 'brass_bell', qty: 1, inputs: [['scrap_copper', 1], ['silver_silk', 1], ['iron_nail', 1]] },
  { id: 'r_silver', out: 'silver_bell', qty: 1, inputs: [['silver_silk', 2], ['crushed_quartz', 1], ['iron_nail', 1]] },
  { id: 'r_radio', out: 'static_radio', qty: 1, inputs: [['scrap_copper', 1], ['battery_pack', 1]] },
  { id: 'r_torch', out: 'pitch_torch', qty: 3, inputs: [['timber', 1], ['pine_resin', 1], ['plant_fiber', 2]] },
  { id: 'r_cider', out: 'apple_cider', qty: 1, inputs: [['wild_apple', 2], ['sweet_sap', 1]] },
  // Homestead decorations (HOME tab)
  ...DECO_RECIPES,
  // Taught by the Meissgeiers (folk crafts: on the BLUEPRINTS tab, locked until you learn them)
  { id: 't_mask_goat', out: 'mask_goat', qty: 1, inputs: [['timber', 1], ['charred_wood', 1], ['plant_fiber', 2]], taught: { flag: 'taught_masks', by: 'MATTHIAS' } },
  { id: 't_mask_owl', out: 'mask_owl', qty: 1, inputs: [['timber', 1], ['pine_resin', 1], ['plant_fiber', 2]], taught: { flag: 'taught_masks', by: 'MATTHIAS' } },
  { id: 't_mask_bear', out: 'mask_bear', qty: 1, inputs: [['timber', 1], ['charred_wood', 2]], taught: { flag: 'taught_masks', by: 'MATTHIAS' } },
  { id: 't_barnstar', out: 'barn_star', qty: 1, inputs: [['timber', 2], ['pine_resin', 1], ['cranberries', 1]], taught: { flag: 'taught_barnstar', by: 'OMI LIESL' } },
  { id: 'c_tea', out: 'alpine_tea', qty: 2, station: 'stove', inputs: [['mountain_mint', 1], ['bee_balm', 1]], taught: { flag: 'taught_tea', by: 'OPA WALTER' } },
  // ---- Valley Resonance: the Hollow Choir's crafts (engine/resonance.ts) ----
  { id: 'r_sigil', out: 'lantern_sigil', qty: 1, inputs: [['scrap_copper', 1], ['glow_shroom', 1], ['crushed_quartz', 1]], taught: { flag: 'choir_sigil', by: 'THE CROSSROADS' } },
  { id: 'r_unburdened_m', out: 'unburdened_lantern', qty: 1, inputs: [['radio_key', 1], ['moth_scale', 1], ['lantern_sigil', 1]], taught: { flag: 'elias_lantern_rite', by: 'AGNES' } },
  { id: 'r_unburdened_s', out: 'unburdened_lantern', qty: 1, inputs: [['radio_key', 1], ['silver_silk', 1], ['lantern_sigil', 1]], taught: { flag: 'elias_lantern_rite', by: 'AGNES' } },
  // ---- Rail Pass: taught up on the High Barrens, cooked at home from Holler ingredients ----
  { id: 'c_rosti', out: 'rosti_egg', qty: 1, station: 'stove', inputs: [['field_potato', 2], ['foraged_egg', 1], ['wild_onion', 1]], taught: { flag: 'taught_rosti', by: 'OPA WALTER' } },
  { id: 'c_corncakes', out: 'corn_cakes', qty: 2, station: 'stove', inputs: [['sweet_corn', 2], ['foraged_egg', 1], ['wild_onion', 1]], taught: { flag: 'taught_corncakes', by: 'CAPT. CALLAHAN' } },
  { id: 'c_hardtack', out: 'hardtack', qty: 2, station: 'stove', inputs: [['flour_sack', 1], ['wild_apple', 2], ['sweet_sap', 1]], taught: { flag: 'taught_hardtack', by: 'THE CHANDLER' } },
  { id: 'c_kuchen', out: 'blueberry_kuchen', qty: 2, station: 'stove', inputs: [['dried_blueberries', 2], ['foraged_egg', 1], ['wild_honeycomb', 1]], taught: { flag: 'taught_kuchen', by: 'THE BARRENS BAKER' } },
  // Merchant blueprints
  { id: 'bp_lunar', out: 'lunar_dew', qty: 1, inputs: [['moonberry', 2], ['silver_silk', 1], ['mineral_salt', 1]], blueprint: 'bp_lunar' },
  { id: 'bp_incense', out: 'brimstone_incense', qty: 1, inputs: [['pine_resin', 2], ['sulfur_crust', 1], ['catnip_mint', 1]], blueprint: 'bp_incense' },
  { id: 'bp_wisp', out: 'wisp_oil', qty: 1, inputs: [['glow_shroom', 1], ['visitor_scale', 1], ['ghost_pepper', 1]], blueprint: 'bp_wisp' },
  { id: 'bp_tesla', out: 'tesla_pylon', qty: 1, inputs: [['scrap_copper', 3], ['battery_pack', 2], ['static_feather', 1]], blueprint: 'bp_tesla' },
  { id: 'bp_dish', out: 'parabolic_dish', qty: 1, inputs: [['scrap_copper', 2], ['crushed_quartz', 1], ['moth_scale', 1]], blueprint: 'bp_dish' },
  { id: 'bp_chronos', out: 'chronos_shutter', qty: 1, inputs: [['frost_rim_antler', 1], ['crushed_quartz', 2], ['silver_silk', 1]], blueprint: 'bp_chronos' },
];

export interface Blueprint {
  id: string;
  name: string;
  merchant: 'ezri' | 'pike';
  price: number;
  desc: string;
}

export const BLUEPRINTS: readonly Blueprint[] = [
  { id: 'bp_lunar', name: 'Lunar Dew Distillate', merchant: 'ezri', price: 450, desc: 'Universal Tier 3/4 lure (+45%) and 3x Rare Variants for the night.' },
  { id: 'bp_incense', name: 'Brimstone & Cedar Incense', merchant: 'ezri', price: 300, desc: 'Halves predator Startle spikes for 5 turns.' },
  { id: 'bp_wisp', name: 'Wisp-Light Lantern Oil', merchant: 'ezri', price: 350, desc: 'Reveals hidden encounters; stops spectral cryptids phasing out.' },
  { id: 'bp_tesla', name: 'Tesla Coil Pylon', merchant: 'pike', price: 600, desc: 'Forces Static-Charged variants; draws electric cryptids.' },
  { id: 'bp_dish', name: 'Parabolic Sound Dish', merchant: 'pike', price: 750, desc: 'Reveals stance on Turn 1; +30% Trust on vocal cryptids.' },
  { id: 'bp_chronos', name: 'Chronos Shutter Mod', merchant: 'pike', price: 900, desc: 'Flash Photo: 0 Startle and guaranteed Gold quality.' },
];

/** Rare goods the merchants also carry (breaks the Frost-Rim Antler chicken-and-egg). */
export const MERCHANT_GOODS: Readonly<Record<'ezri' | 'pike', ReadonlyArray<{ id: string; cost: number }>>> = {
  ezri: [{ id: 'silver_silk', cost: 140 }, { id: 'frost_rim_antler', cost: 420 }, { id: 'sulfur_crust', cost: 60 }],
  pike: [{ id: 'scrap_copper', cost: 55 }, { id: 'crushed_quartz', cost: 70 }, { id: 'battery_pack', cost: 190 }],
};

/** Gear sold over a counter (Outfitter, Clara, Barney). */
export type ShopLine = 'waders' | 'lantern' | 'camera' | 'pack' | 'pockets' | 'boots' | 'rod';
/** Every upgrade line kept in progress.tools: counter gear plus the five forge tools (data/gear.ts). */
export type ToolLine = ShopLine | ForgeLine;

export interface UpgradeTier {
  name: string;
  cost: number;
  mats: Array<[string, number]>;
  desc: string;
  /** Bag slots this tier gives (pack and pockets lines; they add together). */
  slots?: number;
  /** Who sells this tier (default: Gideon's Outfitter counter). */
  by?: 'clara' | 'barney';
}

/** Index 0 = starting level; buying moves to the next tier. */
export const UPGRADES: Readonly<Record<ShopLine, UpgradeTier[]>> = {
  waders: [
    { name: 'No Waders', cost: 0, mats: [], desc: 'Shallow bog water blocks your way.' },
    { name: 'Bog Waders', cost: 800, mats: [], desc: 'Wade shallow bog water and spring pools.' },
    { name: 'Insulated Waders', cost: 1400, mats: [['visitor_scale', 2]], desc: 'No slowdown in water or bog muck.' },
  ],
  lantern: [
    { name: 'Tin Lantern', cost: 0, mats: [], desc: 'A small pool of light at night.' },
    { name: 'Bright Lantern', cost: 600, mats: [['pine_resin', 3]], desc: 'Wider night light radius.' },
    { name: 'High-Beam Lantern', cost: 1500, mats: [['glow_shroom', 2], ['scrap_copper', 1]], desc: 'Widest beam. Mothman is drawn to it.' },
  ],
  // Dr. Okafor's camcorder rig (sold by Clara).
  camera: [
    { name: 'Field Camcorder', cost: 0, mats: [], desc: 'Gold photos need 75% Trust.' },
    { name: 'Telephoto Lens', cost: 900, mats: [['crushed_quartz', 2]], by: 'clara', desc: 'A wider zoom reticle (an easier focus beat), +15% Trust from quiet observation, Gold photos at 65%.' },
    { name: 'Low-Light Night Lens', cost: 2000, mats: [['silver_silk', 1], ['crushed_quartz', 2]], by: 'clara', desc: 'No grain at dusk or night, flash Startle halved, Gold at 55%, and rare variants show up a quarter more often after dark.' },
    { name: 'Master Naturalist Rig', cost: 3500, mats: [['silver_silk', 2], ['battery_pack', 1]], by: 'clara', desc: 'Burst framing: the best frame of the burst counts, so a near-miss focus still makes the shot. Gold at 45%.' },
  ],
  boots: [
    { name: 'Worn Leather Boots', cost: 0, mats: [], desc: 'They got you here.' },
    { name: 'Hobnailed Trail Boots', cost: 600, mats: [['iron_nail', 4], ['deer_hide', 1]], desc: 'Iron hobnails: a little faster on every trail, sure-footed on the ridge slopes, and quieter near wild clues.' },
    { name: 'C&O Track-Walker Boots', cost: 1600, mats: [['deer_hide', 1], ['scrap_copper', 2]], by: 'barney', desc: 'Barney\'s old pattern, made for walking ties all night: faster still, barely slowed by slopes and rock, and quiet enough to creep right up on a clue.' },
  ],
  rod: [
    { name: 'Bamboo Rod', cost: 0, mats: [], desc: 'A cane pole and a hope.' },
    { name: 'Split-Cane Rod', cost: 500, mats: [['timber', 2], ['plant_fiber', 4]], desc: 'A wider catch zone and quicker bites.' },
    { name: 'Brass-Reel Rod', cost: 1200, mats: [['scrap_copper', 3]], desc: 'Wider still, and quicker again.' },
    { name: 'Master Angler Rod', cost: 2500, mats: [['silver_silk', 1], ['scrap_copper', 2]], by: 'barney', desc: 'The widest zone and fastest bites, plus a lure clip: carry Swamp Moss or a Cranberry Spinner and it goes on every cast for faster bites and better fish.' },
  ],
  // Carrying capacity = bag slots + pocket slots. Keep spares in the cabin Storage Crate.
  pack: [
    { name: 'Canvas Satchel', cost: 0, mats: [], slots: 18, desc: '18 slots: your hotbar plus one row.' },
    { name: 'Ranger Pack', cost: 800, mats: [['plant_fiber', 5]], slots: 27, desc: 'Bag holds 27 slots.' },
    { name: 'Expedition Pack', cost: 2000, mats: [['plant_fiber', 10], ['silver_silk', 2]], slots: 36, desc: 'Bag holds 36 slots.' },
    { name: "Coal Miner's Frame Pack", cost: 4500, mats: [['iron_nail', 6], ['scrap_copper', 4], ['plant_fiber', 10]], slots: 45, desc: 'Steel frame, canvas sack. Bag holds 45 slots.' },
  ],
  pockets: [
    { name: 'Work Jeans', cost: 0, mats: [], slots: 0, desc: 'No room to spare.' },
    { name: 'Cargo Pants', cost: 450, mats: [['plant_fiber', 4]], slots: 3, desc: '+3 slots. Pockets on the pockets.' },
    { name: 'Hunting Vest', cost: 1200, mats: [['plant_fiber', 6], ['silver_silk', 1]], slots: 6, desc: '+6 slots. Blaze orange, loops for everything.' },
    { name: "Miner's Bib Overalls", cost: 3000, mats: [['plant_fiber', 8], ['iron_nail', 4]], slots: 9, desc: '+9 slots. Every pocket a miner ever needed.' },
  ],
};

/** Lines on the Outfitter counter's upgrade tab (tiers marked `by` are sold elsewhere). */
export const TOOL_LINES: readonly ShopLine[] = ['waders', 'lantern', 'pack', 'pockets', 'boots', 'rod'];
/** Every line saved in progress.tools. */
export const ALL_TOOL_LINES: readonly ToolLine[] = ['waders', 'lantern', 'camera', 'pack', 'pockets', 'boots', 'rod', ...FORGE_LINES];

export interface ShopEntry {
  id: string;
  cost: number;
  /** Sold in a bundle (e.g. 5 cartridges for the listed cost). */
  qty?: number;
}

/** General Store counter (Gideon). */
export const STORE_STOCK: readonly ShopEntry[] = [
  { id: 'seed_clover', cost: 15 }, { id: 'seed_catnip', cost: 25 }, { id: 'seed_moss', cost: 30 }, { id: 'seed_corn', cost: 35 },
  { id: 'seed_pepper', cost: 55 }, { id: 'seed_cranberry', cost: 40 }, { id: 'seed_sorghum', cost: 40 }, { id: 'seed_tobacco', cost: 40 }, { id: 'seed_squash', cost: 30 }, { id: 'darkroom_chems', cost: 12 }, { id: 'tree_tap', cost: 60 },
  { id: 'mineral_salt', cost: 45 }, { id: 'bird_seed', cost: 10, qty: 5 }, { id: 'iron_nail', cost: 18 }, { id: 'timber', cost: 25 }, { id: 'field_stone', cost: 12 }, { id: 'field_pumpkin', cost: 40 }, { id: 'field_potato', cost: 16 }, { id: 'flour_sack', cost: 12 }, { id: 'pine_resin', cost: 40 }, { id: 'smoked_fish', cost: 70 },
  { id: 'fishing_rod', cost: 250 }, { id: 'hunting_bow', cost: 700 }, { id: 'arrow', cost: 30, qty: 5 },
  { id: 'deer_rifle', cost: 1400 }, { id: 'rifle_cartridge', cost: 40, qty: 5 },
  { id: 'film_roll', cost: 40, qty: 6 },
  { id: 'bog_iron', cost: 80 }, { id: 'coal_lump', cost: 12 }, { id: 'plant_fiber', cost: 15, qty: 5 }, { id: 'climbing_rope', cost: 180 },
  ...FARM_STORE_STOCK,
];

/** Historical Society Gift Shop (unlocks at 16 donations). */
export const GIFT_STOCK: readonly ShopEntry[] = [
  { id: 'seed_shroom', cost: 45 }, { id: 'seed_moonberry', cost: 80 }, { id: 'display_pedestal', cost: 500 },
];

/** Whistle-Stop Diner menu (Mabel). Food buffs last the rest of the day. */
/** Omi Liesl's bakery (Saturday stall in the square, weekday mornings at the diner, or at home). */
export const BAKERY_STOCK: readonly ShopEntry[] = [
  { id: 'fastnacht_donut', cost: 45 }, { id: 'springerle', cost: 55 }, { id: 'lebkuchen', cost: 65 }, { id: 'stollen', cost: 100 },
  // Dried Barrens blueberries, for the Kuchen: always in Liesl's jar (from the Rail Pass on).
  { id: 'dried_blueberries', cost: 30 },
];
/** Opa Walter's dried herbs (on his porch, up on the bald, or at home). */
export const HERB_STOCK: readonly ShopEntry[] = [
  { id: 'mountain_mint', cost: 40 }, { id: 'bee_balm', cost: 45 }, { id: 'turks_cap', cost: 60 }, { id: 'alpine_tea', cost: 75 }, { id: 'knit_salve', cost: 70 },
  ...WALTER_FARM_STOCK,
];

export const DINER_MENU: readonly ShopEntry[] = [
  { id: 'black_coffee', cost: 40 }, { id: 'pancakes', cost: 90 }, { id: 'cranberry_pie', cost: 120 },
  { id: 'ghost_chili', cost: 150 }, { id: 'pepperoni_roll', cost: 60 }, { id: 'soup_beans', cost: 110 },
  { id: 'smoked_fish', cost: 70 }, { id: 'apple_cider', cost: 60 },
];

/** Daily diner standing orders: Mabel and Ruth pack a basket with the morning mail truck. */
export interface StandingOrder {
  id: 'mabel' | 'ruth';
  name: string;
  who: string;
  items: ReadonlyArray<[string, number]>;
  cost: number;
  desc: string;
}
export const STANDING_ORDERS: readonly StandingOrder[] = [
  { id: 'mabel', name: "Mabel's Diner Breakfast", who: 'Mabel', items: [['pancakes', 1], ['black_coffee', 1]], cost: 120, desc: 'Buckwheat pancakes and a black coffee, packed hot and left on your porch with the morning mail truck. 120g a morning.' },
  { id: 'ruth', name: "Ruth's Holler Basket", who: 'Ruth', items: [['pepperoni_roll', 1], ['foraged_egg', 2]], cost: 90, desc: "A pepperoni roll and two of Ruth's brown eggs, left on your porch with the morning mail truck. 90g a morning." },
];

export interface Milestone {
  count: number;
  title: string;
  desc: string;
  /** Wardrobe ids unlocked. */
  wear?: string[];
  flag?: 'archive' | 'giftshop' | 'festival' | 'grant';
}

export const MILESTONES: readonly Milestone[] = [
  { count: 5, title: 'Jackalope Antler Cap', desc: '+15% trail speed; skittish meadow Startle lowered.', wear: ['jackalope_cap'] },
  { count: 6, title: 'Archive Basement', desc: 'Old county survey maps (and Elias\'s notes) revealing the exact Mythic summoning rules.', flag: 'archive' },
  { count: 10, title: 'Loveland Frog Slicker', desc: 'Immune to rain/bog slowdowns; +20% water cryptid spawns.', wear: ['frog_slicker'] },
  { count: 15, title: 'Snarly Yow Shadow Cloak', desc: 'Cuts initial Night/Witching Hour Startle by 50%.', wear: ['yow_cloak'] },
  { count: 16, title: 'Museum Gift Shop', desc: 'Moonberry & Glow-Shroom seeds and Cabin Display Pedestals.', flag: 'giftshop' },
  { count: 20, title: 'Mothman Goggles', desc: 'Permanent thermal vision in fog and darkness.', wear: ['mothman_goggles'] },
  { count: 24, title: 'Pine Hollow Folklore Festival', desc: 'Sunday-night festival: Traveling Merchants & surging Rare Variants.', flag: 'festival' },
  { count: 28, title: 'Wendigo Antler Mantle', desc: 'Apex Presence: predators never force you to retreat.', wear: ['wendigo_mantle', 'antler_crown'] },
  { count: 32, title: 'Town Restoration Grant', desc: 'The County matches the town: Restoration Ledger projects cost half the coins, and the old rail car is restored.', flag: 'grant' },
  { count: 36, title: "Indrid Cold's Shimmer Suit", desc: '2x Rare Variant spawns everywhere; 25% shop discount.', wear: ['shimmer_suit'] },
];
