/**
 * Homestead decorations: craftable things for the cabin yard and the cabin
 * itself, made at the Porch Workbench (HOME tab), set down with the
 * hotbar like any placeable, and taken back up by pressing A on them.
 *
 * Yard pieces go on open ground in the Cabin Yard (off the path and the
 * garden); wall pieces hang on the cabin's back wall (stand under it, face it);
 * floor pieces go on open floor inside the cabin. A few of them do something:
 * the fire pit (rest by it, better with a bench beside it), the chicken coop
 * (eggs every morning), the lantern post and floor lamp (light), the park map
 * (opens the pocket map), the birdhouse (songbirds).
 */
import { O } from './tiles';
import type { ItemDef } from './items';
import type { Recipe } from './economy';

export type DecoWhere = 'yard' | 'wall' | 'floor' | 'eaves';

export interface DecoDef {
  item: string;
  obj: number;
  name: string;
  where: DecoWhere;
  inputs: Array<[string, number]>;
  /** Item description (bag / workbench). */
  desc: string;
  /** What you see when you press A on it. */
  look: string;
  /** How many you can set out (default: as many as you like). */
  max?: number;
  /** Lies flat and can be walked over (rugs, stepping stones, the pet bed). */
  flat?: boolean;
  /** Only craftable once this cryptid has a 3-star Dex entry. */
  dex?: string;
  /** How many one craft makes (default 1). */
  qty?: number;
  /** Stack size in the bag (default 9). */
  stack?: number;
  /** An artisan machine: goes in the yard or the Artisan Shed. */
  machine?: boolean;
  /** A souvenir (Rail Pass): never crafted, only given. */
  reward?: boolean;
  /** Locked on the Workbench until this Ranger Skill level. */
  skill?: [string, number];
}

