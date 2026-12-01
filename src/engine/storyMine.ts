/**
 * The Deep Seam's choices:
 *  - Who hears first: carry the news of a banked check to the family yourself, or let Clara
 *    read the names on the radio.
 *  - Josef's countersign: the clerk's English note under page 8 says Josef signed the order to
 *    rob the pillars. Show Walter, or let it stay a margin he never reads.
 *  - Danny's own check, found under the '78 fall: who gets it.
 *  - (The rest ending itself is in mine.ts `finale`; its words are here.)
 */
import type { Game } from './game';
import type { Beat } from './storyBeats';
import { ask, say, since } from './storyBeats';
import { setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend } from './friends';

const h = (hh: number, mm = 0) => hh * 60 + mm;

/** Kin of the 1914 shift who live in town (miner id -> townsfolk). */
const KIN_OF: Record<string, Array<'ruth' | 'agnes' | 'walter' | 'pippa'>> = { calloway: ['pippa'], haddix: ['ruth'], vance: ['agnes'], kessler: ['walter'] };
const KIN_NAME: Record<string, string> = { calloway: 'the Calloways (Pippa)', haddix: 'Ruth Haddix', vance: 'Agnes and Elias Vance', kessler: 'Opa Walter' };

/** After a banking: the first time a check with living kin goes OUT, decide how they hear. */
export function kinNews(g: Game, banked: string[]): void {
  const kin = banked.filter((id) => id in KIN_OF);
  if (!kin.length) return;
  const how = st(g, 'kin_way');
  if (how === 'self') {
    for (const id of kin) for (const f of KIN_OF[id]) befriend(g, f, 30);
    g.toast(`You carry the news to ${kin.map((k) => KIN_NAME[k]).join(' and ')} yourself.`);
    return;
  }
  if (how) return;
  ask(g, [
    `One of the checks you just hung belongs to family still living in Pine Hollow: ${kin.map((k) => KIN_NAME[k]).join(', ')}.`,
    'Clara reads the names of the men you bring out on WKPB every night. The whole valley listens. But it\'s a hard thing to hear on the radio.',
  ], [
    { label: 'Carry the news to the families yourself.', fn: () => {
      setSt(g, 'kin_way', 'self');
      for (const id of kin) for (const f of KIN_OF[id]) befriend(g, f, 40);
      say(g, ['You walk down the hill with the lamp-house dust still on your boots and knock on doors. You tell them in their kitchens, on their porches, with your hat in your hands.', 'Nobody says much. Ruth holds your hands. Agnes sits down. Walter takes off his alpine hat. It is the hardest walk you have taken in Pine Hollow, and every one of them thanks you for it, later.', '(From now on, you carry the news yourself.)']);
    } },
    { label: 'Let Clara read the names on the radio.', fn: () => {
      setSt(g, 'kin_way', 'radio');
      say(g, ['Clara reads them that night, slow, with four seconds of silence after each, on purpose.', 'In kitchens all over the valley the radio goes quiet, and people stand very still. It is a gentle way to hear it. It is not a personal one.']);
    } },
  ]);
}

remember(
  { key: 'kin_way', value: 'self', npc: 'ruth', line: 'You came to my porch with Silas\'s name. Not the radio. You. I won\'t forget it, honey.' },
  { key: 'kin_way', value: 'radio', npc: 'clara', line: 'I read the names on the air. Every night, four seconds after each. Some people turn the radio off before I get to theirs. I understand.' },
  { key: 'kin_way', value: 'self', log: { title: 'Kitchens and Porches', text: 'When the checks come up with family still living, I take the news myself. Kitchen tables. Porches. Hat in my hands. It\'s the hardest walk in Pine Hollow. It should be.' } },
);

