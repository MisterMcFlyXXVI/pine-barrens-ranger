/**
 * Homestead decorations at work (data: src/data/homestead.ts): setting them
 * down from the hotbar, pressing A on them (and taking them back up), the fire
 * pit's rest, the hens and their eggs, the cuckoo clock, and the bits the
 * renderer needs (sprites, lights, the hens wandering by the coop).
 */
import { machineInteract } from './artisan';
import { farmBlocks, treeShade, henNames } from './farm';
import { rollQuality, gainXp, prof } from './skills';
import { voice } from '../data/voice';
import type { Game } from './game';
import { past } from './story';
import { PASTS } from '../data/backstory';
import type { MapRuntime } from './world';
import type { Canv } from '../graphics/canvas';
import type { Light } from '../graphics/lighting';
import { O, T } from '../data/tiles';
import { DECO_BY_ITEM, DECO_BY_OBJ, HENS, WALL_DECOS, POLE_FLAGS, RECORDS, SMOKES } from '../data/homestead';
import { ITEMS } from '../data/items';
import { rollWeather, WEATHER_LABEL } from '../data/weather';
import { candleSeason } from '../data/calendar';
import { StorageMenu } from '../ui/storage';
import type { DecoDef } from '../data/homestead';
import { HS, mannequinSprite } from '../graphics/homeSprites';
import { BS } from '../graphics/barrensSprites';
import { TS } from '../graphics/tideSprites';
import { Dialog, DresserMenu } from '../ui/menus';
import { stampOf, captionOf } from './album';
import { CRYPTID_BY_ID } from '../data/cryptids';
import { WorldMap } from '../ui/worldmap';
import { sfx } from '../audio/sfx';
import { DAY_END } from './clock';

const YARD = 'CABIN_YARD', CABIN = 'CABIN_INTERIOR';
/** Rooms of the cabin where floor and wall decorations can go. */
const HOME_ROOMS: ReadonlySet<string> = new Set([CABIN, 'CABIN_KITCHEN', 'CABIN_STUDY']);

/** Is this tile a fire pit's neighbour (for the bench bonus)? */
function besideFire(m: MapRuntime, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && m.obj(x + dx, y + dy) === O.FIRE_PIT) return true;
  return false;
}

const lit = (game: Game) => game.clock.phase() !== 'day';

/** Where a decoration would go if set down facing (tx, ty), or a reason it can't. */
function spotFor(game: Game, d: DecoDef, tx: number, ty: number): [number, number] | string {
  const m = game.cur;
  if (d.where === 'eaves') {
    if (m.id !== YARD) return 'String these along your cabin\'s eaves, out in the yard.';
    if (game.progress.flags.has(eavesFlag(d.item))) return d.item === 'deco_pennants' ? 'Your cabin already flies its pennants.' : 'Your cabin already has its lights.';
    const cab = m.def.structures.find((s) => s.kind === 'cabin');
    const ok = !!cab && tx >= cab.x && tx < cab.x + cab.w && ty >= cab.y && ty < cab.y + cab.h;
    return ok ? [tx, ty] : 'Face the cabin to hang the lights along the eaves.';
  }
  if (d.machine && m.id === 'ARTISAN_SHED') {
    const ok = m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && m.ground(tx, ty) !== T.DOORMAT && !m.portalAt(tx, ty);
    return ok ? [tx, ty] : 'Set it on open floor in the shed (not in the doorway).';
  }
  if (d.where === 'yard') {
    if (m.id !== YARD) return d.machine ? 'That goes in your cabin yard or the Artisan Shed.' : 'That goes outside, in your cabin yard.';
    const ok = m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && !m.portalAt(tx, ty) && m.plotIndex(tx, ty) < 0
      && (d.flat || m.ground(tx, ty) !== T.PATH) && !m.forage.has(m.idx(tx, ty)) && !farmBlocks(game, tx, ty);
    return ok ? [tx, ty] : 'Set it on open ground in the yard (off the path, the garden beds and the barn paddock).';
  }
  if (!HOME_ROOMS.has(m.id)) return d.where === 'wall' ? 'That hangs on your cabin wall.' : 'That goes inside your cabin.';
  if (d.where === 'wall') {
    // Facing the back wall from the floor: hang it on the wall face above the baseboard.
    const wy = m.ground(tx, ty) === T.WALL_BASE ? ty - 1 : ty;
    const ok = m.inBounds(tx, wy) && m.ground(tx, wy) === T.WALL_FACE && m.obj(tx, wy) === O.NONE;
    return ok ? [tx, wy] : 'Stand under a bare stretch of the back wall and face it to hang this.';
  }
  const ok = m.inBounds(tx, ty) && m.obj(tx, ty) === O.NONE && !m.blocked(tx, ty) && m.ground(tx, ty) !== T.DOORMAT && !m.portalAt(tx, ty);
  return ok ? [tx, ty] : 'Set it on open floor inside the cabin (not in the doorway).';
}