export const DECOS: readonly DecoDef[] = [
  // ---- Cabin yard ----
  { item: 'deco_fire_pit', obj: O.FIRE_PIT, name: 'Fieldstone Fire Pit', where: 'yard', max: 2,
    inputs: [['field_stone', 6], ['charred_wood', 2]],
    desc: 'A ring of fieldstone for the yard. Lit from dusk on. Sit by it to rest (once a day); a log bench beside it makes it better.',
    look: 'Fieldstone, stacked dry, blackened inside. It smells like every good night you ever had outdoors.' },
  { item: 'deco_log_bench', obj: O.LOG_BENCH, name: 'Split-Log Bench', where: 'yard',
    inputs: [['timber', 3], ['iron_nail', 2]],
    desc: 'Half a log on two stumps. Put one next to the fire pit.',
    look: 'A split-log bench, worn smooth already. Splinter-free, mostly.' },
  { item: 'deco_coop', obj: O.CHICKEN_COOP, name: 'Chicken Coop', where: 'yard', max: 2,
    inputs: [['timber', 8], ['iron_nail', 6], ['plant_fiber', 10]],
    desc: 'A little board-and-batten henhouse with a ramp. Somebody in town will see that it gets hens. Collect the eggs each morning.',
    look: 'The hens mutter at you from the roost. Straw, feathers, and that warm hen smell.' },
  { item: 'deco_picnic', obj: O.PICNIC_TABLE, name: 'Picnic Table', where: 'yard',
    inputs: [['timber', 6], ['iron_nail', 4]],
    desc: 'A plank picnic table for the yard.',
    look: 'Somebody already carved initials in it. You don\'t remember doing that.' },
  { item: 'deco_lantern_post', obj: O.LANTERN_POST, name: 'Lantern Post', where: 'yard',
    inputs: [['timber', 2], ['scrap_copper', 2], ['pine_resin', 1]],
    desc: 'A cedar post with a hanging copper lantern. Lights the yard at night.',
    look: 'A copper lantern on a cedar post. Moths come to visit it. Ordinary moths. Probably.' },
  { item: 'deco_birdhouse', obj: O.BIRDHOUSE, name: 'Birdhouse', where: 'yard',
    inputs: [['timber', 2], ['iron_nail', 1], ['wild_acorn', 1]],
    desc: 'A gourd-roofed birdhouse on a pole. Songbirds move in.',
    look: 'A pair of chickadees has moved in. They watch you like landlords.' },
  { item: 'deco_scarecrow', obj: O.SCARECROW, name: 'Scarecrow', where: 'yard',
    inputs: [['timber', 2], ['plant_fiber', 8]],
    desc: 'Straw in an old flannel shirt, for the garden\'s edge.',
    look: 'Straw stuffed in an old flannel. At night it looks a little too much like someone standing very still.' },
  { item: 'deco_planter', obj: O.PLANTER, name: 'Flower Planter', where: 'yard',
    inputs: [['timber', 2], ['field_stone', 2], ['wild_clover', 2]],
    desc: 'A plank box of flowers that change with the seasons.',
    look: 'Whatever the season, something in it is blooming or trying to.' },
  // ---- Cabin wall ----
  { item: 'deco_painting', obj: O.WALL_PAINTING, name: 'Landscape Painting', where: 'wall',
    inputs: [['timber', 1], ['plant_fiber', 2], ['cranberries', 1], ['pine_resin', 1]],
    desc: 'Hang it on the cabin wall: a little oil painting of the high Barrens at sunset.',
    look: 'The high Barrens at sunset, red spruce black against the sky. Not bad, for cranberry and pine pitch.' },
  // ---- Artisan machines (yard or Artisan Shed) ----
  { item: 'deco_kettle', obj: O.KETTLE, name: 'Copper Apple Butter Kettle', where: 'yard', machine: true,
    inputs: [['scrap_copper', 4], ['iron_nail', 2], ['timber', 2]],
    desc: 'A big copper kettle on an iron tripod. Apples and sweet sap in, apple butter out (2 days). Boils maple sap down to syrup, too.', look: '' },
  { item: 'deco_press', obj: O.CIDER_PRESS, name: 'Timber Cider Press', where: 'yard', machine: true,
    inputs: [['timber', 6], ['iron_nail', 3], ['field_stone', 2]],
    desc: 'An oak screw press with a slatted tub. Apples make sweet cider, cranberries make cordial (1 day).', look: '' },
  { item: 'deco_mill', obj: O.SORGHUM_MILL, name: 'Cast-Iron Sorghum Mill', where: 'yard', machine: true,
    inputs: [['iron_nail', 6], ['scrap_copper', 2], ['timber', 3], ['field_stone', 4]],
    desc: 'Iron rollers and a long sweep, and a pan to boil the juice down. Sorghum cane makes golden syrup (2 days).', look: '' },
  { item: 'deco_canner', obj: O.CANNING_RACK, name: 'Canning Rack & Mason Jars', where: 'yard', machine: true,
    inputs: [['timber', 3], ['crushed_quartz', 2], ['iron_nail', 2]],
    desc: 'A water-bath canner and a rack of blue mason jars. Ramps, corn and peppers, mushrooms: put them up (2 days).', look: '' },
  { item: 'deco_still', obj: O.STILL, name: 'Copper Mountain Still', where: 'yard', machine: true,
    inputs: [['scrap_copper', 8], ['iron_nail', 3], ['field_stone', 4]],
    desc: 'A copper pot, a worm and a thump keg, all for lantern fuel. Corn, apples or cranberries make High-Proof Lantern Fuel (3 days).', look: '' },
  { item: 'deco_coke_oven', obj: O.COKE_OVEN, name: 'Beehive Coke Oven', where: 'yard', machine: true,
    inputs: [['field_stone', 12], ['iron_nail', 2], ['crushed_quartz', 1]],
    desc: 'A little brick-and-fieldstone dome like the ones that lined the coal hollows. Three lumps of coal in, two of Calcined Coal out by morning: the hot, clean fuel Gideon\'s forge needs for Coke-Fired Steel and Blue-Steel.', look: '' },
  { item: 'deco_drying_rack', obj: O.DRYING_RACK, name: 'Tobacco Hang Drying Rack', where: 'yard', machine: true, skill: ['homestead', 3],
    inputs: [['timber', 4], ['plant_fiber', 6], ['iron_nail', 3]],
    desc: 'A roofed rack of tobacco sticks, like a slice of an old burley barn. Hang Fresh Burley Leaf and it cures to Cured Golden Burley (2 days).', look: '' },
  { item: 'deco_whiskey_barrel', obj: O.WHISKEY_BARREL, name: 'Charred Oak Whiskey Barrel', where: 'yard', machine: true,
    inputs: [['timber', 4], ['iron_nail', 4], ['charred_wood', 2]],
    desc: 'A new white-oak barrel, charred black inside. A jug of High-Proof Lantern Fuel ages into two bottles of Aged Holler Whiskey (4 days), and the barrel comes out seasoned.', look: '' },
  { item: 'deco_seasoned_barrel', obj: O.SEASONED_BARREL, name: 'Seasoned Whiskey Barrel', where: 'yard', machine: true, reward: true,
    inputs: [],
    desc: 'A charred oak barrel that has held whiskey and still smells of it. Pack three Cured Golden Burley in under pressure and it ferments into two Perique Tobacco (5 days); then the barrel is ready for whiskey again.', look: '' },
  // ---- Garden & barn ----
  { item: 'deco_sprinkler', obj: O.SPRINKLER, name: 'Basic Sprinkler', where: 'yard', stack: 20,
    inputs: [['scrap_copper', 2], ['iron_nail', 2], ['field_stone', 1]],
    desc: 'A copper spray head on a stone foot. Every morning it waters the four beds touching it (up, down, left, right).',
    look: 'A copper sprinkler head, green at the seams. It hisses awake at dawn.' },
  { item: 'deco_sprinkler_plus', obj: O.SPRINKLER_PLUS, name: 'Rotary Sprinkler', where: 'yard', stack: 20,
    inputs: [['scrap_copper', 4], ['iron_nail', 3], ['crushed_quartz', 1]],
    desc: 'A rotary brass head that ticks round in a circle. Every morning it waters all eight beds around it.',
    look: 'A brass rotary sprinkler: tick, tick, tick, hiss. Gideon calls it "the clock that waters."' },
  { item: 'deco_churn', obj: O.BUTTER_CHURN, name: 'Butter Churn', where: 'yard', machine: true,
    inputs: [['timber', 4], ['iron_nail', 2], ['scrap_copper', 1]],
    desc: 'A stoneware crock with an oak dasher. Two milk makes butter (1 day).', look: '' },
  { item: 'deco_cheese', obj: O.CHEESE_PRESS, name: 'Cheese Press', where: 'yard', machine: true,
    inputs: [['timber', 5], ['iron_nail', 4], ['field_stone', 4]],
    desc: 'An oak screw press, a cheese hoop and a stack of muslin. Three cow\'s milk make a cheese (3 days); three goat\'s milk, a goat cheese (2 days).', look: '' },
  { item: 'deco_framed_print', obj: O.WALL_PRINT, name: 'Framed Print', where: 'wall',
    inputs: [['timber', 1], ['crushed_quartz', 1], ['plant_fiber', 2]],
    desc: 'Hang it on the cabin wall: one of the Gold prints from your Photo Album, framed. Each frame you hang shows a different print.',
    look: 'A frame with nothing to put in it yet. Log a cryptid to 3 stars and there will be a print to hang.' },
  { item: 'deco_family_photo', obj: O.WALL_PHOTO, name: 'Family Photo', where: 'wall',
    inputs: [['timber', 1], ['crushed_quartz', 1], ['scrap_copper', 1]],
    desc: 'Hang it on the cabin wall: a framed photo of your people.',
    look: '' },
  { item: 'deco_park_map', obj: O.WALL_MAP, name: 'Map of the Park', where: 'wall',
    inputs: [['plant_fiber', 3], ['timber', 1], ['pine_resin', 1]],
    desc: 'Hang it on the cabin wall: a big brochure map of Pine Hollow and the Barrens. Press A on it to study the pocket map.',
    look: 'PINE HOLLOW & THE BARRENS -- A Visitor\'s Guide. Someone has inked little question marks all over the high ground.' },
  { item: 'deco_sampler', obj: O.WALL_SAMPLER, name: '"Almost Heaven" Sampler', where: 'wall',
    inputs: [['plant_fiber', 4], ['cranberries', 1], ['timber', 1]],
    desc: 'Hang it on the cabin wall: a cross-stitch sampler.',
    look: '"ALMOST HEAVEN" in cranberry thread, a little mountain underneath, and a mistake in the second E you\'ll never stop seeing.' },
  { item: 'deco_quilt', obj: O.WALL_QUILT, name: 'Wall Quilt', where: 'wall',
    inputs: [['plant_fiber', 6], ['cranberries', 1], ['wild_clover', 1]],
    desc: 'Hang it on the cabin wall: a Mountain Star quilt square.',
    look: 'A Mountain Star pattern, red and blue on cream. It makes the whole room warmer, somehow.' },
  { item: 'deco_banjo', obj: O.WALL_BANJO, name: 'Old Banjo', where: 'wall',
    inputs: [['timber', 2], ['deer_hide', 1], ['iron_nail', 1]],
    desc: 'Hang it on the cabin wall. Five strings, a hide head. Press A to pick a tune.',
    look: 'Five strings and a deer-hide head. You know about three chords.' },
  { item: 'deco_antlers', obj: O.WALL_ANTLERS, name: 'Mounted Antlers', where: 'wall',
    inputs: [['whitetail_antler', 1], ['timber', 1]],
    desc: 'Hang it on the cabin wall: a whitetail rack on a walnut plaque.',
    look: 'An eight-point whitetail rack on a plaque. Handy for hanging your hat.' },
  { item: 'deco_clock', obj: O.WALL_CLOCK, name: 'Cuckoo Clock', where: 'wall',
    inputs: [['timber', 2], ['scrap_copper', 2], ['iron_nail', 1]],
    desc: 'Hang it on the cabin wall. It tells you the time, loudly, on the hour.',
    look: '' },
  // ---- Cabin floor ----
  { item: 'deco_armchair', obj: O.ARMCHAIR, name: 'Wingback Armchair', where: 'floor',
    inputs: [['timber', 3], ['deer_hide', 1], ['plant_fiber', 4]],
    desc: 'A big comfortable chair for inside the cabin.',
    look: 'Deep, saggy and perfect. You could lose an afternoon in it.' },
  { item: 'deco_floor_lamp', obj: O.FLOOR_LAMP, name: 'Floor Lamp', where: 'floor',
    inputs: [['scrap_copper', 2], ['timber', 1], ['glow_shroom', 1]],
    desc: 'A tall lamp for inside the cabin, shaded in parchment. Glow-shroom bulb.',
    look: 'A parchment shade over a glow-shroom. It hums, very faintly.' },
  { item: 'deco_fern', obj: O.POTTED_FERN, name: 'Potted Fern', where: 'floor',
    inputs: [['field_stone', 1], ['plant_fiber', 2]],
    desc: 'A crock of maidenhair fern for inside the cabin.',
    look: 'A maidenhair fern in a stoneware crock. It likes it here.' },
  // ---- Second wave ----
  { item: 'deco_porch_swing', obj: O.PORCH_SWING, name: 'Porch Swing', where: 'yard',
    inputs: [['timber', 5], ['iron_nail', 3], ['plant_fiber', 4]],
    desc: 'A slat swing hung in an A-frame. Sit a spell once a day for a little energy.',
    look: 'A slat swing on rope in a cedar A-frame. It creaks the good kind of creak.' },
  { item: 'deco_bee_skep', obj: O.BEE_SKEP, name: 'Bee Skep', where: 'yard', max: 4,
    inputs: [['plant_fiber', 8], ['timber', 1], ['wild_honeycomb', 1]],
    desc: 'A coiled-straw hive on a stand. Every few days (not in winter) it gives a Wild Honeycomb.',
    look: 'A coiled straw skep, humming. The bees work the clover and ignore you, mostly.' },
  { item: 'deco_smokehouse', obj: O.SMOKEHOUSE, name: 'Smokehouse', where: 'yard', max: 1,
    inputs: [['timber', 8], ['field_stone', 4], ['iron_nail', 4]],
    desc: 'A little plank smokehouse on a stone footing. Hang raw venison or fish in it and they come out smoked overnight.',
    look: 'Hickory smoke curls out under the eaves. Everything in the yard smells like breakfast.' },
  { item: 'deco_root_cellar', obj: O.ROOT_CELLAR, name: 'Root Cellar', where: 'yard', max: 1,
    inputs: [['field_stone', 8], ['timber', 4], ['iron_nail', 2]],
    desc: 'A stone-faced cellar dug into the yard: a second storage crate (18 slots), cool and dry.',
    look: 'Cool, dark, smelling of earth and apples.' },
  { item: 'deco_hammock', obj: O.HAMMOCK, name: 'Hammock', where: 'yard',
    inputs: [['plant_fiber', 10], ['timber', 2]],
    desc: 'A rope hammock between two posts. Nap away an hour (the first nap of the day restores energy).',
    look: 'A rope hammock, swaying a little in the breeze.' },
  { item: 'deco_weather_vane', obj: O.WEATHER_VANE, name: 'Weather Vane', where: 'yard',
    inputs: [['scrap_copper', 3], ['timber', 1], ['iron_nail', 1]],
    desc: 'A copper rooster on a post. Look at it to read tomorrow\'s weather.',
    look: '' },
  { item: 'deco_carving_mothman', obj: O.CARVING_MOTHMAN, name: 'Mothman Carving', where: 'yard', dex: 'mothman',
    inputs: [['timber', 4], ['pine_resin', 1], ['charred_wood', 1]],
    desc: 'A chainsaw carving of the Mothman, red eyes and all. (Needs a 3-star Mothman Dex entry.)',
    look: 'A chainsaw carving of the Mothman, wings half open, two dabs of red paint for eyes. Point Pleasant would be jealous.' },
  { item: 'deco_carving_sheepsquatch', obj: O.CARVING_SHEEPSQUATCH, name: 'Sheepsquatch Carving', where: 'yard', dex: 'sheepsquatch',
    inputs: [['timber', 4], ['pine_resin', 1], ['plant_fiber', 4]],
    desc: 'A chainsaw carving of the Sheepsquatch, fleece and curled horns. (Needs a 3-star Sheepsquatch Dex entry.)',
    look: 'The Sheepsquatch in pine, fleece roughed in with the chainsaw, horns curled just right. Agnes would want it for the Society.' },
  { item: 'deco_flagpole', obj: O.FLAGPOLE_HOME, name: 'Flag Pole', where: 'yard', max: 2,
    inputs: [['timber', 3], ['scrap_copper', 1], ['plant_fiber', 4]],
    desc: 'A cedar pole and halyard. Run up whichever flag you like: West Virginia, the Mothman, the Junior Cryptid Club pennant, or Old Glory.',
    look: '' },
  { item: 'deco_jack_o_lantern', obj: O.JACK_O_LANTERN, name: 'Jack-o\'-Lantern', where: 'yard',
    inputs: [['field_pumpkin', 1], ['pine_resin', 1]],
    desc: 'A carved pumpkin with a pitch candle inside. Glows at night.',
    look: 'A crooked grin and one squinty eye. The candle gutters when the wind comes off the ridge.' },
  { item: 'deco_path_stone', obj: O.PATH_STONE, name: 'Stepping Stones', where: 'yard', flat: true, qty: 4, stack: 99,
    inputs: [['field_stone', 2]],
    desc: 'Flat fieldstones for laying your own walkways (makes 4). Walk right over them.',
    look: 'Flat fieldstone, set in the grass.' },
  { item: 'deco_xmas_lights', obj: O.NONE, name: 'Christmas Lights', where: 'eaves',
    inputs: [['scrap_copper', 2], ['crushed_quartz', 1], ['glow_shroom', 1]],
    desc: 'A string of colored bulbs for the cabin eaves. Face the cabin in the yard and hang them: they come on every year from late fall through Old Christmas.',
    look: '' },
  // ---- Rail Pass souvenirs (never crafted) ----
  { item: 'deco_postcard', obj: O.WALL_POSTCARD, name: 'Framed Dolly Sods Postcard', where: 'wall', reward: true, inputs: [],
    desc: 'A hand-tinted postcard of the Sods in a pine frame: blueberry heath, flagged spruce, a sky the size of Ohio. Hangs on the cabin wall.',
    look: '"GREETINGS FROM THE HIGH BARRENS, W. VA." Hand-tinted heath, a flagged spruce, three tiny sheep. On the back, in pencil: "Wish you were here. You were. -- the Ranger."' },
  { item: 'deco_wolpertinger', obj: O.WOLPERTINGER_CARVING, name: 'Wooden Wolpertinger', where: 'yard', reward: true, inputs: [],
    desc: 'A Wolpertinger whittled from a spruce knot by the Hutte\'s innkeeper: antlers, wings, fangs and all. For the yard.',
    look: 'A hare with antlers, pheasant wings and two little fangs, carved in spruce and set on a stump. The Junior Cryptid Club will want to know where you logged a real one.' },
  { item: 'deco_pennants', obj: O.NONE, name: 'Alpine Pennant Line', where: 'eaves', reward: true, inputs: [],
    desc: 'A line of little cloth pennants (red, white, gold and green) off the Hutte\'s porch. Face the cabin in the yard to string them along the eaves.',
    look: '' },
  { item: 'deco_lighthouse_print', obj: O.WALL_LIGHTHOUSE, name: 'Framed Tidewater Lighthouse Print', where: 'wall', reward: true, inputs: [],
    desc: 'A print of Tidewater Point Light in a driftwood frame, from the chandlery. Hangs on the cabin wall.',
    look: 'Tidewater Point Light at dusk, the beam just catching, a skipjack under sail in the corner. Pencilled on the mat: "For the mountain ranger. -- M.C."' },
  { item: 'deco_tide_bell', obj: O.TIDE_BELL, name: 'Brass Tide-Bell', where: 'yard', reward: true, inputs: [],
    desc: 'The Hinton\'s bell, cleaned up and hung from a cedar post. For the yard, by the porch.',
    look: 'The collier Hinton\'s brass bell on its post by the porch: "S.S. HINTON 1911." When the wind comes up the hollow it rings, once, the way a bell buoy does.' },
  { item: 'deco_record_player', obj: O.RECORD_PLAYER, name: 'Record Player', where: 'floor',
    inputs: [['timber', 2], ['scrap_copper', 2], ['crushed_quartz', 1]],
    desc: 'A suitcase turntable and a stack of records for inside the cabin. Pick what plays while you\'re home.',
    look: '' },
  { item: 'deco_rag_rug', obj: O.RAG_RUG, name: 'Braided Rag Rug', where: 'floor', flat: true,
    inputs: [['plant_fiber', 6], ['cranberries', 1]],
    desc: 'A round braided rug for the cabin floor. Walk right over it.',
    look: 'Braided from old shirts: somebody\'s flannel, somebody\'s Sunday best.' },
  { item: 'deco_pet_bed', obj: O.PET_BED, name: 'Pet Bed', where: 'floor', flat: true, max: 1,
    inputs: [['plant_fiber', 6], ['deer_hide', 1]],
    desc: 'A stuffed bed for your companion. They sleep in it at night instead of by the stove.',
    look: 'A round bed stuffed with cedar shavings. It smells like your companion already.' },
  { item: 'deco_mannequin', obj: O.MANNEQUIN, name: 'Wardrobe Mannequin', where: 'floor',
    inputs: [['timber', 2], ['plant_fiber', 4], ['iron_nail', 1]],
    desc: 'A linen dress form on a wooden stand for inside the cabin. It wears your current outfit and hat: press A to change clothes.',
    look: 'A linen mannequin on a walnut stand, dressed in whatever you last put on. Handy for deciding before the mirror.' },
];

