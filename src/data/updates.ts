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
  id: '2027-06-cinderbank-audit-can-make',
  kicker: 'CAN MAKE FILTER, CINDERBANK, BARRENS FASNACHT, NEW #11 & #35, AND ACT II',
  notes: [
    'The Porch Workbench and the cabin stove (including the Full Kitchen range) have a new CAN MAKE filter. Press V, or tap the chip beside your gold, to show only what you can make right now from your bag, the Storage Crate and the pantry. It works on every tab, and the menu remembers your choice.',
    'A third Rail Pass stop is open: CINDERBANK IN THE GORGE. Finish Tidewater\'s story (or reach Act IV) and Artie will put the old coal-gorge branch back on the ticket board. Ride down to the depot, the empty company store and the boarded tenant houses; walk north into the gorge to find the river trestle, the No. 2 tipple, the sealed drift and the Overlook above the town.',
    'Ada Redfern, depot agent and archivist, keeps the waiting-room stove lit and a ledger of everything the gorge keeps. Meet her at her table in the depot; she will explain the town, the kit and the ledger. Your cot is by the stove, and she runs the darkroom in the back room of the company store.',
    'The company store buys what the gorge grows at full price: wild ramps, serviceberries, pawpaws, black walnuts, river glass, old railroad spikes and, in winter, wintergreen berries. There is a new Depot Canvas Satchel for them, plus a Signal Lantern you can uncover from the kit tray in the gorge (once an hour) to call out the ghost-town creatures. It is also a new SIGNAL in encounters.',
    'Five new Regional Dex creatures (G1-G5), each with two-frame idle art, lore and an encyclopedia entry: the Tailypo, the Tommyknocker, Rawhead and Bloody Bones, the Hidebehind and the Night Mail. Their lore says plainly which stories come from Appalachian, Cornish mining, British bogey-tale or lumber-camp tradition, and which parts (Cinderbank, the Night Mail, the Hidebehind\'s gorge home) are the game\'s own imagining.',
    'WINTER IN THE HIGH BARRENS: Fasnacht is now kept on the Barrens too. Spend Winter 26, 5-10 PM in the village and the green fills with lanterns, masks and fastnacht donuts. A painted Fasnacht Mask joins your regional kit as a costume for the rest of that trip; it stays with the kit and rides back down the mountain, never into your bag or wardrobe. Wintergreen berries and winter forage now grow on the Barrens as well.',
    'Two Holler cryptids now come from documented folklore: #11 is the VAN METER VISITOR (the 1903 Iowa winged creature with the glowing horn) and #35 is BLACK SHUCK (the East Anglian spectral black dog). Their old Dex entries, museum donations, album prints, specimens and dropped items carry over automatically in old saves.',
    'Rail trips are protected: story errands that skip days will not run and the Midnight Broadcast cannot start while you are away on a trip. Old saves load unchanged; nothing NaN, no version bump, no renumbered items or objects.',
    'Much of the town has new first names. Agnes is Nora, Barney is Artie, Mabel is Ida, Gideon is Caleb, Clara is Amara, Pippa is Wren, Sam is Leo, Ruth is Esther, Toby is Milo and Rowan is Reid.',
    'Elias is now Harlan Vance, Harlan Pruitt is Lloyd, Anton Voss is Victor, Dana Marsh is Tessa and Sterling Pike is Everett. Last names, roles and your save are unchanged.',
    'Act II is a small-town mystery. A county notice reaches the mailbox early, and the diner talks it over. Artie brings out the Station Freight Book.',
    'Four neighbours each hold a piece of Harlan\'s story. A quiet-coin offer may come by letter, and the woods remember what you do with it.',
    'Inspector Pruitt walks the town and asks what you have rebuilt. Your restorations decide how the rally goes, and the festival opens with your answer.',
    'Nora has a reaction for every specimen, artifact and mineral, with new first-find lines and town talk around the museum; the lectern ledger and case plaques record each wing. Donations stay neutral on Valley Resonance.',
    'Act II restorations now write to your mailbox: Nora, Ida, Artie and Esther send notes on the neon sign, station, gazebo and Museum Gift Shop, with weekly hooks and the county inspector and Mr. Voss listening.',
    'Heirloom Tobacco and Winter Squash are full farm crops: hang burley on the drying rack, age lantern fuel in a charred oak barrel, then make Perique in the seasoned barrel for the Hearth Censer. The Hollow Encyclopedia adds squash and barrel entries, with unlock toasts and tab counters.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
