/**
 * Act II, "Restoring Pine Holler": the county review, and the town that answers it.
 *
 * The county has put the branch line, the school bus, the post office, the fire-watch ranger post and
 * the Historical Society's charter "under review". Two outsiders circle the same ground: Allegheny
 * Wireless wants the Radio Ridge summit (the Quiet Zone's silence) and the collector Victor Voss wants
 * the Society's collection if its charter lapses. Harlan Vance saw the same pressure three autumns ago
 * and took the wrong cure: he set irons for the white one to PROVE the stories. Act II lets the player
 * try the other cure, a town that works.
 *
 * This file is words only. The beats, letters and bookkeeping are in engine/storyAct2.ts.
 * Continuity: Danny Vance (Harlan and Nora's younger brother) was lost in the March '78 No. 3
 * cave-in; the 1914 sealed shift is the Deep Seam, after the epilogue. Esther's suppers for Harlan stay a
 * secret until Act III, and the finale's frequencies are written on no page.
 */
import type { Past } from './backstory';

/* ------------------------------------------------------------------ */
/* Beat 1: the notice and the dark sign (about 6 donations)            */
/* ------------------------------------------------------------------ */

export const DINER_OPEN = (neon: boolean): string[] => [
  `The Whistle-Stop is quiet for four in the afternoon. Ida has the county's notice flat on the counter under the sugar jar, and Caleb and Artie are reading it upside down, which is how men read things they don't like.`,
  `CALEB: "Consolidation. They did it to Cass. School first, then the post office, then the store. Then you look up and it's a place people drive through on the way to somewhere."`,
  `ARTIE: "Same word they sent Harlan, near enough. He read it standing right where you are."`,
  neon
    ? `IDA: "Folks used to tell me not to bother lighting the grill for breakfast. 'Who for?'" Out the window the old EAT sign buzzes its three letters over Main Street, and the whole counter pretends it doesn't feel better for it. "Ranger. You tell me. Is it worth keeping the grill lit?"`
    : `IDA: "Eleven years folks have told me not to bother lighting the grill for breakfast. 'Who for?'" Out the window the old EAT sign hangs dark. "You can't tell a county a place is open when the sign says it isn't. Ranger. You tell me. Is it worth it?"`,
];

export const DINER_CHOICES = (neon: boolean, past: Past | null): Array<{ label: string; say: string[]; friend: [string, number] }> => [
  {
    label: 'People come here. Keep the grill lit.',
    friend: ['mabel', 30],
    say: [
      `IDA: "[happy] Well. Then I'll light it." She does, right then, for nobody, and the smell of bacon fills the room. "You hear that, Caleb? Somebody's hungry."`,
      `ARTIE: "I'll take a roll. Two. One for the dog." Buster, under the booth, thumps his tail.`,
    ],
  },
  {
    label: 'What would the town have to show the county?',
    friend: ['gideon', 25],
    say: neon
      ? [
        `CALEB: "Sign's lit. Station's next, then the park. A county man who sees three lit things starts to wonder what the fourth one is."`,
        `IDA: "Nora keeps the list down at the Society, on the lectern: the Restoration Ledger. Five jobs the town could do for itself, if it had the copper and the coin. None of it's a miracle. All of it's something a man can see from a truck window."`,
      ]
      : [
        `IDA: "Nora keeps the list down at the Society, on the lectern: the Restoration Ledger. The sign, the station roof, the gazebo in the park. Five jobs the town could do for itself, if it had the copper and the coin."`,
        `CALEB: "None of it's a miracle. I'll solder the sign at cost if somebody buys the wire." He almost smiles. "A man from the county sees three lit things and he starts to wonder what the fourth one is."`,
      ],
  },
  {
    label: past ? 'Maybe the county is right to look.' : 'Maybe the county is right to look. Let it look.',
    friend: ['barnaby', 25],
    say: [
      `CALEB, after a moment: "...That's fair."`,
      `IDA: "Don't say fair in my diner." Then, quieter: "No. Fair's right."`,
      `ARTIE: "The county's got a job to do and so do we. We just haven't shown the work yet." He puts his cap on, takes it off again. "Harlan never liked being looked at. Maybe that was his whole trouble."`,
    ],
  },
];

export const DINER_CLOSE: string[] = [
  `(The county will send someone to look. What he sees is what the town has done: the specimens in the Society's cases, and whatever the Restoration Ledger at the Historical Society lectern has fixed by then.)`,
];

/* ------------------------------------------------------------------ */
/* Beat 2: the C&O freight book (about 12 donations)                   */
/* ------------------------------------------------------------------ */

