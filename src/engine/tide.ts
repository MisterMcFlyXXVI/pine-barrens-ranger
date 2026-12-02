/**
 * Tidewater's tide: a semidiurnal cycle of 12 h 25 min, so the tides come about
 * fifty minutes later each day, as they really do on the Chesapeake.
 *
 *   LOW (level < -0.6) -> RISING -> HIGH (level > 0.6) -> FALLING -> LOW ...
 *
 * At low water the flats, channels and tide pools (T.FLAT) and the sandbars (T.BAR)
 * are dry; near high water the flats flood, and the bars go under first.
 */
import { TIDE } from './tideState';

export const TIDE_PERIOD = 745; // minutes
/** Where in the cycle the game's first midnight falls (so day 1 starts on a falling tide). */
const OFFSET = 210;

export type TidePhase = 'LOW' | 'RISING' | 'HIGH' | 'FALLING';

const absMin = (day: number, minutes: number) => day * 1440 + minutes;

/** -1 dead low ... +1 dead high. */
export function tideLevelAt(day: number, minutes: number): number {
  return Math.cos(((absMin(day, minutes) - OFFSET) / TIDE_PERIOD) * Math.PI * 2);
}

export function tidePhase(day: number, minutes: number): TidePhase {
  const lv = tideLevelAt(day, minutes);
  if (lv > 0.6) return 'HIGH';
  if (lv < -0.6) return 'LOW';
  return tideLevelAt(day, minutes + 5) > lv ? 'RISING' : 'FALLING';
}

/** Minutes from now until the next dead low (want -1) or dead high (want +1). */
export function minutesUntil(day: number, minutes: number, want: 1 | -1): number {
  const t = absMin(day, minutes) - OFFSET;
  const half = TIDE_PERIOD / 2;
  // Highs sit at multiples of the period; lows halfway between.
  const base = want === 1 ? 0 : half;
  let k = Math.ceil((t - base) / TIDE_PERIOD) * TIDE_PERIOD + base - t;
  if (k <= 0) k += TIDE_PERIOD;
  return Math.round(k);
}

/** A clock label (12-hour) for a minute count that may run past midnight. */
export function clockLabel(minutes: number): string {
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(mm).padStart(2, '0')}${h < 12 ? 'A' : 'P'}`;
}

/** Keep the shared level current (the map runtime floods by it). */
export function setTide(day: number, minutes: number): void {
  TIDE.level = tideLevelAt(day, minutes);
}
