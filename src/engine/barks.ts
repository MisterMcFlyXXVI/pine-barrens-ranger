/**
 * Reactive one-liners: before their usual greeting, townsfolk remark on what's
 * been happening. Your first Mothman, a rare variant, a Warden at peace, the coat
 * you're wearing, new gear, a restoration, last night's storm, or you wandering
 * about past midnight.
 *
 * Each remark is remembered per person in the save (`progress.barks`): milestone
 * and outfit remarks are said once, weather ones at most once a day, so nobody
 * repeats themselves.
 */
import { HAT_REMARKS } from './secrets';
import { badDayLine } from './oddities';
import type { Game } from './game';
import { pastBark } from './storyPast';
import { storyBark } from './storyBarks';
import { resonanceBark } from './resonance';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { ITEMS } from '../data/items';
import { eventLine, isBirthday } from './calendar';
import { FISH_BY_ID, FISHES } from '../data/fish';
import { ARTIFACTS, MINERALS, GEODES } from '../data/digs';
import { FORGE_NAMES } from '../data/gear';
import { dexTotals } from './dex';
import { TREE_MATURE } from '../data/farm';

type Lines = Partial<Record<string, string>> & { _: string };

const MOTHMAN: Lines = {
  _: 'Heard you logged the Mothman. In Point Pleasant they\'d throw you a parade.',
  agnes: '[surprised] The Mothman! Logged! I had to sit down when Amara told me. Sixty years of reports and you just... asked it nicely.',
  clara: '[happy] You got the Mothman on tape. I\'ve listened to your field notes four times. I may cry on air tonight.',
  barnaby: 'Saw your Mothman entry. My cousin saw it in \'66 and never drove that bridge again. You went toward it.',
  pippa: '[surprised] THE MOTHMAN. Leo fainted. A little.',
  sam: '[stern] I didn\'t faint. I sat down very fast.',
  mabel: '[happy] Mothman! I\'m naming a pie after you. Red-eye cherry. It\'s going to be terrible and everyone will order it.',
};
const RARE: Lines = {
  _: 'Word is you logged a rare {cryptid}. The whole diner was talking about it.',
  agnes: '[surprised] A rare {cryptid}! Do you know how many of those the Society has records of? None. Now one.',
  clara: 'A {variant} {cryptid}. The odds on that are absurd. I ran them twice.',
  pike: '[happy] A {variant} specimen! Splendid! Did it hum? Tell me it hummed.',
  pippa: 'A {variant} {cryptid}!! The Club logbook needs a new page. And glitter.',
  gideon: 'Rare one, I hear. {cryptid}. Good eye.',
};
const WARDEN: Lines = {
  _: 'They\'re saying the {cryptid} let you near it. The woods feel different. Quieter, in a good way.',
  agnes: '[sad] The {cryptid}. Harlan spent years trying to get close to it, and you did it by being kind. I don\'t know whether to laugh or cry, dear.',
  gideon: '{cryptid}, settled. I can sleep without the forge lit, maybe.',
  barnaby: 'The {cryptid}, at peace with us. Harlan always said they only wanted manners. He\'ll want to hear it from you.',
  ruth: 'Esther heard you made peace with the {cryptid}. My Earl always said the old ones just wanted manners.',
  clara: 'The static on the ridge dropped twelve decibels the night you logged the {cryptid}. I\'m not saying that\'s connected. I\'m saying it\'s data.',
};
const COAT: Lines = {
  _: 'That coat... that\'s Harlan\'s, isn\'t it? It suits you.',
  mabel: '[happy] Well, look at you in that coat. I patched those elbows twice. Wear it in good health, hon. He\'d want somebody to.',
  agnes: '[sad] Oh. Harlan\'s coat. For a second, from the back, I... never mind me. It suits you, dear. It always did want a ranger in it.',
  barnaby: '[surprised] Harlan\'s old coat! Thought I saw him coming up the street. Gave me a turn.',
  gideon: 'That coat. Left elbow\'s my patch. The ugly one.',
};
/** Fun outfits: one remark each, once. */
const DRESSED: Record<string, Lines> = {
  prison_stripes: {
    _: 'Should I be calling the sheriff, or is that a costume?',
    mabel: '[surprised] Lord, hon, did you break out of the county lockup? Sit down, I\'ll get you a pepperoni roll before they catch you.',
    gideon: 'Stripes. Want me to forge you a ball and chain to go with it? I\'ve got the iron.',
    barnaby: 'Last fella I saw in stripes like that rode the prison car through here in \'52. Smiled the whole way.',
    agnes: 'Historically accurate, I\'ll give you that. The county jail wore stripes till 1904.',
    ruth: 'If you\'re on the run, the back porch light\'s always on. Just saying.',
  },
  union_suit: {
    _: 'That\'s... a union suit. Out in public. Well, it is honest.',
    mabel: 'Honey, you came down Main Street in your long johns. I have seen everything now.',
    gideon: 'Red flannel union suit. My granddad wore one from October to April and never once said why.',
    walter: 'Ha! In the Allgaeu we had these too. Very warm. Very not for the street.',
    ruth: 'Earl had one just like it. Button flap and all. Don\'t you dare turn around.',
  },
  black_gown: {
    _: 'My, my. Going somewhere fancy, or coming back from it?',
    mabel: 'Look at you! Somebody\'s going to the Buckwheat Festival dance in style.',
    gideon: 'You\'ll snag that on every briar between here and the ridge. Looks good, though.',
    agnes: 'Oh, very elegant. Like the old dance-hall photographs in our archive.',
    liesl: 'Schatz, you look like a film star. Now go and change before you sit on a pie.',
  },
  white_gown: {
    _: 'A wedding gown! Is there something you\'re not telling us?',
    mabel: '[surprised] Are you getting married?! Who is it? You tell me first, hon, before Nora hears.',
    agnes: 'Oh, how lovely. My mother\'s had a train just that long. It took three bridesmaids to get her up the church steps.',
    liesl: 'Ach, so beautiful. If there is a wedding, I bake the cake. That is not a question.',
    barnaby: 'Well now! If there\'s a wedding, the rail car\'s yours. I\'ll ring the bell all the way to Elkins.',
  },
  sunday_suit: {
    _: 'All dressed up! Somebody have a funeral, or a court date?',
    mabel: 'Well, aren\'t you sharp. You look like you\'re about to sell me insurance.',
    gideon: 'A suit. Huh. Last time I wore one was Earl Haddix\'s funeral.',
  },
  camo_blaze: {
    _: 'Deer season already? Don\'t let the cryptids see you coming.',
    gideon: 'Blaze orange. Smart. The hunters out of Elkins shoot at anything that moves.',
    ruth: 'You look like every man in my family the week before Thanksgiving.',
  },
};