export const DECO_BY_ITEM: Readonly<Record<string, DecoDef>> = Object.fromEntries(DECOS.map((d) => [d.item, d]));
export const DECO_BY_OBJ: Readonly<Record<number, DecoDef>> = Object.fromEntries(DECOS.filter((d) => d.obj !== O.NONE).map((d) => [d.obj, d]));
/** Wall pieces lie flat against the wall (drawn with the ground layer). */
export const WALL_DECOS: ReadonlySet<number> = new Set(DECOS.filter((d) => d.where === 'wall').map((d) => d.obj));
/** Drawn with the ground layer: wall pieces and the flat ones. */
export const FLAT_DECOS: ReadonlySet<number> = new Set(DECOS.filter((d) => d.where === 'wall' || d.flat).map((d) => d.obj));

export const DECO_ITEMS: readonly ItemDef[] = DECOS.map((d) => ({ id: d.item, name: d.name, kind: 'placeable', price: 0, stack: d.stack ?? 9, desc: d.desc }));
export const DECO_RECIPES: readonly Recipe[] = DECOS.filter((d) => !d.reward).map((d) => ({ id: `h_${d.item.slice(5)}`, out: d.item, qty: d.qty ?? 1, inputs: d.inputs, homestead: true, dex: d.dex, skill: d.skill }));

