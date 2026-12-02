/** Ground tile and world-object identifiers + their gameplay properties. */
import type { ToolKind } from './items';

export const T = {
  VOID: 0,
  GRASS: 1,
  FOREST: 2,
  PATH: 3,
  SOIL: 4,
  WATER: 5,
  BRIDGE: 6,
  PORCH: 7,
  FLOOR: 8,
  WALL_TOP: 9,
  WALL_FACE: 10,
  WALL_BASE: 11,
  WALL_SIDE: 12,
  RUG: 13,
  DOORMAT: 14,
  DOOR: 15,
  HEARTH: 16,
  // ---- Phase 2 wilderness biomes ----
  BOG: 17,
  SHALLOW: 18,
  SPRING: 19,
  BOARDWALK: 20,
  HEMLOCK: 21,
  ROCKY: 22,
  SLOPE: 23,
  CLIFF: 24,
  RUIN_FLOOR: 25,
  CLOVER: 26,
  // ---- Phase 3 town ----
  PLAZA: 27,
  PLATFORM: 28,
  RAIL: 29,
  CHECKER: 30,
  MARBLE: 31,
  STAIRS: 32,
  // ---- The Deep Seam (mine expansion) ----
  COAL_FLOOR: 33,
  /** Solid coal rib (tunnel wall). */
  COAL_RIB: 34,
  MINE_RAIL: 35,
  /** Man-trip safety alcove cut into the rib: the Foreman walks past anyone in one. */
  ALCOVE: 36,
  /** Waste-rock gob pile (solid). */
  GOB: 37,
  /** Lamp House plank floor. */
  LAMP_FLOOR: 38,
  /** A low crawlway: only passable with your cap lamp shuttered, and too low for the Foreman. */
  CRAWL: 39,
  // ---- Elevation (Radio Ridge first) ----
  /** Stone steps cut through a cliff face: the two-way way between terraces. */
  STEPS: 40,
  /** A one-way rock ledge: hop down it (south), never back up. Stacked ledges are a scree chute. */
  LEDGE: 41,
  // ---- Tidewater (Rail Pass Stop 2) ----
  /** Dry beach and dune sand. */
  SAND: 42,
  /** Tidal flat, mud channel or tide pool: dry ground at low and mid tide, under water near high (engine/tideState.ts). */
  FLAT: 43,
  /** A sandbar out in the bay: only above water around low tide. */
  BAR: 44,
} as const;

/** Wadeable water: blocked unless the player owns Bog Waders. */
export const WADE_GROUND: ReadonlySet<number> = new Set<number>([T.SHALLOW, T.SPRING]);

/** Natural ground where fog can hide an encounter. */
export const WILD_GROUND: ReadonlySet<number> = new Set<number>([
  T.GRASS, T.FOREST, T.BOG, T.HEMLOCK, T.ROCKY, T.SLOPE, T.CLOVER, T.RUIN_FLOOR,
]);

/** Step-time multiplier for heavy terrain. */
export const SLOW_GROUND: Readonly<Record<number, number>> = {
  [T.SLOPE]: 1.55,
  [T.SHALLOW]: 1.4,
  [T.SPRING]: 1.4,
  [T.BOG]: 1.15,
  [T.CRAWL]: 1.8,
  [T.STEPS]: 1.3,
};

export const SOLID_GROUND: ReadonlySet<number> = new Set<number>([
  T.VOID, T.WATER, T.WALL_TOP, T.WALL_FACE, T.WALL_BASE, T.WALL_SIDE, T.CLIFF, T.COAL_RIB, T.GOB, T.LEDGE,
]);