const GEAR: Record<string, string> = {
  parabolic_dish: 'That\'s a Parabolic Dish on your pack. Pike\'s design, but the welds are sloppy. Bring it by and I\'ll true it up for free.',
  chronos_shutter: 'Chronos Shutter on your camera? Pike\'s fancy work. Quiet as a held breath, that thing.',
  static_radio: 'Static Radio. Good build. Keep the battery dry and it\'ll outlive both of us.',
  thermal_lens: 'Thermal Lens. Fog won\'t hide much from you now.',
  silver_bell: 'Silver Bell, eh? Clearer ring than the brass. The old ones respect a true note.',
  brass_bell: 'You\'ve got a Brass Bell. Ring it like you mean it. Half-hearted ringing just annoys things.',
  scent_mask: 'Scent Mask. Smart. The Skunk Ape will still find you, but you won\'t mind as much.',
};
const PROJECT: Record<string, Lines> = {
  proj_neon: {
    _: 'Did you see the diner sign last night? E-A-T, all three letters. I about drove into the ditch.',
    mabel: 'Hon, I stood in the street last night and just looked at it. All three letters. Story Hour this Friday, and you\'re coming.',
    ruth: 'The EAT sign\'s lit. Earl proposed to me under that sign. The A was out then, too.',
    toby: 'The neon\'s on! I can see it from my loft window. I counted the buzzes. There are a lot.',
  },
  proj_station: {
    _: 'The station roof\'s patched and the signal lamp\'s burning. Feels like the town remembered something.',
    barnaby: '[happy] Signal lamp\'s lit. Red on the line all night. I stood on that platform till two in the morning, Ranger, and I\'m not ashamed of it.',
    agnes: 'The station has a roof again. Artie hasn\'t stopped smiling. It\'s unnerving.',
    gideon: 'Five nails I\'d have put different. Otherwise, sound work.',
  },
  proj_gazebo: {
    _: 'The gazebo! Come Sunday afternoon, the whole town\'s playing. Bring your feet.',
    ruth: 'Sundays we play. I\'ve got my mandolin restrung for the first time in eleven years.',
    pippa: 'The gazebo is the new Club HQ. Grandma Esther says no. We\'re appealing.',
    gideon: 'Ridgepole\'s true to a sixteenth. Milo helped. Don\'t tell him I said so.',
  },
  proj_chapel: {
    _: 'The bell went out over the town this morning and half the street came onto their porches to listen. Nineteen years.',
    garrett: '"I rang it four times," the reverend says, and he has not stopped being pleased about it. "One for the service, one for the roof, one for the town, and one for the ones who never came home. That is the correct number."',
    ruth: '[sad] That bell. Earl and I were married under it, and I have not heard it since. I had to sit down on the step.',
    barnaby: 'I hauled that tin up on the handcar myself. Reverend rode up front with his boots on the rail like a boy.',
    toby: 'I dropped one nail. One! Nobody saw. Caleb saw.',
  },
  mine_open: {
    _: 'The lamp house is lit. First time since \'78. People keep walking up the hill just to look at it.',
    gideon: 'I put my hand on the boards last night. The hum\'s still there. But it doesn\'t sound lonely anymore.',
    ruth: 'Walter Meissgeier walked up that hill and took his own check down off the board. First time since \'78. Earl would\'ve been so proud of him.',
    walter: '[sad] They opened the lamp house. I stood at the bottom of the hill and could not climb it. 312 is still up there. Since the morning I walked out and Danny did not. Not yet. Soon, maybe.',
    liesl: 'Walter came home from the lamp house and sat in his chair with the check in his hand till the fire went out. Then he said, "So. Tomorrow is a picking day." Nineteen years I waited to hear him say it like that.',
    agnes: 'Danny\'s check came down off the lamp-house board. Harlan held it all night. Thank you, dear.',
  },
};
/** The Deep Seam: when a townsperson's own kin comes OUT on the 1914 board. */
const KIN: Record<string, [string, string]> = {
  pippa: ['calloway', 'Dewey Calloway was my great-great-uncle. He was a BRAKEMAN. At seventeen! Grandma Esther says I have his chin. I\'m going to be a brakeman too. Of a handcar.'],
  ruth: ['haddix', 'Silas Haddix. Earl\'s granddaddy. Earl used to say his people were "still down there." I never knew he meant it so plain. Thank you, honey.'],
  sam: ['haddix', 'Grandma cried about Silas Haddix. The good kind. I made her tea. I did it wrong. She drank it anyway.'],
  agnes: ['vance', 'Clement Vance. Our great-uncle. Mother kept his chalk in a matchbox. I\'m putting it in the Society\'s case, next to the board. Thank you, dear.'],
  vance: ['vance', 'Clement went back in for his men. That\'s all the family ever knew about him. That, and now this: he came out.'],
  walter: ['kessler', 'Anselm Kessler. Josef\'s apprentice. Josef wrote about him in every letter home until 1914. Then never again. Now he is OUT. Josef can stop waiting.'],
  matthias: ['kessler', 'A timber apprentice, nineteen. Josef\'s apprentice. I keep thinking: that would have been me. I\'m carving him a dovetail box.'],
  liesl: ['kessler', 'Walter cried this morning, for the first time since \'78. For a boy he never met. I made him a stollen. That is what I can do.'],
};
const SEALED: Lines = {
  _: 'Did you feel that, a few days back? Like the whole hill sighed. Caleb says the hum is gone.',
  gideon: '[happy] The hum\'s gone. Forty years I could feel it through my boots. Now it\'s just a hill. I slept nine hours.',
  walter: 'You closed Josef\'s hand. The mountain has its tithe of quiet now, and it is a good quiet. Come up the bald with me Tuesday.',
  ruth: 'They say you brought every one of them out of that hill. Earl would have shaken your hand till it fell off.',
  vance: 'You sealed the Deep Seam. I went up to the lamp house at dawn. The board\'s all OUT. Somebody hung mint over it. Walter, I expect.',
  agnes: 'The 1914 board is coming to the Society. All twelve on OUT. I\'m writing the placard myself, and it is going to be long.',
  clara: 'The static on the ridge has a new floor since the mine went quiet. I can hear the creek in my headphones now.',
  barnaby: 'The ore-cart lift! First thing on those rails in eighty years with somebody alive in it. Proud of you.',
};
const LAPEL: Lines = {
  _: 'That\'s an old No. 3 check on your collar, isn\'t it? Polished up nice.',
  walter: '[happy] You wear it! Gut. 312. I hung it there the morning I walked out. Now it walks out with you every day.',
  gideon: 'Walter\'s check. I soldered the pin on. Didn\'t think he\'d ever give it to anybody. Wear it straight.',
  ruth: 'Is that Walter\'s 312? Oh, honey. Earl carried him out of that hill. And now you carry his check. That\'s how it goes round.',
  vance: 'Walter\'s brass. He offered it to me first, you know. I told him it belonged on somebody who came out of that mine on their own feet.',
};
const STORM: Lines = {
  _: 'Some storm last night, eh? Thought the roof was coming off.',
  barnaby: 'Storm took a limb off the big oak by the station. Missed the platform by a hair. Old girl\'s lucky.',
  mabel: 'Power flickered three times last night. I baked by lantern. The biscuits came out better, honestly.',
  gideon: 'Lightning hit the ridge four times. I counted. Amara\'s tower took one of them.',
  clara: 'Did you hear the ridge last night? The static was singing. I got forty minutes of it on tape.',
  ruth: 'My hens are all accounted for after that storm. I went out in my nightgown to check. Don\'t tell anybody.',
  pippa: 'The storm was SO loud. Leo slept under the table.', sam: 'It was a strategic location.',
  walter: 'Storm on the bald last night. Tomorrow the bee balm will be flat and the mint will be glad of it.',
  liesl: 'Thunder all night and the dough did not rise. Bread knows when the sky is angry.',
};
const FOG: Lines = {
  _: 'That fog last night was thick enough to stand a spoon in.',
  agnes: 'Foggy night like that, my grandmother would say the hollow was dreaming. I believe her more every year.',
  barnaby: 'Couldn\'t see the signal post from the platform last night. Fog that thick, the old engineers rang the bell every hundred yards.',
  clara: 'Fog nights, the Quiet Zone gets even quieter. You can hear your own heartbeat in the static.',
  toby: 'I saw lights in the fog last night. Floating. I\'m pretty sure. I didn\'t follow them this time!',
};
const LATE: Lines = {
  _: 'Out past midnight, Ranger? The woods are more awake than the town at this hour.',
  clara: '[smirk] Burning the midnight oil too? Welcome to the night shift. The good calls come in after one.',
  gideon: 'Can\'t sleep either? Forge is banked. Hum\'s quiet tonight.',
  barnaby: '[stern] You should be in bed. So should I. Neither of us is, so.',
};
const SERVICE: Lines = {
  _: 'Wasn\'t that a sermon. Reverend Garrett could make a fence post repent.',
  agnes: 'The reverend preached on the widow\'s oil and I had to look at the ceiling. He knows exactly what this town is running out of.',
  ruth: 'Reverend prayed for Earl by name. He always does. I always cry. We have an arrangement.',
  barnaby: 'I held the hymnbook for Buster. He didn\'t sing. No ear at all.',
  pippa: 'The reverend let me hold the collection plate! There was one nickel and a button in it.',
  sam: 'I drew him while he preached. His beard came out good.',
  liesl: 'After the service he ate two pieces of cake and asked for the recipe. A holy man.',
  walter: 'The reverend walks up the ridge on Mondays to pray. He is welcome. The mountain is a good church.',
  matthias: 'He asked me to carve a new pulpit. There is no pulpit. He said, "Then carve one that fits in a coat pocket." I am working on it.',
  toby: 'I shook his hand and forgot my own name. He said that happens.',
  clara: 'I recorded the service for the Sunday broadcast. You can hear a whippoorwill through the whole second hymn.',
  mabel: 'Heard the reverend preached a good one. I was up to my elbows in biscuits. He got a plate anyway.',
  gideon: 'Reverend came by the forge after. Said a man who works with fire should hear a little scripture. He is not wrong.',
  garrett: 'You stayed awake through the whole thing. I noticed, and I am grateful. Most of the back row did not.',
};
const BIRTHDAY: Lines = {
  _: 'Big day today, you know. Just saying.',
  agnes: 'Today\'s my birthday, dear. I don\'t make a fuss. I just mention it, quietly, to everyone.',
  barnaby: 'Birthday today. Buster got me a stick. Best present I\'ve had in years.',
  mabel: 'It\'s my birthday, hon, and I\'m still flipping pancakes. Story of my life.',
  gideon: 'Birthday. Milo forgot again. I\'m not hurt. I\'m a little hurt.',
  clara: 'Guess whose birthday it is! I\'m playing my own request line all night.',
  pippa: '[happy] IT\'S MY BIRTHDAY. I am nine and three-quarters today. Well, ten. TEN.',
  sam: 'It\'s my birthday. You don\'t have to do anything. But you could.',
  toby: '[sad] It\'s my birthday! Nobody ever remembers. That\'s fine. It\'s fine!',
  ruth: 'Eighty-one years today, honey. Every one of them earned.',
  vance: 'Birthday. Nora threatened me with a cake. I\'m hiding out here.',
  liesl: 'It is my birthday, Schatz. I baked my own cake. Of course I did. Who else would do it right?',
  matthias: 'Birthday. Omi made the cake, Opa made the speech, I made the face. You know the face.',
  walter: 'Today I am eighty-seven. I walked up the ridge this morning to prove it to my knees.',
};