export function freightPages(opts: { station: boolean; line: boolean; pruitt: boolean }): string[] {
  const { station, line, pruitt } = opts;
  return [
    `ARTIE: "Come in the booth a minute. I want to show you something and I don't care to say it twice."`,
    station
      ? `Since the roof crew patched the booth, the old tin box from the rafters sits out on the counter, and Artie has a freight book open under the signal lamp, which burns a steady red.`
      : `The booth roof still lets the daylight through in three places. Artie props a freight book open under the lantern, out of the drip.`,
    `ARTIE: "Two books at a station. Passengers, and freight. Passengers has been blank since '79. I kept the freight book going for the mail sacks and the odd crate. These are the last three autumns, and this one's not the '78 book you've heard about. This one's newer."`,
    `Pencil, in a trackman's block capitals: "OCT. 40 LB. CHAIN, 3 SPRINGS. C&O YARD SALVAGE. SIGNED E. VANCE, FOR 'A CULVERT.'" Under it: "SEPT. 12 CASES SURVEY STAKES AND ONE TRANSIT. CONSIGNED ALLEGHENY WIRELESS, SITE SURVEY, RADIO RIDGE SIDING. COUNTY PARCEL R-114 (SUMMIT). RECEIVER REFUSED. LEFT ON PLATFORM."`,
    `And under that: "NOV. 1 CRATE. A. VOSS, FINE PRINTS. 'CONDITION REPORT REQUESTED: HISTORICAL SOCIETY CASES.' NO FORWARDING ADDRESS."`,
    `ARTIE: "The wireless people put stakes in the summit three falls ago, to see about a tower. Harlan pulled up six of them the week before the storm and carried them down to my platform one at a time, like a man bringing back dead birds."`,
    `ARTIE: "A fella in a coat wants the Society's cases if the Society's charter lapses. A company wants the ridge if the ridge is a line on a county sheet. And the county wants a spreadsheet. Harlan saw all of it before I did. He just figured the wrong cure."`,
    line
      ? `ARTIE: "He walked this line to the Radio Ridge siding Tuesdays and Fridays for thirty-four years. With the handcar running you can ride most of it again, same rails. Wherever he sat down to rest, he wrote. Look along his walk."`
      : `ARTIE: "He walked this line to the Radio Ridge siding Tuesdays and Fridays for thirty-four years. Once the handcar stops are mended you can ride most of his walk again. Wherever he sat down to rest, he wrote. Look along it."`,
    pruitt
      ? `ARTIE: "Keep the book. Nora will want to see it. Pruitt too, if you like. He's started sounding like a man who reads the small print."`
      : `ARTIE: "Keep the book. Nora will want to see it. Pruitt, I'm not sure of yet. I want to know whose side the paper's on first."`,
    `(You got the Station Freight Book. Harlan's torn pages lie along his old walk: the Pine Trail, the Glades, the Old Growth, the ridge. Show the book to Nora.)`,
  ];
}

export const FREIGHT_AGNES: string[] = [
  `You lay the Station Freight Book on the Society's front desk and turn it to the survey stakes.`,
  `NORA: "[surprised] Parcel R-114. That's the fire-watch summit. That is the ridge Daniel's whole generation walked up to hear the trains." She puts a hand flat on the page. "Harlan never said a word. Not about the stakes, not about the Voss card, none of it. He carried it all by himself, the way he carries everything."`,
  `NORA: "[stern] Well. He isn't carrying it by himself anymore." She takes out a pencil and begins to copy the entries into the Society's own ledger, in her best round hand. "A charter can't be quietly lapsed if the county has to read this first. Thank you, {name}."`,
];

export const FREIGHT_PRUITT: string[] = [
  `You slide the freight book across the platform. Lloyd Pruitt reads the survey entry, then the Voss entry, and his mouth goes thin.`,
  `PRUITT: "Allegheny Wireless asked for a lease on R-114 under a 'hardship' request. Pending, in my office, in a folder with my name on it." He closes the book gently. "A parcel gets leased faster when nobody lives near it, ranger. I can't promise you anything. I can tell you hardship needs a town that's hard up. Show me one that isn't."`,
];

/* ------------------------------------------------------------------ */
/* Beat 3: what the town remembers (about 15 to 18 donations)          */
/* ------------------------------------------------------------------ */

export interface WebClue {
  /** The torn journal page that deepens this clue when you've found it. */
  page?: number;
  plain: string[];
  withPage?: string[];
  /** A heart scene flag that adds one more line (it's the same grief from another side). */
  heart?: [string, string];
  friend: number;
}

