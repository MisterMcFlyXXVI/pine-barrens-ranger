/**
 * Harlan and the white one:
 *  - The last of Harlan's irons, with fleece still in its jaws (the end of the trap errand):
 *    smash it, or carry it to someone who needs to see it.
 *  - The Sheepsquatch's old wound: Walter's salve, two treatments a few days apart.
 *  - After he's home: Harlan meets the Sheepsquatch on the ridge (it decides).
 *  - The town meeting, when the truth about the chain gets out.
 *  - Harlan's apology round: you choose who he goes to first.
 */
import type { Game } from './game';
import type { Beat } from './storyBeats';
import { ask, give, say, since } from './storyBeats';
import { conduct, past, regard, setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend } from './friends';
import { REASON_OF } from '../data/backstory';
import { sfx } from '../audio/sfx';

const h = (hh: number, mm = 0) => hh * 60 + mm;

/* ================================================================== */
/* The last irons                                                      */
/* ================================================================== */

/** The final trap on the west trail (bonds.ts hands over here). `finish` completes the Warden errand. */
export function lastIrons(g: Game, finish: () => void): void {
  ask(g, [
    'The last trap is different. Its jaws are closed, rusted solid, and caught in the teeth is a hank of white fleece gone yellow with sulfur. There\'s old blood on the chain, dried black.',
    'This is the one. Page 6: "It stepped in the irons. I heard it from the cabin."',
  ], [
    { label: 'Smash it apart, here, where it happened.', fn: () => {
      setSt(g, 'irons', 'smashed'); conduct(g, 'freed', 2);
      say(g, ['You take the pickaxe to it until the jaws split and the chain parts link from link. You bury the pieces under the hemlock roots and pull the fleece free and let the wind have it.', 'Far off, in the direction of the springs, something answers: a long, low sound like a train a long way away. Not a scream. Not this time.']);
      g.afterOverlays(finish);
    } },
    { label: 'Pry it loose and carry it home.', fn: () => {
      setSt(g, 'irons', 'carried');
      say(g, ['It takes both hands and all your weight to work the chain off the root. The whole rusted thing goes in your pack, fleece and all. It weighs more than it should.', 'Someone needs to see this. You\'re not sure yet who.']);
      g.afterOverlays(() => { give(g, 'rusted_irons'); finish(); });
    } },
  ]);
}

/** Show the irons to someone: Nora before he's home, Harlan after. True if it handled the gift. */
export function showIrons(g: Game, id: string): boolean {
  if (!g.keepsake('rusted_irons') || st(g, 'irons_shown')) return false;
  if (id === 'agnes' && !g.progress.flags.has('finale')) {
    ask(g, ['You set the rusted trap on Nora\'s desk at the Historical Society. The fleece is still in its jaws.', 'Nora looks at it for a long time without touching it.'], [
      { label: '"Harlan did this. You should know what he did."', fn: () => {
        setSt(g, 'irons_shown', 'agnes'); removeIrons(g);
        say(g, ['NORA: "I knew." Very quietly. "Of course I knew. Caleb told me about the chain the night of the storm. I just never had to look at it."', 'She takes the trap in both hands, the way she\'d take a specimen, and puts it in a drawer in the Archive with Harlan\'s badge. NORA: "When he comes home, he and I will look at it together. Thank you for not letting me pretend."']);
      } },
      { label: '"I didn\'t know who else to give it to."', fn: () => {
        setSt(g, 'irons_shown', 'agnes'); removeIrons(g); befriend(g, 'agnes', 40);
        say(g, ['NORA: "No. No, I don\'t suppose there is anyone else." She lays a hand on the rusted jaws. "He was so frightened for the town. Frightened people pick up the nearest tool. This was the nearest tool."', 'NORA: "I\'ll keep it. Someday someone will need to see it. Maybe him."']);
      } },
    ]);
    return true;
  }
  if (id === 'vance' && g.progress.flags.has('finale')) {
    setSt(g, 'irons_shown', 'elias'); removeIrons(g);
    say(g, ['You set the rusted trap down in front of Harlan. He goes gray.', 'HARLAN: "...Where." You tell him. The west trail. The hemlock root. The fleece.', 'He doesn\'t say anything for a long time. Then he picks it up, all of it, fleece and blood and rust, and carries it to Caleb\'s forge himself. He works the bellows until the whole thing runs.', 'HARLAN, after, with the slag cooling: "Should\'ve been me who found it. Thank you for making me finish it." He hands you a little iron disc from the slag, still warm. Stamped on it, crooked: SORRY.']);
    return true;
  }
  return false;
}