function pick(lines: Lines, id: string): string { return lines[id] ?? lines._; }

/** Most recent day marked under a prefix (e.g. "m_rare_"), with the key's suffix. */
function latest(game: Game, prefix: string): [string, number] | null {
  let best: [string, number] | null = null;
  for (const [k, d] of Object.entries(game.progress.days)) if (k.startsWith(prefix) && (!best || d > best[1])) best = [k.slice(prefix.length), d];
  return best;
}

/**
 * The line a townsperson opens with, or null for their usual greeting.
 * Marks it said, so it doesn't come round again.
 */
/** The morning after they found you knocked flat out in the woods. */
const RESCUED: Record<string, string> = {
  gideon: 'CALEB: "You\'re walking. Good. I\'ll say it once: when the woods go quiet, you turn around. Quiet\'s the only warning you get."',
  ruth: 'ESTHER: "There\'s my patient. You ate? Don\'t lie to me, I can tell."',
  clara: 'AMARA: "I logged the hum on 66.1 last night. You\'re in my notes now, as \'Ranger, flattened.\' Sorry. Science."',
  barnaby: 'ARTIE: "Buster\'s been sitting by the door all morning waiting for you to come by. Go on, he wants to check you over."',
};
/** Everyone else heard about it by breakfast. */
const HEARD: Lines = {
  mabel: 'IDA: "Heard you had a night of it. Sit. The first plate\'s free and the second one\'s mandatory."',
  agnes: '[sad] NORA: "Harlan came home like that once. Muddy to the knees and not saying what he saw. Please be more careful than he was."',
  pippa: 'WREN: "Is it true something knocked you over?! Was it big? Was it BIGGER than Buster?"',
  sam: 'LEO: "Grandma says you got knocked down by something in the woods. I made you a get-well rock."',
  _: '"Heard you got knocked flat out there. Glad you\'re in one piece."',
};

/* ------------------------------------------------------------------ */
/* Gossip: what's in your hand, your homestead, the seasons, the news   */
/* ------------------------------------------------------------------ */

/** Lines only some people have (no fallback: everyone else keeps quiet). */
type Some = Partial<Record<string, string>>;