/** Six neighbours, one thing each. Esther keeps her own secret (she is bringing him supper). */
export const WEB: Record<string, WebClue> = {
  agnes: {
    page: 4, friend: 40,
    plain: [
      `NORA: "The autumn before he left, Harlan came to the Society every week. Not for the cases. For the old sightings ledgers: anything on a white beast on the Glades side of the sawmill road. I thought it was grief, dear. I think now it was a plan."`,
    ],
    withPage: [
      `You show Nora the torn page you found in the Old Growth, headed "The White One."`,
      `NORA: "'My first thought was: how do I bring it to town.'" She reads it twice and sets it down very carefully. "That's him. That's exactly him. He never could see a thing without wanting to give it to everybody."`,
      `She takes your hand. "Thank you for not tearing it up and pretending, dear. Most people would have."`,
    ],
    heart: ['heart_agnes3', `NORA: "You've stood with me at the memorial, so you know why. A man who couldn't save one thing goes looking for something he can."`],
  },
  barnaby: {
    page: 6, friend: 40,
    plain: [
      `ARTIE: "The night of the storm I saw a lantern go up the firebreak. And ahead of it, something pale and slow, a good deal bigger than a man. Dragging. I told myself it was a deer. It wasn't dragging like a deer."`,
    ],
    withPage: [
      `You show Artie the page from the ridge, "The Storm." He reads it standing, and halfway down he takes off his cap.`,
      `ARTIE: "'Four Wardens. I have never been looked at like that.'" He turns his cap round in his hands. "So that's why he never came down. Not the weather. Not shame, even, not only. He got forgiven by something that size, and he didn't know what to do with it."`,
    ],
  },
  gideon: {
    page: 5, friend: 40,
    plain: [
      `CALEB: "Bolt cutters. They came back on my step the morning after the storm, jaws chewed and a tuft of white wool in the hinge. I'd lent them to Harlan for a culvert. There is no culvert."`,
    ],
    withPage: [
      `You show Caleb the page called "The Irons." He reads it at the anvil with the hammer hanging from one hand.`,
      `CALEB: "'Caleb asked what for and I lied to him.'" He sets the hammer down. "He did. And I let him. A man doesn't buy forty pounds of chain for a ditch. I made the springs anyway, because he asked in that voice. I've had three years to ask him why. He's had three years to say."`,
    ],
    heart: ['heart_gideon1', `CALEB: "You've seen the traps in my scrap pile. That's why I don't talk about the springs. I made them."`],
  },
  ruth: {
    page: 4, friend: 40,
    plain: [
      `ESTHER: "Earl called it Old Sulfur. Wouldn't let a soul hunt it. 'You don't take what the hollow's keeping,' he'd say. The week before the storm, Harlan ate at my table and asked me how Earl ever got near it. I told him Earl never did. He nodded like I'd said something else."`,
      `She glances toward the ridge for half a second, then straightens a pie plate that was already straight.`,
    ],
    withPage: [
      `You show Esther the page about the white one. She holds it at arm's length, then close.`,
      `ESTHER: "'My first thought was how to bring it to town.' Earl's first thought was always how to leave it be. Two good men. They only wanted different things from the dark." She hands it back. "Eat something, honey. You've the look of a person who reads in the cold."`,
    ],
  },
  mabel: {
    friend: 35,
    plain: [
      `IDA: "Three falls ago he stood on that stool right there and told forty people he'd prove it, all of it, put Pine Hollow on every map in the state. Somebody threw a roll. He came back the next morning and apologized to the stool. We laughed, hon. I laughed."`,
      `She looks at the stool. "I think about that more than I think about most things."`,
    ],
    heart: ['heart_mabel2', `IDA: "And I told you he stopped eating that fall. That was after. That was after we laughed."`],
  },
  clara: {
    friend: 35,
    plain: [
      `AMARA: "Three falls ago he phoned the studio. Didn't want me to air anything. He asked me what the quietest place on the dial was, and I said the Quiet Zone, Harlan, you live in it. He laughed. The first time in a month." She turns a pencil end over end. "Then he said he was going to make it matter. I've replayed that call more than any tape I own."`,
    ],
    heart: ['heart_clara1', `AMARA: "And the keying at two in the morning, the four minutes. I used to wonder if that call was why. Now I wonder if it was the only way he knew to say sorry to the quiet."`],
  },
};

export const WEB_ORDER = ['agnes', 'barnaby', 'gideon', 'ruth', 'mabel', 'clara'] as const;
/** How many neighbours it takes to see the shape of it. */
export const WEB_ENOUGH = 4;

export const WEB_DONE: string[] = [
  `(Four neighbours, four small pieces. A chain bought for a ditch, a stool, a call to the radio station, a white beast. Harlan wasn't a villain or a fool. He was a man who thought the town had to be loud to survive, and had no one to tell him it could be heard another way.)`,
];

/* ------------------------------------------------------------------ */
/* Beat 3: the collector's quick coin (about 16 donations)             */
/* ------------------------------------------------------------------ */