export const O = {
  NONE: 0,
  PINE: 1,
  OAK: 2,
  BRUSH: 3,
  ROCK: 4,
  STUMP: 5,
  LOG: 6,
  BOULDER: 7,
  FENCE: 8,
  TALLGRASS: 9,
  FERN: 10,
  FLOWERS: 11,
  BRIAR: 12,
  REEDS: 13,
  LILYPAD: 14,
  MUSHROOMS: 15,
  SIGN: 16,
  MAILBOX: 17,
  WORKBENCH: 18,
  SHIP_BIN: 19,
  RAIN_BARREL: 20,
  LAMP: 21,
  BLOCK: 22,
  BED: 23,
  DESK: 24,
  DRESSER: 25,
  FIREPLACE: 26,
  PEDESTAL: 27,
  TABLE: 28,
  CHAIR: 29,
  BOOKSHELF: 30,
  STOVE: 31,
  PLANT: 32,
  CRATE: 33,
  WINDOW: 34,
  WOODPILE: 35,
  // ---- Phase 2 wilderness ----
  APPLE_TREE: 36,
  STONE_WALL: 37,
  WILLOW: 38,
  HEMLOCK_TREE: 39,
  HOLLOW_LOG: 40,
  RUIN_WALL: 41,
  LUMBER: 42,
  SAW_BLADE: 43,
  SLAG: 44,
  DEAD_TREE: 45,
  CRAN_BUSH: 46,
  // placeable lure mounts
  TOTEM: 47,
  ROD: 48,
  CHIME: 49,
  PYLON: 50,
  ROD_BASE: 51,
  // ---- Phase 3 town & interiors ----
  FOUNTAIN: 52,
  BOARD: 53,
  BENCH: 54,
  FLOWERBED: 55,
  COUNTER: 56,
  STOOL: 57,
  GRILL: 58,
  JUKEBOX: 59,
  SHELF: 60,
  ANVIL: 61,
  FORGE: 62,
  CASE: 63,
  KIOSK: 64,
  MAP_TABLE: 65,
  RAILCAR: 66,
  TICKET_BOOTH: 67,
  SIGNAL_LANTERN: 68,
  REGISTER: 69,
  POSTER: 70,
  HEDGE: 71,
  BOOTH_SEAT: 72,
  // ---- West Virginia glades ----
  RED_SPRUCE: 73,
  SKUNK_CABBAGE: 74,
  // ---- Trapping ----
  SNARE: 75,
  // ---- Barney's handcar stops ----
  HANDCAR: 76,
  STOP_SIGN: 77,
  // ---- Wildflowers & plants (seasonal looks) ----
  FORGET_ME_NOT: 78,
  THISTLE: 79,
  RHODODENDRON: 80,
  TRILLIUM: 81,
  MAYAPPLE: 82,
  INDIAN_PIPE: 83,
  PITCHER_PLANT: 84,
  CHICORY: 85,
  QUEEN_ANNE: 86,
  RAMP_PATCH: 87,
  ASTER: 88,
  // ---- Railroad, trail & homestead props ----
  CROSSBUCK: 89,
  MILEPOST: 90,
  WHISTLE_POST: 91,
  TRAILHEAD: 92,
  ROCKER: 93,
  CHIMES: 94,
  CLOTHESLINE: 95,
  CREEK_STONE: 96,
  // ---- Lived-in town props ----
  TRASH_CAN: 97,
  BIKE: 98,
  CAT: 99,
  NEWS_BOX: 100,
  FLOWER_POT: 101,
  MILK_CANS: 102,
  STATUE: 103,
  FLAGPOLE: 104,
  GUMBALL: 105,
  WATER_TOWER: 106,
  TIPPLE: 107,
  MINE_CART: 108,
  LAMP_HOUSE: 109,
  DOG: 110,
  // ---- Home interiors ----
  WALL_FRAME: 111,
  MODEL_TRAIN: 112,
  RADIO_RIG: 113,
  // ---- Story ----
  PORCH_RADIO: 114,
  /** Elias's rusted leg-hold traps in the Old Growth (the Sasquatch arc). */
  OLD_TRAP: 115,
  // ---- Town Restoration Ledger ----
  GAZEBO: 116,
  LEDGER: 117,
  // ---- The Meissgeiers ----
  /** A painted barn star on a post in your yard (the Snallygaster ward). */
  BARN_STAR: 118,
  // ---- The Deep Seam (mine expansion) ----
  /** A 1914 miner turned to anthracite, holding up the roof. */
  CALCIFIED: 119,
  /** A fresh hemlock prop you wedged in. */
  HEMLOCK_PROP: 120,
  /** An old timber post (taps RING). */
  MINE_POST: 121,
  /** Sealed crosscut rubble wall. */
  RUBBLE: 122,
  /** A tin dinner bucket (a spirit's, or just lore). */
  BUCKET: 123,
  /** Chalk tally marks on the rib. */
  CHALK: 124,
  /** A loose page of the Black-Edged Mine Ledger. */
  LEDGER_PAGE: 125,
  /** Drip-seep water. */
  SEEP: 126,
  /** A tin of carbide pellets. */
  CARBIDE: 127,
  /** Master Timber Crib (Level 3). */
  CRIB: 128,
  /** Lift cage / ore-cart lift between levels. */
  LIFT: 129,
  /** The 1914 In-and-Out Board. */
  INOUT_BOARD: 130,
  /** The Lamp House locker (the Mine Kit). */
  LOCKER: 131,
  /** Timber rack: fresh hemlock props. */
  TIMBER_RACK: 132,
  ORE_CART: 133,
  /** Brattice cloth curtain (decor, walkable-looking but solid). */
  BRATTICE: 134,
  /** First-aid box (the respirator). */
  FIRST_AID: 135,
  /** Biscuit cupboard. */
  CUPBOARD: 136,
  /** A pitch torch you set down in the mine. */
  TORCH: 137,
  /** A glinting coal seam in the rib: lumps for decoys (and a little coin). */
  COAL_SEAM: 138,
  /** The rideable ore car on Level 1's haulage rail. */
  RIDE_CART: 139,
  /** Your canary's cage, home at the cabin after the Deep Seam is sealed. */
  CANARY_CAGE: 140,
  /** Pale cave fungus in the Old Works (a little light of its own). */
  GLOW_FUNGUS: 141,
  // ---- Homestead decorations (src/data/homestead.ts) ----
  FIRE_PIT: 142,
  LOG_BENCH: 143,
  CHICKEN_COOP: 144,
  PICNIC_TABLE: 145,
  LANTERN_POST: 146,
  BIRDHOUSE: 147,
  SCARECROW: 148,
  PLANTER: 149,
  WALL_PAINTING: 150,
  WALL_PHOTO: 151,
  WALL_MAP: 152,
  WALL_SAMPLER: 153,
  WALL_QUILT: 154,
  WALL_BANJO: 155,
  WALL_ANTLERS: 156,
  WALL_CLOCK: 157,
  ARMCHAIR: 158,
  FLOOR_LAMP: 159,
  POTTED_FERN: 160,
  PORCH_SWING: 161,
  BEE_SKEP: 162,
  SMOKEHOUSE: 163,
  ROOT_CELLAR: 164,
  HAMMOCK: 165,
  WEATHER_VANE: 166,
  CARVING_MOTHMAN: 167,
  CARVING_SHEEPSQUATCH: 168,
  FLAGPOLE_HOME: 169,
  JACK_O_LANTERN: 170,
  PATH_STONE: 171,
  RECORD_PLAYER: 172,
  RAG_RUG: 173,
  PET_BED: 174,
  /** Your companion's home in the yard: dog house, cat tower or raven perch. */
  PET_HOUSE: 175,
  // ---- Main Street furniture & the old churchyard ----
  /** A creosote pole with a crossarm; the town's wires hang from these. */
  UTILITY_POLE: 176,
  /** A rusted fire hydrant on Main Street. */
  HYDRANT: 177,
  /** A coal bin / ash can by a door. */
  COAL_BIN: 178,
  /** A leaning headstone in the old churchyard. */
  GRAVESTONE: 179,
  // ---- Wild photography ----
  /** Something passed here: tracks, a rubbed tree, a flattened nest. Shoot it for a wild frame. */
  WILD_FRAME: 180,
  // ---- The chapel nave ----
  PEW: 181,
  LECTERN: 182,
  BELL_ROPE: 183,
  HYMN_BOARD: 184,
  CHAPEL_PLAQUE: 185,
  MEMORIAL_STONE: 186,
  WALL_PRINT: 187,
  SPILLED_PACK: 188,
  // ---- Artisan machines, the cabin's new rooms, tapping ----
  KETTLE: 189,
  CIDER_PRESS: 190,
  SORGHUM_MILL: 191,
  CANNING_RACK: 192,
  STILL: 193,
  AGING_RACK: 194,
  DARKROOM: 195,
  PANTRY: 196,
  BIG_STOVE: 197,
  KEEPSAKE_SHELF: 198,
  MAPLE: 199,
  BIRCH: 200,
  // ---- Digging, the museum's new wings, the year-end plaque ----
  DIG_SPOT: 201,
  ARTIFACT_CASE: 202,
  MINERAL_CASE: 203,
  STAR_PLAQUE: 204,
  // ---- Homestead expansion: sprinklers, fruit trees, berry canes, the barn and its machines ----
  SPRINKLER: 205,
  SPRINKLER_PLUS: 206,
  FRUIT_TREE: 207,
  BERRY_CANE: 208,
  BARN: 209,
  BUTTER_CHURN: 210,
  CHEESE_PRESS: 211,
  // ---- Tool tiers: shortcut blocks ----
  DEADFALL: 212,
  OUTCROP: 213,
  // ---- Story props: the world keeping the story's promises ----
  STATION_CLOCK: 214,
  BROOM_RACK: 215,
  RANGER_CAMP: 216,
  TOAST_BOARD: 217,
  KEEPSAKE_DRAWER: 218,
  // ---- The forge's coke ----
  COKE_OVEN: 219,
  // ---- The valley's Easter eggs (data/secrets.ts) ----
  TRACK_CHEST: 220,
  GEN_SHED: 221,
  OILSKIN_BUNDLE: 222,
  MOSS_STUMP: 223,
  WALL_NICHE: 224,
  TIN_BOX: 225,
  LOOSE_EARTH: 226,
  SURVEY_SATCHEL: 227,
  SAW_BOILER: 228,
  // ---- The Ranger's Rail Pass: the High Barrens (data/barrens.ts) ----
  WALL_POSTCARD: 229,
  WOLPERTINGER_CARVING: 230,
  RAIL_BOARD: 231,
  CAIRN: 232,
  FLAG_SPRUCE: 233,
  BLUEBERRY: 234,
  ALPHORN_STAND: 235,
  CHEESE_WHEEL: 236,
  // ---- Tidewater (Rail Pass Stop 2) ----
  LIGHTHOUSE: 237,
  PILING: 238,
  CORDGRASS: 239,
  OYSTER_BED: 240,
  WRECK: 241,
  WRECK_CHEST: 242,
  BELL_BUOY: 243,
  NET_RACK: 244,
  CRAB_POTS: 245,
  DUNE_GRASS: 246,
  WALL_LIGHTHOUSE: 247,
  TIDE_BELL: 248,
  SKIFF: 249,
  BEACH_WRECK: 250,
  /** Tidewater shore dressing; which one (riprap, driftwood, sand fence, clothesline, buoy tree, anchor, sign) is in def.meta. */
  SHORE_PROP: 251,
  DEADRISE: 252,
} as const;

