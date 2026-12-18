/**
 * Dig spots, geodes, the museum's two new wings, and Gideon's year-end
 * review. Data only (engine: src/engine/digs.ts). Must not import items.ts.
 */
import type { ItemDef } from './items';

export const ARTIFACTS: ReadonlyArray<[string, string, string]> = [
  ['chert_point', 'Chert Projectile Point', 'A knapped point of grey Kanawha chert, thousands of years old, from the peoples who lived in these mountains long before the coal camps. Agnes keeps it apart from the railroad things, with care.'],
  ['rail_spike', 'C&O Rail Spike', 'A square-headed spike stamped C&O, rusted the color of a robin. The line through Pine Hollow was laid in 1903.'],
  ['carbide_lamp', 'Rusted Carbide Lamp', 'A brass miner\'s cap lamp, the reflector still bright under the rust. Somebody\'s check number is scratched on the bottom.'],
  ['scrip_token', 'Company Scrip Token', 'An aluminum token good for 25 cents at the Pine Hollow company store, and nowhere else on earth. That was the point.'],
  ['blue_jar', 'Blue Canning Jar', 'A Ball jar in that old aqua glass, the lid rusted solid. Something is still inside. Nobody will open it.'],
  ['clay_marble', 'Clay Marble', 'A painted clay marble, the paint mostly gone. Every holler had a schoolyard, and every schoolyard lost a hundred of these.'],
  ['horseshoe', 'Hand-Forged Horseshoe', 'Too big for a riding horse. A mule\'s, from a mine team, Gideon says. He can tell by the nail holes.'],
  ['uniform_button', 'Brass Uniform Button', 'A brass button with an eagle on it, from the 1860s. West Virginia was born out of that war, in 1863, and these hills split down the middle over it.'],
  ['medicine_bottle', 'Patent Medicine Bottle', '"DR. HALSTEAD\'S MOUNTAIN TONIC. CURES CATARRH, MELANCHOLY & FITS." Mostly alcohol, Agnes says. Cured nothing. Sold very well.'],
  ['doll_hand', 'Porcelain Doll Hand', 'A tiny porcelain hand, fingers curled, from a doll a child loved to pieces. Agnes always handles it with both hands.'],
  ['millstone_chip', 'Buckwheat Millstone Chip', 'A chip of the old French-burr millstone from the gristmill that ground the valley\'s buckwheat. You can still feel the dressing grooves.'],
  ['tin_engine', 'Tin Toy Locomotive', 'A wind-up tin engine painted C&O blue. The key is long gone. It still rolls, if you push it.'],
];

export const MINERALS: ReadonlyArray<[string, string, string]> = [
  ['fools_gold', "Fool's Gold", 'Pyrite cubes as square as dice, out of the coal. More than one miner has carried a pocketful home and been laughed at for it.'],
  ['smoky_quartz', 'Smoky Quartz', 'Quartz the color of woodsmoke, clear in the middle and dark at the tips.'],
  ['banded_agate', 'Banded Agate', 'Rings of cream, rust and grey, like the cross-section of a very slow tree.'],
  ['petrified_wood', 'Petrified Wood', 'A branch from a forest that stood here three hundred million years ago, turned to stone, bark and all.'],
  ['bog_iron', 'Bog Iron', 'A lump of iron ore that grows in bogs, bacteria and all. The first ironworks in the valley smelted this.'],
  ['amethyst', 'Amethyst', 'Purple quartz points from the heart of a nodule. Moonlight color.'],
  ['fluorite', 'Fluorite', 'Soft green cubes that glow faintly violet under Clara\'s ultraviolet lamp. She has checked.'],
  ['calcite', 'Calcite Crystal', 'A clear rhomb that doubles everything you look at through it. Pippa says it shows you the other world.'],
  ['jasper', 'Red Jasper', 'Brick-red, waxy, opaque. Creek-tumbled smooth as a worry stone.'],
  ['fern_fossil', 'Seed-Fern Fossil', 'A fern frond pressed into shale between coal seams, every leaflet sharp. The coal is the rest of that forest.'],
  ['mica', 'Mica Book', 'A stack of mica sheets you can peel thin as a window. Old stoves had mica windows.'],
  ['garnet', 'Almandine Garnet', 'A deep red twelve-sided crystal the size of a pea. The old-timers called them mountain rubies.'],
];

export const GEODES: Record<string, { name: string; desc: string; table: readonly string[] }> = {
  river_geode: { name: 'River Geode', desc: 'A round, plain stone from a creek bed that is too heavy for its size. Gideon cracks them at the forge for a small fee.', table: ['smoky_quartz', 'banded_agate', 'jasper', 'calcite', 'petrified_wood', 'garnet'] },
  coal_geode: { name: 'Coal-Seam Geode', desc: 'A black concretion out of the coal measures, knobbly and dense. Gideon cracks them for a small fee.', table: ['fools_gold', 'fern_fossil', 'mica', 'bog_iron', 'petrified_wood', 'bog_iron'] },
  quartz_nodule: { name: 'Quartz Nodule', desc: 'A grey lump with a glint at one cracked corner. Something crystalline inside. Gideon cracks them for a small fee.', table: ['smoky_quartz', 'amethyst', 'fluorite', 'calcite', 'garnet', 'amethyst'] },
};

