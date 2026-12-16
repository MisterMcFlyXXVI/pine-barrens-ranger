/**
 * The big dilemmas of the main story:
 *  - The Iron Offer: a TV producer wants the white one on camera. Elias's shortcut, offered to you.
 *  - The county board meets on Fall 28: miss it, and the school bus is cut (and can be won back).
 *  - Pruitt comes back once, on his own time, to see something real.
 *  - Clara's broadcast: what goes out over WKPB, and what stays the valley's.
 *  - The Collector: a fortune for your rare-variant negatives.
 *  - Indrid's bargain (the short way to Elias) and his omens (tomorrow, if you're there).
 * Plus the small hooks the rest of the game asks: who hides, who's warier, what sells for more.
 */
import type { Game } from './game';
import type { Beat, StoryLetter } from './storyBeats';
import { ask, say, since } from './storyBeats';
import { conduct, setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend, friendState } from './friends';
import { POINTS_PER_HEART } from '../data/friends';
import { ACT4_CALL, ACT_TITLES, WARDENS } from '../data/campaign';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { DAYS_PER_SEASON } from './clock';
import { dexTotals } from './dex';
import { ActCard } from '../ui/intro';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { showIrons } from './storyElias';
import { giveCheck } from './storyTown';
import { year2Talk, towerHides } from './storyYear2';
import { act2Talk, vossWary } from './storyAct2';
import { buyersBarred, resonanceIndrid } from './resonance';

const h = (hh: number, mm = 0) => hh * 60 + mm;
const YEAR = DAYS_PER_SEASON * 4;
const hearts = (g: Game, id: Parameters<typeof friendState>[1]) => friendState(g, id).pts / POINTS_PER_HEART;
const wardensLogged = (g: Game) => WARDENS.filter((w) => g.dex[w].logged).length;
const anyRare = (g: Game): string | null => Object.keys(g.dex).find((id) => g.dex[id].albino || g.dex[id].static) ?? null;

/* ================================================================== */
/* The Iron Offer                                                      */
/* ================================================================== */

const CARVER_LETTER: StoryLetter = {
  id: 'carver',
  ready: (g) => g.progress.act === 2 && g.progress.flags.has('inspector_done') && g.progress.donations >= 14 && !g.progress.flags.has('funded'),
  read: (g) => {
    g.progress.days.carver = g.clock.day + 1;
    say(g, [
      'Glossy letterhead: a cartoon of a hairy monster bursting through the words MOUNTAIN STATE MONSTERS, SEASON 10.',
      '"Ranger! Del Carver, executive producer. Word travels, even into the Quiet Zone. A museum full of real specimens? A ranger who walks up to them? That\'s television."',
      '"I\'ll be on your station platform tomorrow, for three days. I have a proposal that could save your little town. Network money. Don\'t say no before you hear it. -D.C."',
    ]);
  },
};

function carverTalk(g: Game): void {
  const done = st(g, 'iron');
  if (done) { say(g, [done === 'town' ? 'DEL CARVER: "Festival night. Fiddles, pie, a museum curator who cries on camera. I\'m telling you, it\'s going to rate."' : 'DEL CARVER: "No hard feelings. Mostly no hard feelings."']); return; }
  ask(g, [
    'DEL CARVER: "Ranger! Walk with me." He steers you down the platform, an arm round your shoulders like you\'re old friends.',
    'DEL CARVER: "Here\'s the pitch. Your town needs money. The county\'s board meets on Fall 28 and Pruitt doesn\'t have the votes. I have a network that wants proof. Real proof."',
    'DEL CARVER: "Word is there\'s a white one. Big as a bear, horns like a ram. You know where it beds down. One night. Floodlights, two cameras, my crew. You walk us in, we do the rest."',
    'DEL CARVER: "Network pays a location fee the county can\'t ignore. Pine Holler\'s on TV, the board votes KEEP, everybody wins." He grins. "Except the monster. But it\'ll get over it."',
  ], [
    { label: 'Deal. I\'ll take you to the white one.', fn: () => ironTook(g) },
    { label: 'No. Not the white one. Not any of them.', fn: () => {
      setSt(g, 'iron', 'refused'); conduct(g, 'refused');
      g.progress.flags.add('carver_gone');
      say(g, ['DEL CARVER: "...Huh." He takes his arm back. "Board meets Fall 28. Hope you\'ve got a plan B, ranger. Hope it\'s a good one."', 'He walks back to his rental car without looking at you. You feel strangely light.']);
    } },
    { label: 'Film the town instead. The festival. The people.', fn: () => {
      setSt(g, 'iron', 'town'); conduct(g, 'refused');
      g.progress.flags.add('carver_gone'); g.progress.flags.add('carver_film');
      say(g, ['DEL CARVER: "The... town." He looks down Main Street: Barney sweeping, Mabel shouting at a delivery truck, two kids racing a dog. "No monsters."', 'You tell him about the festival. The bonfire, the fiddles, a museum built by trust. A curator who has waited three years for her brother.', 'DEL CARVER: "...Folksy. Heartwarming. Christmas special, maybe." He sighs. "Fine. Get your festival. I\'ll be there. If it\'s good, it airs."']);
    } },
  ]);
}

