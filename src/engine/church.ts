/** The Sunday service in the old churchyard: a sermon, a hymn, and a steadier nerve. */
import { skillLevel, gainXp } from './skills';
import type { Game } from './game';
import { Dialog, Choice } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { HYMNS, SERVICE_BLESSING, SERVICE_BLESSING_ROOF, SERVICE_OPEN, SERVICE_OPEN_ROOF, SERVICE_OPEN_NAVE, OUTDOOR_OPEN, GRAVESIDE_SERMON, GRAVESIDE_BLESSING, serviceHour, sermonFor, serviceVenue, type Hymn, type Venue } from '../data/church';
import { funded } from './restoration';

/** Where today's service is held, from the save's state and the weather. */
export function venueNow(game: Game): Venue {
  const w = game.weatherNow();
  return serviceVenue({ roofed: funded(game, 'chapel'), wet: w === 'RAIN' || w === 'STORM', day: game.clock.day, sealedDay: game.progress.days.m_seam_sealed, gravesideDone: game.progress.flags.has('graveside_done') });
}

/** The bell, rung a few times a beat apart. */
export function tollBell(n: number): void {
  for (let i = 0; i < n; i++) setTimeout(() => sfx.churchBell(), i * 1500);
}

/** A finished service: rest, and a calm that makes cryptids easier to approach for the day. */
function closeService(game: Game, hymn: Hymn | null, venue: Venue, sermonTitle: string): void {
  const p = game.progress;
  const roofed = funded(game, 'chapel');
  const indoors = venue.where === 'chapel';
  p.sermons.push(sermonTitle);
  if (venue.reason === 'graveside') p.flags.add('graveside_done');
  const day = game.clock.day;
  p.days.service = day;
  delete p.days.shaken;
  p.buffs.calm = day;
  game.spendMinutes(35);
  game.stamina = Math.min(game.maxStamina, game.stamina + 25 + (skillLevel(game, 'folklore') >= 4 ? 10 : 0));
  gainXp(game, 'folklore', 15);
  const first = !p.flags.has('church_first');
  if (first) {
    p.flags.add('church_first');
    const left = game.inv.add('order_of_service', 1);
    if (left > 0) game.storage.add('order_of_service', 1);
  }
  if (hymn) sfx.hymnTune(hymn.id); else sfx.trustChime();
  if (venue.reason === 'graveside') tollBell(4); else if (roofed) sfx.churchBell();
  game.openOverlay(new Dialog([
    ...(hymn ? hymn.lines : [indoors
      ? 'You sit in a pew with your hat in your hands and let the singing go on around you. It is not a bad way to spend an hour.'
      : 'You sit on the grass with your hat in your hands and let the singing go on around you. It is not a bad way to spend an hour.']),
    ...(venue.reason === 'graveside' ? GRAVESIDE_BLESSING : roofed ? SERVICE_BLESSING_ROOF : SERVICE_BLESSING),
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
  const venue = venueNow(game);
  const sermon = venue.reason === 'graveside' ? GRAVESIDE_SERMON : sermonFor(day);
  const text = roofed && sermon.afterRoof ? sermon.afterRoof : sermon.lines;
  const choices: Choice[] = HYMNS.map((h) => ({
    label: `Sing "${h.title}"`,
    fn: () => closeService(game, h, venue, sermon.title),
  }));
  choices.push({ label: 'Just listen', fn: () => closeService(game, null, venue, sermon.title) });
  sfx.trustChime();
  game.openOverlay(new Dialog([
    ...(venue.reason ? OUTDOOR_OPEN[venue.reason] : roofed ? (p.sermons.length === 0 ? SERVICE_OPEN_ROOF : SERVICE_OPEN_NAVE) : SERVICE_OPEN),
    ...(roofed && wet && venue.where === 'chapel' ? ['Rain hammers the new tin roof, and nobody has to shout to be heard over it. Every pew is taken, and there is a damp-wool smell of folks who walked.'] : []),
    `REVEREND GARRETT: "Sermon this morning is ${sermon.title}. ${venue.where === 'chapel' ? 'Sit anywhere the cushion has not gone flat.' : "Sit anywhere that isn't a headstone."}"`,
    ...text,
    'REVEREND GARRETT: "We will take a hymn, and then I will let you go home and eat."',
  ], choices));
}
