/**
 * The Deep Seam's choices:
 *  - Who hears first: carry the news of a banked check to the family yourself, or let Amara
 *    read the names on the radio.
 *  - Josef's refusal: the clerk's English note under page 8 says the Superintendent approved robbing
 *    the pillars and Josef refused to countersign. Read it to Walter, or let him find it himself.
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
const KIN_NAME: Record<string, string> = { calloway: 'the Calloways (Tessa)', haddix: 'Esther Haddix', vance: 'Nora and Harlan Vance', kessler: 'Opa Walter' };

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
    'Amara reads the names of the men you bring out on WKPB every night. The whole valley listens. But it\'s a hard thing to hear on the radio.',
  ], [
    { label: 'Carry the news to the families yourself.', fn: () => {
      setSt(g, 'kin_way', 'self');
      for (const id of kin) for (const f of KIN_OF[id]) befriend(g, f, 40);
      say(g, ['You walk down the hill with the lamp-house dust still on your boots and knock on doors. You tell them in their kitchens, on their porches, with your hat in your hands.', 'Nobody says much. Esther holds your hands. Nora sits down. Walter takes off his alpine hat. It is the hardest walk you have taken in Pine Hollow, and every one of them thanks you for it, later.', '(From now on, you carry the news yourself.)']);
    } },
    { label: 'Let Amara read the names on the radio.', fn: () => {
      setSt(g, 'kin_way', 'radio');
      say(g, ['Amara reads them that night, slow, with four seconds of silence after each, on purpose.', 'In kitchens all over the valley the radio goes quiet, and people stand very still. It is a gentle way to hear it. It is not a personal one.']);
    } },
  ]);
}

remember(
  { key: 'kin_way', value: 'self', npc: 'ruth', line: 'You came to my porch with Silas\'s name. Not the radio. You. I won\'t forget it, honey.' },
  { key: 'kin_way', value: 'radio', npc: 'clara', line: 'I read the names on the air. Every night, four seconds after each. Some people turn the radio off before I get to theirs. I understand.' },
  { key: 'kin_way', value: 'self', log: { title: 'Kitchens and Porches', text: 'When the checks come up with family still living, I take the news myself. Kitchen tables. Porches. Hat in my hands. It\'s the hardest walk in Pine Hollow. It should be.' } },
);

/** Walter reads page 8: the clerk's English note under it. True if it opened a choice. */
export function josefTruth(g: Game, translated: number[]): boolean {
  if (!translated.includes(8) || st(g, 'josef')) return false;
  ask(g, [
    'Under Josef\'s German on page 8, in a clerk\'s round English hand, there\'s a line Walter hasn\'t looked at. You can read it. He can\'t, without his other glasses:',
    '"Robbing of pillars, old works: APPROVED by order of the Superintendent. Timber boss J. Meissgeier refuses to countersign. Work to proceed without him. Feb. 26, 1914."',
    'Josef refused. He would not put his name to the cut, and the company cut the pillars anyway. Walter has always said, quietly, that he does not know what Josef did that February. Only what he wrote. He is turning the page, waiting for you to say something.',
  ], [
    { label: 'Read him the clerk\'s line.', fn: () => {
      setSt(g, 'josef', 'truth'); befriend(g, 'walter', 20);
      say(g, ['You put your finger on the line and read it out. Walter is silent for a very long time.', '[sad] OPA WALTER: "He refused." He takes off his glasses. "Sixty years I have wondered. Maybe he signed, I thought, and that is why he wrote so much: to make it right. No. He said no, and they did it without him, and he had to stand at the portal and listen." He closes the ledger. "Saying no was not enough to save them. But it is something to be proud of. Thank you."', 'Later, you hear that Walter told Matthias and Liesl at supper, all of it. Matthias carved three words inside the ledger\'s back cover, small: "J.M. SAGTE NEIN." Josef said no. Nobody asked him to.']);
    } },
    { label: 'Let him find it on his own.', fn: () => {
      setSt(g, 'josef', 'kind'); befriend(g, 'walter', 10);
      say(g, ['You turn the page for him. He reads on, Josef\'s German, the warnings and the grief, and when he looks up his eyes are wet.', 'OPA WALTER: "He tried. He tried so hard to stop it." You don\'t say anything. The clerk\'s line will keep until he has his other glasses.']);
    } },
  ]);
  return true;
}

