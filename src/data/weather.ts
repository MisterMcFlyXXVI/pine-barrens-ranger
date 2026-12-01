/** Weather cycles, moon phases, and time-of-day tags used by spawn rules. */
import { hash2 } from '../util';

export type Weather = 'CLEAR' | 'FOG' | 'RAIN' | 'STORM' | 'SNOW';
export type TimeTag = 'DAWN' | 'DAY' | 'DUSK' | 'NIGHT' | 'WITCHING';

export const WEATHER_LABEL: Record<Weather, string> = {
  CLEAR: 'Clear', FOG: 'Fog', RAIN: 'Rain', STORM: 'Thunderstorm', SNOW: 'Snow',
};

/** Two weather slots per day: morning (6 AM-6 PM) and evening (6 PM-2 AM). */
export interface DayWeather {
  morning: Weather;
  evening: Weather;
}

/**
 * Deterministic daily weather. Spring/Summer/Fall share one table; Winter is
 * mostly snow, with some cold rain and thundersnow. Evenings often roll fog in off the bog.
 */
export function rollWeather(day: number, seasonIdx: number = seasonOf(day)): DayWeather {
  if (day < 1) return rollBase(day, seasonIdx);
  // Built day by day (and remembered), so each guarantee looks back at the weather that really happened.
  while (FINAL.length < day - 1) FINAL.push(guarantee(FINAL.length + 1, seasonOf(FINAL.length + 1)));
  // A different season's table (winter beaten early at Fasnacht) is worked out fresh, not remembered.
  if (seasonIdx !== seasonOf(day)) return guarantee(day, seasonIdx);
  if (FINAL.length < day) FINAL.push(guarantee(day, seasonIdx));
  return { ...FINAL[day - 1] };
}

/** The weather each day actually had, from day 1 (index = day - 1). */
const FINAL: DayWeather[] = [];
const seasonOf = (d: number) => Math.floor((d - 1) / 28) % 4;

/**
 * Nothing weather-bound is ever far away:
 *  - a storm at least every 10 days (the Thunderbird, the Awful, anything that rides a storm);
 *  - a clear morning at least every 6 days (the Hoop Snake, Bessie);
 *  - a foggy morning at least every 7 days (Chessie, the Grafton Monster);
 *  - a foggy (or snowy) evening at least every 7 days (the Flatwoods Monster, the Wendigo).
 */
function guarantee(day: number, season: number): DayWeather {
  const w = rollBase(day, season);
  if (day <= 3) return w;
  const back = (n: number, test: (x: DayWeather) => boolean) => {
    for (let d = Math.max(1, day - n); d < day; d++) if (test(FINAL[d - 1])) return true;
    return false;
  };
  if (!back(9, (x) => x.morning === 'STORM' || x.evening === 'STORM') && w.morning !== 'STORM') w.evening = 'STORM';
  if (!back(5, (x) => x.morning === 'CLEAR') && w.morning !== 'STORM') w.morning = 'CLEAR';
  else if (!back(6, (x) => x.morning === 'FOG') && w.morning !== 'STORM') w.morning = 'FOG';
  if (!back(6, (x) => x.evening === 'FOG' || x.evening === 'SNOW') && w.evening !== 'STORM') w.evening = 'FOG';
  return w;
}

function rollBase(day: number, seasonIdx: number): DayWeather {
  const r = hash2(day, 7, 4242);
  const r2 = hash2(day, 13, 4242);
  const winter = seasonIdx === 3;
  let morning: Weather;
  if (day === 1) morning = 'CLEAR';
  else if (winter) {
    // Winter: mostly snow and clear cold, but Allegheny winters still get cold rain and
    // the odd thundersnow, so nothing that needs rain or a storm is shut out for a season.
    morning = r < 0.42 ? 'CLEAR' : r < 0.55 ? 'FOG' : r < 0.74 ? 'SNOW' : r < 0.86 ? 'RAIN' : 'STORM';
  }
  else if (r < 0.5) morning = 'CLEAR';
  else if (r < 0.66) morning = 'FOG';
  else if (r < 0.88) morning = 'RAIN';
  else morning = 'STORM';
  let evening: Weather = morning;
  if (morning === 'CLEAR' && r2 < 0.32) evening = 'FOG';
  else if (morning === 'FOG' && r2 < 0.35) evening = 'CLEAR';
  else if (morning === 'RAIN' && r2 < 0.3) evening = 'STORM';
  else if (morning === 'STORM' && r2 < 0.4) evening = 'RAIN';
  else if (!winter && morning === 'CLEAR' && r2 > 0.92) evening = 'STORM';
  return { morning, evening };
}

export function weatherAt(w: DayWeather, minutes: number): Weather {
  return minutes >= 1080 ? w.evening : w.morning;
}

/** 8-day lunar cycle; the moon is full on days divisible by 8. */
export function moonPhase(day: number): { full: boolean; label: string } {
  const k = ((day % 8) + 8) % 8;
  const labels = ['Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent', 'New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous'];
  return { full: k === 0, label: labels[k] };
}

export function timeTags(minutes: number): TimeTag[] {
  if (minutes < 480) return ['DAWN', 'DAY'];
  if (minutes < 1080) return ['DAY'];
  if (minutes < 1200) return ['DUSK'];
  if (minutes < 1440) return ['NIGHT'];
  return ['NIGHT', 'WITCHING'];
}