export const VOSS2_LETTER: string[] = [
  `Heavy cream card stock, a monogram pressed into it: V.V.`,
  `"Ranger. The county's review is a tiresome affair, and I have been invited to observe as an interested party. I deal in plain truths: the county will sell what it cannot fund, and an auction is a poor place for a collection. I would sooner acquire your field notes now, for a fair price, than the Society's cases later, for a bad one. I will be on your station platform from tomorrow, three days, from ten. -Victor Voss"`,
];

export const VOSS2_TALK = (n: number): string[] => [
  `Mr. Voss is waiting on the platform bench in a coat that costs more than the station. He rises exactly as far as courtesy requires.`,
  `VOSS: "You have read the county's notice, so you know how this tends to end. A town like yours hires a consultant, then a lawyer, and then it sells. I should like to spare you the middle." He opens a flat leather case. "Your field notes. Not the animals. The where. The hours, the baits, the places you sit still. For the ${n} you have logged."`,
  `VOSS: "One thousand eight hundred. Today. More than a festival would clear, and no fiddle required." He looks down the empty line toward the ridge. "Your predecessor wanted to prove the stories to the world. I only want to hold them. We would have gotten along beautifully."`,
];

export const VOSS2_TOOK: string[] = [
  `VOSS: "Splendid." He counts out the money without looking at it. He takes the notes and puts them in the flat case, and the case in his coat.`,
  `For a few weeks there are boot prints off the trails that do not belong to anyone you know. Something in the woods has begun watching the edges of the path.`,
  `(+1,800g. Cryptids will start your encounters a little warier for four weeks. Harlan wrote, once, that it was easy to tell yourself it was for the town.)`,
];
export const VOSS2_REFUSED: string[] = [
  `VOSS: "Everything is for sale, ranger. Only the price is a secret." He stands, finally. "I have been told no before. It is good for me." He leaves a card on the bench. You put it in the stove that night.`,
];
export const VOSS2_OPEN: string[] = [
  `You tell him the Society's notebooks are open to anyone, free, every afternoon, same as Nora has always kept them. Walk in. Read. Leave a donation or don't.`,
  `VOSS: "Free." He says it the way another man says "plague." But he comes. He reads in a folding chair by the front desk, hat on his knee, for four hours, and he does not buy a thing.`,
  `NORA, on his way out: "[smirk] Come again, Mr. Voss. It's still free."`,
];

/* ------------------------------------------------------------------ */
/* Beat 4: the walk-through and the Town Square rally                  */
/* ------------------------------------------------------------------ */

export const WALK_LETTER = (date: string): string[] => [
  `A plain envelope with the county seal, but the handwriting is a person's.`,
  `"Ranger. The Board asks to see 'the whole town working,' which is a phrase I did not invent. I will be in the Town Square at ten on ${date}. Gather whom you can. Not a show: I can smell a show from the county road. Just the town on an ordinary day, the way you'd have it if I weren't coming. -L. Pruitt"`,
];

/* ------------------------------------------------------------------ */
/* Restoration milestone letters (proj_neon, proj_station, gazebo, museum) */
/* ------------------------------------------------------------------ */

