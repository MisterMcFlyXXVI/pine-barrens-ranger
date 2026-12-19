/** Items, lure crops and economy data. */
import { FISH_ITEMS } from './fish';
import { STORY_ITEMS } from './storyItems';
import { SECRET_ITEMS } from './secrets';
import { RES_ITEMS } from './resonance';
import { CRYPTIDS } from './cryptids';
import { REGIONAL, REGIONAL_ITEMS, RAIL_ITEMS } from './regional';
import { DECO_ITEMS } from './homestead';
import { ARTISAN_ITEMS, SORGHUM_CROP } from './artisan';
import { TOBACCO_CROPS, TOBACCO_ITEMS } from './tobacco';
import { DIG_ITEMS } from './digs';
import { PRIZE_ITEMS } from './townPrizes';
import { GEAR_ITEMS } from './gear';
import { FARM_ITEMS, CROP_SEASONS, seasonsLabel } from './farm';

export type ItemKind = 'tool' | 'seed' | 'crop' | 'forage' | 'material' | 'bait' | 'gear' | 'placeable' | 'specimen' | 'food' | 'keepsake';
export type Buff = 'stealth' | 'calm' | 'haul' | 'lucky';
export type ToolKind = 'hoe' | 'can' | 'machete' | 'axe' | 'pick' | 'rod' | 'bow' | 'rifle';

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  /** Sell price at the Shipping Bin (0 = cannot ship). */
  price: number;
  desc: string;
  stack: number;
  tool?: ToolKind;
  /** For seeds: the crop id they grow. */
  crop?: string;
  /** Stamina restored when eaten. */
  edible?: number;
  /** Day-long buff granted when eaten. */
  buff?: Buff;
}

export interface CropDef {
  id: string;
  name: string;
  seed: string;
  produce: string;
  days: number;
  seedPrice: number;
  sellPrice: number;
  /** Days to re-fruit after harvest (bush crops). */
  regrow?: number;
  bogOnly?: boolean;
  yield: [number, number];
  lore: string;
}

export const CROPS: readonly CropDef[] = [
  { id: 'clover', name: 'Wild Clover', seed: 'seed_clover', produce: 'wild_clover', days: 2, seedPrice: 15, sellPrice: 28, yield: [1, 2], lore: 'Something small with antlers is said to graze the meadows for it.' },
  { id: 'catnip', name: 'Catnip Mint', seed: 'seed_catnip', produce: 'catnip_mint', days: 3, seedPrice: 25, sellPrice: 45, yield: [1, 2], lore: 'Old-timers say it settles a restless cat. Not the kind that sits on a porch.' },
  { id: 'moss', name: 'Swamp Moss', seed: 'seed_moss', produce: 'swamp_moss', days: 3, seedPrice: 30, sellPrice: 52, bogOnly: true, yield: [1, 2], lore: 'Only roots in damp bog soil.' },
  { id: 'corn', name: 'Sweet Corn', seed: 'seed_corn', produce: 'sweet_corn', days: 4, seedPrice: 35, sellPrice: 76, yield: [1, 1], lore: 'Sweet enough to bring things up out of the water, folks say, and out of the old mill.' },
  { id: 'shroom', name: 'Glow-Shroom', seed: 'seed_shroom', produce: 'glow_shroom', days: 4, seedPrice: 45, sellPrice: 80, yield: [1, 2], lore: 'Glows faintly. Something with very big eyes is said to stare at it.' },
  { id: 'pepper', name: 'Ghost Pepper', seed: 'seed_pepper', produce: 'ghost_pepper', days: 5, seedPrice: 55, sellPrice: 98, yield: [1, 2], lore: 'Something with red eyes is said to be drawn to the heat.' },
  { id: 'cranberry', name: 'Cranberry Bush', seed: 'seed_cranberry', produce: 'cranberries', days: 5, seedPrice: 40, sellPrice: 26, regrow: 3, yield: [2, 4], lore: 'Regrows every 3 days.' },
  SORGHUM_CROP,
  { id: 'moonberry', name: 'Moonberry', seed: 'seed_moonberry', produce: 'moonberry', days: 6, seedPrice: 80, sellPrice: 170, yield: [1, 1], lore: 'Ripens silver. Pale walkers in the night fog are said to love it.' },
  ...TOBACCO_CROPS,
];

export const CROP_BY_ID: Record<string, CropDef> = Object.fromEntries(CROPS.map((c) => [c.id, c]));