/** What you're holding, by item id ({item} is its name). Once per person per item. */
const HELD: Record<string, Lines> = {
  walleye: {
    _: 'Is that a walleye? Somebody\'s been fishing after dark.',
    barnaby: 'Walleye! Glassy eyes and a sour temper. Night fish. Roll it in cornmeal, Ranger.',
    mabel: '[happy] A walleye! Bring that round back, hon. I\'ll fry it and you can have half.',
    gideon: 'Walleye. Eyes like a lamp glass. Good eating.',
  },
  longnose_gar: {
    _: '[surprised] Lord, what is that? Looks like a stick grew teeth.',
    barnaby: '[surprised] A longnose gar! Older than the dinosaurs, near enough. Don\'t let it smile at you.',
    agnes: '[surprised] A gar! We have a drawing of one from 1890. Nobody believed the man who drew it.',
    clara: 'Gar scales were arrowheads once. That fish is a whole museum.',
  },
  muskie: {
    _: 'A muskie! The fish of ten thousand casts. How many did it take you?',
    barnaby: '[surprised] A muskie. I\'ve fished forty years for one of those. Forty years.',
    gideon: 'Muskie. Teeth like a hay rake. Mind your fingers.',
  },
  cobia: {
    _: '[surprised] Where on earth did you get a fish that size? That\'s no mountain fish.',
    barnaby: '[happy] A cobia! Brought it up on the train, did you? Newport News men would fight you for that.',
    mabel: '[surprised] Honey, that fish is longer than my counter.',
  },
  cheese: {
    _: 'That your own cheese? Smells like a real farm.',
    mabel: '[happy] Your own cheese? Hon, I\'ll trade you a whole pie for that wheel.',
    ruth: 'Real farm cheese. Earl\'s mother made it in the springhouse. Smelled just like that.',
    liesl: 'Ah, Kaese! Every farm in the Allgaeu made its own. Is it aged? It should be aged.',
    walter: 'Bergkaese, we called it. Mountain cheese. Yours smells right.',
  },
  goat_cheese: {
    _: 'Goat cheese! That\'ll be your nanny\'s doing.',
    liesl: '[happy] Ziegenkaese! On warm bread with honey. Bring some Saturday.',
    ruth: 'Goat cheese. Tangy as a sermon. Good on cornbread.',
  },
  butter: {
    _: 'Fresh-churned butter. Somebody\'s keeping a proper farm.',
    mabel: '[happy] Fresh butter! My biscuits are only as good as the butter, hon.',
    liesl: 'Hand-churned! I can tell by the color. Bring me some for the stollen.',
    ruth: 'My arms still ache remembering that churn. Good for you, honey.',
  },
  apple_butter: {
    _: 'Apple butter! Smells like the Stir-Off.',
    mabel: 'Apple butter, and stirred proper. I can see the color. Sell me a jar?',
    ruth: 'That\'s the stir-off color. Dark as a church pew. Good.',
    liesl: 'Apples with patience. We have nothing like it at home. I am jealous.',
  },
  maple_syrup: {
    _: 'Maple syrup off your own trees? That\'s a lot of boiling.',
    walter: 'Forty buckets of sap for one of syrup. I hope you kept the fire small and the eyes open.',
    mabel: '[happy] Real maple! Bring me a jug and it goes on the pancake menu with your name.',
  },
  sorghum_syrup: {
    _: 'Sorghum syrup. Golden as a September evening.',
    mabel: 'Sorghum! Biscuits and sorghum, that was my grandmother\'s whole kitchen.',
    ruth: 'Sorghum. Earl ran a cane mill with a mule named Deacon. The mule did the thinking.',
  },
  pickled_ramps: {
    _: 'Pickled ramps. Lord, I can smell them through the jar.',
    ruth: '[happy] Pickled ramps! Now you\'re a mountain person, honey.',
    mabel: '[stern] Pickled ramps. Don\'t you open those in my diner. I mean it.',
  },
  chow_chow: {
    _: 'Chow-chow! You\'ll want soup beans to go with that.',
    ruth: 'Chow-chow on soup beans. That is supper, honey.',
    mabel: '[smirk] Chow-chow! My mother\'s was sweeter. Don\'t tell me yours isn\'t good.',
  },
  sweet_cider: {
    _: 'Fresh cider! Smells like the orchard in October.',
    liesl: 'Suesser Most, we call it. Before it turns to something stronger. Keep it cold.',
  },
  cranberry_cordial: {
    _: 'Cranberry cordial! Pretty as a church window.',
    mabel: 'Look at that color! I\'d put it in the pie case just to look at.',
  },
  wild_apple: {
    _: 'One of the grove\'s Goldens! The whole county started from a tree like that.',
    mabel: 'A Golden Delicious, the real old kind. That\'s a pie apple, hon.',
    agnes: 'The Golden Delicious came out of Clay County in 1914. The Society has the nurseryman\'s letter.',
  },
  pawpaw: {
    _: '[surprised] A pawpaw! Haven\'t had one since I was a kid.',
    ruth: 'Pawpaws! Earl called them hillbilly bananas. Eat it today, honey. It won\'t wait.',
    walter: 'Pawpaw. Custard on a tree. In the Allgaeu we had no such thing.',
    liesl: '[happy] Pawpaw! I make a bread with it. You bring me three.',
  },
  peach: {
    _: 'A peach off your own tree? That\'s a summer worth waiting for.',
    mabel: '[happy] A peach! I\'ll make a cobbler that\'ll have the reverend asking for thirds.',
  },
  pear: {
    _: 'A pear off your own tree. That takes years of patience.',
    liesl: 'Birnen! Dried pears for the Christmas Kletzenbrot. Save me some.',
  },
  persimmon: {
    _: 'Persimmon! Folks read the winter in the seeds: spoon, knife or fork.',
    ruth: 'A ripe persimmon. After a frost, then. A green one\'ll turn your mouth inside out.',
  },
  green_persimmon: {
    _: '[smirk] Don\'t bite that. Wait for a frost. Trust me.',
  },
};
/** Any lunker or rare fish without its own lines. */
const BIG_FISH: Lines = {
  _: 'That\'s a fine {item}. Somebody\'s going to want to hear how you landed it.',
  barnaby: '[happy] Now that is a {item}. Tell me the whole fight, start to finish.',
  mabel: 'Look at that {item}! Bring it by and I\'ll fry it up for you.',
};
const ARTIFACT: Some = {
  agnes: '[surprised] Is that a {item}? Oh, dear, it belongs in a case. The case has been waiting.',
  gideon: '{item}. Old work. Nora will want that behind glass before you lose it.',
  clara: 'That {item} has a story in it. Nora will know which one.',
};
const MINERAL: Some = {
  agnes: '{item}! The mineral wing has a space shaped just like that.',
  gideon: '[happy] {item}. Clean specimen. Don\'t let Milo polish it.',
};
const GEODE: Some = {
  gideon: 'A {item}. Bring it to the forge and I\'ll crack it for you. Twenty-five coin.',
  agnes: 'An uncracked {item}. Caleb opens those. Bring me whatever\'s inside.',
  toby: 'Is that a geode? Can I watch when Caleb cracks it? He lets me hold the chisel. Sometimes.',
};
/** A forged tool in your hand: Coke-Fired Steel (tier 2) or Blue-Steel (tier 3). {tool} is its name. */
const COKE_TOOL: Lines = {
  _: 'That\'s a fine {tool}. Caleb\'s work, I\'d bet.',
  gideon: '[happy] {tool}. Still holding its temper, I see. Good.',
  toby: 'The {tool}! I pumped the bellows for that one. Well, some of it.',
  ruth: 'Look at that {tool}. Shines like a new nickel.',
};
const BLUE_TOOL: Lines = {
  _: 'Is that Blue-Steel? Lord, it\'s prettier than my wedding silver.',
  gideon: '[happy] The {tool}. Best thing I ever pulled out of a fire. Don\'t lend it to anybody.',
  toby: '[surprised] The Blue-Steel! Caleb let me hold it once. For one second.',
  walter: 'Blue steel. In Sonthofen there was one smith who could make that. Now there is one here.',
};
const FORGED: Record<string, 'hoe' | 'can' | 'axe' | 'pick' | 'machete'> = { hoe: 'hoe', can: 'can', axe: 'axe', pick: 'pick', machete: 'machete' };
const ARTIFACT_IDS = new Set(ARTIFACTS.map((a) => a[0]));
const MINERAL_IDS = new Set(MINERALS.map((a) => a[0]));

function heldBark(game: Game, id: string): { key: string; line: string } | null {
  const st = game.selected;
  const it = st && ITEMS[st.id];
  if (!st || !it) return null;
  const fill = (s: string | undefined) => (s ? s.replace(/\{item\}/g, it.name) : null);
  const line = it.tool && FORGED[it.tool];
  if (line) {
    const tier = game.progress.tools[line] ?? 0;
    if (tier < 2) return null;
    return { key: `tool_${line}_${tier}`, line: pick(tier >= 3 ? BLUE_TOOL : COKE_TOOL, id).replace(/\{tool\}/g, FORGE_NAMES[line][tier]) };
  }
  const own = HELD[st.id];
  if (own) return { key: `held_${st.id}`, line: fill(pick(own, id))! };
  const fish = FISH_BY_ID[st.id];
  if (fish && (fish.rare || fish.size === 'lunker')) return { key: `held_${st.id}`, line: fill(pick(BIG_FISH, id))! };
  const some = ARTIFACT_IDS.has(st.id) ? ARTIFACT : MINERAL_IDS.has(st.id) ? MINERAL : GEODES[st.id] ? GEODE : null;
  const l = some && fill(some[id]);
  return l ? { key: `held_${st.id}`, line: l } : null;
}

