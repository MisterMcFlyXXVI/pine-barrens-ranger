/**
 * The world remembering your choices: one-time townsfolk remarks (barks.ts asks
 * `storyBark`) and ranger's-log entries (`storyLog`) for every story choice.
 * Filled in by the story modules through `remember`.
 */
import type { Game } from './game';
import type { LogEntry } from '../data/campaign';

export interface Memory {
  /** Story key and value that must be set. Absent for flag-driven memories. */
  key?: string;
  value?: string;
  /** Who says it, and what. */
  npc?: string;
  line?: string;
  /** A log entry ('*' title = before the festival). */
  log?: LogEntry;
  /** Only after this flag. */
  flag?: string;
  /** Holds once this flag is set (used for post-heart-scene barks). */
  when?: string;
}

const MEMORIES: Memory[] = [];
export function remember(...m: Memory[]): void { MEMORIES.push(...m); }

const holds = (game: Game, m: Memory) => {
  if (m.flag && !game.progress.flags.has(m.flag)) return false;
  if (m.when) return game.progress.flags.has(m.when);
  if (!m.key) return false;
  const v = game.progress.story[m.key];
  return v !== undefined && (m.value === undefined || v === m.value);
};

const keyOf = (m: Memory) => m.when && !m.key ? `story_when_${m.when}` : `story_${m.key}_${m.value ?? ''}`;

export function storyBark(game: Game, id: string, said: (key: string) => boolean): { key: string; line: string } | null {
  const m = MEMORIES.find((x) => x.npc === id && x.line && holds(game, x) && !said(keyOf(x)));
  return m ? { key: keyOf(m), line: m.line! } : null;
}

export function storyLog(game: Game): LogEntry[] {
  return MEMORIES.filter((m) => m.log && holds(game, m)).map((m) => m.log!);
}

/** Gazette front-page lines for the story so far (the editor has opinions). */
const HEADLINES: Array<[string, string | undefined, string]> = [
  ['iron', 'took', 'MONSTER ON TV! "Mountain State Monsters" airs footage of white beast in the Glades. Board votes KEEP. Editor declines to comment, then comments: "It looked frightened."'],
  ['iron', 'town', 'PINE HOLLOW ON TELEVISION! Christmas special features festival, fiddles, Mrs. Nora Vance. Network reports record ratings and "unprecedented pepperoni roll inquiries."'],
  ['iron', 'refused', 'TV PRODUCER LEAVES EMPTY-HANDED. Ranger reportedly said "not any of them." Diner patrons approve, 14 to 2.'],
  ['board', 'cut', 'COUNTY CUTS SCHOOL BUS. Mrs. Esther Haddix to drive the children to Elkins. "Twenty miles an hour," she confirms. "Singing."'],
  ['board', 'kept', 'COUNTY VOTES KEEP! Branch line, bus, post office all funded. Lloyd Pruitt seen eating a second slice of pie.'],
  ['bus', 'restored', 'THE BUS IS BACK. Leo Haddix claims the back seat in perpetuity. Under appeal.'],
  ['broadcast', 'all', 'SNARES FOUND IN OLD GROWTH after WKPB cryptid hour goes out in four states. Caleb Thorne "had a word" with visitors.'],
  ['broadcast', 'safe', 'TOURISTS! A busload of Ohio retirees cleans out the Whistle-Stop. Ida Miller: "Send more."'],
  ['voss', 'museum', 'RARE PRINT "NOT FOR SALE," says new Historical Society placard. Collector seen reading it twice.'],
  ['sheep', 'healed', 'WHITE ONE WALKS STRAIGHT. Listeners report the Glades creature no longer limps. Opa Meissgeier declines to name his third ingredient.'],
  ['meeting', undefined, 'TOWN MEETING ON THE VANCE MATTER. Ranger speaks. Station clock now keeps correct time, first since 1979.'],
  ['seam', 'rest', 'THIRTEEN CHECKS OUT. The lamp-house board now reads all OUT, including the Foreman\'s. "Nothing blown, nothing fallen," says G. Thorne.'],
  ['seam', 'blast', 'DEEP SEAM SEALED. Residents report a "throat-clearing" sound from the hill, followed by silence.'],
  ['tower', 'built', 'TOWER LIGHT BLINKS ON THE RIDGE. Phones work at the diner. Dr. Okafor reports "thinner static."'],
  ['tower', 'quiet', 'QUIET ZONE HOLDS BY FOUR VOTES. Emergency box installed at station. Mr. Finch and Mrs. Vance seen on chapel steps until midnight.'],
  ['tower', 'line', 'TOWER GOES UP AT COUNTY LINE. Signal reaches the school "on a good day." Ridge remains dark. Everybody sort of wins.'],
  ['rowan', 'rival', 'RANGER RIVALRY! Diner corkboard betting pool now exceeds forty dollars. Proprietor denies all knowledge.'],
  ['rally', 'strong', 'PRUITT WALKS THE SQUARE, WRITES "THIS IS A TOWN." County man seen asking Ida for the cranberry pie recipe in front of witnesses.'],
  ['rally', 'thin', 'COUNTY CALLS SOCIETY "A VERY GOOD MUSEUM." Town resolves to be more than that by the festival.'],
  ['voss2', 'open', 'COLLECTOR READS SOCIETY NOTEBOOK FOR FOUR HOURS, BUYS NOTHING. Curator charged him a penny for the pencil.'],
  ['voss2', 'took', 'STRANGERS ON THE TRAILS. Residents report boot prints off the path and "a feeling of being counted."'],
  ['omen_fire', 'met', 'GRASS FIRE ON HIGH BALD PUT OUT BY RANGER. "A fire-watch ranger who watches for fire," says Opa Meissgeier. "What a novelty."'],
];

export function storyHeadlines(game: Game): string[] {
  const s = game.progress.story;
  return HEADLINES.filter(([k, v]) => s[k] !== undefined && (v === undefined || s[k] === v)).map(([, , t]) => t);
}