/** Flags you can run up the pole (index kept in progress.days.flag). */
export const POLE_FLAGS = ['West Virginia', 'the Mothman', 'the Junior Cryptid Club pennant', 'Old Glory'];
/** Records for the record player: [label, music track]. */
export const RECORDS: ReadonlyArray<[string, string]> = [
  ['"Cabin Fever Waltz"', 'cabin'], ['"Main Street Saturday"', 'town'], ['"Buckwheat Festival Live"', 'festival'],
  ['"Under the Hemlocks"', 'woods'], ['"Radio Ridge Nocturne"', 'ridge'],
  // From the Barrens Hall band (Rail Pass): only once you've danced there (flag rail_record).
  ['"Allgaeu Zither Waltz"', 'barrens'],
  // From Mrs. Pearce's Friday shanty night at Tidewater (flag tide_record).
  ['"Chesapeake Capstan Shanty"', 'tidewater'],
];
/** Raw things the smokehouse takes, and what they come out as. */
export const SMOKES: Readonly<Record<string, string>> = {
  raw_venison: 'smoked_venison',
  // Every valley fish the smokehouse will take (the candy darter is released, never kept).
  brook_trout: 'smoked_fish', creek_chub: 'smoked_fish', smallmouth_bass: 'smoked_fish', channel_catfish: 'smoked_fish', brown_trout: 'smoked_fish', walleye: 'smoked_fish', black_crappie: 'smoked_fish', rock_bass: 'smoked_fish', bluegill: 'smoked_fish',
  mottled_sculpin: 'smoked_fish', blacknose_dace: 'smoked_fish', pumpkinseed: 'smoked_fish', longnose_gar: 'smoked_fish', muskie: 'smoked_fish', cave_crayfish: 'smoked_fish', blind_cavefish: 'smoked_fish',
  // Smoked snacks from the coop and the cheese press.
  foraged_egg: 'smoked_egg', cheese: 'smoked_cheese', goat_cheese: 'smoked_cheese',
};

/** The hens' names (Ruth sends three). */
export const HENS = ['Dolly', 'Loretta', 'Patsy'];