function ironTook(g: Game): void {
  const p = g.progress;
  setSt(g, 'iron', 'took');
  conduct(g, 'exposed');
  p.flags.add('carver_gone'); p.flags.add('funded');
  setSt(g, 'board', 'tv');
  p.days.sheep_hidden = g.clock.day;
  p.days.iron_night = g.clock.day;
  sfx.alert();
  say(g, [
    'DEL CARVER: "That\'s my ranger!" He claps you on the back so hard it hurts. "Tomorrow night. Wear something that reads well on camera."',
    'The next night you lead six people and four hundred pounds of equipment into the Glades. The crew talks the whole way. You don\'t.',
    'You find it where you knew you would, bedded down in the sphagnum by the springs, white fleece gone gold with sulfur. It lifts its head and looks at you. It knows you. It has let you close before.',
    'The floodlights come on all at once.',
    'It screams, a sound like a train braking, and runs blind. Straight through a stand of red spruce. When it stumbles, you see the old scar on its back leg split open, black in the white light.',
    'DEL CARVER, ecstatic, somewhere behind the glare: "DID WE GET IT? TELL ME WE GOT IT!" They got it.',
    'Three days later the board votes KEEP. The branch line, the bus, the post office. Everything Elias wanted. On the porch radio that night there is no voice at all. Only static, and under it, something like a man breathing.',
    '(The town is funded. The white one has gone deep into the hills, and the Wardens saw the lights.)',
  ]);
}

remember(
  { key: 'iron', value: 'took', npc: 'agnes', line: 'I saw the program, dear. At Ruth\'s. I had to leave the room. That poor animal. Elias did the same thing, you know. With iron instead of lights.' },
  { key: 'iron', value: 'took', npc: 'gideon', line: 'Board voted keep. Good. Town\'s safe.' + ' He doesn\'t look at you. "Hope it was worth it."' },
  { key: 'iron', value: 'took', npc: 'clara', line: 'I watched the tape frame by frame. That leg. It\'s the same wound in Elias\'s pages. You know that, right?' },
  { key: 'iron', value: 'took', npc: 'pippa', line: 'Sam cried at the TV show. I didn\'t. I was just very mad at the man with the lights.' },
  { key: 'iron', value: 'refused', npc: 'barnaby', line: 'Heard you sent that TV fella packing. Elias would\'ve took that deal, back then. You\'re a better ranger than he was. Don\'t tell him I said it.' },
  { key: 'iron', value: 'refused', npc: 'agnes', line: 'Mabel says the television man left in a huff. Good. Some things don\'t belong on a screen.' },
  { key: 'iron', value: 'town', npc: 'mabel', line: 'A TV crew! At MY festival! I\'m getting my hair done. Gideon says I\'m vain. Gideon can eat at the gas station.' },
  { key: 'iron', value: 'took', log: { title: '*Floodlights', text: 'I took the TV crew to the white one. I watched its old wound open in the light. The board voted keep. I keep telling myself that\'s what matters. I keep telling myself a lot of things. Elias wrote that, once. Word for word.' } },
  { key: 'iron', value: 'refused', log: { title: '*The TV Man', text: 'A producer offered network money for the white one. I said no. It\'s the same offer Elias said yes to, in his way. Now I have to find another way to save the town before Fall 28. Good. Let it be hard.' } },
  { key: 'iron', value: 'town', log: { title: '*The TV Man', text: 'A producer wanted the white one. I sold him the town instead: the festival, the fiddles, Agnes. He thinks it\'s "folksy." It is. It\'s the best thing I know.' } },
);

const CARVER_AIRED: StoryLetter = {
  id: 'carver_aired',
  ready: (g) => st(g, 'iron') === 'town' && g.progress.flags.has('festival') && g.progress.firstFest > 0 && g.clock.day >= g.progress.firstFest + 3,
  read: (g) => {
    g.gold += 600;
    say(g, [
      'A fat envelope from MOUNTAIN STATE MONSTERS, and inside it a check and a note in Del Carver\'s scrawl.',
      '"Christmas special aired. Fiddles, pie, Agnes crying by the fire, two kids explaining the Junior Cryptid Club handbook for nine straight minutes. No monsters. Highest-rated thing we ever made. I don\'t understand it either."',
      '"Location fee enclosed. Board member\'s wife called the network to ask where to buy a pepperoni roll. -D.C." (+600g)',
    ]);
  },
};

/* ================================================================== */
/* The board meets on Fall 28                                          */
/* ================================================================== */

/** The first Fall 28 at least two weeks after Pruitt's visit. */
export function boardDay(g: Game): number {
  const v = st(g, 'board_day');
  if (v) return Number(v);
  const from = g.progress.days.inspector ?? g.clock.day;
  const fall28 = DAYS_PER_SEASON * 3;
  let d = Math.floor((from - 1) / YEAR) * YEAR + fall28;
  while (d < from + 14) d += YEAR;
  setSt(g, 'board_day', String(d));
  return d;
}

/** Days left before the board meets (null once it has decided). */
export function boardLeft(g: Game): number | null {
  if (!g.progress.flags.has('inspector_done') || st(g, 'board')) return null;
  return boardDay(g) - g.clock.day;
}

const BOARD_CUT: StoryLetter = {
  id: 'board_cut',
  ready: (g) => st(g, 'board') === 'cut',
  read: (g) => say(g, [
    'County letterhead. Harlan Pruitt\'s handwriting, not a typist\'s.',
    '"Ranger. The board met. I made the case. Without the festival I couldn\'t make it stick. The branch line and the post office stay, barely. The school bus is cut, as of the first of the month."',
    '"I\'m sorry. I mean that. Throw your festival anyway. I\'ll come. And I\'ll keep fighting for the bus. -H. Pruitt"',
    '(The Pine Hollow school bus has been cut. The kids will have to get to the consolidated school in Elkins some other way.)',
  ]),
};