/** For the action hint: would PLACE work here? */
export function canPlaceDeco(game: Game, item: string, tx: number, ty: number): boolean {
  const d = DECO_BY_ITEM[item];
  return !!d && typeof spotFor(game, d, tx, ty) !== 'string';
}

/** Set a decoration down from the hotbar. Returns false if the item isn't a decoration. */
export function placeDeco(game: Game, item: string, tx: number, ty: number): boolean {
  const d = DECO_BY_ITEM[item];
  if (!d) return false;
  const spot = spotFor(game, d, tx, ty);
  if (typeof spot === 'string') { sfx.error(); game.notice(spot); return true; }
  const m = game.cur;
  if (d.where === 'eaves' && d.item === 'deco_pennants') {
    game.progress.flags.add('pennants');
    game.inv.removeAt(game.sel, 1);
    sfx.chimes();
    game.toast('You string the pennants along the eaves. Red, white, gold and green, snapping in the wind like the Hutte\'s porch.');
    return true;
  }
  if (d.where === 'eaves') {
    game.progress.flags.add('xmas_lights');
    game.inv.removeAt(game.sel, 1);
    sfx.chimes();
    game.toast(candleSeason(seasonIdx(game), game.clock.dayOfSeason) ? 'You string the lights along the eaves. They glow from dusk on.' : 'Lights strung along the eaves. They\'ll come on every year from late fall through Old Christmas.');
    return true;
  }
  if (d.max && m.countPlaced(d.obj) >= d.max) { sfx.error(); game.notice(`${d.max} of those is plenty for one homestead.`); return true; }
  m.placeObject(m.idx(spot[0], spot[1]), d.obj);
  game.inv.removeAt(game.sel, 1);
  if (d.obj === O.BEE_SKEP) game.progress.days[`skep_${m.idx(spot[0], spot[1])}`] = game.clock.day;
  if (d.where === 'yard') { sfx.till(); game.particles.clods(spot[0] * 16 + 8, spot[1] * 16 + 12, [8, 9, 7]); }
  else sfx.knock();
  let msg = `${d.name} set out.`;
  if (d.obj === O.CHICKEN_COOP && !game.progress.flags.has('hens')) msg = 'Chicken coop built! Word gets around town fast: somebody will see you get hens.';
  else if (d.obj === O.LOG_BENCH && besideFire(m, spot[0], spot[1])) msg = 'A bench by the fire. Now that\'s a homestead.';
  else if (d.where === 'wall') msg = `You hang the ${d.name.toLowerCase()} on the wall.`;
  else if (d.obj === O.BEE_SKEP) msg = 'Bee skep set out. Give the bees a few days to settle in.';
  else if (d.obj === O.PET_BED) msg = game.progress.pet ? `${game.progress.pet.name} sniffs the new bed, turns around three times, and approves.` : 'Pet bed set out. Now you just need a pet.';
  else if (d.flat && d.where === 'yard') msg = '';
  if (msg) game.toast(msg);
  return true;
}

const seasonIdx = (game: Game) => Math.max(0, ['Spring', 'Summer', 'Fall', 'Winter'].indexOf(game.clock.season));

function familyPhoto(game: Game): string {
  const p = past(game);
  return p ? PASTS[p].photo : 'The people you come from: a porch, a dog, three squinting faces. You\'re still working out where you fit. Having them on the wall helps.';
}

function eggsToday(game: Game): number {
  const coops = game.getMap(YARD).countPlaced(O.CHICKEN_COOP);
  const arrived = game.progress.days.hens;
  if (!coops || arrived === undefined || game.clock.day <= arrived || game.progress.days.eggs === game.clock.day) return 0;
  const winter = game.clock.season === 'Winter';
  const base = winter ? 1 : 2 + (game.clock.day % 3 === 0 ? 1 : 0);
  return Math.min(6, base * coops);
}

/** Press A on a decoration (or, in the cabin, on the wall above you). */
/** When you last got up from the porch swing: it keeps swaying a few seconds after, then settles. */
let swungAt = -99;

