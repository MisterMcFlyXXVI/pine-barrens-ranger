/**
 * The Midnight Broadcast, built from the story you've lived:
 *  - The dial: three frequencies, written in no page. You learn them by standing at the
 *    Sulphur Springs and the tower summit with the Static Radio (`listen`). The third is the
 *    silence. Three wrong turns of the dial and the fog closes: try another night.
 *  - What you can say to Harlan depends on what you've done (healed the white one or not,
 *    the TV lights, Indrid's short way, told Nora or not), and every answer counts.
 *  - The Black Shuck speaks to how you treated the wild.
 *  - Then one of two dawns: he comes down to the station, or he can't, and Nora climbs up.
 */
import { resonanceEnding } from './resonance';
import { PATH_EPILOGUE_CARD } from '../data/resonance';
import type { Game } from './game';
import type { FinaleBeat } from '../data/campaign';
import { JOURNAL_PAGES } from '../data/campaign';
import { PASTS, REASON_OF } from '../data/backstory';
import { conductScore, past, regard, setSt, st } from './story';
import { remember } from './storyBarks';
import { pagesFound } from './campaign';
import { sfx } from '../audio/sfx';

export const FREQ = { bog: '66.1', ridge: '101.3', silence: '0.0' };

/** Static Radio, used at the springs or the summit: write down where the needle settles. True if it did something. */
export function listen(g: Game): boolean {
  const z = g.cur.zonesAt(g.player.tx, g.player.ty);
  const at = g.cur.id === 'CRANBERRY_BOG_AND_SPRINGS' && z.includes('springs') ? 'bog' : g.cur.id === 'RADIO_RIDGE_AND_CROSSROADS' && z.includes('summit') ? 'ridge' : null;
  if (!at) return false;
  sfx.radioStatic();
  const first = !st(g, `freq_${at}`);
  setSt(g, `freq_${at}`, '1');
  g.toast(at === 'bog'
    ? `The springs hum through the speaker, low and steady. The needle settles at ${FREQ.bog}.${first ? ' (Written in your log.)' : ''}`
    : `Wind sings through the tower girders. On the dial it's a clean whistle at ${FREQ.ridge}.${first ? ' (Written in your log.)' : ''}`);
  return true;
}

remember(
  { key: 'freq_bog', log: { title: 'Dial Notes: The Springs', text: `Stood at the Sulphur Springs with the Static Radio. The hum Harlan wrote about is real. The needle settles at ${FREQ.bog}. I wrote it on my hand, like he did.` } },
  { key: 'freq_ridge', log: { title: 'Dial Notes: The Tower', text: `Climbed to the tower summit with the Static Radio. The wind in the girders whistles at ${FREQ.ridge}, clear as a kettle.` } },
);

/** The options on the dial, shuffled per save, labelled from your notes if you have them. */
function dial(g: Game, which: 'bog' | 'ridge' | 'silence'): { options: [string, string, string]; correct: number } {
  const decoys: Record<typeof which, [string, string]> = { bog: ['61.6', '69.1'], ridge: ['103.1', '110.3'], silence: ['50.0', '120.9'] };
  const right = FREQ[which];
  const heard = which === 'silence' || !!st(g, `freq_${which}`);
  const seed = (g.progress.story.past ?? 'x').length + which.length;
  const opts = [right, ...decoys[which]];
  const order = [0, 1, 2].sort((a, b) => ((a * 7 + seed) % 3) - ((b * 7 + seed) % 3));
  const labels = order.map((k) => {
    const f = opts[k];
    if (f === right && heard) return `${f}  ${which === 'bog' ? '(THE SPRINGS)' : which === 'ridge' ? '(THE TOWER)' : '(NOTHING)'}`;
    return f;
  });
  return { options: labels as [string, string, string], correct: order.indexOf(0) };
}