/** One mailbox note per town restoration milestone: the town's voice, the weekly hook, and the county/collector watching. */
export const RESTORATION_LETTERS: Record<'neon' | 'station' | 'gazebo' | 'museum', (voss: boolean) => string[]> = {
  neon: (voss) => [
    `A note on Whistle-Stop Diner letterhead, folded around a coffee ring:`,
    `"Ranger -- the sign's lit again. E-A-T, all three letters, and half the county slowing down on the road to look. Friday Night Story Hour starts again this Friday, six to nine. Bring somebody; bring a story. If it's a cryptid story, I already believe you. -Ida"`,
    voss
      ? `"P.S. A county car went by twice last night, slow, headlights off. And a fellow in a good coat has been asking at the counter whether the museum keeps late hours. I told him it's open free. He didn't seem to know what to do with that. -I."`
      : `"P.S. A county car went by twice last night, slow, headlights off. One of Pruitt's clipboards, I'd bet. Let him look. Friday, six. -I."`,
  ],
  station: (voss) => [
    `A square envelope with a C&O signal-lamp drawn on the back, in pencil:`,
    `"RANGER. THE SIGNAL LAMP IS LIT. RED THE WHOLE LENGTH OF THE LINE, AND THE ROOF DOESN'T LEAK. I AM RUNNING THE HANDCAR TILL MIDNIGHT NOW. MERCHANTS COME IN ON FOGGY WEEKENDS -- OLD EZRI AND THE PROFESSOR, SAME AS EVER. COME SEE THE LAMP AFTER DARK. -ARTIE"`,
    voss
      ? `"P.S. PRUITT'S TRAIN STOPPED LONGER THAN THE TIMETABLE SAYS. HE ASKED HOW A TOWN THAT CAN'T PAY FOR A ROOF KEEPS A STATION LIT. I TOLD HIM WE PAID FOR IT OURSELVES. HE WROTE THAT DOWN. AND THE COLLECTOR IN THE GOOD COAT HAS BEEN PRICING TICKETS HE ISN'T TAKING. -A."`
      : `"P.S. PRUITT'S TRAIN STOPPED LONGER THAN THE TIMETABLE SAYS. HE ASKED HOW A TOWN THAT CAN'T PAY FOR A ROOF KEEPS A STATION LIT. I TOLD HIM WE PAID FOR IT OURSELVES. HE WROTE THAT DOWN. -A."`,
  ],
  gazebo: (voss) => [
    `A cream envelope smelling faintly of sawdust and mandolin polish:`,
    `"Dear -- the lanterns are up on the gazebo, and the town played there Sunday till the light went. Sundays, one to five, weather permitting; sit a while and you'll leave with your whole wind back. We played 'Wildwood Flower' twice because nobody could agree on the second verse. -Esther"`,
    voss
      ? `"P.S. The county man from the walk-through sat on the park bench for an hour with his clipboard closed. And a gentleman in a fine coat stood by the rail asking who owns the instruments. Ours, Mr. Voss. Every one. -E.H."`
      : `"P.S. The county man from the walk-through sat on the park bench for an hour with his clipboard closed. Didn't write a thing. I think he was listening. -E.H."`,
  ],
  museum: (voss) => [
    `A note on Historical Society stationery, the Rules of the Society printed small at the foot:`,
    `"Dear -- the Gift Shop has opened! Sixteen specimens, the cases dusted, and the school came through after lunch. Come any afternoon: the shop has Moonberry and Glow-Shroom seeds, and Cabin Display Pedestals for your own travelling cabinet. The school wants a Saturday morning tour now. I am keeping biscuits under the desk. -Nora"`,
    voss
      ? `"P.S. Mr. Pruitt's last letter asked how many of our cases the town owns outright and how many belong to a collector. I wrote back: all of them, and gave him the accession ledger. A buyer's card came the same day, asking for a private viewing before the review ends. I put it in the pencil drawer. -N.V."`
      : `"P.S. Mr. Pruitt's last letter asked how many of our cases the town owns outright and how many belong to a collector. I wrote back: all of them, and gave him the accession ledger. I am not sure a county man has ever been sent a bill of sale for a museum before. -N.V."`,
  ],
};

export interface RallyTally { neon: boolean; station: boolean; gazebo: boolean; museum: boolean; cases: number }

export function rallyTallyLines(t: RallyTally): string[] {
  const out: string[] = [];
  out.push(t.neon
    ? `Ida has the EAT sign lit in broad daylight, just because. Friday's Story Hour is chalked on the diner's board.`
    : `The old EAT sign over the diner is dark. Ida is sweeping the step under it like it might change its mind.`);
  out.push(t.station
    ? `Artie's signal lamp is burning at the far end of the line, and the station roof shines like a new dime.`
    : `The station roof still has its three patches of sky. Artie is out in front of it, whistling, holding a ladder for nobody.`);
  out.push(t.gazebo
    ? `The gazebo on the west lawn has its lanterns strung. Somebody has left a banjo on the bench, which in Pine Hollow is a kind of flag.`
    : `The west lawn is just a lawn so far. Esther has marked the corners of a gazebo in clothesline and is daring anyone to step over it.`);
  out.push(t.museum
    ? `And the Historical Society has its door propped open: Nora at the desk, ${t.cases} specimens in the cases, the Gift Shop open and schoolchildren on the steps.`
    : `And the Historical Society has its door propped open: Nora at the desk, ${t.cases} specimens in the cases, and a line of schoolchildren on the steps.`);
  return out;
}

export const RALLY_OPEN: string[] = [
  `The Town Square at ten in the morning. Lloyd Pruitt is standing by the fountain in his county windbreaker with his clipboard held against his chest like a hymnal. Ida, Nora, Esther and Caleb are all within shouting distance and pretending not to be.`,
];

export type Tier = 'strong' | 'fair' | 'thin';

export const RALLY_VERDICT: Record<Tier, string[]> = {
  strong: [
    `PRUITT: "[surprised] ...Huh." He writes for a long time. "A lit diner. A working station. A bandstand. A museum with its cases filling. Ranger, in nineteen years I have never once written 'this is a town' on a form. I am writing it."`,
  ],
  fair: [
    `PRUITT: "It's something. It's more than I expected and less than I'd like. The Board wants to see a town that has started." He taps the clipboard. "You've started. Keep going."`,
  ],
  thin: [
    `PRUITT: "A museum is not a town, ranger. It's a very good museum. I need to see people with a reason to be here on a Tuesday." He looks round the Square. "That Ledger at the Society lists what's left to do. Do some of it."`,
  ],
};

