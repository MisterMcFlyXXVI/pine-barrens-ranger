/**
 * Campaign: "The Signal on Radio Ridge".
 *
 * Harlan Vance was a C&O trackman for thirty-four years. His younger brother
 * Danny died in the Pine Hollow No. 3 cave-in. When the county started talking
 * about closing the town's school, post office and branch line, Harlan took the
 * fire-watch job and set out to PROVE the folklore was real so people would come.
 * He chained an injured Sheepsquatch with iron traps and drove it up the ridge in
 * a storm. The Wardens turned him back. Ashamed, he holed up in the old
 * fire-warden cabin above the Quiet Zone, broadcasting into the static.
 *
 * This file holds the words: the opening drive, the player's reason for coming,
 * the ranger's own log, Harlan's journal and its nine torn pages, Act II letters
 * and town scenes, the porch radio, the Midnight Broadcast and the dawn epilogue.
 * Progress itself lives in engine/campaign.ts.
 */
import type { MapId } from './mapgen';
import { PASTS, REASON_OF, type Past } from './backstory';

export const ACT_TITLES: Record<number, [string, string]> = {
  1: ['ACT I', 'The Fire-Watch'],
  2: ['ACT II', 'Restoring Pine Hollow'],
  3: ['ACT III', 'The Four Wardens'],
  4: ['ACT IV', 'The Midnight Broadcast'],
  5: ['EPILOGUE', 'Keeper of the Barrens'],
};

/** The four Territorial Wardens of Act III. */
export const WARDENS = ['sasquatch', 'wendigo', 'thunderbird', 'awful'] as const;

/* ------------------------------------------------------------------ */
/* Why you came                                                        */
/* ------------------------------------------------------------------ */

export type Reason = 'loss' | 'mistakes' | 'away';
export const REASONS: readonly Reason[] = ['loss', 'mistakes', 'away'];

/** Artie's question on the drive up (the answers and what follows live in data/backstory.ts). */
export const BARNEY_ASKS: readonly string[] = [
  'Artie drives with one wrist on the wheel. The radio fades to static somewhere past the Quiet Zone sign.',
  'Artie: "{name}, right? Nora read me your letter twice. Can I ask you something, {name}? Folks don\'t take a ranger\'s post way up here for the pay. Why\'d you come?"',
];

/* ------------------------------------------------------------------ */
/* Opening & epilogue panels                                           */
/* ------------------------------------------------------------------ */

/** Shown before Artie's question (ad, the legend, the drive). */
export const INTRO_TEXT: readonly string[] = [
  'You answered a classified nobody else would: "OVERNIGHT FIRE-WATCH RANGER, PINE HOLLOW, W.VA. Room & board. Solitude. No questions asked." Folks born here just call it Pine Holler.',
  'The last ranger, Harlan Vance, walked out of his cabin one stormy night three autumns ago and never came back down. Folks say the Barrens took him. His sister Nora says he\'s just stubborn.',
  'Arthur Finch, the old stationmaster, picks you up at the depot in a truck older than you are. The road climbs into the Quiet Zone, where radios go silent and the tower on the ridge still blinks red.',
];
/** Shown after your answer. */
export const INTRO_CABIN: readonly string[] = [
  'The cabin is yours now: an overgrown garden, a cold stove, a field radio on the porch, and Harlan\'s half-burned journal on the table. Something out in the tall grass watches you carry your bag inside.',
];

export const EPILOGUE_TEXT: readonly string[] = [
  'Dawn at the old C&O station. Mist sits on the rails like water. Out of it, walking the ties the way only a trackman can, comes Harlan Vance: thinner, grayer, a wooden carving cradled in his arms.',
  'He sets it on the platform: a Sheepsquatch, hand-carved from ridge white oak, every curl of fleece cut by hand. "Three winters," he says. "For Nora\'s case. It\'s the only way I knew to say sorry to it."',
  'Then he presses a brass key into your hand. "The fire-watch cabin\'s yours, {name}. For good. It always needed somebody who listens." Down the platform, Nora is walking very fast for a woman who never runs.',
  'Artie blows the station whistle, once, for the first time since \'79. And under the north-east foothills, where Danny Vance went down and didn\'t come up, the old coal mine hums a little louder...',
];