const base: ItemDef[] = [
  { id: 'hoe', name: 'Hoe', kind: 'tool', tool: 'hoe', price: 0, stack: 1, desc: 'Tills garden beds. Caleb\'s forge can widen its swing to whole rows and squares (hold A to charge).' },
  { id: 'watering_can', name: 'Watering Can', kind: 'tool', tool: 'can', price: 0, stack: 1, desc: 'Waters crops. Refill at the creek or Rain Barrel.' },
  { id: 'machete', name: 'Scythe', kind: 'tool', tool: 'machete', price: 0, stack: 1, desc: 'Cuts tall grass (hay), brush, briars and rhododendron. Stumps and logs are axe work now. Caleb\'s forge makes it a Brush Hook.' },
  // ---- Fishing, trapping & hunting ----
  { id: 'fishing_rod', name: 'Fishing Rod', kind: 'tool', tool: 'rod', price: 0, stack: 1, desc: 'Face a creek, the bog lake or the old canal and press A to cast. Different water, different fish.' },
  { id: 'hunting_bow', name: 'Hunting Bow', kind: 'tool', tool: 'bow', price: 0, stack: 1, desc: 'Quiet: cryptids never hear it. Short range (3 tiles) and a tighter shot, so sneak in close. Uses Arrows, which you can often recover.' },
  { id: 'deer_rifle', name: 'Deer Rifle', kind: 'tool', tool: 'rifle', price: 0, stack: 1, desc: 'Long range (6 tiles) and an easier shot, but the report scares cryptids away from this area for the rest of the day. Uses Cartridges.' },
  { id: 'arrow', name: 'Arrow', kind: 'material', price: 4, stack: 99, desc: 'Cedar shaft, iron point. Often recovered after a shot.' },
  { id: 'rifle_cartridge', name: 'Rifle Cartridge', kind: 'material', price: 5, stack: 99, desc: 'One shot each. Loud.' },
  { id: 'snare', name: 'Snare Trap', kind: 'placeable', price: 10, stack: 20, desc: 'Set it on open ground in the wild (or your yard). Check it each morning for rabbit, squirrel or grouse.' },
  { id: 'raw_venison', name: 'Raw Venison', kind: 'material', price: 45, stack: 99, desc: 'Fresh deer meat. Cook it at the cabin stove, or smoke it into bait.' },
  { id: 'deer_hide', name: 'Deer Hide', kind: 'material', price: 60, stack: 99, desc: 'Sells well in town.' },
  { id: 'whitetail_antler', name: 'Whitetail Antler', kind: 'material', price: 90, stack: 99, desc: 'From a buck. Collectors pay well.' },
  { id: 'cottontail', name: 'Raw Rabbit', kind: 'material', price: 30, stack: 99, desc: 'A cottontail from your snare. Pot pie, or bait.' },
  { id: 'squirrel', name: 'Raw Squirrel', kind: 'material', price: 20, stack: 99, desc: 'Mountain staple. Squirrel and dumplings, anyone?' },
  { id: 'grouse', name: 'Ruffed Grouse', kind: 'material', price: 55, stack: 99, desc: 'The drummer of the hardwoods. A rare catch.' },
  { id: 'brook_trout', name: 'Brook Trout', kind: 'forage', price: 40, stack: 99, desc: "West Virginia's state fish. Cold, clear creeks." },
  { id: 'winterberry', name: 'Winterberry Sprig', kind: 'forage', price: 30, stack: 99, desc: 'Bright red holly berries on bare winter twigs. Not for eating; the birds love them, and so does Esther\'s mantel.' },
  { id: 'chaga', name: 'Chaga Conk', kind: 'forage', price: 55, stack: 99, desc: 'A charcoal-black fungus off an old birch. Mountain folks brew it into a bitter winter tea.' },
  { id: 'jay_feather', name: 'Blue Jay Feather', kind: 'forage', price: 15, stack: 99, desc: 'A barred blue feather. Somebody small and proud left it on your doormat.' },
  { id: 'creek_chub', name: 'Creek Chub', kind: 'forage', price: 12, stack: 99, desc: 'Bony little fish. Better smoked into bait.' },
  { id: 'smallmouth_bass', name: 'Smallmouth Bass', kind: 'forage', price: 45, stack: 99, desc: 'Bronze fighter of the lake and canal.' },
  { id: 'channel_catfish', name: 'Channel Catfish', kind: 'forage', price: 50, stack: 99, desc: 'Bites after dark in the bog lake.' },
  { id: 'muskie', name: 'Muskie', kind: 'forage', price: 160, stack: 99, desc: 'The fish of ten thousand casts. Lurks in the deep pool.' },

  { id: 'wild_clover', name: 'Wild Clover', kind: 'crop', price: 28, stack: 99, edible: 6, desc: 'Sweet three-leaf clover. A meadow lure: small, shy grazers come for it.' },
  { id: 'catnip_mint', name: 'Catnip Mint', kind: 'crop', price: 45, stack: 99, edible: 8, desc: 'Pungent mint. A lure for something catlike on the ridges at night.' },
  { id: 'swamp_moss', name: 'Swamp Moss', kind: 'crop', price: 52, stack: 99, desc: 'Spongy bog moss. A water lure: things in the Glades and the deep water like it.' },
  { id: 'sweet_corn', name: 'Sweet Corn', kind: 'crop', price: 76, stack: 99, edible: 15, desc: 'Golden ears. A sweet lure for something in the water and something in the old mill.' },
  { id: 'glow_shroom', name: 'Glow-Shroom', kind: 'crop', price: 80, stack: 99, desc: 'Faintly luminous cap. A night lure for something spindly with very big eyes.' },
  { id: 'ghost_pepper', name: 'Ghost Pepper', kind: 'crop', price: 98, stack: 99, edible: 2, desc: 'Brutally hot. A lure for something that watches from the sawmill at night.' },
  { id: 'cranberries', name: 'Cranberries', kind: 'crop', price: 26, stack: 99, edible: 8, desc: 'Tart bog berries. A lure for something that swims in the cranberry beds.' },
  { id: 'moonberry', name: 'Moonberry', kind: 'crop', price: 170, stack: 99, edible: 25, desc: 'Silver berry. A lure for pale walkers in the night fog.' },

  { id: 'pine_resin', name: 'Pine Resin', kind: 'forage', price: 18, stack: 99, desc: 'Sticky amber sap. Used in smoking & incense.' },
  { id: 'wild_acorn', name: 'Wild Acorn', kind: 'forage', price: 12, stack: 99, desc: 'A lure for something lopsided on the ridge slopes. Totem ingredient.' },
  { id: 'wild_onion', name: 'Ramps', kind: 'forage', price: 15, stack: 99, edible: 12, desc: 'Wild mountain leeks. A lure for something that weeps in the rainy woods. Edible, if pungent -- folks will smell you coming.' },
  { id: 'pawpaw', name: 'Pawpaw', kind: 'forage', price: 30, stack: 99, edible: 18, desc: 'The hill-country banana: custardy, sweet, gone in a week. Sells well in town.' },
  { id: 'wild_honeycomb', name: 'Wild Honeycomb', kind: 'forage', price: 40, stack: 99, edible: 18, desc: 'Dripping comb. A lure for the little folk of the briars, and for something very big in the deep woods.' },
  { id: 'plant_fiber', name: 'Plant Fiber', kind: 'material', price: 3, stack: 99, desc: 'Tough grass fiber from cutting tall grass.' },
  { id: 'timber', name: 'Timber', kind: 'material', price: 12, stack: 99, desc: 'Sawn planks for building. Salvaged from fallen logs, stumps and old lumber, or bought at the General Store.' },
  { id: 'lucky_clover', name: 'Lucky Clover', kind: 'food', price: 40, stack: 20, edible: 25, buff: 'lucky', desc: 'Four leaves, left by something small and antlered. +25 energy. Lucky: double Rare Variant odds today.' },
  // ---- Keepsakes from the townsfolk (can't be shipped or gifted) ----
  { id: 'radio_key', name: "Harlan's Brass Radio Key", kind: 'keepsake', price: 0, stack: 1, desc: 'The Morse key from the warden cabin set. Nora kept it in the Archive; she gives it to you in her 5-heart night scene in the Archive Basement. Your porch radio reaches the ridge with it.' },
  { id: 'conductor_whistle', name: "Artie's Conductor Whistle", kind: 'keepsake', price: 0, stack: 1, desc: 'Brass, worn smooth. Blow it at any repaired handcar stop and Artie comes running, any hour.' },
  { id: 'lamphouse_key', name: 'Lamp-House Key', kind: 'keepsake', price: 0, stack: 1, desc: 'The key to the old Pine Hollow No. 3 lamp house. Caleb kept it 19 years. (Town Restoration: the Mine.)' },
  { id: 'binocular_strap', name: "Harlan's Binocular Strap", kind: 'keepsake', price: 0, stack: 1, desc: 'Leather, initialed H.V. With it slung round your neck you spot one more cryptid clue at a time.' },
  { id: 'climbing_rope', name: 'Climbing Rope', kind: 'keepsake', price: 0, stack: 1, desc: 'Sixty feet of braided hemp and a steel carabiner. Keep it in your bag and face an old piton on a cliff (Radio Ridge) and press A to climb up or rappel down. Twice the energy when the rock is wet.' },
  { id: 'herb_satchel', name: "Opa's Herb Satchel", kind: 'keepsake', price: 0, stack: 1, desc: 'Waxed canvas, smelling of mint and woodsmoke, with a bone-handled digging knife. Carry it and the High Bald on Radio Ridge gives up two more herbs a day.' },
  { id: 'handcar_crank', name: 'Spare Handcar Crank', kind: 'keepsake', price: 0, stack: 1, desc: 'Harlan\'s spare, with a relay note in his hand. Pump the handcar yourself, any hour of the day or night.' },
  { id: 'order_of_service', name: "Reverend Garrett's Order of Service", kind: 'keepsake', price: 0, stack: 1, desc: 'A folded bulletin from the churchyard service: a hymn pencilled in the margin, a Psalm, and the line "Go home and eat something. That is also a sacrament."' },
  { id: 'charred_wood', name: 'Charred Wood', kind: 'material', price: 10, stack: 99, desc: 'Lightning-scorched timber. A lure for something spiny that guards the old timber.' },
  { id: 'crushed_quartz', name: 'Crushed Quartz', kind: 'material', price: 30, stack: 99, desc: 'Glittering crystal grit from broken rocks.' },
  { id: 'mineral_salt', name: 'Mineral Salt', kind: 'material', price: 25, stack: 99, desc: 'Coarse salt crust. A lure for things on the slopes and the springs that lick stone.' },

  // ---- Phase 2 wilderness forage & salvage ----
  { id: 'wild_apple', name: 'Golden Delicious', kind: 'forage', price: 20, stack: 99, edible: 10, desc: 'Heirloom apple from the grove -- the variety was born in these hills. A lure for something small that steals apples at dusk.' },
  { id: 'sweet_sap', name: 'Sweet Sap', kind: 'forage', price: 22, stack: 99, desc: 'Sugary pine sap. A lure for something that rolls down the trail on a sunny day.' },
  { id: 'foraged_meat', name: 'Foraged Meat', kind: 'forage', price: 30, stack: 99, desc: 'Game left by something bigger. A lure for something that rides the storms.' },
  { id: 'foraged_egg', name: 'Egg', kind: 'forage', price: 18, stack: 99, edible: 20, desc: '+20 energy. Brown and speckled, from a hen or a wild nest. Eat it, cook it at the stove (fried, deviled, scrambled with ramps), gift it, or make a Sulfur Rotten Egg lure from it.' },
  { id: 'sulfur_crust', name: 'Sulfur Crust', kind: 'material', price: 28, stack: 99, desc: 'Yellow crust from the Sulphur Springs.' },
  { id: 'scrap_copper', name: 'Scrap Copper', kind: 'material', price: 25, stack: 99, desc: 'Salvaged copper wire and fittings.' },
  { id: 'field_pumpkin', name: 'Field Pumpkin', kind: 'material', price: 20, stack: 99, desc: 'A lopsided orange pumpkin from the Haddix patch. Carve it into a jack-o\'-lantern at the Workbench.' },
  { id: 'field_stone', name: 'Fieldstone', kind: 'material', price: 4, stack: 99, desc: 'A flat grey stone, good for building. Break rocks with the pickaxe.' },
  { id: 'iron_nail', name: 'Iron Nail', kind: 'material', price: 8, stack: 99, desc: 'Square-cut sawmill nail. A lure for something that haunts the tracks at dusk.' },

  // ---- Crafted lures (mail-order until the Phase 3 workbench) ----
  { id: 'smoked_venison', name: 'Smoked Venison', kind: 'bait', price: 60, stack: 99, desc: 'Predator lure. Most of the big, hungry things in these hills will come for it.' },
  { id: 'fermented_mash', name: 'Fermented Berry Mash', kind: 'bait', price: 45, stack: 99, desc: 'A ripe lure. Things that smell worse than it does come for it.' },
  { id: 'sulfur_egg', name: 'Sulfur Rotten Egg', kind: 'bait', price: 40, stack: 99, desc: 'A lure for something that lives in the sulphur springs. Pinch your nose.' },
  { id: 'battery_pack', name: 'Ionized Battery Pack', kind: 'bait', price: 80, stack: 99, desc: 'A lure for things that hum, glow, or came from somewhere else.' },
  { id: 'smoked_fish', name: 'Smoked Fish', kind: 'bait', price: 35, stack: 99, desc: 'A lure for things that fish: in the lake, and in the sky.' },
  { id: 'apple_cider', name: 'Apple Cider', kind: 'bait', price: 30, stack: 99, desc: 'A lure for something small in the orchard at dusk.' },
  { id: 'wisp_oil', name: 'Wisp-Light Lantern Oil', kind: 'bait', price: 175, stack: 99, desc: 'Lures spectral cryptids and stops them phasing out tonight.' },
  { id: 'brimstone_incense', name: 'Brimstone & Cedar Incense', kind: 'bait', price: 150, stack: 99, desc: 'Halves Startle spikes from predators for 5 turns.' },
  { id: 'lunar_dew', name: 'Lunar Dew Distillate', kind: 'bait', price: 225, stack: 99, desc: 'Universal Tier 3/4 lure (+45%) and 3x Rare Variants tonight.' },

  // ---- Field Kit gear (owning it unlocks the kit move) ----
  { id: 'bog_waders', name: 'Bog Waders', kind: 'gear', price: 0, stack: 1, desc: 'Lets you wade through shallow bog water and spring pools.' },
  { id: 'scent_mask', name: 'Scent Mask', kind: 'gear', price: 0, stack: 1, desc: 'Blocks odor Startle (Skunk Ape, Slippery Skin).' },
  { id: 'thermal_lens', name: 'Thermal Lens', kind: 'gear', price: 0, stack: 1, desc: 'Pierces the Flatwoods mist shield.' },
  { id: 'brass_bell', name: 'Brass Bell', kind: 'gear', price: 0, stack: 1, desc: 'Signal: counters AGITATED and PRIDEFUL stances.' },
  { id: 'silver_bell', name: 'Silver Bell', kind: 'gear', price: 0, stack: 1, desc: 'Signal: counters SPECTRAL and AGITATED stances.' },
  { id: 'static_radio', name: 'Static Radio', kind: 'gear', price: 0, stack: 1, desc: 'Signal: counters AGITATED/SPECTRAL. Tunes Indrid Cold.' },
  { id: 'parabolic_dish', name: 'Parabolic Sound Dish', kind: 'gear', price: 0, stack: 1, desc: 'Reveals stance on Turn 1; +30% Trust on vocal cryptids.' },
  { id: 'chronos_shutter', name: 'Chronos Shutter Mod', kind: 'gear', price: 0, stack: 1, desc: 'Flash Photo causes no Startle and always yields Gold.' },
  { id: 'film_roll', name: 'Camera Film Roll', kind: 'gear', price: 0, stack: 99, desc: 'One exposure. A Flash Photo spends one roll; watch for the PHOTO WINDOW first.' },

  // ---- Placeable lure mounts ----
  { id: 'lure_totem', name: 'Wooden Lure Totem', kind: 'placeable', price: 0, stack: 9, desc: 'Place 3 in the Old Growth, then visit at dusk. Something very large answers.' },
  { id: 'lightning_rod', name: 'Copper Lightning Rod', kind: 'placeable', price: 0, stack: 9, desc: 'Place on Radio Ridge. Calls down storms\' guardian.' },
  { id: 'antler_chime', name: 'Bone & Antler Chime', kind: 'placeable', price: 0, stack: 9, desc: 'Place in the Old Growth. Rings in the witching fog.' },
  { id: 'tesla_pylon', name: 'Tesla Coil Pylon', kind: 'placeable', price: 0, stack: 9, desc: 'Forces Static-Charged variants and draws electric cryptids nearby.' },
  { id: 'barn_star', name: 'Painted Barn Star', kind: 'placeable', price: 0, stack: 9, desc: 'A hex sign: an eight-point star in a ring of tulips. Raise it on open ground in your cabin yard: while it stands, Snallygaster encounters start calmer (-15 Startle). Omi Liesl\'s mother swore by them.' },
  { id: 'mask_goat', name: 'Goat Mask', kind: 'keepsake', price: 0, stack: 1, desc: 'A Fasnacht mask carved from linden wood: a white billy goat with amber horns. It goes straight to your wardrobe.' },
  { id: 'mask_owl', name: 'Owl Mask', kind: 'keepsake', price: 0, stack: 1, desc: 'A Fasnacht mask: a barred owl with ear tufts and lantern-ring eyes. It goes straight to your wardrobe.' },
  { id: 'mask_bear', name: 'Bear Mask', kind: 'keepsake', price: 0, stack: 1, desc: 'A Fasnacht mask: a black bear with a friendly snout. It goes straight to your wardrobe.' },
  // ---- The Deep Seam (see MINE_EXPANSION.md) ----
  { id: 'carbide_pellets', name: 'Carbide Pellets', kind: 'material', price: 0, stack: 99, desc: 'Grey lumps of calcium carbide. Drop one in your headlamp with a splash of water and it hisses out acetylene. (R refills the lamp underground.)' },
  { id: 'seep_water', name: 'Drip-Seep Water', kind: 'material', price: 0, stack: 20, desc: 'Cold, clean water from a seep in the coal. For your carbide lamp, or a Coal-Chewer\'s dry throat.' },
  { id: 'hemlock_prop', name: 'Fresh Hemlock Prop', kind: 'placeable', price: 0, stack: 9, desc: 'A green hemlock post, cut to roof height. Wedge it beside a Calcified Prop (select it, press A on the floor) before you pry the tag loose.' },
  { id: 'pitch_torch', name: 'Pitch Torch', kind: 'placeable', price: 0, stack: 20, desc: 'A hemlock stake wrapped in pitch-soaked fiber. Set it down in the mine (select it, press A on the floor) and it lights a wide circle for good. Mind: anything down there can see you in torchlight, shutter or no. Never near firedamp.' },
  { id: 'coal_lump', name: 'Coal Lump', kind: 'material', price: 6, stack: 99, desc: 'A fist of good bituminous coal. Caleb sells it, the slag heaps by the old mine give it up, and once the Deep Seam is open the seams are full of it. Bake it in a Beehive Coke Oven for Calcined Coal. Underground, select it and press A to throw it: the clatter pulls the Foreman and the Coal-Chewers away to look.' },
  { id: 'calcined_coal', name: 'Calcined Coal', kind: 'material', price: 30, stack: 99, desc: 'Coal baked hard and clean in a beehive oven: light, gray-silver, and it burns hotter than charcoal ever will. Caleb needs it for Coke-Fired Steel (2) and Blue-Steel (4).' },
  { id: 'brass_button', name: '1914 Brass Button', kind: 'material', price: 30, stack: 99, desc: 'A company-store button stamped "PINE HOLLOW COAL & COKE", knocked loose with a kettle-bottom. Nora would like one. Shippable.' },
  { id: 'bird_seed', name: 'Canary Seed', kind: 'material', price: 0, stack: 99, desc: 'Millet and rape seed in a twist of paper. Feed your mine canary once a day (it pecks at it when you go down). A neglected canary sulks, and a sulking canary is not to be trusted.' },
  { id: 'club_badge', name: 'Deep Seam Club Badge', kind: 'keepsake', price: 0, stack: 1, desc: 'A Junior Cryptid Club badge with "DEEP SEAM DIVISION" lettered on in Wren\'s best hand. Carried below, it steadies your breathing a little.' },
  { id: 'blind_cavefish', name: 'Blind Cavefish', kind: 'forage', price: 120, stack: 99, desc: 'Pale as a candle, no eyes at all. Lives in the black lake of the Old Works and nowhere else. Nora wants one for the Society very badly.' },
  { id: 'cave_crayfish', name: 'Ghost Crayfish', kind: 'forage', price: 45, stack: 99, desc: 'A white crayfish from the Old Works lake. Delicious, Esther says, if you can get past the looks of it.' },
  { id: 'miner_biscuit', name: "Miner's Biscuit", kind: 'food', price: 0, stack: 20, edible: 25, desc: '+25 energy. A hard, sweet lard biscuit from the lamp-house cupboard. Warm, it can break a Coal-Chewer\'s trance.' },
  { id: 'black_powder', name: 'Black Powder Charge', kind: 'keepsake', price: 0, stack: 9, desc: 'A paper cartridge of black powder with a copper lead. One for each Master Timber Crib.' },
  { id: 'blasting_box', name: 'Hand-Crank Blasting Box', kind: 'keepsake', price: 0, stack: 1, desc: 'Wire the four Master Timber Cribs, then crank it at the ore-cart lift. The Deep Seam closes for good.' },
  { id: 'mine_ledger', name: 'Black-Edged Mine Ledger', kind: 'keepsake', price: 0, stack: 1, desc: 'The company ledger of No. 3, 1909-1914, its edges burned black. Josef Meissgeier wrote in the margins in German script. Opa Walter can read it. (Journal: MINE LEDGER.)' },
  { id: 'display_pedestal', name: 'Cabin Display Pedestal', kind: 'placeable', price: 0, stack: 9, desc: 'Place inside your cabin to show off a specimen.' },

  // ---- Whistle-Stop Diner food buffs ----
  { id: 'black_coffee', name: 'Black Coffee', kind: 'food', price: 10, stack: 20, edible: 30, desc: '+30 energy. Ida brews it strong.' },
  { id: 'pancakes', name: 'Buckwheat Pancakes', kind: 'food', price: 25, stack: 20, edible: 60, desc: '+60 energy. Buckwheat & maple syrup.' },
  { id: 'cranberry_pie', name: 'Cranberry Pie', kind: 'food', price: 30, stack: 20, edible: 40, buff: 'stealth', desc: '+40 energy. Stealth: -25% Startle gains today.' },
  // ---- Cabin stove cooking ----
  { id: 'venison_stew', name: 'Venison Stew', kind: 'food', price: 80, stack: 20, edible: 90, buff: 'haul', desc: '+90 energy. Long Haul: tools cost 1 energy today.' },
  { id: 'fried_trout', name: 'Fried Brook Trout', kind: 'food', price: 70, stack: 20, edible: 55, buff: 'calm', desc: '+55 energy. Steady Nerves: +20% Trust gains today.' },
  { id: 'rabbit_pot_pie', name: 'Rabbit Pot Pie', kind: 'food', price: 75, stack: 20, edible: 70, buff: 'stealth', desc: '+70 energy. Stealth: -25% Startle gains today.' },
  { id: 'squirrel_dumplings', name: 'Squirrel & Dumplings', kind: 'food', price: 50, stack: 20, edible: 85, desc: '+85 energy. Stick-to-your-ribs mountain cooking.' },
  { id: 'catfish_hushpuppies', name: 'Catfish & Hushpuppies', kind: 'food', price: 85, stack: 20, edible: 65, buff: 'calm', desc: '+65 energy. Steady Nerves: +20% Trust gains today.' },
  { id: 'grouse_apples', name: 'Grouse & Golden Apples', kind: 'food', price: 120, stack: 20, edible: 60, buff: 'lucky', desc: '+60 energy. Lucky: double Rare Variant odds today.' },
  { id: 'pawpaw_bread', name: 'Pawpaw Bread', kind: 'food', price: 60, stack: 20, edible: 45, buff: 'stealth', desc: '+45 energy. Stealth: -25% Startle gains today.' },
  { id: 'rabbit_haunch', name: 'Rabbit Haunch', kind: 'bait', price: 40, stack: 99, desc: 'Resin-smoked rabbit. A lure for night prowlers on the ridges and in the deep woods.' },
  { id: 'pepperoni_roll', name: 'Pepperoni Roll', kind: 'food', price: 20, stack: 20, edible: 45, buff: 'haul', desc: '+45 energy. Long Haul: tools cost 1 energy today. The coal-camp lunch.' },
  { id: 'soup_beans', name: 'Soup Beans & Cornbread', kind: 'food', price: 35, stack: 20, edible: 90, desc: '+90 energy. Pintos, ham hock, a skillet of cornbread.' },
  // ---- Seasonal community events (Calendar) ----
  { id: 'ramp_skillet', name: 'Ramps & Taters Skillet', kind: 'food', price: 45, stack: 20, edible: 100, buff: 'haul', desc: '+100 energy. Long Haul: tools cost 1 energy today. The Ramp Feed\'s pride: you\'ll smell of ramps for a week.' },
  { id: 'buckwheat_cakes', name: 'Buckwheat Cakes & Sausage', kind: 'food', price: 50, stack: 20, edible: 90, buff: 'calm', desc: '+90 energy. Steady Nerves: +20% Trust gains today. Buckwheat Festival supper.' },
  { id: 'hot_cider', name: 'Old Christmas Hot Cider', kind: 'food', price: 30, stack: 20, edible: 40, buff: 'stealth', desc: '+40 energy. Stealth: -25% Startle gains today. Mulled with cinnamon and a little black pepper.' },
  // ---- The Meissgeiers: Omi's bakery, Opa's high-country herbs, the old feast days ----
  { id: 'fastnacht_donut', name: 'Fastnacht Donut', kind: 'food', price: 25, stack: 20, edible: 50, buff: 'haul', desc: '+50 energy. Long Haul: tools cost 1 energy today. Square, potato-dough, fried in lard the night before Lent. Omi Liesl\'s are dusted in sugar.' },
  { id: 'stollen', name: 'Christmas Stollen', kind: 'food', price: 60, stack: 20, edible: 70, buff: 'calm', desc: '+70 energy. Steady Nerves: +20% Trust gains today. Dense with cranberries and candied peel, folded like a swaddled baby. Omi\'s recipe came over in 1891.' },
  { id: 'springerle', name: 'Springerle', kind: 'food', price: 35, stack: 20, edible: 30, buff: 'stealth', desc: '+30 energy. Stealth: -25% Startle gains today. Anise cookies pressed from carved wooden molds. This one shows a hare.' },
  { id: 'lebkuchen', name: 'Lebkuchen', kind: 'food', price: 40, stack: 20, edible: 40, buff: 'lucky', desc: '+40 energy. Lucky: double Rare Variant odds today. Honey-spice gingerbread, iced with a little lantern.' },
  { id: 'pork_sauerkraut', name: 'Pork & Sauerkraut', kind: 'food', price: 55, stack: 20, edible: 85, buff: 'lucky', desc: '+85 energy. Lucky: double Rare Variant odds today. New Year\'s Day supper: the pig roots forward, so the year goes forward.' },
  { id: 'alpine_tea', name: "Opa's Mountain Tea", kind: 'food', price: 45, stack: 20, edible: 35, buff: 'calm', desc: '+35 energy. Steady Nerves: +20% Trust gains today. Mountain mint and bee balm from the high meadows, dried in Opa Walter\'s rafters.' },
  { id: 'mountain_mint', name: 'Mountain Mint', kind: 'forage', price: 22, stack: 99, edible: 4, desc: 'Silvery, peppery mint from the high meadows on Radio Ridge. Opa Walter dries it for tea.' },
  { id: 'bee_balm', name: 'Bee Balm', kind: 'forage', price: 26, stack: 99, desc: 'Ragged scarlet flower heads from the ridge-top meadows. Hummingbirds and Opa Walter both go out of their way for it.' },
  { id: 'turks_cap', name: "Turk's-Cap Lily", kind: 'forage', price: 34, stack: 99, desc: 'Orange, freckled, petals swept back like a lantern. Grows only up high where the spruce starts.' },
  { id: 'wild_ginseng', name: 'Wild Ginseng Root', kind: 'forage', price: 220, stack: 99, desc: '"Sang." A forked root from the cool north slopes. Worth a fortune; Opa Walter says to plant the red berries back where you found it.' },
  { id: 'painted_egg', name: 'Painted Egg', kind: 'forage', price: 0, stack: 99, desc: 'A hard-boiled egg dyed with onion skins and beet juice, hidden in the orchard by the Osterhase. Turn them in at the egg-hunt basket.' },
  { id: 'ghost_chili', name: 'Ghost Pepper Chili', kind: 'food', price: 40, stack: 20, edible: 50, buff: 'calm', desc: '+50 energy. Steady Nerves: +20% Trust gains today.' },
];

