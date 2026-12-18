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
import { TIDE_FISH_ITEMS } from './fish';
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
  /* ---- Stop 2: Tidewater (C1-C5) ---- */
  {
    id: 'gloucester_serpent', num: 1, name: 'Gloucester Sea Serpent', tier: 3, maps: ['TIDEWATER_BAY'], zones: ['deep', 'shoal'], times: ['DAY', 'DUSK'], weather: ['CLEAR', 'FOG'],
    lures: ['striped_bass', 'smoked_fish'], stances: ['CURIOUS', 'PRIDEFUL'], temperament: 'neutral', traits: ['coastal', 'surfacing'],
    drop: { id: 'serpent_scale', name: 'Sea Serpent Scale', desc: 'A dark, hand-sized scale with growth rings like a tree\'s, cold as the bottom of the bay.', price: 120 },
    look: 'A long, dark serpent, its back rising out of the water in a row of humps like a string of barrels, moving by bending up and down.',
    notes: 'It surfaces every other turn: keep still while it is under, photograph it when it is up. It answers the foghorn.',
  },
  {
    id: 'phantom_schooner', num: 2, name: 'Hooper Strait Phantom', tier: 3, maps: ['TIDEWATER_BAY'], zones: ['deep'], times: ['NIGHT', 'WITCHING'], weather: ['FOG', 'RAIN', 'STORM'],
    lures: ['lantern_fuel'], stances: ['SPECTRAL', 'SHY'], temperament: 'spectral', traits: ['coastal', 'foodImmune', 'flashImmune'],
    drop: { id: 'phantom_lamp', name: 'Phantom Running Light', desc: 'A ship\'s green starboard lamp, salt-crusted, that glows faintly with nothing inside it.', price: 130 },
    look: 'A two-masted bay schooner, every line of her rigging glowing pale green, sailing silently against the wind.',
    notes: 'Food means nothing to it and the flash goes straight through. Answer it with the foghorn, the way a bell buoy answers a ship in fog.',
  },
  {
    id: 'tide_mermaid', num: 3, name: 'Tidewater Mermaid', tier: 2, maps: ['TIDEWATER_BAY'], zones: ['sandbar'], times: ['DUSK'], weather: 'ANY',
    lures: ['sea_glass', 'eastern_oyster'], stances: ['SHY', 'CURIOUS'], temperament: 'skittish', traits: ['coastal', 'flashSpook', 'mimicLove'],
    drop: { id: 'mermaid_comb', name: 'Bone Comb', desc: 'A small comb of whale bone, worn smooth, with three teeth missing. Salt in every groove.', price: 90 },
    look: 'A woman on the sandbar with a fish\'s tail, combing salt-tangled hair the colour of eelgrass, watching the sun go down.',
    notes: 'Skittish: an early flash and she is gone in a slap of tail. She likes a Mimic Call and anything that shines.',
  },
  {
    id: 'teach_light', num: 4, name: "Teach's Light", tier: 3, maps: ['TIDEWATER_MARSH', 'TIDEWATER_BAY'], times: ['NIGHT', 'WITCHING'], weather: ['CLEAR', 'FOG'],
    lures: ['lantern_fuel', 'wisp_oil'], stances: ['SPECTRAL', 'AGITATED'], temperament: 'spectral', traits: ['lanternMesmer', 'phaseOut'],
    drop: { id: 'teach_ember', name: 'Masthead Ember', desc: 'A coal from a lantern that went out three hundred years ago and is somehow still warm.', price: 120 },
    look: 'A single lantern swinging at masthead height over the shoals, with no mast and no ship under it, drifting against the tide.',
    notes: 'Mesmerized by a Dim Lantern, light to light. Like the wisps of the Holler, it can slip out of the frame: be quick.',
  },
  {
    id: 'selkie', num: 5, name: 'Selkie of the Outer Shoals', tier: 3, maps: ['TIDEWATER_BAY'], zones: ['sandbar', 'shoal'], times: ['NIGHT'], weather: 'ANY', fullMoon: true,
    lures: ['blue_crab', 'striped_bass'], stances: ['SHY', 'SPECTRAL'], temperament: 'skittish', startStartle: 15, traits: ['coastal', 'stillness'],
    drop: { id: 'selkie_hair', name: 'Seal-Grey Lock', desc: 'A lock of grey hair, or grey fur, depending on how the moon catches it.', price: 140 },
    look: 'A grey seal hauled out on the bar under the full moon, and then, when you look again, a pale figure folding a dark pelt beside it.',
    notes: 'Only at the full moon. Keep still, hold your breath, show a light. The foghorn tells it you mean no harm.',
  },
  /* ---- Stop 3: Cinderbank in the Gorge (G1-G5) ---- */
  {
    id: 'tailypo', num: 1, name: 'Tailypo', tier: 2, maps: ['GHOST_GORGE'], zones: ['gorge'], times: ['NIGHT', 'WITCHING'], weather: 'ANY',
    lures: ['smoked_venison', 'wild_onion'], stances: ['SHY', 'CURIOUS'], temperament: 'skittish', traits: ['gorge', 'flashSpook'],
    drop: { id: 'tailypo_tuft', name: 'Tailypo Tuft', desc: 'A tuft of wiry dark fur, warm as if something had been curled around it a moment ago.', price: 75 },
    look: 'A low, lean creature the size of a coonhound, with a long naked tail, a ragged ruff and eyes that hold the lantern light a beat too long.',
    notes: 'Skittish: an early Flash Photo sends it bolting. It comes close for smoked meat, and the Signal Lantern draws it out of the rhododendron.',
  },
  {
    id: 'tommyknocker', num: 2, name: 'Tommyknocker', tier: 2, maps: ['GHOST_GORGE'], zones: ['tipple'], times: ['NIGHT', 'WITCHING'], weather: 'ANY',
    lures: ['coal_lump', 'mineral_salt'], stances: ['CURIOUS', 'SHY'], temperament: 'neutral', traits: ['gorge', 'loudSpook'],
    drop: { id: 'knocker_candle', name: 'Tommyknocker\'s Candle Stub', desc: 'A stub of tallow candle, still soft at the wick, smelling of coal smoke and damp rock.', price: 85 },
    look: 'A small, stocky miner no taller than a knee, in a leather cap and a coat too big for it, carrying a candle in a clay holder.',
    notes: 'Loud gear offends it: keep the bells and the radio stowed. It likes a lump of coal and a quiet question, and the Signal Lantern brings it round the tipple timbers.',
  },
  {
    id: 'rawhead_bloodybones', num: 3, name: 'Rawhead and Bloody Bones', tier: 3, maps: ['GHOST_GORGE'], times: ['NIGHT', 'WITCHING'], weather: ['FOG', 'RAIN', 'CLEAR'],
    lures: ['raw_venison', 'gorge_ramp'], stances: ['SPECTRAL', 'SHY'], temperament: 'spectral', traits: ['gorge', 'flashImmune'],
    drop: { id: 'rawhead_knuckle', name: 'Old Knucklebone', desc: 'A knucklebone polished by long handling, with a hole bored through it for a cord.', price: 115 },
    look: 'A hunched, long-armed bogey with a raw red head and pale bones showing through its coat, standing in the shallows where the path bends.',
    notes: 'The flash passes straight through it. Hold still with the dim lantern and let it look you over, or shine the Signal Lantern to show it you are not afraid.',
  },
  {
    id: 'hidebehind', num: 4, name: 'Hidebehind', tier: 3, maps: ['GHOST_GORGE'], zones: ['gorge'], times: ['DUSK', 'NIGHT'], weather: ['FOG', 'CLEAR', 'RAIN'],
    lures: ['smoked_fish', 'raw_venison'], stances: ['SHY', 'SPECTRAL'], temperament: 'skittish', startStartle: 15, traits: ['gorge', 'phaseOut'],
    drop: { id: 'hidebehind_tuft', name: 'Hidebehind Tuft', desc: 'A patch of coarse grey-brown fur, always slightly warm, that never quite lies flat in the hand.', price: 125 },
    look: 'You only ever see it in pieces: a long arm around a hemlock, a narrow back, a pair of eyes at exactly the height of your shoulder, and then only the tree.',
    notes: 'It slips out of the frame if you stare too long, so keep it moving with bait and take your shot early. The Signal Lantern holds its attention.',
  },
  {
    id: 'night_mail', num: 5, name: 'The Night Mail', tier: 3, maps: ['GHOST_GORGE'], times: ['NIGHT', 'WITCHING'], weather: ['FOG', 'RAIN', 'STORM'],
    lures: ['lantern_fuel', 'coal_lump'], stances: ['SPECTRAL', 'CURIOUS'], temperament: 'spectral', traits: ['gorge', 'foodImmune', 'flashImmune'],
    drop: { id: 'night_mail_whistle', name: 'Night Mail Whistle', desc: 'A brass train whistle, green at the seams, that makes no sound when you blow it and yet leaves your ears ringing.', price: 140 },
    look: 'A Shay engine and a single coach, dark as a silhouette, running the old grade without a track beneath it, its headlamp throwing a pale cone through the fog.',
    notes: 'Food means nothing to it and the flash goes straight through. Shine the Signal Lantern to flag it down, and stand still while it passes.',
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
  gloucester_serpent: {
    legend: 'In August 1817 dozens of people in Gloucester, Massachusetts, watched a dark sea serpent in the harbor for days, and the Linnaean Society of New England gathered sworn statements: a creature something like fifty to a hundred feet long (the witnesses differed), its back in a row of humps, moving by bending up and down rather than side to side like a snake. The society then named a deformed black snake found in a nearby field as its young, Scoliophis atlanticus, and it turned out to be an ordinary snake. What the townspeople saw has never been settled; a line of porpoises or a large thresher shark are the usual guesses.',
    local: 'Captain Callahan says the oyster fleet saw "the long fellow" off the Capes in the fall of \'31, the same fall the bay froze. She says it with a perfectly straight face, which is how you know she means it.',
  },
  phantom_schooner: {
    legend: 'Ghost ships are among the oldest stories of the Atlantic coast: the Flying Dutchman of sailors\' lore, and in New England the Palatine Light off Block Island, said to be a burning ship that returns on the anniversary of a 1738 wreck. Watermen on the Chesapeake have their own phantom lights and lost boats. We have not found a written source for a ghost schooner tied to Hooper Strait in particular, so this one is the game\'s own, built from those wider traditions rather than a local legend.',
    local: 'The tongers say you see her before a nor\'easter: sails full, the wind dead against her, not a sound. Maeve keeps a column in the light\'s log headed "Her," and there are eleven entries since 1890.',
  },
  tide_mermaid: {
    legend: 'Sea-maiden stories crossed the Atlantic with every European sailor, and colonial accounts from the Americas mention them. A mermaid sighting in 1614 is widely credited to Captain John Smith, who later named the Chesapeake\'s islands and rivers, though the passage usually quoted is hard to trace to his own writing. Manatees and seals are the usual explanation for real sightings. There is no single, documented Chesapeake mermaid legend; this one gathers the general sea-maiden lore of the colonial coast.',
    local: 'The children of the village leave sea glass on the bar at low water, and it is always gone by morning. Mrs. Pearce says gulls. The children say otherwise.',
  },
  teach_light: {
    legend: 'Edward Teach, Blackbeard, was killed at Ocracoke Inlet on the Outer Banks of North Carolina on 22 November 1718, in a fight with men under Lieutenant Robert Maynard of the Royal Navy. His head was hung from the bowsprit and his body thrown overboard, and one story says it swam around the sloop several times before it sank. "Teach\'s Light," a glow seen over the water near the inlet, is said to be him searching for his head or his treasure. The tales of Outer Banks wreckers luring ships ashore with lanterns are much repeated but historians doubt them.',
    local: 'Out on the marsh, the light bobs where no boat could float. The old men in the chandlery call it Teach and say he never found his head. The young ones call it swamp gas. Nobody rows out to check.',
  },
  selkie: {
    legend: 'The seal-folk of Orkney, Shetland, the Faroe Islands, Ireland and the Scottish coast: seals who come ashore, shed their skins and walk as people, often on special nights. The best-known tales are about a fisherman who hides a selkie woman\'s skin so she must stay with him, until she finds it and returns to the sea. The stories travelled wherever Scots and Irish fishing families settled; whether any took root on the Chesapeake is the game\'s imagining, not a recorded tradition.',
    local: 'Callahans came from Donegal. Maeve\'s great-grandmother kept a sealskin in a cedar chest "for a friend," and nobody in the family ever asked which friend.',
  },
  tailypo: {
    legend: 'A story told across Appalachia, especially in eastern Kentucky and Tennessee: a hunter deep in the woods is so hungry he cuts the tail off a strange creature and eats it. That night a voice comes back to the cabin door: "Tailypo, tailypo, all I want is my tailypo." The creature returns night after night, and in most versions the hunter does not keep the tail. It is a fireside tale, not a natural-history report; the name and the exact tellings vary from family to family.',
    local: 'Ada Redfern says Cinderbank mothers used it to keep children from wandering up the gorge after dark, and the boys from the tipple used it on each other. The tuft in the company store\'s specimen case is labeled, in her handwriting, "found on the porch step. Probably a dog. Probably."',
  },
  tommyknocker: {
    legend: 'The knockers are Cornish mining folklore: underground spirits of the tin and copper mines of Cornwall, heard tapping in the rock. Miners took the stories with them to the metal and coal camps of North America in the nineteenth century, and some said the knockings warned of a cave-in or pointed toward good ore, while others said the knockers stole tools and laughed at the men who cursed. How far the belief took root in West Virginia coal camps is not well recorded; most of what we have is anecdote and mining-town lore, and the game leans on that wider Cornish-American tradition rather than a documented local legend.',
    local: 'The Cinderbank men called the noises in the No. 2 drift "the knockers" and left them a lump of coal and a pinch of salt at the shift change. Ada keeps a candle stub in the depot desk that she says was found at the sealed drift mouth. She also says it is probably a candle stub.',
  },
  rawhead_bloodybones: {
    legend: 'A bogeyman story told in Britain and in parts of Appalachia, with roots in older English tales of Rawhead and Bloody Bones, a water-haunting creature used to frighten children away from pools, wells and quarries. In some versions it is a goblin; in others a murdered man\'s bones pulled from a bog. The story was carried and retold in many forms, and there is no single agreed appearance or home for it.',
    local: 'Along the Cinderbank gorge, the story moved from the river pools to the old mine ponds: children were told Rawhead would have them if they went near the water after dark. The figure the game puts in the gorge is its own imagining, built from those bogey-tale pieces.',
  },
  hidebehind: {
    legend: 'A "fearsome critter" from the tall tales of northern lumber camps, best known from the upper Midwest and Pacific Northwest lumberjack story collections of the early twentieth century. The hidebehind was said to be so thin it could hide behind a sapling, following lone woodsmen and grabbing them when they were too far from camp. It is a joke and a warning wrapped together: stay near your crew, and do not believe every story a lumberjack tells you.',
    local: 'Cinderbank was a railroad and coal town, not a lumber camp, so the Hidebehind is the game\'s own transplant of the lumber-camp tale into the gorge\'s hemlock woods. Ada says the loggers who cut the crossties told it first, and she has the survey notes to prove it (she does not).',
  },
  night_mail: {
    legend: 'Railroad ghost lore is full of phantom trains: a headlamp on a vanished line, a bell heard at a crossing that has no track, a wreck that runs again on the anniversary of its disaster. There is no single documented "Night Mail" legend tied to the New River Gorge or to Cinderbank; this one is the game\'s own composite, assembled from those wider railroad-ghost stories and from the real history of C&O coal trains working the gorge grades at night.',
    local: 'Ada has a column in the depot ledger headed "Night Mail" and eleven entries since 1958, each just a date and the weather. The old-timers in the hollow below Cinderbank say the last train out of the gorge never got the order to stop.',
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
  { id: 'eastern_oyster', name: 'Eastern Oyster', kind: 'forage', price: 30, stack: 99, desc: 'Crassostrea virginica, tonged off the bed at low water. The chandlery buys them by the bushel.' },
  { id: 'glasswort', name: 'Glasswort (Sea Beans)', kind: 'forage', price: 16, stack: 99, edible: 5, desc: 'Salicornia: crunchy, salty little stems from the high marsh. Pickled, they taste like the bay.' },
  { id: 'sea_glass', name: 'Driftwood Sea-Glass', kind: 'forage', price: 22, stack: 99, desc: 'Old bottle glass the bay has tumbled smooth and frosted: green, brown, now and then a rare blue.' },
  { id: 'blue_crab', name: 'Blue Crab', kind: 'forage', price: 40, stack: 99, desc: 'Callinectes sapidus, "beautiful swimmer." Snappy. The chandlery will take it off your hands.' },
  { id: 'striped_bass', name: 'Striped Bass (Rockfish)', kind: 'forage', price: 65, stack: 99, desc: 'The bay\'s rockfish: silver with black stripes, Maryland\'s state fish, and the pride of every party boat.' },
  { id: 'oyster_toadfish', name: 'Oyster Toadfish', kind: 'forage', price: 25, stack: 99, desc: 'An ugly, grumpy little fish that lives among the oyster shells and hums to its mate like a foghorn.' },
  ...TIDE_FISH_ITEMS,
  { id: 'alpine_char', name: 'Alpine Char', kind: 'forage', price: 70, stack: 99, desc: 'What the old Swiss called the deep-pool brook trout: Saibling, alpine char. They weren\'t wrong; a brook trout is a char.' },
  /* ---- Cinderbank in the Gorge ---- */
  { id: 'gorge_ramp', name: 'Wild Ramps', kind: 'forage', price: 28, stack: 99, edible: 5, desc: 'Broad-leafed wild leeks from the shady hemlock slopes. The company store pays by the bunch; the smell follows you up the gorge.' },
  { id: 'gorge_serviceberry', name: 'Serviceberries', kind: 'forage', price: 20, stack: 99, edible: 7, desc: 'Small purple-blue June berries from the old company-town orchards. Sweet and a little almondy; the birds get there first if you dawdle.' },
  { id: 'gorge_pawpaw', name: 'Gorge Pawpaw', kind: 'forage', price: 26, stack: 99, edible: 10, desc: 'A custardy wild pawpaw from the river bottom, the hill-country banana. Best eaten over a sink or a creek.' },
  { id: 'gorge_walnut', name: 'Black Walnut', kind: 'forage', price: 22, stack: 99, edible: 3, desc: 'A green-husked black walnut, stained and stubborn. Crack it for the meat or sell it to the company store for its dye and shell.' },
  { id: 'gorge_glass', name: 'River Glass', kind: 'forage', price: 24, stack: 99, desc: 'A river-tumbled bit of bottle glass, frosted soft as sea glass. The company store keeps a jar of it by the register.' },
  { id: 'gorge_spike', name: 'Old Railroad Spike', kind: 'forage', price: 18, stack: 99, desc: 'A rusted iron spike from the old C&O grade, square head and all. The company store buys it for scrap, and Ada buys any with a date stamp.' },
  { id: 'wintergreen_berry', name: 'Wintergreen Berries', kind: 'forage', price: 24, stack: 99, edible: 4, desc: 'Bright red wintergreen berries on low glossy leaves, tasting of root beer and winter. A High Barrens and Cinderbank winter find.' },
];
export const REGIONAL_ITEM_IDS: ReadonlySet<string> = new Set(REGIONAL_ITEMS.map((i) => i.id));

/** What the Kaeserei pays (the satchel's leftovers convert at this rate on the train home, less a little). */
export const SHOP_RATE = 1;
export const LEFTOVER_RATE = 0.8;

/* ------------------------------------------------------------------ */
/* The regional kit (handed out at the platform, handed back on the way home) */
/* ------------------------------------------------------------------ */

export interface KitDef { id: string; name: string; desc: string }
export const TIDE_KIT: readonly KitDef[] = [
  { id: 'kit_skiff', name: 'Cedar Oysterman\'s Skiff', desc: 'A flat-bottomed cedar skiff and a pair of oars. Walk off the dock into open water and you\'re rowing: across the bay, the deep channels, the flooded flats. A little slower than walking.' },
  { id: 'kit_tongs', name: 'Long-Handled Oyster Tongs', desc: 'Two long wooden shafts with iron rakes, scissored. Face an oyster bed at low or mid tide and press A; the beds are under too much water near high tide.' },
  { id: 'kit_foghorn', name: 'Brass Foghorn & Fresnel Hand-Lamp', desc: 'Blow it (from the kit tray) and the sea fog pulls back for a couple of hours while something coastal comes to see who called. A signal in encounters, too: the coastal ones answer it like a bell buoy.' },
  { id: 'kit_tides', name: 'Mariner\'s Tide Table', desc: 'Shown under the kit tray: the tide now (LOW, RISING, HIGH, FALLING), and when the next low and high water come.' },
  { id: 'kit_basket', name: 'Waterman\'s Bushel Basket', desc: 'Oysters, crabs, fish, glasswort and sea glass go in here, not your bag. The chandlery buys at full price; the conductor buys what\'s left on the way home.' },
];

export const BARRENS_KIT: readonly KitDef[] = [
  { id: 'kit_crampons', name: 'Alpine Crampons', desc: 'Steel spikes that strap to your boots. No slipping on wet rock or scree, and rope pitches and ledges cost half the energy.' },
  { id: 'kit_cape', name: 'Heavy Wool Loden Cape', desc: 'Felted loden, oiled against the weather. Keeps the plateau wind from draining your energy.' },
  { id: 'kit_alphorn', name: 'Carved Alphorn Call', desc: 'A short spruce alphorn, bound in birch bark. Blow it (from the kit tray) to draw shy alpine creatures out, or use it as an encounter signal.' },
  { id: 'kit_satchel', name: 'Herbalist\'s Specimen Satchel', desc: 'A herbalist\'s satchel from Walter\'s hut. Everything you pick or catch up here goes in it, not your bag. Sell it at the Kaeserei; what\'s left is bought off you on the train home.' },
  { id: 'kit_fasnacht_mask', name: 'Fasnacht Mask', desc: 'A painted paper-mache mask given to rail travelers on Fasnacht night in the Barrens village. It stays with the regional kit and goes back on the train; it is never yours to take down the mountain.' },
];

export const GHOST_KIT: readonly KitDef[] = [
  { id: 'kit_ghost_lantern', name: 'Signal Lantern', desc: 'A shielded railroad signal lantern. Uncover it (from the kit tray) in the gorge to draw ghost-town creatures out of the dark, once an hour; it works as an encounter signal too.' },
  { id: 'kit_ghost_satchel', name: 'Depot Canvas Satchel', desc: 'A waxed canvas satchel from the Cinderbank depot. Everything you pick up in the gorge goes in it, not your bag. Sell it at the company store; what\'s left is bought off you on the train home.' },
];

/* ------------------------------------------------------------------ */
/* Souvenirs that come home                                            */
/* ------------------------------------------------------------------ */

export const RAIL_ITEMS: readonly ItemDef[] = [
  { id: 'ship_bottle', name: 'Ship-in-a-Bottle', kind: 'keepsake', price: 0, stack: 1, desc: 'The collier S.S. Hinton, rigged in thread inside a rum bottle by her mate, Tom Callahan, in the winter after she was lost. Maeve gave it to you. It belongs on the study\'s keepsake shelf.' },
  { id: 'honorary_pass', name: 'Honorary C&O Rail Pass', kind: 'keepsake', price: 0, stack: 1, desc: 'An engraved brass pass on a fob: "HONORARY -- CHESAPEAKE & OHIO RY. -- ALL STOPS." Repeat tickets on the Rail Pass cost half.' },
  { id: 'hinton_bell', name: 'The Hinton\'s Bell', kind: 'keepsake', price: 0, stack: 1, desc: 'A ship\'s brass bell from the outer bar, green with ninety years of salt.' },
  { id: 'flour_sack', name: 'Flour Sack', kind: 'material', price: 6, stack: 99, desc: 'Ten pounds of plain flour from the Outfitter. Hardtack needs nothing fancier.' },
  { id: 'corn_cakes', name: 'Tidewater Crab-Style Corn Cakes', kind: 'food', price: 55, stack: 20, edible: 50, buff: 'stealth', desc: '+50 energy. Corn cakes seasoned the way the bay seasons crab cakes, with celery salt, mustard and a little cayenne. Quiet Steps: cryptids startle less today.' },
  { id: 'tide_cheese', name: 'Tidewater Cheese', kind: 'food', price: 280, stack: 50, edible: 55, desc: '+55 energy. A salt-brined wheel of bay-country cheese, firm and sharp. Ages well on a root cellar rack.' },
  { id: 'tide_butter', name: 'Tidewater Butter', kind: 'food', price: 180, stack: 50, edible: 35, desc: '+35 energy. Cultured, salted bay butter wrapped in parchment. Ages well on a root cellar rack.' },
  { id: 'hardtack', name: 'Sailor\'s Hardtack & Apple Compote', kind: 'food', price: 45, stack: 20, edible: 40, buff: 'haul', desc: '+40 energy. Ship\'s biscuit you could build a house with, made bearable by warm stewed apples. Long Haul: tools cost less energy today.' },
  { id: 'plumb_bob', name: 'Great-Uncle Josef\'s Brass Plumb-Bob', kind: 'keepsake', price: 0, stack: 1, desc: 'A heavy brass plumb-bob on a waxed line, "J.M." stamped in the cap. It hung from Josef Meissgeier\'s tripod in 1913 and from his cairn ever since. It always points straight down, Walter says, which is more than most people.' },
  { id: 'field_potato', name: 'Pendleton Potatoes', kind: 'material', price: 8, stack: 99, desc: 'A peck of waxy potatoes from over the mountain in Pendleton County. Roesti wants them grated raw.' },
  { id: 'dried_blueberries', name: 'Dried Barrens Blueberries', kind: 'material', price: 15, stack: 99, desc: 'Sun-dried wild blueberries from the High Barrens. Omi Liesl keeps a jar once you\'ve been up there.' },
  { id: 'rosti_egg', name: 'Helvetia Roesti & Fried Egg', kind: 'food', price: 60, stack: 20, edible: 60, buff: 'haul', desc: '+60 energy. A golden potato cake fried in a black skillet, an egg on top. Long Haul: tools cost less energy today.' },
  { id: 'blueberry_kuchen', name: 'Spiced Blueberry Kuchen', kind: 'food', price: 70, stack: 20, edible: 45, buff: 'lucky', desc: '+45 energy. Yeasted cake under a blanket of blueberries and cinnamon crumb. Lucky: rare finds come easier today.' },
];

/** Stove recipes (Holler ingredients) taught on the first trip home. */
export const RAIL_RECIPE_IDS = ['c_rosti', 'c_kuchen', 'c_corncakes', 'c_hardtack'] as const;

/** Which stop a regional creature belongs to. */
export type RailStop = 'barrens' | 'tidewater' | 'ghost';
export const stopOfCreature = (c: CryptidDef): RailStop => (c.maps.some((m) => m.startsWith('GHOST')) ? 'ghost' : c.maps.some((m) => m.startsWith('TIDEWATER')) ? 'tidewater' : 'barrens');
