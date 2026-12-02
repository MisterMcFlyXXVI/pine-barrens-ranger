# Design Brief: "The Ranger's Rail Pass" — Train Trips out of Pine Holler

*A summary of the owner's direction, for turning into step-by-step build instructions.
It describes what to build and the rules it must follow, not how to code it line by line.*

---

## 1. The game today (context for whoever writes the instructions)

**Pine Holler Ranger** is a browser game:
- Built with Vite, strict TypeScript and HTML5 Canvas, and deployed to Vercel.
- **No image or audio files.** Every sprite is drawn in code from a fixed **16-colour palette**, and every sound is synthesised.
- It plays like **Stardew Valley** (farming, crafting, townsfolk, seasons) crossed with **Game Boy Color Pokémon** (grid movement, a 37-species Cryptid-Dex, turn-based "pacification" encounters filmed through a camcorder).
- It is set in **Pine Hollow ("Pine Holler"), West Virginia**: coal camps, the C&O railroad, the radio Quiet Zone.

The repository's `CLAUDE.md` is the authoritative description of every system. Read it before writing instructions. The parts that matter most here:

| Existing system | Where | Why it matters for trips |
|---|---|---|
| The train station, Barney Finch (retired stationmaster), the restored rail car | `src/data/town.ts`, Restoration Ledger P2 (`proj_station`), the County Grant | The rail car's portal (`EXPANSION_RAIL`) is a stub left on purpose for this feature |
| Handcar fast travel between valley regions | `src/data/handcar.ts` | The trip train is a different, longer-distance service; don't confuse the two |
| Story acts and campaign | `src/data/campaign.ts`, `src/engine/campaign.ts`, `src/engine/story*.ts` | Trips open **before** the finale, so they must fit the act structure and the story flags |
| Days passing while you're away | `awayDays()` in `src/engine/storyBeats.ts` | Already simulates overnights while the player is gone |
| Tools and forge tiers, gear tiers | `src/data/gear.ts`, `src/engine/forge.ts`, `progress.tools` | Your own tools go on the trip |
| Wardrobe (outfits and hats), keepsakes, homestead decorations | `src/data/outfits.ts`, `kind: 'keepsake'` items, `src/data/homestead.ts` | This is where the take-home rewards live |
| Cryptid-Dex, lore, Hollow Encyclopedia | `src/data/cryptids.ts`, `src/data/lore.ts`, `src/data/encyclopedia.ts` | Regional creatures need honest lore and encyclopedia entries |
| Elevation: cliffs, ledges, steps, ropes, ladders | `src/engine/climb.ts` | Mountain stops should reuse it |
| Map builders and portals | `src/data/mapgen.ts` (`Builder`), `src/data/wilds.ts` | New regions are built the same way |
| Opa Walter Meissgeier (born in the Allgäu, a herbalist and hiker) | `src/data/npcs.ts`, heart scenes | Host of the first stop |

---

## 2. The feature in one paragraph

Once the station and rail car are restored, **Barney runs a passenger service out of Pine Hollow**. Each destination ("stop") is a **small village plus one or two large area maps**, with:
- a host character;
- its own regional creatures (real folklore only);
- regional forage and fish;
- a short story;
- **regional equipment** you're issued on arrival and that is **taken back when you go home**.

You bring your own tools. What you bring home are **rewards that don't break the Holler's balance**: cosmetics, decorations, keepsakes, Dex and Encyclopedia pages, recipes and stories.

---

## 3. Owner's decisions (fixed)

