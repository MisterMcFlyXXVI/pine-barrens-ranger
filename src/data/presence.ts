/**
 * The cryptids between encounters: things you hear at night from the cabin,
 * things left on the porch by morning, and what Clara's listeners phone in.
 * Each points at one species without naming it. Once you log that species,
 * the game tells you what it was.
 */
export interface Presence {
  /** Heard from the cabin at night. */
  sound: string;
  /** Found on the porch in the morning (the summary line). */
  porch: string;
  /** What it was, once you know (said when you first log it). */
  short: string;
  /** A listener call on Clara's show. */
  call: string;
  /** Which noise to play. */
  sfx: 'howl' | 'creak' | 'roof' | 'splash' | 'chitter' | 'thump' | 'wing';
}

export const PRESENCE: Record<string, Presence> = {
  jackalope: { sfx: 'chitter', sound: 'Something thumps the ground out by the garden, twice, quick. Then a sound like a rabbit laughing.', porch: 'Your clover patch has been neatly trimmed overnight, all to the same height, as if by very small, very particular scissors.', short: 'the trimmed clover', call: 'Caller from Elk Fork says something with antlers is eating her lettuce "with an attitude."' },
  nightcrawler: { sfx: 'thump', sound: 'Slow footsteps cross the yard. Very long strides. No body you could hear breathing.', porch: 'Two prints in the frost on the porch steps, a yard apart, and nothing in between.', short: 'the prints on the steps, a yard apart', call: 'A trucker on Route 28 swears a pair of white legs walked across the road in front of him. "Just legs," he says. "No hurry about it."' },
  albatwitch: { sfx: 'chitter', sound: 'Something small up in the eaves, chittering to itself. An apple core drops past the window.', porch: 'Three apple cores on the porch rail, lined up neatly by size.', short: 'the apple cores on the rail', call: 'Orchard man up the road says his Golden Delicious are being stolen by "a little feller who throws the cores back at me."' },
  snarly_yow: { sfx: 'howl', sound: 'A long, low baying from somewhere down the line. Buster, in town, would not make that sound. Nothing in town would.', porch: 'Big paw prints in the mud by the steps, walking in a slow circle around the cabin. They stop in the middle of the yard.', short: 'the paw prints that just stopped', call: 'Fellow on the night shift at the tipple says a black dog the size of a calf walked through the yard fence like it wasn\'t there.' },
  wampus_cat: { sfx: 'creak', sound: 'Something heavy pads across the porch roof. Too many feet, in the wrong rhythm.', porch: 'Scratches on the porch post: six claws wide.', short: 'the six-clawed scratches on the post', call: 'A grandmother in Durbin says her mother told her never to look at the cat with too many legs. She is calling to say she looked.' },
  squonk: { sfx: 'splash', sound: 'Out by the rain barrel, very quietly, something is weeping.', porch: 'A wet patch on the porch boards that hasn\'t dried, and smells faintly of tears.', short: 'the puddle that smelled of tears', call: 'A hunter says he followed a crying sound all afternoon and found only a puddle. He would like to know what he was crying about.' },
  ozark_howler: { sfx: 'howl', sound: 'A howl rolls down off the ridge: a bear\'s chest and a wolf\'s throat, and something under both.', porch: 'A tuft of black fur caught on the porch rail, coarse as wire, and smelling of smoke.', short: 'the wire-coarse fur on the rail', call: 'Caller from the ridge road wants to know if anyone else heard that last night. Clara says the phones have not stopped.' },
  mothman: { sfx: 'wing', sound: 'Something very large settles on the roof ridge. The rafters complain. It does not move again until dawn.', porch: 'A single grey feather on the porch, as long as your forearm. There is no bird in these woods that big.', short: 'the forearm-long grey feather', call: 'A nurse coming off the late shift says two red lights followed her car from the bridge to her driveway. Then they went up.' },
  jersey_devil: { sfx: 'wing', sound: 'A scream overhead: half a horse, half a hawk. Then wings, going away fast.', porch: 'A hoof print pressed into the porch roof shingles. Only one.', short: 'the hoof print on the roof', call: 'A man visiting from New Jersey would like everyone to know he moved here to get away from it.' },
  dwayyo: { sfx: 'howl', sound: 'Sniffing, along the bottom of the cabin door. Long, slow breaths. Then claws, once, on the wood.', porch: 'Deep gouges on the outside of the door, at about the height of a tall man\'s hand.', short: 'the gouges on the door', call: 'Somebody\'s dog would not go out this morning. Will not, still. Clara asks if anyone else\'s dog is refusing. Several are.' },
  sheepsquatch: { sfx: 'thump', sound: 'Heavy breathing at the window. The glass fogs from outside. A smell like a struck match.', porch: 'A long hank of white fleece snagged on the porch nail, matted with yellow and smelling of sulfur.', short: 'the sulfur-matted fleece on the nail', call: 'A Boone County man says the big white one came down to his creek again. He leaves it salt. He does not say why.' },
  wendigo: { sfx: 'creak', sound: 'It gets very cold in the cabin, all at once. Something walks around the outside, slowly, three times. The stove gutters.', porch: 'Frost on the porch this morning, though it is not cold enough for frost. In it, long narrow prints.', short: 'the frost prints on the porch', call: 'Clara does not put this caller on the air. She just plays a record afterward, and does not say anything about it.' },
  pukwudgie: { sfx: 'chitter', sound: 'A small voice in the woodpile, singing to itself, in no language you know.', porch: 'Your boots, left on the porch, have been filled with porcupine quills, points out, very carefully.', short: 'the quills in your boots', call: 'A Pocahontas County caller says something knee-high stole her husband\'s pipe and left a quill in its place. She is not mad about it.' },
  hodag: { sfx: 'thump', sound: 'Something snorts under the porch. Steam curls up between the floorboards.', porch: 'Scorch marks on the porch step, as if something breathed on it.', short: 'the scorch marks on the step', call: 'Logger out by the old sawmill says something spiny and snorting chased him off the job site. He went back for his lunch. It had eaten his lunch.' },
  skunk_ape: { sfx: 'thump', sound: 'A smell arrives before any sound: wet dog and old onions. Then heavy footsteps in the yard.', porch: 'The smell is still on the porch this morning. You may have to burn the welcome mat.', short: 'the smell on the porch', call: 'A Glades fisherman says he smelled it before he saw it, and wishes very much he had only smelled it.' },
  grafton: { sfx: 'thump', sound: 'Something pale moves past the window, broad and silent, at about head height. There is no head.', porch: 'A broad, smooth print in the mud, like something leaned on the ground with its whole shoulder.', short: 'the shoulder-wide print', call: 'A man in Grafton called to remind everyone that he saw it first, in 1964, and nobody believed him.' },
};