const BUS_BACK: StoryLetter = {
  id: 'bus_back',
  ready: (g) => st(g, 'bus') === 'restored',
  read: (g) => say(g, [
    'A postcard: a yellow school bus, and on the back, three words in Harlan Pruitt\'s hand.',
    '"Bus is back. -H.P."',
    'Underneath, in a crayon you recognize: "THANK YOU RANGER!!! -Pippa (and Sam)". They must have intercepted the mail at the store.',
  ]),
};

remember(
  { key: 'board', value: 'cut', npc: 'pippa', flag: 'cut_bus', line: 'No more bus. Ruth drives us to Elkins now. She goes twenty miles an hour and sings the WHOLE way.' },
  { key: 'board', value: 'cut', npc: 'ruth', flag: 'cut_bus', line: 'I don\'t mind driving the children. I mind the county. I\'ve written them four letters. Earl would have written forty.' },
  { key: 'board', value: 'cut', npc: 'agnes', line: 'The bus. Well. We\'ll fight it. This town is very good at fighting things slowly.' },
  { key: 'board', value: 'kept', npc: 'barnaby', line: 'Board voted KEEP. First time since \'79 the county\'s done right by us. You did that. Don\'t argue.' },
  { key: 'bus', value: 'restored', npc: 'sam', line: 'The bus came back! I\'m going to sit in the very back seat. That\'s the cool seat. Ruth says I can\'t but she doesn\'t drive it anymore.' },
  { key: 'board', value: 'cut', log: { title: '*Fall 28', text: 'The board met before we were ready. They cut the school bus. Ruth drives the kids to Elkins now, singing. Pruitt says he\'ll keep fighting. So will I.' } },
  { key: 'board', value: 'kept', log: { title: '*Fall 28', text: 'The board met and voted KEEP. Everything. The festival did it, and Agnes, and every single person in this town. Pruitt shook my hand like he meant it.' } },
);

/* ================================================================== */
/* Pruitt comes back                                                   */
/* ================================================================== */

const PRUITT_LETTER: StoryLetter = {
  id: 'pruitt2',
  ready: (g) => g.progress.act >= 3 && !!st(g, 'board') && g.progress.flags.has('festival'),
  read: (g) => {
    // Next Saturday.
    let d = g.clock.day + 1;
    while ((d - 1) % 7 !== 5) d++;
    g.progress.days.pruitt2 = d;
    say(g, [
      'A plain envelope, no county seal. Inside, a note on a page torn from a pocket notebook.',
      '"Ranger. I\'m coming up Saturday. Not on county business. I\'ve spent a year writing about your town and I\'ve never actually seen it. Show me something real. I\'ll be on the platform at nine. -Harlan"',
    ]);
  },
};

function pruittTalk(g: Game): boolean {
  if (g.progress.days.pruitt2 !== g.clock.day || st(g, 'pruitt')) return false;
  const warden = WARDENS.find((w) => g.dex[w].logged);
  ask(g, [
    'Harlan Pruitt is on the platform in a flannel shirt instead of the county windbreaker. He looks ten years younger and very nervous.',
    'PRUITT: "I\'ve read every report you\'ve filed with Agnes. Every one. I don\'t believe half of them, and I don\'t disbelieve the other half." He takes a breath. "Show me something real, ranger. Whatever you think is real."',
  ], [
    { label: 'Take him to see a Warden, at dusk.', locked: warden ? undefined : 'you haven\'t met a Warden yet', fn: () => {
      setSt(g, 'pruitt', 'warden'); conduct(g, 'exposed');
      g.progress.days.elder_wary = g.clock.day;
      if (g.progress.flags.has('cut_bus')) { g.progress.flags.delete('cut_bus'); setSt(g, 'bus', 'restored'); }
      say(g, [
        `You walk him up into the Old Growth as the light goes. You know where to stand. You know how long to wait. And then the ${CRYPTID_BY_ID[warden!].name} is there, among the hemlocks, looking at the two of you.`,
        'Pruitt doesn\'t move. Doesn\'t breathe. When it turns and goes, he sits down on a log and puts his face in his hands.',
        'PRUITT, eventually: "My whole life I\'ve been deciding which places get to keep breathing." He wipes his eyes. "I\'ll get your bus back. I\'ll get you anything. Just... don\'t ever let anybody else up here with a camera."',
        'Walking back, you notice the forest has gone very quiet behind you. It saw who you brought.',
        '(Pruitt is the town\'s champion now. But the Wardens will be warier of you for a while.)',
      ]);
    } },
    { label: 'Walk him to the Miners\' Memorial, then the diner.', fn: () => {
      setSt(g, 'pruitt', 'memorial');
      g.progress.days.pruitt_memorial = g.clock.day;
      say(g, [
        'You walk him to the memorial and let him read the names. All of them, 1914 and 1978. Somebody has left ramps again. You tell him about Danny Vance, and Walter\'s check, and Earl Haddix digging with his hands.',
        'Then you take him to the diner. Mabel feeds him until he begs for mercy. Barney beats him at checkers. Ruth tells him about Earl. Pippa interviews him for the Club newsletter.',
        'PRUITT, at the station, when the sun\'s going down: "That\'s the realest thing I\'ve seen in twenty years." He shakes your hand. "Next session I\'m going to fight for this town like it\'s mine. Give me a month."',
      ]);
    } },
    { label: '"There\'s nothing to show you, Harlan. Go home."', fn: () => {
      setSt(g, 'pruitt', 'none');
      say(g, ['PRUITT: "...Right." He looks at the hills for a long time. "Right. Sorry to bother you, ranger."', 'He catches a ride back down with the mail truck. You watch it all the way to the bend.']);
    } },
  ]);
  return true;
}