/** Walter reads page 8: the clerk's English countersign under it. True if it opened a choice. */
export function josefTruth(g: Game, translated: number[]): boolean {
  if (!translated.includes(8) || st(g, 'josef')) return false;
  ask(g, [
    'Under Josef\'s German on page 8, in a clerk\'s round English hand, there\'s a line Walter hasn\'t looked at. You can read it. He can\'t, without his other glasses:',
    '"Robbing of pillars, old works, approved. Timber boss: J. Meissgeier. Feb. 26, 1914."',
    'Josef signed it. He warned and warned, and then he signed the order that brought the roof down. Walter is turning the page, waiting for you to say something.',
  ], [
    { label: 'Show him the countersign.', fn: () => {
      setSt(g, 'josef', 'truth'); befriend(g, 'walter', 20);
      say(g, ['You put your finger on the line and read it out. Walter is silent for a very long time.', 'OPA WALTER: "He signed." He takes off his glasses. "Of course he signed. Garrity would have sent him home without his wages, and his wife was in Bremen with three children. He signed, and then he wrote it all down, so somebody would know." He closes the ledger. "Thank you. I would rather have the whole of him than the good half."', 'Later, you hear that Walter told Matthias and Liesl at supper, all of it. Matthias carved a small cross into the back of the ledger\'s cover. Nobody asked him to.']);
    } },
    { label: 'Let it stay a margin note he never reads.', fn: () => {
      setSt(g, 'josef', 'kind');
      say(g, ['You turn the page for him. He doesn\'t notice the clerk\'s line. He reads on, Josef\'s German, the warnings and the grief, and when he looks up his eyes are wet and proud.', 'OPA WALTER: "He tried. He tried so hard to stop it." You don\'t say anything. You let it be true.']);
    } },
  ]);
  return true;
}

remember(
  { key: 'josef', value: 'truth', npc: 'matthias', line: 'Opa told us about Josef\'s signature. I carved a little cross inside the cover. Not for forgiveness. For remembering all of him.' },
  { key: 'josef', value: 'kind', npc: 'walter', line: 'Josef tried so hard. Every page. I am proud of him. It is good to be proud of your people, even the sad ones.' },
  { key: 'josef', value: 'truth', log: { title: 'Josef\'s Signature', text: 'Josef Meissgeier signed the order to rob the pillars. I showed Walter. He said he\'d rather have the whole of him than the good half.' } },
  { key: 'josef', value: 'kind', log: { title: 'Josef\'s Signature', text: 'Josef signed the order that killed twelve men. It\'s in English, under page 8. I let Walter turn the page without seeing it. I don\'t know if that was kind or cowardly. Both, maybe.' } },
);

/** The rest ending's words (mine.ts `finale` plays them). */
export const REST_LINES: readonly string[] = [
  'You put out your lamp. You put out the torches. You sit down on the lift platform in the absolute dark, all twelve of their checks hanging OUT on the board two levels up, and you wait.',
  'Hours. The chain comes first, dragging. Then the whistle, short, the way he blew it the night he sent them back in. Then a shape, darker than the dark, coal dust sifting off it, standing over you.',
  'You don\'t run. You tell him, the way you\'d tell anyone. "They\'re out, Mr. Garrity. All twelve. Pettit, Calloway, Haddix, Vance, Kessler, all of them. Their checks are on the OUT pegs. Your shift is over."',
  'For a long time nothing. Then something brass drops onto the boards beside your boot, ringing. A check: 1. GARRITY, FOREMAN. And the whistle, very softly, one last time, like a man calling it a night.',
  'When the lamp-house bell rings for the morning shift, you are alone on the platform, and Level 3 is just dark. Not angry. You ride the lift up into the dawn with his check in your hand.',
];

export const REST_AFTER: readonly string[] = [
  'Opa Walter is waiting at the top with Gideon and, in the doorway, Elias Vance with his hat in his hands. They look at your face, and at the brass check in your hand, and none of them asks.',
  'OPA WALTER: "Josef wrote: when the debt is paid, close the hand. You did not close it." He takes the check from you and turns it over. "You opened it. Gently. I did not know that was allowed."',
  'GIDEON: "Hum\'s gone. Nothing blown, nothing fallen. Just a hill." He hangs Garrity\'s check on the last OUT peg, at the end of the row, a little apart. "Thirteen."',
  'ELIAS: "Clement Vance was my great-uncle. My mother used to say he went back in for his men. You brought him out without breaking a single stone of his mountain. Thank you."',
];