export function decoInteract(game: Game, tx: number, ty: number): boolean {
  const m = game.cur;
  let x = tx, y = ty, d = DECO_BY_OBJ[m.obj(x, y)];
  if (!d && HOME_ROOMS.has(m.id) && m.ground(tx, ty) === T.WALL_BASE && WALL_DECOS.has(m.obj(tx, ty - 1))) { y = ty - 1; d = DECO_BY_OBJ[m.obj(x, y)]; }
  if (!d || !m.placed.has(m.idx(x, y))) return false;
  const day = game.clock.day, days = game.progress.days;
  const pick = { label: d.where === 'wall' ? 'Take it down' : 'Pick it up', fn: () => {
    if (!game.inv.canFit(d.item)) { sfx.error(); game.toast(voice('bag')); return; }
    if (d.obj === O.ROOT_CELLAR && game.cellar.slots.some((st) => st)) { sfx.error(); game.notice('Empty the root cellar before you fill it in.'); return; }
    if (d.obj === O.SMOKEHOUSE && Object.keys(days).some((k) => (k.startsWith('smoke:') || k.startsWith('smoked:')) && days[k] > 0)) { sfx.error(); game.notice('Take out what\'s hanging in the smokehouse first.'); return; }
    const pi = m.idx(x, y);
    m.removeObject(pi); game.inv.add(d.item, 1); sfx.confirm();
    if (d.obj === O.BEE_SKEP) delete days[`skep_${pi}`];
    delete game.progress.artisan.machines[`${m.id}:${pi}`];
    game.toast(`${d.name} back in your bag.`);
  } };
  if (d.machine) {
    const st = game.progress.artisan.machines[`${m.id}:${m.idx(x, y)}`];
    return machineInteract(game, x, y, () => { if (st) { sfx.error(); game.notice('Wait for the batch to finish before you move it.'); return; } pick.fn(); });
  }
  const leave = { label: 'Leave it', fn: () => undefined };
  const lines: string[] = [];
  const opts: Array<{ label: string; fn: () => void }> = [];
  switch (d.obj) {
    case O.MANNEQUIN: {
      sfx.open();
      game.openOverlay(new DresserMenu(game));
      return true;
    }
    case O.FIRE_PIT: {
      lines.push(lit(game) ? 'The fire pit is going: pine knots and a little hickory. Sparks climb into the dark.' : d.look);
      opts.push({ label: 'Sit by the fire', fn: () => restByFire(game, x, y) });
      break;
    }
    case O.CHICKEN_COOP: {
      if (!game.progress.flags.has('hens')) { lines.push('An empty coop, smelling of new pine. Somebody in town said they\'d bring you hens. (They come the morning after you build it.)'); break; }
      const n = eggsToday(game);
      if (n) {
        days.eggs = day;
        let stored = 0;
        for (let k = 0; k < n; k++) { const left = game.inv.add('foraged_egg', 1, rollQuality(game, 'animal')); if (left) { game.storage.add('foraged_egg', left); stored += left; } }
        gainXp(game, 'homestead', 3 * n); sfx.cluck(); sfx.harvest();
        game.particles.pop(x * 16 + 8, y * 16 + 4, HS.egg[0]);
        const hens = henNames(game.getMap(YARD).countPlaced(O.CHICKEN_COOP));
        game.toast(`${n} warm egg${n === 1 ? '' : 's'} from ${hens.slice(day % hens.length).concat(hens).slice(0, Math.min(hens.length, n)).join(', ').replace(/, ([^,]*)$/, ' and $1')}. Esther would be proud.${stored ? ' (Bag full: the rest went to your Storage Crate.)' : ''}`);
        return true;
      }
      sfx.cluck();
      lines.push(days.eggs === day ? `${henNames(game.getMap(YARD).countPlaced(O.CHICKEN_COOP)).join(', ').replace(/, ([^,]*)$/, ' and $1')} have nothing more for you today. Come back in the morning.` : 'The hens are settling in. Eggs in the morning.');
      break;
    }
    case O.PORCH_SWING:
      lines.push(d.look);
      opts.push({ label: 'Sit a spell', fn: () => {
        if (days.swing === day) { swungAt = game.time; game.toast('You swing a while. Lovely, but you\'ve had your rest from it today.'); game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 10); return; }
        swungAt = game.time;
        days.swing = day; game.stamina = Math.min(game.maxStamina, game.stamina + 20); game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 20);
        sfx.creak(); game.toast('Back and forth, back and forth. A whip-poor-will, the creak of rope. (+20 energy)');
      } });
      break;
    case O.BEE_SKEP: {
      const key = `skep_${m.idx(x, y)}`, last = days[key] ?? day;
      if (game.clock.season === 'Winter') { lines.push('The bees are clustered for winter, a low hum through the straw. No honey till spring.'); break; }
      if (day - last >= 3) {
        days[key] = day;
        const left = game.inv.add('wild_honeycomb', 1, rollQuality(game, 'animal'));
        if (left) game.storage.add('wild_honeycomb', left);
        gainXp(game, 'homestead', 4); sfx.harvest();
        game.toast(`You lift a comb of wild honey from the skep. The bees grumble but let you.${left ? ' (Bag full: it went to your Storage Crate.)' : ''}`);
        return true;
      }
      lines.push(`${d.look} (Honey in ${3 - (day - last)} day${3 - (day - last) === 1 ? '' : 's'}.)`);
      break;
    }
    case O.SMOKEHOUSE: {
      const ready = Object.keys(days).filter((k) => k.startsWith('smoked:') && days[k] > 0);
      if (ready.length) {
        for (const k of ready) {
          const id = k.slice(7);
          if (!ITEMS[id]) { delete days[k]; continue; }
          const extra = prof(game, 'cellar') && Math.random() < 0.25 ? 1 : 0;
          const total = days[k] + extra;
          const left = game.inv.add(id, total);
          if (left) game.storage.add(id, left);
          gainXp(game, 'homestead', 5 * days[k]);
          game.toast(`${total} ${ITEMS[id].name} out of the smokehouse.${extra ? ' (Cellar Master: one more than you hung.)' : ''}${left ? ' (Bag full: some went to your Storage Crate.)' : ''}`); delete days[k];
        }
        sfx.harvest();
        return true;
      }
      const hanging = Object.keys(days).filter((k) => k.startsWith('smoke:') && days[k] > 0).reduce((n, k) => n + days[k], 0);
      lines.push(hanging ? `${hanging} thing${hanging === 1 ? '' : 's'} hanging in the smoke. Ready in the morning.` : 'The smokehouse is empty and cold. Hang raw venison or fresh fish in it and they\'ll be smoked by morning.');
      const raw = Object.keys(SMOKES).filter((id) => game.inv.count(id) > 0);
      if (raw.length) opts.push({ label: `Hang ${raw.map((id) => `${game.inv.count(id)} ${ITEMS[id].name}`).join(', ')}`.slice(0, 40), fn: () => {
        let n = 0;
        for (const id of raw) { const c = game.inv.count(id); game.inv.remove(id, c); days[`smoke:${id}`] = (days[`smoke:${id}`] ?? 0) + c; n += c; }
        sfx.crackle(); game.toast(`You hang ${n} in the smoke and bank the hickory. Ready in the morning.`);
      } });
      break;
    }
    case O.ROOT_CELLAR:
      sfx.door();
      game.openOverlay(new StorageMenu(true));
      return true;
    case O.HAMMOCK:
      lines.push(d.look);
      opts.push({ label: 'Nap for an hour', fn: () => {
        if (game.clock.minutes >= DAY_END - 70) { game.toast('Too late for a nap. Go to bed.'); return; }
        const fresh = days.hammock !== day;
        days.hammock = day; game.clock.minutes += 60; if (fresh) game.stamina = Math.min(game.maxStamina, game.stamina + 30);
        sfx.sleep(); game.toast(fresh ? 'You doze off to the sound of the pines. An hour slips by. (+30 energy)' : 'Another hour slips by in the hammock.');
      } });
      break;
    case O.WEATHER_VANE: {
      const nd = day + 1, w = rollWeather(nd, Math.floor((nd - 1) / 28) % 4);
      const wind = ['north', 'west', 'southwest', 'east'][day % 4];
      lines.push(`The copper rooster swings ${wind}. By the look of the sky and the vane, tomorrow: ${WEATHER_LABEL[w.morning]}${w.evening !== w.morning ? `, ${WEATHER_LABEL[w.evening]} by evening` : ''}.`);
      break;
    }
    case O.FLAGPOLE_HOME: {
      const cur = days.flag ?? 0;
      lines.push(`${POLE_FLAGS[cur][0].toUpperCase()}${POLE_FLAGS[cur].slice(1)} is flying. Run up a different flag?`);
      POLE_FLAGS.forEach((f, k) => { if (k !== cur) opts.push({ label: f.replace(/^the /, '').replace(/^./, (c) => c.toUpperCase()).slice(0, 28), fn: () => { days.flag = k; sfx.chimes(); game.toast(`You run up ${f}.`); } }); });
      break;
    }
    case O.RECORD_PLAYER: {
      const now = days.record ?? 0;
      lines.push(now ? `${RECORDS[now - 1][0]} is on the turntable. Change the record?` : 'A stack of records in paper sleeves. Put one on?');
      RECORDS.forEach(([label], k) => { if (label.includes('Zither') && !game.progress.flags.has('rail_record')) return; if (label.includes('Capstan') && !game.progress.flags.has('tide_record')) return; if (k + 1 !== now) opts.push({ label: label.replace(/"/g, ''), fn: () => { days.record = k + 1; sfx.blip(); game.toast(`You drop the needle on ${label}.`); } }); });
      if (now) opts.push({ label: 'Lift the needle', fn: () => { days.record = 0; sfx.blip(); } });
      break;
    }
    case O.JACK_O_LANTERN: lines.push(d.look); break;
    case O.CARVING_MOTHMAN: case O.CARVING_SHEEPSQUATCH: lines.push(d.look); break;
    case O.WALL_PHOTO: lines.push(familyPhoto(game)); break;
    case O.WALL_PRINT: {
      const golds = game.progress.album.filter((p) => p.variant === 'normal');
      if (!golds.length) { lines.push(d.look); break; }
      const pr = golds[(x * 5 + y * 3) % golds.length];
      lines.push(`${CRYPTID_BY_ID[pr.id].name.toUpperCase()}. ${stampOf(pr).join(' ')}`, captionOf(pr));
      break;
    }
    case O.WALL_MAP:
      lines.push(d.look);
      opts.push({ label: 'Study the map', fn: () => { sfx.open(); game.openOverlay(new WorldMap(game)); } });
      break;
    case O.WALL_BANJO:
      lines.push(d.look);
      opts.push({ label: 'Pick a tune', fn: () => { sfx.banjo(); game.toast('You pick out the first bars of "Shady Grove." Close enough.'); } });
      break;
    case O.WALL_CLOCK: lines.push(`Tick, tock. It says ${game.clock.timeLabel()}, and on the hour it will say so again, loudly.`); break;
    case O.ARMCHAIR:
      lines.push(d.look);
      opts.push({ label: 'Put your feet up', fn: () => {
        if (days.armchair === day) { game.toast('You\'ve had your sit today. Any longer and you\'d never get up.'); return; }
        days.armchair = day; game.stamina = Math.min(game.maxStamina, game.stamina + 20); game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 20);
        sfx.sleep(); game.toast('You sink in and close your eyes for twenty minutes. (+20 energy)');
      } });
      break;
    case O.PLANTER: {
      const s = ['crocuses and bleeding heart', 'zinnias, black-eyed Susans and bee balm', 'mums and asters, a little frost-bitten', 'a bit of holly and winterberry'][Math.max(0, ['Spring', 'Summer', 'Fall', 'Winter'].indexOf(game.clock.season))];
      lines.push(`This season it's ${s}.`);
      break;
    }
    case O.LOG_BENCH: {
      const shade = treeShade(game, x, y);
      lines.push(shade ? `A split-log bench in the shade of your ${shade} tree. Leaves moving, light moving.` : d.look);
      if (shade) opts.push({ label: 'Sit in the shade', fn: () => {
        if (days.shade === day) { game.toast('You sit a while longer. Lovely, but you\'ve had your rest here today.'); game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 10); return; }
        days.shade = day; game.stamina = Math.min(game.maxStamina, game.stamina + 25); game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 20);
        sfx.chimes(); game.toast(`You sit under the ${shade} tree and let the afternoon go by. (+25 energy)`);
      } });
      break;
    }
    case O.SCARECROW: lines.push(lit(game) ? 'Straw stuffed in an old flannel. It looks a little too much like someone standing very still, watching the treeline.' : 'Straw stuffed in an old flannel. The crows aren\'t impressed, but the garden looks finished.'); break;
    default: lines.push(d.look || d.desc);
  }
  opts.push(leave, pick);
  sfx.blip();
  game.openOverlay(new Dialog(lines, opts));
  return true;
}