remember(
  { key: 'pruitt', value: 'warden', npc: 'barnaby', line: 'Pruitt called the station. From the COUNTY. Just to ask how the white one\'s doing. What did you DO to that man?' },
  { key: 'pruitt', value: 'memorial', npc: 'mabel', line: 'That county man ate three pieces of pie and asked for the recipe for his mother. I gave it to him. Don\'t tell anybody.' },
  { key: 'pruitt', value: 'memorial', npc: 'ruth', line: 'That Mr. Pruitt sent me a card. About Earl. A real card, handwritten. Imagine.' },
  { key: 'pruitt', value: 'warden', log: { title: 'Something Real', text: 'I showed Pruitt a Warden. He cried on a log in the Old Growth. He\'ll fight for the town now, I know he will. But the woods watched me lead a stranger in. I can feel them keeping their distance.' } },
  { key: 'pruitt', value: 'memorial', log: { title: 'Something Real', text: 'Showed Pruitt the memorial and the diner. The names, the ramps, Mabel\'s pie, Barney\'s checkers. He said it was the realest thing he\'d seen in twenty years. He\'s right. Monsters are the least of what\'s real up here.' } },
);

/* ================================================================== */
/* Clara's broadcast                                                   */
/* ================================================================== */

const CLARA_BROADCAST: Beat = {
  id: 'broadcast', cast: ['clara'], map: 'DINER_INT',
  when: (t) => t.minutes >= h(16) && t.minutes < h(21),
  req: (g) => g.progress.act >= 2 && dexTotals(g.dex).logged >= 8 && hearts(g, 'clara') >= 2 && !st(g, 'broadcast'),
  run: (g) => {
    const big = g.dex.sheepsquatch.logged ? 'the white one, the Sheepsquatch' : wardensLogged(g) ? CRYPTID_BY_ID[WARDENS.find((w) => g.dex[w].logged)!].name : null;
    ask(g, [
      'Clara slides into your booth with a stack of reel boxes and two cups of coffee, and doesn\'t touch either.',
      'CLARA: "The network affiliate in Charleston called. They want to syndicate WKPB\'s cryptid hour. Real money. The station could stay on the air another ten years. They want your footage. The best of it."',
      'CLARA: "Here\'s my problem. The best of it tells people where to go. And some of the people who\'d go wouldn\'t bring bait. They\'d bring rifles." She finally drinks the coffee. "You decide. They\'re your tapes. And they\'re your woods."',
    ], [
      { label: 'Air the gentle ones: wisps, Jackalopes, the bog.', fn: () => {
        setSt(g, 'broadcast', 'safe'); g.progress.days.tourists = g.clock.day;
        befriend(g, 'clara', 30);
        say(g, ['CLARA: "Wisps, Jackalopes and the Bog Polliwog\'s bubble song. Nothing anybody can shoot. Nothing anybody can find without a map I won\'t draw them."', 'A week later, cars with out-of-state plates start pulling in at the diner. Families. Birdwatchers. A busload of retirees who want pepperoni rolls and a look at the museum.', '(Visitors are buying local: what you ship sells for more for a few weeks.)']);
      } },
      { label: big ? `Air everything. Even ${big}.` : 'Air everything.', fn: () => {
        setSt(g, 'broadcast', 'all'); g.progress.days.poachers = g.clock.day;
        conduct(g, 'exposed'); g.gold += 1500;
        say(g, ['CLARA, quietly: "...Okay. It\'s your call." She stacks the reels. "Charleston will pay well."', 'They do: a check for 1,500g, your share. The cryptid hour goes out in four states.', 'Two weeks later, Gideon comes into the diner with a coil of wire snares he cut out of the Old Growth. He drops it on the counter. He doesn\'t say anything. He doesn\'t have to.', '(+1,500g. Poachers are in the Old Growth, and the Wardens will be warier for a while.)']);
      } },
      { label: 'Keep it all off the air.', fn: () => {
        setSt(g, 'broadcast', 'none');
        befriend(g, 'clara', 60);
        say(g, ['Clara lets out a long breath, like she\'d been holding it since Charleston called. CLARA: "Thank you. I didn\'t want to be the one to say it."', 'CLARA: "The station will manage. We always do. Bake sale. Gideon will grumble and then bring a pie." She smiles. "Some stories come here to sleep. Let them."']);
      } },
    ]);
  },
};

