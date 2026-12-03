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
  id: '2027-02-gossip',
  kicker: 'TOWN TALK',
  notes: [
    'Faces on the portraits: townsfolk now smile, frown, raise their brows, smirk or look away depending on what they are telling you, through the heart scenes and the everyday talk alike.',
    'Pine Hollow talks about the season, the hour and the weather. Morning coffee at Mabel\'s sounds different from supper on the square, and ramps, cicadas, turning leaves and woodsmoke all come up in their turn.',
    'Show folks what you carry: a walleye, a muskie or a gar, your own cheese, butter or apple butter, fruit off your trees, a geode or an artifact, a Coke-Fired or Blue-Steel tool. Somebody will have something to say about it.',
    'Your hens, goat and cow, a full garden, a new kitchen and the first fruit off your trees get noticed. Gideon reports on your animals after a Rail Pass trip, and the town wants to hear about the Barrens and the bay when you get home.',
    'News travels: ten, twenty-five and all thirty-seven cryptids logged, your Angler\'s Catalogue filling up, a candy darter let go, the restored diner sign, station, gazebo, chapel and lamp house a few weeks on, and the 1914 board filling with OUT tags.',
    'Chat is in each person\'s own voice and face now, and neighbors mention each other: Matthias carving by Liesl\'s garden, Toby sneaking off to the bog, Garrett riding his circuit. Buster has a portrait and a woof of his own, and he begs at Mabel\'s back door.',
    'Capt. Maeve has a warmer, lower voice, and the visitors from out of town all sound like themselves.',
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
