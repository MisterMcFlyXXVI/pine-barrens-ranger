/**
 * The Ranger's Rail Pass: what lives, grows and swims at each stop, plus the
 * regional kit, the souvenirs that come home, and the lore. Release 1 is the
 * High Barrens (Opa Walter's mountains): six creatures from real German and
 * Alpine folklore, logged in their own Regional Dex, separate from the 37 of
 * the Holler Dex and from the museum.
 *
 * Keep the legends honest (same rule as lore.ts): say where a story comes from,
 * and say when the evidence is a joke, a souvenir or a doubtful photograph.
 */
import type { CryptidDef } from './cryptids';
import type { ItemDef } from './items';

/* ------------------------------------------------------------------ */
/* Creatures                                                           */
/* ------------------------------------------------------------------ */

export const REGIONAL: readonly CryptidDef[] = [
  {
    id: 'wolpertinger', num: 1, name: 'Wolpertinger', tier: 1, maps: ['BARRENS_PLATEAU'], zones: ['heath'], times: ['DUSK', 'NIGHT'], weather: 'ANY',
    lures: ['wild_clover', 'wild_blueberry'], stances: ['SHY', 'CURIOUS'], temperament: 'skittish', traits: ['alpine', 'flashSpook'],
    drop: { id: 'wolpertinger_tuft', name: 'Wolpertinger Tuft', desc: 'A wisp of hare fur with a single tiny wing feather tangled in it.', price: 45 },
    look: 'A hare with a roe deer\'s little antlers, a pair of pheasant wings folded on its back and two buck teeth like fangs.',
    notes: 'Skittish: an early Flash Photo sends it bolting. It cannot resist an Alphorn Call drifting over the heath at dusk.',
  },
  {
    id: 'elwetritsch', num: 2, name: 'Elwetritsch', tier: 2, maps: ['BARRENS_PLATEAU'], times: ['NIGHT', 'WITCHING'], weather: ['CLEAR', 'FOG'],
    lures: ['sweet_corn', 'wild_blueberry'], stances: ['SHY', 'CURIOUS'], temperament: 'skittish', traits: ['alpine', 'lanternMesmer'],
    drop: { id: 'elwetritsch_feather', name: 'Elwetritsch Feather', desc: 'A speckled hen\'s feather that ends in something like a scale.', price: 60 },
    look: 'A plump, long-necked bird like a hen crossed with a goose, with a short pair of antlers and scales down its legs.',
    notes: 'Mesmerized by a Dim Lantern, exactly as the old hunts promise. It answers the Alphorn Call too.',
  },
  {
    id: 'moosleute', num: 3, name: 'Moosweibchen', tier: 2, maps: ['BARRENS_PLATEAU'], zones: ['spruce'], times: ['DAY', 'DUSK'], weather: ['FOG', 'RAIN', 'CLEAR'],
    lures: ['sphagnum_peat', 'wild_honeycomb'], stances: ['SHY', 'CURIOUS'], temperament: 'skittish', startStartle: 20, traits: ['alpine', 'slowStartle', 'stillness'],
    drop: { id: 'moss_thread', name: 'Moss-Spun Thread', desc: 'A skein of grey thread spun from beard moss. It smells of rain.', price: 70 },
    look: 'A woman no taller than your knee, grey as lichen and furred all over with moss, a spindle in her hand.',
    notes: 'One of the Moss Folk. Hold your breath and keep still, then raise the lantern. The Alphorn Call reassures her.',
  },
  {
    id: 'tatzelwurm', num: 4, name: 'Tatzelwurm', tier: 3, maps: ['BARRENS_CRAGS'], zones: ['fins'], times: ['DAY', 'DUSK'], weather: 'ANY',
    lures: ['smoked_venison', 'alpine_char'], stances: ['AGITATED', 'PRIDEFUL'], temperament: 'territorial', traits: ['alpine', 'proud'],
    drop: { id: 'tatzelwurm_scale', name: 'Tatzelwurm Scale', desc: 'A grey-green scale as big as a thumbnail, rough as sandstone.', price: 110 },
    look: 'A thick, lizard-like body as long as a man is tall, a cat\'s round face, and only two stubby front legs ("Tatze": a paw).',
    notes: 'Proud and quick to hiss. Stand your ground with a bell or the dish; cowering lowers its opinion of you.',
  },
  {
    id: 'bergmonch', num: 5, name: 'Bergmoench', tier: 3, maps: ['BARRENS_CRAGS'], zones: ['adit'], times: ['NIGHT', 'WITCHING'], weather: 'ANY',
    lures: ['coal_lump', 'mineral_salt'], stances: ['SPECTRAL', 'PRIDEFUL'], temperament: 'spectral', traits: ['stillness', 'loudSpook'],
    drop: { id: 'bergmonch_wick', name: 'Bergmoench\'s Lamp Wick', desc: 'A cotton wick, black at one end, that never quite stops smelling of tallow.', price: 120 },
    look: 'A monk taller than a door in a hooded grey habit, carrying a miner\'s lamp that burns without smoke.',
    notes: 'The miners\' mountain spirit. Loud gear offends him. Stand still, hold your breath, then show your lantern.',
  },
  {
    id: 'nachtkrapp', num: 6, name: 'Nachtkrapp', tier: 3, maps: ['BARRENS_CRAGS', 'BARRENS_PLATEAU'], times: ['NIGHT', 'WITCHING'], weather: 'ANY',
    lures: ['smoked_fish', 'raw_venison'], stances: ['SPECTRAL', 'AGITATED'], temperament: 'predator', traits: ['flashImmune', 'bellWeak'],
    drop: { id: 'nachtkrapp_feather', name: 'Nachtkrapp Feather', desc: 'A raven\'s primary as long as your forearm, blacker than the inside of a pocket.', price: 120 },
    look: 'A raven the size of a man, with no eyes you can find, only holes, and wings that blot out stars.',
    notes: 'The flash passes through it. It flinches from a bell or the Static Radio. It does not like being looked at for long.',
  },
];