const FIRESIDE = [
  'The fire settles. Somewhere up the ridge, a whip-poor-will starts its one song.',
  'You watch the sparks go up until you lose them among the stars.',
  'Pine pitch pops. The smoke smells like every good night you ever had outdoors.',
  'An owl asks its question from the hemlocks. You don\'t have an answer either.',
  'The coals breathe. For a while, nothing needs doing.',
];

function restByFire(game: Game, x: number, y: number): void {
  const days = game.progress.days, day = game.clock.day;
  if (days.firepit === day) { sfx.blip(); game.toast('You\'ve had your sit by the fire today. It\'ll keep.'); return; }
  const m = game.cur;
  let bench = false;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (m.obj(x + dx, y + dy) === O.LOG_BENCH) bench = true;
  const gain = (lit(game) ? 45 : 25) + (bench ? 25 : 0);
  days.firepit = day;
  game.stamina = Math.min(game.maxStamina, game.stamina + gain);
  game.clock.minutes = Math.min(DAY_END - 10, game.clock.minutes + 30);
  sfx.crackle();
  game.openOverlay(new Dialog([
    `${bench ? 'You settle onto the log bench' : 'You sit on the ground'} by the ${lit(game) ? 'fire' : 'cold fire pit'} for half an hour.`,
    `${FIRESIDE[day % FIRESIDE.length]} (+${gain} energy${bench ? ', the bench helps' : ''})`,
  ]));
}