for (const c of [...CRYPTIDS, ...REGIONAL]) {
  if (base.some((b) => b.id === c.drop.id)) continue;
  base.push({ id: c.drop.id, name: c.drop.name, kind: 'specimen', price: c.drop.price, stack: 99, desc: `${c.drop.desc} (${REGIONAL.includes(c) ? 'High Barrens souvenir' : 'Specimen'}: ${c.name})` });
}

for (const c of CROPS) {
  base.push({
    id: c.seed,
    name: `${c.name} Seeds`,
    kind: 'seed',
    crop: c.id,
    price: Math.floor(c.seedPrice / 2),
    stack: 99,
    desc: `${c.days} days${c.regrow ? `, regrows every ${c.regrow}` : ''}${c.bogOnly ? '. Damp creekside or bog soil only' : ''}. Grows best in ${seasonsLabel(CROP_SEASONS[c.id] ?? [0, 1, 2, 3])}; half speed the rest of the year. ${c.lore}`,
  });
}

base.push(...DECO_ITEMS, ...ARTISAN_ITEMS, ...TOBACCO_ITEMS, ...DIG_ITEMS, ...FARM_ITEMS, ...PRIZE_ITEMS, ...GEAR_ITEMS, ...STORY_ITEMS, ...SECRET_ITEMS, ...REGIONAL_ITEMS, ...RAIL_ITEMS, ...FISH_ITEMS, ...RES_ITEMS);

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(base.map((i) => [i.id, i]));