export const REGIONAL_BY_ID: Readonly<Record<string, CryptidDef>> = Object.fromEntries(REGIONAL.map((c) => [c.id, c]));
export const isRegional = (id: string): boolean => !!REGIONAL_BY_ID[id];

/** The legend (shown at 2 stars) and what the Barrens says about it (3 stars). */
export const REGIONAL_LORE: Readonly<Record<string, { legend: string; local: string }>> = {
  wolpertinger: {
    legend: 'A Bavarian joke with antlers. Taxidermists in southern Germany have sewn hares, squirrels and martens to antlers, wings and fangs for well over a century and sold them to tavern walls and tourists; the German hunting museum in Munich keeps a case of them. The "hunt" is a prank on newcomers, like a snipe hunt, and one old line says only a pretty young woman in the right company, under a full moon, will ever see one. Cousin to the American jackalope and the Swedish skvader.',
    local: 'There has been one on the wall of the Hutte since 1904, sewn by a Bernese uncle with more patience than sense. The village children say the live ones come out on the heath when somebody blows the alphorn at dusk, and the grown-ups let them say it. Up here, it turns out, the children are right.',
  },
  elwetritsch: {
    legend: 'From the Palatinate (the Pfalz) in southwest Germany: a shy, hen-like bird of the vineyards and woods, drawn in modern times with antlers and scales. It is best known for the Elwetritsche hunt, a joke played on visitors, who are left holding a sack and a lantern in the dark woods while the locals "drive the birds" toward them and go home to the tavern. Neustadt an der Weinstrasse has a fountain full of bronze ones.',
    local: 'Some Pfaelzer came up the mountain with the Swiss, and the hunt came with them. The Hutte still sends greenhorns out with a gunny sack. What nobody tells the greenhorns is that on the right foggy night the lantern actually works.',
  },
  moosleute: {
    legend: 'The Moss Folk (Moosleute; a woman is a Moosweibchen or Holzweibel) are small, grey, moss-covered wood people of central German forest lore, from Thuringia, Franconia and Saxony to the Bohemian border, gathered in the Brothers Grimm\'s German Legends among other places. They were hunted by the Wild Hunt, and in some tellings woodcutters carved three crosses into a felled stump so the moss women could shelter there. They could be generous with those who were kind and are said in some stories to have been offended by bread baked with caraway.',
    local: 'Walter\'s mother left a heel of bread (no caraway) on a spruce stump every autumn of her life, and Walter still does. The cut stumps along the Sods trail with three little crosses in them are not the CCC\'s work.',
  },
  tatzelwurm: {
    legend: 'The "worm with paws" (also Stollenwurm, the tunnel worm) of the Alps of Austria, Bavaria and Switzerland: a stubby, lizard-like creature with a cat\'s face and only two short front legs, said to hiss, to be venomous, and to live in crevices and old mine shafts. Mountain people reported it for centuries, and a 1934 photograph published in Switzerland caused a stir, but no specimen has ever turned up and the photograph is widely doubted. Some naturalists suspect glimpses of large lizards, otters or nothing at all.',
    local: 'Josef Meissgeier wrote in his 1913 field book that he saw one sunning on the Chimney Fin "with a face like Tante Grete\'s cat." Walter thinks his uncle was having a joke at the survey crew\'s expense. Walter has never been sure.',
  },
  bergmonch: {
    legend: 'The Mountain Monk of the mining country of central Germany, above all the Harz and the Ore Mountains of Saxony: a giant ghost in a monk\'s habit, carrying a miner\'s lamp, who haunts the workings. In the old miners\' tales he rewards the honest and hard-working (filling an empty lamp with oil that never runs out) and punishes those who curse, steal or mock him. He belongs to the same underground lore as the miners\' kobolds.',
    local: 'Josef worked German mines before he came to America and wrote that "the Monk keeps the mountain\'s quiet." The ledger in No. 3 says the same thing about Pine Holler\'s mountain in other words. Walter reads both and says only, "Ja. He would."',
  },
  nachtkrapp: {
    legend: 'The night raven of southern Germany and Austria (Swabia, Bavaria, Tyrol): a huge raven-like bird used to frighten children into bed. In the warnings it carries off children who are still awake after dark, and in some tellings even seeing its wings, or the holes where its eyes should be, brings sickness. Like many bogeymen it is a parent\'s story more than a sighting, and it shares its name with ordinary ravens ("Krapp" is an old word for a raven or crow).',
    local: 'Liesl\'s mother used it on Liesl, and Liesl used it on Matthias, who says it worked. On the crags at night the ravens of the Eyrie go quiet before something bigger passes over. Walter will not stay out past dark up there, and he is not a man who scares.',
  },
};

