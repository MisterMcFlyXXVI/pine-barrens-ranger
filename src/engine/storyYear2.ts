/**
 * The second year, once Elias is home:
 *  - The tower: Allegheny Wireless wants a ninety-foot cell tower on Radio Ridge. Coverage,
 *    money, a future for the kids, and the end of the Quiet Zone where the stories sleep.
 *    Hear the town out (talk to people while it's being argued), then speak at the vote.
 *  - The second ranger: Rowan Ash answers the same ad you did. Mentor them, race them, or
 *    warn them off.
 */
import type { Game } from './game';
import type { Beat, StoryLetter } from './storyBeats';
import { ask, say, since } from './storyBeats';
import { past, setSt, st } from './story';
import { remember } from './storyBarks';
import { befriend } from './friends';
import { buyersBarred, shift } from './resonance';
import { REASON_OF } from '../data/backstory';

const h = (hh: number, mm = 0) => hh * 60 + mm;
const afterFinale = (g: Game, days: number) => g.progress.flags.has('finale') && since(g, 'finale') >= days;

/* ================================================================== */
/* The tower                                                           */
/* ================================================================== */

const TOWER_LETTER: StoryLetter = {
  id: 'tower',
  ready: (g) => afterFinale(g, 35) && g.clock.year >= 2 && !buyersBarred(g),
  read: (g) => {
    g.progress.days.marsh = g.clock.day + 1;
    g.progress.days.tower_vote = g.clock.day + 8;
    say(g, [
      'The Pine Hollow Gazette, special edition, one sheet, both sides:',
      '"TOWER PROPOSED FOR RADIO RIDGE. Allegheny Wireless seeks a ninety-foot cellular tower on the old fire-watch summit, under a hardship exemption to the National Radio Quiet Zone. Representative Dana Marsh will be in the Town Square from tomorrow. Town vote at the chapel in one week, 7 PM."',
      'Under it, in Agnes\'s handwriting, a note pinned to your copy: "Come talk to me before the vote, dear. Talk to everybody. They\'ll want to know what you think. You\'re the ranger."',
    ]);
  },
};

const towerOpen = (g: Game) => g.progress.days.marsh !== undefined && !g.progress.flags.has('tower_decided');

/** What each person thinks (heard once each while the tower is being argued). */
const OPINIONS: Record<string, string[]> = {
  agnes: ['AGNES: "The Quiet Zone is why we exist at all. The stories come here to sleep, Clara says. Put a tower on that summit and I think they\'ll go somewhere else. And then what are we? A museum of things that left."'],
  mabel: ['MABEL: "I could take cards. Do you know how many tourists walk out because I can\'t take cards?" She wipes the counter hard. "And I could call my sister in Akron. She\'s eighty-one. Every phone call might be the last one. I\'m for it. I\'m sorry. I\'m for it."'],
  gideon: ['GIDEON: "Against." He hammers. "Ninety feet of steel on the ridge where the Thunderbird comes down? It\'ll draw lightning like a rod. And everything else, too. Things that like quiet don\'t like company."'],
  clara: ['CLARA: "Honestly? I don\'t know. My station could stream. Anybody in the world could hear WKPB. But the whole reason the telescope at Green Bank works is because it\'s quiet." She rubs her eyes. "I\'d lose my static. I\'d lose the voices in it. I think I\'m against. Ask me tomorrow."'],
  ruth: ['RUTH: "The children need it, honey. Pippa does homework at the library in Elkins because we can\'t get the internet here. Sam wants to learn to code, whatever that is. I don\'t want them to have to leave to have a life."'],
  barnaby: ['BARNEY: "My Junie died in the back of an ambulance because nobody could call it in for twenty minutes." He looks at his hands. "I love the quiet. I love it more than anybody. But I\'m voting for the tower, and I won\'t be sorry."'],
  walter: ['OPA WALTER: "In the Allgaeu they put up towers on every mountain. I cannot hear the cowbells anymore when I go home. Not because the bells are gone. Because I do not listen." He shrugs. "Against. Gently."'],
  vance: ['ELIAS: "I hid on that summit for three years because nobody could reach me there. That\'s not a good reason to keep it. It\'s not a good reason to lose it, either." A long breath. "I\'ll vote however Agnes does. Don\'t tell her."'],
  pippa: ['PIPPA: "If there\'s a tower I can look up EVERY cryptid. But Sam says if there\'s a tower the cryptids will move. Sam is usually wrong. Is Sam wrong?"'],
};

