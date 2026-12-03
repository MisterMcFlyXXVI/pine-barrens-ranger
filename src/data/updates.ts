/**
 * Release notes for the "What's new" notice (src/ui/updateNotice.ts).
 *
 * Bump `id` in the same commit as any release that should announce itself:
 * the notice is remembered per id in localStorage, so a new id shows it once
 * on the next launch. Leave it unchanged for a build with no player-facing
 * changes, and the note stays quiet.
 */
export interface GameUpdate {
  id: string;
  kicker: string;
  notes: string[];
  /** Cryptid ids for the optional sprite strip; leave out for a non-art update. */
  preview?: string[];
}

export const UPDATE: GameUpdate = {
  id: '2027-01-angler',
  kicker: "THE ANGLER'S CATALOGUE",
  notes: [
    'Fishing is new from the cast up. You can see fish under the water as shadows, small to LUNKER. HOLD A to wind up the cast and let go to throw: a short flick to the bank or a long cast out to the deep water where the big ones are. Now and then the water boils in a bubble FRENZY: bites come twice as fast and the fish run to Silver and Gold.',
    'A shadow swims over and nibbles before it takes the bait, so wait for the splash and the chime. Then hold A to keep the fish inside your catch bar. Each kind fights its own way (smooth, darting, sinkers, floaters and erratic ones), and better rods and more Fishing skill make it easier. Never let it slip for a PERFECT CATCH: a grade up and extra XP.',
    'Treasure drifts through the reel now and then. Hold your bar over it to bring up a River Geode, coins, bait, sea glass or a tin of antique tackle. Every fish is measured, and your record length for each kind is kept.',
    'Ten new West Virginia fish: mottled sculpin, blacknose dace, brown trout and the rare, endangered candy darter (you log it and let it go) in the creeks; bluegill, pumpkinseed and black crappie in the bog lake; rock bass, walleye and the rare longnose gar in the deep pool.',
    'Salt-water fishing at Tidewater, off the old coal pier, the sandbars at low water or the skiff: Atlantic croaker, summer flounder, weakfish, bluefish, red drum and the rare cobia by the bell buoys. Big fish come up the channels on a high or rising tide. They go in the bushel basket, and the chandlery buys them.',
    "A new Journal page, THE ANGLER'S CATALOGUE: every fish in Valley and Regional sections, with your count, record length and best grade, and shadows and where-and-when hints for the ones you haven't caught. Fifteen new Encyclopedia entries tell their real stories.",
    'Four new stove recipes: Crispy Panfish, Dace & Ramp Fish Cakes, Herb-Baked Walleye and Smoked Trout Chowder.',
    "Also new: the music is played on folk instruments made in code (a dulcimer on the cabin porch, banjo and guitar on Main Street, a fiddle under the hemlocks) and changes with the season, the hour and the weather. Encounters follow your Trust and Startle, every place has its own echo, and there's a creek, wind, crickets and woodstove all around you. The Journal's new SOUND TEST & JUKEBOX plays it all.",
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
