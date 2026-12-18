/**
 * Small dilemmas in town, each with an echo:
 *  - You've heard the voice on the porch radio. Tell Nora, or spare her the hope?
 *  - Esther has been carrying suppers up the ridge for three years. Tell Nora?
 *  - Milo has been sneaking extra copper up the ridge, and Caleb's stock is short.
 *  - The kids want to come along on a survey.
 *  - Walter's check 312 is still on the lamp-house board: carry it down, or wait for him.
 */
import type { Game } from './game';
import type { Beat, StoryLetter } from './storyBeats';
import { ask, give, say, since } from './storyBeats';
import { setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend, friendState } from './friends';
import { POINTS_PER_HEART } from '../data/friends';

const h = (hh: number, mm = 0) => hh * 60 + mm;
const hearts = (g: Game, id: Parameters<typeof friendState>[1]) => friendState(g, id).pts / POINTS_PER_HEART;
const DAY = (t: { minutes: number }) => t.minutes >= h(9) && t.minutes < h(17);

/* ---------------- The voice on the radio ---------------- */

const AGNES_VOICE: Beat = {
  id: 'agnes_voice', cast: ['agnes'], map: ['MUSEUM_INT', 'PINE_HOLLOW_TOWN'], when: DAY,
  req: (g) => g.progress.days.heard_voice !== undefined && since(g, 'heard_voice') >= 1 && !st(g, 'agnes_told') && (g.progress.flags.has('finale') || !g.progress.flags.has('ridge_map')),
  run: (g) => {
    // After the finale, Harlan is home: the beat becomes the quiet accounting of what you never told her.
    if (g.progress.flags.has('finale')) {
      ask(g, [
        'Nora is winding the museum clock. She does not turn around.',
        'NORA: "Harlan told me you heard him on the radio, dear. All those weeks, and you never said a word to me. I have decided not to be cross about it." She turns. "I would have wanted to know. But I know why you didn\'t. Come have tea sometime."',
      ], [
        { label: 'Tell her you\'re sorry for keeping it.', fn: () => {
          setSt(g, 'agnes_told', 'missed');
          say(g, ['NORA: "Sorry? For sparing me a winter of hope? No, dear. You carry things quietly. I know the kind."']);
        } },
        { label: 'Tell her you were afraid of being wrong.', fn: () => {
          setSt(g, 'agnes_told', 'missed');
          say(g, ['NORA: "So was I. Every night. But I\'d rather be wrong out loud than kept in the dark." She pats your arm. "You know better now."']);
        } },
      ]);
      return;
    }
    ask(g, [
    'Nora is straightening a placard that is already straight. She looks up when you come in, and something in your face makes her stop.',
    'NORA: "You look like you\'ve been up half the night, dear. The radio?" A careful pause. "Amara thinks she hears things on it, some nights. I tell her it\'s the Quiet Zone playing tricks."',
    'You\'ve heard it too. A man\'s voice, under the static, counting trains. Asking about the garden. You know whose garden.',
  ], [
    { label: 'Tell her what you heard.', fn: () => {
      setSt(g, 'agnes_told', 'told'); befriend(g, 'agnes', 40);
      say(g, ['You tell her. The trains. "Is the garden still..." The hymn.', 'Nora sits down very slowly on the edge of the display case, which she has told a hundred schoolchildren never to do.', 'NORA: "The 6:40 out of Cass. He used to count it. Every night. On the porch." Her hands are shaking. "He\'s alive. Isn\'t he. He\'s alive and he\'s up there and he won\'t..." She stops. She stands up. She straightens the placard. NORA: "Thank you for telling me. I would rather hurt than not know. I always would."']);
    } },
    { label: 'Say nothing. Don\'t give her a hope you can\'t prove.', fn: () => {
      setSt(g, 'agnes_told', 'kept');
      say(g, ['You say it\'s probably the Quiet Zone. Static plays tricks.', 'NORA: "Yes." She looks at you a moment too long. "Yes, I expect it does." She goes back to her placards. You can feel her not asking.']);
    } },
  ]);
  },
};