function heard(g: Game): number { return Object.keys(OPINIONS).filter((id) => st(g, `tower_${id}`)).length; }

/** Talking to someone while the tower is argued: their view, once. True if handled. */
export function towerTalk(g: Game, id: string): boolean {
  if (!towerOpen(g) || g.clock.day < (g.progress.days.marsh ?? 0)) return false;
  if (id === 'marsh') { marshTalk(g); return true; }
  const o = OPINIONS[id];
  if (!o || st(g, `tower_${id}`)) return false;
  setSt(g, `tower_${id}`, '1');
  say(g, [...o, `(You've heard ${heard(g)} of the town out on the tower.)`]);
  return true;
}

function marshTalk(g: Game): void {
  say(g, [
    'DANA MARSH: "You\'re the ranger. Everybody says I have to convince you." She doesn\'t smile. "I won\'t try. I grew up two hollers over, in Pocahontas County. No signal, no jobs, my brother drove two hours to the hospital with a broken arm because nobody could call."',
    'DANA MARSH: "I know what you\'re going to lose. I\'m asking you to weigh it against what they lose every day already. Vote however you have to. But come to the chapel and say it out loud."',
  ]);
}

const TOWER_VOTE: Beat = {
  id: 'tower_vote', cast: ['agnes', 'barnaby', 'mabel', 'gideon'], map: 'PINE_HOLLOW_TOWN', near: [28, 22, 8],
  urgent: true, eventOk: true,
  when: (t) => t.minutes >= h(18, 30) && t.minutes < h(22),
  req: (g) => towerOpen(g) && g.clock.day >= (g.progress.days.tower_vote ?? 1e9),
  run: (g) => {
    const n = heard(g);
    const ally = st(g, 'pruitt') === 'warden' || st(g, 'pruitt') === 'memorial';
    ask(g, [
      'The chapel is packed to the walls. People are standing in the aisle, in the doorway, on the steps outside with the windows open. Reverend Garrett has given up his lectern to a folding table and a coffee can for the ballots.',
      'Dana Marsh speaks first, plainly and well. Then Agnes, against, her voice shaking. Then Barney, for, his voice shaking worse. Then everybody turns, the way they did at Elias\'s meeting, and looks at you.',
      `You've heard ${n} of your neighbors out. You know where most of them stand. You know what it will cost either way.`,
    ], [
      { label: 'Speak for the tower.', fn: () => towerResult(g, 'built', n) },
      { label: 'Speak for the Quiet Zone.', fn: () => towerResult(g, n >= 5 ? 'quiet' : 'built_anyway', n) },
      { label: 'Ask for it at the county line instead.', locked: ally ? (n >= 3 ? undefined : 'hear more of the town out first') : 'you\'d need someone at the county on your side', fn: () => towerResult(g, 'line', n) },
    ]);
  },
};