/** The first week of a season, once a year each. */
const SEASON: Record<string, Lines> = {
  Spring: {
    _: 'Mud season. Ramps on the hillsides and peepers in the ditches. Spring\'s here.',
    mabel: '[happy] Ramp season! The diner\'s going to smell like a gym sock and I don\'t care one bit.',
    ruth: 'Mud season. Wipe your feet twice. The ramps are up on the north slopes, honey.',
    gideon: 'Spring. Mud to the axles, and everybody needs a hinge.',
    walter: '[happy] The ramps are up! Tuesday, on the bald. Bring a knife and a sack.',
    agnes: 'Spring. The basement floods a little every April. I move the 1889 boxes up a shelf.',
    barnaby: 'Spring! The peepers are so loud by the station it sounds like a train full of whistles.',
    clara: 'Spring peepers. My night recordings are ruined. I love it.',
    pippa: 'It\'s SPRING. The Club\'s first expedition is mud.',
    liesl: 'Spring! Time for Osterbrot, and the garden, if the mud lets me.',
    matthias: 'Spring. Wood\'s wet, carving\'s slow. So I sharpen things.',
  },
  Summer: {
    _: 'Hot as a stovepipe out there. Cicadas going like a sawmill.',
    mabel: 'Summer! Sweet tea by the gallon, and the grill\'s hotter than the kitchen.',
    ruth: 'Hot one. Cicadas so loud I can\'t hear my own radio.',
    gideon: 'A forge in July. I sweat like a sinner in church.',
    walter: 'Summer on the bald: bee balm and blackberries. Bring a hat.',
    agnes: '[smirk] Summer. The museum\'s the only cool building in town, so suddenly everyone loves history.',
    barnaby: 'Heat shimmer off the rails. Looks like the line runs somewhere new.',
    clara: 'The cicadas hit ninety decibels last night. I\'m writing a paper.',
    toby: 'Caleb lets me work the bellows in summer. It\'s ninety degrees by the bellows.',
    sam: 'The cicadas are saying their names. I\'m almost sure of it.',
    liesl: 'Too hot to bake. I bake anyway. What else would I do?',
  },
  Fall: {
    _: 'Leaves are turning on the ridge. Harvest time.',
    mabel: '[happy] Fall! Apple butter, buckwheat cakes, and the whole ridge on fire with color.',
    ruth: 'Leaves turning. Earl drove me up the ridge every October just to look at them.',
    gideon: 'Fall. Everybody wants their axe sharp before the first frost.',
    walter: 'Fall. The ginseng berries are red. We look, and we leave the young ones be.',
    agnes: 'Fall is my season. Everything smells like an old book.',
    barnaby: 'Best light of the year on the platform. Gold all afternoon.',
    clara: 'The ridge static goes crisp when the air cools. Real science, I promise.',
    pippa: 'Buckwheat Festival soon. I\'m eating eleven pancakes this year.',
    liesl: 'Apples, pears, plums if I am lucky. My kitchen smells like heaven.',
    matthias: 'A maple came down crooked on the ridge. I\'ll get a good bowl out of it.',
  },
  Winter: {
    _: 'Snow on the ridge and woodsmoke in the hollow. Winter\'s here.',
    mabel: '[happy] Winter! Soup beans and cornbread till March. Come in out of the cold, hon.',
    ruth: 'Snow on the ridge. Keep your woodbox full and your feet dry.',
    gideon: 'Winter. I keep the forge hot, and half the town stops by to stand near it.',
    walter: 'Winter. The bald is asleep, so I sleep a little longer too.',
    agnes: 'Winter. Woodsmoke and old ledgers. I don\'t mind the dark.',
    barnaby: 'Snow on the rails. Clean as a fresh sheet. Prettiest the line ever looks.',
    clara: 'Long winter nights mean more hours of static. I\'m thrilled. Honestly.',
    sam: 'Wren says snowmen don\'t count as cryptids. I disagree.',
    liesl: 'Winter! Lebkuchen and stollen. Come in, the oven is always on.',
    matthias: 'Good carving weather. Too cold to do anything but sit still.',
  },
};

/** The homestead, once each. */
const HENS: Lines = {
  _: 'Heard Esther set you up with hens. Fresh eggs every morning. Lucky.',
  ruth: '[happy] How are my girls? You talk to them mornings? They lay better when they\'re talked to.',
  pippa: 'Your hens have names! Grandma Esther named them. Mine would\'ve been better.',
  mabel: 'Bring me your eggs, hon. I pay better than the store.',
};
const GOAT: Lines = {
  _: 'Heard you\'ve got a goat out there. Keep your laundry off the line.',
  ruth: '[smirk] That goat eaten everything you own yet? Give it a week.',
  sam: 'Does your goat have a name? It should have a very serious name.',
  gideon: 'A goat ate a hinge off my store door once. The whole hinge.',
};
const COW: Lines = {
  _: 'Heard you got a milk cow. That\'s a real farm now.',
  ruth: '[happy] How\'s your cow? Talk to her while you milk. She\'ll give more.',
  mabel: 'Real milk! Bring me a can for the coffee and I\'ll owe you.',
  liesl: 'A cow! Now you can make proper cheese. I will teach you how it smells when it is right.',
};
const GARDEN: Lines = {
  _: 'Folks say your garden\'s coming in thick as a quilt.',
  ruth: 'Saw your garden from the road. Every row planted. Earl would\'ve tipped his hat.',
  walter: '[happy] Your garden is full, I hear. A full garden is a prayer that needs no words.',
  mabel: 'Heard your garden\'s coming in. Save me your sweet corn.',
  liesl: 'So many rows! You will need a cellar for all that.',
};
const KITCHEN: Lines = {
  _: 'A kitchen on the cabin? Look at you, settling in.',
  liesl: '[happy] A real kitchen now! Come by, I give you some of my crock\'s starter. No, I insist.',
  mabel: '[smirk] Heard you built yourself a kitchen. Don\'t go putting me out of business, hon.',
};
const ORCHARD: Lines = {
  _: 'Heard your fruit trees are bearing. That\'s a place somebody means to stay.',
  liesl: 'Your trees are bearing! Bring me the first fruit. It is luck for the baker.',
  mabel: 'Fruit off your own trees! I\'ll put a pie on the board with your name on it.',
  walter: 'Trees take patience. You planted for somebody you have not met yet. Good.',
};
/** Caleb kept your animals while you rode the Rail Pass (and everyone heard about it). */
const CARETAKER: Lines = {
  _: 'Caleb says your place ran fine while you were gone. He says it like he\'s surprised.',
  ruth: '[smirk] Caleb told me he talked to your animals the whole time you were gone. Caleb! Talking!',
  mabel: 'Caleb came in smelling like your barn every morning you were away. I made him sit by the door.',
  toby: 'Caleb fed your animals and made me carry the water. I\'m practically a farmer now.',
};

/** Home from a Rail Pass stop (once each, per stop). */
const RAIL_BACK: Record<string, Lines> = {
  barrens: {
    _: 'Back from the High Barrens! Is it as cold up there as Walter says?',
    barnaby: '[happy] Back from the Barrens! Did Walter make you climb something? He made me climb something in \'71.',
    walter: 'You saw the high country. Now you know why I tell it twice.',
    agnes: 'The Barrens! There\'s a 1913 survey map in the Archive of exactly where you walked.',
    clara: 'Was it quieter up there? Tell me it was quieter. I need it for my thesis.',
    mabel: 'You came back from the mountains thinner. Sit down. Rosti, Walter calls it? I\'ll do my own.',
    liesl: '[smirk] You ate at the Kaeserei? Tell me true: better than mine? No. Do not answer.',
    ruth: 'My granddaddy picked blueberries up there for a nickel a gallon.',
    matthias: 'Did you see the masks in the Mountain Hall? Opa says they aren\'t as good as mine. He\'s being polite.',
  },
  tidewater: {
    _: 'Back from the bay! Did you bring the salt air with you?',
    barnaby: '[happy] The bay! Coal smoke and low tide. Newport News took half the coal this hollow ever dug.',
    agnes: 'Tidewater! Our coal went down there by the trainload and came back as paychecks.',
    clara: 'Sea fog and a foghorn. I\'d give a year of grant money to record that.',
    mabel: 'Did you eat oysters? Don\'t tell me. I\'m jealous enough.',
    walter: 'The sea. I crossed it once, in \'62, and decided once was plenty. Was it kind to you?',
    ruth: 'Earl\'s brother worked the coal piers. Came home smelling of salt every Christmas.',
    gideon: 'That collier your lighthouse keeper talks about carried No. 3 coal. Our hill\'s been to sea.',
  },
  ghost: {
    _: 'Back from Cinderbank! Is the old coal town still standing?',
    barnaby: '[happy] Back from the gorge! Ada Redfern wired that you minded the stove and paid for your soup beans. That\'s a good report in Cinderbank.',
    agnes: 'Cinderbank! There\'s a survey map in the Archive of the New River Gorge branch. It doesn\'t show the town, only the coal under it. Typical.',
    clara: 'A ghost town with its own darkroom and a keeper who writes everything down? I\'d give a year of grant money to record that.',
    gideon: 'That old tipple coal had a reputation in the camps. Sounds like the gorge kept it.',
    matthias: 'I carved a Cinderbank miner once, from an old photograph Ada sent down. His cap was too big for him too.',
    ruth: 'My granddaddy hauled ties down that branch. Said the gorge was so steep the river looked like a ribbon dropped from a pocket.',
    walter: 'Cinderbank? Coal town, gorge, old stories. You go see Ada, ja? She writes it all down, so it does not get lost.',
    mabel: 'You came back from the gorge thin. Sit down, honey. I\'ll heat you soup beans.',
    liesl: 'The old company store still has its shelves? Good. A town with shelves is not gone yet.',
  },
};
const HONORARY: Lines = {
  _: 'Is that a real honorary rail pass? Good for you.',
  barnaby: '[surprised] An honorary pass! They gave me one in \'79 and I never once rode on it. You ride on it.',
  agnes: 'An honorary pass. That\'s the C&O saying thank you, eighty years late.',
  walter: 'Honorary, ja? Good. Now you must use it.',
  clara: 'An honorary pass. You\'re rail history now. It\'s going in the broadcast.',
  mabel: '[smirk] Well, ain\'t you fancy. Free coffee for the C&O\'s guest of honor.',
};