/** The other dawn: he couldn't come down, so Nora went up. */
export const EPILOGUE_RIDGE: readonly string[] = [
  'First light on Radio Ridge. Frost on the switchbacks. Nora Vance climbs the last mile on your arm in her church shoes, and does not once ask to stop.',
  'The warden cabin door is shut. Nora knocks. Nothing. She knocks again, harder. NORA: "Harlan Vance, I have walked up a mountain. Open this door or I will open it for you." The bolt slides back.',
  'He is thinner, grayer, a wooden carving of a Sheepsquatch half-finished on the table behind him. He can\'t look at her. She doesn\'t let that matter. She just walks in and holds on. Over her shoulder he looks at you, and you understand: he couldn\'t come down. So she came up.',
  'Later, on the step, he presses a brass key into your hand. "The fire-watch cabin\'s yours, {name}. For good." Then, to his sister: "Give me a month, Nori. One month. Then I\'ll come down and carry that carving to your museum myself." She holds him to it. Far below, under the north-east foothills, the old coal mine hums a little louder...',
];

/* ------------------------------------------------------------------ */
/* Harlan's journal                                                     */
/* ------------------------------------------------------------------ */

export interface JournalPage {
  id: number;
  title: string;
  text: string;
  /** Where the torn page lies (resolved to the nearest walkable tile). Page 0 is the burned journal itself. */
  map?: MapId;
  x?: number;
  y?: number;
}

export const JOURNAL_PAGES: readonly JournalPage[] = [
  {
    id: 0, title: 'Field Journal of Harlan Vance',
    text: '"Day 1 on the fire-watch. Thirty-four years I walked C&O track from Elkins to Cass, and now I watch trees for a living. Nora says I took this post to be closer to the mine, closer to Danny. She\'s not wrong. The cabin leaks. I like it here." The rest is burned or torn out. Loose pages may still be out in the valley.',
  },
  {
    id: 1, title: 'Torn Page: The Garden', map: 'CABIN_YARD', x: 9, y: 50,
    text: '"Cleared the nook behind the cabin. Ramps, resin, and a ring of rabbit prints with antler scrapes beside them. Danny used to swear the hollers kept their own books, and you only got to read them if you sat still. Planted clover. Something ate it. I planted more."',
  },
  {
    id: 2, title: 'Torn Page: The County Letter', map: 'PINE_TRAIL_AND_ORCHARD', x: 60, y: 28,
    text: '"Letter from the county today. School, post office and the branch line all \'under review.\' Consolidation, they call it. Two hundred and twelve people and a lot of stories, the man wrote. Stories. If I could PROVE one of them, folks would come. The town would have a reason to stay on the map."',
  },
  {
    id: 3, title: 'Torn Page: The Bog Hum', map: 'CRANBERRY_BOG_AND_SPRINGS', x: 15, y: 15,
    text: '"The springs HUM. Low, under everything, like a radio between stations. I tuned the field set to match it, standing right at the springs, and wrote the number on my hand. The wisps came out to listen. I sat in the cold till my boots froze and never once thought about the county."',
  },
  {
    id: 4, title: 'Torn Page: The White One', map: 'OLD_GROWTH_AND_SAWMILL', x: 40, y: 38,
    text: '"Saw it by the sawmill, where the road runs down toward the Glades. Big as a bear, white fleece gone yellow with sulfur from the springs it beds in, ram\'s horns. It stood on the ridge path and LOOKED at the mine, the way I do. A Sheepsquatch. Proof, walking around on two legs. God help me, my first thought was: how do I bring it to town."',
  },
  {
    id: 5, title: 'Torn Page: The Irons', map: 'OLD_GROWTH_AND_SAWMILL', x: 20, y: 62,
    text: '"Pulled spikes and chain from the old C&O yard. Forty pounds, signed for as a culvert. Caleb asked what for and I lied to him. Set the irons along the bog path where its tracks run, down where the sawmill road meets the Glades. I told myself nobody would get hurt. I told myself a lot of things that week. The county\'s letter was in my pocket the whole time."',
  },
  {
    id: 6, title: 'Torn Page: The Storm', map: 'RADIO_RIDGE_AND_CROSSROADS', x: 30, y: 40,
    text: '"It stepped in the irons. I heard it from the cabin. I went after it with a lantern and the chain and drove it up the ridge in the worst storm I ever saw. Then the woods closed. The Elder in the hemlocks. The Wendigo in the fog. The Thunderbird over the tower. The Awful on the cliffs. They let it pass and stood between us. Four Wardens. I have never been looked at like that. So I knelt in the mud at the foot of the tower and cut the chain off its leg with Caleb\'s bolt cutters. It let me. It stood there and let me. Then it went up into the dark and I went the other way, and I haven\'t stopped going."',
  },
  {
    id: 7, title: 'Torn Page: The Warden Cabin', map: 'RADIO_RIDGE_AND_CROSSROADS', x: 18, y: 10,
    text: '"Couldn\'t go home. Couldn\'t face Nora, or the town I was supposed to be saving. Holed up in the old fire-warden cabin above the Quiet Zone and got the warden transmitter running. The wind through the tower girders whistles on the dial if you stand up at the summit and listen. I talk to the static at night. Sometimes it seems to listen."',
  },
  {
    id: 8, title: 'Torn Page: The Man in Green', map: 'RADIO_RIDGE_AND_CROSSROADS', x: 36, y: 66,
    text: '"He was at the Crossroads at 3 AM. Green suit, no face to speak of, a smile like a cut. Called himself INDRID COLD. Said the white one is healing. Said the Wardens don\'t forget, but they do forgive, and that it can\'t be me who earns it back. Somebody new. Somebody they come to trust."',
  },
  {
    id: 9, title: 'Torn Page: The Last Entry', map: 'PINE_HOLLOW_TOWN', x: 33, y: 23,
    text: '"Nora, if this reaches you: I am not lost. I am ashamed, which is worse. Tell the next ranger to earn the Wardens\' trust, bring a Static Radio to the Crossroads in the Witching Hour, and tune it the way I learned: start where the bog hums, climb to the ridge\'s whistle, and finish in the silence between, where there is nothing on the dial at all. Listen at each place first. The numbers are where you stand. I\'ll be listening. I don\'t know if I\'ll have the nerve to answer. -H.V."',
  },
];