/** Objects that count as encounter cover when stepped through. */
export const COVER_OBJECTS: ReadonlySet<number> = new Set<number>([O.TALLGRASS, O.REEDS, O.FERN, O.CRAN_BUSH, O.SKUNK_CABBAGE, O.BLUEBERRY, O.CORDGRASS, O.DUNE_GRASS]);

/** Placeable lure-mount item id -> object id. */
export const MOUNT_OBJECT: Readonly<Record<string, number>> = {
  lure_totem: O.TOTEM,
  lightning_rod: O.ROD,
  antler_chime: O.CHIME,
  tesla_pylon: O.PYLON,
};

export type Interact =
  | 'bed' | 'desk' | 'dresser' | 'fireplace' | 'pedestal' | 'workbench' | 'ship' | 'barrel'
  | 'snare' | 'handcar' | 'rocker' | 'radio' | 'cat' | 'dog' | 'gumball' | 'sign' | 'mailbox' | 'bookshelf' | 'stove' | 'crate' | 'lamp' | 'table' | 'woodpile' | 'plant'
  | 'apple' | 'hollow' | 'mount' | 'sawblade' | 'rodbase'
  | 'board' | 'counter' | 'case' | 'kiosk' | 'maptable' | 'railcar' | 'booth' | 'signal' | 'jukebox'
  | 'grill' | 'shelf' | 'anvil' | 'fountain' | 'poster' | 'trap' | 'gazebo' | 'ledger' | 'barnstar' | 'mine' | 'deco' | 'pethouse' | 'shoot'
  | 'dig' | 'artcase' | 'mineralcase' | 'machine' | 'rack' | 'darkroom' | 'pantry' | 'keepsakes' | 'spill' | 'pew' | 'bellrope' | 'hymnboard' | 'plaque' | 'memorial' | 'lectern' | 'farm' | 'story' | 'secret' | 'rail';