function towerResult(g: Game, how: 'built' | 'quiet' | 'built_anyway' | 'line', n: number): void {
  g.progress.flags.add('tower_decided');
  setSt(g, 'tower', how === 'built_anyway' ? 'built' : how);
  // Valley Resonance: backing the tower turns the valley toward the buyers.
  if (how === 'built') shift(g, 'exploitation', 15);
  const lines: Record<typeof how, string[]> = {
    built: ['You speak for the tower: for Barney\'s Junie, for Mabel\'s sister, for Pippa\'s homework. Agnes looks at you like you\'ve slapped her, and then, slowly, like she understands.', 'The coffee can fills. The tower wins, two to one. Gideon walks out without a word. Clara stays to the end and shakes Dana Marsh\'s hand.', 'By fall there\'s a red light blinking on the summit, a new one, not Elias\'s. Phones buzz in the diner. Mabel takes cards. The static on the porch radio is thinner now, and some nights it\'s only static.', '(A tower stands on Radio Ridge. Signal in town. The quiet things of the ridge come less often.)'],
    quiet: [`You speak for the Quiet Zone, and because you've listened to ${n} of them, you can speak to each of them: to Barney about the ambulance, to Mabel about her sister, to Ruth about the children. You don't pretend it costs nothing.`, 'It is the closest vote in the history of Pine Hollow. The coffee can comes out four votes short of a tower. Barney cries. So does Agnes, for different reasons. Afterward they sit on the chapel steps together until midnight.', 'Dana Marsh shakes your hand at the door. DANA MARSH: "You listened to them. That\'s more than most." Next month the county quietly puts a landline emergency box at the station, and a satellite terminal in the library. Pruitt\'s doing, Clara says.', '(The Quiet Zone holds. The stories still come to sleep here.)'],
    built_anyway: ['You speak for the Quiet Zone. You mean every word. But you\'ve only heard a few of them out, and they can tell. You talk about the stories. Barney talks about an ambulance. The room listens to Barney.', 'The tower wins. Not by much. Agnes holds your hand on the way out. AGNES: "You tried, dear. Sometimes the town decides. That\'s what a town is."', '(A tower stands on Radio Ridge. Signal in town. The quiet things of the ridge come less often.)'],
    line: ['You ask: why the summit? Why inside the Zone at all? The county line is nine miles east, on the Elkins road, outside the Quiet Zone entirely. You\'ve already called Harlan Pruitt. He\'s already called the county.', 'Dana Marsh looks at the map for a long time. DANA MARSH: "...Signal would reach the school. The diner, on a good day. Not the ridge." She looks at you. "You knew that." You did.', 'The vote is nearly unanimous. Gideon grunts. Agnes kisses you on the cheek. Pippa gets her homework, Mabel gets her cards on good days, and Radio Ridge stays as dark and quiet as the night Elias hid there.', '(A tower stands at the county line, outside the Zone. Signal on good days in town, none on the ridge.)'],
  };
  if (how === 'line' || how === 'quiet') { befriend(g, 'agnes', 40); befriend(g, 'gideon', 40); }
  if (how === 'built') { befriend(g, 'barnaby', 40); befriend(g, 'mabel', 40); befriend(g, 'ruth', 30); }
  say(g, lines[how]);
}

remember(
  { key: 'tower', value: 'built', npc: 'clara', line: 'WKPB streams now. Four thousand listeners last night. I miss the static. Isn\'t that funny? I miss the voices in it.' },
  { key: 'tower', value: 'built', npc: 'mabel', line: 'I called my sister in Akron yesterday. From the DINER. We talked for an hour. I\'m not sorry. I\'m a little sorry.' },
  { key: 'tower', value: 'quiet', npc: 'barnaby', line: 'Station\'s got an emergency box now. Pruitt. Doesn\'t bring Junie back. But it would have. I can live with the quiet now.' },
  { key: 'tower', value: 'line', npc: 'pippa', line: 'I got an A on my report. ON CRYPTIDS. I did the research at the library on the new internet. Then I checked it against your Dex. Your Dex was better.' },
  { key: 'tower', value: 'built', log: { title: 'The Tower', text: 'There\'s a red light on the summit that isn\'t Elias\'s. Phones buzz in the diner. Some nights the porch radio is only static. Some things come less often. I knew what I was choosing.' } },
  { key: 'tower', value: 'quiet', log: { title: 'The Tower', text: 'The Quiet Zone held, by four votes. Barney and Agnes sat on the chapel steps until midnight, on opposite sides, holding hands. A town can disagree and stay a town.' } },
  { key: 'tower', value: 'line', log: { title: 'The Tower', text: 'The tower went up at the county line, outside the Zone. Pippa got her homework. The ridge stayed dark. It isn\'t perfect. It\'s Pine Hollow.' } },
);