/* ------------------------------------------------------------------ */
/* The ranger's own log (reflects why you came)                        */
/* ------------------------------------------------------------------ */

export interface LogEntry { title: string; text: string }

/** Your cabin journal: entries unlock as the story moves. `has` reads story progress. */
export function rangerLog(past: Past | null, has: (k: string) => boolean, extra: LogEntry[] = []): LogEntry[] {
  const pt = past ? PASTS[past] : null;
  const r: Reason = past ? REASON_OF[past] : 'away';
  const out: LogEntry[] = [];
  out.push({ title: 'Day One', text: pt?.day1 ?? 'First night at the cabin. The cabin creaks like it\'s deciding about me. Somewhere in the tall grass, something is deciding too.' });
  if (has('logged')) out.push({ title: 'First Footage', text: {
    loss: 'Caught my first one on tape tonight. I sat so still I forgot to grieve for a whole minute. Then I remembered, and it didn\'t run away. Neither did I.',
    mistakes: 'First cryptid on tape. I sat in the dark and didn\'t hurt anything and it came to me anyway. Patience, bait, a little nerve. It is the most useful thing I\'ve done in years.',
    away: 'First cryptid on tape. It looked at me like I was the strange one. Fair. No one has looked at me with plain curiosity in a long time.',
  }[r] });
  if (has('inspector')) out.push({ title: 'The County Man', text: 'A man from the county walked the rails today with a clipboard. Artie says Harlan heard the same speech, word for word, the year he disappeared. I understand Harlan a little better tonight. I understand the town a lot better.' });
  out.push(...extra.filter((e) => e.title.startsWith('*')).map((e) => ({ title: e.title.slice(1), text: e.text })));
  if (has('festival')) out.push({ title: 'The Festival', text: pt?.festival ?? 'Bonfire, fiddles, pepperoni rolls hot off the coals. Nora gave me her brother\'s map.' });
  if (has('wardens')) out.push({ title: 'Four Wardens', text: 'All four Wardens logged. The Elder sat with me till dark. The Wendigo let me breathe. The Thunderbird lit the whole ridge, and The Awful looked at me the way Harlan wrote about, except it didn\'t look away. Amara says the tower is answering. Tonight, the Crossroads.' });
  if (has('finale')) out.push({ title: 'Keeper', text: pt?.keeper ?? 'He came home. The cabin is mine now. So, I think, is the quiet.' });
  out.push(...extra.filter((e) => !e.title.startsWith('*')));
  return out;
}

