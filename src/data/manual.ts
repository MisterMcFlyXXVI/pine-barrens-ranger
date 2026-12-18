/**
 * The Field Manual: every system in the game, in plain words, on one Journal
 * page. Tutorials hand a mechanic over once; this is where a player goes when
 * they have forgotten it, so nothing important lives only in a toast that has
 * already faded.
 */
import { railOpen } from '../engine/rail';
import type { Game } from '../engine/game';

export interface ManualEntry {
  id: string;
  /** Short enough for the two-column list. */
  title: string;
  /** Read in the popup. */
  body: string[];
  /** Only list this once it would mean something. */
  show?: (game: Game) => boolean;
  /** Toast "Field Manual updated" for this page even on a save that already qualifies (a page added after launch). */
  announce?: boolean;
}

const owns = (game: Game, id: string): boolean => game.inv.count(id) + game.storage.count(id) > 0;

export const MANUAL: readonly ManualEntry[] = [
  {
    id: 'film', title: 'FILM & DARKROOM',
    body: [
      'A Flash Photo spends one roll and saves the exposed frame. Shoot inside the PHOTO WINDOW, when the creature holds still, and the print comes out Gold.',
      'Take the exposures to Dr. Okafor. She develops them free, overnight, in the darkroom over the diner, and the morning sheet tells you when the negatives are ready to collect.',
      'Each strip names a cryptid that shares that ground: its hours, where it walks, and the bait it favors. Every strip also marks the rumor in your Cryptid-Dex, so a roll is never spent for nothing.',
      'She works the diner counter until three, is in town till five, and broadcasts from the radio tower after that; in rain she keeps to her room above the diner. Film is six rolls for 40g at the General Store counter, and you start with six.',
      'A wild frame is the other use of film. Tracks, a rubbed tree, a flattened nest: face it and press A, and one roll buys you a photograph without an encounter. The negative comes back as a hunch (its hours, its ground, the bait it wants) and never a name; only a real sighting puts a species in the Dex.',
      'A TRAIL CAMERA STAKE-OUT is the patient use of a wild frame: leave one roll there and the camera keeps watch all night. Whatever passes leaves a hunch by morning, marked on that spot; the spot is spent for a few days after.',
      'On the Rail Pass, the Kaeserei on the Barrens, the Tidewater chandlery and the company store at Cinderbank keep darkrooms too: drop your rolls there, and collect the regional negatives next morning before you head home. Regional hunches settle against the regional Dex.',
    ],
  },
  {
    id: 'clues', title: 'WILD CLUES',
    body: [
      'Cryptids show themselves before you ever get close: a pair of eyes low in the dark, brush shaking, rings spreading on still water, a short line of fresh prints. A clue slips away after a minute or so.',
      'Walk, do not run. Running within four paces spooks the shy ones. Get close, stop when it stirs, let it settle, then face the clue and press A to raise the camcorder.',
      'Clues turn up in tall grass, reeds, ferns, shallows, fog and dark. New ones appear as you walk; more of them at once as you gain keepsakes.',
    ],
  },
  {
    id: 'tools', title: 'TOOLS, THE FORGE & GEAR',
    announce: true,
    body: [
      'Five tools now: the Hoe tills, the Watering Can waters, the Scythe cuts tall grass (for hay), brush and briars, the Felling Axe takes stumps, logs and trees in your own yard, and the Pickaxe breaks rocks.',
      'CALEB\'S FORGE (talk to him: Upgrade tools) reworks one tool at a time, ready the next morning. Wrought Iron: Bog Iron, 2 Charred Wood, 250g. Coke-Fired Steel: Smoky Quartz, 2 Scrap Copper, 2 Calcined Coal, 650g. Masterwork Blue-Steel: Banded Agate, 4 Calcined Coal, 1,500g. CALCINED COAL: build a Beehive Coke Oven (Workbench HOME tab) and feed it 3 Coal Lumps for 2 Calcined Coal by morning. Coal Lumps from Caleb\'s counter (12g), the slag heaps by the old mine, and plenty in the Deep Seam once it\'s open. WHERE TO FIND THEM: Bog Iron at Caleb\'s counter (80g), in the rusty rocks of the Cranberry Glades, and in Coal-Seam geodes; Charred Wood from logs, stumps and old lumber; Scrap Copper from the slag heaps by the old mine; Smoky Quartz and Banded Agate from geodes, from boulders (once your pickaxe is Wrought Iron) and from Radio Ridge\'s iron outcrops (Coke-Fired Steel).',
      'HOLD A with an upgraded Hoe or Watering Can to charge it: the highlighted tiles (a 1x3 row, then a 3x3 square, then a 3x6 plot) are all worked when you let go. The can holds 20, 40, 70, then 120.',
      'The Axe fells yard trees in 6, 4, 2, then 1 swings; the Pickaxe works through bigger stone tier by tier. Old shortcuts in the Pine Trail and the Old Growth are blocked by Heavy Deadfall (a Wrought-Iron Axe or better) or a Boulder (a Wrought-Iron Pickaxe or better). Iron outcrops on Radio Ridge need Coke-Fired Steel. Once cleared, they stay cleared.',
      'The Scythe\'s upgrades cut a wider arc, then sweep ripe crops (and, at Blue-Steel, ripe berry canes) into your bag.',
      'GEAR: Dr. Okafor upgrades your camcorder (Telephoto Lens, Low-Light Night Lens, Master Naturalist Rig). Boots and fishing rods start at the Outfitter, and Artie sells the top pair and the top rod.',
    ],
  },
  {
    id: 'garden', title: 'THE GARDEN',
    announce: true,
    body: [
      'Hoe ANY open ground in the Cabin Yard to dig a bed: not the paths, the porch, the creek, under trees or rocks, or inside the barn paddock. The old fenced garden still works too.',
      'A bed right beside the creek or the pond is damp BOG SOIL: that is where Swamp Moss will grow (the old garden\'s dark east column counts too).',
      'A tilled bed left empty for three nights goes back to grass (in the old garden, back to bare soil).',
      'Every seed has home seasons, printed on the packet and in the shop. In season it grows a day each watered night; out of season, half a day. Nothing ever dies of the cold.',
      'SPRINKLERS (Workbench HOME tab): the Basic Sprinkler waters the four beds touching it each morning, the Rotary Sprinkler all eight around it.',
      'FERTILIZER: hold it and face a tilled bed. Rich Compost (Workbench) raises the odds of Silver; Barn Manure (from the barn) the odds of Gold; Wood Ash (Workbench, from charred wood) makes the crop grow about a quarter faster. It lasts until the crop comes out.',
    ],
  },
  {
    id: 'trees', title: 'FRUIT TREES & BERRIES',
    announce: true,
    body: [
      'Saplings: Golden Delicious, Pear and Peach at the Outfitter; Pawpaw and American Persimmon from Opa Walter. Plant one in the yard on open ground with every tile around it clear.',
      'It bears after about a season (28 days), then sets one fruit a morning in its season, up to three: pears and peaches in summer, apples and pawpaws in fall, persimmons from fall into winter. Press A on the tree to pick.',
      'Persimmons picked before the first frost are unripe and bitter. After the frost they are honey-sweet.',
      'A log bench beside a grown fruit tree lets you sit in its shade once a day for energy.',
      'Blackberry canes (Outfitter) and Wild Raspberry canes (Opa Walter) fruit every summer, every few days, and slowly spread into open ground beside them in spring and summer. Dig them up with A if they wander too far.',
    ],
  },
  {
    id: 'animals', title: 'HENS, BARN & ANIMALS',
    announce: true,
    body: [
      'Eggs are real food now: eat them, gift them, or cook them at the stove (Fried Eggs, Deviled Eggs, Spring Ramp Scramble, Biscuits & Gravy). Build a Chicken Coop and Esther brings you hens with names; a second coop brings three more.',
      'The SMALL BARN is built from the Workbench HOME tab, on the open ground west of the garden, with a fenced paddock. Then ask Esther Haddix about a goat; a week later, a cow.',
      'Animals eat a forkful of hay from the loft every night (press A on the barn to fork hay in), or graze the paddock all summer. Cutting tall grass with the Scythe gives hay; the Outfitter sells it too.',
      'Press A on an animal once a day to give it a scratch: a fed animal gives milk each morning, and a well-loved one gives better milk. When they are in the barn (night, rain, snow), tend them from the barn door.',
      'The barn\'s manure pile is fertilizer. A Butter Churn turns two milk into butter; a Cheese Press turns three into a cheese. Cheese, butter, and Tidewater cheese and butter from the chandlery age on the root cellar racks (Cellar Master: 25% faster, and Tidewater cheese and butter sometimes give an extra piece).',
    ],
  },
  {
    id: 'digging', title: 'DIGGING, GEODES & THE YEAR-END',
    announce: true,
    body: [
      'Little tufts of turned earth with worm-curls on top are DIG SPOTS. With your hoe in your bag, face one and press A: clay, old coins, torn almanac pages, geodes, and now and then a piece of the valley\'s past. New spots turn up every morning across the valley, more after rain and in the spring thaw.',
      'GEODES (river geodes, coal-seam geodes, quartz nodules): Caleb cracks them at the forge for 25g apiece (ask him). At Field Craft 7 you can crack them yourself from the hotbar. Inside: Fool\'s Gold, Smoky Quartz, Banded Agate, Petrified Wood, Bog Iron and seven more.',
      'The Historical Society has two new wings in the middle of the hall: VALLEY ARTIFACTS and HOLLOW MINERALS, twelve cases each. Press A on a case to donate. Nora rewards you at 4, 8 and 12 in each wing.',
      'Your RANGER\'S RECORD now shows HOLLOW COMPLETION: the Dex and variants, the museum, every kind of good you have shipped, every recipe you have made, and your friends and restorations, plus the next closest things to finish. At 100%, Nora hangs a brass plaque at her lectern and leaves you a keepsake.',
      'On the last day of Winter, Caleb walks up to the cabin with a notebook and scores your year in five parts. He fits one to four iron-oak stars to the plaque over your mantel, and comes back every year. Four stars earns his Masterwork Forge Lantern.',
    ],
  },
  {
    id: 'artisan', title: 'MACHINES, TAPS & THE CABIN',
    announce: true,
    body: [
      'The Workbench HOME tab now builds five machines: the copper APPLE BUTTER KETTLE, the TIMBER CIDER PRESS, the CAST-IRON SORGHUM MILL, the CANNING RACK and the COPPER MOUNTAIN STILL (strictly for lantern fuel). Set them in the yard or the Artisan Shed, press A with the ingredients on you (or in the crate or pantry), and come back in 1 to 3 days. Steam means working; a glint means ready.',
      'TREE TAPS (Workbench CRAFT tab, or the Outfitter): face a sugar maple, a sweet birch or a pitch pine with a tap selected and press A. Maple gives sap (every day in late winter and spring), birch gives birch water, pine gives resin. Maples and birches grow around the cabin, on the Pine Trail and in the Old Growth.',
      'The HOME tab also builds rooms. Caleb works overnight. ARTISAN SHED: the old padlocked shed, opened for machines. FULL KITCHEN: a six-lid range for the long four-ingredient recipes, and a pantry. SIDE STUDY: wall space for prints, a keepsake shelf, and a darkroom bench. ROOT CELLAR (after the kitchen): aging racks that take apple butter, cider, syrup and lantern fuel from plain to Silver to Gold, a week at a time.',
      'THE HOME DARKROOM: once Amara has shown you how (3 hearts with her), the study bench develops your exposed rolls overnight, one packet of Developer & Fixer a roll (Caleb stocks them). Reading the negatives is still Amara\'s gift; at Folklore 6 you can read them yourself.',
      'High-Proof Lantern Fuel is worth a lot at the Shipping Bin. Down in the Deep Seam, one splash refills your headlamp and makes it burn half as fast for the day.',
      'TOBACCO & THE WHISKEY BARREL: grow Heirloom Tobacco (summer and fall) and hang the Fresh Burley Leaf on a TOBACCO HANG DRYING RACK (HOME tab, Homesteading 3): Cured Golden Burley in 2 days. A CHARRED OAK WHISKEY BARREL ages one High-Proof Lantern Fuel into two Aged Holler Whiskey in 4 days, and comes out SEASONED (darker, chalk-marked). Pack three Cured Golden Burley into a seasoned barrel and in 5 days you have two Perique Tobacco, and the barrel is fresh again for whiskey. The first Perique is worth a look.',
    ],
  },
  {
    id: 'skills', title: 'RANGER SKILLS & QUALITY',
    announce: true,
    body: [
      'Five skills grow with what you do: TRACKING (clues, wild frames, logging cryptids), FIELD CRAFT (foraging, clearing, snares, the Workbench), FISHING, HOMESTEADING (tilling, watering, harvests, hens, skeps, the smokehouse, the stove) and FOLKLORE (donations, Field Manual and Almanac pages, the Sunday service, heart scenes).',
      'Each has ten levels. Levels 2, 3, 4, 6, 7, 8 and 9 give a perk or a recipe. At levels 5 and 10 you choose a profession: one of two paths, for good. The choice comes up at bedtime, or from the SKILLS page of your Journal.',
      'Crops, fish, forage, eggs and honey now come in three grades: plain, SILVER (one star) and GOLD (two stars). Higher skill means better odds. Silver sells and feeds for 35% more, Gold for 75% more, and a Silver or Gold gift means more to a friend.',
      'Stacks keep their grades apart. When a recipe or a request uses something up, it takes the plainest first, so your Gold stays put.',
    ],
  },
  {
    id: 'secrets', title: 'SECRETS OF THE VALLEY',
    body: [
      'The valley keeps fourteen secrets: five things to wear, four lost letters, and five little rituals and stashes. Look for anything that seems out of place (a chest at the end of the tracks, a loose stone in a wall, a patch of turned earth) and press A on it. A hoe digs, an axe works on a certain stump.',
      'The Journal\'s LOST LETTERS & SECRETS page lists them all with a hint for each one you haven\'t found, and lets you read the letters again. Some letters are worth showing to the right person.',
      'Working outdoors in the rain costs one extra energy per swing unless you\'re dressed for it (the Frog Slicker, or something waxed you might find in the Glades).',
    ],
  },
  {
    id: 'resonance', title: 'VALLEY RESONANCE', announce: true,
    show: (g) => g.progress.act >= 3 || g.progress.resonance.resonanceScore > 0 || g.progress.flags.has('choir_seed'),
    body: [
      'How you treat the wild turns the whole valley, one of three ways. KEEP THE QUIET: log gently, let things be, and the valley rests. THE HOLLOW CHOIR: wake the four Cryptid Altars and teach the town to hum with the ridge. STRIP THE RIDGE: sell the pictures, back the tower, and let the buyers in. The Journal\'s VALLEY RESONANCE page shows which way it leans.',
      'Below 50% nothing is fixed: quiet logs (ending at 0 Startle) pull the needle back, and each path has a Step Back (douse the Crossroads Altar with creek water from your watering can; tear up the exclusivity ledger). At 50% the valley asks you once, plainly, before it locks. Donations, the Ledger, shops, the campaign, the Rail Pass, the Deep Seam and the festivals work the same on every path.',
      'ALTARS: behind the Historical Society, above the Sulphur Springs, in the Old Growth\'s hemlocks, and at the Crossroads. Each takes its own offering (fruit or honeycomb; a rare or big fish; a geode or quartz; a Gold print, shown and kept) and grants a boon for the day: Calm Aura (+15 starting Trust), Fog-Caller, Rare-Variant Resonance (x2), Storm-Summoner.',
      'THE CHOIR: founded at the Crossroads at midnight with the Static Radio and a Gold print (Act III), or through the man in green\'s bargain. Lantern Sigils (Workbench: Scrap Copper, Glow-Shroom, Crushed Quartz) ask a friend to join: Tier 1 at 3 hearts; Tier 2 at 3 hearts with two altars awake and an offering (this is the line); Tier 3 at 4 hearts once half the town hums, with a Gold print.',
      'PATH MOVES: Steward Focus (Stealth, Keep the Quiet), Attune (Signal, the Choir), Flash-Rig (Document, Strip the Ridge). Each path has its own gear, its own festival nights and its own dawn after the finale.',
    ],
  },
  {
    id: 'railtrips', title: 'RAIL TRIPS', announce: true,
    show: (g) => railOpen(g) || g.rail.pass.stops.length > 0,
    body: [
      'Once the station is restored, the Grant has fixed the rail car and the story is well along (Act III), Opa Walter has somewhere to take you: the High Barrens, eleven miles up the old Spruce Knob branch. Tickets at the depot\'s ticket booth (or the rail car): 150g the first time, 100g after, your bed at the Hutte included. Trains run 7 AM to 5 PM.',
      'Stay as long as you like. The clock keeps running, you sleep and save at the Hutte, and you catch a train home from the departure board on the village platform whenever you\'re ready.',
      'The days pass at home while you\'re gone. Rain and sprinklers still water the garden; a bed with neither goes dry, and a crop that has three dry nights in a row withers. Nothing in the story happens on Radio Ridge while you\'re away, and Artie won\'t sell you a ticket when something timed is a day off.',
      'Up there you keep a REGIONAL DEX (the Dex\'s second tab, T to switch) of six creatures from German and Alpine folklore. They have nothing to do with the museum or the Holler Dex, and what you earn for them comes home with you: things to wear, things for the cabin and the yard, a record, and recipes. The Journal\'s RAIL PASS page is your stamp card.',
      'Later the line opens a second stop, Tidewater (Chesapeake terminus), and a third, Cinderbank in the Gorge: an old C&O coal town where Ada Redfern keeps the depot, the ledger and the stove. Each stop has its own Regional Dex entries, kit, shop and stamps.',
      'WINTER IN THE BARRENS: Fasnacht is kept in the Barrens village on Winter 26, 5-10 PM. If your trip is under way, the green fills with masks and lanterns, and a painted Fasnacht Mask joins your regional kit as a costume for the rest of that trip. It never enters your bag or wardrobe and never goes home: it stays with the kit and is returned on the train. Trains still run only 7 AM to 5 PM, so on Fasnacht night the Hutte is your bed.',
    ],
  },
  {
    id: 'gorge', title: 'CINDERBANK: THE GORGE', announce: true,
    show: (g) => railOpen(g) || g.rail.pass.stops.length > 0,
    body: [
      'Stop 3 of the Rail Pass: Cinderbank, an abandoned coal-and-rail town in a New River Gorge-style hollow. Barney opens the branch once Tidewater\'s story is finished (or in Act IV). 200g the first trip, 120g after; a cot in the depot waiting room is in the fare. Trains run 7 AM to 5 PM.',
      'THE TOWN: Cinderbank village (platform, company store, depot, boarded tenant houses) and the gorge north of it (river and trestle, old tipple, sealed drift mouth, shut mine office, and the Overlook). Ada Redfern, depot agent and archivist, waits at her table in the depot; talk to her for the ledger, the kit and the town\'s rules.',
      'COMPANY STORE: the counter buys ramps, serviceberries, pawpaws, black walnuts, river glass and old railroad spikes from your Depot Canvas Satchel at full price, and the conductor buys leftovers at 80% on the train home. In winter, wintergreen berries also ripen in the Barrens and the gorge. The darkroom in the back room takes spent film. The gorge river is not fishable: no valley fish wind up in your satchel.',
      'SIGNAL LANTERN: from your kit tray, once an hour in the open gorge, uncover the lantern to draw a ghost-town creature out of the dark. It also appears as a SIGNAL in encounters, and the five gorge creatures answer it warmly.',
      'THE FIVE: Tailypo, Tommyknocker, Rawhead and Bloody Bones, Hidebehind and the Night Mail, logged as G1-G5 in the Regional Dex (separate from the Holler Dex and museum). The encyclopedia and Dex lore say where each story really comes from and which parts are the game\'s own (the Hidebehind is a lumber-camp transplant; the Night Mail is the game\'s composite of railroad ghost lore; Cinderbank is inspired by Thurmond, WV, not a copy of it).',
      'STAMPS: ride, the agent, the company store, the tipple, the overlook, the signal lantern, three logged and all five. The Journal\'s RAIL PASS page shows the card.',
    ],
  },
  {
    id: 'fishing', title: 'FISHING & THE CATALOGUE',
    show: () => true,
    body: [
      'Face water with the rod and press A. You can see fish under the surface as dark shadows: small, medium, big and LUNKER. HOLD A to wind up the cast and let go to throw; the marker walks out and back, so let go where you want it. Bigger rods and Fishing 5 reach further. Big fish like long casts and deep water.',
      'Now and then the water boils with bubbles: a FRENZY. Cast into it and bites come twice as fast, with better odds of Silver and Gold.',
      'A shadow near the bobber swims over and nibbles once, twice, three times. Don\'t touch it. When the bobber plunges with a splash and a chime, press A.',
      'Then the catch bar: HOLD A to lift your green bar, let go and it sinks. Keep the fish inside it and the meter fills; let it slip and the meter drains. Fish fight their own way: SMOOTH, DARTING, SINKER (dives low), FLOATER (rides high) and ERRATIC. Better rods and more Fishing skill make it easier. Never let it leave the bar for a PERFECT CATCH: a grade up and a quarter more Fishing XP.',
      'Sometimes a crate or a shell drifts in the track. Hold your bar over it until it fills to bring it up too: geodes, coins, bait, sea glass or antique tackle.',
      'Every catch is measured. The Journal\'s ANGLER\'S CATALOGUE keeps your count, record length and best grade for every species, with hints for the ones you haven\'t caught: VALLEY WATERS and REGIONAL (the Rail Pass stops). The candy darter is endangered: you log it and let it go.',
      'At Tidewater, fish off the old coal pier, the sandbars at low water, or from the skiff out in deep water. Big fish (red drum, the rare cobia by the bell buoys) come up the channels on a high or rising tide. Salt-water fish go in the bushel basket like the rest of your catch: the oyster shanty & chandlery buys them, and the conductor takes what\'s left at 80%.',
      'In the Deep Seam, the Old Works lake on Level 4 holds blind cavefish and ghost crayfish, fishable from the ledge with your rod. Your first catch there adds THE BLACK LAKE to the Miner\'s Almanac and leaves an Old Works Creel keepsake.',
    ],
  },
  {
    id: 'tides', title: 'TIDEWATER: TIDES, SKIFF & FOG', announce: true,
    show: (g) => g.rail.pass.stops.includes('tidewater'),
    body: [
      'Stop 2 of the Rail Pass: Tidewater, the C&O\'s terminus on the Chesapeake. Artie opens it once you\'ve finished Walter\'s story on the Barrens (or in Act IV). 250g the first trip, 150g after; Mrs. Pearce\'s boarding house is in the fare.',
      'THE TIDE runs about 12 hours 25 minutes, low to low, so it comes about fifty minutes later each day. LOW uncovers the tidal flats, mud channels and tide pools and the sandbars out in the bay; HIGH floods the flats and puts the bars under. The Mariner\'s Tide Table under the kit tray shows the tide now and the next low and high.',
      'THE SKIFF: walk off a dock or a beach into open water and you\'re rowing, a little slower than walking. You can row the bay, the deep channels and flooded flats at any tide; the bars and flats are for walking only when they\'re dry.',
      'OYSTER TONGS work an oyster bed at low or mid tide, once a day a bed. SEA FOG closes in on foggy days and most early mornings: blow the BRASS FOGHORN from the kit tray to push it back for two hours, and something coastal may come to see who called. The foghorn is also an encounter signal the coastal creatures answer.',
      'Your catch (oysters, crabs, rockfish, toadfish, glasswort, sea glass) goes in the Waterman\'s Bushel Basket, never your bag. The chandlery buys at full price, the conductor buys what\'s left at 80% on the way home. Finish Captain Callahan\'s story for the Honorary C&O Rail Pass: half fare on every repeat trip.',
      'The TIDE-GAUGE HOUSE out in the marsh keeps the tidal record: step in, read the gauge board and the day\'s marks on the chart drum, and stamp your pass inside. At the lighthouse, climb the lamp-room ladder from the keeper\'s room: the Fresnel lens turns above, and the stamp is up there beside it.',
    ],
  },
  {
    id: 'regionalkit', title: 'REGIONAL KITS', announce: true,
    show: (g) => g.rail.pass.stops.length > 0,
    body: [
      'Each stop hands you a regional kit when you step off the train, and takes it back when you leave. It sits in its own tray under your energy bar (T or a tap opens it) and never mixes with your bag, the crate, the cellar, the shipping bin or gifts. Your own tools and bag go with you as always.',
      'THE HIGH BARRENS: ALPINE CRAMPONS (no slowdown on wet rock, scree and steps; rope pitches cost half the energy, wet or dry). HEAVY WOOL LODEN CAPE (the plateau wind drains energy without it; Opa Walter has it at his hut). CARVED ALPHORN CALL (from the stand on the village green: blow it from the tray on the plateau or the Crags, once an hour, and a shy alpine creature comes out to listen; also a signal in encounters). HERBALIST\'S SPECIMEN SATCHEL.',
      'THE SATCHEL: blueberries, peat, gentian, edelweiss, golden trout and alpine char go in the satchel, not your bag. You can throw them as bait up there. The Kaeserei on the green buys them at full price; on the train home the conductor buys whatever is left at 80%. None of it comes down the mountain. In winter, wintergreen berries also grow on the Barrens and at Cinderbank.',
      'A BARRENS FASNACHT COSTUME: on Winter 26, 5-10 PM, if you are in the Barrens village on Fasnacht night, a painted Fasnacht Mask joins your regional kit and the kit marks you as costumed. It is only ever a regional costume for that trip: it cannot be equipped in Pine Holler and is never put in your wardrobe or bag. When you take the train home the kit is handed back and the mask goes with it.',
      'CINDERBANK IN THE GORGE: DEPOT CANVAS SATCHEL (ramps, serviceberries, pawpaws, black walnuts, river glass, old spikes and wintergreen go in it, never your bag) and the SIGNAL LANTERN (from the tray in the gorge, once an hour, uncover it to draw a ghost-town creature out; also a signal in encounters). The company store pays full price for the satchel\'s finds; the conductor buys what\'s left at 80%. The kit stays in the gorge when you go home.',
    ],
  },
  {
    id: 'caretaker', title: "CALEB'S CARETAKER SERVICE", announce: true,
    show: (g) => g.rail.pass.stops.length > 0,
    body: [
      'While you\'re away on a rail trip, Caleb looks in on everything with a heartbeat: the hens, the barn goat and cow, and your companion. He feeds them, fills the hay loft if it runs low, and keeps them safe.',
      'He charges 1g per animal per night, and the bill comes out of your purse when you get off the train at home (if you come up short, he waves off the rest). Eggs and milk keep coming; your animals just won\'t grow any fonder of you while you\'re gone. That takes you.',
    ],
  },
  {
    id: 'climbing', title: 'CLIFFS, LEDGES, ROPES & LADDERS',
    body: [
      'Radio Ridge climbs in four terraces: the Crossroads at the bottom, the middle bench where the Pine Trail road comes in, the upper bench, and the summit with the tower and the High Bald. Rock faces split them. Stone steps on the switchback trail, and the old C&O grade cut, go both ways.',
      'LEDGES and SCREE CHUTES only go one way: walk south onto one and you hop down. You can\'t climb back up, so it\'s a quick way down and the long way back.',
      'ROPE PITCHES: an old iron piton with a rotten rope hanging from it. Carry a Climbing Rope (Outfitter, 180g, or Workbench: 8 Plant Fiber + an Iron Nail), face the rope from below and press A to climb up, or stand on the piton facing the drop to rappel down. Climbing costs energy, twice as much on wet rock. Ropes lead to Eagle Rock in the High Cliffs (the whole ridge from above), Hawk\'s Shelf halfway up the middle face, and shortcuts between the terraces.',
      'LADDERS AND ROOTS need no rope: an old timber ladder up the Glades Rim (a lookout over the whole bog), Grandfather Hemlock\'s roots up its knoll in the Old Growth, and in the Deep Seam an old manway ladder on Level 1. Nothing that walks the drifts can follow you up one.',
      'ELSEWHERE: the Sulphur Springs sit on a shelf above the Glades (stone steps up, travertine ledges down inside), the sawmill and the mine foothills stand on benches above the Old Growth, and a rockhouse overhang in the west keeps the rain off. Down in the mine, gob slumps on Level 2 are one-way like ledges.',
    ],
  },
  {
    id: 'danger', title: 'DANGER IN THE WOODS',
    show: (game) => game.progress.flags.has('tut_danger') || game.progress.days.stalked !== undefined || game.progress.spill !== null,
    announce: true,
    body: [
      'Most cryptids just bolt. A few will not. RED EYES in the dark mean one of the dangerous ones (the Snarly Yow, the Dwayyo, the Howler and their kind). The woods go quiet around them, and a dog will growl instead of barking.',
      'If a dangerous cryptid\'s Startle fills, it charges. You wake somewhere safe: a neighbor found you. Some of the loose things in your pack (bait, forage, food) spill where you fell, and a little coin goes missing, never more than a quarter of it. Go back for the pack: it waits for you.',
      'You wake SHAKEN: Startle builds faster for the day. A warm meal, a seat in the chapel, the Sunday service or a night\'s sleep settles it. RUN backs you out of an encounter before it goes wrong.',
      'Out in the wilds after dark, away from light, something may follow you. Footsteps that stop a beat after you do. Get to a light: a lantern post, a fire, a torch, a handcar stop, the cabin yard or town. A better lantern buys you time.',
      'Tricksters steal instead: one thing, now and then. It usually turns up again a few days later. Town and the cabin yard are always safe. FIELD RISK in Settings: GENTLE turns all of this off, WILD makes it harsher.',
    ],
  },
  {
    id: 'wild', title: 'WILD FRAMES',
    show: (game) => game.progress.flags.has('film_hint') || owns(game, 'film_roll'),
    announce: true,
    body: [
      'Tracks pressed into soft ground, a rubbed tree, a flattened nest, prints on a creek stone: a small glint at the edge of cover means something passed. Face it, press A, and one roll buys the frame.',
      'Dr. Okafor cannot name an animal from a print, so the negative comes back as a hunch: when it keeps its hours and where it walks. It never names the animal, and it never marks your Dex.',
      'The hunch is settled the moment you shoot it. Log that animal later, in any encounter, and the frame is answered: Amara confirms what it was and sends a free roll for the guess.',
      'A spot has no fresh sign for three days after you shoot it, and an unanswered hunch fades after a month. NEXT STEPS keeps the newest open hunch in view.',
    ],
  },
  {
    id: 'hunting', title: 'HUNTING: BOW & RIFLE',
    show: (game) => owns(game, 'hunting_bow') || owns(game, 'deer_rifle'),
    announce: true,
    body: [
      'Deer keep to the Pine Trail, the Old Growth and Radio Ridge. Hold the bow or the rifle, face a deer within range and press A; stop the moving marker inside the green and the shot is clean.',
      'The Hunting Bow is quiet: cryptids never hear it, arrows can often be recovered, but it only reaches 3 tiles and the sweet spot is tight. Walk, do not run, to get close.',
      'The Deer Rifle reaches 6 tiles with a wider, slower sweet spot, and its report scares every cryptid off that map for the rest of the day. Cartridges are not recoverable.',
      'A deer gives venison and a hide, so leave two bag slots free. Caleb sells both weapons and their ammunition at the General Store; arrows can also be crafted at the Porch Workbench.',
    ],
  },
  {
    id: 'trust', title: 'TRUST & PHOTOS',
    body: [
      'An encounter is a conversation, not a fight. Offer bait it likes, answer its mood with a signal that counters it, keep the Startle bar low, and document it.',
      'Trust fills the meter. Photos, behavior notes and variants deepen the Dex entry, and a 3-star Gold mastery prints in your Photo Album. Donate the specimen to Nora for coin and Society rewards.',
      'Through the camcorder you read the creature before you move. The badge shows its stance (its mood) and the beat: an OPENING when it pauses to sniff or settle, STEADY, or GUARDED and tense. The line under the picture says what it is about to do. A colored dot by each move tells you how it is likely to go: green is safe or fits, grey is untried, amber is off-mood, red is risky.',
      'ZOOM (TAB, the DEX pill, or tap ZOOM) flips between 1.0x wide and 2.0x tight. Wide merges look-alike tells (a feint and a charge both read as stiffening). Tight resolves them, shows which moves answer the tell and reads its stance at once, but a sudden lunge or stance shift startles you a little more. After every turn, TURN RESULT lists each change to Trust and Startle and why. Repeating the same move three turns running dulls it.',
      'The KIT row in the encounter menu changes bait, signal, document and stealth. Better gear (bells, parabolic dish, static radio, Chronos shutter) opens new answers as you find or craft it.',
    ],
  },
  {
    id: 'day', title: 'SLEEP & SAVING',
    body: [
      'When you are done for the day, sleep in your cabin bed. That saves the game, ends the day, and lets the night do its work: the Shipping Bin pays out (press A on the bin to put things in, or take them back out until bedtime; Caleb will also buy at his counter and pay on the spot, with buyback the same day), crops grow on, and any film you left with Dr. Okafor comes back developed.',
      'Only want to part with some of a stack? Press V or tap SPLIT in the bin, at Caleb\'s counter, in the crate, cellar or pantry, or in your bag. A slider starts at half the stack; slide it, then A to ship, sell or move that many. In the bag, the split comes up in your hand so you can set it down where you like.',
      'The morning sheet lists what sold, what grew and anything now waiting for you. Energy comes back with a night\'s sleep.',
      'TAB or J opens the Cryptid-Dex; tap DEX twice (or open it again) for the Journal, which turns with the arrow keys. H goes straight to this manual.',
    ],
  },
  {
    id: 'town', title: 'TOWN & FRIENDS',
    body: [
      'Everyone keeps hours. Counters, the diner, the station and the museum open and close; townsfolk walk between home, work and the square. The TOWNSFOLK page shows hearts and where the next memory waits.',
      'Chat once a day and give one gift a day. They remember what they like, and the Townsfolk page records every taste you learn.',
      'Hearts open memories at a certain place and hour. Tap a name in the Journal to read the hint once you are close enough to earn it.',
      'Some days a neighbor has a sighting to pass on, some days just talk. Folks who barely know you whisper the where and when; at 2 hearts, or right after a gift they like, they tell the whole story, bait and all, and your Cryptid-Dex jots it down.',
    ],
  },
  {
    id: 'service', title: 'SUNDAY SERVICE',
    body: [
      'Reverend D. Garrett rides the Elk circuit. Service is Sundays, eleven to about a quarter to one, outdoors in the old churchyard for as long as the chapel is padlocked.',
      'Until then, come in dry weather: rain or storm calls it off, and he takes dinner at the Whistle-Stop instead.',
      'A service costs 35 minutes and gives back 25 energy and a Sabbath calm: +20% Trust for the rest of the day. The first one leaves you his order of service.',
      'Fund the Chapel Roof on the Restoration Ledger (P5) and the town puts the roof on: from then on the service is held in the chapel every Sunday, in any weather, and the bell rings at the close. It moves back outdoors only for a reason: a graveside service for the twelve, Decoration Day, and Homecoming. Between services the pews are open: sit a while, or wait out the rain.',
    ],
  },
  {
    id: 'bench', title: 'THE WORKBENCH',
    body: [
      'Your porch workbench crafts from your bag and the cabin Storage Crate both. Hold A to make more than one.',
      'Order Seeds at the bench opens the mail-order seed catalog: pay now, and the parcel is on your porch next morning (if you never made it to bed, Caleb brings it by). The LIST tab tracks the parts for anything you are saving up to build, and the Journal Materials page reads the same list. Ida and Esther at the diner also take daily standing orders: a breakfast basket comes with the morning mail truck, paid when it is packed.',
    ],
  },
  {
    id: 'ledger', title: 'RESTORATION',
    body: [
      'The Town Restoration Ledger is open on the lectern at the Historical Society, with a copy over your workbench. Five projects: the diner neon, the station roof, the park gazebo, the mine and the chapel roof.',
      'Each needs materials and coin. Materials in the Storage Crate count. Fund one and the town changes: Story Hour, late handcar runs, Sunday porch music.',
      'At 32 donations the County Grant matches the town, halving the coins every project still needs.',
    ],
  },
  {
    id: 'weather', title: 'WEATHER & MOON',
    body: [
      'Morning and evening weather are on the Calendar page, tonight\'s moon on the Almanac page. Fog, rain, storms and the Witching Hour each bring out cryptids that keep to them.',
      'Once you have heard a rumor, the Cryptid-Dex lists the hours a species is active. Wisp-Light Oil, Lunar Dew and a few keepsakes bend the odds further.',
    ],
  },
  {
    id: 'mine', title: 'THE DEEP SEAM',
    body: [
      'The lamp house issues a kit: carbide headlamp (R refills it), a canary, and the Sounding Bar. The Miner\'s Almanac and the Black-Edged Mine Ledger pages appear in the Journal once you are kitted.',
      'F shutters the lamp to hide from what is down there, T sounds the roof ahead, and the canary warns you before the air turns bad. Bring the ledger pages back for Opa Walter to read.',
      'THE BACK DRIFT: on Level 1, west of the first room off the north heading, an old manway climbs to daylight and comes out at the fallen gate in the Old Growth. It\'s a way OUT only: you can\'t climb back down it. The way in is always the Lamp House.',
    ],
    show: (game) => game.progress.mine.kit,
  },
];