function removeIrons(g: Game): void { if (!g.inv.remove('rusted_irons', 1)) g.storage.remove('rusted_irons', 1); }

remember(
  { key: 'irons', value: 'smashed', log: { title: '*The Last Irons', text: 'Found the trap that caught the white one. Fleece still in the jaws. I smashed it and buried it under the hemlock where it happened. Something answered from the springs. Not a scream, this time.' } },
  { key: 'irons', value: 'carried', log: { title: '*The Last Irons', text: 'Found the trap that caught the white one, with its fleece still in the jaws. I carried it home. It\'s heavier than it should be. Somebody needs to see it.' } },
  { key: 'irons_shown', value: 'agnes', npc: 'agnes', line: 'I opened the drawer this morning. Just to look. Then I closed it. That\'s progress, I think.' },
  { key: 'irons_shown', value: 'elias', npc: 'gideon', line: 'Harlan came to the forge and melted his own trap down. Worked the bellows himself. Didn\'t say a word. Neither did I. Best conversation we\'ve had in four years.' },
);

/* ================================================================== */
/* The old wound                                                       */
/* ================================================================== */

const WALTER_SALVE: Beat = {
  id: 'walter_salve', cast: ['walter'], map: ['RADIO_RIDGE_AND_CROSSROADS', 'PINE_HOLLOW_TOWN'],
  when: (t) => t.minutes >= h(8) && t.minutes < h(17),
  req: (g) => g.dex.sheepsquatch.logged && !st(g, 'sheep'),
  run: (g) => {
    give(g, 'knit_salve', 2);
    say(g, [
      'OPA WALTER: "You have been near the white one. I can smell the sulfur on your coat." He sits down on the nearest thing that will hold him. "Tell me. Does it still favour the back leg?"',
      'You tell him. The limp. The scar that never quite closes.',
      'OPA WALTER: "Iron wounds. They remember the iron." He rummages in his satchel and presses two little tins into your hand. "Comfrey and bee balm, and a little something I will not name. For old wounds that will not close. Hold it when you are near, if it lets you near. Twice, a few days apart."',
      '(You received 2 Bone-Knit Salve. Walter sells more on his herb days.)',
    ]);
  },
};

const SHEEP_LEG: Beat = {
  id: 'sheep_leg', map: null, urgent: true, repeat: true,
  req: (g) => g.progress.days.sheep_met === g.clock.day && st(g, 'sheep') !== 'healed' && st(g, 'sheep') !== 'wild'
    && g.progress.days.sheep_salve !== g.clock.day && g.inv.count('knit_salve') > 0,
  run: (g) => {
    const first = st(g, 'sheep') !== 'once';
    if (!first && since(g, 'sheep_salve') < 3) return;
    ask(g, [
      first ? 'It lingers after the camcorder clicks off, which it has never done before. In the low light you can see the back leg: the old scar has split again, weeping, the fleece around it matted dark.'
        : 'It lingers again. It turns, deliberately, so the hurt leg faces you. The wound is smaller than last time. Not closed.',
      'You have Walter\'s salve in your pack.',
    ], [
      { label: first ? 'Kneel down slowly and treat it.' : 'Treat it again.', fn: () => {
        g.inv.remove('knit_salve', 1);
        g.progress.days.sheep_salve = g.clock.day;
        if (first) {
          setSt(g, 'sheep', 'once');
          say(g, ['You kneel. You don\'t look it in the eye. You uncap the tin and work the salve into the fleece around the wound, slow, the way you\'d gentle a frightened horse.', 'It shudders the whole length of its body. It doesn\'t move away. When you\'re done it breathes out, long and hot, sulfur and moss, and walks off into the trees.', '(Once more, in a few days, and it should close.)']);
        } else {
          setSt(g, 'sheep', 'healed'); conduct(g, 'healed');
          say(g, ['The second time it lowers itself onto the moss before you\'re even close, and waits.', 'When you\'re done, it gets up, and puts its full weight on the back leg for the first time you\'ve ever seen. It stands there a moment, testing. Then it turns its great horned head and touches its nose to your shoulder, once, and goes.', '(The white one\'s old wound has closed.)']);
        }
      } },
      { label: 'Let it be. Some things heal on their own.', fn: () => {
        setSt(g, 'sheep', 'wild');
        say(g, ['You leave the tin in your pocket. It\'s a wild thing. It has gotten this far without you.', 'It watches you a while longer, and then it limps away into the trees, slow and sure.']);
      } },
    ]);
  },
};