/* ------------------------------------------------------------------ */
/* Porch radio check-ins                                               */
/* ------------------------------------------------------------------ */

/** Evening calls on the porch radio, by story stage. Early: neighbours. Later: a faint unknown voice. */
export const RADIO_EARLY: readonly string[][] = [
  ['Nora: "Historical Society to fire-watch cabin, do you read?... Good. Is your stove drawing? Harlan always forgot the damper. Goodnight, dear."'],
  ['Artie: "Finch here. Just making sure the new ranger didn\'t get carried off. Lock your shed. Raccoons. ...Probably raccoons."'],
  ['Nora: "Checking in. Ida says you skipped supper. I said you\'re a grown adult. She said that\'s not an answer. Eat something."'],
  ['Artie: "Evenin\'. Buster\'s howling at your ridge again. He only does that when something\'s walking up there. Sleep with the lamp on, maybe."'],
  ['Nora: "Nothing to report. I just like to hear the radio work. Harlan and I used to do this every night, you know. Goodnight."'],
];
export const RADIO_STATIC: readonly string[][] = [
  ['Under the static, very faint, a man\'s voice is counting trains: "...the 4:15... the 6:40 out of Cass..." Then nothing.'],
  ['A carrier wave hums at the edge of the dial, the way the bog springs hum. For a moment someone breathes into a microphone. They don\'t speak.'],
  ['"...fire-watch, fire-watch, this is... is the garden still..." The voice breaks up. Nora would know that voice. You suspect you do too.'],
  ['Static, and under it, someone humming a hymn your grandmother might have known. It stops when you key the mic.'],
];
export const RADIO_HOME: readonly string[][] = [
  ['Harlan: "Warden cabin to fire-watch. Old habits. Nora says goodnight, {name}, and that you\'re to bank the stove properly. I taught you nothing, apparently."'],
  ['Harlan: "Fire-watch, the white one came by the warden cabin tonight. Limp\'s nearly gone. It ate my whole supper. Seemed fair."'],
  ['Artie: "Finch here. Harlan and me are arguing about the 1962 timetable. Settle it for us tomorrow. Goodnight, {name}."'],
];

/* ------------------------------------------------------------------ */
/* Act II: letters, the County Inspector, the festival                 */
/* ------------------------------------------------------------------ */

export interface Letter { id: string; donations: number; pages: string[]; gift?: [string, number] }