const POACHERS: Beat = {
  id: 'poachers', map: 'OLD_GROWTH_AND_SAWMILL',
  when: (t) => t.minutes >= h(7) && t.minutes < h(20),
  req: (g) => st(g, 'broadcast') === 'all' && since(g, 'poachers') >= 5,
  run: (g) => ask(g, [
    'Off the trail, something is thrashing in the ferns. You push through and stop.',
    'A wire snare, staked to a hemlock root. In it, a Jackalope, its antlers caught in the loop, its sides heaving. Its eye rolls toward you. There\'s a cigarette butt in the moss, and a fresh boot print. Out-of-state brand.',
    'Further along the trail, more stakes glint. A whole line of them.',
  ], [
    { label: 'Cut it free, then pull every snare on the line.', fn: () => {
      conduct(g, 'freed', 2); setSt(g, 'poachers', 'cleared');
      say(g, ['You kneel and work the wire loose, slowly, talking low. The second it\'s free, it\'s gone, a brown blur in the ferns. Then you walk the line and pull every stake. Eleven of them.', 'Your hands are cut up by the end. You carry the wire to Gideon, who melts it down without a word and then makes you a cup of coffee, which is a lot of words, for Gideon.']);
    } },
    { label: 'Free it, then go get Gideon and Toby.', fn: () => {
      conduct(g, 'freed'); setSt(g, 'poachers', 'gideon');
      say(g, ['You cut the Jackalope loose and run for town. By dark, Gideon, Toby and Barney have walked the whole Old Growth with lanterns.', 'They find the camp. Gideon has a quiet word with three men from out of state. They leave that night. Nobody in town will say exactly what the quiet word was.']);
    } },
  ]),
};

remember(
  { key: 'broadcast', value: 'all', npc: 'gideon', line: 'Pulled another snare line out of the hemlocks this morning. Charleston money. Hope it keeps the station warm.' },
  { key: 'broadcast', value: 'safe', npc: 'mabel', line: 'Busload of retirees from Ohio! They ate every pepperoni roll in the building. I love the radio. I love Clara. I love you.' },
  { key: 'broadcast', value: 'none', npc: 'clara', line: 'We raised three hundred dollars at the bake sale. Gideon made a pie. It was terrible. We sold it for forty dollars.' },
  { key: 'poachers', value: 'cleared', npc: 'toby', line: 'Gideon says you pulled eleven snares by yourself. ELEVEN. Can you teach me that? Not the bleeding part.' },
);

/* ================================================================== */
/* The Collector                                                       */
/* ================================================================== */

const VOSS_LETTER: StoryLetter = {
  id: 'voss',
  // Locked to the Hollow Choir, outside buyers won't come up the road.
  ready: (g) => !!anyRare(g) && g.progress.act >= 2 && !buyersBarred(g),
  read: (g) => {
    g.progress.days.voss = g.clock.day + 1;
    say(g, ['Heavy cream card stock, a monogram pressed into it: A.V.', '"Ranger. I understand you have photographed a true variant. I should very much like to discuss an acquisition. I will be at your station platform from tomorrow, for three days, from ten. Discretion assured. -Anton Voss"']);
  },
};

function vossTalk(g: Game): void {
  if (st(g, 'voss')) { say(g, ['VOSS: "A pleasure, ranger. A rare pleasure."']); return; }
  const cid = anyRare(g)!;
  const e = g.dex[cid];
  const variant = e.albino ? 'Albino' : 'Static-Charged';
  const name = CRYPTID_BY_ID[cid].name;
  ask(g, [
    'Mr. Voss is waiting on the platform bench in a coat that costs more than the station. He doesn\'t stand.',
    `VOSS: "The ${variant} ${name}. I have seen a contact sheet. It is the finest variant photograph taken in this century, and you took it with a camcorder." He smiles. "I would like the negatives. All of them. And your field notes: where, when, what it eats."`,
    'VOSS: "Two thousand five hundred. Today. And of course you would never take another. That is the nature of a collection: one of a kind." He looks at his gloves. "My clients like to... find the others themselves."',
  ], [
    { label: 'Sell. (+2,500g)', fn: () => {
      setSt(g, 'voss', 'sold'); setSt(g, 'sold', cid); conduct(g, 'sold');
      g.gold += 2500; g.progress.flags.add('voss_gone');
      say(g, ['VOSS: "Splendid." He counts out the money without looking at it. He takes the negatives and your notes and puts them in a flat leather case.', `By autumn there are strangers on the trails who don't stop at the diner. You don't see a ${variant} ${name} again for a long, long time.`, '(+2,500g. That variant will be much harder to find now.)']);
    } },
    { label: 'No. It isn\'t for sale.', fn: () => {
      setSt(g, 'voss', 'refused'); conduct(g, 'refused'); g.progress.flags.add('voss_gone');
      say(g, ['VOSS: "Everything is for sale, ranger. Only the price is a secret." He stands, finally. "But I have been told no before. It is good for me." He leaves a card on the bench, in case you change your mind. You put it in the stove that night.']);
    } },
    { label: 'Give the print to Agnes for the museum instead.', fn: () => {
      setSt(g, 'voss', 'museum'); conduct(g, 'refused'); g.progress.flags.add('voss_gone');
      befriend(g, 'agnes', 60);
      say(g, ['You walk straight past Voss to the Historical Society and put the print in Agnes\'s hands.', 'AGNES: "Oh." She holds it the way you\'d hold a baby bird. "Oh, my." She hangs it behind the front desk, where anybody can see it and nobody can buy it. The placard reads: "TAKEN WITH PATIENCE. NOT FOR SALE. -A.V."', 'Voss reads the placard on his way out of town. He almost smiles.']);
    } },
  ]);
}

remember(
  { key: 'voss', value: 'sold', npc: 'agnes', line: 'There\'s a man selling prints of your rare one in a gallery in Pittsburgh. Clara saw the listing. I suppose that\'s your business, dear.' },
  { key: 'voss', value: 'museum', npc: 'clara', line: 'I stood in front of that print at the Society for twenty minutes yesterday. "Not for sale." Best placard Agnes ever wrote.' },
  { key: 'voss', value: 'refused', npc: 'barnaby', line: 'That collector fella tipped me five dollars to carry his bag. I gave it to the church plate. Felt cleaner.' },
);