/** A line for the decode scene at the festival, by what you told Nora. */
export function decodeEcho(g: Game): string[] {
  const t = st(g, 'agnes_told');
  if (t === 'told') return ['NORA, to you, quietly: "You told me first. Before any of them. Before I was ready. I\'ll never forget that."'];
  if (t === 'kept') return ['NORA, to you, quietly: "You heard him too, didn\'t you. On your porch." You nod. She closes her eyes. "I understand. I\'d have been afraid to say it too."'];
  return [];
}

remember(
  { key: 'agnes_told', value: 'told', npc: 'agnes', line: 'I sit up with the radio now, most nights. I don\'t key the mic. I just listen. He counts the trains. I count with him.' },
  { key: 'agnes_told', value: 'told', log: { title: '*The Voice', text: 'Told Nora about the voice on the radio. She sat down on a display case. "I would rather hurt than not know." I think about that a lot.' } },
  { key: 'agnes_told', value: 'kept', log: { title: '*The Voice', text: 'I didn\'t tell Nora about the voice. I told myself it was kindness. I think she knows I heard it.' } },
  { key: 'agnes_told', value: 'missed', npc: 'agnes', line: 'Harlan tells me you heard him too, dear. I wish you\'d told me. I\'d have liked the company.' },
  { key: 'agnes_told', value: 'missed', log: { title: '*The Voice', text: 'Nora found out after the finale that I heard Harlan on the radio before anyone knew. She wasn\'t angry. She said she would have liked the company.' } },
);

/* ---------------- Esther's suppers ---------------- */

const RUTH_RIDGE: Beat = {
  id: 'ruth_ridge', cast: ['ruth'], map: 'RADIO_RIDGE_AND_CROSSROADS',
  when: (t) => t.minutes >= h(6) && t.minutes < h(10),
  req: (g) => g.progress.act >= 3 && !g.progress.flags.has('finale'),
  run: (g) => ask(g, [
    'Esther Haddix is coming down the ridge trail in the early light with an empty covered basket over her arm. She sees you and stops dead.',
    'ESTHER: "Well. Shoot." She sits down on a rock to catch her breath. "I suppose you\'d have worked it out sooner or later. You\'re sharp."',
    'ESTHER: "Three years. Every other morning. Supper on the stump below the warden cabin, and the basket\'s empty the next time. He made me swear on Earl\'s grave I wouldn\'t tell Nora. He said she\'d come up, and he couldn\'t bear to be seen." She twists her ring. "And I promised. God help me, I promised."',
  ], [
    { label: '"Nora deserves to know. I\'ll tell her."', fn: () => {
      setSt(g, 'ruth_secret', 'told');
      say(g, ['ESTHER: "...Yes. She does." She doesn\'t argue. She just looks old, suddenly.', 'You tell Nora that afternoon. She doesn\'t say anything for a long time. Then she walks the length of Main Street to Esther\'s porch, and the two of them sit there until dark, and when Nora walks home she\'s carrying the empty basket. The next morning, she fills it herself.']);
    } },
    { label: '"It\'s your promise to keep. I won\'t say anything."', fn: () => {
      setSt(g, 'ruth_secret', 'kept'); befriend(g, 'ruth', 40);
      say(g, ['ESTHER: "Thank you, honey." She pats your hand. "Earl always said a promise to a fool is still a promise. Harlan is the biggest fool I know." She gets up, slow, and heads down toward town with her empty basket.']);
    } },
    { label: '"You should tell her yourself. Today."', fn: () => {
      setSt(g, 'ruth_secret', 'ruth'); befriend(g, 'ruth', 20); befriend(g, 'agnes', 20);
      say(g, ['ESTHER: "...Today." She looks down the mountain toward town for a long time. "Today. All right. You come with me, though. I\'m not doing it alone."', 'You walk her to the Historical Society. You wait on the steps. It takes an hour. When Esther comes out, her eyes are red and she\'s holding Nora\'s arm, and Nora is holding hers.']);
    } },
  ]),
};