export const LETTERS: readonly Letter[] = [
  {
    id: 'clara3', donations: 3, gift: ['mineral_salt', 3],
    pages: [
      'A letter on WKPB station paper, the call letters stamped in red:',
      '"Ranger! Dr. Amara Okafor, WKPB, the voice of the hollers. Nora tells me you\'ve logged three already. My listeners are beside themselves."',
      '"Field tip from the studio: the Glades are busiest at dusk and after dark, the ridge in the rain, and fog brings out everything. Mineral salt enclosed: half the valley will walk a mile for it. -C.O."',
    ],
  },
  {
    id: 'agnes6', donations: 6,
    pages: [
      'A letter from Nora, on Historical Society stationery:',
      '"Six specimens! Dear, I have decided you are a proper researcher, and proper researchers get keys. The Archive Basement is open to you."',
      '"The old county survey maps are down there, and some of Harlan\'s notes in the margins. He drew the four Wardens\' ranges like a trackman draws switches. I can\'t bear to read them. Perhaps you can. -A.V."',
    ],
  },
  {
    id: 'county6', donations: 6,
    pages: [
      'A long county envelope with a window and a stamp that says OFFICIAL BUSINESS. Inside, a single typed sheet: NOTICE OF REVIEW, Form 14-C.',
      '"The following Pine Hollow line items are under review for the coming fiscal year: the branch line and station; the school bus route; the post office; the Fire-Watch ranger post (forestry); and the county charter of the Pine Hollow Historical Society and its holdings."',
      '"The Office has also received two inquiries. Allegheny Wireless, Inc., asks to lease the county parcel on the Radio Ridge summit and to seek a hardship exemption to the Quiet Zone. A private party, V. Voss, asks to be considered for the orderly acquisition of the Society\'s collection should its charter lapse. A reviewer will visit. -L. Pruitt, for the Office."',
      'Under the signature, in pen: "P.S. I can put the rest of it on a spreadsheet. I can\'t put the ranger post on one. Give me a reason. -L.P." Down in town, somebody is going to want to talk about this. Try the Whistle-Stop in the afternoon.',
    ],
  },
  {
    id: 'kids9', donations: 9, gift: ['wild_clover', 5],
    pages: [
      'A crayon envelope, sealed with a sticker of a jackalope. Inside, the Junior Cryptid Club Newsletter, Issue 1:',
      '"CLUB RULES: 1. No running near cryptids (they get scared). 2. Bait goes FIRST. 3. Snacks are for members. HOT TIPS: Hoop Snakes like SUNNY days. Albatwitches are in the APPLE TREES at DUSK. Leo saw a Wampahoofus but it was a cow."',
      '"You are now an HONORARY MEMBER. Your dues are clover. We have enclosed clover so you can pay your dues. -Wren (President) and Leo (Also President)"',
    ],
  },
  {
    id: 'barney12', donations: 12,
    pages: [
      'A letter from Artie, written in careful block capitals:',
      '"RANGER. A FELLOW FROM THE COUNTY IS COMING TO LOOK AT THE STATION. LLOYD PRUITT. HE IS DECIDING WHETHER PINE HOLLOW STAYS FUNDED. BRANCH LINE, SCHOOL BUS, POST OFFICE. ALL OF IT."',
      '"WOULD YOU COME DOWN TO THE PLATFORM BETWEEN 9 AND 5 AND TALK TO HIM. I AM NO GOOD WITH COUNTY MEN. HARLAN WASN\'T EITHER. -B. FINCH"',
    ],
  },
  {
    id: 'gideon15', donations: 15, gift: ['scrap_copper', 4],
    pages: [
      'A short note in a heavy hand, folded around a bundle of copper wire:',
      '"Ranger. You\'re going deeper in now. The sawmill rafters and the mine slag both give copper; a Lightning Rod wants three and a nail. Frost-Rim Antlers turn up in the Old Growth leaf litter, and Ezri sells them dear on foggy nights."',
      '"Copper enclosed. Don\'t thank me. Come by the anvil some afternoon. -C.T."',
    ],
  },
  {
    id: 'mabel18', donations: 18, gift: ['pepperoni_roll', 1],
    pages: [
      'A grease-spotted letter from Ida, wrapped around something warm:',
      '"Hon! Nora says we are THIS close to a Folklore Festival, first one since Harlan went up the ridge. The whole town\'s hanging garlands in the park and Caleb\'s building the stalls. Come see!"',
      '"Here\'s a pepperoni roll for the walk. Don\'t you dare share it with a cryptid. -Ida"',
      '(You got a Pepperoni Roll.)',
    ],
  },
  {
    id: 'ruth21', donations: 21, gift: ['pawpaw_bread', 2],
    pages: [
      'A letter in old-fashioned looping cursive, smelling faintly of cinnamon:',
      '"Dear Ranger, Leo reads me your Dex out loud at supper. Twenty-one! Earl would have walked you to every one of those creatures himself, and told you lies about the other twenty."',
      '"Pawpaw bread for your pack. My mother\'s recipe. Eat it when you\'re out somewhere quiet and want to feel watched over. -Esther Haddix"',
    ],
  },
  {
    id: 'agnes24', donations: 24,
    pages: [
      'A letter from Nora. The envelope smells faintly of woodsmoke:',
      '"Twenty-four. Twenty-four specimens, and every one of them came to us by trust, not by iron. Harlan never managed that. You did, {name}."',
      '"The Pine Hollow Folklore Festival is TONIGHT, six o\'clock, in the Town Park. Bonfire, fiddles, Ida\'s pepperoni rolls, and two very odd merchants. Come find me by the fire. I have something of my brother\'s that belongs with you now. -A.V."',
    ],
  },
];