/* ------------------------------------------------------------------ */
/* Regional forage & fish (live only in the Herbalist's Satchel)       */
/* ------------------------------------------------------------------ */

export const REGIONAL_ITEMS: readonly ItemDef[] = [
  { id: 'wild_blueberry', name: 'Wild Mountain Blueberry', kind: 'forage', price: 18, stack: 99, edible: 6, desc: 'Lowbush blueberries from the heath of the High Barrens, small and dark and sweet. The Kaeserei pays for them by the pint.' },
  { id: 'sphagnum_peat', name: 'Sphagnum Peat', kind: 'forage', price: 14, stack: 99, desc: 'A wet fistful of peat moss from the Sods bogs. Holds twenty times its weight in water; the Moss Folk sleep in it.' },
  { id: 'edelweiss_sprig', name: 'Edelweiss Sprig', kind: 'forage', price: 60, stack: 99, desc: 'Not native here at all: the Swiss families planted it on Bald Knob from seed they carried in 1869, and it went half-wild in the rocks.' },
  { id: 'alpine_gentian', name: 'Alpine Gentian', kind: 'forage', price: 40, stack: 99, desc: 'Deep blue bottle gentian from the high meadows. The settlers called it Enzian and made bitters of the root.' },
  { id: 'golden_trout', name: 'Golden Trout', kind: 'forage', price: 55, stack: 99, desc: 'A butter-yellow rainbow trout: the West Virginia golden, bred from one golden fingerling at the Petersburg hatchery in 1963. A few run wild up here.' },
  { id: 'alpine_char', name: 'Alpine Char', kind: 'forage', price: 70, stack: 99, desc: 'What the old Swiss called the deep-pool brook trout: Saibling, alpine char. They weren\'t wrong; a brook trout is a char.' },
];
export const REGIONAL_ITEM_IDS: ReadonlySet<string> = new Set(REGIONAL_ITEMS.map((i) => i.id));