remember(
  { key: 'sheep', value: 'healed', npc: 'walter', line: 'Artie says the white one is walking without a limp. Comfrey and bee balm. And the third thing. I still will not tell you.' },
  { key: 'sheep', value: 'healed', npc: 'clara', line: 'The listeners who call in about the white one say it\'s walking straight now. Nobody knows why. I know why.' },
  { key: 'sheep', value: 'healed', log: { title: 'The Old Wound', text: 'Treated the white one\'s leg twice with Walter\'s salve. The second time it lay down and waited for me. Then it walked away on four good legs. I sat in the moss for an hour after.' } },
  { key: 'sheep', value: 'wild', log: { title: 'The Old Wound', text: 'The white one showed me its wound. I had the salve and I didn\'t use it. It\'s a wild thing. I hope I was right. I don\'t know if I was right.' } },
);

/* ================================================================== */
/* After he's home: the ridge, the meeting, the apologies              */
/* ================================================================== */

const finaleSince = (g: Game) => since(g, 'finale');

const ELIAS_SHEEP: Beat = {
  id: 'elias_sheep', cast: ['vance'], map: 'RADIO_RIDGE_AND_CROSSROADS', near: [20, 10, 7], repeat: true,
  when: (t) => t.weekday === 'Thu' && !t.wet && t.minutes >= h(18) && t.minutes < h(23),
  req: (g) => g.progress.flags.has('finale') && st(g, 'elias_sheep') !== 'came' && g.progress.days.elias_sheep !== g.clock.day,
  run: (g) => {
    g.progress.days.elias_sheep = g.clock.day;
    const tries = Number(st(g, 'elias_sheep_tries') ?? '0') + 1;
    setSt(g, 'elias_sheep_tries', String(tries));
    const trusts = st(g, 'sheep') === 'healed' || st(g, 'irons') === 'smashed' || st(g, 'irons_shown') === 'elias' || regard(g) === 'kind' || g.progress.flags.has('bond_sheepsquatch');
    const intro = [
      'Harlan is sitting on the step of the old warden cabin with a pan of mineral salt on his knees. He doesn\'t look surprised to see you.',
      'HARLAN: "Thursdays I bring it supper. Three years it won\'t come closer than the treeline. Stay. Maybe with you here..."',
      'You sit. The light goes. Something big moves at the edge of the spruce.',
    ];
    if (trusts || tries >= 4) {
      setSt(g, 'elias_sheep', 'came'); sfx.trustChime();
      say(g, [...intro,
        st(g, 'sheep') === 'healed' ? 'It comes out of the trees walking easy, no limp at all. It looks at you first. Then it looks at Harlan.' : 'It comes out of the trees, slow. It looks at you first. Then it looks at Harlan.',
        'Harlan doesn\'t move. Doesn\'t breathe. He just holds the pan out in hands that are shaking so hard the salt jumps.',
        'It takes a long time. Then it lowers its great horned head and eats out of the pan he\'s holding, and when it\'s done it breathes once, warm, against his knuckles.',
        'HARLAN, when it\'s gone, not wiping his face: "...Danny\'d have liked to see that." Then, after a while: "Thank you. For whatever you did to make it trust you enough to trust me."',
      ]);
    } else {
      say(g, [...intro, 'It stands at the treeline a long time. It looks at you. It looks at Harlan. It doesn\'t come.', 'HARLAN: "That\'s all right. That\'s fair." He sets the pan down on the step. "Next Thursday, then." He sounds like a man who has said that a hundred times. (It doesn\'t trust you enough yet to trust him. Gentler meetings, a closed wound, or what\'s left of the irons might change its mind.)']);
    }
  },
};

