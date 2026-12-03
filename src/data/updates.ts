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
  id: '2026-12-sound-pass',
  kicker: 'THE SOUND OF THE HOLLER',
  notes: [
    "The music is played on real-sounding folk instruments now, all made in code: a mountain dulcimer on the cabin porch, banjo and guitar on Main Street, a harmonica by Barney's depot, a lonesome fiddle under the hemlocks, guitar and banjo on the Pine Trail, an accordion and zither on the High Barrens and a concertina at Tidewater.",
    'Every piece is longer and changes as it goes: a tune, a variation, a bridge and a quiet stretch, two or three minutes before it comes round again. Out in the wilds the music also rests a while and lets you hear the woods.',
    'The music follows the day. Spring is brighter, summer lazier, fall turns minor in the middle and winter thins out to bells. A fiddle takes the tune in town at dusk, and every region has its own slower night music. Rain muffles it and quiets the drums, storms rumble under it and fog thins it to a hush.',
    'Encounters listen to you. As Trust grows, a warm chord and a dulcimer come in and the music turns to the major; as Startle climbs, a tense fiddle creeps in and the heartbeat quickens. Logging a cryptid ends on a phrase played on its home instrument.',
    'Short phrases mark the moments: a new morning, a first visit somewhere, a new heart with a friend, a new Dex entry, a finished Ledger project and the train pulling in. The music dips under dialogue and menus.',
    "Places sound like themselves: the cabin is small and warm, the chapel rings, the mine answers back cold off the rock, and Tidewater's boardwalks are dry and open. Steps, tools and splashes vary every time, an axe bites, cracks, creaks and brings a tree down, a fishing reel ratchets, and menu blips and coins are tuned to the music's key.",
    "New ambient layers: a creek that grows as you near it, wind on the heights, crickets that hush around you as you walk and start again behind you, the diner's chatter at mealtimes, the woodstove crackling and the surf at Tidewater. Indoors, the weather outside comes through the walls.",
    "A new Journal page, SOUND TEST & JUKEBOX, plays every piece in any season, time and weather, plus every instrument, phrase, sound effect, ambient layer and room echo.",
  ],
};

export const UPDATE_SEEN_KEY = 'pbr_update_seen';
