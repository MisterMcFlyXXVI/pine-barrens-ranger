/**
 * The world remembering your choices: one-time townsfolk remarks (barks.ts asks
 * `storyBark`) and ranger's-log entries (`storyLog`) for every story choice.
 * Filled in by the story modules through `remember`.
 */
import type { Game } from './game';
import type { LogEntry } from '../data/campaign';

export interface Memory {
  /** Story key and value that must be set. */
  key: string;
  value?: string;
  /** Who says it, and what. */
  npc?: string;
  line?: string;
  /** A log entry ('*' title = before the festival). */
  log?: LogEntry;
  /** Only after this flag. */
  flag?: string;
}

const MEMORIES: Memory[] = [];
export function remember(...m: Memory[]): void { MEMORIES.push(...m); }

const holds = (game: Game, m: Memory) => {
  const v = game.progress.story[m.key];
  return v !== undefined && (m.value === undefined || v === m.value) && (!m.flag || game.progress.flags.has(m.flag));
};

const keyOf = (m: Memory) => `story_${m.key}_${m.value ?? ''}`;

export function storyBark(game: Game, id: string, said: (key: string) => boolean): { key: string; line: string } | null {
  const m = MEMORIES.find((x) => x.npc === id && x.line && holds(game, x) && !said(keyOf(x)));
  return m ? { key: keyOf(m), line: m.line! } : null;
}

export function storyLog(game: Game): LogEntry[] {
  return MEMORIES.filter((m) => m.log && holds(game, m)).map((m) => m.log!);
}