/** Overnight: hens arrive for a new coop; the morning's eggs. */
export function homesteadOvernight(game: Game): string[] {
  const out: string[] = [];
  const days = game.progress.days;
  let smoked = 0;
  for (const k of Object.keys(days)) {
    if (!k.startsWith('smoke:') || !(days[k] > 0)) continue;
    const to = SMOKES[k.slice(6)];
    if (to) { days[`smoked:${to}`] = (days[`smoked:${to}`] ?? 0) + days[k]; smoked += days[k]; }
    delete days[k];
  }
  if (smoked) out.push(`The smokehouse did its work overnight: ${smoked} thing${smoked === 1 ? '' : 's'} ready to take down.`);
  const hens = henMorning(game);
  if (hens) out.push(hens);
  return out;
}

function henMorning(game: Game): string | null {
  const coops = game.getMap(YARD).countPlaced(O.CHICKEN_COOP);
  if (!coops) return null;
  if (!game.progress.flags.has('hens')) {
    game.progress.flags.add('hens');
    game.progress.days.hens = game.clock.day;
    return `Esther Haddix came by at first light with three of her laying hens in a crate -- ${HENS.join(', ').replace(/, ([^,]*)$/, ' and $1')} -- and a sack of scratch. "They'll lay tomorrow, if you're nice to them."`;
  }
  if (coops > 1 && !game.progress.flags.has('hens2')) {
    game.progress.flags.add('hens2');
    return 'Esther Haddix came back with three more hens for the second coop -- Tammy, Reba and June -- "Every one of them named for a singer, same as the first three. Reba bosses. Let her."';
  }
  const n = eggsToday(game);
  return n ? `The hens are clucking: ${n} egg${n === 1 ? '' : 's'} in the coop.` : null;
}