/** Everything you've done that he would feel, before a word is said. */
export function finaleBase(g: Game): number {
  let s = 0;
  const r = regard(g);
  s += r === 'kind' ? 2 : r === 'careless' ? -2 : 0;
  if (st(g, 'sheep') === 'healed') s += 1;
  if (st(g, 'irons') === 'smashed' || st(g, 'irons_shown')) s += 1;
  if (st(g, 'agnes_told') === 'told') s += 1;
  if (st(g, 'ruth_secret') === 'told' || st(g, 'ruth_secret') === 'ruth') s += 1;
  if (pagesFound(g) >= JOURNAL_PAGES.length - 1) s += 1;
  if (st(g, 'iron') === 'took') s -= 2;
  if (st(g, 'indrid') === 'bargain') s -= 2;
  if (st(g, 'voss') === 'sold') s -= 1;
  return s;
}

/** He comes down if base + what you said reaches this. */
export const FINALE_REACH = 3;

export function finaleBeats(g: Game): FinaleBeat[] {
  const p = past(g);
  const healed = st(g, 'sheep') === 'healed';
  const took = st(g, 'iron') === 'took';
  const shortWay = st(g, 'indrid') === 'bargain';
  const allPages = pagesFound(g) >= JOURNAL_PAGES.length - 1;
  const told = st(g, 'agnes_told') === 'told';
  const heart = p ? PASTS[p].finale : { option: 'They made room for me down there. They\'ll make room for you.', reply: '"They do that," he says softly. "I forgot. Up here, you forget."' };
  const r = regard(g);
  const shuck = took
    ? 'THE BLACK SHUCK: "The Wardens remember the storm, trackman. They remember the lights in the Glades also, and whose hand held them." The great black dog turns its head toward you, then toward the ridge. "And still this one came with bait, most nights. They forgive. Slowly. Come down."'
    : r === 'kind'
      ? 'THE BLACK SHUCK: "The Wardens remember the storm. They also remember the ranger who came after, with bait instead of iron, and patience instead of lights. They have forgiven. Come down from the ridge, trackman."'
      : r === 'careless'
        ? 'THE BLACK SHUCK: "This one has frightened us too, trackman. Startled us, chased us, shot near our young." The red eyes narrow. "And still this one stayed, and learned. As you might. Come down."'
        : 'THE BLACK SHUCK: "The Wardens remember the storm. They remember a ranger who came with bait, mostly, and was sorry when it was not. They forgive. Come down from the ridge, trackman."';
  const bog = dial(g, 'bog'), ridge = dial(g, 'ridge'), sil = dial(g, 'silence');
  return [
    { text: 'The needle drifts on its own. Fog pours across the Crossroads, and the four roads vanish one by one.' },
    { speaker: 'indrid', text: shortWay ? 'INDRID COLD: "As agreed. He is listening. Find his frequency, and I will carry your voice. The short way has its own toll, you understand."' : 'INDRID COLD: "Good evening, {name}. He is listening. He has listened every night since the storm. I can carry your voice up to his transmitter, if you can find his frequency."' },
    { text: 'Smoke and storm-rain roll out of the fog. Behind Indrid steps THE BLACK SHUCK, a black dog as tall as a calf, eyes burning red like coals.' },
    { text: 'Tune the dial. Harlan\'s last page: "Start where the bog hums..."', tune: { ...bog, ok: 'A low hum fills the Crossroads. The black dog lifts its head toward the ridge.' } },
    { text: '"...climb to the ridge\'s whistle..."', tune: { ...ridge, ok: 'Up on the ridge, a lit window in the old warden cabin flickers, once, in answer.' } },
    { text: '"...and finish in the silence between."', tune: { ...sil, ok: 'Every sound in the Barrens stops at once.' } },
    { speaker: 'vance', text: 'A MAN\'S VOICE: "...who is this? You\'re -- you\'re the one at my cabin. The new fire-watch." A shaky breath. "You shouldn\'t be at the Crossroads this late."' },
    {
      speaker: 'vance', text: 'HARLAN: "Did Nora send you? Tell her I\'m fine. Tell her I\'m -- I can\'t come down. You don\'t know what I did to that animal."',
      talk: {
        options: [
          healed ? 'The white one\'s leg is healed. I treated it myself.' : 'It still limps. You did that. I\'ve seen it.',
          allPages ? 'I read your pages. All nine of them.' : 'I read what I could find of your pages.',
          shortWay ? 'I came the short way. The man in green carried me.' : took ? 'I know exactly what you did. I did it too. With lights.' : 'The Wardens trust me now. I earned it.',
        ],
        replies: [
          healed ? '"Healed." He says the word like he hasn\'t let himself think it in three years. "You... with your own hands." Static. "I still hear the chain. Maybe I\'ll stop."' : 'A long silence. "...Yes." Barely a word. "Thank you for not lying to me. Everybody always lies to me about it, to be kind."',
          allPages ? '"All nine." A cracked laugh. "Then you know everything. You know I put it in irons to save a town the county was going to cut loose anyway."' : '"Some of them are still out in the valley." A pause. "Good. Some of it should stay lost."',
          shortWay ? '"The short way." His voice goes flat. "He offered me the short way too, once. I took it. Look where it got me."' : took ? 'Nothing but static for a long time. Then: "...You too." Not angry. Something worse. "Then you know it doesn\'t save anything. Not really."' : '"They let you close?" Static. "They stood between me and it like a wall. They let YOU close."',
        ],
        scores: [1, allPages ? 1 : 0, shortWay ? -1 : took ? 1 : 1],
      },
    },
    {
      speaker: 'vance', text: 'HARLAN: "I lost Danny in that mine, and I lost my head over a ledger, and I hurt something that never did a thing to me. Nora shouldn\'t have to look at that."',
      talk: {
        options: [
          told ? 'She listens to your voice every night now. I told her.' : 'She sets a teacup out for you every day.',
          took ? 'The town is funded. I sold them the white one to do it.' : 'The town is funded. Without a single chain.',
          heart.option,
        ],
        replies: [
          told ? 'A sound that might be a laugh or might be crying. "Every night? She hears me counting trains?" A breath. "Oh, Nori."' : 'A sound that might be a laugh or might be crying. "Still? The blue one with the chip?"',
          took ? '"...Then we\'re the same, you and me." A long breath. "Only you\'re still standing on the ground, and I\'m up here in the fog."' : '"Funded." He breathes out. "Without a single chain. Huh."',
          heart.reply,
        ],
        scores: [told ? 2 : 1, took ? 0 : 1, 2],
      },
    },
    {
      speaker: 'vance', text: 'HARLAN: "If I come down... what do I even say to her? Three years. What do I say?"',
      talk: {
        options: ['"Just tell her you\'re home."', '"Tell her you\'re sorry. Then let her yell."', p && REASON_OF[p] === 'away' ? '"Don\'t say anything. Just let her hold on."' : '"Tell her the truth. All of it."'],
        replies: ['"I\'m home." He tries it out. It sounds like a word in a language he used to speak.', '"She\'ll yell." Almost a laugh. "Lord, will she yell."', '"...All right." Very quiet. "All right."'],
        scores: [1, 1, 1],
      },
    },
    { speaker: 'black_shuck', text: shuck },
  ];
}