remember(
  { key: 'elias_sheep', value: 'came', npc: 'agnes', line: 'He came home Thursday night and sat in the kitchen with his hands in his lap like they belonged to somebody else. "It ate from my hands, Nori." That\'s all he said. That\'s all he needed to say.' },
  { key: 'elias_sheep', value: 'came', npc: 'vance', line: 'Thursday it ate out of the pan again. I don\'t deserve it. I go anyway.' },
  { key: 'elias_sheep', value: 'came', log: { title: 'Thursday Supper', text: 'Sat with Harlan on the warden cabin step until the white one came out of the spruce and ate from his hands. He shook the whole time. So did I.' } },
);

/* ---------------- The town meeting ---------------- */

const MEETING: Beat = {
  id: 'meeting', cast: ['vance', 'agnes', 'gideon', 'mabel', 'barnaby'], map: 'DINER_INT',
  when: (t) => t.minutes >= h(18) && t.minutes < h(21, 30),
  req: (g) => g.progress.flags.has('finale') && finaleSince(g) >= 3 && !(since(g, 'elias_ridge') >= 0 && since(g, 'elias_ridge') < 28) && !(g.progress.flags.has('elias_hum') && !g.progress.flags.has('elias_choir')),
  run: (g) => {
    const p = past(g);
    const mine = p && REASON_OF[p] === 'mistakes';
    ask(g, [
      'The diner is fuller than you\'ve ever seen it on a weeknight. Nobody\'s eating. Somebody has pinned the Gazette to the corkboard: RANGER VANCE ADMITS TO TRAPPING "SHEEPSQUATCH" IN \'78 STORM.',
      'CALEB, standing, not loud: "You lied to my face for those irons. You put a living thing in a chain. And now you walk back in here like it\'s Sunday."',
      'IDA: "Caleb." CALEB: "No. Somebody\'s got to say it." Harlan sits very still at the counter and doesn\'t argue. Then the whole room turns, the way rooms do, and looks at you.',
    ], [
      { label: 'Stand up for him.', fn: () => meeting(g, 'for') },
      ...(mine ? [{ label: 'Tell them what you did, too. Then stand up for him.', fn: () => meeting(g, 'confess') }] : []),
      { label: 'Say he has to earn it back.', fn: () => meeting(g, 'earn') },
      { label: 'Say nothing. It\'s the town\'s to decide.', fn: () => meeting(g, 'quiet') },
    ]);
  },
};