/** Each frame: the cuckoo clock calls the hour while you're home. */
let lastHour = -1;
export function homesteadTick(game: Game): void {
  const hour = Math.floor(game.clock.minutes / 60);
  if (hour === lastHour) return;
  const first = lastHour < 0;
  lastHour = hour;
  if (first || game.cur.id !== CABIN || !game.cur.countPlaced(O.WALL_CLOCK)) return;
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  sfx.cuckoo(Math.min(4, h12));
}

/** Sprite for a decoration object (null for anything else). */
export function decoSprite(game: Game, o: number, x: number, y: number, time: number, night: boolean, season: number): Canv | null {
  if (!DECO_BY_OBJ[o]) return null;
  const h = (x * 31 + y * 17) % 7;
  switch (o) {
    case O.FIRE_PIT: return HS.firepit[lit(game) ? 1 + (Math.floor(time * 6 + h) % 2) : 0];
    case O.LOG_BENCH: return HS.bench[0];
    case O.CHICKEN_COOP: return HS.coop[game.progress.flags.has('hens') && !night && Math.floor(time * 0.5 + h) % 3 === 0 ? 1 : 0];
    case O.PICNIC_TABLE: return HS.picnic[0];
    case O.LANTERN_POST: return HS.lanternpost[night ? 1 : 0];
    case O.BIRDHOUSE: return HS.birdhouse[!night && Math.floor(time * 0.6 + h) % 4 === 0 ? 1 : 0];
    case O.SCARECROW: return HS.scarecrow[0];
    case O.PLANTER: return HS.planter[season];
    case O.WALL_PAINTING: return HS.painting[0];
    case O.WALL_PHOTO: return HS.photo[0];
    case O.WALL_PRINT: return HS.print[0];
    case O.WALL_POSTCARD: return BS.postcard[0];
    case O.WOLPERTINGER_CARVING: return BS.wolpertinger[0];
    case O.WALL_LIGHTHOUSE: return TS.print[0];
    case O.TIDE_BELL: return TS.tidebell[0];
    case O.WALL_MAP: return HS.parkmap[0];
    case O.WALL_SAMPLER: return HS.sampler[0];
    case O.WALL_QUILT: return HS.quilt[0];
    case O.WALL_BANJO: return HS.banjo[0];
    case O.WALL_ANTLERS: return HS.antlers[0];
    case O.WALL_CLOCK: return HS.cuckoo[game.clock.minutes % 60 < 3 ? 2 : Math.floor(time * 2) % 2];
    case O.ARMCHAIR: return HS.armchair[0];
    case O.FLOOR_LAMP: return HS.floorlamp[night || game.clock.phase() !== 'day' ? 1 : 0];
    case O.POTTED_FERN: return HS.fern[0];
    case O.PORCH_SWING: return HS.porchswing[time - swungAt < 8 ? Math.floor(time * (2.4 - (time - swungAt) * 0.2)) % 2 : 0];
    case O.BEE_SKEP: return HS.skep[!night && game.clock.season !== 'Winter' ? Math.floor(time * 4 + h) % 2 : 0];
    case O.SMOKEHOUSE: return HS.smokehouse[0];
    case O.ROOT_CELLAR: return HS.cellar[0];
    case O.HAMMOCK: return HS.hammock[Math.floor(time * 0.6 + h) % 2];
    case O.WEATHER_VANE: return HS.vane[game.clock.day % 2];
    case O.CARVING_MOTHMAN: return HS.carvemoth[0];
    case O.CARVING_SHEEPSQUATCH: return HS.carvesheep[0];
    case O.FLAGPOLE_HOME: return HS.flagpole[(game.progress.days.flag ?? 0) * 2 + (Math.floor(time * 2.5 + h) % 2)];
    case O.JACK_O_LANTERN: return HS.jack[night || game.clock.phase() !== 'day' ? 1 : 0];
    case O.PATH_STONE: return HS.pathstone[h % 3];
    case O.RECORD_PLAYER: return HS.record[game.progress.days.record ? Math.floor(time * 3) % 2 : 0];
    case O.RAG_RUG: return HS.ragrug[0];
    case O.PET_BED: return HS.petbed[0];
    case O.MANNEQUIN: return mannequinSprite(game.look, 'down', 0);
  }
  return null;
}