remember(
  { key: 'ruth_secret', value: 'told', npc: 'agnes', line: 'Esther and I take the basket up together now. Turn and turn about. My knees are worse than hers. Don\'t tell her I said so.' },
  { key: 'ruth_secret', value: 'ruth', npc: 'ruth', line: 'I told her. Best thing I ever did and the hardest. Nora and I go up the ridge together now, Tuesdays. Thank you for walking me.' },
  { key: 'ruth_secret', value: 'kept', npc: 'ruth', line: 'Basket\'s empty again this morning. He\'s eating better. Our secret, honey.' },
);

/* ---------------- Milo's copper ---------------- */

const TOBY_WIRE: Beat = {
  id: 'toby_wire', cast: ['gideon'], map: ['STORE_INT', 'PINE_HOLLOW_TOWN'], when: DAY,
  req: (g) => g.progress.flags.has('heart_toby1') && g.progress.act >= 2 && !g.progress.flags.has('finale'),
  run: (g) => ask(g, [
    'CALEB catches your sleeve. He keeps his voice down. "Copper stock\'s short. Thirty feet a month, regular as rain, for a year. That\'s not a mistake in the count."',
    'CALEB: "You\'ve been up by the ridge trailhead. You\'ve seen the stump. Is it the boy?" He doesn\'t say Milo\'s name. He doesn\'t have to.',
    'You\'ve seen Milo at the stump. Leaving more than was ordered. A second coil, tucked under the first. Whoever\'s up there, Milo decided they needed it.',
  ], [
    { label: 'Tell the truth: it\'s Milo, and he\'s sending extra.', fn: () => {
      setSt(g, 'toby_wire', 'truth');
      say(g, ['Caleb nods slowly. He doesn\'t look angry. He looks tired.', 'That evening you see the two of them on the store porch, Milo looking at his boots, Caleb talking low. Then Caleb puts a hand on the back of Milo\'s neck, rough and quick, and goes in. Milo is grinning when he sees you. MILO: "He\'s docking my pay. And he\'s going to teach me to solder. Both at once. Is that good? I think that\'s good."']);
    } },
    { label: 'Cover for him: say you don\'t know.', fn: () => {
      setSt(g, 'toby_wire', 'covered'); befriend(g, 'toby', 40);
      say(g, ['CALEB: "Hm." He studies you like a piece of iron he isn\'t sure of. "Fine." He goes back to his counter.', 'He doesn\'t believe you. You both know it. But the next month, you notice, he orders thirty extra feet of copper and doesn\'t say why.']);
    } },
    { label: 'Tell Milo he needs to come clean himself.', fn: () => {
      setSt(g, 'toby_wire', 'toby'); befriend(g, 'toby', 20); befriend(g, 'gideon', 20);
      say(g, ['You tell Caleb you\'ll find out. Then you find Milo and tell him Caleb knows the count is short.', 'MILO goes white. Then he squares his shoulders, the way he must have seen Caleb do a thousand times, and walks back into the store.', 'Through the window you see him talking fast and Caleb listening. When Milo comes out he looks ten feet tall. MILO: "He said, \'Next time, ask.\' That\'s all. And then he said, \'Good instinct.\' CALEB said that. About ME."']);
    } },
  ]),
};

remember(
  { key: 'toby_wire', value: 'truth', npc: 'toby', line: 'I can solder now! Badly. Caleb says badly is how everyone starts. Then he made me redo it nine times.' },
  { key: 'toby_wire', value: 'covered', npc: 'gideon', line: 'Ordered extra copper this month. Somebody up the ridge needs it, apparently. Don\'t look at me like that.' },
  { key: 'toby_wire', value: 'toby', npc: 'gideon', line: 'Boy came to me straight about the copper. Took guts. More than I had at his age. Don\'t tell him.' },
  { key: 'toby_wire', value: 'covered', flag: 'finale', npc: 'vance', line: 'Somebody kept sending me extra copper. Every month. I always wondered who to thank.' },
);