function meeting(g: Game, how: string): void {
  setSt(g, 'meeting', how);
  g.progress.days.meeting = g.clock.day;
  const p = past(g);
  const said: Record<string, string> = {
    crash: 'I hit a man on a bicycle because I looked at my phone. He doesn\'t walk right anymore.',
    theft: 'I stole from the people I worked for. My name was in the paper.',
    gambling: 'I gambled away my family\'s house. They don\'t call.',
  };
  const lines: Record<string, string[]> = {
    for: ['You stand up. You talk about the bait instead of iron. About a man who sat on a cabin step every Thursday for three years with a pan of salt. About who in this room hasn\'t done something they\'re ashamed of.', 'Nobody answers. Then Artie stands up next to you. Then Esther. Then Ida, wiping her hands on her apron. Caleb is the last one sitting. Then he isn\'t.', 'CALEB, gruff: "Station clock\'s been wrong since \'79. Man who walked track thirty-four years ought to be able to fix a clock." It isn\'t forgiveness. It\'s a job. Up here, that\'s the same thing.', '(Harlan keeps the station clock now. Caleb will take longest to come round.)'],
    confess: ['You stand up. Your mouth is dry. You tell them. ' + (p ? said[p] ?? '' : '') + ' You tell them you came up a mountain to be somebody else.', 'The diner is so quiet you can hear the coffee maker tick. Then Artie, very gently: "We know, ranger. Some of us knew. We like the somebody else."', 'CALEB looks at you for a long moment, then at Harlan. "...Hell." He sits down. "Station clock\'s been wrong since \'79. Fix it, Vance. Then we\'ll talk." He doesn\'t look at you, but he leaves his hand on your shoulder for a second on the way out.', '(Harlan keeps the station clock now. The town knows your story too, and nobody left.)'],
    earn: ['You stand up. You say what you believe: that a thing like that doesn\'t get forgiven by a vote. It gets worked off, one Thursday at a time.', 'HARLAN, before anybody can argue: "The ranger\'s right." He stands, picks up his coat. "I\'ll go back up to the warden cabin a while. Through the winter. Come down Sundays, if you\'ll have me. Earn it."', 'Nora makes a sound like she\'s been hit. But she doesn\'t stop him. Later, outside, she finds you. NORA: "That was hard. It was also right. I hate that it was right."', '(Harlan goes back up to the warden cabin for a season, and comes down on Sundays.)'],
    quiet: ['You don\'t say anything. It\'s their town. It was theirs long before it was yours.', 'They argue for an hour. Ida cries. Esther tells a story about Earl that has nothing to do with anything and somehow settles it. In the end it\'s a show of hands: every one but Caleb\'s.', 'CALEB, at the door: "I don\'t have to like it." Harlan stays. The station clock is his now. Caleb walks the long way round the station for a month.', '(Harlan keeps the station clock now. Caleb will take a long time to come round.)'],
  };
  if (how === 'confess') { conduct(g, 'refused'); befriend(g, 'gideon', 40); befriend(g, 'barnaby', 40); }
  if (how === 'earn') g.progress.days.elias_ridge = g.clock.day;
  say(g, lines[how]);
}

remember(
  { key: 'meeting', value: 'for', npc: 'barnaby', line: 'Harlan got the station clock running Tuesday. First time it\'s been right since \'79. I keep checking it. It keeps being right.' },
  { key: 'meeting', value: 'confess', npc: 'mabel', line: 'Hon. What you said at the meeting. Coffee\'s on the house this month. Don\'t argue. I\'m bigger than you.' },
  { key: 'meeting', value: 'earn', npc: 'agnes', line: 'He comes down every Sunday. He brings me wildflowers from the bald, like we were children. I\'ll make it through the winter. So will he.' },
  { key: 'meeting', value: 'quiet', npc: 'ruth', line: 'That was a hard meeting. You did right letting the town have it. A town\'s got to argue itself into things. Earl always said so.' },
  { key: 'meeting', value: 'for', log: { title: 'The Meeting', text: 'The town found out about the chain. Caleb stood up and said it out loud. I stood up for Harlan. One by one, so did everybody. He fixes the station clock now.' } },
  { key: 'meeting', value: 'confess', log: { title: 'The Meeting', text: 'At the town meeting about Harlan, I told them what I did. Out loud. In the diner. Artie said, "We like the somebody else." I had to go outside for a while after.' } },
  { key: 'meeting', value: 'earn', log: { title: 'The Meeting', text: 'At the meeting I said Harlan had to earn it. He agreed. He\'s gone back up to the warden cabin for the winter, Sundays down. Nora says it was right. She says she hates that it was right.' } },
  { key: 'meeting', value: 'quiet', log: { title: 'The Meeting', text: 'I kept quiet at the meeting about Harlan and let the town decide. Every hand but Caleb\'s. Some things aren\'t mine to say.' } },
);

/** Harlan's season on the ridge, if you said he had to earn it (npcs.ts asks). */
export function eliasOnRidge(day: number, since: number | undefined): boolean {
  return since !== undefined && day - since < 28;
}

/* ---------------- The apology round ---------------- */

const APOLOGY: Beat = {
  id: 'apology', cast: ['vance'], map: 'PINE_HOLLOW_TOWN',
  when: (t) => t.minutes >= h(9) && t.minutes < h(17),
  req: (g) => !!st(g, 'meeting') && since(g, 'meeting') >= 1,
  run: (g) => ask(g, [
    'Harlan falls into step beside you on Main Street, hands deep in his coat pockets.',
    'HARLAN: "Nora says I owe apologies. She made a list. It\'s long." He takes it out: Nora\'s copperplate, both sides. "I don\'t know where to start. You know these people better than I do now. Who first?"',
  ], [
    { label: 'Caleb. You lied to him.', fn: () => apology(g, 'gideon') },
    { label: 'Ida. She fed you for a year.', fn: () => apology(g, 'mabel') },
    { label: 'Esther. She carried your supper up the ridge.', fn: () => apology(g, 'ruth') },
    { label: 'Walter. Danny traded places with him.', fn: () => apology(g, 'walter') },
  ]),
};