remember(
  { key: 'josef', value: 'truth', npc: 'matthias', line: 'Opa told us at supper: Josef said no. I carved it inside the ledger\'s cover, small. So nobody in this family ever has to wonder again.' },
  { key: 'josef', value: 'kind', npc: 'walter', line: 'I found the clerk\'s line, with my other glasses. Josef refused to sign. You saw it first, I think, and let me find it myself. Danke. Some things a man should read with his own eyes.' },
  { key: 'josef', value: 'truth', log: { title: 'Josef\'s Refusal', text: 'Under page 8 the company clerk wrote it down: the Superintendent approved robbing the pillars, and Josef Meissgeier refused to countersign. I read it to Walter. He\'d wondered for sixty years whether Josef signed.' } },
  { key: 'josef', value: 'kind', log: { title: 'Josef\'s Refusal', text: 'The clerk\'s line under page 8 says Josef refused to sign the pillar order; the Superintendent approved it without him. I let Walter find it himself, with his other glasses. He did.' } },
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
  'Opa Walter is waiting at the top with Caleb and, in the doorway, Harlan Vance with his hat in his hands. They look at your face, and at the brass check in your hand, and none of them asks.',
  'OPA WALTER: "Josef wrote: when the debt is paid, close the hand. You did not close it." He takes the check from you and turns it over. "You opened it. Gently. I did not know that was allowed."',
  'CALEB: "Hum\'s gone. Nothing blown, nothing fallen. Just a hill." He hangs Garrity\'s check on the last OUT peg, at the end of the row, a little apart. "Thirteen."',
  'HARLAN: "Clement Vance was my great-uncle. My mother used to say he went back in for his men. You brought him out without breaking a single stone of his mountain. Thank you."',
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
    'CALEB finds you, wiping his hands on a rag that only makes them dirtier. "Shoring the old \'78 drift on Level 1. Under the fall, where we stopped digging that March." He opens his fist.',
    'A brass check, scorched, the stamp still sharp. 118. D. VANCE. Danny\'s carried check, the one he took down with him. The one that never came back up.',
    'CALEB: "His family should have it. You\'ve been down there more than any of us. You decide who."',
  ], [
    { label: 'Nora. She kept his place for forty years.', fn: () => {
      setSt(g, 'danny_tag', 'agnes'); befriend(g, 'agnes', 60);
      say(g, ['You take it to the Historical Society. Nora holds it in both hands and doesn\'t cry, not at first.', 'NORA: "He took the stairs two at a time. Every stair in this town. Two at a time." Then she cries. She puts it in the drawer with Harlan\'s badge, side by side. "There. The two of them."']);
    } },
    { label: 'Harlan. He\'s been walking away from it since \'78.', fn: () => {
      setSt(g, 'danny_tag', 'elias'); befriend(g, 'agnes', 30);
      say(g, ['You find Harlan on the station platform. You hold it out. He looks at it like it might burn him.', 'HARLAN: "I was up the track." He takes it. "I was up the track, and he was down there, and I have been walking away from that morning for forty-odd years." He closes his hand. "I think I can stop walking now."', 'He wears it on his watch chain after that. Every day.']);
    } },
    { label: 'The Miners\' Memorial, with the other names.', fn: () => {
      setSt(g, 'danny_tag', 'memorial');
      say(g, ['You and Caleb and Harlan and Nora walk it down to the Miners\' Memorial together, and Caleb sets it into the stone under D. VANCE, 1978, with a little lead and a lot of care.', 'Esther\'s ramps are there, like always. Nora adds a sprig of mountain mint. Harlan says nothing at all, and doesn\'t need to.']);
    } },
  ]),
};

remember(
  { key: 'danny_tag', value: 'elias', npc: 'vance', line: 'I check my watch more than I need to now. Danny\'s on the chain. Feels like he\'s keeping time.' },
  { key: 'danny_tag', value: 'agnes', npc: 'agnes', line: 'Two brass things in one drawer. Harlan\'s badge and Danny\'s check. I open it every morning. Just to say good morning.' },
  { key: 'danny_tag', value: 'memorial', npc: 'ruth', line: 'I put the ramps by Danny\'s check now. Right beside it. He\'d like the smell. Everybody likes the smell of ramps except people from away.' },
);

export const MINE_BEATS: Beat[] = [DANNY_TAG];