/** With the tower built, the quiet things of the ridge come less often. */
export function towerHides(g: Game, cid: string): boolean {
  return st(g, 'tower') === 'built' && ['indrid_cold', 'thunderbird', 'flatwoods_monster', 'hopkinsville_goblin', 'black_shuck'].includes(cid) && Math.random() < 0.5;
}

/* ================================================================== */
/* The second ranger                                                   */
/* ================================================================== */

const ROWAN_LETTER: StoryLetter = {
  id: 'rowan',
  ready: (g) => afterFinale(g, 50),
  read: (g) => {
    g.progress.days.rowan = g.clock.day + 1;
    say(g, [
      'A letter in Barney\'s careful block capitals.',
      '"RANGER. THE COUNTY RAN THE OLD AD AGAIN. OVERNIGHT FIRE-WATCH, PINE HOLLOW. ROOM AND BOARD, NO QUESTIONS ASKED. SOMEBODY ANSWERED. NAME OF ROWAN ASH. I\'M DRIVING THEM UP TOMORROW."',
      '"THEY\'LL BE ON THE PLATFORM. I ASKED THEM WHY THEY CAME. THEY DIDN\'T SAY ANYTHING FOR A WHOLE MILE. YOU KNOW HOW IT IS. -B. FINCH"',
    ]);
  },
};

function rowanTalk(g: Game): boolean {
  if (st(g, 'rowan')) return false;
  const p = past(g);
  const mirror = p ? { loss: 'I lost my brother last spring', mistakes: 'I did something I can\'t take back', away: 'I couldn\'t breathe down there anymore' }[REASON_OF[p]] : 'I needed somewhere quiet';
  ask(g, [
    'Rowan Ash is sitting on a duffel bag on the station platform, looking up at the ridge like it might fall on them. They jump up when they see your ranger jacket.',
    `ROWAN: "You\'re the ranger. The one who brought Elias Vance home. Barney told me the whole thing in the truck." They look at their boots. "${mirror}. That\'s why I came. That\'s all I\'ve got."`,
    'ROWAN: "Is there room up here? For two of us? I don\'t want to be in your way."',
  ], [
    { label: '"There\'s room. I\'ll show you how it\'s done."', fn: () => {
      setSt(g, 'rowan', 'mentor'); g.progress.flags.add('rowan_mentor'); g.progress.days.rowan_met = g.clock.day;
      say(g, ['ROWAN lets out a breath they\'ve clearly been holding since the depot. "Really?"', 'You walk them up Pine Trail and show them the things nobody showed you: walk, don\'t run. Bait first. Sit still longer than feels possible. Never, ever bring lights to the white one.', 'They write all of it down in a battered notebook. At the orchard, a Jackalope watches them from the clover, and they stand so still it comes three steps closer. ROWAN, whispering: "Oh. Oh, I get it now."']);
    } },
    { label: '"There\'s room. But I\'ll still log more than you."', fn: () => {
      setSt(g, 'rowan', 'rival'); g.progress.flags.add('rowan_rival'); g.progress.days.rowan_met = g.clock.day;
      say(g, ['ROWAN blinks. Then grins, all at once, like a light coming on. "Oh, it\'s ON."', 'By the end of the week they\'ve logged a Hoop Snake and posted the photo on the diner corkboard with a note: "YOUR MOVE, RANGER." Mabel is selling bets. Gideon has ten dollars on you. Barney won\'t say who he\'s got ten on.']);
    } },
    { label: '"This place isn\'t for everybody. Think hard before you stay."', fn: () => {
      setSt(g, 'rowan', 'warned'); g.progress.flags.add('rowan_gone');
      say(g, ['ROWAN\'s face closes like a door. "...Right. Sure." They pick up the duffel bag.', 'They\'re gone on the mail truck by evening. Barney watches it all the way to the bend and doesn\'t say anything to you for two days.', 'Three weeks later a postcard comes, from a fire tower in Montana. "Found somewhere. It\'s quiet. You were right that I should think hard. You were wrong about the rest. -R.A."']);
    } },
  ]);
  return true;
}