export function item(id: string): ItemDef {
  const d = ITEMS[id];
  if (!d) throw new Error(`Unknown item ${id}`);
  return d;
}

/** Mail-order seeds available from the Porch Workbench catalog (Phase 1). */
export const CATALOG_SEEDS: readonly string[] = [
  'seed_clover', 'seed_catnip', 'seed_moss', 'seed_corn', 'seed_pepper', 'seed_cranberry', 'seed_tobacco', 'seed_squash',
];

export interface CatalogTab {
  name: string;
  entries: ReadonlyArray<{ id: string; cost: number }>;
}

/** Mail-order seed catalog (Porch Workbench). Gear, bait & mounts are crafted or bought in town from Phase 3. */
export const CATALOG: readonly CatalogTab[] = [
  { name: 'SEEDS', entries: CATALOG_SEEDS.map((id) => ({ id, cost: CROPS.find((c) => c.seed === id)?.seedPrice ?? 0 })) },
];

/** Inventory kinds that can be thrown as bait in an encounter. */
export const BAIT_KINDS: ReadonlySet<ItemKind> = new Set<ItemKind>(['crop', 'forage', 'bait', 'material']);
/** Artisan food & drink that also work as bait (Tier 3/4 lures). */
export const EXTRA_BAIT_IDS: ReadonlySet<string> = new Set(['sweet_cider', 'apple_butter', 'pickled_ramps', 'smoked_egg', 'smoked_cheese']);

export const STARTING_ITEMS: ReadonlyArray<[string, number]> = [
  ['hoe', 1], ['watering_can', 1], ['machete', 1], ['felling_axe', 1], ['pickaxe', 1],
  ['seed_clover', 10], ['seed_catnip', 5], ['seed_moss', 3], ['seed_corn', 3],
  ['seed_shroom', 2], ['seed_pepper', 2], ['seed_cranberry', 2], ['seed_moonberry', 1],
  ['film_roll', 6],
];