function apology(g: Game, who: 'gideon' | 'mabel' | 'ruth' | 'walter'): void {
  setSt(g, 'apology_first', who);
  g.progress.days.apology = g.clock.day;
  befriend(g, who, 40);
  const lines: Record<typeof who, string[]> = {
    gideon: ['You walk him to the anvil. Caleb doesn\'t stop hammering. Harlan stands there through forty strokes.', 'HARLAN: "I lied to you for the irons, Cale. You made those traps for wolves that haven\'t been in these hills in a hundred years, and I used them on that animal, and I lied to you to get them."', 'Caleb puts down the hammer. CALEB: "Took you four years." A long pause. "Pass me the tongs." Harlan passes him the tongs. They work until dark without another word. Nora says that\'s Caleb\'s way of saying the whole thing.'],
    mabel: ['Ida sees him through the diner window and comes out with the coffee pot still in her hand.', 'HARLAN: "Ida, I --" IDA: "You ate my plates off your porch for a year and never once brought one back." She hands him the pot. "Wash that. And every one of them. They\'re in a box in the back. I kept them."', 'He washes plates for three hours. She feeds him twice. Nobody says sorry out loud. Everybody understands it was said.'],
    ruth: ['Esther is on her porch shelling beans. She sees Harlan and goes on shelling.', 'ESTHER: "Three years of suppers up that ridge, Harlan Vance. My knees will never forgive you." HARLAN: "I know." ESTHER: "Earl would have gone up and dragged you down by the ear." HARLAN: "I know." ESTHER: "...Sit. Shell." He sits and shells. She lets her shoulder lean against his. Two old people, a long way from young.'],
    walter: ['You find Walter at the foot of the mine road, looking up the hill. Harlan stops beside him.', 'HARLAN: "Walter. I never once said it, all these years. It wasn\'t your fault. Danny would trade with you a hundred times. He\'d be glad it was you who walked out."', 'Walter doesn\'t answer for a long time. Then he takes off his alpine hat, and Harlan takes off his cap, and the two of them stand there bareheaded looking up at the lamp house until the sun is down.'],
  };
  say(g, [...lines[who], who !== 'gideon' ? '(Harlan works through the rest of Nora\'s list over the next weeks. Caleb\'s name is last. Caleb makes him wait.)' : '(Harlan works through the rest of Nora\'s list over the next weeks.)']);
}

remember(
  { key: 'apology_first', value: 'gideon', npc: 'gideon', line: 'Vance came to the anvil first. Before his own sister. That\'s the part I keep thinking about.' },
  { key: 'apology_first', value: 'mabel', npc: 'gideon', line: 'Vance has been to everybody but me. Fine. Let him wait. I waited four years.' },
  { key: 'apology_first', value: 'ruth', npc: 'gideon', line: 'Vance has been to everybody but me. Fine. Let him wait. I waited four years.' },
  { key: 'apology_first', value: 'walter', npc: 'gideon', line: 'Vance went to Walter first. ...That was the right one. I\'ll tell him so. Eventually.' },
  { key: 'apology_first', value: 'mabel', npc: 'mabel', line: 'Every one of those plates, washed and dried and put away. That man owes me nothing anymore. Don\'t tell him.' },
  { key: 'apology_first', value: 'ruth', npc: 'ruth', line: 'Harlan shells beans with me Tuesdays now. He\'s terrible at it. Don\'t tell him.' },
  { key: 'apology_first', value: 'walter', npc: 'walter', line: 'Forty-four years I waited for him to say it. It was worth the wait. It was not worth the forty-four years.' },
);

export const ELIAS_BEATS: Beat[] = [SHEEP_LEG, WALTER_SALVE, ELIAS_SHEEP, MEETING, APOLOGY];
