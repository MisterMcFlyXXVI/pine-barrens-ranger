# CLAUDE.md — Pine Holler Ranger  
  
## 1. Project Vision & Architectural Goals  
**Pine Holler Ranger** is a deep, systemic cryptid-research RPG set in **Pine Hollow, West Virginia** ("Pine Holler" to the locals), an Appalachian town in the Allegheny highlands whose high plateaus are locally called "the Barrens". Keep setting details West Virginian (coal camps, C&O railroad, the radio Quiet Zone, ramps, pepperoni rolls, buckwheat, Golden Delicious apples); cryptids may come from anywhere. It is blending **Stardew Valley** (expansive interconnected world exploration, homestead lure-farming, workbench crafting, seasonal/weather cycles, town restoration, NPC schedules & missing-person/pet side quests, tactile tool animations, and snappy sound effects) with **Game Boy Color Pokémon** (grid-based movement, strict 16-color pixel palette, tall-grass/fog encounters, turn-based split-screen pacification battles, 37-species Cryptid-Dex + Rare Variants).  
  
- **Deployment & Build Target:** Vite + TypeScript + HTML5 Canvas, deployed via GitHub -> Vercel (`npm run build` outputs to `dist/`). Zero external image, sprite, or audio files. Strict TypeScript compliance (zero unused variables/imports) so Vercel production builds succeed cleanly.  
- **Responsive Viewport:** Center the Canvas on `#0b1316` with crisp integer scaling (`imageSmoothingEnabled = false`), smooth camera follow with map-edge clamping, keyboard controls (`WASD`/Arrows, `Space`/`E` interact, `1-9` hotbar, `Tab` Dex/Journal, `M` mute; Journal pages `C` campaign, `G` field journal, `K` quests, `L` materials list), and optional touch D-pad/A/B buttons for mobile browsers, with DEX/BAG/MAP pills and a second row of CAMPAIGN/JOURNAL/QUESTS/LIST pills (`JournalMenu(start)`; a column down the left edge in landscape).  
  
---  
  
## 2. World Scale & Map Architecture (Stardew-Scale & Larger)  
Do NOT build tiny 20x20 demo rooms. Build a **true Stardew-scale interconnected valley** where each major region is a large, richly detailed tile map (`60x60` to `90x90` tiles at `16x16` base resolution) packed with winding trails, hidden clearings, shortcut briars, water crossings, elevated ridges, interiors, and secret foraging nooks—plus clean portal architecture for future expansion zones.  
  
### Connected World Regions (`src/data/maps.ts`)  
1. **`CABIN_YARD` (64x64 tiles) & `CABIN_INTERIOR` (13x11 tiles, a cozy one-room cabin):**  
   - Player's homestead clearing surrounded by tall pines, a creek, a shed, a Porch Workbench, a Shipping/Sell Bin, a Rain Barrel, and **36 tillable garden plots** (12 cleared at start, 24 unlockable by clearing brush/rocks).  
   - Interior features a Bed (sleep to advance day, save progress, grow watered crops), Save Journal, and **Trophy Pedestals** for displayed specimens.  
   - **Storage Crate** (36 slots) by the stove; the Porch Workbench crafts from bag + crate. A **Materials List** (Workbench LIST tab, +LIST on any recipe, Journal page) tracks have/need across bag and crate and toasts progress as materials are collected.  
2. **`PINE_HOLLOW_TOWN` (84x72 tiles) + Building Interiors:**  
   - **Whistle-Stop Diner (`DINER_INT`):** Social hub run by Mabel Miller; morning/evening NPC gatherings; Diner counter selling stamina/stealth food buffs (Buckwheat Pancakes, Pepperoni Rolls with a Long Haul tool-energy buff, Soup Beans & Cornbread, Cranberry Pie, Ghost Pepper Chili).  
   - **General Store & Outfitter (`STORE_INT`):** Sells lure seeds, film rolls, basic gear, and upgrades tools (Machete, Bog Waders, Lantern, Camera) plus carrying capacity: bags (Canvas Satchel 18 → Ranger Pack 27 → Expedition Pack 36 → Coal Miner's Frame Pack 45 slots) and pockets (Work Jeans → Cargo Pants +3 → Hunting Vest +6 → Miner's Bib Overalls +9).  
   - **Town Square & Bulletin Board:** Rotating daily bounties, lost-pet/missing-hiker notices, and host site for the seasonal **Town Folklore Festival**.  
   - **Pine Hollow Historical Society (`MUSEUM_INT`):** Run by Agnes Vance. Features 37 glass display cases (6x6 wings + a Sheepsquatch centerpiece) that visually populate as specimens are donated, a Basement Archive (unlocks at 6 donations), and a Gift Shop kiosk (unlocks at 16 donations).  
   - **Broken-Down Train Station (East Edge of Town):** Rusted tracks, overgrown platform, flickering signal lantern, and a dilapidated ticket booth run by retired stationmaster Barnaby Finch. Repairable via town questline; includes a gated rail-car portal (`EXPANSION_RAIL_PORTAL`) for future regional expansions.  
3. **`PINE_TRAIL_AND_ORCHARD` (80x80 tiles):**  
   - Winding dirt paths, stone walls, wild clover meadows, and an overgrown heirloom Golden Delicious Apple Grove connecting the Cabin Yard, Town, and Northern Woods. Features shortcut briars requiring the Brush Machete.  
4. **`CRANBERRY_BOG_AND_SPRINGS` (88x80 tiles), displayed as "Cranberry Glades":**  
   - Marshland maze of wooden boardwalks, shallow cranberry bogs (requires Bog Waders), willow islands, and steaming Sulphur Springs in the northwest corner. Modeled on WV's Cranberry Glades: about a third wild cranberry beds, the rest sphagnum glade with skunk cabbage and red spruce.  
