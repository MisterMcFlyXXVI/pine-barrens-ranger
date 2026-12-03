# Pine Holler Ranger — Review: The Ranger's Rail Pass (High Barrens + Tidewater)

**Status:** Live on `main` (commit 04aced3), December 2026. Clean production build; automated checks pass (reachability, rail trips, tide, regressions).
**What it is:** The first two "away" regions outside Pine Hollow, reached by train from the restored depot. Each is a multi-day trip with its own maps, creatures, kit, NPC storyline, stamp card and cosmetic rewards. Nothing in them is required to finish the main game.

Commits, in order:
1. `624207d` — Rail Pass hub + Stop 1, the High Barrens
2. `a9764fc` — Stop 2, Tidewater
3. `e2e1e04` — Tidewater coast art/life pass
4. `04aced3` — High Barrens Alpine art/life pass

---

## 1. The Rail Pass (shared system)

- **Unlock:** Act III + Ledger project P2 (train station restored) + the County Restoration Grant (restores the rail car). Then Opa Walter meets you at the depot and opens Stop 1.
- **Tickets:** at the ticket booth, the rail car or the expansion rail portal. Trains run 7 AM–5 PM. Departure is blocked on the epilogue day or when a timed story beat is due within a day (so trips can't make you miss story).
- **Fares:** High Barrens 150g first trip / 100g after. Tidewater 250g / 150g. Tidewater's `honorary_pass` keepsake halves repeat fares at both stops.
- **Being away has costs:** days pass at home. Unsprinklered beds dry out and crops wither after 3 dry nights. Gideon tends hens, barn animals and the pet for 1g each a night, billed on return (he waves off what you can't pay). The pet stays home. The main finale can't happen while you're away.
- **Train cinematic:** a Shay engine and cranberry car on a parallax grade, mountain version for the Barrens and a flattening coastal version for Tidewater. Hold A to speed up, B to skip. A trip summary card plays on the town platform when you come home.
- **Regional Dex:** a separate REGIONAL tab (R1–R6 Barrens, C1–C5 Tidewater). These creatures never count toward the 37-species Holler Dex, museum, album or milestones, so the core completion numbers are unchanged.
- **Kit tray:** a HUD strip under the energy bar showing the stop's issued gear. Each stop has a "satchel" for regional goods that never enter the main bag. Leftovers are bought back at 80% when you go home.
- **Stamp card:** a Journal page per stop (RAIL PASS), plus Field Manual pages, NEXT STEPS hints and Encyclopedia entries.
- **Safety:** both regions are "safe maps": no night stalker and no knockouts.

---

## 2. Stop 1 — The High Barrens (Allegheny highlands, Dolly Sods / Seneca Rocks / Helvetia inspired)

**Maps**
- `BARRENS_VILLAGE` (48x40): a Helvetia-style Swiss/German settlement.
  - Station platform with a departure board.
  - The Hutte: a lodge with bed and save.
  - The Kaeserei: a cheese shop that buys regional goods and sells a postcard and roesti.
  - The Mountain Hall, with a Saturday dance 6–10 PM.
- `BARRENS_PLATEAU` (72x72): Dolly Sods-style heath.
  - The Allegheny Front escarpment, with CCC steps, a scree chute and ledges.
  - Raven Rock rope lookout.
  - Bald Knob, with a cairn.
  - Sphagnum bogs and a brook.
  - Walter's forager's hut: deliberately a small shed, not a house, since he lives in Pine Holler.
  - A hidden moonshiner's hut.
- `BARRENS_CRAGS` (64x64): Seneca-style sandstone fins.
  - The Chimney Fin iron ladder.
  - The Eyrie rope.
  - An old prospect adit.

**Creatures (R1–R6), each with honest real-world lore**
- Wolpertinger
- Elwetritsch
- Moosweibchen
- Tatzelwurm
- Bergmoench
- Nachtkrapp

**Kit**
- **Crampons:** no slope or rock slowdown, and half climbing cost.
- **Satchel.**
- **Loden Cape:** from Walter's first scene. Without it, the high wind costs energy.
- **Alphorn Call:** from the village alphorn stand. Usable once an hour; it summons a clue from an alpine creature and doubles as an encounter signal.

**Story: Opa Walter and his Great-Uncle Josef**
1. **Part 1, at the hut.** It was Josef's 1913 survey shanty. Josef's letters are why Walter came up from Pennsylvania in 1962. Walter gives you the cape and the roesti recipe.
2. **Part 2, the cairn on Bald Knob.** Josef's tin and plumb-bob.
3. **Part 3.** Why Walter stayed after the 1978 cave-in. Rewards: the `plumb_bob` keepsake and the `loden_coat`.

The story is consistent with the Deep Seam lore: Josef built No. 3's timber cribs and never went underground after 1914.

**Art and life pass (latest commit)**
- **Six new Alpine buildings:**
  - The Hutte as a Swiss chalet: stone base, log upper storey, stone-weighted shingle roof, heart-cut balcony, geraniums.
  - The Kaeserei, half-timbered over a sandstone shop floor, with a pretzel sign.
  - A geranium cottage.
  - The "hearts house" in Allgaeu shingle, with green heart shutters and a painted facade panel.
  - The Mountain Hall, with a turret and verdigris onion dome.
  - The moonshiner's slab hut.
- **Village props:**
  - Maibaum (maypole).
  - A carved wooden fountain (Brunnen), animated.
  - A wayside shrine with flickering candle.
  - Hay-drying racks (Heinzen).
  - A woodpile wall (Beige).
  - Bee hives.
  - A root cellar.
- **Terrain:**
  - The Allegheny Front now has buttresses and bays.
  - Irregular rock outcrop clusters and new 2x1 sandstone tors.
  - The crag fins wander, thicken and break into pillars.
  - A 3x2 hay barn (Heustadel) stands on the lower heath.
- **Hidden moonshiner's hut:**
  - It sits in a laurel-and-spruce thicket in the plateau's southeast, with one gap round the back.
  - There's an outdoor still outside and an interior with still, jugs, cot and a tally book signed "I.V. — PINE HOLLOW". That ties it to the moonshine ledger you can dig up in the home yard.
  - Finding it earns the hidden stamp "THE DRY YEARS". The hint is a 1921 newspaper clipping on the village board.
- **Ambient life:**
  - A sheep flock grazes a different upper-heath pasture each day (not in winter) and ambles away from you.
  - Groundhogs sit up when you approach, then dive into their burrows.
  - Ravens wheel over the crags and the Front, with moving shadows.
- **New Encyclopedia entries:** Maibaum, Alpine house building, gentian schnapps.

**Rewards (all cosmetic)**
- `tyrolean_hat`, for logging all six.
- A Wolpertinger yard decoration, for logging three.
- A postcard decoration.
- Pennant bunting for the cabin eaves.
- The record "Allgaeu Zither Waltz", from the dance.
- Stove recipes: roesti and blueberry kuchen.

**Stamps (10)**
- ALL ABOARD
- THE HUT
- BALD KNOB
- WHY HE STAYED
- LAENDLER (dance)
- CHIMNEY FIN
- RAVEN ROCK
- THE DRY YEARS (hidden)
- THREE LOGGED
- ALL SIX

---

## 3. Stop 2 — Tidewater (Chesapeake terminus of the C&O, Newport News coal-pier inspired)

**Unlock:** Barney brings a manifest to the depot once Stop 1 is open and Walter's story is finished (or from Act IV).

**Signature mechanic: a real tide**
- The tide cycle is 745 minutes, so high and low water come about 50 minutes later each day, as on a real coast.
- There are four phases (LOW / RISING / HIGH / FALLING) and three new ground types that flood at different levels:
  - Dry sand.
  - Mudflats and tide pools.
  - Sandbars, which are only dry near dead low.
- Flooded ground renders as water and blocks walking.
- **Sea fog:** foggy weather, or 4–9 AM two days in three.

**Maps**
- `TIDEWATER_VILLAGE` (56x44):
  - Platform and departure board.
  - Mrs. Pearce's boarding house, with Friday shanty night 7–10 PM.
  - The oyster shanty and chandlery (shop).
  - A walk-in lighthouse, lit at night.
  - The ruined C&O coal pier.
  - Boardwalk, beach and harbor flats.
- `TIDEWATER_MARSH` (72x64):
  - Cordgrass and tidal guts.
  - Mud pannes and hummocks.
  - A boardwalk loop.
  - A tide-gauge house and a duck blind.
  - Oyster beds.
- `TIDEWATER_BAY` (72x64):
  - Beach and tide pools.
  - Cedar Island, with a sandbar causeway.
  - A sandbar chain out to the wreck of the S.S. Hinton.
  - Bell buoys.
- **Reachability is tested at every tide:**
  - The village, marsh and mainland beach are walkable at any tide.
  - Cedar Island and the wreck are on foot only at low water.
  - Everything can be reached by skiff at any tide.

**Kit (all issued on arrival)**
- **Skiff:** row over open or flooded water, a little slower than walking.
- **Oyster tongs:** work a bed once a day near low water.
- **Foghorn:** pushes back sea fog for 2 hours and calls a coastal creature's clue; it is also an encounter signal.
- **Tide table:** shown in the HUD.
- **Basket:** the satchel for this stop.

**Creatures (C1–C5), lore hedged honestly in-game**
- **Gloucester Sea Serpent:** based on the 1817 sightings and the Linnaean Society report.
- **Hooper Strait Phantom:** the game's own creature, built from Atlantic ghost-ship lore. The text says so.
- **Tidewater Mermaid:** colonial sea-maiden lore; John Smith's 1614 sighting is hedged.
- **Teach's Light:** Blackbeard at Ocracoke, 1718.
- **Selkie:** Orkney, Shetland, Faroese and Irish lore. Its crossing to the bay is flagged as invention.

**Fishing:** a new "bay" water type with blue crab, oyster toadfish and striped bass.

**Story: Captain Maeve Callahan, the lighthouse keeper**
1. **Part 1.** The collier S.S. Hinton was lost in fog in November 1927, carrying Pine Hollow No. 3 coal. Maeve's grandfather was the mate. She gives you the corn-cakes recipe.
2. **The wreck chest.** You dig it out at dead low water and find the Hinton's bell.
3. **Part 3.** The keeper's cut log page shows eleven men were taken off alive, but an underwriters' agent paid the keeper to record them as drowned. This part also ties in the C&O's 1934 "Chessie" calendar.
   - Rewards: a ship in a bottle, the Honorary Pass, a tide-bell yard decoration and a fisherman's sweater.

**Art and life pass**
- **Six coastal buildings:**
  - The boarding house, with a storm-window porch and widow's walk.
  - The chandlery.
  - The Ashby house on stilts, for flooding.
  - A soft-crab shanty built over the harbor.
  - The Tylers' Cape Cod.
  - The Cedar Island life-saving station.
- **A beached bugeye**, the *Ida May*, half-buried on the bay beach. Deadrise workboats are moored in the harbor.
- **Shorelines** are noise-driven and ragged, with Sandy Hook and Gull Rock. Sand has shell and wrack-line variants.
- **Shore dressing:** riprap, driftwood, snow fencing, a clothesline, a buoy tree, an anchor and a shanty sign.
- **Ambient life:**
  - Foam laps every wet/dry edge.
  - Ghost crabs bolt for their burrows when you get close and stay in while the tide covers them.
  - Fiddler crabs work the exposed flats.
  - Sandpipers run ahead of you along the waterline.
- **Sound and music:** its own music track, plus gulls, surf and a distant bell buoy.

**Rewards (all cosmetic)**
- `souwester_hat`, for logging three.
- `fisherman_sweater`.
- A lighthouse print for the cabin wall.
- A tide-bell yard decoration.
- The record "Chesapeake Capstan Shanty", from shanty night.
- Stove recipes: corn cakes and hardtack.

**Stamps (9)**
- TO THE BAY
- THE KEEPER
- THE OUTER BAR
- ELEVEN LIVING
- TONGER
- FOGHORN
- CAPSTAN
- THREE LOGGED
- ALL FIVE

---

## 4. Player-facing notice

One what's-new card, id `2026-12-rail-pass-tidewater`, covers Tidewater, the coast pass and the High Barrens pass. Players with an existing save see it once on the title screen.

---

## 5. Honest notes, limits and things to watch

- **How it was tested:** automated reachability tests, trip simulations and headless-browser screenshots. It has **not** been play-tested on a real phone yet, so touch feel for the skiff and kit tray is worth checking.
- **Rope-only signs:** the two rope-only lookout signs (Raven Rock, the Eyrie) can't be read without a climbing rope. This is by design.
- **Object ids:** only one object id (255) is left. New scenery is added through the shared `O.SCENERY` object with a key, rather than new ids. Any future expansion that needs many new object types will need a larger id space.
- **Dex scope:** regional creatures are intentionally kept out of the 37/74 Holler Dex totals, the museum and the album. If a future design wants a "grand total", that would be a deliberate change.
- **Being-away costs** (withering, the caretaker fee) are mild by design. Worth watching whether players find them too punishing or too easy to ignore.
- **Ideas not built yet:**
  - A Stop 3.
  - Seasonal changes for the away regions; the sheep leave in winter, but little else changes.
  - Regional creatures visiting the homestead.
  - Selling regional goods in town.