export interface Speech { label: string; say: string[]; tone: 'credit' | 'honest' | 'proof' }
export const RALLY_SPEECH: Speech[] = [
  {
    label: 'Credit the neighbors who did the work.', tone: 'credit',
    say: [
      `You don't say much. You point: Caleb's solder on the sign wire, Artie's ladder, Esther's clothesline corners, Milo with a hammer, the children with their chalk. People step forward without being asked and start telling Pruitt what they did.`,
      `PRUITT, to nobody: "They're talking over each other." He sounds, if anything, delighted.`,
    ],
  },
  {
    label: 'Tell him what is still broken.', tone: 'honest',
    say: [
      `You take him down every list: the roof, the sign, the lawn, the bus fund, the school roster. You don't dress any of it up.`,
      `PRUITT: "[smirk] Nobody has ever walked me through their own problems in the order of severity." He underlines something. "That's either very honest or a very good trick. I'll find out which."`,
    ],
  },
  {
    label: 'Tell him there\'s a white beast on the ridge. Proof, if he wants it.', tone: 'proof',
    say: [
      `You start telling him about the Sheepsquatch. You hear your own voice get quicker. You hear Artie, behind you, stop whistling.`,
      `PRUITT: "[stern] That's what the last man tried." He lowers his pencil. "Every county in the state has a man who swore to me he could prove it. I never saw a lick of proof. I saw towns that forgot how to have a Tuesday." A pause. "I'd rather see the Tuesday, ranger."`,
    ],
  },
];

export const RALLY_CLOSE = (tier: Tier, fund: number): string[] => [
  `By noon half the town is in the Square. Somebody sets out a folding table, somebody else a coffee urn. Esther's collection jar goes round, and by the time it reaches the fountain it holds ${fund}g "for the festival, and not for the county." (+${fund}g)`,
  tier === 'strong'
    ? `PRUITT, packing the clipboard: "Twenty-four specimens and your festival, ranger, and I will take it to the Board in person. I'll bring my own plate."`
    : tier === 'fair'
      ? `PRUITT, packing the clipboard: "Twenty-four specimens and your festival. Get me to that, and I can make a case. I'll be there."`
      : `PRUITT, packing the clipboard: "Twenty-four specimens and your festival. It's the whole case now. Make it a good night."`,
  `(Lloyd Pruitt will come to the Folklore Festival. The town's showing today will be remembered there.)`,
];

export const RALLY_MISSED = `Lloyd Pruitt walked the Town Square at ten this morning and found nobody expecting him. Artie and Ida gave him coffee and showed him round. He wrote a lot, and left.`;

/** What Pruitt says at the festival, by how the walk went. */
export const FESTIVAL_PRUITT: Record<string, string> = {
  strong: `PRUITT: "I told the Board about the Tuesday morning in the Square. A man at the back said, 'Is that the town with the banjo on the bench?' It was the first thing anyone said all day that wasn't a number."`,
  fair: `PRUITT: "I put the Square in my report. It read better than I expected."`,
  thin: `PRUITT: "I've put what I saw in the report. I think the festival is the better half of it."`,
  missed: `PRUITT: "I walked your Square the other morning, ranger. You weren't there. Artie and Ida made up for you. I'd have liked to hear it from you."`,
};

/* ------------------------------------------------------------------ */
/* Beat 5: festival week, and the night itself                         */
/* ------------------------------------------------------------------ */

export const ARRIVE_EZRI: string[] = [
  `Off the afternoon freight, Ranger. A festival, I hear? My cousin Nora wrote me three times. The fog's been following me up the valley all week. I believe it wants to come.`,
  `I have vials for the fire and a pocketful of lunar dew. Don't ask what it does. Come after dark.`,
];
export const ARRIVE_PIKE: string[] = [
  `Professor Everett Pike, early, as ever. I have a crate of Static Feathers. Not for sale. Possibly for sale. What is a festival without one modest electrical incident?`,
  `Do not stand near the pylon. Do stand near the pylon after dark. It is much better after dark.`,
];

