/** The chapel nave: pews, the bell rope, the hymn board, the brass plaque and the memorial stone. */
import type { Game } from './game';
import { Dialog, Choice } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { HYMNS, serviceHour } from '../data/church';
import { MINERS } from '../data/mine';
import { nameOrRanger } from '../data/appearance';
import { churchService, venueNow } from './church';
import { shaken, steady } from './risk';

const ascii = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const wetNow = (g: Game) => g.weatherNow() === 'RAIN' || g.weatherNow() === 'STORM';

/** Sit in a pew: join the service at the hour, or rest / wait out the rain. */
export function pewSit(game: Game): void {
  const p = game.progress;
  const day = game.clock.day;
  const sunday = game.clock.weekday === 'Sun';
  if (sunday && serviceHour(game.clock.minutes) && venueNow(game).where === 'chapel' && p.days.service !== day) { churchService(game); return; }
  const choices: Choice[] = [];
  if (p.days.rest_chapel !== day) {
    choices.push({ label: 'Sit a while', fn: () => {
      p.days.rest_chapel = day;
      if (shaken(game)) { steady(game); game.toast('The quiet settles your nerves.'); }
      game.spendMinutes(30);
      game.stamina = Math.min(game.maxStamina, game.stamina + 10);
      sfx.trustChime();
      game.toast('You sit in the quiet for half an hour. (+10 energy)');
    } });
  }
  if (wetNow(game)) {
    choices.push({ label: 'Wait out the rain', fn: () => {
      let spent = 0;
      while (wetNow(game) && spent < 120) { game.spendMinutes(30); spent += 30; }
      if (p.days.rest_chapel !== day) { p.days.rest_chapel = day; game.stamina = Math.min(game.maxStamina, game.stamina + 10); }
      game.toast(wetNow(game) ? 'The rain keeps on. You have sat as long as you can.' : 'The rain has stopped. The tin roof ticks as it cools.');
    } });
  }
  choices.push({ label: 'Never mind', fn: () => undefined });
  game.openOverlay(new Dialog(['The pew is worn smooth by a hundred years of Sundays. Somebody has left a hymnal open on the seat.'], choices));
}

/** The bell rope: up to four pulls a day, never in the dead of night. */
export function ringRope(game: Game): void {
  const p = game.progress;
  const day = game.clock.day, m = game.clock.minutes;
  if (m >= 22 * 60 || m < 6 * 60) { game.notice('Too late to ring. The hollow is asleep.'); return; }
  const n = p.days.bell === day ? (p.days.bellN ?? 0) : 0;
  if (n >= 4) { game.notice('The rope is warm in your hands. That is enough bell for one day.'); return; }
  p.days.bell = day;
  p.days.bellN = n + 1;
  sfx.churchBell();
  if (game.keepsake('pewter_bell') && p.buffs.calm !== day) { p.buffs.calm = day; game.toast('The pewter bell in your pocket hums along. A calm settles on you for the day.'); }
  if (!p.flags.has('bell_first')) {
    p.flags.add('bell_first');
    game.openOverlay(new Dialog(['You take the red-and-white wool in both hands and pull. The bell speaks once, deep and a little cracked, and the sound rolls out over the hollow and does not come back.', 'Somewhere down the hill, a dog answers it.']));
  } else game.toast('The bell rolls out over the hollow.');
}

export function hymnBoard(game: Game): void {
  const hymns = HYMNS.map((h) => `No. ${HYMNS.indexOf(h) + 1}: ${h.title}`);
  const last = game.progress.sermons.at(-1);
  game.openOverlay(new Dialog([
    `The hymn board, slid in letter by letter: ${hymns.join('; ')}.`,
    last ? `Last Sunday's sermon, pencilled below: "${last}".` : 'No sermon has been pencilled in yet.',
  ]));
}

export function chapelPlaque(game: Game): void {
  const d = game.progress.days.m_proj_chapel;
  const when = d ? ` Raised and roofed by the town of Pine Hollow, day ${(d - 1) % 28 + 1} of ${['Spring', 'Summer', 'Fall', 'Winter'][Math.floor((d - 1) / 28) % 4]}.` : ' Raised and roofed by the town of Pine Hollow.';
  game.openOverlay(new Dialog([`A small brass plaque: "THE ROOF AND THE BELL OF THIS CHAPEL.${when} And Ranger ${nameOrRanger()}, who found what was missing."`]));
}

export function memorialStone(game: Game): void {
  const tags = game.progress.mine.tags;
  const out = MINERS.filter((m) => tags[m.id] === 'out').length;
  const names = MINERS.map((m) => ascii(m.name.split(' ').pop() ?? m.name).toUpperCase());
  const rest = game.progress.story.seam === 'rest';
  game.openOverlay(new Dialog([
    'A fieldstone set in the chapel wall, carved: "THE ONES WHO WERE NEVER BROUGHT UP. NO. 3, 1914."',
    `The names: ${names.join(', ')}.`,
    out >= MINERS.length
      ? rest
        ? 'A newer bronze strip beneath: "D. VANCE, 1978." Thirteen brass checks hang on a wire beside it, every one home: the twelve of the night shift, and 1 GARRITY, FOREMAN.'
        : 'A newer bronze strip beneath: "D. VANCE, 1978." Twelve brass checks hang on a wire beside it, every one home.'
      : out > 0 ? `A newer bronze strip beneath: "D. VANCE, 1978." ${out} of the twelve brass checks now hang on a wire beside it.` : 'A newer bronze strip beneath: "D. VANCE, 1978."',
  ]));
}

export function lecternLook(game: Game): void {
  game.openOverlay(new Dialog(['Garrett\'s lectern: oak, a little crooked, with a hymnal open to a page that has been turned so often it has gone soft as cloth.']));
}