/* ================================================================== */
/* Indrid's bargain and his omens                                      */
/* ================================================================== */

const atCrossroads = (g: Game) => g.cur.id === 'RADIO_RIDGE_AND_CROSSROADS' && g.cur.zonesAt(g.player.tx, g.player.ty).includes('crossroads');

const INDRID_BARGAIN: Beat = {
  id: 'indrid_bargain', map: 'RADIO_RIDGE_AND_CROSSROADS', urgent: true,
  when: (t) => t.minutes >= h(24) && t.minutes < h(26),
  req: (g) => g.progress.act === 3 && atCrossroads(g) && wardensLogged(g) >= 1 && wardensLogged(g) < 4,
  run: (g) => ask(g, [
    'The fog at the Crossroads parts like a curtain. A man in a shimmering green suit is standing where the four roads meet, as if he has been there all along. He has.',
    'INDRID COLD: "Good evening. You have been earning them, one by one. Slowly. So slowly." His smile is very wide. "He is listening tonight. He listens every night. I could carry your voice to him. Tonight. Not after the last Warden. Tonight."',
    'INDRID COLD: "The ones you have not met would know you came the short way. They would not forget. And he would know too." He tilts his head. "But he would come home sooner. Is sooner not kinder?"',
  ], [
    { label: 'Yes. Take me to him tonight.', fn: () => {
      setSt(g, 'indrid', 'bargain');
      const p = g.progress;
      p.act = 4;
      sfx.alert();
      g.openOverlay(new Dialog([...ACT4_CALL]));
      g.openOverlay(new ActCard(...ACT_TITLES[4]));
      resonanceIndrid(g);
      say(g, ['INDRID COLD: "Done." The word lands like a coin in a well. "Bring the radio, at this hour. He will answer."', 'The fog closes. Somewhere far off in the hemlocks, something very large turns its head away.']);
    } },
    { label: 'No. I\'ll earn it, all four. The slow way.', fn: () => {
      setSt(g, 'indrid', 'refused'); conduct(g, 'refused');
      say(g, ['INDRID COLD: "Good." For a moment the smile looks almost real. "They are watching, you know. They saw you say no." The fog takes him, a piece at a time, the smile last.']);
    } },
  ]),
};

remember(
  { key: 'indrid', value: 'bargain', log: { title: 'The Short Way', text: 'The man in green offered me the short way to Elias, and I took it. Sooner is kinder, he said. I don\'t know. Somewhere in the hemlocks something turned its back on me. I felt it.' } },
  { key: 'indrid', value: 'refused', log: { title: 'The Slow Way', text: 'Indrid Cold offered to skip me past the last Wardens. I said no. "Good," he said. I think he meant it. I think it was a test, and I think I passed, and I think I\'ll never be sure.' } },
);

type Omen = 'fire' | 'buster' | 'kids';
const OMENS: Record<Omen, { say: string; where: string }> = {
  fire: { say: 'INDRID COLD, from nowhere, at your elbow: "Tomorrow, when the sun is highest, the old bald will burn. A dropped match. A dry year." He looks at your watering can. "A fire-watch ranger. How quaint."', where: 'High Bald, around noon' },
  buster: { say: 'INDRID COLD, from the fog: "In the morning the old man\'s dog will run for the orchard. He will chase something he cannot catch, and he will not come home on his own." A pause. "Dogs. So loyal. So foolish."', where: 'Pine Trail, in the morning' },
  kids: { say: 'INDRID COLD, very close: "Tomorrow at dusk, the two small ones will go to the Glades to prove something to each other. The boardwalk is rotten past the springs." He smiles. "Children. They always go."', where: 'the Glades, at dusk' },
};

const OMEN_BEAT: Beat = {
  id: 'omen', map: 'RADIO_RIDGE_AND_CROSSROADS', repeat: true,
  when: (t) => t.minutes >= h(21) && t.minutes < h(26),
  req: (g) => g.progress.act >= 3 && !st(g, 'omen') && (g.progress.days.omen === undefined || g.clock.day - g.progress.days.omen >= 6)
    && (['fire', 'buster', 'kids'] as Omen[]).some((o) => !st(g, `omen_${o}`)),
  run: (g) => {
    const o = (['fire', 'buster', 'kids'] as Omen[]).find((x) => !st(g, `omen_${x}`));
    if (!o) return;
    setSt(g, 'omen', o);
    g.progress.days.omen = g.clock.day + 1;
    sfx.summon();
    say(g, [OMENS[o].say, `(An omen: ${OMENS[o].where}, tomorrow. Be there, or don't.)`]);
  },
};

const omenToday = (g: Game, o: Omen) => st(g, 'omen') === o && g.progress.days.omen === g.clock.day;
function omenMet(g: Game, o: Omen, pages: string[]): void {
  setSt(g, `omen_${o}`, 'met');
  delete g.progress.story.omen;
  say(g, pages);
}