export const INSPECTOR_OPEN: readonly string[] = [
  'A man in a gray county windbreaker is photographing the rusted rails. He has a clipboard, and the look of a man who has said no to a lot of small towns.',
  'LLOYD PRUITT: "Pruitt, County Office of Consolidation. Board meets in the fall to decide which line items keep breathing. Your branch line. The school bus. The post office. Two hundred and twelve people and a whole lot of stories."',
  'Artie: "Stories are what this town is made of, Lloyd."',
  'PRUITT: "Stories don\'t fill a ledger, Mr. Finch. Ranger? Give me one reason to write KEEP."',
];
export const INSPECTOR_CHOICES: (past: Past | null) => Array<{ label: string; reply: string[] }> = (past) => [
  { label: 'The museum is drawing visitors.', reply: ['PRUITT: "Twelve specimens. Huh. ...Get it to twenty-four and throw that festival Nora Vance keeps writing me about. I\'ll come see for myself."'] },
  { label: 'People here look after each other.', reply: ['PRUITT: "They do. It\'s also not a line item." He writes something anyway. "Twenty-four specimens and that festival, and I can make it one."'] },
  past ? { label: PASTS[past].inspector.label, reply: [PASTS[past].inspector.reply] } : { label: 'This place is worth saving.', reply: ['Pruitt stops writing. "...My mother was from Cass." He clears his throat. "Twenty-four specimens and that festival, Ranger. Show me."'] },
];
export const INSPECTOR_CLOSE: readonly string[] = [
  'Pruitt tips his cap and walks back down the platform to his county truck.',
  'Artie, once he\'s gone: "Last fella from the county gave Harlan that same speech, nearly word for word. Harlan took it hard. Real hard. That\'s when he started going up the ridge at night."',
  '(A Festival in the Town Park at 24 donations could change the county\'s mind.)',
];
export const INSPECTOR_FESTIVAL: readonly string[] = [
  'Lloyd Pruitt has a paper plate of pie and a pepperoni roll in his coat pocket. He is trying very hard to look official.',
  'PRUITT: "Funded. The branch line, the bus, the post office. All of it. ...Don\'t tell the board I had seconds."',
];

/** Nora hands over Harlan's decoded map by the festival bonfire (Act II -> III). */
export const DECODE_SCENE: readonly string[] = [
  'By the bonfire, Nora unfolds a water-stained survey map. Dr. Amara Okafor leans over it with a flashlight, headphones around her neck.',
  'AMARA: "These aren\'t contour lines, they\'re frequencies. Harlan charted the four Wardens: the Elder in the Old Growth, the Wendigo of the witching fog, the Thunderbird of the ridge storms, The Awful on the high cliffs."',
  'NORA: "And this. Amara traced that voice on your porch radio. It\'s coming from the old fire-warden cabin on Radio Ridge. It\'s him. Half this town has wondered for three years, and none of us dared climb up and knock. Now we know. He\'s alive, and he will not come down."',
  'NORA: "His notes say the Wardens drove him off. He won\'t believe he\'s forgiven until someone they trust tells him so. {name}... please. Earn their trust. Then talk my brother home."',
];

export const ACT4_CALL: readonly string[] = [
  'Every radio in the valley crackles at once, the porch set included. Dr. Amara Okafor, breathless: "Ranger! All four Wardens are logged, and the warden cabin transmitter just switched itself on."',
  'AMARA: "The Crossroads on Radio Ridge. Witching Hour, midnight to 2 AM. Select the Static Radio and use it there. His pages say: bog hum, ridge whistle, the silence between. If you haven\'t yet, take the radio to the Sulphur Springs and up to the tower summit and LISTEN. Write down where the needle settles."',
];

/* ------------------------------------------------------------------ */
/* Act IV: the Midnight Broadcast                                      */
/* ------------------------------------------------------------------ */

export interface FinaleBeat {
  speaker?: 'indrid' | 'black_shuck' | 'vance' | 'clara';
  text: string;
  /** A radio-tuning choice: options, correct index, and the line on success. */
  tune?: { options: [string, string, string]; correct: number; ok: string };
  /** A conversation choice: every answer moves on, each with its own reply (and how much it reaches him). */
  talk?: { options: [string, string, string]; replies: [string, string, string]; scores?: [number, number, number] };
}

export const MINE_TEASE: readonly string[] = [
  'The iron gate swings open on its own, groaning. Cold air breathes out of the dark, smelling of coal dust and wet stone.',
  'Far below, a lantern flickers where no one should be. Something down there knocks on the rails, three times, slow and patient.',
  'Chalked on the first timber, in a careful railroad hand: "WHAT WENT UP THE RIDGE ON THE \'78 TRAIN CAME BACK DOWN HERE. -H.V."',
  'Whatever was in Artie\'s growling crate, it\'s down there still, and it\'s been listening to the town above it for a long time.',
  'BELOW PINE HOLLOW: THE DEEP SEAM -- an optional expansion beneath Pine Hollow, after the story. The Lamp House up the hill is open now, and the lift goes down. (Face the Lamp House and press A.)',
];