export interface Drop {
  item: string;
  chance: number;
  min: number;
  max: number;
}

export interface ObjProps {
  name: string;
  solid: boolean;
  /** Tool that damages / clears this object. */
  tool?: ToolKind;
  hp?: number;
  drops?: Drop[];
  interact?: Interact;
  /** Lowest forge tier of the tool that can break it (0 = any). */
  minTier?: number;
  /** Footprint width in tiles (anchor = bottom-left). */
  fw?: number;
  /** Footprint height in tiles. */
  fh?: number;
}

export const OBJ_PROPS: Record<number, ObjProps> = {
  [O.NONE]: { name: '', solid: false },
  [O.PINE]: { name: 'Pitch Pine', solid: true },
  [O.OAK]: { name: 'Scrub Oak', solid: true },
  [O.BRUSH]: { name: 'Brush', solid: true, tool: 'machete', hp: 1, drops: [{ item: 'plant_fiber', chance: 0.7, min: 1, max: 2 }, { item: 'wild_acorn', chance: 0.12, min: 1, max: 1 }] },
  [O.ROCK]: { name: 'Rock', solid: true, tool: 'pick', hp: 3, drops: [{ item: 'field_stone', chance: 0.75, min: 1, max: 2 }, { item: 'crushed_quartz', chance: 0.3, min: 1, max: 1 }, { item: 'mineral_salt', chance: 0.12, min: 1, max: 1 }] },
  [O.STUMP]: { name: 'Stump', solid: true, tool: 'axe', hp: 4, drops: [{ item: 'timber', chance: 0.5, min: 1, max: 2 }, { item: 'pine_resin', chance: 0.8, min: 1, max: 2 }, { item: 'charred_wood', chance: 0.25, min: 1, max: 1 }] },
  [O.LOG]: { name: 'Fallen Log', solid: true, tool: 'axe', hp: 5, drops: [{ item: 'timber', chance: 0.5, min: 1, max: 2 }, { item: 'charred_wood', chance: 0.5, min: 1, max: 2 }, { item: 'pine_resin', chance: 0.4, min: 1, max: 1 }] },
  [O.BOULDER]: { name: 'Boulder', solid: true, tool: 'pick', hp: 12, minTier: 1, drops: [{ item: 'field_stone', chance: 1, min: 2, max: 4 }, { item: 'crushed_quartz', chance: 0.4, min: 1, max: 1 }, { item: 'smoky_quartz', chance: 0.2, min: 1, max: 1 }, { item: 'banded_agate', chance: 0.06, min: 1, max: 1 }] },
  [O.DEADFALL]: { name: 'Heavy Deadfall', solid: true, tool: 'axe', hp: 12, minTier: 1, drops: [{ item: 'timber', chance: 1, min: 2, max: 3 }, { item: 'charred_wood', chance: 0.5, min: 1, max: 2 }, { item: 'pine_resin', chance: 0.4, min: 1, max: 1 }] },
  [O.STATION_CLOCK]: { name: 'Station Clock', solid: true, interact: 'story' },
  [O.BROOM_RACK]: { name: 'Broom Rack', solid: true, interact: 'story' },
  [O.RANGER_CAMP]: { name: 'Rowan\'s Camp', solid: true, interact: 'story' },
  [O.TOAST_BOARD]: { name: 'Painted Board', solid: true, interact: 'story' },
  [O.KEEPSAKE_DRAWER]: { name: 'Archive Drawer', solid: true, interact: 'story' },
  [O.OUTCROP]: { name: 'Iron Outcrop', solid: true, tool: 'pick', hp: 12, minTier: 2, drops: [{ item: 'field_stone', chance: 1, min: 2, max: 3 }, { item: 'bog_iron', chance: 0.5, min: 1, max: 1 }, { item: 'crushed_quartz', chance: 0.5, min: 1, max: 2 }, { item: 'banded_agate', chance: 0.25, min: 1, max: 1 }, { item: 'smoky_quartz', chance: 0.2, min: 1, max: 1 }] },
  [O.FENCE]: { name: 'Fence', solid: true },
  [O.TALLGRASS]: { name: 'Tall Grass', solid: false, tool: 'machete', hp: 1, drops: [{ item: 'plant_fiber', chance: 0.45, min: 1, max: 1 }] },
  [O.FERN]: { name: 'Fern', solid: false, tool: 'machete', hp: 1, drops: [{ item: 'plant_fiber', chance: 0.3, min: 1, max: 1 }] },
  [O.FLOWERS]: { name: 'Wildflowers', solid: false },
  [O.BRIAR]: { name: 'Shortcut Briar', solid: true, tool: 'machete', hp: 2, drops: [{ item: 'plant_fiber', chance: 0.6, min: 1, max: 2 }] },
  [O.REEDS]: { name: 'Cattails', solid: false },
  [O.LILYPAD]: { name: 'Lily Pad', solid: true },
  [O.MUSHROOMS]: { name: 'Toadstools', solid: false },
  [O.SIGN]: { name: 'Sign', solid: true, interact: 'sign' },
  [O.MAILBOX]: { name: 'Mailbox', solid: true, interact: 'mailbox' },
  [O.WORKBENCH]: { name: 'Porch Workbench', solid: true, interact: 'workbench' },
  [O.SHIP_BIN]: { name: 'Shipping Bin', solid: true, interact: 'ship' },
  [O.RAIN_BARREL]: { name: 'Rain Barrel', solid: true, interact: 'barrel' },
  [O.LAMP]: { name: 'Lamp Post', solid: true, interact: 'lamp' },
  [O.BLOCK]: { name: '', solid: true },
  [O.BED]: { name: 'Bed', solid: true, interact: 'bed', fh: 2 },
  [O.DESK]: { name: 'Save Journal', solid: true, interact: 'desk' },
  [O.DRESSER]: { name: 'Wardrobe', solid: true, interact: 'dresser' },
  [O.FIREPLACE]: { name: 'Fireplace', solid: true, interact: 'fireplace', fw: 2 },
  [O.PEDESTAL]: { name: 'Trophy Pedestal', solid: true, interact: 'pedestal' },
  [O.TABLE]: { name: 'Table', solid: true, interact: 'table' },
  [O.CHAIR]: { name: 'Chair', solid: true },
  [O.BOOKSHELF]: { name: 'Bookshelf', solid: true, interact: 'bookshelf' },
  [O.STOVE]: { name: 'Stove', solid: true, interact: 'stove' },
  [O.PLANT]: { name: 'Houseplant', solid: true, interact: 'plant' },
  [O.CRATE]: { name: 'Crate', solid: true, interact: 'crate' },
  [O.WINDOW]: { name: 'Window', solid: true },
  [O.WOODPILE]: { name: 'Woodpile', solid: true, interact: 'woodpile' },
  [O.APPLE_TREE]: { name: 'Heirloom Apple Tree', solid: true, interact: 'apple' },
  [O.STONE_WALL]: { name: 'Stone Wall', solid: true },
  [O.WILLOW]: { name: 'Weeping Willow', solid: true },
  [O.HEMLOCK_TREE]: { name: 'Ancient Hemlock', solid: true },
  [O.HOLLOW_LOG]: { name: 'Hollow Log', solid: true, interact: 'hollow' },
  [O.RUIN_WALL]: { name: 'Sawmill Ruin', solid: true },
  [O.LUMBER]: { name: 'Rotting Lumber', solid: true, tool: 'axe', hp: 3, drops: [{ item: 'timber', chance: 0.5, min: 1, max: 2 }, { item: 'iron_nail', chance: 0.6, min: 1, max: 2 }, { item: 'charred_wood', chance: 0.3, min: 1, max: 1 }] },
  [O.SAW_BLADE]: { name: 'Rusted Saw Blade', solid: true, interact: 'sawblade' },
  [O.SLAG]: { name: 'Slag Heap', solid: true, tool: 'pick', hp: 4, drops: [{ item: 'scrap_copper', chance: 0.7, min: 1, max: 2 }, { item: 'coal_lump', chance: 0.6, min: 1, max: 2 }, { item: 'crushed_quartz', chance: 0.3, min: 1, max: 1 }] },
  [O.DEAD_TREE]: { name: 'Lightning-Struck Snag', solid: true },
  [O.CRAN_BUSH]: { name: 'Wild Cranberry', solid: false },
  [O.RED_SPRUCE]: { name: 'Red Spruce', solid: true },
  [O.SKUNK_CABBAGE]: { name: 'Skunk Cabbage', solid: false },
  [O.SNARE]: { name: 'Snare Trap', solid: true, interact: 'snare' },
  [O.CALCIFIED]: { name: 'Calcified Prop', solid: true, interact: 'mine' },
  [O.HEMLOCK_PROP]: { name: 'Hemlock Prop', solid: true, interact: 'mine' },
  [O.MINE_POST]: { name: 'Timber Post', solid: true, interact: 'mine' },
  [O.RUBBLE]: { name: 'Sealed Crosscut', solid: true, interact: 'mine' },
  [O.BUCKET]: { name: 'Dinner Bucket', solid: true, interact: 'mine' },
  [O.CHALK]: { name: 'Chalk Marks', solid: true, interact: 'mine' },
  [O.LEDGER_PAGE]: { name: 'Ledger Page', solid: false, interact: 'mine' },
  [O.SEEP]: { name: 'Drip-Seep', solid: true, interact: 'mine' },
  [O.CARBIDE]: { name: 'Carbide Tin', solid: true, interact: 'mine' },
  [O.CRIB]: { name: 'Master Timber Crib', solid: true, interact: 'mine' },
  [O.LIFT]: { name: 'Lift Cage', solid: true, interact: 'mine' },
  [O.INOUT_BOARD]: { name: 'In-and-Out Board', solid: true, interact: 'mine', fw: 2 },
  [O.LOCKER]: { name: 'Lamp-House Locker', solid: true, interact: 'mine' },
  [O.TIMBER_RACK]: { name: 'Timber Rack', solid: true, interact: 'mine' },
  [O.ORE_CART]: { name: 'Ore Car', solid: true, interact: 'mine' },
  [O.BRATTICE]: { name: 'Brattice Curtain', solid: true, interact: 'mine' },
  [O.FIRST_AID]: { name: 'First-Aid Box', solid: true, interact: 'mine' },
  [O.CUPBOARD]: { name: 'Biscuit Cupboard', solid: true, interact: 'mine' },
  [O.TORCH]: { name: 'Pitch Torch', solid: false, interact: 'mine' },
  [O.COAL_SEAM]: { name: 'Coal Seam', solid: true, interact: 'mine' },
  [O.RIDE_CART]: { name: 'Ore Car', solid: true, interact: 'mine' },
  [O.CANARY_CAGE]: { name: 'Canary Cage', solid: true, interact: 'mine' },
  [O.GLOW_FUNGUS]: { name: 'Cave Fungus', solid: false, interact: 'mine' },
  [O.FIRE_PIT]: { name: 'Fire Pit', solid: true, interact: 'deco' },
  [O.LOG_BENCH]: { name: 'Log Bench', solid: true, interact: 'deco' },
  [O.CHICKEN_COOP]: { name: 'Chicken Coop', solid: true, interact: 'deco' },
  [O.PICNIC_TABLE]: { name: 'Picnic Table', solid: true, interact: 'deco' },
  [O.LANTERN_POST]: { name: 'Lantern Post', solid: true, interact: 'deco' },
  [O.BIRDHOUSE]: { name: 'Birdhouse', solid: true, interact: 'deco' },
  [O.SCARECROW]: { name: 'Scarecrow', solid: true, interact: 'deco' },
  [O.PLANTER]: { name: 'Flower Planter', solid: true, interact: 'deco' },
  [O.WALL_PAINTING]: { name: 'Painting', solid: true, interact: 'deco' },
  [O.WALL_PHOTO]: { name: 'Family Photo', solid: true, interact: 'deco' },
  [O.WALL_PRINT]: { name: 'Framed Print', solid: true, interact: 'deco' },
  [O.WALL_MAP]: { name: 'Park Map', solid: true, interact: 'deco' },
  [O.WALL_SAMPLER]: { name: 'Sampler', solid: true, interact: 'deco' },
  [O.WALL_QUILT]: { name: 'Wall Quilt', solid: true, interact: 'deco' },
  [O.WALL_BANJO]: { name: 'Banjo', solid: true, interact: 'deco' },
  [O.WALL_ANTLERS]: { name: 'Antlers', solid: true, interact: 'deco' },
  [O.WALL_CLOCK]: { name: 'Cuckoo Clock', solid: true, interact: 'deco' },
  [O.ARMCHAIR]: { name: 'Armchair', solid: true, interact: 'deco' },
  [O.FLOOR_LAMP]: { name: 'Floor Lamp', solid: true, interact: 'deco' },
  [O.POTTED_FERN]: { name: 'Potted Fern', solid: true, interact: 'deco' },
  [O.PORCH_SWING]: { name: 'Porch Swing', solid: true, interact: 'deco' },
  [O.BEE_SKEP]: { name: 'Bee Skep', solid: true, interact: 'deco' },
  [O.SMOKEHOUSE]: { name: 'Smokehouse', solid: true, interact: 'deco' },
  [O.ROOT_CELLAR]: { name: 'Root Cellar', solid: true, interact: 'deco' },
  [O.HAMMOCK]: { name: 'Hammock', solid: true, interact: 'deco' },
  [O.WEATHER_VANE]: { name: 'Weather Vane', solid: true, interact: 'deco' },
  [O.CARVING_MOTHMAN]: { name: 'Mothman Carving', solid: true, interact: 'deco' },
  [O.CARVING_SHEEPSQUATCH]: { name: 'Sheepsquatch Carving', solid: true, interact: 'deco' },
  [O.FLAGPOLE_HOME]: { name: 'Flag Pole', solid: true, interact: 'deco' },
  [O.JACK_O_LANTERN]: { name: "Jack-o'-Lantern", solid: true, interact: 'deco' },
  [O.PATH_STONE]: { name: 'Stepping Stones', solid: false, interact: 'deco' },
  [O.RECORD_PLAYER]: { name: 'Record Player', solid: true, interact: 'deco' },
  [O.RAG_RUG]: { name: 'Rag Rug', solid: false, interact: 'deco' },
  [O.PET_BED]: { name: 'Pet Bed', solid: false, interact: 'deco' },
  [O.PET_HOUSE]: { name: 'Pet House', solid: true, interact: 'pethouse' },
  [O.HANDCAR]: { name: 'Handcar', solid: true, interact: 'handcar' },
  [O.FORGET_ME_NOT]: { name: 'Forget-me-nots', solid: false },
  [O.THISTLE]: { name: 'Thistle', solid: false },
  [O.RHODODENDRON]: { name: 'Rhododendron', solid: true, tool: 'machete', hp: 3, drops: [{ item: 'plant_fiber', chance: 0.6, min: 1, max: 2 }] },
  [O.TRILLIUM]: { name: 'Trillium', solid: false },
  [O.MAYAPPLE]: { name: 'Mayapple', solid: false },
  [O.INDIAN_PIPE]: { name: 'Indian Pipe', solid: false },
  [O.PITCHER_PLANT]: { name: 'Pitcher Plant', solid: false },
  [O.CHICORY]: { name: 'Chicory', solid: false },
  [O.QUEEN_ANNE]: { name: "Queen Anne's Lace", solid: false },
  [O.RAMP_PATCH]: { name: 'Ramp Patch', solid: false },
  [O.ASTER]: { name: 'Asters', solid: false },
  [O.CROSSBUCK]: { name: 'Railroad Crossing', solid: true, interact: 'sign' },
  [O.MILEPOST]: { name: 'Milepost', solid: true, interact: 'sign' },
  [O.WHISTLE_POST]: { name: 'Whistle Post', solid: true, interact: 'sign' },
  [O.TRAILHEAD]: { name: 'Trailhead Board', solid: true, interact: 'sign' },
  [O.ROCKER]: { name: 'Rocking Chair', solid: true, interact: 'rocker' },
  [O.CHIMES]: { name: 'Wind Chimes', solid: false },
  [O.CLOTHESLINE]: { name: 'Clothesline', solid: true, fw: 3 },
  [O.CREEK_STONE]: { name: 'Creek Stones', solid: false },
  [O.TRASH_CAN]: { name: 'Trash Can', solid: true },
  [O.BIKE]: { name: 'Bicycle', solid: true },
  [O.CAT]: { name: 'Porch Cat', solid: true, interact: 'cat' },
  [O.NEWS_BOX]: { name: 'Newspaper Box', solid: true, interact: 'sign' },
  [O.FLOWER_POT]: { name: 'Flower Pot', solid: false },
  [O.MILK_CANS]: { name: 'Milk Cans', solid: true },
  [O.STATUE]: { name: "Miners' Memorial", solid: true, interact: 'sign' },
  [O.FLAGPOLE]: { name: 'Flagpole', solid: true },
  [O.GUMBALL]: { name: 'Gumball Machine', solid: true, interact: 'gumball' },
  [O.WATER_TOWER]: { name: 'Water Tower', solid: true, interact: 'sign', fw: 2, fh: 2 },
  [O.TIPPLE]: { name: 'Coal Tipple', solid: true, interact: 'sign', fw: 3, fh: 2 },
  [O.MINE_CART]: { name: 'Mine Cart', solid: true, interact: 'sign' },
  [O.LAMP_HOUSE]: { name: 'Lamp House', solid: true, interact: 'mine', fw: 2, fh: 2 },
  [O.DOG]: { name: 'Old Hound', solid: true, interact: 'dog' },
  [O.WALL_FRAME]: { name: 'Picture', solid: true },
  [O.MODEL_TRAIN]: { name: 'Model Railroad', solid: true, interact: 'sign', fw: 2 },
  [O.RADIO_RIG]: { name: 'Radio Rig', solid: true, interact: 'sign', fw: 2 },
  [O.PORCH_RADIO]: { name: 'Porch Radio', solid: true, interact: 'radio' },
  [O.OLD_TRAP]: { name: 'Rusted Trap', solid: true, interact: 'trap' },
  [O.GAZEBO]: { name: 'Gazebo', solid: true, interact: 'gazebo', fw: 3, fh: 2 },
  [O.LEDGER]: { name: 'Restoration Ledger', solid: true, interact: 'ledger' },
  [O.BARN_STAR]: { name: 'Painted Barn Star', solid: true, interact: 'barnstar' },
  [O.STOP_SIGN]: { name: 'Handcar Stop', solid: true, interact: 'handcar' },
  [O.TOTEM]: { name: 'Wooden Lure Totem', solid: true, interact: 'mount' },
  [O.ROD]: { name: 'Copper Lightning Rod', solid: true, interact: 'mount' },
  [O.CHIME]: { name: 'Bone & Antler Chime', solid: true, interact: 'mount' },
  [O.PYLON]: { name: 'Tesla Coil Pylon', solid: true, interact: 'mount' },
  [O.ROD_BASE]: { name: 'Lightning-Rod Mount', solid: true, interact: 'rodbase' },
  [O.FOUNTAIN]: { name: 'Founders Fountain', solid: true, interact: 'fountain', fw: 2, fh: 2 },
  [O.BOARD]: { name: 'Bulletin Board', solid: true, interact: 'board' },
  [O.BENCH]: { name: 'Bench', solid: true },
  [O.FLOWERBED]: { name: 'Flowerbed', solid: true },
  [O.COUNTER]: { name: 'Counter', solid: true, interact: 'counter' },
  [O.STOOL]: { name: 'Stool', solid: true },
  [O.GRILL]: { name: 'Griddle', solid: true, interact: 'grill' },
  [O.JUKEBOX]: { name: 'Jukebox', solid: true, interact: 'jukebox' },
  [O.SHELF]: { name: 'Shelf', solid: true, interact: 'shelf' },
  [O.ANVIL]: { name: 'Anvil', solid: true, interact: 'anvil' },
  [O.FORGE]: { name: 'Forge', solid: true, interact: 'anvil' },
  [O.CASE]: { name: 'Display Case', solid: true, interact: 'case' },
  [O.KIOSK]: { name: 'Gift Shop Kiosk', solid: true, interact: 'kiosk' },
  [O.MAP_TABLE]: { name: 'Survey Map Table', solid: true, interact: 'maptable' },
  [O.RAILCAR]: { name: 'Rusted Rail Car', solid: true, interact: 'railcar', fw: 2, fh: 3 },
  [O.TICKET_BOOTH]: { name: 'Ticket Booth', solid: true, interact: 'booth' },
  [O.SIGNAL_LANTERN]: { name: 'Signal Lantern', solid: true, interact: 'signal' },
  [O.REGISTER]: { name: 'Register', solid: true, interact: 'counter' },
  [O.POSTER]: { name: 'Poster', solid: true, interact: 'poster' },
  [O.HEDGE]: { name: 'Hedge', solid: true },
  [O.BOOTH_SEAT]: { name: 'Booth Seat', solid: true },
  [O.UTILITY_POLE]: { name: 'Creosote Pole', solid: true },
  [O.HYDRANT]: { name: 'Fire Hydrant', solid: true },
  [O.COAL_BIN]: { name: 'Coal Bin', solid: true },
  [O.GRAVESTONE]: { name: 'Headstone', solid: true, interact: 'sign' },
  [O.WILD_FRAME]: { name: 'Something Passed Here', solid: false, interact: 'shoot' },
  [O.KETTLE]: { name: 'Apple Butter Kettle', solid: true, interact: 'machine' },
  [O.CIDER_PRESS]: { name: 'Cider Press', solid: true, interact: 'machine' },
  [O.SORGHUM_MILL]: { name: 'Sorghum Mill', solid: true, interact: 'machine' },
  [O.CANNING_RACK]: { name: 'Canning Rack', solid: true, interact: 'machine' },
  [O.STILL]: { name: 'Mountain Still', solid: true, interact: 'machine' },
  [O.COKE_OVEN]: { name: 'Beehive Coke Oven', solid: true, interact: 'machine' },
  [O.TRACK_CHEST]: { name: "Trackman's Chest", solid: true, interact: 'secret' },
  [O.GEN_SHED]: { name: 'Generator Shed', solid: true, interact: 'secret' },
  [O.OILSKIN_BUNDLE]: { name: 'Oilskin Bundle', solid: true, interact: 'secret' },
  [O.MOSS_STUMP]: { name: 'Great Hollow Stump', solid: true, interact: 'secret' },
  [O.WALL_NICHE]: { name: 'Loose Stone', solid: true, interact: 'secret' },
  [O.TIN_BOX]: { name: 'Tin Box', solid: true, interact: 'secret' },
  [O.LOOSE_EARTH]: { name: 'Turned Earth', solid: false, interact: 'secret' },
  [O.SURVEY_SATCHEL]: { name: 'Canvas Satchel', solid: true, interact: 'secret' },
  [O.SAW_BOILER]: { name: 'Donkey Boiler', solid: true, interact: 'secret' },
  [O.WALL_POSTCARD]: { name: 'Framed Postcard', solid: true, interact: 'deco' },
  [O.WOLPERTINGER_CARVING]: { name: 'Wooden Wolpertinger', solid: true, interact: 'deco' },
  [O.RAIL_BOARD]: { name: 'Rail Board', solid: true, interact: 'rail' },
  [O.CAIRN]: { name: 'Surveyor\'s Cairn', solid: true, interact: 'rail' },
  [O.FLAG_SPRUCE]: { name: 'Flag Spruce', solid: true },
  [O.BLUEBERRY]: { name: 'Lowbush Blueberry', solid: false },
  [O.ALPHORN_STAND]: { name: 'Alphorn Stand', solid: true, interact: 'rail' },
  [O.CHEESE_WHEEL]: { name: 'Cheese Rack', solid: true, interact: 'rail' },
  [O.LIGHTHOUSE]: { name: 'Lighthouse', solid: true, interact: 'rail', fw: 3, fh: 3 },
  [O.PILING]: { name: 'Old Piling', solid: true },
  [O.CORDGRASS]: { name: 'Cordgrass', solid: false },
  [O.OYSTER_BED]: { name: 'Oyster Bed', solid: false, interact: 'rail' },
  [O.WRECK]: { name: 'Wreck Timbers', solid: true, interact: 'rail' },
  [O.WRECK_CHEST]: { name: 'Something in the Sand', solid: true, interact: 'rail' },
  [O.BELL_BUOY]: { name: 'Bell Buoy', solid: true, interact: 'rail' },
  [O.NET_RACK]: { name: 'Chandlery Counter', solid: true, interact: 'rail' },
  [O.CRAB_POTS]: { name: 'Crab Pots', solid: true },
  [O.DUNE_GRASS]: { name: 'Dune Grass', solid: false },
  [O.WALL_LIGHTHOUSE]: { name: 'Lighthouse Print', solid: true, interact: 'deco' },
  [O.TIDE_BELL]: { name: 'Brass Tide-Bell', solid: true, interact: 'deco' },
  [O.SKIFF]: { name: 'Skiff', solid: true, interact: 'rail' },
  [O.BEACH_WRECK]: { name: 'Beached Bugeye', solid: true, interact: 'rail', fw: 6, fh: 3 },
  [O.SHORE_PROP]: { name: 'Shore', solid: true, interact: 'rail' },
  [O.DEADRISE]: { name: 'Deadrise Workboat', solid: true, interact: 'rail', fw: 2 },
  [O.AGING_RACK]: { name: 'Aging Rack', solid: true, interact: 'rack' },
  [O.DARKROOM]: { name: 'Darkroom Bench', solid: true, interact: 'darkroom' },
  [O.PANTRY]: { name: 'Pantry', solid: true, interact: 'pantry' },
  [O.BIG_STOVE]: { name: 'Six-Lid Range', solid: true, interact: 'stove' },
  [O.KEEPSAKE_SHELF]: { name: 'Keepsake Shelf', solid: true, interact: 'keepsakes' },
  [O.DIG_SPOT]: { name: 'Something Buried', solid: false, interact: 'dig' },
  [O.ARTIFACT_CASE]: { name: 'Valley Artifacts Case', solid: true, interact: 'artcase' },
  [O.MINERAL_CASE]: { name: 'Hollow Minerals Case', solid: true, interact: 'mineralcase' },
  [O.STAR_PLAQUE]: { name: 'Mantel Plaque', solid: true },
  [O.SPRINKLER]: { name: 'Sprinkler', solid: true, interact: 'deco' },
  [O.SPRINKLER_PLUS]: { name: 'Rotary Sprinkler', solid: true, interact: 'deco' },
  [O.FRUIT_TREE]: { name: 'Fruit Tree', solid: true, interact: 'farm' },
  [O.BERRY_CANE]: { name: 'Berry Canes', solid: true, interact: 'farm' },
  [O.BARN]: { name: 'Small Barn', solid: true, interact: 'farm', fw: 4, fh: 3 },
  [O.BUTTER_CHURN]: { name: 'Butter Churn', solid: true, interact: 'machine' },
  [O.CHEESE_PRESS]: { name: 'Cheese Press', solid: true, interact: 'machine' },
  [O.MAPLE]: { name: 'Sugar Maple', solid: true },
  [O.BIRCH]: { name: 'Sweet Birch', solid: true },
  [O.SPILLED_PACK]: { name: 'Your Spilled Pack', solid: false, interact: 'spill' },
  [O.PEW]: { name: 'Pew', solid: false, interact: 'pew' },
  [O.LECTERN]: { name: 'Lectern', solid: true, interact: 'lectern' },
  [O.BELL_ROPE]: { name: 'Bell Rope', solid: true, interact: 'bellrope' },
  [O.HYMN_BOARD]: { name: 'Hymn Board', solid: true, interact: 'hymnboard' },
  [O.CHAPEL_PLAQUE]: { name: 'Brass Plaque', solid: true, interact: 'plaque' },
  [O.MEMORIAL_STONE]: { name: 'Memorial Stone', solid: true, interact: 'memorial' },
};

export function objProps(o: number): ObjProps {
  return OBJ_PROPS[o] ?? OBJ_PROPS[O.NONE];
}
