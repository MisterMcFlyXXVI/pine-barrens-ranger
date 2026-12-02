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
import { CRYPTID_BY_ID } from '../data/cryptids';
import { ITEMS } from '../data/items';
import { eventLine, isBirthday } from './calendar';

type Lines = Partial<Record<string, string>> & { _: string };

const MOTHMAN: Lines = {
  _: 'Heard you logged the Mothman. In Point Pleasant they\'d throw you a parade.',
  agnes: 'The Mothman! Logged! I had to sit down when Clara told me. Sixty years of reports and you just... asked it nicely.',
  clara: 'You got the Mothman on tape. I\'ve listened to your field notes four times. I may cry on air tonight.',
  barnaby: 'Saw your Mothman entry. My cousin saw it in \'66 and never drove that bridge again. You went toward it.',
  pippa: 'THE MOTHMAN. Sam fainted. A little.',
  sam: 'I didn\'t faint. I sat down very fast.',
  mabel: 'Mothman! I\'m naming a pie after you. Red-eye cherry. It\'s going to be terrible and everyone will order it.',
};
const RARE: Lines = {
  _: 'Word is you logged a rare {cryptid}. The whole diner was talking about it.',
  agnes: 'A rare {cryptid}! Do you know how many of those the Society has records of? None. Now one.',
  clara: 'A {variant} {cryptid}. The odds on that are absurd. I ran them twice.',
  pike: 'A {variant} specimen! Splendid! Did it hum? Tell me it hummed.',
  pippa: 'A {variant} {cryptid}!! The Club logbook needs a new page. And glitter.',
  gideon: 'Rare one, I hear. {cryptid}. Good eye.',
};
const WARDEN: Lines = {
  _: 'They\'re saying the {cryptid} let you near it. The woods feel different. Quieter, in a good way.',
  agnes: 'The {cryptid}. Elias spent years trying to get close to it, and you did it by being kind. I don\'t know whether to laugh or cry, dear.',
  gideon: '{cryptid}, settled. I can sleep without the forge lit, maybe.',
  barnaby: 'The {cryptid}, at peace with us. Elias always said they only wanted manners. He\'ll want to hear it from you.',
  ruth: 'Ruth heard you made peace with the {cryptid}. My Earl always said the old ones just wanted manners.',
  clara: 'The static on the ridge dropped twelve decibels the night you logged the {cryptid}. I\'m not saying that\'s connected. I\'m saying it\'s data.',
};
const COAT: Lines = {
  _: 'That coat... that\'s Elias\'s, isn\'t it? It suits you.',
  mabel: 'Well, look at you in that coat. I patched those elbows twice. Wear it in good health, hon. He\'d want somebody to.',
  agnes: 'Oh. Elias\'s coat. For a second, from the back, I... never mind me. It suits you, dear. It always did want a ranger in it.',
  barnaby: 'Elias\'s old coat! Thought I saw him coming up the street. Gave me a turn.',
  gideon: 'That coat. Left elbow\'s my patch. The ugly one.',
};
/** Fun outfits: one remark each, once. */
const DRESSED: Record<string, Lines> = {
  prison_stripes: {
    _: 'Should I be calling the sheriff, or is that a costume?',
    mabel: 'Lord, hon, did you break out of the county lockup? Sit down, I\'ll get you a pepperoni roll before they catch you.',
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
    mabel: 'Are you getting married?! Who is it? You tell me first, hon, before Agnes hears.',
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
    barnaby: 'Signal lamp\'s lit. Red on the line all night. I stood on that platform till two in the morning, Ranger, and I\'m not ashamed of it.',
    agnes: 'The station has a roof again. Barney hasn\'t stopped smiling. It\'s unnerving.',
    gideon: 'Five nails I\'d have put different. Otherwise, sound work.',
  },
  proj_gazebo: {
    _: 'The gazebo! Come Sunday afternoon, the whole town\'s playing. Bring your feet.',
    ruth: 'Sundays we play. I\'ve got my mandolin restrung for the first time in eleven years.',
    pippa: 'The gazebo is the new Club HQ. Grandma Ruth says no. We\'re appealing.',
    gideon: 'Ridgepole\'s true to a sixteenth. Toby helped. Don\'t tell him I said so.',
  },
  proj_chapel: {
    _: 'The bell went out over the town this morning and half the street came onto their porches to listen. Nineteen years.',
    garrett: '"I rang it four times," the reverend says, and he has not stopped being pleased about it. "One for the service, one for the roof, one for the town, and one for the ones who never came home. That is the correct number."',
    ruth: 'That bell. Earl and I were married under it, and I have not heard it since. I had to sit down on the step.',
    barnaby: 'I hauled that tin up on the handcar myself. Reverend rode up front with his boots on the rail like a boy.',
    toby: 'I dropped one nail. One! Nobody saw. Gideon saw.',
  },
  mine_open: {
    _: 'The lamp house is lit. First time since \'78. People keep walking up the hill just to look at it.',
    gideon: 'I put my hand on the boards last night. The hum\'s still there. But it doesn\'t sound lonely anymore.',
    ruth: 'Walter Meissgeier walked up that hill and took his own check down off the board. First time since \'78. Earl would\'ve been so proud of him.',
    walter: 'They opened the lamp house. I stood at the bottom of the hill and could not climb it. 312 is still up there. Since the morning I walked out and Danny did not. Not yet. Soon, maybe.',
    liesl: 'Walter came home from the lamp house and sat in his chair with the check in his hand till the fire went out. Then he said, "So. Tomorrow is a picking day." Nineteen years I waited to hear him say it like that.',
    agnes: 'Danny\'s check came down off the lamp-house board. Elias held it all night. Thank you, dear.',
  },
};
/** The Deep Seam: when a townsperson's own kin comes OUT on the 1914 board. */
const KIN: Record<string, [string, string]> = {
  pippa: ['calloway', 'Dewey Calloway was my great-great-uncle. He was a BRAKEMAN. At seventeen! Grandma Ruth says I have his chin. I\'m going to be a brakeman too. Of a handcar.'],
  ruth: ['haddix', 'Silas Haddix. Earl\'s granddaddy. Earl used to say his people were "still down there." I never knew he meant it so plain. Thank you, honey.'],
  sam: ['haddix', 'Grandma cried about Silas Haddix. The good kind. I made her tea. I did it wrong. She drank it anyway.'],
  agnes: ['vance', 'Clement Vance. Our great-uncle. Mother kept his chalk in a matchbox. I\'m putting it in the Society\'s case, next to the board. Thank you, dear.'],
  vance: ['vance', 'Clement went back in for his men. That\'s all the family ever knew about him. That, and now this: he came out.'],
  walter: ['kessler', 'Anselm Kessler. Josef\'s apprentice. Josef wrote about him in every letter home until 1914. Then never again. Now he is OUT. Josef can stop waiting.'],
  matthias: ['kessler', 'A timber apprentice, nineteen. Josef\'s apprentice. I keep thinking: that would have been me. I\'m carving him a dovetail box.'],
  liesl: ['kessler', 'Walter cried this morning, for the first time since \'78. For a boy he never met. I made him a stollen. That is what I can do.'],
};
const SEALED: Lines = {
  _: 'Did you feel that, a few days back? Like the whole hill sighed. Gideon says the hum is gone.',
  gideon: 'The hum\'s gone. Forty years I could feel it through my boots. Now it\'s just a hill. I slept nine hours.',
  walter: 'You closed Josef\'s hand. The mountain has its tithe of quiet now, and it is a good quiet. Come up the bald with me Tuesday.',
  ruth: 'They say you brought every one of them out of that hill. Earl would have shaken your hand till it fell off.',
  vance: 'You sealed the Deep Seam. I went up to the lamp house at dawn. The board\'s all OUT. Somebody hung mint over it. Walter, I expect.',
  agnes: 'The 1914 board is coming to the Society. All twelve on OUT. I\'m writing the placard myself, and it is going to be long.',
  clara: 'The static on the ridge has a new floor since the mine went quiet. I can hear the creek in my headphones now.',
  barnaby: 'The ore-cart lift! First thing on those rails in eighty years with somebody alive in it. Proud of you.',
};
const LAPEL: Lines = {
  _: 'That\'s an old No. 3 check on your collar, isn\'t it? Polished up nice.',
  walter: 'You wear it! Gut. 312. I hung it there the morning I walked out. Now it walks out with you every day.',
  gideon: 'Walter\'s check. I soldered the pin on. Didn\'t think he\'d ever give it to anybody. Wear it straight.',
  ruth: 'Is that Walter\'s 312? Oh, honey. Earl carried him out of that hill. And now you carry his check. That\'s how it goes round.',
  vance: 'Walter\'s brass. He offered it to me first, you know. I told him it belonged on somebody who came out of that mine on their own feet.',
};
const STORM: Lines = {
  _: 'Some storm last night, eh? Thought the roof was coming off.',
  barnaby: 'Storm took a limb off the big oak by the station. Missed the platform by a hair. Old girl\'s lucky.',
  mabel: 'Power flickered three times last night. I baked by lantern. The biscuits came out better, honestly.',
  gideon: 'Lightning hit the ridge four times. I counted. Clara\'s tower took one of them.',
  clara: 'Did you hear the ridge last night? The static was singing. I got forty minutes of it on tape.',
  ruth: 'My hens are all accounted for after that storm. I went out in my nightgown to check. Don\'t tell anybody.',
  pippa: 'The storm was SO loud. Sam slept under the table.', sam: 'It was a strategic location.',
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
  clara: 'Burning the midnight oil too? Welcome to the night shift. The good calls come in after one.',
  gideon: 'Can\'t sleep either? Forge is banked. Hum\'s quiet tonight.',
  barnaby: 'You should be in bed. So should I. Neither of us is, so.',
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
  gideon: 'Birthday. Toby forgot again. I\'m not hurt. I\'m a little hurt.',
  clara: 'Guess whose birthday it is! I\'m playing my own request line all night.',
  pippa: 'IT\'S MY BIRTHDAY. I am nine and three-quarters today. Well, ten. TEN.',
  sam: 'It\'s my birthday. You don\'t have to do anything. But you could.',
  toby: 'It\'s my birthday! Nobody ever remembers. That\'s fine. It\'s fine!',
  ruth: 'Eighty-one years today, honey. Every one of them earned.',
  vance: 'Birthday. Agnes threatened me with a cake. I\'m hiding out here.',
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
  gideon: 'GIDEON: "You\'re walking. Good. I\'ll say it once: when the woods go quiet, you turn around. Quiet\'s the only warning you get."',
  ruth: 'RUTH: "There\'s my patient. You ate? Don\'t lie to me, I can tell."',
  clara: 'CLARA: "I logged the hum on 66.1 last night. You\'re in my notes now, as \'Ranger, flattened.\' Sorry. Science."',
  barnaby: 'BARNEY: "Buster\'s been sitting by the door all morning waiting for you to come by. Go on, he wants to check you over."',
};
/** Everyone else heard about it by breakfast. */
const HEARD: Lines = {
  mabel: 'MABEL: "Heard you had a night of it. Sit. The first plate\'s free and the second one\'s mandatory."',
  agnes: 'AGNES: "Elias came home like that once. Muddy to the knees and not saying what he saw. Please be more careful than he was."',
  pippa: 'PIPPA: "Is it true something knocked you over?! Was it big? Was it BIGGER than Buster?"',
  sam: 'SAM: "Grandma says you got knocked down by something in the woods. I made you a get-well rock."',
  _: '"Heard you got knocked flat out there. Glad you\'re in one piece."',
};

export function barkFor(game: Game, id: string): string | null {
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
  // Weather and the hour.
  const morning = game.clock.minutes < 12 * 60;
  if (morning && p.days.m_storm === day - 1 && !saidToday('storm')) return say('storm', pick(STORM, id));
  if (morning && p.days.m_fog === day - 1 && !saidToday('fog')) return say('fog', pick(FOG, id));
  if (game.clock.minutes >= 24 * 60 && !saidToday('late')) return say('late', pick(LATE, id).replace('Ranger', '{name}'));
  return null;
}

/** Remember a milestone so townsfolk can react to it. */
export function markMilestone(game: Game, key: string): void { game.progress.days[`m_${key}`] = game.clock.day; }