/** The night itself, before Nora takes you aside by the fire. */
export function festivalOpen(opts: { tier: string; voss: string | undefined; pages: boolean; web: boolean }): string[] {
  const out: string[] = [
    `The Folklore Festival is everything Ida promised. Paper lanterns on every stall, Ezri's vials glowing on one side of the bonfire and Pike's humming pylon on the other, a fiddle and a banjo arguing happily in the gazebo. Three autumns ago most of these people would not have crossed the street for Nora's museum.`,
  ];
  const p = opts.tier === 'missed' ? FESTIVAL_PRUITT.missed : FESTIVAL_PRUITT[opts.tier];
  if (p) out.push(p);
  if (opts.voss === 'took') out.push(`There is no sign of Mr. Voss. Somebody says he's been seen at the treeline with a lantern and a notebook. People are not talking about it near the cider.`);
  else if (opts.voss === 'refused') out.push(`Voss is not here. Ida says his card is still on the diner counter, under the napkins, where she put it so she can keep an eye on it.`);
  else if (opts.voss === 'open') out.push(`The Society's notebook is propped open on a cider barrel, and Victor Voss is reading it in a folding chair, hat on his knee, looking resentful and absorbed.`);
  if (opts.web) out.push(`People keep telling you things as you pass: Ida about the stool, Caleb about the bolt cutters, Esther about Old Sulfur. Nobody says his name outright. They don't have to.`);
  if (opts.pages) out.push(`You've carried Harlan's torn pages in your coat all evening: the white one, the irons, the storm. Nora sees a corner of paper at your pocket and doesn't ask. She just steps closer.`);
  return out;
}

/** The ranger's log (the '*' entries come before the festival entry). */
export const LOG_FREIGHT = { title: '*The Freight Book', text: `Artie showed me the station's freight book: forty pounds of chain signed for as a culvert, a survey crew's stakes left on the platform, and a collector's name against the Society's cases. Harlan saw it all coming and chose the wrong cure. I would like to choose a better one, and I'm not sure yet what it is.` };
export const LOG_WEB = { title: '*What the Town Remembers', text: `Nora, Artie, Caleb, Esther, Ida, Amara: each of them gave me a different piece of the autumn Harlan left. A stool. A bolt-cutter. A phone call. A white beast. I don't think any of them know they've handed me the same picture.` };
export const LOG_RALLY: Record<string, { title: string; text: string }> = {
  strong: { title: '*The Square', text: `Pruitt walked the Square and wrote "this is a town." I've never been so proud of a clipboard.` },
  fair: { title: '*The Square', text: `Pruitt walked the Square. Not everything was ready, but the town had started, and he said so out loud.` },
  thin: { title: '*The Square', text: `Pruitt walked the Square and found a very good museum and not a lot else. I know what to do before the festival.` },
  missed: { title: '*The Square', text: `I wasn't in the Square when Pruitt walked it. Artie and Ida covered for me. I don't plan to be missing next time.` },
};
export const LOG_VOSS: Record<string, { title: string; text: string }> = {
  took: { title: '*Quick Coin', text: `I sold Voss my field notes for eighteen hundred. The woods are warier for it. It's the same shortcut Harlan took with iron, with a nicer coat on it.` },
  refused: { title: '*Quick Coin', text: `Voss offered eighteen hundred for the where of everything I've logged. I said no. The town is no safer for it. I feel better anyway.` },
  open: { title: '*Quick Coin', text: `Voss wanted my notes. I offered him the Society's notebooks, free, like anybody. He read for four hours and bought nothing. Nora has never looked more satisfied.` },
  missed: { title: '*Quick Coin', text: `A collector waited three days on the platform and left. I never found out what he wanted for the notes.` },
};

/* ------------------------------------------------------------------ */
/* Townsfolk remarks (one-time barks keyed to the story state)          */
/* ------------------------------------------------------------------ */

export interface Remark { key: string; value: string; npc: string; line: string }