/** After the last beat: does he come down? Records the ending. */
export type Ending = 'platform' | 'ridge' | 'choir' | 'commercial';
export function decideEnding(g: Game, talkScore: number): Ending {
  const total = finaleBase(g) + talkScore;
  // A locked Valley Resonance path takes the dawn its own way (engine/resonance.ts).
  const ending: Ending = resonanceEnding(g) ?? (total >= FINALE_REACH ? 'platform' : 'ridge');
  setSt(g, 'ending', ending);
  setSt(g, 'ending_score', String(total));
  return ending;
}

/** The last line of the broadcast, by ending. */
export function closingLine(ending: Ending): string {
  if (ending === 'choir') return 'HARLAN: "...I can hear them, {name}. The whole town, humming. I can\'t walk down into that with empty hands." The fog does not part. Far up the ridge the warden cabin\'s window glows a soft violet-green.';
  if (ending === 'commercial') return 'HARLAN: "...Dawn, {name}. The station. Though I hear it\'s busy down there now." A long burst of static, then a cell tower\'s whine where the hum used to be.';
  return ending === 'platform'
    ? 'HARLAN: "...Dawn, {name}. The C&O station. If the mist lifts, I\'ll be on the platform." The fog parts, and far up the ridge the warden cabin\'s window goes dark.'
    : 'HARLAN: "...I can\'t. Not yet. I\'m sorry. I\'m so sorry. Tell her --" The signal breaks up. Far up the ridge the warden cabin\'s window stays lit, all night.';
}