/** The Cryptid-Dex: species logged. */
const DEX_AT: Array<[number, Lines]> = [
  [37, {
    _: 'Folks say you\'ve logged every last one. Thirty-seven! The whole county\'s proud.',
    agnes: '[surprised] All thirty-seven. Every one. Dear, I need to sit down. The Society is complete.',
    clara: 'Thirty-seven of thirty-seven. I\'m reading the whole list on air. Slowly.',
    barnaby: '[happy] Every story this hollow ever told, and you shook hands with all of them.',
    vance: 'All thirty-seven. I spent years up there and never got close. You did it kind. That\'s what counts.',
    walter: 'All of them. Ach. Josef would have wanted to shake your hand.',
    pippa: '[happy] ALL OF THEM. The Club is retiring your number. It\'s number one.',
  }],
  [25, {
    _: 'Twenty-five of the old ones! You\'re the talk of the county.',
    agnes: '[happy] Twenty-five! I had to order a new ledger. The good kind, with the ribbon.',
    clara: '[surprised] Twenty-five species. My department head called me. Called. Me.',
    barnaby: 'Twenty-five! Harlan would shake your hand till it came off.',
    mabel: 'Twenty-five monsters, and you still come in for pancakes. You\'re good people.',
  }],
  [10, {
    _: 'Heard you\'ve logged ten of the old things. Folks are starting to believe you.',
    agnes: '[happy] Ten species! The Society hasn\'t had ten honest entries since 1952.',
    clara: 'Ten logged. That\'s a sample size. I\'m almost respectable now.',
    pippa: 'TEN! The Club only has three. One of them is Leo\'s cat.',
    gideon: 'Ten of them, I hear. And you\'ve still got all your fingers.',
  }],
];
/** The Angler's Catalogue: species caught. */
const FISH_AT: Array<[number | 'valley', Lines]> = [
  ['valley', {
    _: 'They say you\'ve caught every fish in the valley. Artie\'s beside himself.',
    barnaby: '[surprised] Every fish in the valley. Every one. I need a new hobby. You finished mine.',
    mabel: 'Every fish in these hills! There\'s a fish fry on the board in your honor.',
  }],
  [15, {
    _: 'Fifteen kinds of fish? You must live at the creek.',
    barnaby: '[happy] Fifteen species! I\'ve fished this valley since Truman and I\'ve only had twelve.',
    walter: 'Fifteen fish! Next you will want to fish the sky.',
  }],
  [5, {
    _: 'Heard you\'re filling up your angler\'s book. Five kinds already.',
    barnaby: 'Five kinds of fish in your book already! You\'re turning into a fisherman, Ranger.',
  }],
];
const DARTER: Lines = {
  _: 'Heard you found a candy darter and put it back. That\'s the right thing.',
  agnes: 'A candy darter! And you let it go. Good. There are not many left anywhere.',
  walter: '[happy] Candy darter. Blue and orange, like a little flag. You let it go, ja? Gut.',
  clara: 'An endangered candy darter, logged and let go. That\'s the whole job, isn\'t it.',
  barnaby: 'Saw a candy darter once as a boy, in the Gauley. Thought I\'d dreamt it.',
};

/** Museum accession news: first finds, wings filling, the Archive and Gift Shop milestones. */
const DONATION_NEWS: Record<string, Lines> = {
  first_specimen: {
    _: 'Nora\'s got a light on in the Society after hours. First specimen in years, folks are saying.',
    agnes: 'Our first new specimen in years, dear, and the case is dusted. I stayed late just to look at it lit.',
    mabel: 'First donation at the Society in years! Nora came into the diner this morning humming, and Nora does not hum.',
    gideon: 'Nora\'s got a new specimen under glass. She asked me to look at the mount and not touch it. I didn\'t touch it.',
  },
  museum_archive: {
    _: 'The Society\'s Archive Basement is open again. Half the county\'s gone down the stairs to look at old survey maps.',
    agnes: 'The Archive Basement is open, dear. I found a map of the valley from before the railroad and stood down there reading it till my feet went cold.',
    ruth: 'Nora showed me the Society\'s old survey maps. Our whole hollow used to be one sheet of paper. I asked for a copy of the page with the church on it.',
  },
  museum_giftshop: {
    _: 'The Society gift shop is open! Moonberry seeds and pedestals, and the whole town walking through the cases twice.',
    mabel: 'Nora opened the gift shop and Wren\'s class bought every moonberry seed before lunch. Every one.',
    agnes: 'The Gift Shop is OPEN, dear. I sold a display pedestal to a man who came in to ask about the county review and left with a membership. I am hardly sorry at all.',
    pippa: 'The gift shop has CABIN DISPLAY PEDESTALS. I\'m saving for the little one so I can put my own museum in my room.',
  },
  first_artifact: {
    _: 'Nora\'s put a Valley Artifact on the front shelf. First one in the wing, folks say.',
    agnes: 'Our first Valley Artifact, dear. I am putting it where the afternoon light reaches. It has waited long enough.',
    ruth: 'Nora showed me the first artifact from the mud. Somebody\'s whole afternoon a hundred years ago, and now it\'s on a shelf.',
    gideon: 'Nora\'s first artifact. Flint, she says. I\'d have sold it for a whetstone, so it\'s a good thing it went to a museum.',
  },
  first_mineral: {
    _: 'The Hollow Minerals wing has its first stone under glass. Caleb\'s been telling everybody about its grain.',
    agnes: 'Our first Hollow Mineral, dear! Caleb came by to argue about the label. I let him hold the card, not the stone.',
    gideon: 'First mineral in Nora\'s new wing. Hardness, cleavage, grain: I could have told her all that from here. She had to weigh it herself.',
    clara: 'Nora has a mineral under glass now, and Wren says it hums. It does not hum. I checked it with the meter. She\'s very disappointed.',
  },
  artifact_wing: {
    _: 'All twelve Valley Artifacts are in Nora\'s cases. There\'s a brass plaque under the wing now.',
    agnes: 'Twelve artifacts, dear. The whole wing. I stood in front of it before opening and had to have a sit-down.',
    ruth: 'Twelve pieces of the valley\'s old life in one room. Earl\'s granddaddy would have stood there with his hat in his hand.',
    gideon: 'Twelve artifacts under glass. I\'ve handled half of them at the forge and broke none. That\'s a record.',
  },
  mineral_wing: {
    _: 'The Hollow Minerals cases are full, all twelve. Nora\'s added a little lamp so the calcite glows.',
    agnes: 'The Hollow Minerals wing is complete. Twelve stones, and the children press their faces to the glass at the calcite. I clean it every evening.',
    gideon: 'Twelve minerals, all catalogued. I only disagreed with two labels, and Nora changed one. That\'s progress.',
    clara: 'Wren made you that geode lamp for finishing the mineral wing. She\'s very proud. The other children think it means the rock sings. It does not. Probably.',
  },
};

