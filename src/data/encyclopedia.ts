/**
 * The Hollow Encyclopedia: real-world cultural, historical and regional context
 * for the game's legends, foods, traditions, places, finds and wildlife.
 * Engine: src/engine/encyclopedia.ts (unlocks, toasts); UI: src/ui/encyclopedia.ts.
 *
 * Every entry starts locked and unlocks the first time you meet the thing in play
 * (`when`). Keep the text honest: where a source is thin, a report is disputed or
 * a detail is a later embellishment, say so. Stories from living Indigenous
 * traditions are told with care and say whose stories they are. Game-original
 * creatures and items (moonberries, the Folklore Festival, Memorial Night...)
 * and generic staples get no entry; every Holler cryptid is now a documented
 * legend. Where a source is thin, say so in the entry.
 */

import { O } from './tiles';

export type EncTab = 'folklore' | 'food' | 'traditions' | 'landmarks' | 'artifacts' | 'flora';

export const ENC_TABS: ReadonlyArray<{ id: EncTab; name: string; short: string }> = [
  { id: 'folklore', name: 'Folklore & Legends', short: 'LORE' },
  { id: 'food', name: 'Food & Hearth', short: 'FOOD' },
  { id: 'traditions', name: 'Traditions & Events', short: 'EVENTS' },
  { id: 'landmarks', name: 'Landmarks & History', short: 'PLACES' },
  { id: 'artifacts', name: 'Artifacts & Minerals', short: 'FINDS' },
  { id: 'flora', name: 'Flora & Fauna', short: 'NATURE' },
];

/** How an entry unlocks (checked by the engine). */
export type Unlock =
  | { dex: string }                 // a cryptid sighted or logged
  | { items: readonly string[] }    // any of these held, stored, shipped, crafted or donated
  | { event: string }               // attended a calendar gathering
  | { visit: string }               // set foot on this map
  | { flag: string }                // a story / progress flag
  | { service: true }               // heard a Sunday service
  | { churchDay: 'decoration' | 'homecoming' } // a service on that day
  | { placed: number }              // an object of this kind set out in the yard
  | { any: readonly Unlock[] };

export interface EncEntry {
  id: string;
  tab: EncTab;
  title: string;
  /** Picture: an item id (bag icon) or `cryptid:<id>`. */
  icon?: string;
  /** Where it fits in the game, one short line. */
  where: string;
  text: string;
  when: Unlock;
}

const L = (id: string, title: string, where: string, text: string): EncEntry => ({ id: `lg_${id}`, tab: 'folklore', title, icon: `cryptid:${id}`, where, text, when: { dex: id } });