/* ---------------- The kids want to come along ---------------- */

const KIDS_SURVEY: Beat = {
  id: 'kids_survey', cast: ['pippa', 'sam'], map: ['PINE_HOLLOW_TOWN', 'CABIN_YARD'],
  when: (t) => !t.wet && t.minutes >= h(15) && t.minutes < h(18, 30),
  req: (g) => Math.max(hearts(g, 'pippa'), hearts(g, 'sam')) >= 2 && !g.progress.flags.has('heart_kids2'),
  run: (g) => ask(g, [
    'WREN plants herself in front of you, Leo half a step behind her. WREN: "The Junior Cryptid Club formally requests to accompany the ranger on an official survey. For science."',
    'LEO: "A night one. With the big stuff." WREN: "Leo." LEO: "...Or a day one. Day is also good."',
    'They wait. Wren is holding her breath. You know exactly what they\'ll do if you say no. You did it too, at their age.',
  ], [
    { label: 'A day survey, Saturday. Safe and proper.', fn: () => {
      setSt(g, 'kids', 'day'); kidsDone(g);
      say(g, ['Saturday you take them up Pine Trail with a lunch and a rule book. You teach them to read prints, to sit still, to never run. They find a Jackalope scrape on their own and are insufferable about it for the whole walk home.', 'WREN, at the bottom of the trail, very solemnly: "This was the best day of the Club\'s entire history." LEO: "The Club is eight months old." WREN: "And THIS was the best day."', '(Wren and Leo are very, very grateful. They won\'t need to sneak off to the sawmill now.)']);
    } },
    { label: 'A night survey. With you, with rules.', fn: () => {
      setSt(g, 'kids', 'night'); kidsDone(g);
      say(g, ['You clear it with Esther first. ESTHER: "If anything happens to them I will haunt you before I die." Fair.', 'At dusk you take them into the Old Growth with a dim lantern and three rules: stay close, no running, hold your breath when you\'re told. At the edge of the sawmill clearing, two red eyes open in the dark, high up, very big.', 'You feel two small hands grab your coat. Nobody runs. Nobody screams. You all hold your breath together, the way you practiced, until the eyes close and something heavy moves off into the hemlocks.', 'LEO, on the walk home, very quietly: "I wasn\'t scared." WREN: "You were." LEO: "I was a little scared." You: "Me too." They both look up at you like you\'ve handed them the moon.', '(Wren and Leo are very, very grateful. Esther is merely relieved.)']);
    } },
    { label: '"Not yet. When you\'re older."', fn: () => {
      setSt(g, 'kids', 'no');
      say(g, ['WREN: "Fine." It is very much not fine. LEO: "Fine." He looks at Wren. Wren looks at the Old Growth.', 'You have a feeling you\'ll be hearing a distress whistle sooner or later.']);
    } },
  ]),
};

function kidsDone(g: Game): void {
  g.progress.flags.add('heart_kids2');
  befriend(g, 'pippa', 60); befriend(g, 'sam', 60);
}

remember(
  { key: 'kids', value: 'night', npc: 'ruth', line: 'You took those two into the woods at NIGHT. They haven\'t stopped talking about it. Not for one minute. Thank you. I\'m furious.' },
  { key: 'kids', value: 'day', npc: 'pippa', line: 'Rule six: the ranger knows the best lunch spots. I added it this morning.' },
  { key: 'kids', value: 'night', log: { title: '*Night Survey', text: 'Took Wren and Leo into the Old Growth after dark. Red eyes at the sawmill. Nobody ran. Two small hands on my coat the whole time. Best night I\'ve had in years.' } },
);