/** A week or more after a restoration: how it's settled in. */
const PROJECT_AFTER: Record<string, Lines> = {
  proj_neon: {
    _: 'Friday story hour at the diner\'s so full folks stand by the pie case.',
    mabel: '[happy] Folks drive in from Elkins just to see the sign. I put out two more booths.',
    toby: 'I fixed a flicker in the A. Caleb says that\'s how it starts. I don\'t know what "it" is.',
  },
  proj_station: {
    _: 'Folks wave at the handcar now. A month ago nobody\'d have looked up.',
    barnaby: '[happy] I sweep the platform every morning. Nobody asked me to. That\'s how you know it\'s mine.',
    agnes: '[smirk] Artie\'s wearing the cap again. All day. Even in the diner.',
  },
  proj_gazebo: {
    _: 'Sunday music in the gazebo. I don\'t miss a week now.',
    ruth: 'My mandolin fingers got their calluses back. Took me three Sundays.',
    pippa: 'The gazebo has a squeaky board on the left. We use it as a drum.',
  },
  proj_chapel: {
    _: 'That chapel bell carries clear down the hollow on a still morning.',
    ruth: 'The bell\'s the first thing I hear Sunday mornings now. I don\'t set an alarm anymore.',
    agnes: 'I go into the chapel on weekdays now, just to sit. I needed a quiet place in town.',
  },
  mine_open: {
    _: 'The lamp house light burns every night now. Feels like somebody\'s keeping watch.',
    gideon: 'Hum\'s still there under the lamp house. Some mornings I think it\'s counting.',
    walter: 'I walked past the lamp house today without stopping. Small things, ja?',
  },
};
/** The 1914 board filling with OUT tags, as the Deep Seam gives its men back. */
const MINE_AT: Array<[number, Lines]> = [
  [8, {
    _: 'Eight of the twelve back on the board. Folks walk past the lamp house slower now.',
    walter: 'Eight. Josef\'s twelve, nearly home. Don\'t hurry the last ones. The mountain doesn\'t like hurry.',
    gideon: 'Eight checks. I keep the forge lit at night now, in case you come down late.',
  }],
  [4, {
    _: 'Four checks back on the 1914 board, they say. Four men out after all this time.',
    gideon: '[sad] Four checks on the board. I walked up and looked. Then I went home and didn\'t talk for an hour.',
    ruth: 'Four of them out. I took a pie up to the lamp house. I don\'t know who for.',
  }],
];

/** Buster has things to say too, mostly with his nose. */
const BUSTER_SAYS = ['Woof!', 'Wuff.', 'Arroo-roo-roo!', 'Hrrmph.', '*snuffle* Wuf!'];
const MEATY = new Set(['raw_venison', 'foraged_meat', 'smoked_venison', 'venison_stew', 'rabbit_haunch', 'rabbit_pot_pie', 'pepperoni_roll']);

/** What Buster says (and does) when you stop to say hello. */
export function busterPages(game: Game, tag?: string, season: string = game.clock.season): string[] {
  const day = game.clock.day, w = game.weatherNow();
  const held = game.selected?.id;
  const say = `BUSTER: "${BUSTER_SAYS[(day + game.talkCount('buster')) % BUSTER_SAYS.length]}"`;
  let act: string;
  if (held && (MEATY.has(held) || FISH_BY_ID[held])) act = `Buster's nose finds your ${ITEMS[held].name} before you do. He sits, very politely, and drools on your boot.`;
  else if (tag === 'waiting') act = 'Buster is parked by the diner\'s back door, where Ida slips him bacon ends when Artie isn\'t looking. His eyes say: you didn\'t see anything.';
  else if (tag === 'sunday') act = 'It\'s Sunday, so Buster is allowed inside. He is on his very best behavior. Mostly.';
  else if (tag === 'fishing') act = 'Buster lies by the water, watching Artie\'s bobber with the patience of a saint.';
  else if (w === 'RAIN' || w === 'STORM') act = 'Buster shakes himself off right beside you. Thoroughly.';
  else if (w === 'SNOW' || season === 'Winter') act = 'Buster has snow on his nose and is very proud of it.';
  else if (season === 'Summer') act = 'Buster is flat on the cool boards, ears spread out like a rug.';
  else if (season === 'Fall') act = 'Buster has a leaf stuck to one ear and has decided it lives there now.';
  else if (season === 'Spring') act = 'Buster is muddy to the elbows and delighted about it.';
  else act = 'Buster wags his whole body.';
  if (!held && day % 3 === 0 && !tag) act = ['Buster sniffs your pockets for venison.', 'Buster rolls over for belly rubs.', 'Buster leans his whole weight against your shins.'][day % 9 / 3 | 0];
  return [say, act];
}

/** A steady 0..1 roll per person and day (who else chimes in on a bit of news). */
function hash01(day: number, id: string): number {
  let h = day * 2654435761;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 2246822519);
  return ((h >>> 0) % 1000) / 1000;
}

/** Caleb on keeping your place while you were off on the train, by what he had to keep. */
function caretakerLine(game: Game): string {
  const f = game.progress.farm, pet = game.progress.pet;
  if (f.animals.some((a) => a.kind === 'goat')) return '[smirk] Your goat and I came to an understanding while you were away. I won\'t say who won.';
  if (f.animals.some((a) => a.kind === 'cow')) return 'Milked your cow twice a day while you were gone. She likes my hands better. Don\'t take it personal.';
  if (game.progress.flags.has('hens')) return 'Your hens laid like clockwork while you were off. I ate two of the eggs. Called it wages.';
  if (pet) return `[sad] Your ${pet.name || 'companion'} sat at the end of the lane every evening you were gone. Don't stay away too long.`;
  return 'Your place kept fine. I checked. Twice.';
}

/** Hens, the barn's animals, a full garden, the kitchen and the orchard: once each. */
function homesteadBark(game: Game, id: string, said: (k: string) => boolean): { key: string; line: string; own: boolean } | null {
  const p = game.progress;
  const of = (key: string, lines: Lines) => ({ key, line: pick(lines, id), own: lines[id] !== undefined });
  if (p.flags.has('hens') && !said('home_hens')) return of('home_hens', HENS);
  if (p.farm.animals.some((a) => a.kind === 'goat') && !said('home_goat')) return of('home_goat', GOAT);
  if (p.farm.animals.some((a) => a.kind === 'cow') && !said('home_cow')) return of('home_cow', COW);
  if (p.flags.has('cabin_kitchen') && !said('home_kitchen')) return of('home_kitchen', KITCHEN);
  if (Object.values(p.farm.trees).some((t) => game.clock.day - t.day >= TREE_MATURE) && !said('home_orchard')) return of('home_orchard', ORCHARD);
  const yard = game.maps.get('CABIN_YARD');
  const sk = `home_garden_${game.clock.year}_${game.clock.season}`;
  if (yard && yard.plots.filter((pl) => pl.crop).length >= 24 && !said(sk)) return of(sk, GARDEN);
  return null;
}