remember(
  { key: 'seam', value: 'rest', npc: 'gideon', line: 'Hung Garrity\'s check on the board. Thirteen out. Never thought I\'d hang his. Never thought I\'d be glad to.' },
  { key: 'seam', value: 'blast', npc: 'gideon', line: 'The Tally Chamber\'s rock now. That\'s that. Some days I think we should\'ve found another way. Most days I don\'t.' },
  { key: 'seam', value: 'rest', log: { title: 'Thirteen', text: 'Sat in the dark at the bottom of No. 3 until the Foreman came, and told him his men were out. He left his own check and went still. Nothing blown. Just a hill. Thirteen checks on the board.' } },
  { key: 'seam', value: 'blast', log: { title: 'The Tally Chamber', text: 'Blew Josef\'s cribs and brought the roof of the Tally Chamber down on the Foreman. The whistle stopped mid-note. It was fast. It was sad. It was done.' } },
);

/* ---------------- Danny's check ---------------- */

const DANNY_TAG: Beat = {
  id: 'danny_tag', cast: ['gideon'], map: ['PINE_HOLLOW_TOWN', 'LAMP_HOUSE'],
  when: (t) => t.minutes >= h(9) && t.minutes < h(18),
  req: (g) => g.progress.flags.has('seam_sealed') && since(g, 'm_seam_sealed') >= 2,
  run: (g) => ask(g, [
    'GIDEON finds you, wiping his hands on a rag that only makes them dirtier. "Shoring the old \'78 drift on Level 1. Under the fall, where we stopped digging that March." He opens his fist.',
    'A brass check, scorched, the stamp still sharp. 118. D. VANCE. Danny\'s carried check, the one he took down with him. The one that never came back up.',
    'GIDEON: "His family should have it. You\'ve been down there more than any of us. You decide who."',
  ], [
    { label: 'Agnes. She kept his place for forty years.', fn: () => {
      setSt(g, 'danny_tag', 'agnes'); befriend(g, 'agnes', 60);
      say(g, ['You take it to the Historical Society. Agnes holds it in both hands and doesn\'t cry, not at first.', 'AGNES: "He took the stairs two at a time. Every stair in this town. Two at a time." Then she cries. She puts it in the drawer with Elias\'s badge, side by side. "There. The two of them."']);
    } },
    { label: 'Elias. He\'s been walking away from it since \'78.', fn: () => {
      setSt(g, 'danny_tag', 'elias'); befriend(g, 'agnes', 30);
      say(g, ['You find Elias on the station platform. You hold it out. He looks at it like it might burn him.', 'ELIAS: "I was up the track." He takes it. "I was up the track, and he was down there, and I have been walking away from that morning for forty-odd years." He closes his hand. "I think I can stop walking now."', 'He wears it on his watch chain after that. Every day.']);
    } },
    { label: 'The Miners\' Memorial, with the other names.', fn: () => {
      setSt(g, 'danny_tag', 'memorial');
      say(g, ['You and Gideon and Elias and Agnes walk it down to the Miners\' Memorial together, and Gideon sets it into the stone under D. VANCE, 1978, with a little lead and a lot of care.', 'Ruth\'s ramps are there, like always. Agnes adds a sprig of mountain mint. Elias says nothing at all, and doesn\'t need to.']);
    } },
  ]),
};

remember(
  { key: 'danny_tag', value: 'elias', npc: 'vance', line: 'I check my watch more than I need to now. Danny\'s on the chain. Feels like he\'s keeping time.' },
  { key: 'danny_tag', value: 'agnes', npc: 'agnes', line: 'Two brass things in one drawer. Elias\'s badge and Danny\'s check. I open it every morning. Just to say good morning.' },
  { key: 'danny_tag', value: 'memorial', npc: 'ruth', line: 'I put the ramps by Danny\'s check now. Right beside it. He\'d like the smell. Everybody likes the smell of ramps except people from away.' },
);

export const MINE_BEATS: Beat[] = [DANNY_TAG];