/** Morning-after lines for the epilogue: where things stand, from the choices you made. */
export function epilogueCards(g: Game, pastLine: string | null): string[] {
  const out: string[] = [];
  const ending = st(g, 'ending');
  if (ending === 'choir' || ending === 'commercial') out.push(PATH_EPILOGUE_CARD[ending]);
  if (ending === 'choir') out.push('HARLAN stays up at the warden cabin, listening to the town hum. He is waiting for a light to carry down. (Craft the Unburdened Lantern and bring it to him.)');
  if (ending === 'ridge') out.push('HARLAN, a month later, comes down the ridge trail on his own two feet with the finished carving in his arms. Nora is waiting at the bottom. She has been waiting every morning.');
  const board = st(g, 'board');
  if (board === 'cut' && !g.progress.flags.has('cut_bus')) out.push('THE COUNTY: the school bus is running again. Wren claimed the back seat. Esther claims she misses the drive.');
  else if (board === 'cut') out.push('THE COUNTY: the branch line and the post office stayed. The school bus didn\'t, not yet. Esther drives the kids to Elkins, singing.');
  else if (board === 'tv') out.push('THE COUNTY: funded, all of it, after the Mountain State Monsters special aired. People still ask Nora about the white one in the floodlights. She doesn\'t answer.');
  else if (board === 'kept') out.push('THE COUNTY: funded, all of it. Lloyd Pruitt keeps a pepperoni roll on his desk in Elkins, "for morale."');
  if (st(g, 'sheep') === 'healed') out.push('THE WHITE ONE walks the Glades without a limp. Sometimes, at dusk, it walks the ridge path and looks at the mine, the way Harlan used to.');
  else if (st(g, 'iron') === 'took') out.push('THE WHITE ONE was not seen for a long season after the lights. When it came back, it would only come close to you.');
  const toast = st(g, 'toast');
  if (toast) out.push({ town: 'YOUR TOAST, "To Pine Holler," is painted on a board over the diner door. Ida says it was Artie\'s idea. Artie says it was Ida\'s.', elias: 'YOUR TOAST, "To Harlan, wherever he is," is the first thing Nora told him about. He asked her to say it twice.', gone: 'YOUR TOAST, "To the ones who aren\'t here," is what the town says now, at every Memorial Night, before the names.', second: 'YOUR TOAST, "To second chances," turned up embroidered on a pillow in Caleb\'s house. Nobody will admit to it.', quiet: 'YOUR TOAST, "To quiet places," is how WKPB signs off every night now.' }[toast] ?? '');
  if (pastLine) out.push(pastLine);
  const score = conductScore(g);
  out.push(score >= 4 ? 'THE WILD: word, if there is word among them, is that the new ranger comes with bait and leaves with nothing. The Wardens let you close.' : score <= -4 ? 'THE WILD: they still startle when they see you. Trust comes slowly to things that have been frightened. It does come.' : 'THE WILD: they watch you from the treeline, curious, unafraid. It\'s a start.');
  return out.filter(Boolean);
}