/** Light from fire pits, lantern posts and floor lamps. */
export function decoLight(game: Game, o: number, x: number, y: number, cx: number, cy: number, night: boolean): Light | null {
  if (o === O.FIRE_PIT && lit(game)) return { x: x * 16 + 8 - cx, y: y * 16 + 6 - cy, r: 58, flicker: true };
  if (o === O.LANTERN_POST && night) return { x: x * 16 + 12 - cx, y: y * 16 - 4 - cy, r: 42, flicker: true };
  if (o === O.JACK_O_LANTERN && game.clock.phase() !== 'day') return { x: x * 16 + 8 - cx, y: y * 16 + 8 - cy, r: 26, flicker: true };
  if (o === O.FLOOR_LAMP && game.clock.phase() !== 'day') return { x: x * 16 + 8 - cx, y: y * 16 - 4 - cy, r: 36 };
  return null;
}

/** Smoke curling from lit fire pits (the game's ambience loop calls this). */
export function fireSmoke(game: Game): Array<[number, number]> {
  const m = game.cur;
  if (m.id !== YARD) return [];
  const out: Array<[number, number]> = [];
  if (lit(game)) for (const [i, o] of m.placed) if (o === O.FIRE_PIT) out.push([(i % m.w) * 16 + 8, Math.floor(i / m.w) * 16 + 4]);
  const smoking = Object.keys(game.progress.days).some((k) => k.startsWith('smoke:') && game.progress.days[k] > 0);
  if (smoking) for (const [i, o] of m.placed) if (o === O.SMOKEHOUSE) out.push([(i % m.w) * 16 + 8, Math.floor(i / m.w) * 16 - 8]);
  return out;
}

/** The hens scratching about in front of their coop by day. */
export function henDrawables(game: Game, time: number, cx: number, cy: number): Array<{ y: number; fn: (g: CanvasRenderingContext2D) => void }> {
  const m = game.cur;
  if (m.id !== YARD || !game.progress.flags.has('hens')) return [];
  const mins = game.clock.minutes;
  if (mins < 390 || mins > 1170) return []; // roosting
  const out: Array<{ y: number; fn: (g: CanvasRenderingContext2D) => void }> = [];
  let coopN = 0;
  for (const [i, o] of m.placed) {
    if (o !== O.CHICKEN_COOP) continue;
    const bx = (i % m.w) * 16, by = Math.floor(i / m.w) * 16;
    const n = coopN++ === 0 ? 3 : 1;
    for (let k = 0; k < n; k++) {
      const t = time * 0.25 + k * 2.1 + coopN * 5;
      const hx = bx + 4 + Math.round(Math.sin(t) * 14 + Math.sin(t * 2.3) * 4), hy = by + 18 + Math.round((Math.cos(t * 0.8) + 1) * 7);
      const peck = Math.floor(time * 3 + k) % 5 === 0 ? 1 : 0;
      const flip = Math.cos(t) * 14 + Math.cos(t * 2.3) * 9 < 0;
      const tx = Math.floor((hx + 4) / 16), ty = Math.floor((hy + 6) / 16);
      if (m.blocked(tx, ty) && m.obj(tx, ty) !== O.CHICKEN_COOP) continue;
      out.push({ y: hy + 8, fn: (g) => {
        const img = HS.hen[peck + (flip ? 2 : 0)];
        g.drawImage(img, hx - cx, hy - cy);
      } });
    }
  }
  return out;
}