export const DIG_ITEMS: readonly ItemDef[] = [
  ...ARTIFACTS.map(([id, name, desc]): ItemDef => ({ id, name, kind: 'material', price: 90, stack: 20, desc: `ARTIFACT. ${desc} (Donate to the Historical Society's Valley Artifacts wing.)` })),
  ...MINERALS.map(([id, name, desc]): ItemDef => ({ id, name, kind: 'material', price: 60, stack: 50, desc: `MINERAL. ${desc} (Donate to the Historical Society's Hollow Minerals wing.)` })),
  ...Object.entries(GEODES).map(([id, g]): ItemDef => ({ id, name: g.name, kind: 'material', price: 20, stack: 50, desc: g.desc })),
  { id: 'clay', name: 'Potter\'s Clay', kind: 'material', price: 8, stack: 99, desc: 'Slick grey creek clay. Ruth uses it for marble games and Matthias for mold-making.' },
  { id: 'almanac_leaf', name: 'Torn Almanac Page', kind: 'material', price: 15, stack: 20, desc: 'A page from a very old Farmer\'s Almanac, soft as cloth. Use it from your hotbar to read it.' },
  { id: 'agnes_trowel', name: "Agnes's Field Trowel", kind: 'keepsake', price: 0, stack: 1, desc: 'Agnes\'s own excavation trowel, worn to a point. Dig spots give a second find more often.' },
  { id: 'heritage_medal', name: 'Valley Heritage Medal', kind: 'keepsake', price: 0, stack: 1, desc: 'A bronze medal from the Historical Society: "FOR THE VALLEY\'S MEMORY." Dig spots glint in the light, any hour.' },
  { id: 'gideon_loupe', name: "Gideon's Loupe", kind: 'keepsake', price: 0, stack: 1, desc: 'A jeweler\'s loupe in a worn leather case. Gideon cracks your geodes free from now on.' },
  { id: 'crystal_lamp', name: 'Geode Night-Lamp', kind: 'keepsake', price: 0, stack: 1, desc: 'An amethyst geode with a candle inside it. Geodes give a second mineral now and then.' },
  { id: 'forge_lantern', name: "Gideon's Masterwork Forge Lantern", kind: 'keepsake', price: 0, stack: 1, desc: 'Brass and blued steel, hand-forged, the glass blown in Morgantown. Warms you on the trail (+1 energy every few seconds outdoors) and throws a wider circle of light at night.' },
  { id: 'hollow_plaque', name: 'Hollow Completion Plaque', kind: 'keepsake', price: 0, stack: 1, desc: 'A small brass plaque engraved with every good thing Pine Hollow gave back: the full tally at 100%. Agnes keeps its twin on her lectern at the Historical Society.' },
  { id: 'oldworks_creel', name: "Old Works Creel", kind: 'keepsake', price: 0, stack: 1, desc: 'A willow fishing creel left in the Old Works, its lid mended with wire. Your first fish out of the black lake came home in it. Kept on your study shelf.' },
];

export const ALMANAC_LEAVES: readonly string[] = [
  '"Plant your corn when the oak leaves are the size of a squirrel\'s ear." Below it, in pencil: "Works. -E.V."',
  '"Many fogs in August, many snows in winter." Somebody has counted the fogs in the margin. Nineteen.',
  '"A ring around the moon means rain within three days. Count the stars inside the ring for the days." A child\'s drawing of a moon with five stars.',
  '"When the woolly worm is dark at both ends, the winter will be hard at both ends." A woolly worm is pressed between the pages, very flat, very old.',
  '"Ramps are ready when the may-apples are up." In the margin: "And the ramp feed is the second Sunday, whatever the may-apples say."',
  '"Do not dig, plant, or quarrel in the dark of the moon." Somebody has underlined quarrel twice.',
];

/** Museum milestone rewards: [count, gold, keepsake id or '', what Agnes says]. */
export const ARTIFACT_MILESTONES: ReadonlyArray<[number, number, string, string]> = [
  [4, 200, '', 'Four artifacts! The Society awards you a finder\'s fee.'],
  [8, 300, 'agnes_trowel', 'Eight! Take my trowel. I dug my first arrowhead with it, in 1952, and I am too old to kneel.'],
  [12, 600, 'heritage_medal', 'The whole wing. Twelve pieces of the valley that would have stayed in the ground. The board voted you the Heritage Medal, unanimously, which has never happened.'],
];
export const MINERAL_MILESTONES: ReadonlyArray<[number, number, string, string]> = [
  [4, 200, '', 'Four minerals! A finder\'s fee from the Society.'],
  [8, 300, 'gideon_loupe', 'Gideon came by to look at the cases. He left this for you, and says your geodes are free from now on.'],
  [12, 600, 'crystal_lamp', 'The Hollow Minerals wing is complete. Pippa made you a lamp out of an amethyst geode. It took her a week and most of a candle.'],
];

/* ------------------------------------------------------------------ */
/* Gideon's year-end review                                           */
/* ------------------------------------------------------------------ */

export const REVIEW_CATEGORIES = ['Stewardship', 'Homestead Output', 'Museum & Restorations', 'Friendships & Chapel', 'Skills'] as const;