/** What the Kaeserei pays (the satchel's leftovers convert at this rate on the train home, less a little). */
export const SHOP_RATE = 1;
export const LEFTOVER_RATE = 0.8;

/* ------------------------------------------------------------------ */
/* The regional kit (handed out at the platform, handed back on the way home) */
/* ------------------------------------------------------------------ */

export interface KitDef { id: string; name: string; desc: string }
export const BARRENS_KIT: readonly KitDef[] = [
  { id: 'kit_crampons', name: 'Alpine Crampons', desc: 'Steel spikes that strap to your boots. No slipping on wet rock or scree, and rope pitches and ledges cost half the energy.' },
  { id: 'kit_cape', name: 'Heavy Wool Loden Cape', desc: 'Felted loden, oiled against the weather. Keeps the plateau wind from draining your energy.' },
  { id: 'kit_alphorn', name: 'Carved Alphorn Call', desc: 'A short spruce alphorn, bound in birch bark. Blow it (from the kit tray) to draw shy alpine creatures out, or use it as an encounter signal.' },
  { id: 'kit_satchel', name: 'Herbalist\'s Specimen Satchel', desc: 'Walter\'s old satchel. Everything you pick or catch up here goes in it, not your bag. Sell it at the Kaeserei; what\'s left is bought off you on the train home.' },
];

/* ------------------------------------------------------------------ */
/* Souvenirs that come home                                            */
/* ------------------------------------------------------------------ */

export const RAIL_ITEMS: readonly ItemDef[] = [
  { id: 'plumb_bob', name: 'Uncle Josef\'s Brass Plumb-Bob', kind: 'keepsake', price: 0, stack: 1, desc: 'A heavy brass plumb-bob on a waxed line, "J.M." stamped in the cap. It hung from Josef Meissgeier\'s tripod in 1913 and from his cairn ever since. It always points straight down, Walter says, which is more than most people.' },
  { id: 'field_potato', name: 'Pendleton Potatoes', kind: 'material', price: 8, stack: 99, desc: 'A peck of waxy potatoes from over the mountain in Pendleton County. Roesti wants them grated raw.' },
  { id: 'dried_blueberries', name: 'Dried Barrens Blueberries', kind: 'material', price: 15, stack: 99, desc: 'Sun-dried wild blueberries from the High Barrens. Omi Liesl keeps a jar once you\'ve been up there.' },
  { id: 'rosti_egg', name: 'Helvetia Roesti & Fried Egg', kind: 'food', price: 60, stack: 20, edible: 60, buff: 'haul', desc: '+60 energy. A golden potato cake fried in a black skillet, an egg on top. Long Haul: tools cost less energy today.' },
  { id: 'blueberry_kuchen', name: 'Spiced Blueberry Kuchen', kind: 'food', price: 70, stack: 20, edible: 45, buff: 'lucky', desc: '+45 energy. Yeasted cake under a blanket of blueberries and cinnamon crumb. Lucky: rare finds come easier today.' },
];

/** Stove recipes (Holler ingredients) taught on the first trip home. */
export const RAIL_RECIPE_IDS = ['c_rosti', 'c_kuchen'] as const;