/** Things set out on a map, for refunds when a room is rebuilt. */
export function decoItemFor(o: number): string | null { return DECO_BY_OBJ[o]?.item ?? null; }

/** The record on the turntable, while you're home (music track id), else null. */
export function recordTrack(game: Game): string | null {
  const r = game.progress.days.record ?? 0;
  if (!r || game.cur.id !== CABIN || !game.cur.countPlaced(O.RECORD_PLAYER)) return null;
  return RECORDS[r - 1]?.[1] ?? null;
}

/** Which flag an eaves decoration sets. */
const eavesFlag = (item: string) => (item === 'deco_pennants' ? 'pennants' : 'xmas_lights');

/** The Alpine Pennant Line along the cabin eaves (year-round; the Christmas lights take the eaves in their season). */
function pennantLine(game: Game, time: number, cx: number, cy: number): { y: number; fn: (g: CanvasRenderingContext2D) => void } | null {
  const m = game.cur;
  if (m.id !== YARD || !game.progress.flags.has('pennants')) return null;
  const cab = m.def.structures.find((s) => s.kind === 'cabin');
  if (!cab) return null;
  const cols = ['#c44545', '#d8e8c8', '#f4e4b8', '#2d5a4c'];
  const x0 = cab.x * 16, ey = (cab.y + cab.h) * 16 - 96 + 52;
  return { y: (cab.y + cab.h) * 16 + 0.5, fn: (g) => {
    for (let k = 0, x = x0 + 2; x < x0 + cab.w * 16 - 4; x += 6, k++) {
      const sag = Math.round(Math.sin((x - x0) * 0.3) * 1.2) + 1;
      const flap = Math.sin(time * 4 + k) > 0.6 ? 1 : 0;
      g.fillStyle = '#16262e'; g.fillRect(x - cx, ey + sag - cy - 1, 6, 1);
      g.fillStyle = cols[k % cols.length];
      g.fillRect(x - cx + 1, ey + sag - cy, 4, 2); g.fillRect(x - cx + 2, ey + sag - cy + 2, 2 + flap, 1); g.fillRect(x - cx + 2, ey + sag - cy + 3, 1, 1);
    }
  } };
}

/** Christmas lights along the cabin eaves (late fall through Old Christmas, from dusk). */
export function eaveLights(game: Game, time: number, cx: number, cy: number): { y: number; fn: (g: CanvasRenderingContext2D) => void } | null {
  const m = game.cur;
  if (m.id !== YARD || !game.progress.flags.has('xmas_lights') || !candleSeason(seasonIdx(game), game.clock.dayOfSeason)) return pennantLine(game, time, cx, cy);
  const cab = m.def.structures.find((s) => s.kind === 'cabin');
  if (!cab) return null;
  const on = game.clock.minutes >= 16 * 60 + 30;
  const cols = ['#c44545', '#f4e4b8', '#6b82b8', '#8ec488', '#d99b52'];
  const x0 = cab.x * 16, ey = (cab.y + cab.h) * 16 - 96 + 54;
  return { y: (cab.y + cab.h) * 16 + 0.5, fn: (g) => {
    for (let k = 0, x = x0 + 2; x < x0 + cab.w * 16 - 2; x += 5, k++) {
      const sag = Math.round(Math.sin((x - x0) * 0.35) * 1.2) + 1;
      g.fillStyle = '#16262e'; g.fillRect(x - cx, ey + sag - cy - 1, 5, 1);
      const tw = on && (Math.floor(time * 1.5 + k * 0.7) % 7 !== 0);
      g.fillStyle = tw ? cols[k % cols.length] : '#1f3a3d';
      g.fillRect(x - cx + 1, ey + sag - cy, 2, 2);
    }
  } };
}

/** Light pools for the eave lights at night. */
export function eaveLightSources(game: Game, cx: number, cy: number): Light[] {
  const m = game.cur;
  if (m.id !== YARD || !game.progress.flags.has('xmas_lights') || !candleSeason(seasonIdx(game), game.clock.dayOfSeason) || game.clock.minutes < 16 * 60 + 30) return [];
  const cab = m.def.structures.find((s) => s.kind === 'cabin');
  if (!cab) return [];
  const ey = (cab.y + cab.h) * 16 - 96 + 56;
  return [0.2, 0.5, 0.8].map((f) => ({ x: cab.x * 16 + cab.w * 16 * f - cx, y: ey - cy, r: 26, flicker: true }));
}