const OMEN_FIRE: Beat = {
  id: 'omen_fire', map: 'RADIO_RIDGE_AND_CROSSROADS', near: [31, 17, 9], urgent: true, repeat: true,
  when: (t) => t.minutes >= h(10, 30) && t.minutes < h(15),
  req: (g) => omenToday(g, 'fire'),
  run: (g) => {
    const can = g.inv.count('watering_can') > 0 && g.water > 0;
    conduct(g, 'healed');
    befriend(g, 'walter', 40);
    omenMet(g, 'fire', [
      'Smoke. A thin gray thread at the edge of the bald, and then orange, running through the dry grass faster than you\'d believe.',
      can ? 'You empty your watering can onto the head of it and beat the rest out with your coat, stamping, coughing, until there\'s nothing left but a black scar the size of a picnic blanket.' : 'You haven\'t got water. You tear off your coat and beat at it, stamping, coughing, until your arms ache and the last of it hisses out in a black scar the size of a picnic blanket.',
      'Somebody is clapping. Opa Walter, at the top of the bald, with his herb basket. OPA WALTER: "A fire-watch ranger who watches for fire. What a novelty." He hands you his canteen. "The gentian would have burned. Thank you, friend."',
      '(You saved the High Bald.)',
    ]);
  },
};

const OMEN_BUSTER: Beat = {
  id: 'omen_buster', map: 'PINE_TRAIL_AND_ORCHARD', urgent: true, repeat: true,
  when: (t) => t.minutes >= h(6) && t.minutes < h(11),
  req: (g) => omenToday(g, 'buster'),
  run: (g) => {
    befriend(g, 'barnaby', 40);
    omenMet(g, 'buster', [
      'A long, baying howl. Buster comes crashing out of the orchard, nose down, ears flying, after something only he can smell.',
      'You catch him by the collar three rows from the ridge trail. He licks your face, delighted, and tries to keep going. You walk him all the way back to the station.',
      'BARNEY, on the platform, white as a sheet: "I\'ve been calling him since dawn." He hugs the dog. Then, after a second, he hugs you. "How\'d you know where he\'d be?" You tell him a man in a green suit told you. Barney doesn\'t laugh.',
    ]);
  },
};

const OMEN_KIDS: Beat = {
  id: 'omen_kids', map: 'CRANBERRY_BOG_AND_SPRINGS', urgent: true, repeat: true,
  when: (t) => t.minutes >= h(17) && t.minutes < h(20, 30),
  req: (g) => omenToday(g, 'kids'),
  run: (g) => {
    befriend(g, 'pippa', 30); befriend(g, 'sam', 30);
    omenMet(g, 'kids', [
      'Two small figures on the boardwalk, heading for the springs, one with a flashlight and one with a net. PIPPA: "We\'re TRACKING. It\'s science."',
      'You walk out to them, slowly. Three planks past where they\'re standing, the boardwalk is rotten straight through, black water underneath.',
      'You show them. Sam goes quiet. Pippa puts it in her notebook: "RULE FIVE: ASK THE RANGER ABOUT THE BOARDWALK." You walk them home, one hand each.',
    ]);
  },
};

/** Overnight: omens that came and went without you. */
export function omenOvernight(g: Game): string | null {
  const o = st(g, 'omen') as Omen | undefined;
  if (!o || (g.progress.days.omen ?? 0) >= g.clock.day) return null;
  setSt(g, `omen_${o}`, 'missed');
  delete g.progress.story.omen;
  if (o === 'fire') { g.progress.days.bald_burned = g.clock.day; return 'Word came down the ridge: a grass fire burned half the High Bald yesterday. Opa Walter\'s herb days are off for a week.'; }
  if (o === 'buster') return 'Barney spent all of yesterday hunting the hills for Buster. The dog came home at midnight, muddy and proud of himself.';
  return 'Pippa and Sam went through the rotten boardwalk in the Glades last night, up to their chests. Ruth pulled them out. Everybody is fine. Everybody is grounded.';
}

remember(
  { key: 'omen_fire', value: 'met', npc: 'walter', line: 'The gentian is blooming where you put out the fire. Blue as the Alps. I picked you some. Do not eat it.' },
  { key: 'omen_fire', value: 'missed', npc: 'walter', line: 'The bald will grow back. Fire is not the end of a meadow. Only a long winter of it.' },
  { key: 'omen_buster', value: 'missed', npc: 'barnaby', line: 'Buster ran off yesterday. All day I hollered. Came home at midnight like a king. I aged a year.' },
  { key: 'omen_kids', value: 'missed', npc: 'ruth', line: 'Those two went through the boardwalk in the Glades. Up to their chests! Grounded till they\'re forty.' },
  { key: 'omen_kids', value: 'met', npc: 'pippa', line: 'Rule five is about you. It\'s about the boardwalk. But mostly it\'s about you.' },
);

/* ================================================================== */
/* Talk hooks and the little rules other systems ask about             */
/* ================================================================== */

/**
 * The deer you're aiming at is being followed: fresh cloven prints, sulfur on the wind.
 * Take the shot, or lower the weapon and see what comes out of the trees. (True if it took over.)
 */
export function deerFollowed(g: Game, shoot: () => void): boolean {
  const p = g.progress;
  if (p.act < 2 || !['OLD_GROWTH_AND_SAWMILL', 'CRANBERRY_BOG_AND_SPRINGS'].includes(g.cur.id)) return false;
  if (storyHides(g, 'sheepsquatch') || p.days.deer_follow === g.clock.day || Math.random() > 0.3) return false;
  p.days.deer_follow = g.clock.day;
  ask(g, [
    'You settle your aim. Then you see them: beside the deer\'s neat prints in the mud, another set. Cloven, each one as wide as your hand spread out, sunk deep. Following.',
    'The wind shifts. Sulfur. Somewhere in the trees behind the deer, something very large is breathing slowly, and waiting, the way you\'re waiting.',
  ], [
    { label: 'Take the shot anyway.', fn: () => g.afterOverlays(shoot) },
    { label: 'Lower the weapon.', fn: () => {
      conduct(g, 'spared');
      g.wildlife.scatter(g);
      // It steps out where you can see it.
      const pl = g.player;
      for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [3, 3], [-3, -3]]) {
        const x = pl.tx + dx, y = pl.ty + dy;
        if (!g.cur.inBounds(x, y) || g.cur.blocked(x, y, true)) continue;
        g.sightings.pin(g, CRYPTID_BY_ID.sheepsquatch, x, y);
        break;
      }
      say(g, ['You lower the barrel. The deer startles at nothing and bounds away, white tail flagging.', 'And out of the trees where it had been looking, something white and enormous steps into the open, sniffs the air where the deer stood, and turns its horned head toward you. It doesn\'t run.']);
    } },
  ]);
  return true;
}