1. **When it opens:** **before the main campaign ends**, "at some point" mid-to-late story. Proposed trigger: Ledger P2 (station) restored *and* the County Grant's rail car, and the campaign at Act III or later. The instructions should pick the exact gate and make sure it never blocks or spoils the finale.
2. **Shape of a stop:** **a small village (with a few interiors) plus 1–2 area maps.** Not a full-size valley.
3. **Creatures:** **real folklore only.** No invented creatures at any stop.
   - Every regional creature must come from documented folklore, with an honest legend text: say when a source is thin or a known hoax.
   - Where a legend belongs to a specific people, name them.
   - Fiction (for example Lovecraft's own creations) is *not* folklore and is excluded.
   - The owner is also unhappy that two existing Holler creatures were invented: **the Bog Polliwog (No. 11)** and **the Weaver (No. 35)**. Replacing them is a separate, optional follow-up (see §9).
4. **Tools:** you **bring your own tools** (hoe, can, axe, pickaxe, scythe, rod, camcorder and so on, at their current forge tiers).
5. **Regional equipment:**
   - Each stop **issues special equipment you use there**.
   - It is **taken back when you return** to Pine Holler and never appears in the Holler.
   - It must not be storable, sellable, giftable or smuggled home (crate, cellar, bin and so on).
6. **Take-home rewards:** **cosmetics or similar** that go back to the Holler. The owner is open to ideas; see §6.

---

## 4. The Trip Loop (how a trip should feel)

1. **Booking:** at the station, Barney (or a ticket board) lists open destinations, the fare, and how many days the trip takes. Some stops are unlocked by story or friendship (for example, Walter invites you).
2. **Departure:** a short travel cinematic: the rail car, the window, the landscape changing. The existing intro "drive up" in `src/ui/driveIntro.ts` is the model.
3. **On arrival:**
   - The host meets you.
   - **Regional gear** is issued into a separate, clearly marked loadout: a "regional kit" slot or tray. It is never mixed into the normal bag in a way that can leak.
4. **Playing the stop:** explore the village and area maps, meet the regional creatures (same encounter system), forage and fish regional things, and follow the stop's story thread.
5. **Time:**
   - Days keep passing back home while you're away (crops, mail, animals), as with `awayDays`.
   - **Decide and document** whether the trip has a fixed length or you choose when to go home. Either way, warn the player before leaving if the farm will be untended.
6. **Coming home:**
   - Regional gear is collected, and any regional-only items are handled (see §5).
   - Rewards are confirmed on a summary card.
   - Barney drives you back up from the depot.
7. **Repeat trips:** a stop can be revisited. Story and Dex completion carry over; regional gear is re-issued each time.

---

## 5. Rules and edge cases the instructions must cover

### Your things
- **Your own items:** your bag goes with you. The Storage Crate, cellar, pantry and machines stay home and keep working.
- **What may come home:** items found at a stop that are *regional-only* (for example a regional forage good used by regional gear) must either be marked "stays here" and left at the stop, or turn into a home-safe equivalent. Pick one rule and apply it everywhere.
  - A *regional cash crop/forage* can be sold at the stop's own shop.
  - Only items listed as take-home rewards may enter the Holler economy.

### Story and the save
- **The story while you're away:**
  - Timed story beats in Pine Hollow (Pruitt, the board, the Iron Offer and so on) must still close properly through the "nothing silently lapses" system in `src/engine/storyThreads.ts`.
  - Don't let a trip be booked if it would skip something the player must attend. Or warn them first, with a dated line in the QUEST LOG.
- **Saving:**
  - Old saves must load unchanged.
  - New state goes in new optional save fields: trip progress per stop, regional Dex, issued gear, rewards claimed.
  - Saving during a trip must restore correctly, including the regional loadout and the return trip.
- **The finale:** the finale and epilogue must not trigger, or be reachable, while you're away. After the finale, trips keep working.

### Content rules
- **No dead ends:** anything a stop asks for (fares, quests, crafting) needs an everyday source, as in the Holler's supply rule. Regional gear is always issued, never bought or found by chance.
- **Gender-neutral player text:** keep it, along with the strict palette, procedural art and sound only, zero TypeScript errors, and an update card per release (see `CLAUDE.md`).

---

## 6. Take-home reward ideas (owner is open; pick a consistent set per stop)

Rewards should be **flavour and identity, not power**, so the Holler's balance stays intact:
- **Outfits and hats** in regional style. The wardrobe already supports new styles.
- **Homestead decorations:**
  - a framed postcard or poster from each stop;
  - a regional carving;
  - a pennant line for the porch;
  - a small "souvenir shelf" that fills up.
- **Keepsakes** with story text, on the study's keepsake shelf.
- **Regional Dex pages** and **Hollow Encyclopedia** entries (real-world context).
- **Recipes** for the cabin stove made from Holler ingredients, so no regional supply is needed back home.
- **Photo Album prints** of regional creatures.
- **Music:** a record for the cabin's record player, from each stop.
- **A "Rail Pass" stamp card:** one stamp per completed stop, shown in the Journal.
- **Optional:** one *tiny* convenience per stop that is clearly cosmetic-adjacent (for example a walking stick that only changes your idle pose). If any reward has a gameplay effect, it must be small and must not need regional supplies.

---

## 7. Stop 1 (build first): **The High Barrens**, with Opa Walter

- **Setting:** a high, windswept plateau inspired by West Virginia's real **Dolly Sods** and **Seneca Rocks**:
  - heath, blueberry barrens, sphagnum bogs and flag-shaped red spruce;
  - rock fins and deep cold.
  - The valley's `CLAUDE.md` already says the high plateaus are locally called "the Barrens", and the High Bald sign points up the old Spruce Knob branch.
- **Real history to lean on (check before use):**
  - Dolly Sods is commonly said to be named for the **Dahle** family, German settlers.
  - **Helvetia, WV** is a real Swiss-settled mountain village that still holds a **Fasnacht** (the Holler already has a Fasnacht event). It's a good model for the stop's village.
- **The village:** a small German-Swiss mountain hamlet (a few houses, a cheese or bakery shop, a church or hall, a lodge where you stay).
- **Area maps:** 1–2 large maps, the plateau and its rock country, making full use of the elevation system: cliffs, ledges, ropes, ladders, lookouts.
- **Host:** **Opa Walter.** The heather and rock remind him of the Allgäu.
  - Story thread: his first winter in America, his uncle Josef (the mine's timber-wright, already in the lore), and why he never went home.
  - Must stay consistent with his existing heart scenes and Deep Seam lore.
- **Regional gear ideas** (issued on arrival, returned on departure):
  - alpine crampons or hobnail overboots (grip on ice and rock);
  - a heavy wool loden cape (against the plateau cold, which drains stamina);
  - an alphorn or yodel call (an encounter "signal" that only works up there);
  - a cheese-maker's or herbalist's satchel for regional forage.
- **Candidate creatures** (real German and Alpine folklore; verify every source):
  - **Tatzelwurm**: the Alpine "clawed worm".
  - **Wolpertinger**: Bavarian hybrid, a cousin to the Holler's Jackalope.
  - **Elwetritsch / Elbedritsch**: Palatinate bird-creature. Pennsylvania German settlers brought it to America, mostly as a snipe-hunt joke; say so honestly.
  - **Bergmönch**: the miners' mountain-monk spirit of the Harz, a natural link to the Deep Seam.
  - **Moosleute (moss people)**: small forest folk of German legend.
  - **Nachtkrapp**: the night raven of southern German and Austrian tales.
  - Optional: a mountain spirit tied to the Allgäu or Swabia, such as the **Schrättele** nightmare-spirit, but only if a good source supports it.
- **Rewards (examples):** a Tyrolean or Allgäu hat, a loden coat, an edelweiss pin, a carved wooden Wolpertinger for the yard, an alphorn wall decoration, Walter's family recipe for the stove, and a regional record.

---

## 8. Stop 2: **Tidewater**, at the far end of the C&O

- **Why it's honest:** West Virginia has no coast, but the **C&O's real eastern end was the coal piers at Newport News**, on the Chesapeake Bay. A Holler ranger could genuinely ride the line to the sea.
  - Nice true detail: the C&O's real mascot was **Chessie, a sleeping kitten**. A fun wink, since the Holler already has Chessie the sea serpent (No. 15).
- **Setting:**
  - **Village:** a foggy oyster-tonging town with a lighthouse, a ruined coal pier and a waterfront.
  - **Area maps:** the marsh and tidal flats, and the open bay or barrier islands.
  - **Mood:** an eerie, cosmic-dread feel, but carried **only by atmosphere** (fog, drowned bells, the tide) and **real coastal legends**. **No invented creatures and no Lovecraft creatures** (those are fiction, not folklore).
- **Regional gear ideas:**
  - a skiff or rowboat (lets you cross water tiles);
  - oyster tongs (harvest from the bay bed);
  - a foghorn or lighthouse lamp (a signal or light);
  - tide tables (the shoreline changes with the tide through the day).
- **Candidate creatures** (real folklore and sighting traditions; research and verify, hedge thin sources):
  - the **Gloucester Sea Serpent** sightings of 1817 (Massachusetts);
  - Chesapeake waterfront tales;
  - mermaid and sea-serpent lore of the mid-Atlantic coast;
  - ghost-ship traditions.
  - The instructions should research and choose a set that is honest, real and coastal. Don't reuse Holler species.
- **Rewards (examples):** an oilskin sou'wester hat, a fisherman's sweater, a lighthouse print, a ship-in-a-bottle decoration, oyster and stove recipes using Holler-available ingredients, and a sea-chanty record.

---

## 9. Possible later stops, and a follow-up

- **Later stops (optional):**
  - a **New River ghost town** (inspired by real Thurmond, a C&O boomtown that emptied out);
  - a **grand spa hotel with a secret bunker** (inspired by The Greenbrier's real Cold War bunker).
  - Same rules: a village plus 1–2 maps, real folklore only.
- **Follow-up:** replace the two invented Holler creatures with real-folklore ones.
  - **Bog Polliwog** (No. 11, Cranberry Glades) and **The Weaver** (No. 35, Radio Ridge Crossroads) are game-original.
  - Both are wired into existing systems: Dex numbering, encounters, sprites, lore, specimens, museum cases, Warden summons and the story. The Weaver is part of the finale.
  - Any replacement needs a careful migration plan for old saves (Dex entries, donated specimens, album prints) and the finale script. Treat this as its own project.

---

## 10. What the instructions should produce (deliverables checklist)

For the hub and each stop:
- [ ] **The train service:** a station booking UI, the unlock gate (pre-finale), fares, a travel cinematic, and the return trip.
- [ ] **The trip system:**
  - [ ] the trip-state save fields;
  - [ ] the regional gear loadout (issue and collect, can't leak home);
  - [ ] the regional-item rule;
  - [ ] the "away" handling for the Holler (timed story beats, farm, mail);
  - [ ] the warnings before leaving.
- [ ] **Each stop:**
  - [ ] a village map plus interiors;
  - [ ] 1–2 area maps;
  - [ ] the host NPC with schedule and dialogue;
  - [ ] the regional story thread;
  - [ ] regional forage and fish;
  - [ ] a shop;
  - [ ] the regional gear;
  - [ ] regional creatures (sprites with 2-frame idles, encounter behaviours, honest `lore.ts`-style legend text, Encyclopedia entries);
  - [ ] the rewards.
- [ ] **A Journal page** for the Rail Pass (stamps, regional Dex), plus the Field Manual entry.
- [ ] **Docs and release:**
  - [ ] update `CLAUDE.md` with a new section;
  - [ ] a new `UPDATE` card in `src/data/updates.ts`;
  - [ ] `npm run build` with zero TypeScript errors;
  - [ ] reachability checks for every new map;
  - [ ] a no-dead-ends supply check;
  - [ ] old-save compatibility tests.
- [ ] **Phasing:** build the **train hub plus the High Barrens** first and release it. Tidewater is the second release.

---

## 11. Open questions to settle in the instructions

1. The exact unlock moment before the finale (act, flags) and whether Walter's invitation is the trigger for Stop 1.
2. Fixed-length trips versus "come home when you like", and how the untended farm is protected or warned about.
3. Fares (coin? Rail Pass tickets earned in the Holler?) and whether repeat trips cost the same.
4. The exact regional-item rule (left at the stop versus converted on the way home).
5. Whether regional creatures appear in the main Dex (a "Regional" tab) or a separate book. Rare variants for them, yes or no.
6. Which take-home rewards each stop gives, keeping them cosmetic or very small.