export const ENCYCLOPEDIA: readonly EncEntry[] = [
  /* ================================================================ */
  /* A. Folklore & Legends (37: every Holler cryptid plus regionals)   */
  /* ================================================================ */
  L('jackalope', 'Jackalope', 'Pine Trail meadows',
    'Popularized in the 1930s in Douglas, Wyoming, where taxidermist brothers Douglas and Ralph Herrick grafted deer antlers onto a jackrabbit and sold the result; the town still calls itself home of the jackalope. Older tall tales of horned hares fed it, and so did real rabbits infected with the Shope papilloma virus, which raises horn-like keratin growths on the head.'),
  L('nightcrawler', 'Fresno Nightcrawler', 'Your own yard, on quiet nights',
    'Modern internet-era folklore: a 2007 home security video from Fresno, California, and a 2011 clip from the Yosemite area seemed to show slender, white, armless figures that were nearly all legs, walking across a lawn. Whether puppetry, a trick of the camera or something else, the clips made them one of the newest legends in this book.'),
  L('hoop_snake', 'Hoop Snake', 'Pine Trail slopes',
    'A frontier and lumber-camp tall tale told across North America from the 1700s on: a serpent that takes its tail in its mouth and rolls downhill like a wagon wheel, sometimes with a venomous sting in the tail that could kill a tree it struck. No real snake does this; it is a classic "fearsome critter" yarn.'),
  L('squonk', 'Squonk', 'The hemlock Old Growth, in rain',
    'Recorded in William T. Cox\'s "Fearsome Creatures of the Lumberwoods" (1910), placed in the hemlock forests of northern Pennsylvania: a creature so ashamed of its warty, ill-fitting skin that it weeps constantly, and when cornered dissolves entirely into a pool of tears.'),
  L('albatwitch', 'Albatwitch', 'The apple grove at dusk',
    'Folklore of the Susquehanna River bluffs around Chickies Rock near Columbia, Lancaster County, Pennsylvania: a small, ape-like tree dweller that steals apples and throws the cores at picnickers. The name is usually explained as a contraction of "apple-snitch." Local storytellers have kept it lively, and Columbia now holds an annual Albatwitch Day.'),
  L('snarly_yow', 'Snarly Yow', 'Lonely trails and rail beds at night',
    'A phantom black dog of South Mountain in western Maryland, haunting the old road through Middletown Valley toward Harpers Ferry. It appears on lonely roads, grows to enormous size, blocks the way, and cannot be harmed: tales say bullets and blows pass straight through it. Many accounts link it to the region\'s German-speaking settlers.'),
  L('wampus_cat', 'Wampus Cat', 'Pine Trail and the ridge at night',
    'The Wampus Cat is told in Cherokee stories in more than one form. In one telling, a woman wears the skin of a mountain lion to watch over her people by night; in others the cat-woman is a punishment or a warning. Later Appalachian and Southern tall tales turned it into a six-legged panther of the ridges. Several Southern high schools still use it as a mascot.'),
  L('bolter', 'Slide-Rock Bolter', 'Radio Ridge scree, in rain',
    'Another of William T. Cox\'s "Fearsome Creatures of the Lumberwoods" (1910), placed in the Colorado mountains: a whale-like beast with a huge mouth and a tail of grappling hooks, which clings to a high ridge until a tourist passes below, then lets go and slides down the slope like an avalanche, swallowing everything in its path.'),
  L('wampahoofus', 'Wampahoofus', 'The steep sides of Radio Ridge',
    'Vermont folklore of Mount Mansfield, one of New England\'s many "sidehill" creatures: its legs are shorter on one side than the other, so it can walk level around a steep mountainside but only ever in one direction. Related tall tales across America include the sidehill gouger and the sidewinder.'),
  L('loveland_frog', 'Loveland Frog', 'The Glades in rain',
    'Reported near the Little Miami River in Loveland, Ohio. A 1955 account (retold years later) described three-foot-tall, frog-faced figures by a roadside, one holding a wand that threw sparks; in 1972 two police officers reported a frog-like creature on a riverside road. One officer later said what he saw was probably a large lizard. The town now celebrates it with good humor.'),
  L('van_meter_visitor', 'Van Meter Visitor', 'The Glades after dusk',
    'Reported in and around Van Meter, Iowa, over several nights in late September and early October 1903. An implement dealer first saw a strange moving light above the storefronts; the next night a doctor was woken by a bright light in his face and described a half-human, half-beast shape with great bat-like wings and a blunt horn on his brow that threw a blinding beam. A bank cashier and others later told similar stories, with three-toed tracks and a stupefying odor. The Des Moines Daily News printed the story and other papers reprinted and embroidered it. Sceptics have called it a newspaper hoax, and no physical evidence has been found.'),
  L('skunk_ape', 'Skunk Ape', 'The Glades at dusk and night',
    'The swamp ape of the Southeast, centered on Florida\'s Everglades and Big Cypress Swamp: a shaggy, upright ape-like creature named for an overpowering odor often compared to rotten eggs, skunk and wet dog. Reports run through the 20th century; photographs, like the 2000 "Myakka photographs," remain disputed.'),
  L('altamaha', 'Altamaha-ha', 'The Glades\' lake, in fog or rain',
    'River-monster lore of the Altamaha River near Darien, Georgia: a long, humped creature with a snout and flippers, reported by fishermen and boaters. Some tellings connect it to older Muscogee (Creek) stories, though that link is hard to trace; most written accounts date from the 20th century. Biologists suggest large Atlantic sturgeon, which really do live in the river.'),
  L('wisp', 'Will-o\'-the-Wisp', 'The Glades at night',
    'Faint wandering lights over bogs and marshes, known across Europe as ignis fatuus ("foolish fire") and in America as spook lights and swamp fire. Folklore said they led travelers off safe paths. The usual scientific explanation is the spontaneous ignition of marsh gases such as methane and phosphine from rotting vegetation, though the lights are rarely seen today and no explanation is fully settled.'),
  L('chessie', 'Chessie', 'The Glades\' deep water, in fog',
    'The sea serpent of the Chesapeake Bay, reported by boaters in Maryland and Virginia, especially in the 1970s and 1980s. In 1982 Robert Frew filmed a long, dark shape swimming off Love Point on Kent Island; Smithsonian scientists who reviewed the tape could not identify it. Skeptics suggest otters swimming in a line, or a large eel or manatee.'),
  L('bessie', 'Bessie', 'The Glades\' canal, on clear days',
    'Lake Erie\'s monster, also called South Bay Bessie: a long, dark serpent reported along the Ohio shore. The oldest claimed report dates to 1793, aboard the sloop Felicity, and sightings clustered again in the 1980s and 1990s. Large lake sturgeon are the most common suggested explanation.'),
  L('pukwudgie', 'Pukwudgie', 'Pine Trail and the Glades at dusk',
    'The pukwudgie comes from the living oral traditions of the Wampanoag and neighboring Algonquian peoples of what is now southern New England. Pukwudgies are small beings of the wild places, sometimes helpful, sometimes dangerous, especially to people who show disrespect. These are not our stories to embellish: the game keeps its own Pukwudgie at a respectful distance from theirs.'),
  L('ozark_howler', 'Ozark Howler', 'Radio Ridge and the Old Growth at night',
    'A bear-sized, horned, cat-like beast with a terrible cry, said to roam the Ozark Mountains of Arkansas and Missouri. Horned panthers have a long place in folklore, but the "Ozark Howler" by that name appears mostly from the 1990s onward, and some researchers consider it a modern invention or hoax.'),
  L('slippery_skin', 'Ole Slippery Skin', 'The sulphur springs, in fog or rain',
    'Vermont folklore of the early 1800s, centered on the Northeast Kingdom: an enormous, cunning black bear that slipped every trap and snare, tore up fields and could not be caught. Some versions grew wilder with each telling until it walked upright. It is a reminder of how much the frontier bear loomed in settlers\' lives.'),
  L('mothman', 'Mothman', 'The sawmill at night',
    'West Virginia\'s best-known modern legend. Starting in November 1966, people around Point Pleasant reported a tall, winged figure with glowing red eyes near the "TNT area," a former World War II munitions works. The sightings were later tied in popular memory to the collapse of the Silver Bridge on December 15, 1967, which killed 46 people. Point Pleasant now has a Mothman statue, museum and festival.'),
  L('jersey_devil', 'Jersey Devil', 'The Old Growth at night',
    'Born of New Jersey Pine Barrens folklore: in the usual telling, in 1735 a Mother Leeds cursed her thirteenth child, who became a horse-headed, bat-winged creature and flew up the chimney. In January 1909 a week of reports, strange hoofprints in the snow and newspaper excitement swept the Delaware Valley, closing some schools and mills.'),
  L('snallygaster', 'Snallygaster', 'The sawmill roof at dusk',
    'Folklore of western Maryland and the Potomac borderlands, often traced to German settlers\' "schneller Geist" ("quick spirit"). In 1909 the Middletown Valley Register ran a lively series of reports of a half-bird, half-reptile monster, probably partly to boost circulation. Tradition says seven-pointed stars painted on barns keep it away.'),
  L('dover_demon', 'Dover Demon', 'Pine Trail at night',
    'Seen on two nights in April 1977 in Dover, Massachusetts, by teenagers: a small, spindly figure with a large, watermelon-shaped head and glowing orange eyes, creeping along a stone wall and a roadside. There were no further sightings, and suggested explanations range from a young moose to a prank.'),
  L('grafton', 'Grafton Monster', 'The sawmill, in fog',
    'Reported in June 1964 by Robert Cockrell, a reporter for the Grafton Sentinel, near the Tygart Valley River in Grafton, West Virginia: a towering, pale, seemingly headless figure, about nine feet tall, standing silently near the riverbank. Others claimed sightings that summer; the paper ran the story and the legend stuck.'),
  L('dwayyo', 'Dwayyo', 'The Old Growth at night',
    'A wolf-like creature that walks upright, reported in Frederick County, Maryland, in the Frederick News-Post in late 1965. It may echo older local monster tales, and Maryland porch lore has made it a rival of the Snallygaster.'),
  L('hodag', 'Hodag', 'The timber country at night',
    'A deliberate hoax with a long life: in 1893 timber cruiser and prankster Eugene Shepard of Rhinelander, Wisconsin, announced he had captured a horned, spiny, bulldog-faced beast, said to be born from the ashes of cremated oxen. He later exhibited a "live" hodag. Rhinelander adopted it as its proud town symbol, and it is still everywhere there.'),
  L('hopkinsville_goblin', 'Hopkinsville Goblin', 'Radio Ridge at night',
    'From the Kelly-Hopkinsville encounter in Christian County, Kentucky, on the night of August 21, 1955, when members of a farm family reported small, silvery, large-eared creatures approaching the house and floating near the trees. Police found no physical evidence. Kelly holds an annual Little Green Men Days festival.'),
  L('pigman', 'Pigman of Northfield', 'The sawmill at night',
    'Vermont folklore from the area around Northfield and a ravine called the Devil\'s Washbowl: a hulking figure in overalls with a pale, pig-like face, said to lurk near lonely roads at night. Most accounts date from the mid-20th century, and the stories spread mainly by word of mouth.'),
  L('flatwoods', 'Flatwoods Monster', 'Radio Ridge, on foggy nights',
    'Braxton County, West Virginia, September 12, 1952: after boys saw a bright light streak across the sky and land on a hill, a small group climbed up and met a towering figure with a spade-shaped hood, glowing eyes and what looked like a pleated skirt, in a stinging mist. Investigators suggested a meteor and a barn owl. Flatwoods now has a museum and chairs shaped like the monster.'),
  L('sasquatch', 'Sasquatch (Elder)', 'The Old Growth at dusk',
    'The word comes from sásq\'ets in Halkomelem, a language of Coast Salish peoples of the Pacific Northwest, whose traditions speak of large, hairy beings of the forest. Teacher J. W. Burns brought the word into English in the 1920s and 1930s. Across North America the idea grew into the modern Bigfoot legend, which is distinct from those Indigenous traditions.'),
  L('thunderbird', 'Thunderbird', 'Radio Ridge in a storm',
    'The Thunderbird is a sacred being in the traditions of many Indigenous nations across North America, including peoples of the Great Lakes, the Plains and the Pacific Northwest: a great bird whose wingbeats bring thunder and whose eyes flash lightning. Its meaning differs from nation to nation, and these stories belong to the peoples who tell them.'),
  L('indrid_cold', 'Indrid Cold', 'The Crossroads in the witching hour',
    'In November 1966 Woodrow Derenberger, a salesman, said that on the road near Parkersburg, West Virginia, a long, dark object stopped his truck and a smiling man in a shiny suit stepped out and spoke to him by thought, giving his name as Indrid Cold. The story came in the same season as the Point Pleasant Mothman sightings, and the two have been linked in folklore ever since.'),
  L('bray_road', 'Beast of Bray Road', 'The Old Growth under a full moon',
    'Reported along Bray Road near Elkhorn, Wisconsin, from the late 1980s into the 1990s: a large, wolf-like creature that kneels, walks upright, and stares with glowing eyes. Reporter Linda Godfrey\'s articles and books made it nationally known.'),
  L('wendigo', 'Wendigo', 'The Old Growth in the witching hour',
    'The wendigo belongs to the living traditions of Algonquian peoples, including the Cree, Ojibwe and Innu. It is tied to winter, starvation and greed: a warning about what happens when people take more than they need or turn on one another, answered by generosity and community. It is not a monster for entertainment, and the game tries to keep that weight.'),
  L('black_shuck', 'Black Shuck', 'The Crossroads in the witching hour',
    'A spectral black dog of English folklore, especially East Anglia. The best-known account is Abraham Fleming\'s 1577 pamphlet: on 4 August 1577, during a violent thunderstorm, a black dog was said to run through St Mary\'s Church in Bungay and Holy Trinity Church in Blythburgh, Suffolk, and to leave claw marks and scorch marks on the church doors that visitors are still shown. Fleming, who was not there, presented it as the Devil in the shape of a dog. The Bungay parish register names two deaths and blames lightning, not a dog, and the name Black Shuck appears only in later tellings. It is one of many British black-dog legends; Maryland\'s Snarly Yow is a separate American tradition.'),
  L('awful', 'The Awful', 'The high cliffs of Radio Ridge',
    'A Vermont folk creature recorded by Charles M. Skinner in "Myths and Legends of Our Own Land" (1896): a griffin-like beast with an eagle\'s head and wings and a lion\'s body, said to haunt the mountains and frighten travelers. Very little else is known about its origins, which makes it one of the thinnest sources in this book.'),
  L('sheepsquatch', 'Sheepsquatch', 'The Glades and the Old Growth at dusk',
    'West Virginia folklore of the 1990s, centered on Boone, Kanawha and Mason Counties: a large creature with white, woolly fur, ram-like horns and a foul, sulfurous smell, often reported near creeks. It is one of the state\'s newest legends, spread largely by word of mouth and local storytellers.'),

  /* ================================================================ */
  /* B. Food & Hearth                                                  */
  /* ================================================================ */
  { id: 'fd_ramps', tab: 'food', title: 'Ramps', icon: 'wild_onion', where: 'Forage, the Glades, Esther\'s ramp run', when: { items: ['wild_onion', 'pickled_ramps', 'ramp_skillet', 'ramp_scramble', 'spring_scramble'] },
    text: 'Ramps (Allium tricoccum) are wild leeks that come up in rich, shady mountain coves from about March to May. As the first fresh greens after winter, they are the centre of West Virginia\'s spring "ramp feeds," and they are famous for a powerful garlic-and-onion smell. Because the plants grow slowly, careful harvesters take a leaf or a few bulbs and leave the patch to recover.' },
  { id: 'fd_pawpaw', tab: 'food', title: 'Pawpaw', icon: 'pawpaw', where: 'Forage and your own pawpaw tree', when: { items: ['pawpaw', 'pawpaw_bread', 'sapling_pawpaw'] },
    text: 'The pawpaw (Asimina triloba) is the largest edible fruit native to North America. It grows in shady river bottoms and has a soft, custard-like flesh that tastes of banana and mango. It bruises and spoils too quickly to ship well, so most people have only ever had it from the woods; in Appalachia it is sometimes called the "hillbilly banana" or "West Virginia banana."' },
  { id: 'fd_golden', tab: 'food', title: 'Golden Delicious Apple', icon: 'wild_apple', where: 'The heirloom grove on the Pine Trail', when: { items: ['wild_apple', 'sapling_apple', 'sweet_cider'] },
    text: 'The Golden Delicious grew from a chance seedling on Anderson Mullins\'s farm in Clay County, West Virginia, around 1905 to 1912. Stark Bro\'s nursery bought the tree and its rights in 1914 and spread it across the world. It is West Virginia\'s official state fruit (since 1995) and a parent of many later apples.' },
  { id: 'fd_burley', tab: 'food', title: 'Burley Tobacco & Barn Curing', icon: 'cured_burley', where: 'Heirloom Tobacco from Caleb\'s counter; your drying rack', when: { items: ['fresh_burley', 'cured_burley', 'seed_tobacco', 'deco_drying_rack'] },
    text: 'White Burley is usually traced to a seedling noticed in 1864 on a farm in Brown County, Ohio, grown from Kentucky seed. It became the great air-cured leaf of Kentucky and Tennessee, with smaller patches along the Ohio Valley and in West Virginia: stalks cut in late summer, speared onto sticks and hung for weeks in tall, slatted barns until the leaf turns from green to tan. Wheeling\'s Bloch Brothers sold Mail Pouch chewing tobacco from 1879, and the painted "Chew Mail Pouch" ads on barn sides became a landmark of the Ohio Valley; one painter, Harley Warrick, is said to have painted or touched up thousands of them. Tobacco smoke and chew cause cancer and heart disease; in the game it is a farm crop and a lure, nothing more.' },
  { id: 'fd_squash', tab: 'food', title: 'Winter Squash', icon: 'winter_squash', where: 'Heirloom seed from Caleb\'s counter; the cabin stove', when: { items: ['winter_squash', 'roasted_squash', 'seed_squash'] },
    text: 'Winter squashes are the mature, hard-rinded fruits of several Cucurbita species: acorn and spaghetti types in C. pepo, buttercup and Hubbard types in C. maxima, and butternut in C. moschata. Native farmers across the Americas grew them for thousands of years, often planted with corn and beans in the "three sisters," and a hard shell lets them keep for months in a cool, dry room, which made them winter food in the mountains. Waltham Butternut, the familiar tan bell, was released in 1944 from a seedling bred by Charles Leggett in Massachusetts. The game\'s Winter Squash is a generic hard-shell crookneck, roasted with maple syrup on the stove.' },
  { id: 'fd_whiskey', tab: 'food', title: 'Charred Oak & Aged Whiskey', icon: 'aged_whiskey', where: 'A Charred Oak Whiskey Barrel in your yard', when: { items: ['aged_whiskey', 'deco_whiskey_barrel', 'deco_seasoned_barrel'] },
    text: 'Oak is the traditional vessel for aging spirits because it is strong, tight and easy to bend with steam and heat, and charring the inside breaks down woody compounds into caramel, vanilla and toasted notes. American bourbon must age in new charred oak containers, so the used barrels are sold on and often go on to age other whiskey, rum or beer, or in small-scale tobacco pressing. A share of the spirit evaporates through the wood over the years, called the "angel\'s share." In the game, four days in a fresh barrel softens lantern fuel into whiskey and leaves the barrel seasoned for Perique; in life the aging takes years.' },
  { id: 'fd_perique', tab: 'food', title: 'Perique', icon: 'perique', where: 'A Seasoned Whiskey Barrel and Cured Golden Burley', when: { items: ['perique', 'perique_censer'] },
    text: 'Perique is a tobacco grown and made in one small corner of St. James Parish, Louisiana. Cured leaf is stemmed, packed into oak barrels (whiskey barrels, by long habit) and pressed hard under screw jacks, so it ferments in its own juice; every so often it is taken out, aired and packed down again, for a year or more, until it is near-black and fiercely fruity. Tradition says Acadian settlers learned to press tobacco from the Choctaw and Chickasaw, and that the name comes from Pierre Chenet, called "Perique", who first grew it for sale around 1824; both stories are old and hard to prove. Only a handful of growers have kept it going, at times nearly a single family farm. Pipe smokers use it as a spice: a pinch in a blend. The game\'s five days in the barrel are a kindness; the real thing takes a year.' },
  { id: 'fd_persimmon', tab: 'food', title: 'American Persimmon', icon: 'persimmon', where: 'Your persimmon tree, after the first frost', when: { items: ['persimmon', 'green_persimmon', 'sapling_persimmon'] },
    text: 'The American persimmon (Diospyros virginiana) is so astringent before it is fully ripe that it dries the whole mouth; once soft, often after frost, it is sweet and rich. Mountain weather lore splits the seeds: a spoon shape means heavy snow, a fork a mild winter, a knife a cutting cold wind.' },
  { id: 'fd_pepperoni', tab: 'food', title: 'Pepperoni Roll', icon: 'pepperoni_roll', where: 'The Whistle-Stop Diner', when: { items: ['pepperoni_roll'] },
    text: 'West Virginia\'s signature food: bread dough baked around sticks or slices of pepperoni, which flavors the bread with its oil. It is usually credited to Italian immigrant Giuseppe "Joseph" Argiro, who sold them at the Country Club Bakery in Fairmont from 1927 as a no-fuss lunch that coal miners could carry underground without refrigeration. It is the state\'s official state food (since 2013).' },
  { id: 'fd_buckwheat', tab: 'food', title: 'Buckwheat Cakes', icon: 'pancakes', where: 'The diner, and the Buckwheat Festival', when: { items: ['pancakes', 'buckwheat_cakes'] },
    text: 'Buckwheat grows well in cool mountain soils where wheat struggles, and buckwheat cakes (often made with a sourdough-style starter kept going all winter) were a staple across the Alleghenies. Preston County, West Virginia, still celebrates them each fall at its Buckwheat Festival in Kingwood, served with whole-hog sausage.' },
  { id: 'fd_beans', tab: 'food', title: 'Soup Beans & Cornbread', icon: 'soup_beans', where: 'The Whistle-Stop Diner', when: { items: ['soup_beans'] },
    text: 'The everyday heart of Appalachian home cooking: dried pinto beans simmered for hours with a piece of smoked pork, served with skillet cornbread baked in cast iron, traditionally unsweetened. Chow-chow or raw onion on top, buttermilk on the side.' },
  { id: 'fd_stackcake', tab: 'food', title: 'Apple Stack Cake', icon: 'stack_cake', where: 'The Full Kitchen', when: { items: ['stack_cake'] },
    text: 'A layered Appalachian cake of thin, lightly sweetened spice layers (often with sorghum or molasses) spread with apple butter or cooked dried apples and left a day or more to soften. Popular stories say wedding guests each brought a layer, and a tall cake meant a well-loved bride; the tale is widely told, if hard to prove.' },
  { id: 'fd_biscuits', tab: 'food', title: 'Biscuits, Gravy & Sorghum', icon: 'biscuits_gravy', where: 'The stove and the Full Kitchen', when: { items: ['biscuits_gravy', 'biscuits_sorghum'] },
    text: 'Mountain and Southern breakfast: tall biscuits made with buttermilk and lard or butter, either smothered in pork sausage gravy heavy with black pepper, or split and drizzled with dark sorghum syrup.' },
  { id: 'fd_deviled', tab: 'food', title: 'Deviled Eggs', icon: 'deviled_eggs', where: 'The cabin stove', when: { items: ['deviled_eggs'] },
    text: 'Hard-boiled eggs with the yolks mashed and seasoned, then piped back in and dusted with paprika: a near-certain dish at Appalachian church homecomings, Decoration Day dinners on the grounds and family reunions, carried in special plates with egg-shaped hollows.' },
  { id: 'fd_applebutter', tab: 'food', title: 'Apple Butter', icon: 'apple_butter', where: 'Your copper kettle and the Stir-Off', when: { items: ['apple_butter'] },
    text: 'Apples (and often cider) cooked down for hours in a big copper kettle over a wood fire, stirred constantly with a long wooden paddle, until dark, thick and spiced. In jars it kept through the winter without refrigeration, and making it was a whole-day community event.' },
  { id: 'fd_sorghum', tab: 'food', title: 'Sorghum Syrup', icon: 'sorghum_syrup', where: 'Your sorghum mill', when: { items: ['sorghum_syrup', 'sorghum_cane'] },
    text: 'Sweet sorghum cane is crushed in a roller mill (often turned by a horse or mule walking in a circle), and the green juice boiled down in shallow pans over a fire into amber syrup. Much of Appalachia made its own sorghum as a sweetener in place of bought sugar and molasses, and fall "sorghum stir-offs" still happen.' },
  { id: 'fd_puttingup', tab: 'food', title: 'Putting Up: Pickled Ramps & Chow-Chow', icon: 'chow_chow', where: 'Your canning rack', when: { items: ['pickled_ramps', 'chow_chow'] },
    text: '"Putting up" the harvest kept mountain families fed through winter: canning, pickling, drying and fermenting. Chow-chow is a sweet-and-sour relish of chopped cabbage, green tomatoes, peppers and onions, spooned over soup beans; ramps were pickled in vinegar to stretch their short season.' },
  { id: 'fd_fastnacht', tab: 'food', title: 'Fastnacht Doughnuts', icon: 'fastnacht_donut', where: 'Omi Liesl\'s bakery, at Fasnacht', when: { items: ['fastnacht_donut'] },
    text: 'A Pennsylvania Dutch and German Shrove Tuesday tradition: yeast-raised doughnuts, often made with mashed potato and cut square, fried in lard the day before Lent began, to use up the fat, sugar and butter in the house before the fast.' },
  { id: 'fd_stollen', tab: 'food', title: 'Christstollen', icon: 'stollen', where: 'Omi Liesl\'s bakery', when: { items: ['stollen'] },
    text: 'A German Christmas bread, especially associated with Dresden, rich with dried fruit, nuts and often marzipan, brushed with butter and covered in powdered sugar. Its folded shape is traditionally said to suggest the Christ child wrapped in swaddling cloth. German immigrants brought it to America.' },
  { id: 'fd_springerle', tab: 'food', title: 'Springerle', icon: 'springerle', where: 'Omi Liesl\'s bakery', when: { items: ['springerle'] },
    text: 'Anise-flavored cookies from southern Germany and Swabia, pressed with carved wooden molds or rolling pins that leave raised pictures: animals, flowers, people, scenes. They are dried overnight before baking so the picture holds, and are often made weeks ahead of Christmas.' },
  { id: 'fd_lebkuchen', tab: 'food', title: 'Lebkuchen', icon: 'lebkuchen', where: 'Omi Liesl\'s bakery', when: { items: ['lebkuchen'] },
    text: 'German honey-and-spice cakes with roots in medieval monastery baking, most famously from Nuremberg: honey, nuts, candied peel and warm spices such as cinnamon, cloves, cardamom and ginger, often glazed or set on thin wafers.' },
  { id: 'fd_pork', tab: 'food', title: 'Pork & Sauerkraut', icon: 'pork_sauerkraut', where: 'New Year\'s Day in the square', when: { items: ['pork_sauerkraut'] },
    text: 'A German and Pennsylvania Dutch New Year\'s Day meal eaten for luck: the saying goes that a pig roots forward with its snout, so pork brings progress in the new year (while poultry scratches backward). The sauerkraut is cabbage fermented the autumn before.' },

  /* ================================================================ */
  /* C. Traditions & Events                                            */
  /* ================================================================ */
  { id: 'tr_rampfeed', tab: 'traditions', title: 'Spring Ramp Feeds', icon: 'wild_onion', where: 'The Ramp Feed, Spring 14', when: { event: 'ramp_feed' },
    text: 'Every April and May, fire halls, churches and civic groups across West Virginia hold ramp dinners: ramps fried with potatoes, with bacon or ham, beans and cornbread. Some, like Richwood\'s "Feast of the Ramson," go back to the 1930s and draw visitors from far away.' },
  { id: 'tr_stiroff', tab: 'traditions', title: 'Apple Butter Stir-Offs', icon: 'apple_butter', where: 'The Stir-Off, Fall 6', when: { event: 'apple_butter' },
    text: 'In fall, families and neighbors gathered around a copper kettle over an outdoor fire and took turns stirring apple butter with a long wooden paddle from early morning until it was done, so it would not scorch, swapping stories, music and courting chances while they worked. Many towns still hold apple butter festivals.' },
  { id: 'tr_buckwheat', tab: 'traditions', title: 'The Buckwheat Festival', icon: 'buckwheat_cakes', where: 'Buckwheat Festival, Fall 24-25', when: { event: 'buckwheat' },
    text: 'The game\'s festival is modeled on the real Preston County Buckwheat Festival in Kingwood, West Virginia, first held in 1938: buckwheat cakes and sausage dinners, agricultural exhibits, livestock shows and parades over several days each fall.' },
  { id: 'tr_oldchristmas', tab: 'traditions', title: 'Old Christmas (January 6)', icon: 'hot_cider', where: 'The Old Christmas gathering', when: { event: 'old_christmas' },
    text: 'When Britain and its colonies switched from the Julian to the Gregorian calendar in 1752, eleven days were dropped, and many rural communities kept the old date. In parts of Appalachia, January 6 (also Epiphany, or Twelfth Night) stayed "Old Christmas," a quieter, more solemn day. Folklore says that at midnight the cattle kneel in their stalls and the animals can speak.' },
  { id: 'tr_decoration', tab: 'traditions', title: 'Decoration Day', where: 'Churchyard service, Spring 21', when: { any: [{ churchDay: 'decoration' }, { flag: 'graveside_done' }] },
    text: 'An Appalachian tradition, older than and separate from the national Memorial Day: families return to their community and family cemeteries in late spring or summer, clean and mow the graves, decorate them with flowers (once often handmade crepe-paper flowers), and share a "dinner on the grounds."' },
  { id: 'tr_homecoming', tab: 'traditions', title: 'Church Homecoming', where: 'Churchyard service, Summer 14', when: { churchDay: 'homecoming' },
    text: 'A yearly Sunday when a country church welcomes back everyone who grew up in it or moved away: preaching, a lot of singing, and long tables of food outside after the service. For scattered mountain families it was often the one day a year everyone was home.' },
  { id: 'tr_circuit', tab: 'traditions', title: 'Circuit Riders', where: 'Reverend Garrett\'s Sunday service', when: { service: true },
    text: 'Traveling preachers, especially Methodists, who rode long circuits on horseback through rural and mountain country, preaching at a different settlement every few days because no small community could support its own minister. "Only crows and Methodist preachers are out" was said of bad weather.' },
  { id: 'tr_martin', tab: 'traditions', title: 'St. Martin\'s Lantern Walk', where: 'St. Martin\'s Day in the square', when: { event: 'st_martin' },
    text: 'Martinstag, November 11, honors St. Martin of Tours, who in legend cut his soldier\'s cloak in half to share with a freezing beggar. In Germany and neighboring countries children walk at dusk with homemade paper lanterns, singing lantern songs, often behind a rider playing St. Martin.' },
  { id: 'tr_belsnickel', tab: 'traditions', title: 'Belsnickel', where: 'Belsnickel Night', when: { event: 'belsnickel' },
    text: 'A fur-clad, switch-carrying gift-bringer from the German Palatinate, carried to America by Pennsylvania Dutch settlers. Before Christmas he visits houses, asks children whether they have been good, and scatters nuts and sweets, while rattling his switch at the naughty. In parts of West Virginia and Pennsylvania "belsnickling" also meant going house to house in disguise.' },
  { id: 'tr_fasnacht', tab: 'traditions', title: 'Fasnacht', where: 'Fasnacht in the square', when: { event: 'fasnacht' },
    text: 'The German-speaking carnival before Lent (Fasnacht, Fastnacht, Fasching). In Swabian and Alemannic towns it is famous for carved wooden masks and costumed figures meant to drive out winter, along with noise, parades and rich fried food eaten before the fast.' },
  { id: 'tr_osterhase', tab: 'traditions', title: 'The Osterhase', where: 'The Easter egg hunt in the orchard', when: { event: 'osterhase' },
    text: 'The Easter Hare of German folklore, recorded in Germany from the 1600s and brought to Pennsylvania by German settlers in the 1700s. Children made nests for the hare, which left colored eggs for those who had behaved. The American Easter Bunny grew from it.' },
  { id: 'tr_newyear', tab: 'traditions', title: 'New Year\'s Luck', icon: 'pork_sauerkraut', where: 'New Year\'s Day in the square', when: { event: 'new_year' },
    text: 'German-American New Year customs carried into the mountains: pork and sauerkraut for progress and plenty, and in some families "shooting in the New Year" with guns or noise to drive off bad luck.' },
  { id: 'hy_amazing', tab: 'traditions', title: 'Hymn: Amazing Grace', where: 'Sunday service', when: { service: true },
    text: 'Words by John Newton, an English former slave-ship captain who became an Anglican clergyman and later an abolitionist; written around 1772 and published in 1779. In 1835 the American William Walker set it to the tune "New Britain" in his shape-note book "Southern Harmony," the pairing almost everyone sings today, and it has been a pillar of mountain church singing since.' },
  { id: 'hy_wayfaring', tab: 'traditions', title: 'Hymn: Wayfaring Stranger', where: 'Sunday service', when: { service: true },
    text: '"I am a poor wayfaring stranger, traveling through this world of woe." An American folk hymn of the early 1800s about a weary soul journeying toward rest, kept alive in shape-note singing and Appalachian oral tradition; its authorship is unknown.' },
  { id: 'hy_river', tab: 'traditions', title: 'Hymn: Shall We Gather at the River', where: 'Sunday service', when: { service: true },
    text: 'Words and music by Baptist minister Robert Lowry, written in 1864 in Brooklyn during a deadly epidemic, as he thought about reunion beyond death. It became a favorite at river baptisms, funerals and homecomings across the mountains.' },

  /* ================================================================ */
  /* D. Landmarks & History                                            */
  /* ================================================================ */
  { id: 'fd_moonshine', tab: 'food', title: 'Moonshine & the Dry Years', icon: 'moonshine_ledger', where: 'A ledger buried in your own yard', when: { items: ['moonshine_ledger'] },
    text: 'West Virginia voted itself dry in 1912, and statewide prohibition took effect on July 1, 1914, six years before national Prohibition (1920-1933). In the hollows, corn whiskey from small hidden stills was a cash crop for some families, and "revenuers," the state and federal agents, hunted the stills. The tradition outlived the law: today a good deal of Appalachian moonshine is made legally, in licensed distilleries.' },
  { id: 'lm_quietzone', tab: 'landmarks', title: 'The National Radio Quiet Zone', where: 'Radio Ridge, and the whole valley', when: { any: [{ visit: 'RADIO_RIDGE_AND_CROSSROADS' }, { flag: 'finale' }] },
    text: 'Established in 1958 by the Federal Communications Commission: about 13,000 square miles of West Virginia and Virginia around the Green Bank Observatory and the Sugar Grove station, where radio transmitters are tightly limited so that sensitive radio telescopes can hear faint signals from space. Some residents live there partly because of the quiet.' },
  { id: 'lm_greenbank', tab: 'landmarks', title: 'The Green Bank Observatory', where: 'Over the ridge, at the heart of the Quiet Zone', when: { any: [{ flag: 'read_tower' }, { flag: 'finale' }] },
    text: 'In Pocahontas County, the Green Bank Observatory is home to the Robert C. Byrd Green Bank Telescope, a dish about 100 by 110 meters and the largest fully steerable radio telescope in the world, finished in 2000. A West Virginia law also limits electrical interference within about ten miles of the observatory, so cell service and even Wi-Fi are scarce nearby. Locals live with it; some newcomers have moved there for it.' },
  { id: 'lm_glades', tab: 'landmarks', title: 'Cranberry Glades', icon: 'cranberries', where: 'The Cranberry Glades', when: { visit: 'CRANBERRY_BOG_AND_SPRINGS' },
    text: 'A real Botanical Area in Pocahontas County, West Virginia: about 750 acres of high, cold bog in the Monongahela National Forest, with sphagnum moss, wild cranberries, orchids and carnivorous plants, plant communities more typical of Canada and the far north. A boardwalk lets visitors cross it without damaging it.' },
  { id: 'lm_cando', tab: 'landmarks', title: 'The C&O Railway', icon: 'rail_spike', where: 'The station and the old line', when: { any: [{ visit: 'PINE_HOLLOW_TOWN' }, { items: ['rail_spike', 'tin_engine'] }] },
    text: 'The Chesapeake and Ohio Railway was completed across West Virginia in 1873 and opened the New River and other coalfields to the world. Branch lines reached up remote hollows to coal and timber towns, and section crews maintained the track with handcars and hand tools.' },
  { id: 'lm_coalcamps', tab: 'landmarks', title: 'Coal Camps, Scrip & Check Tags', icon: 'scrip_token', where: 'The old mine and the Lamp House', when: { any: [{ visit: 'LAMP_HOUSE' }, { items: ['scrip_token', 'carbide_lamp'] }, { flag: 'mine' }] },
    text: 'In company towns of the early 1900s the coal company owned the houses, the store and often the church. Miners were frequently paid partly in company scrip, good only at the company store. Each miner had numbered brass check tags; one hung on a board at the lamp house while he was underground, so the company knew who was inside if there was an accident.' },
  { id: 'lm_disasters', tab: 'landmarks', title: 'West Virginia Mine Disasters', where: 'The Lamp House and the Miners\' Memorial', when: { any: [{ flag: 'seam_sealed' }, { flag: 'mine_open' }] },
    text: 'On December 6, 1907, explosions at the Monongah mines killed 362 men by the official count, the worst mining disaster in American history; the true number was likely higher. In November 1968 an explosion at Consol No. 9 near Farmington killed 78, and the outrage that followed helped pass the federal Coal Mine Health and Safety Act of 1969. Pine Hollow\'s 1914 shift is fiction. The lamp checks, and the families who waited by the boards, are not.' },
  { id: 'lm_armistice', tab: 'landmarks', title: 'The 1918 Armistice & the Influenza', icon: 'armistice_postcard', where: 'A tin box by the chapel headstones', when: { items: ['armistice_postcard'] },
    text: 'The fighting of the First World War stopped under the Armistice at 11 a.m. on November 11, 1918, and church bells rang in towns across the United States. That same autumn the influenza pandemic swept through crowded training camps: more American servicemen died of disease, mostly influenza and pneumonia, than in battle. Many families heard the bells for peace and received a telegram days later. November 11 is kept today as Veterans Day.' },
  { id: 'lm_telegraph', tab: 'landmarks', title: 'Railroad Telegraph Operators', icon: 'rail_letters', where: 'Letters in the Pine Trail stone walls', when: { items: ['rail_letters'] },
    text: 'Before radios, the railroads ran on the telegraph. Operators in depots and lineside towers tapped Morse code to the dispatcher and copied "train orders" onto thin forms, then handed them up to passing crews on a hoop or fork without stopping the train. On many lines the job lasted into the 1960s and 70s, and a small-town operator often knew everybody\'s business before the newspaper did.' },
  { id: 'lm_cokeovens', tab: 'landmarks', title: 'Beehive Coke Ovens', icon: 'calcined_coal', where: 'Your Beehive Coke Oven; Caleb\'s forge', when: { any: [{ items: ['calcined_coal'] }, { placed: O.COKE_OVEN }] },
    text: 'Coke is coal baked without air until the smoke and tar burn off, leaving nearly pure carbon that burns hotter and cleaner than coal: the fuel that made American steel. From the late 1800s, long rows of domed brick "beehive" ovens lined coal hollows in West Virginia and Pennsylvania, each charge baking for two or three days. The low-sulfur coal of southern West Virginia\'s Pocahontas field was prized for it. The ovens were smoky, wasteful work, and later by-product plants replaced them; ruined rows still stand in the woods.' },
  { id: 'lm_barnstar', tab: 'landmarks', title: 'Barn Stars', icon: 'barn_star', where: 'Omi Liesl\'s barn star', when: { any: [{ items: ['barn_star'] }, { flag: 'taught_barnstar' }] },
    text: 'Painted wooden or metal stars on barns, common in German-settled parts of Pennsylvania and nearby states. They grew from Pennsylvania Dutch folk art (the painted "hex signs"); whether they were ever meant to ward off harm or were simply decoration and pride is still argued about. The game\'s Snallygaster lore leans on the protective telling.' },
  { id: 'lm_flags', tab: 'landmarks', title: 'The West Virginia Flag', where: 'Your cabin flagpole', when: { placed: O.FLAGPOLE_HOME },
    text: 'West Virginia split from Virginia during the Civil War and joined the Union on June 20, 1863. Its flag shows the state coat of arms (a farmer and a miner beside a rock dated June 20, 1863) on white, with a blue border and a wreath of rhododendron, the state flower, and the motto Montani Semper Liberi: "Mountaineers Are Always Free."' },

  /* ================================================================ */
  /* E. Artifacts & Minerals                                           */
  /* ================================================================ */
  { id: 'ar_chert', tab: 'artifacts', title: 'Chert Projectile Point', icon: 'chert_point', where: 'Dig spots; Valley Artifacts', when: { items: ['chert_point'] },
    text: 'Dark grey Kanawha chert (often called Kanawha black flint) from central West Virginia was prized toolstone, knapped into points and blades by Indigenous peoples of the Ohio and Kanawha valleys for thousands of years. Points like this are part of those peoples\' history, and Nora treats it accordingly.' },
  { id: 'ar_spike', tab: 'artifacts', title: 'Rail Spike', icon: 'rail_spike', where: 'Dig spots; Valley Artifacts', when: { items: ['rail_spike'] },
    text: 'Square-headed iron spikes held the rails to wooden crossties, driven by gangs of track workers with spike mauls. Building branch lines up narrow hollows meant thousands of them per mile.' },
  { id: 'ar_carbide', tab: 'artifacts', title: 'Carbide Cap Lamp', icon: 'carbide_lamp', where: 'Dig spots; Valley Artifacts', when: { items: ['carbide_lamp'] },
    text: 'From the early 1900s miners wore carbide lamps on their caps: water dripped onto calcium carbide to make acetylene gas, which burned with a bright open flame in front of a polished reflector. Makers included Justrite and Autolite. Electric cap lamps replaced them over the following decades.' },
  { id: 'ar_scrip', tab: 'artifacts', title: 'Company Scrip', icon: 'scrip_token', where: 'Dig spots; Valley Artifacts', when: { items: ['scrip_token'] },
    text: 'Metal tokens or paper notes issued by coal companies as advances on wages, spendable only at the company store, where prices could be high. The practice faded with union contracts and labor law in the mid-20th century, and scrip is now collected as a reminder of the company-town era.' },
  { id: 'ar_jar', tab: 'artifacts', title: 'Blue Canning Jar', icon: 'blue_jar', where: 'Dig spots; Valley Artifacts', when: { items: ['blue_jar'] },
    text: 'Ball jars of the early 1900s are famous for their pale aqua-blue glass, which came from iron in the sand used to make them; the company long used sand from the Hoosier Slide dune by Lake Michigan. Every mountain pantry was full of them.' },
  { id: 'ar_marble', tab: 'artifacts', title: 'Clay Marble', icon: 'clay_marble', where: 'Dig spots; Valley Artifacts', when: { items: ['clay_marble'] },
    text: 'Cheap clay and painted marbles were made by the millions in the late 1800s and early 1900s, and West Virginia and Ohio became centers of American marble making. They turn up in old schoolyards and garden soil everywhere.' },
  { id: 'ar_horseshoe', tab: 'artifacts', title: 'Hand-Forged Horseshoe', icon: 'horseshoe', where: 'Dig spots; Valley Artifacts', when: { items: ['horseshoe'] },
    text: 'Horses and mules did the hauling on farms and in the mines; mules pulled coal cars underground in many mines well into the 20th century. Local blacksmiths forged their shoes by hand.' },
  { id: 'ar_button', tab: 'artifacts', title: 'Brass Uniform Button', icon: 'uniform_button', where: 'Dig spots; Valley Artifacts', when: { items: ['uniform_button'] },
    text: 'Brass buttons stamped with an eagle were standard on U.S. Army uniforms of the Civil War. West Virginia itself was born of that war, breaking away from Virginia and entering the Union in 1863; its mountains saw raids, skirmishes and divided families.' },
  { id: 'ar_bottle', tab: 'artifacts', title: 'Patent Medicine Bottle', icon: 'medicine_bottle', where: 'Dig spots; Valley Artifacts', when: { items: ['medicine_bottle'] },
    text: 'Embossed bottles from the patent-medicine boom of the late 1800s, when "cure-all" tonics, often heavy with alcohol or opiates, were sold door to door and by mail. The Pure Food and Drug Act of 1906 began to require honest labels.' },
  { id: 'ar_doll', tab: 'artifacts', title: 'Porcelain Doll Hand', icon: 'doll_hand', where: 'Dig spots; Valley Artifacts', when: { items: ['doll_hand'] },
    text: 'Bisque porcelain dolls, many made in Germany, were treasured toys around 1900. The cloth bodies rot away, but the porcelain hands, heads and feet survive in old house sites for a century or more.' },
  { id: 'ar_millstone', tab: 'artifacts', title: 'Millstone Chip', icon: 'millstone_chip', where: 'Dig spots; Valley Artifacts', when: { items: ['millstone_chip'] },
    text: 'The best millstones were "French burr," a hard freshwater quartz from near Paris, shipped across the ocean in blocks and dressed with grooves to grind flour cleanly. Mountain gristmills, often water-powered, ground corn, wheat and buckwheat for whole communities.' },
  { id: 'ar_tinengine', tab: 'artifacts', title: 'Tin Toy Locomotive', icon: 'tin_engine', where: 'Dig spots; Valley Artifacts', when: { items: ['tin_engine'] },
    text: 'Printed tinplate wind-up toys, many made in Germany and later the U.S., were popular from about 1900; railroads were favourite subjects, sometimes painted like real lines.' },
  { id: 'mn_pyrite', tab: 'artifacts', title: 'Pyrite (Fool\'s Gold)', icon: 'fools_gold', where: 'Coal-Seam geodes; Hollow Minerals', when: { items: ['fools_gold'] },
    text: 'Iron sulfide (FeS2), forming brassy, often cube-shaped crystals. It is common in coal and shale, where it is a nuisance: it weathers into acid, and has fooled many a hopeful prospector.' },
  { id: 'mn_smoky', tab: 'artifacts', title: 'Smoky Quartz', icon: 'smoky_quartz', where: 'Geodes, boulders; Hollow Minerals', when: { items: ['smoky_quartz'] },
    text: 'Brown to nearly black quartz, colored by natural radiation acting on traces of aluminum in the crystal over long ages.' },
  { id: 'mn_agate', tab: 'artifacts', title: 'Banded Agate', icon: 'banded_agate', where: 'Geodes, outcrops; Hollow Minerals', when: { items: ['banded_agate'] },
    text: 'A form of chalcedony (microscopic quartz) deposited in layers inside cavities in rock, leaving curving bands of color.' },
  { id: 'mn_petrified', tab: 'artifacts', title: 'Petrified Wood', icon: 'petrified_wood', where: 'Geodes; Hollow Minerals', when: { items: ['petrified_wood'] },
    text: 'Ancient wood whose tissue was gradually replaced by silica and other minerals carried in groundwater, so the stone keeps the shape and even the grain of the tree.' },
  { id: 'mn_bogiron', tab: 'artifacts', title: 'Bog Iron', icon: 'bog_iron', where: 'Glades rocks, Caleb\'s counter; Hollow Minerals', when: { items: ['bog_iron'] },
    text: 'Iron ore that forms in bogs and wetlands, where iron dissolved in groundwater meets oxygen and iron-loving bacteria and settles out as rusty lumps. It was among the first iron ores smelted in colonial America.' },
  { id: 'mn_amethyst', tab: 'artifacts', title: 'Amethyst', icon: 'amethyst', where: 'Quartz nodules; Hollow Minerals', when: { items: ['amethyst'] },
    text: 'Purple quartz, colored by traces of iron and natural radiation, often lining the hollow inside of geodes.' },
  { id: 'mn_fluorite', tab: 'artifacts', title: 'Fluorite', icon: 'fluorite', where: 'Quartz nodules; Hollow Minerals', when: { items: ['fluorite'] },
    text: 'Calcium fluoride, forming cubes in many colors. Many specimens glow under ultraviolet light, and the word "fluorescence" was coined from the mineral\'s name.' },
  { id: 'mn_calcite', tab: 'artifacts', title: 'Calcite', icon: 'calcite', where: 'Geodes; Hollow Minerals', when: { items: ['calcite'] },
    text: 'Calcium carbonate, the mineral of limestone and cave formations. Clear calcite shows double refraction: look through a crystal at a line of print and you see it twice.' },
  { id: 'mn_jasper', tab: 'artifacts', title: 'Red Jasper', icon: 'jasper', where: 'River geodes; Hollow Minerals', when: { items: ['jasper'] },
    text: 'An opaque, fine-grained quartz colored brick-red by iron oxide, often found tumbled smooth in stream gravels.' },
  { id: 'mn_fern', tab: 'artifacts', title: 'Seed-Fern Fossil', icon: 'fern_fossil', where: 'Coal-Seam geodes; Hollow Minerals', when: { items: ['fern_fossil'] },
    text: 'Imprints of fern-like plants, including seed ferns, preserved in the shale just above coal seams. They are remains of the swamp forests of the Carboniferous period, around 300 million years ago, whose buried plants became Appalachian coal.' },
  { id: 'mn_mica', tab: 'artifacts', title: 'Mica', icon: 'mica', where: 'Coal-Seam geodes; Hollow Minerals', when: { items: ['mica'] },
    text: 'A sheet mineral that splits into thin, clear, flexible layers. Large sheets of muscovite mica were used as heat-proof windows in stove doors, where they were known as "isinglass."' },
  { id: 'mn_garnet', tab: 'artifacts', title: 'Almandine Garnet', icon: 'garnet', where: 'Geodes; Hollow Minerals', when: { items: ['garnet'] },
    text: 'A deep red iron-aluminum garnet that grows as many-faced crystals in metamorphic rocks.' },

  /* ================================================================ */
  /* F. Flora & Fauna                                                  */
  /* ================================================================ */
  { id: 'fl_ginseng', tab: 'flora', title: 'Wild Ginseng', icon: 'wild_ginseng', where: 'The ridge\'s north slopes', when: { items: ['wild_ginseng'] },
    text: 'American ginseng (Panax quinquefolius), called "sang" in the mountains, grows slowly in cool, shady forests and has been dug and sold since the 1700s, mostly for export to Asia. Overharvesting made it scarce, so states like West Virginia regulate the digging season and require diggers to plant the red berries nearby.' },
  { id: 'fl_chaga', tab: 'flora', title: 'Chaga', icon: 'chaga', where: 'Winter forage', when: { items: ['chaga'] },
    text: 'Chaga (Inonotus obliquus) is a fungus that grows on birch trunks in cold northern and high-mountain forests, forming a black, cracked mass that looks like burnt charcoal. It is traditionally steeped as a tea.' },
  { id: 'fl_comfrey', tab: 'flora', title: 'Comfrey, "Knitbone"', icon: 'knit_salve', where: 'Opa Walter\'s Bone-Knit Salve', when: { items: ['knit_salve'] },
    text: 'Comfrey (Symphytum officinale) came to America with European settlers, and its old names, knitbone and boneset, say what it was used for: poultices and salves on bruises, sprains and slow wounds. It is still used that way on the skin. It is not safe to eat or drink: comfrey contains liver-damaging alkaloids, and in 2001 the U.S. Food and Drug Administration advised against oral comfrey products.' },
  { id: 'fl_beebalm', tab: 'flora', title: 'Bee Balm', icon: 'bee_balm', where: 'The High Bald; Opa Walter', when: { items: ['bee_balm'] },
    text: 'Scarlet bee balm (Monarda didyma) grows in moist eastern woodlands and meadows and is a favourite of hummingbirds. Its leaves make "Oswego tea," named for the Oswego people of New York, and it was drunk by colonists after the Boston Tea Party.' },
  { id: 'fl_turkscap', tab: 'flora', title: 'Turk\'s-Cap Lily', icon: 'turks_cap', where: 'The High Bald', when: { items: ['turks_cap'] },
    text: 'Lilium superbum, a tall native lily of wet meadows and mountain edges, with many nodding orange flowers whose spotted petals curl back like a turban.' },
  { id: 'fl_winterberry', tab: 'flora', title: 'Winterberry', icon: 'winterberry', where: 'Winter forage', when: { items: ['winterberry'] },
    text: 'A native holly (Ilex verticillata) that drops its leaves in fall but keeps bright red berries through the winter, food for birds when little else is.' },
  { id: 'fl_mint', tab: 'flora', title: 'Mountain Mint', icon: 'mountain_mint', where: 'The High Bald; Opa Walter', when: { items: ['mountain_mint'] },
    text: 'Native mints of the genus Pycnanthemum, with silvery leaves that smell strongly of mint when crushed. Pollinators crowd its small flowers in summer.' },
  { id: 'fl_trout', tab: 'flora', title: 'Brook Trout', icon: 'brook_trout', where: 'Creeks', when: { items: ['brook_trout'] },
    text: 'Salvelinus fontinalis is West Virginia\'s state fish and the only trout native to its streams. It needs cold, clean water shaded by forest, so healthy brook trout mean a healthy watershed.' },
  { id: 'fl_gamefish', tab: 'flora', title: 'Bass, Catfish & Muskellunge', icon: 'muskie', where: 'The lake and deep pools', when: { items: ['smallmouth_bass', 'channel_catfish', 'muskie'] },
    text: 'The smallmouth bass, channel catfish and muskellunge (Esox masquinongy) are favourite game fish of Appalachian rivers. The muskie, a long, ambush-hunting predator, is famously hard to catch: "the fish of ten thousand casts."' },
  { id: 'fl_cave', tab: 'flora', title: 'Cave Fish & Crayfish', icon: 'blind_cavefish', where: 'The flooded Old Works', when: { items: ['blind_cavefish', 'cave_crayfish'] },
    text: 'Animals that live their whole lives in caves, called troglobites, often lose their eyes and color and find their way by touch and vibration. West Virginia\'s limestone cave country is home to cave crayfish, amphipods and other blind, pale species found nowhere else.' },
  { id: 'fl_sculpin', tab: 'flora', title: 'Mottled Sculpin', icon: 'mottled_sculpin', where: 'Creek riffles', when: { items: ['mottled_sculpin'] },
    text: 'Cottus bairdii is a big-headed little bottom fish with no swim bladder, so it rests on the stream bed propped on its broad pectoral fins instead of hovering. Males guard the eggs under a flat rock. Sculpins need cold, clean, rocky streams, the same water brook trout do.' },
  { id: 'fl_dace', tab: 'flora', title: 'Blacknose Dace', icon: 'blacknose_dace', where: 'Creeks, by day', when: { items: ['blacknose_dace'] },
    text: 'Rhinichthys atratulus is one of the commonest minnows of small Appalachian streams, a few inches long with a dark stripe running from its snout to its tail. It is hardy and quick, and a staple food for trout, kingfishers and herons.' },
  { id: 'fl_browntrout', tab: 'flora', title: 'Brown Trout', icon: 'brown_trout', where: 'Creeks at dusk or in rain', when: { items: ['brown_trout'] },
    text: 'Salmo trutta is not native to North America: the first eggs came from Germany in 1883, and the fish has since been stocked in cold streams across the country, West Virginia included. Browns are wary and do much of their feeding in low light, at dusk, at night and in stained water after rain.' },
  { id: 'fl_candydarter', tab: 'flora', title: 'Candy Darter', icon: 'candy_darter', where: 'Clear creek riffles, spring and summer', when: { flag: 'fish_candy_darter' },
    text: 'Etheostoma osburni is a small, brilliantly barred darter found only in parts of the Gauley, Greenbrier and New River drainages of West Virginia and Virginia. It was listed as endangered under the U.S. Endangered Species Act in 2018; its worst threats are silted streams and interbreeding with the variegate darter, which people introduced into its rivers. A fish to look at and let go.' },
  { id: 'fl_sunfish', tab: 'flora', title: 'Bluegill & Pumpkinseed', icon: 'pumpkinseed', where: 'The bog lake and canal, by day', when: { items: ['bluegill', 'pumpkinseed'] },
    text: 'Both are sunfish of the genus Lepomis. In spring the males fan out saucer-shaped nests in the shallows, often packed together in colonies, and guard the eggs. The pumpkinseed (L. gibbosus) has a bright red-orange spot on its ear flap and strong throat teeth for crushing snails; the bluegill (L. macrochirus) has a dark flap and a bluish chin, and is many an angler\'s first fish.' },
  { id: 'fl_crappie', tab: 'flora', title: 'Black Crappie', icon: 'black_crappie', where: 'The bog lake at dawn and dusk', when: { items: ['black_crappie'] },
    text: 'Pomoxis nigromaculatus is a speckled, deep-bodied sunfish that schools around sunken brush and feeds most at dawn and dusk. Its thin, papery mouth tears easily, so it is landed gently. Crappie are prized eating fish.' },
  { id: 'fl_rockbass', tab: 'flora', title: 'Rock Bass', icon: 'rock_bass', where: 'The deep pool, day and dusk', when: { items: ['rock_bass'] },
    text: 'Ambloplites rupestris, the "redeye," is a chunky sunfish with ruby-red eyes that lives around boulders and ledges in rivers and clear lakes. It bites readily and fights hard for its size.' },
  { id: 'fl_walleye', tab: 'flora', title: 'Walleye', icon: 'walleye', where: 'The deep pool at night, or in fog or rain', when: { items: ['walleye'] },
    text: 'Sander vitreus is the largest member of the perch family in North America. A reflective layer behind its retina, the tapetum lucidum, makes its eyes shine and lets it see in dim water, so walleye feed most at night, at dusk and in murky or windy weather. It is found in larger West Virginia rivers and reservoirs.' },
  { id: 'fl_gar', tab: 'flora', title: 'Longnose Gar', icon: 'longnose_gar', where: 'The deep pool at summer dusk', when: { items: ['longnose_gar'] },
    text: 'Lepisosteus osseus belongs to an old lineage of fishes whose relatives go back to the age of the dinosaurs. It is armored in hard, diamond-shaped ganoid scales, and it can gulp air at the surface into a lung-like swim bladder, which lets it live in warm, stale water. Its eggs are poisonous to people. It lives in the Ohio River system, West Virginia\'s rivers included.' },
  { id: 'fl_croaker', tab: 'flora', title: 'Atlantic Croaker', icon: 'atlantic_croaker', where: 'Tidewater marsh and bay, by day (Rail Pass)', when: { items: ['atlantic_croaker'] },
    text: 'Micropogonias undulatus is a member of the drum family, named for the croaking it makes by drumming muscles against its swim bladder. It summers in the Chesapeake in big numbers and has long been one of the bay\'s most-caught fish.' },
  { id: 'fl_flounder', tab: 'flora', title: 'Summer Flounder', icon: 'summer_flounder', where: 'Bay sandy flats, day and dusk (Rail Pass)', when: { items: ['summer_flounder'] },
    text: 'Paralichthys dentatus, the fluke, starts life swimming upright like any other fish; as it grows, one eye travels over the top of its head until both are on the left side, and it settles flat on the bottom. It buries itself in sand, shifts its colour to match, and ambushes small fish.' },
  { id: 'fl_weakfish', tab: 'flora', title: 'Weakfish', icon: 'weakfish', where: 'The bay at dawn and dusk (Rail Pass)', when: { items: ['weakfish'] },
    text: 'Cynoscion regalis, also called gray trout or sea trout, is named for its soft mouth, which hooks tear out of easily, not for any weakness in the fight. Another drum, it hunts at dawn and dusk. It is Delaware\'s state fish.' },
  { id: 'fl_bluefish', tab: 'flora', title: 'Bluefish', icon: 'bluefish', where: 'Open bay water (Rail Pass)', when: { items: ['bluefish'] },
    text: 'Pomatomus saltatrix travels in schools that drive baitfish to the surface in a frothing "blitz," with gulls diving overhead. Its teeth are sharp enough to cut a line or a careless finger. Bluefish come into the Chesapeake through the summer.' },
  { id: 'fl_reddrum', tab: 'flora', title: 'Red Drum', icon: 'red_drum', where: 'Deep bay channels at dusk and night (Rail Pass)', when: { items: ['red_drum'] },
    text: 'Sciaenops ocellatus, the channel bass, is copper-red with one or more black spots near the tail, which may fool predators into striking the wrong end. Like its cousins it drums, loudly enough to be heard from a boat. It is North Carolina\'s state saltwater fish.' },
  { id: 'fl_cobia', tab: 'flora', title: 'Cobia', icon: 'cobia', where: 'The deepest outer bay, by buoys (Rail Pass)', when: { items: ['cobia'] },
    text: 'Rachycentron canadum is the only living member of its family: long and dark, with a flat head, it can be mistaken for a small shark. Cobia are curious and drawn to anything floating or standing in the water, such as buoys, pilings, rays and sea turtles. They come into the lower Chesapeake in summer, where they are a famous trophy fish.' },
  /* ================================================================ */
  /* The Ranger's Rail Pass: the High Barrens                          */
  /* ================================================================ */
  L('wolpertinger', 'Wolpertinger', 'The High Barrens heath, at dusk',
    'A creature of Bavarian joking more than belief: taxidermists in southern Germany have long sewn hares and squirrels to antlers, wings and fangs and sold them to taverns and tourists, and the German hunting and fishing museum in Munich displays a case of them. Sending a newcomer out to hunt one is a prank, like the American snipe hunt. It belongs to the same family of made-up horned beasts as the jackalope and the Swedish skvader.'),
  L('elwetritsch', 'Elwetritsch', 'The High Barrens, on foggy nights',
    'A bird-like creature of the Palatinate (Pfalz) in southwest Germany, usually drawn today as a plump hen-goose with small antlers and scales. It is best known through the Elwetritsche hunt, a joke on visitors, who are left in the dark woods with a sack and a lantern while the locals "drive" the birds toward them. Neustadt an der Weinstrasse has a fountain of bronze Elwetritsche.'),
  L('moosleute', 'The Moss Folk', 'The spruce on the High Barrens',
    'Moosleute (a woman is a Moosweibchen or Holzweibel) are small, grey, moss-covered wood people of central German forest lore, from Thuringia, Franconia and Saxony to the Bohemian border, and the Brothers Grimm collected stories of them. They are hunted by the Wild Hunt; in some tellings woodcutters carved three crosses into felled stumps to give them sanctuary. Stories differ on the details, as folk tales do.'),
  L('tatzelwurm', 'Tatzelwurm', 'The Crags, on warm days',
    'The "worm with paws" (also Stollenwurm) of Alpine Austria, Bavaria and Switzerland: a stubby, lizard-like animal with a cat-like face and short front legs, said to hiss, to be venomous and to hide in crevices. Mountain people reported it for centuries, and a 1934 photograph published in Switzerland caused a sensation, but no specimen has ever been found and the photograph is widely doubted. Glimpses of large lizards or otters have been suggested.'),
  L('bergmonch', 'Bergmoench (the Mountain Monk)', 'The old prospect adit in the Crags, at night',
    'A mining spirit of central Germany, above all the Harz and the Ore Mountains of Saxony: a giant ghost in a monk\'s habit with a miner\'s lamp. In the miners\' tales he rewards honest, hard-working miners, sometimes with a lamp whose oil never runs out, and punishes those who curse, steal or mock him. He belongs to the same underground folklore as the kobolds of the mines.'),
  L('nachtkrapp', 'Nachtkrapp', 'The plateau and Crags, after dark',
    'The "night raven" of southern Germany and Austria, a bogeyman used to send children to bed: a huge raven that carries off children still awake at night. In some versions merely seeing it, or the holes where its eyes should be, brings illness. Like most bogeymen it lives in parents\' warnings rather than in sightings.'),
  { id: 'lm_helvetia', tab: 'landmarks', title: 'Helvetia, West Virginia', icon: 'rail_ticket', where: 'The village at the end of the line (Rail Pass)', when: { visit: 'BARRENS_VILLAGE' },
    text: 'A tiny mountain village in Randolph County, settled from 1869 by Swiss and German immigrants who climbed in from the Buckhannon valley. Helvetia is still known for its Swiss cheese-making tradition, a community hall where it holds dances and its winter Fasnacht, and a restaurant called the Hutte. The game\'s High Barrens village is modeled on it but is not it.' },
  { id: 'tr_maibaum', tab: 'traditions', title: 'The Maibaum (Maypole)', where: 'The green in the High Barrens village (Rail Pass)', when: { visit: 'BARRENS_VILLAGE' },
    text: 'A tall tree, stripped and often painted in a spiral, raised in the village square on May Day, with a wreath near the top and boards up the sides showing the village\'s trades. It is mostly a Bavarian and Austrian custom; Swiss villages keep other spring customs of their own. In Bavaria the young men of neighbouring villages traditionally try to steal each other\'s Maibaum before it goes up, so it is guarded through the night, and a stolen one is ransomed back with beer and a meal. The game\'s village borrowed the custom.' },
  { id: 'lm_alpinehouses', tab: 'landmarks', title: 'Chalets, Half-Timbering & Painted Walls', where: 'The High Barrens village (Rail Pass)', when: { visit: 'BARRENS_VILLAGE' },
    text: 'Three ways of building from the German-speaking Alps and their foothills. The Swiss chalet: a stone ground floor, a storey of interlocked horizontal logs, and a wide, low roof whose shingles were once held down with stones against the wind. Half-timbering (Fachwerk): a frame of heavy timbers with braces, filled in with plaster. And Lueftlmalerei: paintings on the outside walls of houses in Upper Bavaria and the Tyrol, from saints and scenes to painted window surrounds. Hay was dried on racks of poles (in German, Heinzen) where the mountain ground was too wet to cure it.' },
  { id: 'fd_enzian', tab: 'food', title: 'Gentian Schnapps (Enzian)', icon: 'alpine_gentian', where: 'A hidden hut on the High Barrens (Rail Pass)', when: { flag: 'rail_still' },
    text: 'A clear, bitter spirit distilled in Bavaria, Austria and Switzerland from the roots of the yellow gentian (Gentiana lutea), dug from high meadows; the same root flavours many bitters and aperitifs. Yellow gentian is a plant of the European mountains, not the Alleghenies, and the game\'s moonshiner, distilling during West Virginia\'s dry years (statewide prohibition from 1914), is an invention.' },
  { id: 'fl_dollysods', tab: 'flora', title: 'Dolly Sods & the Allegheny Plateau', icon: 'wild_blueberry', where: 'The High Barrens plateau (Rail Pass)', when: { visit: 'BARRENS_PLATEAU' },
    text: 'A high, windswept plateau in the Monongahela National Forest, at around 4,000 feet. Logging and fire in the early 1900s stripped the old spruce forest and its soil, and the heath, sphagnum bogs and blueberry barrens that grew back look more like Canada than West Virginia. The name comes from the Dahle family, who grazed sheep on the open "sods." Red spruce along the edge grow branches on the downwind side only, bent like flags by the westerly wind. The game\'s High Barrens is modeled on it.' },
  { id: 'fl_goldentrout', tab: 'flora', title: 'The West Virginia Golden Trout', icon: 'golden_trout', where: 'The High Barrens brook (Rail Pass)', when: { items: ['golden_trout'] },
    text: 'A golden-yellow color form of the rainbow trout, bred at a West Virginia state hatchery in the 1960s from a single unusually colored fish, and stocked in the state\'s streams for the state\'s centennial era. It is a rainbow trout, not a separate species. Brook trout, the state fish, are actually chars, like the alpine char of the European mountains.' },

  /* ================================================================ */
  /* The Ranger's Rail Pass: Tidewater                                 */
  /* ================================================================ */
  L('gloucester_serpent', 'The Gloucester Sea Serpent (1817)', 'Tidewater: the deep water and the shoals',
    'In August 1817 many people in Gloucester, Massachusetts, reported a dark sea serpent in and around the harbor over several days. The Linnaean Society of New England took sworn statements describing a creature very roughly fifty to a hundred feet long, its back in a row of humps, moving with vertical undulations. The society then declared a deformed black snake found nearby to be its young (Scoliophis atlanticus), which proved to be an ordinary snake. The sightings themselves have never been explained.'),
  L('phantom_schooner', 'Phantom Ships', 'Tidewater: the deep water, on foul nights',
    'Ghost-ship legends run along the whole Atlantic coast: the Flying Dutchman of sailors\' lore, and the Palatine Light off Block Island, Rhode Island, said to be a burning ship returning from a wreck of 1738. Watermen everywhere tell of lights and boats that should not be there. The game\'s Hooper Strait phantom is its own invention built from those traditions; we have not found a documented legend by that name.'),
  L('tide_mermaid', 'Mermaids of the Colonial Coast', 'Tidewater: the sandbars, at dusk',
    'Sea-maiden lore came across the Atlantic with European sailors, and colonial writers repeated it. A 1614 mermaid sighting is widely attributed to Captain John Smith, though the quoted account is hard to trace to his own writings. Most real "mermaid" reports are thought to have been manatees, dugongs or seals. There is no single, documented Chesapeake mermaid legend.'),
  L('teach_light', "Teach's Light & Blackbeard", 'Tidewater: over the marsh and the shoals, at night',
    'Edward Teach (Blackbeard) was killed at Ocracoke Inlet, North Carolina, on 22 November 1718 by a party under Lieutenant Robert Maynard of the Royal Navy, and his head was hung from Maynard\'s bowsprit. Outer Banks folklore says his headless body swam around the sloop before it sank, and that "Teach\'s Light" over the water is him still searching. Stories of Outer Banks "wreckers" luring ships with lanterns are popular, but historians find little evidence for them.'),
  L('selkie', 'Selkies, the Seal-Folk', 'Tidewater: the outer bars, under a full moon',
    'Selkies come from the folklore of Orkney, Shetland, the Faroe Islands, Ireland and Scotland: seals that come ashore, shed their skins and walk as people. The best-known tale is of a man who hides a selkie woman\'s skin so she must stay as his wife, until she finds it and returns to the sea. The game imagines the stories crossing the ocean with Scots-Irish fishing families; that part is our invention.'),
  { id: 'lm_coalpiers', tab: 'landmarks', title: 'The C&O Coal Piers at Newport News', icon: 'kit_skiff', where: 'Tidewater (Rail Pass)', when: { visit: 'TIDEWATER_VILLAGE' },
    text: 'In the 1880s Collis Huntington pushed the Chesapeake & Ohio Railway east to Newport News, Virginia, on Hampton Roads, and built the town\'s shipyard and its great coal piers. For the next century West Virginia coal rode the C&O down from the mountains to be poured into colliers bound for the Northeast and the world. The game\'s Tidewater village is inspired by that waterfront and by the Chesapeake\'s oyster towns, not modeled on one real place.' },
  { id: 'lm_chessie', tab: 'landmarks', title: 'Chessie, the C&O Kitten', icon: 'honorary_pass', where: 'The keeper\'s calendar at Tidewater Point Light', when: { flag: 'tide_part1' },
    text: 'In 1933 the Chesapeake & Ohio advertised its air-conditioned sleeping cars with an etching of a kitten asleep under a blanket, by the Austrian artist Guido Gruenewald, and the slogan "Sleep like a kitten." The kitten was named Chessie and became the railroad\'s mascot for decades, on calendars, posters and timetables, and the C&O later gave her name to the Chessie System.' },
  { id: 'fd_oysters', tab: 'food', title: 'Chesapeake Oysters & Tonging', icon: 'eastern_oyster', where: 'Tidewater oyster beds (Rail Pass)', when: { items: ['eastern_oyster'] },
    text: 'The Eastern oyster (Crassostrea virginica) built reefs across the Chesapeake, and in the late 1800s the bay was one of the world\'s great oyster grounds. Watermen worked the shallows with hand tongs, two long wooden shafts with rakes at the ends, while sail-powered skipjacks dredged deeper water (Maryland\'s skipjacks were among the last working sailboats in North America). Overharvest, disease and silt cut the harvest to a sliver of its peak, and oyster restoration is a major effort on the bay today.' },
  { id: 'fl_saltmarsh', tab: 'flora', title: 'Salt Marsh, Glasswort & Blue Crabs', icon: 'blue_crab', where: 'The Tidewater salt marsh (Rail Pass)', when: { visit: 'TIDEWATER_MARSH' },
    text: 'Chesapeake salt marshes are meadows of cordgrass (Spartina) cut by tidal creeks, flooded and drained twice a day. Glasswort (Salicornia), the salty "sea bean," grows in the high marsh. The marshes are nursery ground for the blue crab, Callinectes sapidus, the "beautiful swimmer," and for striped bass, the rockfish, which spawn in the bay\'s rivers. The oyster toadfish lives among the shells and hums to attract a mate.' },
  /* ================================================================ */
  /* The Ranger's Rail Pass: Cinderbank in the Gorge                   */
  /* ================================================================ */
  L('tailypo', 'Tailypo', 'Cinderbank: the gorge, after dark',
    'An Appalachian fireside tale told in many versions, especially in eastern Kentucky and Tennessee. A hungry hunter in the deep woods cuts the tail from a strange creature and eats it; that night a voice returns to the cabin: "Tailypo, tailypo, all I want is my tailypo." The story is folklore, not a wildlife report, and its tellings differ from family to family. The creature in the game is our own imagining of the thing behind the voice.'),
  L('tommyknocker', 'Tommyknockers', 'Cinderbank: around the old tipple at night',
    'Knockers are Cornish mining spirits, heard tapping in the tin and copper mines of Cornwall. Cornish miners carried the stories to American mining towns in the nineteenth century; some said the knockings warned of a cave-in, others that the knockers teased or stole from miners who cursed. Evidence for a distinct knocker tradition in West Virginia coal camps is thin, mostly anecdotes and local retellings. The game leans on that wider Cornish-American lore and places the knockers at Cinderbank\'s tipple as its own story.'),
  L('rawhead_bloodybones', 'Rawhead and Bloody Bones', 'Cinderbank: the gorge pools, at night',
    'A bogeyman tale known in Britain and in parts of Appalachia, used to keep children from pools, wells and quarries. In some versions Rawhead is a goblin; in others it is the bones of a murdered person pulled from a bog. The story has many forms and no single agreed appearance. The hunched figure in the game is our own composite of those old bogey-tale pieces.'),
  L('hidebehind', 'The Hidebehind', 'Cinderbank: the hemlock gorge',
    'A "fearsome critter" of northern lumber-camp tall tales, best known from early twentieth-century lumberjack story collections of the upper Midwest and Pacific Northwest. So thin that it could hide behind a sapling, it was said to follow lone woodsmen and grab them when they strayed from camp. It is a tall tale with a practical warning in it. Cinderbank was a railroad and coal town, so putting the Hidebehind in its gorge is the game\'s own transplant.'),
  { id: 'lm_cinderbank', tab: 'landmarks', title: 'Thurmond, WV & the New River Gorge', icon: 'gorge_spike', where: 'Cinderbank (Rail Pass Stop 3)', when: { visit: 'GHOST_VILLAGE' },
    text: 'Thurmond, West Virginia, grew in the 1870s at a crossing of the New River and became a busy Chesapeake & Ohio railway town: coal from the surrounding mines passed through its tipple and yards, and the railroad built a grand depot and hotel while the town stayed small. As the coal trade changed, the town emptied, and today it is a district of the New River Gorge National Park and Preserve with many of its old buildings standing. Cinderbank is not Thurmond: it is the game\'s own composite of New River Gorge coal-and-rail towns, placed in a different hollow.' },
  { id: 'fl_gorge', tab: 'flora', title: 'Ramps, Pawpaws & Black Walnuts', icon: 'gorge_ramp', where: 'Cinderbank and the High Barrens in winter', when: { items: ['gorge_ramp', 'gorge_pawpaw', 'gorge_walnut', 'gorge_serviceberry', 'wintergreen_berry'] },
    text: 'The gorge country grows the same mountain larder as the rest of the Appalachians: wild ramps (Allium tricoccum) in shady spring coves, pawpaws (Asimina triloba) along the river bottoms, serviceberries (Amelanchier) ripening in June, and black walnuts (Juglans nigra) staining every hand that gathers them. Wintergreen (Gaultheria procumbens) keeps its glossy leaves and red berries through the cold and tastes of root beer. Harvest what you use, leave the roots and the patch to recover.' },
];

export const ENC_BY_ID: Record<string, EncEntry> = Object.fromEntries(ENCYCLOPEDIA.map((e) => [e.id, e]));