/** Story NPCs (and story moments with old ones). True if handled. */
export function storyTalk(g: Game, id: string): boolean {
  if (g.selected?.id === 'rusted_irons' && showIrons(g, id)) return true;
  if (g.selected?.id === 'check_312' && giveCheck(g, id)) return true;
  if (year2Talk(g, id)) return true;
  if (act2Talk(g, id)) return true;
  if (id === 'carver') { carverTalk(g); return true; }
  if (id === 'voss') { vossTalk(g); return true; }
  if (id === 'inspector') return pruittTalk(g);
  return false;
}

/** A cryptid stays out of sight (it's gone deep into the hills for now). */
export function storyHides(g: Game, cid: string): boolean {
  if (cid === 'sheepsquatch' && since(g, 'sheep_hidden') >= 0 && since(g, 'sheep_hidden') < 28) return true;
  if (towerHides(g, cid)) return true;
  return false;
}

/** Rare-variant odds for this cryptid (collectors hunting the one you sold). */
export function storyRare(g: Game, cid: string): number {
  return st(g, 'sold') === cid ? 0.25 : 1;
}

/** Shipping price multiplier (visitors buying local after a gentle broadcast). */
export function storyPrice(g: Game): number {
  const d = since(g, 'tourists');
  return d >= 0 && d < 28 ? 1.1 : 1;
}

/** Startle and Trust at the start of an encounter, from what the woods remember. */
export function storyEncounter(g: Game, cid: string): { startle: number; trust: number; lines: string[] } {
  let startle = 0, trust = 0;
  const lines: string[] = [];
  const warden = (WARDENS as readonly string[]).includes(cid);
  if (st(g, 'iron') === 'took' && (warden || cid === 'sheepsquatch')) { startle += cid === 'sheepsquatch' ? 25 : 15; lines.push('It has seen floodlights in these woods. It remembers who brought them.'); }
  const pd = since(g, 'poachers');
  if (warden && pd >= 0 && pd < 28) { startle += 10; lines.push('There are snares in these woods now. It is on edge.'); }
  const ew = since(g, 'elder_wary');
  if (cid === 'sasquatch' && ew >= 0 && ew < 28) { startle += 15; lines.push('It remembers the stranger you brought to the hemlocks.'); }
  if (warden && st(g, 'indrid') === 'bargain' && !g.dex[cid].logged) { startle += 20; lines.push('It knows you came the short way.'); }
  if (st(g, 'indrid') === 'refused' && warden) { trust += 5; }
  // Strangers Voss's buyers sent into the woods after the Act II sale.
  const vw = vossWary(g);
  if (vw) { startle += vw; lines.push('Strangers have walked these woods lately. It is watching the edges of the path.'); }
  return { startle, trust, lines };
}

export const MAIN_BEATS: Beat[] = [INDRID_BARGAIN, OMEN_FIRE, OMEN_BUSTER, OMEN_KIDS, OMEN_BEAT, CLARA_BROADCAST, POACHERS];
export const MAIN_LETTERS: StoryLetter[] = [CARVER_LETTER, CARVER_AIRED, BOARD_CUT, BUS_BACK, PRUITT_LETTER, VOSS_LETTER];

/** Overnight bookkeeping for the main story (lines for the morning summary). */
export function mainOvernight(g: Game): string[] {
  const p = g.progress, out: string[] = [];
  if (p.flags.has('inspector_done') && p.days.inspector === undefined) p.days.inspector = g.clock.day;
  // The board meets.
  const left = boardLeft(g);
  if (left !== null && left < 0) {
    if (p.flags.has('funded')) setSt(g, 'board', 'kept');
    else { setSt(g, 'board', 'cut'); p.flags.add('cut_bus'); out.push('The county board met yesterday. There\'s a letter from Pruitt in your mailbox.'); }
  } else if (left !== null && left > 0 && left <= 7) out.push(`The county board meets in ${left} day${left === 1 ? '' : 's'} (Fall 28). Pruitt is waiting on the festival.`);
  // Pruitt fights for the bus.
  if (p.flags.has('cut_bus') && st(g, 'pruitt') === 'memorial' && since(g, 'pruitt_memorial') >= 28) { p.flags.delete('cut_bus'); setSt(g, 'bus', 'restored'); }
  if (p.flags.has('cut_bus') && p.has('grant') && since(g, 'grant_bus') < 0) { p.days.grant_bus = g.clock.day; }
  if (p.flags.has('cut_bus') && since(g, 'grant_bus') >= 14) { p.flags.delete('cut_bus'); setSt(g, 'bus', 'restored'); }
  const om = omenOvernight(g);
  if (om) out.push(om);
  return out;
}
