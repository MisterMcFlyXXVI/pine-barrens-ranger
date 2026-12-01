/** The Sunday service in the old churchyard: a sermon, a hymn, and a steadier nerve. */
import type { Game } from './game';
import { Dialog, Choice } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { HYMNS, SERVICE_BLESSING, SERVICE_BLESSING_ROOF, SERVICE_OPEN, SERVICE_OPEN_ROOF, serviceHour, sermonFor, type Hymn } from '../data/church';
import { funded } from './restoration';

/** A finished service: rest, and a calm that makes cryptids easier to approach for the day. */
function closeService(game: Game, hymn: Hymn | null): void {
  const p = game.progress;
  const roofed = funded(game, 'chapel');
  const day = game.clock.day;
  p.days.service = day;
  p.buffs.calm = day;
  game.spendMinutes(35);
  game.stamina = Math.min(game.maxStamina, game.stamina + 25);
  const first = !p.flags.has('church_first');
  if (first) {
    p.flags.add('church_first');
    const left = game.inv.add('order_of_service', 1);
    if (left > 0) game.storage.add('order_of_service', 1);
  }
  sfx.trustChime();
  if (roofed) sfx.churchBell();
  game.openOverlay(new Dialog([
    ...(hymn ? hymn.lines : [roofed
      ? 'You sit in a pew with your hat in your hands and let the singing go on around you. It is not a bad way to spend an hour.'
      : 'You sit on the grass with your hat in your hands and let the singing go on around you. It is not a bad way to spend an hour.']),
    ...(roofed ? SERVICE_BLESSING_ROOF : SERVICE_BLESSING),
    `(+25 energy. A Sabbath calm stays with you: cryptids are easier to approach for the rest of today.)`,
    ...(first ? ['(Reverend Garrett folds a bulletin into your hand: the order of service, with this week\'s hymn pencilled in the margin.)'] : []),
  ]));
}

/** Reverend Garrett's Sunday: talk him into the service, or hear what he has to say. */
export function churchService(game: Game): void {
  const p = game.progress;
  const day = game.clock.day;
  if (!serviceHour(game.clock.minutes)) {
    game.openOverlay(new Dialog(['REVEREND GARRETT: "Service is at eleven, weather willing. Until then I am mostly moving chairs."']));
    return;
  }
  const roofed = funded(game, 'chapel');
  if (p.days.service === day) {
    game.openOverlay(new Dialog([
      'REVEREND GARRETT: "You already sat through my sermon once today, Ranger. Once is the Methodist allowance."',
      'He grins into his beard. "Go and eat. Mabel saves the corner booth for the righteous and the hungry, and I notice you qualify on both counts."',
    ]));
    return;
  }
  const wet = game.weatherNow() === 'RAIN' || game.weatherNow() === 'STORM';
  if (wet && !roofed) {
    game.openOverlay(new Dialog(['REVEREND GARRETT: "No service in the rain. The hymnals are older than I am and I am not carrying them back to the Ford wet."', 'He nods at the diner down the hill. "I will be at the Whistle-Stop till one. Come and argue with me about the Psalms."']));
    return;
  }
  const sermon = sermonFor(day);
  const text = roofed && sermon.afterRoof ? sermon.afterRoof : sermon.lines;
  const choices: Choice[] = HYMNS.map((h) => ({
    label: `Sing "${h.title}"`,
    fn: () => closeService(game, h),
  }));
  choices.push({ label: 'Just listen', fn: () => closeService(game, null) });
  sfx.trustChime();
  game.openOverlay(new Dialog([
    ...(roofed ? SERVICE_OPEN_ROOF : SERVICE_OPEN),
    ...(roofed && wet ? ['Rain hammers the new tin roof, and nobody has to shout to be heard over it. The folding chairs are out, but most of the town has found a pew.'] : []),
    `REVEREND GARRETT: "Sermon this morning is ${sermon.title}. ${roofed ? 'Sit anywhere the cushion has not gone flat.' : "Sit anywhere that isn't a headstone."}"`,
    ...text,
    'REVEREND GARRETT: "We will take a hymn, and then I will let you go home and eat."',
  ], choices));
}