export function barkFor(game: Game, id: string, season: string = game.clock.season): string | null {
  const day = game.clock.day, p = game.progress;
  const said = (key: string) => p.barks[`${id}:${key}`] !== undefined;
  const saidToday = (key: string) => p.barks[`${id}:${key}`] === day;
  const say = (key: string, line: string) => { p.barks[`${id}:${key}`] = day; return line; };
  const recent = (d: number | undefined, span = 3) => d !== undefined && day - d >= 0 && day - d <= span;

  // Having a bad day.
  const bd = badDayLine(game, id);
  if (bd && !saidToday('bad')) return say('bad', bd);
  // A gathering in progress: talk about that.
  const ev = eventLine(game, id);
  if (ev && !saidToday('event')) return say('event', ev);
  // Sunday service in the churchyard.
  if (p.days.service === day && !saidToday('service')) return say('service', pick(SERVICE, id));
  // Their birthday.
  if (isBirthday(game, id) && !saidToday('bday')) return say('bday', pick(BIRTHDAY, id));
  // Your past, or your toast, remembered (once each).
  const pb = pastBark(game, id);
  if (pb && !said(pb.key)) return say(pb.key, pb.line);
  const sb = storyBark(game, id, said);
  if (sb) return say(sb.key, sb.line);
  // Valley Resonance: what the town says as it turns (once each, town-wide).
  const rb = resonanceBark(game, id);
  if (rb) return rb;
  // Milestones (for a few days after).
  if (recent(p.days.m_mothman, 5) && !said('mothman')) return say('mothman', pick(MOTHMAN, id));
  const w = latest(game, 'm_warden_');
  if (w && recent(w[1], 5) && !said(`warden_${w[0]}`)) return say(`warden_${w[0]}`, pick(WARDEN, id).replace(/\{cryptid\}/g, CRYPTID_BY_ID[w[0]]?.name ?? 'Warden'));
  const r = latest(game, 'm_rare_');
  if (r && recent(r[1], 3) && !said(`rare_${r[0]}`)) {
    const [cid, variant] = r[0].split(':');
    return say(`rare_${r[0]}`, pick(RARE, id).replace(/\{cryptid\}/g, CRYPTID_BY_ID[cid]?.name ?? 'cryptid').replace(/\{variant\}/g, variant === 'albino' ? 'Albino' : 'Static-Charged'));
  }
  // They found you out there.
  if (recent(p.days[`rescued_${id}`], 2) && !saidToday('rescued')) { const line = RESCUED[id]; if (line && !said(`rescued_${p.days[`rescued_${id}`]}`)) { say(`rescued_${p.days[`rescued_${id}`]}`, ''); return say('rescued', line); } }
  if (Object.keys(p.days).some((k) => k.startsWith('rescued_') && recent(p.days[k], 1)) && !said(`heard_${day}`) && id !== 'buster') {
    const k = Object.keys(p.days).find((kk) => kk.startsWith('rescued_') && recent(p.days[kk], 1))!;
    if (k !== `rescued_${id}` && Math.random() < 0.5) return say(`heard_${day}`, pick(HEARD, id));
  }
  // The day after a restoration (and a couple of days on).
  for (const [flag, lines] of Object.entries(PROJECT)) {
    const d = p.days[`m_${flag}`];
    if (d !== undefined && day > d && day - d <= 3 && !said(flag)) return say(flag, pick(lines, id));
  }
  // Museum news: first finds in each wing, the Archive and Gift Shop, complete wings.
  for (const [key, lines] of Object.entries(DONATION_NEWS)) {
    const d = p.days[`m_${key}`];
    if (d !== undefined && day > d && day - d <= 4 && !said(`don_${key}`)) return say(`don_${key}`, pick(lines, id));
  }
  // The Deep Seam: kin brought OUT, the seam sealed (after the finale only).
  const kin = KIN[id];
  if (kin && p.mine.tags[kin[0] as keyof typeof p.mine.tags] === 'out' && !said(`kin_${kin[0]}`)) return say(`kin_${kin[0]}`, kin[1]);
  const sealedDay = p.days.m_seam_sealed;
  if (sealedDay !== undefined && day - sealedDay <= 5 && !said('sealed')) return say('sealed', pick(SEALED, id));
  // What you're wearing / carrying.
  if (game.look.outfit === 'lapel_tag' && !said('lapel')) return say('lapel', pick(LAPEL, id));
  if (game.look.outfit === 'elias_coat' && !said('coat')) return say('coat', pick(COAT, id));
  const dressed = DRESSED[game.look.outfit];
  if (dressed && !said(`wear_${game.look.outfit}`)) return say(`wear_${game.look.outfit}`, pick(dressed, id));
  const hatLines = HAT_REMARKS[game.look.hat];
  if (hatLines && !said(`hat_${game.look.hat}`)) return say(`hat_${game.look.hat}`, (hatLines[id] ?? hatLines._).replace('Ranger', '{name}'));
  if (id === 'gideon') for (const [item, line] of Object.entries(GEAR)) if (ITEMS[item] && game.keepsake(item) && !said(`gear_${item}`)) return say(`gear_${item}`, line);
  // What's in your hand (one remark a day each, and never the same thing twice).
  const held = !saidToday('held') ? heldBark(game, id) : null;
  if (held && !said(held.key)) { say('held', ''); return say(held.key, held.line); }
  // News from your own place and your travels (a few days after, once each).
  const ct = p.days.m_caretaker;
  if (ct !== undefined && recent(ct, 4) && !said(`caretaker_${ct}`)) {
    if (id === 'gideon') return say(`caretaker_${ct}`, caretakerLine(game));
    if (CARETAKER[id] || hash01(day, id) < 0.3) return say(`caretaker_${ct}`, pick(CARETAKER, id));
  }
  for (const stop of ['barrens', 'tidewater', 'ghost']) {
    const back = p.days[`m_rail_${stop}`];
    if (back !== undefined && recent(back, 7) && !said(`railback_${stop}`)) return say(`railback_${stop}`, pick(RAIL_BACK[stop], id));
  }
  if (game.keepsake('honorary_pass') && !said('honorary')) return say('honorary', pick(HONORARY, id));
  const logged = dexTotals(game.dex).logged;
  for (const [n, lines] of DEX_AT) if (logged >= n) { if (!said(`dex_${n}`)) { for (const [m] of DEX_AT) if (m < n) say(`dex_${m}`, ''); return say(`dex_${n}`, pick(lines, id)); } break; }
  const caught = FISHES.filter((f) => (p.angler[f.id]?.n ?? 0) > 0);
  const valleyAll = FISHES.filter((f) => f.region === 'valley').every((f) => (p.angler[f.id]?.n ?? 0) > 0);
  for (const [n, lines] of FISH_AT) if (n === 'valley' ? valleyAll : caught.length >= n) { if (!said(`fish_${n}`)) { for (const [m] of FISH_AT) if (m !== 'valley' && (n === 'valley' || m < n)) say(`fish_${m}`, ''); return say(`fish_${n}`, pick(lines, id)); } break; }
  if (p.flags.has('fish_candy_darter') && !said('darter')) return say('darter', pick(DARTER, id));
  for (const [flag, lines] of Object.entries(PROJECT_AFTER)) {
    const d = p.days[`m_${flag}`];
    if (d !== undefined && day - d >= 7 && day - d <= 40 && !said(`${flag}_after`)) return say(`${flag}_after`, pick(lines, id));
  }
  const out = Object.values(p.mine.tags).filter((t) => t === 'out').length;
  for (const [n, lines] of MINE_AT) if (out >= n && out < 12) { if (!said(`mine_${n}`)) { for (const [m] of MINE_AT) if (m < n) say(`mine_${m}`, ''); return say(`mine_${n}`, pick(lines, id)); } break; }
  // Homestead news: the people who'd care say so; most others mention it now and then.
  const home = homesteadBark(game, id, said);
  if (home) { if (home.own || hash01(day, id) < 0.4) return say(home.key, home.line); say(home.key, ''); }
  // The first week of a new season.
  const sk = `season_${game.clock.year}_${season}`;
  if (game.clock.dayOfSeason <= 7 && !said(sk) && SEASON[season]) return say(sk, pick(SEASON[season], id));
  // Weather and the hour.
  const morning = game.clock.minutes < 12 * 60;
  if (morning && p.days.m_storm === day - 1 && !saidToday('storm')) return say('storm', pick(STORM, id));
  if (morning && p.days.m_fog === day - 1 && !saidToday('fog')) return say('fog', pick(FOG, id));
  if (game.clock.minutes >= 24 * 60 && !saidToday('late')) return say('late', pick(LATE, id).replace('Ranger', '{name}'));
  return null;
}

/** Remember a milestone so townsfolk can react to it. */
export function markMilestone(game: Game, key: string): void { game.progress.days[`m_${key}`] = game.clock.day; }