export const REMARKS: readonly Remark[] = [
  // Restorations, in the town's own voice during the review.
  { key: 'a2_p_neon', value: '1', npc: 'mabel', line: `The sign's on every night now. Pruitt's county truck went past twice yesterday, slow. I waved the spatula.` },
  { key: 'a2_p_neon', value: '1', npc: 'gideon', line: `Wire held. I'd have bet a day's pay against it. Don't tell Ida I said so.` },
  { key: 'a2_p_station', value: '1', npc: 'barnaby', line: `Signal lamp's lit. First time since '79 a man could look down the line from the county road and see it's open. I check it twice an evening for no reason at all.` },
  { key: 'a2_p_station', value: '1', npc: 'toby', line: `I carried tin up that roof! Forty sheets! Caleb says I only carried thirty-eight. Caleb counts badly.` },
  { key: 'a2_p_gazebo', value: '1', npc: 'ruth', line: `Sundays in the gazebo again. Earl would have played the spoons and been told to stop. I think the county ought to hear spoons.` },
  { key: 'a2_p_gazebo', value: '1', npc: 'pippa', line: `The gazebo is the BEST place to hide from Leo. Also to hold Junior Cryptid Club meetings. We've voted to make it official.` },
  { key: 'a2_p_museum', value: '1', npc: 'agnes', line: `Sixteen specimens and the Gift Shop is open, dear. A child asked me for the moonberry seed and called me "ma'am." I have never been so happy to be called ma'am.` },
  { key: 'a2_p_museum', value: '1', npc: 'mabel', line: `Nora's gift shop is open! The school's already asking about a Saturday visit. I told them I'd supply the pie.` },
  // The county notice, in the dining room and the museum.
  { key: 'a2_notice', value: '1', npc: 'agnes', line: `A charter's a thin thing, dear. It's a piece of paper that says we're allowed to be a museum. I read ours every night, now, to be sure it still says so.` },
  { key: 'a2_notice', value: '1', npc: 'pippa', line: `The county sent a LETTER. Leo says it means they're going to take the school. I said they can't take a school, it's too big. Is that right?` },
  // Harlan's trail.
  { key: 'a2_freight', value: '1', npc: 'agnes', line: `I copied the freight book into the Society ledger in ink. I'm told ink is permanent. I intend to find out.` },
  { key: 'a2_web_done', value: '1', npc: 'barnaby', line: `You've been asking about Harlan. Everybody's noticed. I think folks are glad somebody's finally asking. Nobody wanted to be the one.` },
  { key: 'a2_web_done', value: '1', npc: 'mabel', line: `You've got me remembering things I put away. Don't stop, hon. It's good for the soul. Bad for the pie crust.` },
  // The walk-through.
  { key: 'rally', value: 'strong', npc: 'mabel', line: `Pruitt asked for the recipe for the cranberry pie. In the SQUARE. In front of everybody. I had to sit down.` },
  { key: 'rally', value: 'strong', npc: 'ruth', line: `We took up a collection and it came to more than the church plate. I told Garrett. He took it like a man.` },
  { key: 'rally', value: 'fair', npc: 'gideon', line: `Pruitt said keep going. That's not a no. I've worked for a lot worse than not-a-no.` },
  { key: 'rally', value: 'thin', npc: 'agnes', line: `He called us a very good museum. I have the card framed. I'd like it to be less true, dear, and more of everything else.` },
  { key: 'rally', value: 'missed', npc: 'barnaby', line: `Pruitt walked the Square and you weren't there. I covered. I said you were up the ridge on county business. I think he believed me. I'd like to have believed me.` },
  // The collector.
  { key: 'voss2', value: 'took', npc: 'gideon', line: `Funny. The woods feel different. I was up the ridge road this morning and nothing would let me close. I don't like that, ranger.` },
  { key: 'voss2', value: 'took', npc: 'agnes', line: `A man in a fine coat bought something from you, I'm told. I won't ask. I'll only remind you that Harlan also kept his reasons to himself.` },
  { key: 'voss2', value: 'refused', npc: 'barnaby', line: `Voss tipped me a five to carry his bag to the platform. I gave it to the church plate. I felt cleaner.` },
  { key: 'voss2', value: 'open', npc: 'agnes', line: `Mr. Voss was in the notebook corner for four hours. He asked me for a pencil. I charged him for it. A penny. It was the happiest I've been all week.` },
  // The build-up.
  { key: 'prep', value: '0', npc: 'mabel', line: `Caleb's drawn chalk marks all over the park lawn for the stalls. I said it looks like a crime scene. He said, 'crime scene with pie.'` },
  { key: 'prep', value: '0', npc: 'gideon', line: `Posts first, then frames, then the roofs. Milo holds the other end and has opinions about every cut.` },
  { key: 'prep', value: '0', npc: 'toby', line: `I'm foreman of the stalls. Caleb says I'm 'the second person holding a board.' That's the same thing as a foreman.` },
  { key: 'prep', value: '1', npc: 'ruth', line: `Quilts for the stall till my fingers give out. Earl always said a festival's twelve people working and four hundred complaining. I'd like to be one of the twelve.` },
  { key: 'prep', value: '1', npc: 'pippa', line: `The Junior Cryptid Club has the lantern booth. Leo's drawing every lantern. They're all the same cryptid so far. It's a Jackalope.` },
  { key: 'prep', value: '1', npc: 'mabel', line: `Four stalls up! I've got pie for one of them and no idea what goes in the other three.` },
  { key: 'prep', value: '2', npc: 'agnes', line: `The stalls are finished, dear, and the Society's lamps are lit till late. I keep going to the window to look. Harlan would say I'm fussing. I'm fussing.` },
  { key: 'prep', value: '2', npc: 'barnaby', line: `Ezri and the Professor came in on the afternoon freight, if you can call it that. A crate that hums, and a cart that doesn't. They're set up at my platform till the fire's lit.` },
  { key: 'prep', value: '2', npc: 'clara', line: `The Quiet Zone won't take a loud festival, so I've asked the whole town to leave the generators home. Fiddles only. Ezri says a candle is loud enough for a ghost.` },
  { key: 'prep', value: '2', npc: 'sam', line: `Mr. Pike says if I stand near the pylon my hair will stand up on its own. I tried. It worked. I don't think I'm supposed to say how.` },
];