/* ---------------- Check 312 ---------------- */

const CHECK_312: Beat = {
  id: 'check312', map: 'LAMP_HOUSE',
  req: (g) => g.progress.flags.has('mine_open') && !st(g, 'check312'),
  run: (g) => ask(g, [
    'The lamp-house board is nearly bare now: the families have taken their men\'s checks home. One still hangs alone near the bottom, gone green with age. 312.',
    'Opa Walter\'s. He stood at the bottom of the hill the day they opened the door, and he couldn\'t climb it.',
  ], [
    { label: 'Take it down. Carry it to him.', fn: () => {
      setSt(g, 'check312', 'carried');
      say(g, ['You lift it off the peg. It\'s lighter than you thought. It has been waiting a long time for somebody to do this.', '(Give it to Opa Walter.)']);
      g.afterOverlays(() => give(g, 'check_312'));
    } },
    { label: 'Leave it. It\'s his to take.', fn: () => {
      setSt(g, 'check312', 'wait'); g.progress.days.check312 = g.clock.day;
      say(g, ['You leave it where it hangs. Some things a person has to do with their own two hands. Even if it takes a while.']);
    } },
  ]),
};

const WALTER_CLIMB: Beat = {
  id: 'walter_climb', cast: ['walter'], map: 'PINE_HOLLOW_TOWN', near: [50, 18, 6],
  when: (t) => t.minutes >= h(17) && t.minutes < h(20, 30),
  req: (g) => st(g, 'check312') === 'wait' && since(g, 'check312') >= 4,
  run: (g) => {
    setSt(g, 'check312', 'walter');
    befriend(g, 'walter', 60);
    say(g, [
      'Opa Walter is at the foot of the mine road, the way he always is. Tonight he looks at you, and then at the hill, and holds out his arm.',
      'OPA WALTER: "You will walk with me. I think, with somebody, I can."',
      'It takes a long time. He stops every twenty steps. At the lamp-house door he stops for a long minute. Then he goes in, and reaches up, and takes 312 down off its peg with his own hand.',
      'OPA WALTER, holding it: "Forty-four years." He turns it over. "Danny. I am out. You can stop waiting for me now." He puts it in his breast pocket and pats it once, and then he lets you walk him home.',
    ]);
  },
};

/** Giving Walter his check (talk.ts asks through storyTalk). */
export function giveCheck(g: Game, id: string): boolean {
  if (id !== 'walter' || !g.keepsake('check_312') || st(g, 'check312') !== 'carried') return false;
  if (!g.inv.remove('check_312', 1)) g.storage.remove('check_312', 1);
  setSt(g, 'check312', 'given');
  befriend(g, 'walter', 40);
  say(g, [
    'You hold out the brass check. Opa Walter looks at it, and his face does something complicated.',
    'OPA WALTER: "312." He takes it. "You carried it down for me." He is quiet for a while. "I am grateful. And I am a little sorry I did not climb up for it myself. Both. Old men are allowed both." He tucks it into his breast pocket. "Thank you, friend."',
  ]);
  return true;
}

remember(
  { key: 'check312', value: 'walter', log: { title: 'Check 312', text: 'Walked Opa Walter up the mine road. Twenty steps at a time. He took his own check off the board after forty-four years. "Danny. I am out." I\'ll never forget it.' } },
  { key: 'check312', value: 'given', log: { title: 'Check 312', text: 'Carried Opa Walter\'s check down from the lamp house for him. He thanked me. He said he was a little sorry he hadn\'t climbed up himself. Both, he said. Old men are allowed both.' } },
);

export const TOWN_BEATS: Beat[] = [AGNES_VOICE, RUTH_RIDGE, TOBY_WIRE, KIDS_SURVEY, CHECK_312, WALTER_CLIMB];
export const TOWN_LETTERS: StoryLetter[] = [];