5. **`OLD_GROWTH_AND_SAWMILL` (90x85 tiles) + `COAL_MINE_EXTERIOR`:**  
   - Towering ancient hemlocks, hollow logs, moonlit clearings, and the rotting multi-room ruins of an Abandoned Sawmill.  
   - **Abandoned Coal Mine Entrance (Northeast Foothills):** Heavy timber framing, rusted iron gate, warning signs, and slag heaps. (The way down is now the post-epilogue Deep Seam, through the town's Lamp House; this back entrance stays caved in.)  
6. **`RADIO_RIDGE_AND_CROSSROADS` (80x85 tiles):**  
   - Switchback mountain trails, steep sloped cliff tiles, a spooky four-way Crossroads, and the fenced Radio Tower summit with lightning-rod mounts.  
  
---  
  
## 3. Visual & Audio Engine (`src/graphics/` & `src/audio/`)  
- **Strict 16-Color GBC Pine-Barrens Palette:**  
  - `#0b1316` (void black), `#16262e` (deep shadow), `#1f3a3d` (pine dark), `#2d5a4c` (forest mid),  
  - `#4e8c68` (moss light), `#8ec488` (fern highlight), `#d8e8c8` (fog white), `#f4e4b8` (lantern warm),  
  - `#d99b52` (amber/wood), `#a65538` (rust/earth), `#6e3438` (cranberry dark), `#c44545` (moth-eye red),  
  - `#3b4d7a` (twilight blue), `#6b82b8` (mist blue), `#8c6d9c` (eerie violet), `#d4b4e3` (moonlight).  
- **Procedural Sprite Baker (`src/graphics/sprites.ts`):**  
  - 16x16 terrain tiles, crops (4 growth stages), items, and tools; 24x24 player, NPCs, and cryptids.  
  - **Modular Player Sprite Layers:** Base body + equippable Historical Society Outfits/Hats rendered dynamically so outfits visibly change the player character in the overworld.  
  - **Cryptid Idle Animations:** Every cryptid renders with a distinct 2-frame idle loop (bobbing, hovering, blinking, wing-flapping, or breathing).  
- **Stardew-Style Action Juice (`src/graphics/particles.ts`):**  
  - 4-direction 3-frame player walk cycle with boot dust puffs (`#d8e8c8`).  
  - 3-frame tool swing arcs (Hoe, Watering Can, Machete, Camera) with parabolic pixel particles (flying soil clods, arcing water droplets, cut leaf pixels, floating harvest pops, and screen-flash shutter effects).  
  - Smooth day/dusk/night/witching-hour lighting tint overlays + dynamic lantern light-radius cutout at night and procedural fog/rain/lightning weather particles.  
- **Procedural Web Audio SFX (`src/audio/sfx.ts`):**  
  - Pure Web Audio API chiptune synthesizer (square, triangle, filtered noise) with zero external audio files.  
  - Distinct SFX for: footsteps (grass, wood, bog squelch), hoe till, watering splash, machete chop, seed plant, harvest pop, UI blip, cryptid alert `!`, camera shutter, trust chime, and Dex registration fanfare.  
  
---  
  
## 4. Turn-Based Cryptid Encounter System (`src/engine/encounter.ts`)  
- **Trigger:** Cryptids appear in the wilds as visible clues (`src/engine/sightings.ts`: glowing eyes, rustling cover, water ripples, prints) on the tiles the old rustling-grass rolls favoured; walk up and press A for a quiet approach (-12 Startle), run near them and the shy ones flee / predators charge, step onto one and it starts startled (+12). Summons via lure mounts are unchanged. The encounter is framed as the ranger's **camcorder viewfinder** (REC, tape counter, battery = stamina, zoom reticle, region foreground, weather on the lens; power-on/off transitions) with a quiet ambient score (`encounter` track: heartbeat, crickets, wind, tape hiss) and creature calls.  
- **Teaching & fairness:** the first clue is a guided calm Jackalope on the Pine Trail by day (`Sightings.tutorial`, flag `tut_clue_done`, `Sign.guide`) with a toast saying how to approach. Walking near a skittish clue warns first (`Sign.wary`: warning on the 2nd close step, bolts after ~5 without pausing; standing still settles it); running still spooks. The first encounter plays a 3-page FIELD GUIDE (flag `tut_enc`). Encounters last `SHOT_LIMIT` (12) shots. Flash Photo (without the Chronos Shutter) opens a focus beat (`phase 'focus'`): press A with the marker in the green; the zone widens with Trust, a miss smears the shot.
- **Core Meters:**  
  - **Trust (0 -> 100%):** Reach 100% to successfully log the cryptid, earn a Specimen Drop, and unlock a 1-time Museum Specimen.  
  - **Startle (0 -> 100%):** Reach 100% and skittish cryptids bolt (while Predator cryptids force the player to retreat).  
- **4-Slot Customizable Field Kit (Player Moveset):**  
  1. **Bait / Lure:** Tosses a selected crop/bait from inventory. Massive Trust boost if it matches `favoriteBait`; increases Startle if disliked.  
  2. **Signal / Call:** E.g., *Dim Lantern*, *Mimic Call*, *Brass/Silver Bell*, *Static Radio*, *Parabolic Dish*. Counters specific cryptid stances (`AGITATED`, `CURIOUS`, `SPECTRAL`, `PRIDEFUL`, `SHY`).  
  3. **Document:** *Quick Sketch* (safe, low Trust requirement), *Flash Photo* (high Startle risk unless Trust >= 75% or *Chronos Shutter* installed, yields 3-Star Gold entry), *Plaster Cast* (collects physical evidence).  
  4. **Stealth / Stance:** *Hold Breath* (-25% Startle), *Crouch Step* (boosts capture grade; required on slopes/stealth cryptids).  
- **3-Star Dex Mastery + Rare Variants:**  
  - 1-Star (Sighting), 2-Star (Behavior/Bait observed), 3-Star (Gold Photo + Specimen).  
  - **Rare Variants (1-in-32 base odds, boosted by lures/outfits):** **Albino** (`#d8e8c8`/`#d4b4e3` palette swap) and **Static-Charged** (`#f4e4b8`/`#6b82b8` aura) variants logged separately (74 total Dex entries).  
  
---  
  
## 5. Complete 37-Cryptid Roster (`src/data/cryptids.ts`)  
  
### Tier 1: Cabin Perimeter, Meadows & Slopes (Common / Uncommon)  
1. **Jackalope** (`PINE_TRAIL`, `DAY|DUSK`, `ANY`) — Brown rabbit (`#d99b52`) with `#f4e4b8` antlers; 1px hop anim. Lure: *Wild Clover*. Skittish; spooks at early Flash Photo.  
2. **Fresno Nightcrawler** (`CABIN_YARD|PINE_TRAIL`, `NIGHT`, `CLEAR|FOG`) — Tall white armless legs (`#d8e8c8`, `#8c6d9c` fold); alternating stride anim. Lure: *Moonberry*. Mesmerized by *Dim Lantern*.  
3. **Hoop Snake** (`PINE_TRAIL`, `DAY`, `CLEAR`) — Coiled green ring (`#4e8c68`/`#2d5a4c`) biting tail; rotating rock anim. Lure: *Sweet Sap*. Aggressive stance; counter with *Hold Breath*.  
4. **Squonk** (`OLD_GROWTH`, `ANY`, `RAIN`) — Drooping tearful pig-like creature (`#a65538`) with `#6b82b8` tear drops; trembling anim. Lure: *Ramps* (item id `wild_onion`). Starts at 50% Startle; *Quick Sketch* is safe.  
5. **Albatwitch** (`PINE_TRAIL` Apple Grove, `DUSK`, `ANY`) — Tiny hunched dark ape (`#1f3a3d`) tossing a `#c44545` apple; juggling anim. Lure: *Apple / Cider*. Steals bait on missed turns; loves *Mimic Call*.  
6. **Snarly Yow** (`PINE_TRAIL|TRAIN_STATION`, `DUSK|NIGHT`, `ANY`) — Massive spectral black hound (`#0b1316`) with `#c44545` eyes and `#6b82b8` mist trail; snapping jaw anim. Lure: *Smoked Venison / Iron Nail*. Immune to Flash Photo; solidify Trust with *Hold Breath* + *Brass Bell*.  
7. **Wampus Cat** (`PINE_TRAIL|RADIO_RIDGE`, `NIGHT`, `ANY`) — Six-legged rust panther (`#a65538`/`#6e3438`) with `#f4e4b8` eyes; kneading paws + lashing tail anim. Lure: *Catnip Mint*. Dodges bait unless *Mimic Call* is used first.  
8. **Slide-Rock Bolter** (`RADIO_RIDGE`, `DAY|DUSK`, `RAIN`) — Giant slope lizard (`#2d5a4c`) with `#d99b52` tail hooks; clenching hook anim. Lure: *Mineral Salt*. Must be logged within 4 turns before sliding downhill.  
9. **Wampahoofus** (`RADIO_RIDGE`, `DAY|DUSK`, `ANY`) — Deer-boar hybrid (`#a65538`) with `#d99b52` antlers and uneven legs (short left, long right); 20° slope-tilt anim. Lure: *Wild Acorn*. *Crouch Step* gives 2x Trust on steep tiles.  
  
### Tier 2: Cranberry Bog, Waterways & Mineral Springs (Uncommon)  
10. **Loveland Frog** (`CRANBERRY_BOG`, `DUSK|NIGHT`, `RAIN`) — Upright green frog (`#4e8c68`) in `#d99b52` vest holding `#f4e4b8` wand; waving wand spark anim. Lure: *Swamp Moss*. Calmed by *Static Radio*.  
11. **Bog Polliwog** (`CRANBERRY_BOG`, `ANY`, `ANY`) — Giant cranberry-stained tadpole (`#6e3438`) with `#8ec488` gills; tail-swish + bubble anim. Lure: *Cranberry Mash*. Drops *Bog Slime*.  
12. **Skunk Ape** (`CRANBERRY_BOG`, `DUSK|NIGHT`, `ANY`) — Shaggy swamp ape (`#6e3438`/`#a65538`) with rising `#8ec488` odor pixels; heaving chest anim. Lure: *Fermented Berry Mash*. Requires *Scent Mask* to prevent odor Startle.  
13. **Altamaha-ha** (`CRANBERRY_BOG` Lake, `DAY|DUSK`, `FOG|RAIN`) — Humped river serpent (`#2d5a4c`) with `#8ec488` fins; sine-wave undulation anim. Lure: *Smoked Fish / Swamp Moss*.  
14. **Will-o'-the-Wisp** (`CRANBERRY_BOG`, `NIGHT`, `FOG|CLEAR`) — Floating violet/blue flame (`#6b82b8`/`#d4b4e3`) with `#d8e8c8` core; figure-eight flicker anim. Lure: *Wisp-Light Oil / Lantern Pulse*. Immune to physical food bait.  
15. **Chessie** (`CRANBERRY_BOG` Deep Water, `DAY`, `FOG`) — Long dark-teal serpent (`#1f3a3d`/`#3b4d7a`) with ridged neck; dipping head/coil anim. Lure: *Swamp Moss*. Surfaces every other turn; *Crouch Step* while submerged, photo when surfaced.  
16. **Bessie** (`CRANBERRY_BOG` Canal, `DAY`, `CLEAR`) — Mossy serpent (`#2d5a4c`/`#8ec488`) with `#d99b52` barbels; water-ripple anim. Lure: *Sweet Corn*. Loves *Acoustic Caller* (+35% Trust).  
17. **Pukwudgie** (`PINE_TRAIL|CRANBERRY_BOG`, `DUSK`, `ANY`) — Knee-high forest spirit (`#a65538`) with `#d8e8c8` porcupine quills; bristling quill anim. Lure: *Wild Honeycomb*. Steals 1 item unless fed honey on Turn 1.  
18. **Ozark Howler** (`RADIO_RIDGE|OLD_GROWTH`, `NIGHT`, `ANY`) — Horned bear-cat (`#16262e`) with `#d99b52` ram horns and `#8c6d9c` sonic waves; roaring anim. Lure: *Smoked Venison*. Howl raises Startle +20/turn unless countered by *Static Radio* or *Parabolic Dish*.  
19. **Ole Slippery Skin** (`CRANBERRY_BOG` Mineral Springs, `DUSK|NIGHT`, `FOG|RAIN`) — Oil-sheened black/blue bear (`#0b1316`/`#3b4d7a`) dripping `#6b82b8` water with `#f4e4b8` sulfur fumes; shimmering coat anim. Lure: *Sulfur Rotten Egg / Mineral Salt*. Requires *Scent Mask* to block sulfur Startle.  
  
### Tier 3: Old Growth & Abandoned Sawmill (Rare)  
20. **Mothman** (`OLD_GROWTH` Sawmill, `NIGHT`, `FOG|CLEAR`) — Winged black silhouette (`#0b1316`) with glowing `#c44545` eyes and `#3b4d7a` wing edges; blinking + wing-flare anim. Lure: *Ghost Pepper / High-Beam Lantern*. Spooks at loud sounds.  
21. **Jersey Devil** (`OLD_GROWTH|PINE_TRAIL`, `NIGHT`, `ANY`) — Horse-headed bat-winged creature (`#a65538`/`#6e3438`) with `#d99b52` forked tail; hovering flap anim. Lure: *Charred Wood / Smoked Venison*. Fast Startle gain.  
22. **Snallygaster** (`OLD_GROWTH` Sawmill Roof, `DUSK`, `ANY`) — Winged reptile (`#1f3a3d`) with `#d8e8c8` metal beak and `#c44545` tentacles; snapping beak anim. Lure: *Fermented Berry Mash*. Weak to *Brass Bell* / *Static Radio*.  
23. **Dover Demon** (`PINE_TRAIL|TRAIN_STATION`, `NIGHT`, `ANY`) — Spindly peach-tan biped (`#d99b52`) with oversized head and `#c44545` eyes; head-tilt anim. Lure: *Glow-Shroom*. Moving/Crouch Step lowers Trust; use *Hold Breath* + *Dim Lantern*.  
24. **Grafton Monster** (`OLD_GROWTH` Sawmill, `ANY`, `FOG`) — Broad, headless pale hulk (`#d8e8c8`/`#6b82b8`); heavy shoulder-shift stomp anim. Lure: *Mineral Salt*. Slow Startle; requires 3 turns of *Crouch Step*.  
25. **Dwayyo** (`OLD_GROWTH`, `NIGHT`, `ANY`) — Upright dark-red/black wolf biped (`#6e3438`/`#16262e`) with `#f4e4b8` fangs; sniffing + claw-flex anim. Lure: *Smoked Venison*. Spawns more often when carrying a *Moth Scale* or *Snallygaster* drop.  
26. **Hodag** (`OLD_GROWTH` Timber, `NIGHT`, `ANY`) — Spiny reptilian bulldog (`#1f3a3d`/`#4e8c68`) with `#f4e4b8` horns and `#d8e8c8` nostril steam; steam-puff anim. Lure: *Charred Wood*. Territorial; *Crouch Step* increases Startle—toss bait from afar.  
27. **Hopkinsville Goblin** (`RADIO_RIDGE|COAL_MINE`, `NIGHT`, `ANY`) — Small metallic silver-green figure (`#8ec488`/`#d8e8c8`) with huge pointed ears; hovering ear-swivel anim. Lure: *Ionized Battery Pack*. Immune to Flash Startle; *Flash Photo* actually increases Trust.  
28. **Pigman of Northfield** (`OLD_GROWTH` Sawmill, `NIGHT`, `ANY`) — Hulking biped in tattered `#1f3a3d` overalls with pale `#d8e8c8` porcine snout and `#c44545` eyes; shoulder-heave + snout-twitch anim. Lure: *Sweet Corn / Fermented Berry Mash*. Must feed bait before using *Crouch Step* or *Flash Photo*.  
  
### Tier 4: Radio Ridge, Deep Woods & Crossroads Mythics (Legendary)  
29. **Flatwoods Monster** (`RADIO_RIDGE`, `NIGHT`, `FOG`) — Armored `#2d5a4c` skirt, `#6e3438` spade cowl, `#c44545` eyes, `#d4b4e3` aura; floating pulse anim. Lure: *Ionized Battery Pack*. Requires *Thermal Lens* (or *Mothman Goggles*) to pierce mist shield.  
30. **Sasquatch (Elder)** (`OLD_GROWTH`, `DUSK`, `ANY`) — Towering 24x24 dark-umber figure (`#16262e`/`#a65538`) with `#f4e4b8` amber eyes; breathing + head-turn anim. Lure: *Wild Honeycomb + Apple*. Summoned by placing **3 Wooden Lure Totems** in Old Growth.  
31. **Thunderbird** (`RADIO_RIDGE`, `ANY`, `STORM`) — Massive `#3b4d7a`/`#16262e` wingspan with `#f4e4b8` lightning-crest feathers; crackling spark anim. Lure: *Copper Lightning Rod*. Spawns on Radio Ridge during active thunderstorms.  
32. **Indrid Cold** (`RADIO_RIDGE` Crossroads, `NIGHT` Witching Hr, `CLEAR|FOG`) — Shimmering green suit (`#2d5a4c`/`#8ec488`), `#0b1316` shadow face, wide `#d8e8c8` grin; suit-shimmer anim. Lure: *Static Radio*. Tune *Static Radio* frequencies to raise Trust.  
33. **Beast of Bray Road** (`OLD_GROWTH`, `NIGHT` Full Moon, `ANY`) — Muscular wolf-man (`#16262e`/`#3b4d7a`) with `#f4e4b8` fangs/eyes; snarl + claw anim. Lure: *Smoked Venison*. High aggression; calm with *Brimstone Incense* or *Hold Breath* + *Silver Bell*.  
34. **Wendigo** (`OLD_GROWTH`, `NIGHT` Witching Hr, `FOG|SNOW`) — Gaunt skeletal-antlered silhouette (`#16262e`) with `#d8e8c8` rib ridges, `#f4e4b8` antlers, `#c44545` eyes; frost-breath + head-snap anim. Lure: *Smoked Venison*. Summoned by placing a **Bone & Antler Chime** in Old Growth. Alternate *Hold Breath* when eyes flare red with tossing *Smoked Venison*.  
35. **The Weaver (Fresno Elder)** (`RADIO_RIDGE` Crossroads, `NIGHT` Witching Hr, `FOG`) — Towering cloaked patriarch (`#d4b4e3`/`#d8e8c8`) with `#3b4d7a` runes and trailing silk ribbons; billowing silk anim. Lure: *Lunar Dew Distillate / Moonberry*. Requires 3-Star Dex entries for *Fresno Nightcrawler* & *Will-o'-the-Wisp*.  
36. **The Awful** (`RADIO_RIDGE` High Cliffs, `DAY` Dawn | `STORM`, `ANY`) — Griffin-like beast with `#d99b52`/`#a65538` lion body, `#16262e`/`#f4e4b8` eagle head & wings, `#c44545` talons; wing-spread + crest-bristle anim. Lure: *Smoked Venison + Brass Bell*. Proud stance: cowering (*Hold Breath*) lowers Trust; stand ground with *Brass Bell* or *Parabolic Dish*.  

### No. 37: West Virginia Local  
37. **Sheepsquatch** (`CRANBERRY_BOG|OLD_GROWTH`, `DUSK|NIGHT`, `ANY`) — Bear-sized shaggy white beast (`#d8e8c8`/`#f4e4b8`) with `#d99b52` curled ram horns, `#16262e` face and `#c44545` eyes; heavy-breathing fleece + sulfur-wisp anim. Lure: *Mineral Salt / Wild Clover*. Territorial; sulfur stench needs *Scent Mask*; answers *Mimic Call*. Drop: *Sulfur-Matted Fleece*.  
  
---  
  
## 6. Lure Farming, Crafting & Economy (`src/data/items.ts`)  
  
### Lure Crops (Grown in Cabin Yard)  
- **Wild Clover** (2d, 15g) | **Catnip Mint** (3d, 25g) | **Swamp Moss** (3d, Bog soil, 30g) | **Sweet Corn** (4d, 35g) | **Glow-Shroom** (4d, 45g) | **Ghost Pepper** (5d, 55g) | **Cranberry Bush** (5d, regrows every 3d, 40g) | **Moonberry** (6d, 80g).  
  
### Standard Workbench Recipes  
- **Smoked Venison** *(Foraged Meat + Pine Resin + Mineral Salt)*  
- **Fermented Berry Mash** *(Cranberries + Wild Apple)*  
- **Sulfur Rotten Egg** *(Foraged Egg + Mineral Salt)*  
- **Ionized Battery Pack** *(Scrap Copper + Glow-Shroom + Bog Slime)*  
- **Wooden Lure Totem** *(Charred Wood + Wild Honeycomb + Wild Acorn — placeable)*  
- **Copper Lightning Rod** *(3x Scrap Copper + Iron Nail — placeable)*  
- **Bone & Antler Chime** *(Frost-Rim Antler + Silver Silk + Pine Resin — placeable)*  
- **Scent Mask** *(Catnip Mint + Swamp Moss + Charred Wood — Kit Gear)*  
- **Thermal Lens** *(Glow-Shroom + Crushed Quartz + Scrap Copper — Kit Gear)*  
- **Brass / Silver Bell** *(Scrap Copper + Silver Silk + Iron Nail — Kit Gear)*  
- **Static Radio** *(Scrap Copper + Ionized Battery Pack — Kit Gear)*  
  
### Traveling Merchant Exclusive Blueprints (Folklore Festival & Foggy Nights)  
- **Old Ezri Vance-Kerr (Apothecary):**  
  1. **Lunar Dew Distillate** *(Blueprint: 450g | Craft: 2x Moonberry + 1x Silver Silk + 1x Mineral Salt)* — Universal Favorite Lure (+45% Trust) for any Tier 3/4 cryptid + 3x Rare Variant odds for the night.  
  2. **Brimstone & Cedar Incense** *(Blueprint: 300g | Craft: 2x Pine Resin + 1x Sulfur Crust + 1x Catnip Mint)* — Cuts incoming Startle spikes from Predator/Territorial cryptids by 50% for 5 turns.  
  3. **Wisp-Light Lantern Oil** *(Blueprint: 350g | Craft: 1x Glow-Shroom + 1x Bog Slime + 1x Ghost Pepper)* — Reveals hidden encounter tiles for 1 night and prevents spectral cryptids (*Will-o'-the-Wisp, Flatwoods Monster, Indrid Cold*) from phasing out.  
- **Professor Sterling Pike (Anomaly Machinist):**  
  4. **Tesla Coil Pylon** *(Blueprint: 600g | Craft: 3x Scrap Copper + 2x Ionized Battery Pack + 1x Static Feather)* — Placeable map device; forces Static-Charged Rare Variants and draws *Thunderbird, Mothman, Hopkinsville Goblins* on clear nights.  
  5. **Parabolic Sound Dish** *(Blueprint: 750g | Craft: 2x Scrap Copper + 1x Crushed Quartz + 1x Moth Scale)* — Upgraded Kit Gear; reveals cryptid stance on Turn 1 and boosts Trust +30% on vocal cryptids (*Ozark Howler, Loveland Frog, Bessie, The Awful*).  
  6. **Chronos Shutter Mod** *(Blueprint: 900g | Craft: 1x Frost-Rim Antler + 2x Crushed Quartz + 1x Silver Silk)* — Permanent Camera upgrade; *Flash Photo* generates 0 Startle and guarantees 3-Star Gold specimen quality.  
  
---  
  
### Fishing, Trapping, Hunting & Stove Cooking (`src/engine/outdoors.ts`, `src/engine/wildlife.ts`, `src/ui/outdoors.ts`)
- Fishing Rod timing mini-game by water type (creek / lake / deep); Snare Traps checked each morning; deer hunting with a quiet short-range **Hunting Bow** or a long-range **Deer Rifle** whose gunshot suppresses cryptid encounters on that map for the day.
- Cabin Stove recipes (`station: 'stove'`) add to, not replace, the Diner: hearty meals with buffs (incl. **Lucky**) and lures (Smoked Venison, Rabbit Haunch, Smoked Fish). Cryptid encounters stay non-violent.

## 7. Historical Society Rewards & Town NPCs (`src/data/npcs.ts`)  
  
### Historical Society Donation Milestones (Agnes Vance)  
- **5 Donations:** **Jackalope Antler Cap** (+15% trail speed, lowers skittish meadow Startle)  
- **6 Donations:** Unlocks **Archive Basement** (survey maps revealing exact Mythic summon rules)  
- **10 Donations:** **Loveland Frog Slicker** (immune to rain/bog slowdowns; +20% water cryptid spawns)  
- **15 Donations:** **Snarly Yow Shadow Cloak** (cuts initial Night/Witching Hour Startle by 50%)  
- **16 Donations:** Unlocks **Museum Gift Shop** (sells Moonberry/Glow-Shroom seeds & Cabin Display Pedestals)  
- **20 Donations:** **Mothman Goggles** (built-in permanent Thermal Vision in fog/darkness)  
- **24 Donations:** Unlocks **Pine Hollow Folklore Festival** (night festival in Town Square; Traveling Merchants appear; Rare Variant odds surge)  
- **28 Donations:** **Wendigo Antler Mantle** (Apex Presence: Predator cryptids never force player retreat)  
- **32 Donations:** **County Restoration Grant** (matches the town: Restoration Ledger projects cost half; restores the rail car. The station and mine are Ledger projects P2/P4.)  
- **36 Donations:** **Indrid Cold’s Shimmer Suit** (2x Rare Variant spawn rate globally + 25% shop discount)  
  
### Scheduled Town NPCs & Side Quests  
1. **Agnes Vance** *(Historical Society / Diner)* — Curator; tracks specimen donations, gives *Wampahoofus* survey quest.  
2. **Barnaby "Barney" Finch** *(Broken-Down Train Station)* — Retired stationmaster; **Lost Pet Quest** to find his bloodhound *Buster* on Pine Trail, and **Telegraph Repair Quest** (*5x Scrap Copper + Ionized Battery*).  
3. **Mabel Miller** *(Whistle-Stop Diner)* — Cook; crop harvest quests (*Sweet Corn + Cranberries*), *Albatwitch* orchard investigation, sells food buffs.  
4. **Gideon Thorne** *(Outfitter / Mine Gate)* — Blacksmith & former miner; **Missing Person Quest** to rescue apprentice *Toby* in Cranberry Bog; handles tool upgrades.  
5. **Dr. Clara Okafor** *(Radio Ridge / Diner)* — Folklorist & radio host; audio/photo proof quests for *Ozark Howler* & *Indrid Cold*.  
6. **Pippa & Sam** *(Town Square / Apple Grove)* — Junior Cryptid Club kids; **Lost Sketchbook Quest** near Hoop Snake trail + *Fresno Nightcrawler* photo request.  
  
---  
  
### Friendships, Music & Map
- **Friendships** (`src/data/friends.ts`, `src/engine/friends.ts`): 5 hearts per townsperson; daily chat + one gift a day (loves/likes/dislikes; Agnes loves all specimens); rewards at 2/4 hearts are items or perk flags (`skillet`, `diner_discount`, `gideon_discount`, `agnes_brooch`, `handcar`, `barney_fishing`).
- **Music** (`src/audio/music.ts`): procedural loops per region/time/encounter, mellow and lo-fi: soft sine/triangle voices, a slow jazzy chord pad, tape saturation + wow & flutter, a darkened low-pass and echo, vinyl crackle, and a swung `lofi` beat (muffled `thump`, `brush`) in town/cabin/indoors/festival. Keep it low: nothing above `MELODY_CEIL` (G4, ~392 Hz; arps/pads lower), and bass above ~98 Hz for phone speakers. `trackRange(id)` checks a track's span.
- **Pocket Map** (`src/ui/worldmap.ts`): park-brochure REGION map with fog of war + VALLEY overview (info only).
- **Handcar stops** (`src/data/handcar.ts`): one per outdoor region, auto-placed beside a trail near the entrance; repair each with materials (flag `stop_<MAP_ID>`; Town's station is always open). Fast travel only from a working stop (Barney waits there once service is unlocked by the Telegraph quest or 2 hearts), arriving on the destination platform. No fast travel from anywhere. Each region also traces the old line (`route`) from its stop toward its rail neighbours (`RAIL_LINKS`) and deeper branches; the full route renders as worn track (crossing trails, `trestle` over water and always unwalkable); before repair it's overgrown (existing trees + non-solid tall grass/ferns), and repairing clears `LINE_CLEARABLE` growth off the route (re-applied on load).

---

### Story: "The Signal on Radio Ridge" (`src/data/campaign.ts`, `src/engine/campaign.ts`)
- Elias Vance: retired C&O trackman, Agnes's brother, grieving brother Danny (lost in the No. 3 cave-in); trying to prove the folklore to save the town from county closure, he chained an injured Sheepsquatch and drove it up the ridge in a storm; the Wardens turned him back and he hid, ashamed, in the old fire-warden cabin above the Quiet Zone. The finale's frequencies (66.1 / 101.3 / 0.0) live in his pages 3, 7 and 9.
- Opening: Barney asks why you came (`progress.reason`: `loss` | `burnout` | `belong`), reflected in `rangerLog`, the inspector's third answer and Elias's finale lines. Porch radio (`O.PORCH_RADIO`) check-ins once a night by story stage.
- Act II: story letters (`LETTERS`, `progress.mail` = arrival day, `read_<id>` flags) at 6/12/18/24 donations; County Inspector `inspector` NPC (flags `inspector_done`, `funded`); festival prep stalls (`FESTIVAL_STALLS`, `Game.prepStage`); first festival the evening the 24 letter is read (`progress.firstFest`); Agnes gives the Ridge Survey Map at the festival bonfire (`ridge_map`, Act III).
- Finale `finaleBeats(reason)` (tuning + conversation choices), then the dawn epilogue at the station (flags `finale`, `carving`, `cabin_deed`); the carving shows in the museum's Sheepsquatch case.

### Character creator
- `src/data/appearance.ts` (`Appearance`, palette-pair SKINS/HAIRS, `bodyFor` -> player `Body` incl. `facial`/`build`, `fillName`/`nameOrRanger`) and `src/ui/creator.ts` (`CharacterCreator` modes `new` | `returning` | `mirror`; the name is an HTML input laid over the canvas). `Game.setAppearance` sets the sprite (`setPlayerBody`) and name; saved as optional `appearance`. `Dialog`, `StoryPanels` and the finale fill `{name}` (falls back to "Ranger"). Keep player text gender-neutral: no pronouns or gendered words for the player.

### Cryptid lore
- `src/data/lore.ts`: `LORE[id]` = `legend` (real-world source, shown at 2 stars) + `local` (Pine Holler's version, 3 stars), from the owner's research notes, fact-checked: keep legends honest (say when a source is thin or a hoax) and name the Indigenous nations whose stories the Wampus Cat, Pukwudgie, Sasquatch, Thunderbird and Wendigo come from. Dex detail page: A / LORE button -> paged lore view. Donated museum cases show Agnes's placard (the legend). Premise: the Quiet Zone is one of the last quiet places, so the stories come here to sleep (Clara's first heart scene and chatter).

### Dialogue portraits & voices
- `src/ui/speaker.ts`: a page starting "NAME:" (or a heart-scene "<3 ... NAME:" title) gets that speaker's portrait (cropped from their 24x24 sprite; Indrid from his cryptid sprite) with a name plate, its label stripped (titles keep theirs), and their own typing voice (`VOICES`: wave, pitch above ~98 Hz, lilt; `sfx.voice`). Unlabelled pages are narration (plain blip, no portrait). Add new speakers to `ALIASES`/`VOICES`.

### Orientation, pacing & audit fixes
- **Ranger Orientation** (`src/data/orientation.ts`, `src/engine/orientation.ts`): 10 first-week errands (plant & water -> Gideon: buy, craft a snare, set it -> Mabel: eat, ship -> Agnes: Bulletin Board, raise the camcorder, donate -> Barney: fishing rod, catch a fish). Each is taken on by talking to its giver (`oriTalk` in talk.ts, flag `ori_<id>_met`, optional `gift`), checked by `oriTick`, rewarded, and points to the next person. Action flags: `did_buy_store`, `did_craft`, `did_snare`, `did_eat`, `did_ship`, `did_board`, `did_fish`. Journal QUEST LOG shows the current step; saves past Act I get `ori_done`.
- **Mid-game letters** at 3 (Clara), 9 (Junior Cryptid Club), 15 (Gideon), 21 (Ruth) donations, each with a gift and tips. **Side quests** `ramp_run` (Ruth), `gideon_slag`, `wisp_tape` (Clara), and Act III (`minAct`) `antler_hunt` (Agnes), `storm_rod` (Barney).
- **Weather**: winter has cold rain and thundersnow, and `rollWeather` guarantees a storm at least every ~10 days (`rollBase` + look-back), so storm/rain content is never season-locked. Winter wilds forage includes `winterberry`, `chaga`, `frost_rim_antler` (`WINTER_FORAGE` in world.ts).
- **Continuity rules**: Elias left the night of the storm (traps on Gideon's anvil that night; the carving was started the winter before). The cave-in was March '78; the growling crate went up in fall '78 and is the mine expansion's hook (`MINE_TEASE`). Heart scenes with a `post` version play it after the finale. Journal pages 7-9 appear from Act III. The Act II decode scene confirms what the town half-suspected.
- **Schedules**: `kidsHiding` beats `eventStop`; Toby only joins gatherings after his rescue; Gideon minds the store until noon on Stir-Off day; heart scenes don't pull people out of gatherings and the kids' rescue doesn't start on gathering nights; the first festival happens even on a gathering evening.

### Pass C: living world
- **Barks** (`src/engine/barks.ts`): `barkFor(game, npc)` replaces the usual greeting with one reaction, by priority: gathering line, birthday, milestones (`markMilestone` -> `progress.days.m_*`: `mothman`, `warden_<id>`, `rare_<id>:<variant>`, restoration flags, `storm`/`fog` recorded overnight), Elias's coat, Gideon on new gear, morning-after weather, past midnight. Said remarks live in `progress.barks` ("npc:key" -> day); milestone/outfit ones are said once, weather ones once a day.
- **Calendar** (`src/data/calendar.ts`, `src/engine/calendar.ts`): `EVENTS` (Ramp Feed Spr 14, Apple Butter Stir-Off Fall 6, Buckwheat Festival Fall 24-25, Old Christmas Win 6) with stall `spot`, once-a-day `activity` (`days.event_<id>`), `stock`, per-NPC `talk`; `eventStop` gathers townsfolk (from `Townsfolk.whereFor`), `eventStallAt`, `morningNews`; evening events stand the Folklore Festival down (`eveningEventToday`). `BIRTHDAYS`/`BIRTHDAY_LINES`: gifts on a birthday count 2.5x (`giveGift`); Elias takes a birthday gift after the finale. Journal CALENDAR page.
- **Photo Album** (`src/engine/album.ts`, `src/ui/album.ts`): `Game.onLogged` (called from `Encounter.finish`) -> `recordPrints` (Gold on first 3 stars, a print per new rare variant) with day/minutes/map/weather; `backfillAlbum` gives older saves archival prints. Journal PHOTO ALBUM page opens it.
- **Companion** (`src/data/pets.ts`, `src/engine/pet.ts`, `src/graphics/petSprites.ts`): `progress.pet` (kind, name, bond, petDay). Adoption once you've been to town (`adoptionTick`: Barney and Mabel `Townsfolk.arrive` from the town road and walk up to you, daytime, then the choice and `NamePrompt`); pets live at the cabin: a house in the yard (`O.PET_HOUSE`: dog house / cat tower / raven perch, placed by `ensurePetHouse`), ambling near it or lounging inside the cabin a few hours at a time (`PetDef.indoors`); press A on the house to take them along (`PetState.along`, reset each morning) and the `Companion` then follows a tile behind in the yard and town (pup and raven also in the wilds; a cat heads home), waits outside doors; they sleep by the stove (or pet bed) 10 PM-6 AM; pup barks toward clues, cat leaves doormat gifts overnight (`petOvernight`), raven perches and caws when `rareOddsUp`. Pet once a day: +15 stamina, +bond.
- **Settings** (`src/engine/settings.ts`, `src/ui/settingsMenu.ts`): text speed (`textRate`), music / SFX volume (`sfx.setVolumes`: separate buses under the master), screen shake (`Game.shake`, encounter shake). localStorage `pbr_settings`, copied into saves (`adoptSaveSettings` only if the device has none). From the title screen and the Journal's CONTROLS & SETTINGS page.

### Pass B: heart scenes, bonds & the Ledger
- **Heart scenes** (`src/data/heartScenes.ts` data, `src/engine/heartScenes.ts` engine): `HEART_SCENES` (id, who, hearts incl. halves, map, `near`, `when(SceneTime)`, hint, lines, give/flag/wear, `special: 'rescue'`). `heartTick` runs with `campaignTick`; one scene a day (`progress.days.scene`), flag `heart_<id>`, earlier scenes per person first; the cast walks over (`Townsfolk.summon`: in through the door or up the trail their route uses, `walkIn`/`entryFor`; nearby folk just step over; if you only just arrived, they were already there) and the scene starts when they reach you. Never pop people in beside the player: use `summon`/`walkIn`, not `hold`, for anyone who isn't already on screen. `sceneWaitingIn` opens a home's door for its scene. Kids' rescue: flag `kids_lost` (cleared overnight), `kidsHiding`, boot `rescueTracks`, a `Sightings.pin`ned Sheepsquatch, `rescueKids` from talk.ts. Keepsakes are `kind: 'keepsake'` items (not giftable); check with `game.keepsake(id)`.
- **Bonds** (`src/engine/bonds.ts`): homestead visitors (3-star cryptids, one a day by `todaysVisitor`, `visit_<id>` day marks, `bond_<id>` flags), Foresight (`days.foresight`, `rareBiome`, `foresightMult` in `rareMult`). Warden arcs: flags `arc_<id>_1` then `arc_<id>`; `O.OLD_TRAP` in the Old Growth; `wardenMount` (chime/rod), `wardenUse` (bell/dish on the cliffs), `awfulTick`; `arcBonus` +25 Trust in the encounter intro. Act III shows them as `optional` objectives (never block the act).
- **Restoration Ledger** (`src/data/restoration.ts`, `src/engine/restoration.ts`): `PROJECTS` with flags `proj_neon`, `proj_station`, `proj_gazebo`, `mine_open`, `proj_chapel` (P5, Chapel Roof & Bell: `churchRoof` art in `townSprites.ts` keyed by `flags.chapel` in `render.ts`, the sign at 28,20 rewritten in `applyRestoration`, and the wet service moved indoors in `church.ts`); `O.LEDGER` lectern in the museum + Workbench choice. `applyRestoration` places `O.GAZEBO` at `GAZEBO` (re-applied on load). Station art/lights/signal key off `proj_station` (old saves with the Grant get it); the mine off `mine_open` (P4 needs flag `finale` + `lamphouse_key`). The Grant halves Ledger coin costs. `friendMult` (Friday story hour), `porchMusic` (Sunday gazebo, `festival` track), `handcarClosed` (6 AM-9 PM, midnight with P2; crank/whistle any hour), `foggyWeekend` ScheduleCtx for merchants.
- `progress.days`: generic once-a-day markers (save field `days`).

### The Deep Seam (post-epilogue mine expansion; full design in `MINE_EXPANSION.md`)
- Gate: flag `finale` + Gideon's `lamphouse_key` + Ledger P4 (`mine_open`). Then the town's `O.LAMP_HOUSE` (interact kind `mine`) opens `LAMP_HOUSE`; the adit portal goes straight to `MINE_L1` once kitted. Maps `MINE_L1/L2/L3` (`src/data/mine.ts`: `MINE_LEVELS` layouts, `MINERS` roster of 12, `LEDGER` pages, builders; `isMineMap`/`isDeepSeam`). Save: `progress.mine` (`MineSave`, `loadMine` for old saves).
- Engine `src/engine/mine.ts` (`mineTick`, `mineArrive`, `mineInteract`, kit actions `toggleShutter`/`soundTap`/`refill`, `passOut`, banking at `O.INOUT_BOARD`, finale at the L3 lift); drawing `src/engine/mineRender.ts` (darkness overlay replaces the day/night lighting on mine maps, mine HUD); art `src/graphics/mineSprites.ts`. Input actions `shutter` (F), `tap` (T), `refill` (R); touch pills `.pill.mine-only` shown via `body.in-mine`.
- Lore: 1914 sealed shift under foreman Amos Garrity; Josef Meissgeier (Walter's uncle, timber-wright) wrote the ledger warnings ("the mountain's tithe of quiet"); Walter translates pages (talk choice). Relatives' barks (`KIN` in barks.ts): Calloway, Haddix, Vance, Kessler. Outfits `miner_coveralls`, `miner_cap`, `brattice_respirator`, `fireboss_slicker`, `lapel_tag` (stamina regen anywhere). Craftable `pitch_torch` (Workbench `r_torch`; `O.TORCH`, placed with the hotbar, not in firedamp) lights a wide circle underground, but in torchlight you're `visible()` to the husks and the Foreman even shuttered. Flag `seam_sealed` closes Level 3. Nothing above ground spawns or changes.
- Second pass (MINE_EXPANSION.md §12): `sfx.spatial` (pan + distance), breathing, `mineStep` surfaces, `uneaseTick`, forward beam/dust/fungus/man-trip lamp in mineRender; `T.CRAWL` (shuttered only, never for entities), flooded drifts (`T.SHALLOW`), `O.COAL_SEAM` + `coal_lump` decoys (`throwCoal`, `alert(..., chewers)`), `O.RIDE_CART` (`rideTick`, `mineBusy`), alcove learning (`MineSave.alcoves`), canary (`MineSave.canary`, `bird_seed`), Almanac (`ALMANAC`, `note()`, `MineSave.seen`), `BankingScene`, `MineMap`, settings `mineMode` (`tune()`), sleeping Chewers before the first bank, `MEMORIAL` event (`days.memorial`), `bar_tempered`, Pippa's `club_badge`, Clara's radio names (`MineSave.aired`), Barney's Sunday tours, `MINE_L4` Old Works with `cave` fishing.

### The Meissgeiers & the old feast days
- NPCs `liesl` (Omi Liesl, baker), `matthias` (woodcarver, Elias taught him), `walter` (Opa Walter, Allgaeu-born herbalist & hiker): `HOUSE_MEISSGEIER` (door 59,53), friends with 3 heart scenes each. Walter survived the March '78 cave-in (Danny traded him his place at the face; Earl Haddix, Ruth's late husband, dug him out); his check 312 hangs in the lamp house until P4. Herb days Tue/Fri at the High Bald on Radio Ridge (`herbDay`), Liesl's Saturday stall (`bakeryStall`); shops `BAKERY_STOCK`/`HERB_STOCK`.
- Folk recipes: `Recipe.taught` (flag + teacher) on the Workbench BLUEPRINTS tab: masks (`taught_masks`, craft to wardrobe), barn star (`taught_barnstar`, `O.BARN_STAR` in the yard calms Snallygaster), Opa's tea at the stove (`taught_tea`). Hat styles `mask` (`HatDef.mask` face), `alpine`, `kerchief`.
- Events (`EVENTS`): `new_year`, `st_martin` (`effect: 'lanterns'`), `belsnickel` + `fasnacht` (`costumes` via `eventLook`; Krampus is only Gideon's costume), `fasnacht` (`effect: 'burn'` -> `days.fasnacht_burn`, `winterBeaten` rolls spring weather), `osterhase` (`effect: 'eggs'`; orchard forage group `only: 'event:osterhase'`). `CANDLE_TREES` Fall 22-Winter 6. `ForageGroup.boost` (herb satchel) / `only`, fed by `Game.forageBoosts()`.

### Town look & room sizes
- Houses' front doors face south, away from Main Street: **Hollow Lane** (y 49) runs along the house fronts with short walks to each door, and connector lanes go up to Main Street *between* the houses (`walk()` in town.ts lays straight segments after the houses, skipping footprints). Never route a path under a building or its roof row (the row above a footprint).
- Building paint stays natural and old-school (no lilac/pink): cedar, white clapboard, butter yellow, sage, red brick, half-timber; the Historical Society is red brick with white columns (windows sit in the bays, columns in front). `facade()` adds corner-board trim, eave shadow, shingle courses and a fieldstone foundation; `window4()` frames in the trim colour with sills and optional shutters.
- Interiors are sized to their furniture: cozy beats big. Rebuilding a room to a new size: add its id to `RESIZED_MAPS` (game.ts) so older saves get its placed things and displayed specimens refunded to the Storage Crate (saves now record each map's `w`/`h`).

### Town life & homes
- **Homes** (`src/data/homes.ts`): `HOMES` (residents, friends who can invite you at 4 hearts, knock/welcome text), `HOME_SPOTS` (sit/morning/bed per NPC), and the 7 furnished interiors (`HOUSE_*`, `STORE_LOFT`, `DINER_ROOM`; map `home: true`, every object's description in `signs`). Doors use `requires: 'home'`, checked by `Game.homeClosed`.
- **Schedules** (`src/data/npcs.ts`): `where(ctx)` returns a `Stop` (`sleep`/`bed` for bedtime, `tag` for situational `lines` and effects); ctx has `weekday` and `wet`. Never return null for townsfolk who live in town -- they should be home or in bed.
- **Movement** (`src/engine/townsfolk.ts`): NPCs route between maps through portals (`hop`), walk to the door on the visible map, take `HOP_SECONDS` per map off-screen, and climb into bed (`inBed`). Town windows light per group from `TOWN_ART` (`litGroups` in render.ts).

### Small details & seasons
- **Decor pass** (`src/data/decor.ts`, run in `getMapDef` before `placeStop`): seasonal wildflowers (`O.FORGET_ME_NOT`..`O.ASTER`), creek stones and trailhead boards; `unblock()` swaps out any solid decor that cuts off ground. New plants belong in `CLEARABLE`/`LINE_CLEARABLE` (handcar.ts).
- **Rail props** (`railProps` in handcar.ts): crossbucks, whistle posts, mileposts beside the traced line (sign text in `def.signs`).
- **Art** (`src/graphics/decorSprites.ts`): `DECOR[key][season]` (null = not showing), `PROP`, `DECAL`. Render sets a module-level `season`; winter snow caps and fall colours are cached recolours of existing sprites.
- **Town buildings** (`src/graphics/townSprites.ts`): `facade(..., wear)` weathers roofs/walls; `ivy()`, `chimneyStack()`, `flowerBox()`, `porchLamp()`. Night variants record glowing windows in `LIT[key]` (`diner`, `store`, `museum`, `house0-2`, `station0/1`), which the renderer turns into small window lights.
- **Ambient life** (`src/graphics/ambient.ts`): stateless, hash/clock driven; fireflies drawn after lighting.

### Homestead decorations & creator outfits
- **Decorations** (`src/data/homestead.ts` `DECOS`, engine `src/engine/homestead.ts`, art `src/graphics/homeSprites.ts` `HS`): crafted on the Workbench HOME tab (`Recipe.homestead`), placed from the hotbar anywhere valid (`where`: `yard` = open Cabin Yard ground off path/garden; `wall` = the cabin's back wall face, hung by facing the baseboard; `floor` = open cabin floor), picked back up with A (interact `'deco'`). Fire pit (lit from dusk, rest once a day `days.firepit`, +bench bonus), chicken coop (Ruth brings hens overnight, flag `hens`/`days.hens`; eggs = `foraged_egg`, `days.eggs`; hens wander by day), lantern post / floor lamp light, park map opens the pocket map, cuckoo calls the hour (`homesteadTick`), family photo text follows `progress.reason`. New material `field_stone` (rocks drop it; Outfitter). Rebuilt rooms refund decor (`decoItemFor`).
- Second wave: porch swing (+20 energy daily), bee skeps (honeycomb every 3 days, not winter; `days.skep_<idx>`), smokehouse (hang raw venison/fish -> smoked overnight; `days['smoke:<id>']`/`['smoked:<out>']`, `SMOKES`), root cellar (`Game.cellar`, 18 slots, `StorageMenu(true)`, saved `cellar`), hammock (nap 1 hr), weather vane (tomorrow's `rollWeather`), chainsaw carvings (Mothman / Sheepsquatch, `Recipe.dex` needs 3 stars), flag pole (`POLE_FLAGS`, `days.flag`), jack-o'-lantern (`field_pumpkin` from the Outfitter), stepping stones (`flat`, walkable), Christmas lights (`where: 'eaves'`, flag `xmas_lights`, shown during `candleSeason`), record player (`RECORDS`, `days.record` overrides cabin music via `recordTrack`), rag rug, pet bed (the companion sleeps there).
- **Creator outfits/hats** (`START_OUTFITS`/`START_HATS` in appearance.ts; all `starter` so they're in the wardrobe): new outfit styles `tee | dress | gown | stripes | union | blazer | overalls | camo` with optional `OutfitDef.legs` (`pants | ripped | stripes | skirt | gown`, own colours/shoes); hat styles `beanie | sunhat | tophat | cowboy | flowers | veil | stripecap`. One-time townsfolk remarks per fun outfit (`DRESSED` in barks.ts).

### The drive up (New Game intro)
- `src/ui/driveIntro.ts` `DriveIntro` (opened by `playIntro`): one letterboxed, animated cinematic drawn from the palette (the world stays hidden): the circled ad, the storm legend (Elias's lantern, a Sheepsquatch in the lightning), Barney's pickup on the parallax mountain road (WV / Quiet Zone / Pine Hollow signs, the blinking tower), the windshield view (pseudo-3D road) where Barney asks why you came (his Dialog sits over the moving scene; sets `progress.reason`), red eyes in the headlights, then the arrival at the cabin with your own sprite. B skips to the question, then to the end.

### Install prompt & save safety
- `src/ui/installTip.ts`: in a plain browser tab (`isInstalled()` false), a Home Screen / install guide opens over the title at launch until "Don't remind me" (`pbr_install_tip`); steps per platform (device tabs iPhone/iPad, Android, Computer; the detected one opens first with its own browser steps), INSTALL NOW when the browser fires `beforeinstallprompt`, and the note that the installed app keeps its own save (EXPORT/IMPORT or ACCOUNT to move it). Title option HOME SCREEN APP reopens it; `?installtip=1` forces it (skipped under `navigator.webdriver`).
- `isPlayableSave` (save.ts) guards every load path; a damaged save keeps the player on the title with a message, and `writeSave` copies it to `pbr_save_v1_damaged` before writing over it.
### Field Manual & Next Steps (`src/data/manual.ts`, `src/engine/hints.ts`)
- `MANUAL` is the Journal's plain-words list of every system (film & darkroom, wild clues, hunting bow/rifle, trust, sleeping, town, service, workbench, restoration, weather, the Deep Seam behind `show`). `leads()` builds NEXT STEPS from the save.
- Unread entries are marked with a star: reading one (A, or a tap via `More.on` in `readMore.ts`) sets `manual_read_<id>`, and NEXT STEPS prints how many are unread.

### Film & the darkroom (`src/data/film.ts`, `src/engine/film.ts`)
- Every Flash Photo spends a roll and calls `exposeFilm` (`encounter.ts`): the frame remembers its cryptid and the map it was shot on (a ring of 24), and the first frame ever shot sets `film_hint` and says in the viewfinder that Clara develops film over the diner.
- Clara's FILM line (`talk.ts`) drops exposed rolls off (free: the university pays for the chemicals) and hands the negatives back the next morning. `developFilm` runs in `overnight` and adds the pickup line to the SleepSummary.
- `collectFilm` reads up to 3 negatives a visit and marks every species in the Dex (`dex[id].rumor`). Each read names a cryptid that shares the map the frame was shot on, its hours, its ground and its favourite lure, preferring species you have not logged. State lives in `progress.film` (saved).
- The loop must not be chance discovery: the General Store and Diner counters both name the darkroom, Gideon and Clara chat about it, and the first exposure says so in the viewfinder.
- **Wild frames** (no encounter): `decorate()` places one or two `O.WILD_FRAME` spots per wild map (tracks, a rubbed tree; off trails, near cover). Facing one and pressing A opens `wildShot` (`engine/film.ts`), which spends one roll and pushes a frame with `wild: true`. `collectFilm` routes those to `readWild`: a hunch about hours, ground and bait, never a name and never a Dex rumor. `BagMenu` shows shot / darkroom / ready counts under its header.

### Faith in Pine Hollow (Reverend D. Garrett)
- `src/data/church.ts` holds the circuit rider's sermons (one a week), public-domain hymns, the service hours (Sundays 11:00-11:50, dry weather) and the spot (the chapel walk at 27,21). `src/engine/church.ts` runs the service: sermon, hymn choice, blessing, +25 energy, `days.service`, and the calm buff for the day (+20% Trust). The first service gives the `order_of_service` keepsake.
- **Chapel nave (`CHAPEL_INT`, `buildChapel` in town.ts, `src/engine/chapel.ts`):** the town door (27,19) is a `requires: 'chapel'` portal, locked until P5. Inside: pews (`O.PEW`, sit to rest once a day, or "wait out the rain"), lectern, hymn board, bell rope (4 pulls a day, not 22:00-06:00), brass plaque (date from `days.m_proj_chapel`), memorial stone (twelve names, 1914; counts `mine.tags` 'out'). `serviceVenue` (church.ts): before the roof the service is in the yard (dry weather only); after it, it is in the chapel every Sunday in any weather unless there is a reason to be outdoors (graveside for the twelve after `m_seam_sealed`, flag `graveside_done`, four bell tolls; Decoration Day Spring 21 and Homecoming Summer 14 in fair weather). NPC `CHAPEL_SEATS`/`churchStop`, `ScheduleCtx.mark`; heard sermon titles in `progress.sermons`. Old (pre-roof) text follows: the chapel stays locked until the town funds P5; the service is in the churchyard, and the sign says so. NPCs with a `CHURCH` seat in `npcs.ts` (Agnes, Ruth, Sam, Pippa, Liesl, Walter, Matthias, Barney, Toby, Clara, and Elias after the finale) walk over for the hour; rain cancels it and Garrett takes dinner at the diner instead. With `proj_chapel`: the service is inside, rain no longer cancels it, the first sermon's padlock line is replaced by `Sermon.afterRoof`, `SERVICE_OPEN_ROOF`/`SERVICE_BLESSING_ROOF` are used, and `sfx.churchBell()` rings at the close. The door text becomes `CHAPEL_DOOR_ROOF` (game.ts structure case).
- Garrett is Sunday-only (his `where` returns null the rest of the week), so he never blocks a schedule. His sprite is the `longbeard` hair style plus the `npc_preacher` outfit (black coat, white shirt and studs, suspenders, black slacks) and `npc_widebrim` hat; `speaker.ts` has his alias and voice. Keep the religious content warm and non-doctrinal: the sermons are about the town's dead, its jars of oil, and leaving the woods their room.

### Record, prints, weather sound & text size
- Journal `record` page (RANGER'S RECORD, `menus.ts`): tallies from the save (`progress.sermons`, dex, film, donations, mine tags). Framed Print deco (`O.WALL_PRINT`, `deco_framed_print`): A shows a Gold print picked by tile hash from `progress.album` (`stampOf`/`captionOf`).
- Sound: `sfx.rainIndoors` / `rainTin` (chapel once roofed) in `updateAmbience`; `sfx.bellFar` on Sundays 10:55 (`days.bellcall`); `sfx.hymnTune(id)` at the service; porch radio Saturday/Sunday lines. Setting `textSize` ('normal' | 'large'): large Dialog is scale 2 and pre-split into 4-line pages.

### Field risk (`src/engine/risk.ts`, `src/engine/stalker.ts`)
- `dangerOf(id)`: shy / trick (`albatwitch`, `pukwudgie`, `wampus_cat`, `hodag`, `hopkinsville_goblin`) / danger (`snarly_yow`, `dwayyo`, `ozark_howler`, `bray_road`, `sheepsquatch`, `jersey_devil`, `skunk_ape`, `awful`, `pigman`) / `wendigo` / `indrid` / `mothman`. Encounters stay non-violent on the player's side.
- Startle 100 on a dangerous one (`charges()`: risk on, not `safeMap` = town/yard/indoors, no apex outfit) -> outcome `forced`, then `afterEncounter` -> `knockout`: coin loss capped at 25%, loose stacks (bait/forage/crop/food) half spilled into `progress.spill` + `O.SPILLED_PACK` (interact `spill`, `takeSpill`), rescuer by region (`rescued_<npc>` day -> bark `RESCUED`/`HEARD`), wake at the cabin (+3 h by day; at night `Game.wakeAfterKnockout` = overnight + late start). `days.shaken` (+2 passive Startle) cleared by eating `food`, a pew rest, the service, or sleep. Wendigo: lost walk home + porch frost. Indrid: +1 hour, moved on the Ridge. Mothman: tomorrow's weather omen. Tricksters: `theft` -> `progress.stolen` -> `returnsOvernight` (to the crate).
- `Stalker`: dread builds on wild maps at night away from `LIGHTS` (lamp, lantern post, fire pit, torch, pylon, handcar stop), slower with lantern upgrades; footsteps, growls, eyes (`eyesNow`), then a `knockout` once a night (`days.stalked`). Warnings: dangerous clues always show red eyes, other eyes are amber/green; ambience hushes near them; the pup growls. Setting `risk` (`gentle` | `standard` | `wild`); manual page `danger`.

### Character pass (presence, oddities, voice)
- `src/data/presence.ts` + `src/engine/presence.ts`: night sounds at the cabin (`nightSoundTick`), porch evidence overnight (`days.ev_<id>`, explained on first log via `evidenceSolved`), listener calls (`listenerCall`, porch radio), Dex radio rumors (`rumorLine`), RECORD count of unexplained.
- `src/engine/oddities.ts`: raccoon in the crate, first frost, rainbow after a storm (`odditiesOvernight`), first fireflies, R.'s six letters in hollow logs (`rLetter`, `days.rletters`), `GhostLight` (4 hops then a cache), weekly bad day (`badDayNpc`, bark + `badDayThanks` on a gift), station traveler (`travelerTick`, trade).
- `src/engine/gazette.ts`: Gazette at the diner counter, `boardNote` on the Bulletin Board. `src/data/voice.ts` `voice(key)` for everyday system lines. Footprints (`Game.prints`), breath puffs, boardwalk creaks, `screenDoor`/`heavyDoor`, mailbox flag (`OBJ.mailbox[0|1]`), stove sparks, regional ambience in `updateAmbience`, seasonal title (`TitleScreen.drawSeason`).
- Details: deer `freeze` state (wildlife.ts) before bolting; `Game.wetT` darkens the boots (`wetBoots` in render.ts); rain barrel level `days.barrel` 0-3 (`OBJ.barrel[level]`, fills with rain, `refill(..., true)` draws it down); unmade bed until noon (`days.slept`, `OBJ.bed[1]`); porch swing sways ~8 s after use (`swungAt` in homestead.ts); `Game.hawk` shadow in the yard; `Game.wisp` decorative bog wisp (`wispTick`); Wendigo frost prints on the porch steps (`days.frost_porch`); the station traveler is drawn on the platform (`travelerPos`/`travelerLook`, walks in 9:00, leaves 17:00) and talked to with A (`travelerAt`/`travelerTalk`).

### Ranger skills, professions & quality (`src/data/skills.ts`, `src/engine/skills.ts`, `src/ui/skillsMenu.ts`)
- Skills `tracking | fieldcraft | fishing | homestead | folklore`: XP in `progress.skills`, levels 1-10 from `XP_AT`, `gainXp` (level-up toast + `sfx.levelUp`), perks per level in `PERKS` (checked with `skillLevel(game, s) >= n` where each system lives), skill-gated recipes via `Recipe.skill` (shown LOCKED in the Workbench/stove). Professions at 5 and 10 (`PROFESSIONS`, `progress.profs['<skill>5'|'<skill>10']`, checked with `prof(game, id)`); `pendingChoice` opens `ProfessionChoice` after bedtime and from the Journal SKILLS page (`SkillsMenu`). XP that is counted, not hooked (manual pages, Almanac, heart scenes) and a one-time backfill for older saves live in `skillsTick` (flag `skills_seeded`).
- XP sources: clue approaches (sightings `engage`), wild frames, logging (`onLogged`), forage/apples/hollows/clearing/snares/Workbench crafts, fishing (`ui/outdoors.ts`), tilling/watering/harvest/eggs/honey/smokehouse/stove, donations/service/manual/heart scenes.
- Profession hooks: patient (encounter `addTrust` for document/stealth), nightwalker (sightings wary + stalker rate), quiet/naturalist (encounter intro / Gold photo threshold, specimen price), shadow (sightings `onStep`), ridge (`terrainMult`), forager/botanist/dowsing (`dowsingTick`), tinker (`craft`), outfitter (`doBait`), salvager (`SCRAP` drops), angler/stillwater/trophy/bogfisher (fishing), preserver (`ARTISAN` prices), greenthumb (overnight growth + crop odds), cellar (smokehouse), stockman (`rollQuality` animal/orchard), chronicler (friends.ts), scholar (donation stipend), keeper (`calmActive`), intuition (`wildShot`). Systems not built yet (artifact spots, tree tapping, goats/cows, artisan machines, fertilizer, geodes) should call `gainXp` / `rollQuality` and check these professions when they arrive.
- Quality: `Stack.q` (0 plain, 1 Silver, 2 Gold; absent = plain, so old saves load unchanged). `Inventory.add(id, n, q)` stacks only matching grades; `remove` takes the plainest first; `canFit(id, q)`. `rollQuality(game, 'crop'|'forage'|'fish'|'animal'|'orchard')`; `QMULT` 1 / 1.35 / 1.75 for ship price (`sellPrice`) and energy (`eat`), `QGIFT` 1 / 1.15 / 1.35 for gifts (`giveGift(..., q)`). Badges: `qualityBadge` in hud.ts (hotbar, bag, crate); the bag shows the grade and real sell price.

### Artisan machines, taps, cabin rooms & the home darkroom (`src/data/artisan.ts`, `src/engine/artisan.ts`, `src/graphics/artisanSprites.ts`)
- Machines are homestead decos with `machine: true` (`deco_kettle|press|mill|canner|still`, objects `O.KETTLE`..`O.STILL`), placed in the yard or `ARTISAN_SHED`; `decoInteract` hands them to `machineInteract` (start a `MACHINES[id].recipes` batch from bag/crate/pantry, check, collect). State: `progress.artisan.machines['<map>:<idx>'] = { out, n, ready }`; sprite state from `machineState` (idle / working with steam / ready with a glint). Cellar Master makes batches and aging 25% faster.
- Tree taps: item `tree_tap` used on `O.MAPLE` / `O.BIRCH` / `O.PINE` (`tapTree`), collected with A (`tapInteract`), `progress.artisan.taps`; maples and birches are converted from some oaks in the yard, trail and old growth by `plantMaples` (maps.ts); tapped trees draw a pail (`withPail`, `AS.maple/birch[fall + 2*tapped]`).
- Cabin upgrades (`CABIN_UPGRADES`, Workbench HOME tab rows): `orderUpgrade` pays now, `upgradesOvernight` sets `cabin_<id>` next morning, `applyUpgrades` opens/closes the doors (cabin west wall 0,5 -> `CABIN_KITCHEN`; east wall 12,4 -> `CABIN_STUDY`; stairs 2,9 -> `CABIN_CELLAR`; the yard shed door -> `ARTISAN_SHED`) on load, new game and overnight (map defs are cached, so it reverts too). Kitchen: `O.BIG_STOVE` (stove menu with `Recipe.kitchen` recipes) + `O.PANTRY` (`Game.pantry`, saved `pantry`, counted by `haveCount` and used by `craft`). Study: wall/floor decos allowed (`HOME_ROOMS`), `O.KEEPSAKE_SHELF`, `O.DARKROOM`. Cellar: six `O.AGING_RACK` (`progress.artisan.racks`, `AGEABLE` goods step a grade every `AGE_DAYS`).
- Home darkroom (`darkroomInteract`): needs the study and 3 hearts with Clara (flag `darkroom_taught`, 6 `darkroom_chems`); develops exposed rolls overnight through the same `dropFilm`/`developFilm` pipeline, one packet a roll; reading strips at home needs Folklore 6 (`collectFilm` with Clara's own lines filtered), otherwise they go to Clara. `lantern_fuel` in the Deep Seam `refill` fills the lamp and halves its burn for the day (`days.fuel_slow`).

### Releases & the what's-new notice
- **Every player-facing update that goes live gets its own review popup.** In the same commit as the change, edit `UPDATE` in `src/data/updates.ts`: a fresh `id` (one per release, never reused), a `kicker` naming the update, and `notes` written for the player. Add `preview` (cryptid sprite ids) only when the update is about the sprites themselves; leave it out for anything else and the card renders text-only.
- The id lives in the build, so the note can only appear once the new build is actually live. `src/ui/updateNotice.ts` shows it once per id on the title screen (localStorage `pbr_update_seen`), only to players who already have a save, and `?update=1` forces it. Leave the id unchanged for a build with nothing player-facing to announce.
- Before handing a release over: `npm run build`, then open the build with `?update=1` and read the card.
 for Claude Code  
Build and verify cleanly in phases so the repository always compiles with zero TypeScript errors:  
- **Phase 1:** Scaffold Vite + TypeScript project (`vercel.json` if needed, strict `tsconfig.json`). Build the 16-color sprite baker, modular player outfit renderer, particle system, Web Audio chiptune synthesizer, smooth scrolling camera, `CABIN_YARD` (64x64) + `CABIN_INTERIOR`, 36 farmable garden plots, tool swings (Hoe, Watering Can, Machete), and Day/Dusk/Night clock.  
- **Phase 2:** Build `PINE_TRAIL_AND_ORCHARD` (80x80), `CRANBERRY_BOG_AND_SPRINGS` (88x80), `OLD_GROWTH_AND_SAWMILL` (90x85), and `RADIO_RIDGE_AND_CROSSROADS` (80x85) with biome encounter tables, all 36 cryptids (with 2-frame sprites & Rare Variants), the GBC turn-based Encounter Engine, and the Cryptid-Dex UI.  
- **Phase 3:** Build `PINE_HOLLOW_TOWN` (84x72) + interiors (Diner, Outfitter, Historical Society Museum, Broken-Down Train Station, Coal Mine Gate), the 6 scheduled NPCs, Lost Pet / Missing Hiker / Bulletin Board quest tracker, Historical Society donation pedestals & wearable outfits, Workbench crafting, and Traveling Merchants.  