const ROWAN_FOLLOW: Beat = {
  id: 'rowan_follow', cast: ['rowan'], map: ['PINE_HOLLOW_TOWN', 'PINE_TRAIL_AND_ORCHARD'],
  when: (t) => t.minutes >= h(9) && t.minutes < h(19),
  req: (g) => (st(g, 'rowan') === 'mentor' || st(g, 'rowan') === 'rival') && since(g, 'rowan_met') >= 14,
  run: (g) => {
    if (st(g, 'rowan') === 'mentor') {
      g.inv.add('wild_honeycomb', 2);
      say(g, [
        'ROWAN runs up with their notebook open, out of breath. "I logged one. A Pukwudgie. Honey on turn one, like you said. It didn\'t steal a thing. It sat on my BOOT."',
        'ROWAN: "I\'m staying. If that\'s okay. I talked to Barney. I\'ve pitched a camp past the orchard, by the big oak. Barney says it\'ll leak. I said I like that." They press a jar into your hands. "First honey off my own skep. For the teacher."',
        '(Rowan is staying in Pine Hollow. +2 Wild Honeycomb.)',
      ]);
    } else {
      say(g, [
        'ROWAN corners you outside the diner, grinning. "Static-Charged Jackalope. Logged it at dawn. Pinned the print on the corkboard. Mabel\'s paying out."',
        'Then, quieter: "Thanks for this. Seriously. I came up here half dead. Racing you got me out of bed every morning." They stick out a hand. "Truce? Sundays, anyway. Pancakes on me."',
        '(Rowan is staying in Pine Hollow. Sundays, there\'s a truce.)',
      ]);
    }
  },
};

remember(
  { key: 'rowan', value: 'mentor', npc: 'barnaby', line: 'That Rowan kid follows you around like Buster follows me. Good for you. Somebody did it for me once. Elias, matter of fact.' },
  { key: 'rowan', value: 'rival', npc: 'mabel', line: 'The corkboard bets are the best business I\'ve had since the festival. You\'re down three Jackalopes, hon. Pick it up.' },
  { key: 'rowan', value: 'warned', npc: 'barnaby', line: 'Got a postcard from Montana. Rowan. They\'re fine. I\'m still sore at you. Just so you know.' },
  { key: 'rowan', value: 'mentor', log: { title: 'Rowan', text: 'A new ranger answered the old ad. Rowan. I showed them what nobody showed me. A Jackalope came three steps closer to them in the clover. "Oh, I get it now." I remember getting it.' } },
  { key: 'rowan', value: 'rival', log: { title: 'Rowan', text: 'A new ranger, Rowan, and now there\'s a betting pool on the diner corkboard. I\'m losing. I don\'t care. I haven\'t laughed this much in a year.' } },
  { key: 'rowan', value: 'warned', log: { title: 'Rowan', text: 'I told the new ranger to think hard about staying. They left on the mail truck. I keep thinking about the mile Barney drove me in silence, and how nobody told me to leave.' } },
);

/** Story NPCs of the second year. True if handled. */
export function year2Talk(g: Game, id: string): boolean {
  if (towerTalk(g, id)) return true;
  if (id === 'rowan') return rowanTalk(g);
  return false;
}

export const YEAR2_BEATS: Beat[] = [TOWER_VOTE, ROWAN_FOLLOW];
export const YEAR2_LETTERS: StoryLetter[] = [TOWER_LETTER, ROWAN_LETTER];
