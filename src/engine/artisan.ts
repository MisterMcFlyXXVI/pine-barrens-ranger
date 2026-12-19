/**
 * Artisan machines, tree taps, cellar aging racks, the home darkroom, the
 * pantry, the keepsake shelf, and building the cabin's new rooms (data in
 * src/data/artisan.ts).
 */
import { applyFarm, barnSiteBlocked } from './farm';
import type { Game } from './game';
import type { MapId } from '../data/mapgen';
import { O, T } from '../data/tiles';
import { ITEMS } from '../data/items';
import { ACADIAN_FLAG, ACADIAN_TEXT } from '../data/tobacco';
import { MACHINES, TAP_YIELD, AGEABLE, CELLAR_BONUS, AGE_DAYS, CABIN_UPGRADES, UPGRADE_BY_ID, type MachineId, type Process, type UpgradeId } from '../data/artisan';
import { Dialog, type Choice } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { gainXp, prof, skillLevel, QNAME } from './skills';
import { haveCount } from './materials';
import { dropFilm, collectFilm } from './film';
import { hearts } from './friends';

/* ------------------------------------------------------------------ */
/* Save state                                                          */
/* ------------------------------------------------------------------ */

export interface MachineState { out: string; n: number; ready: number }
export interface RackState { id: string; q: 0 | 1 | 2; since: number }
export interface ArtisanSave {
  machines: Record<string, MachineState>;
  taps: Record<string, number>;
  racks: Record<string, RackState>;
}
export const freshArtisan = (): ArtisanSave => ({ machines: {}, taps: {}, racks: {} });

const key = (map: MapId, i: number) => `${map}:${i}`;

export const MACHINE_OF: Record<number, MachineId> = {
  [O.KETTLE]: 'kettle', [O.CIDER_PRESS]: 'press', [O.SORGHUM_MILL]: 'mill', [O.CANNING_RACK]: 'canner', [O.STILL]: 'still',
  [O.BUTTER_CHURN]: 'churn', [O.CHEESE_PRESS]: 'cheese', [O.COKE_OVEN]: 'coke',
  [O.DRYING_RACK]: 'drying', [O.WHISKEY_BARREL]: 'barrel', [O.SEASONED_BARREL]: 'seasoned',
};

/** Consume ingredients: bag first, then the crate, then the pantry. */
function take(game: Game, inputs: Array<[string, number]>): void {
  for (const [id, n] of inputs) {
    let left = n;
    for (const box of [game.inv, game.storage, game.pantry]) {
      const k = Math.min(left, box.count(id));
      if (k) { box.remove(id, k); left -= k; }
    }
  }
}

const canMake = (game: Game, r: Process) => r.inputs.every(([id, n]) => haveCount(game, id) >= n);
const daysFor = (game: Game, d: number) => (prof(game, 'cellar') ? Math.max(1, Math.ceil(d * 0.75)) : d);

/* ------------------------------------------------------------------ */
/* Machines                                                            */
/* ------------------------------------------------------------------ */

/** 0 = idle, 1 = working, 2 = ready (for the sprite). */
export function machineState(game: Game, map: MapId, i: number): 0 | 1 | 2 {
  const s = game.progress.artisan.machines[key(map, i)];
  if (!s) return 0;
  return game.clock.day >= s.ready ? 2 : 1;
}

/** Press A on a machine: collect, check on it, or start a batch. `pickUp` hands the machine back to the bag. */
export function machineInteract(game: Game, x: number, y: number, pickUp: () => void): boolean {
  const m = game.cur, i = m.idx(x, y), id = MACHINE_OF[m.obj(x, y)];
  if (!id) return false;
  const def = MACHINES[id], k = key(m.id, i), st = game.progress.artisan.machines[k];
  if (st && game.clock.day >= st.ready) {
    const left = game.inv.add(st.out, st.n);
    if (left) game.storage.add(st.out, left);
    delete game.progress.artisan.machines[k];
    gainXp(game, 'homestead', 6 * st.n);
    sfx.harvest();
    game.particles.sparkle(x * 16 + 8, y * 16 + 4);
    game.toast(`${st.n} ${ITEMS[st.out].name} from the ${def.name.toLowerCase()}.${left ? ' (Some went to your Storage Crate.)' : ''}`);
    barrelTurns(game, id, i);
    return true;
  }
  if (st) {
    const d = st.ready - game.clock.day;
    sfx.blip();
    game.openOverlay(new Dialog([`The ${def.name.toLowerCase()} is ${def.verb}: ${st.n} ${ITEMS[st.out].name}, ready ${d <= 1 ? 'tomorrow morning' : `in ${d} days`}.`]));
    return true;
  }
  const choices: Choice[] = def.recipes.filter((r) => canMake(game, r)).map((r) => ({
    label: `${r.inputs.map(([iid, n]) => `${n} ${ITEMS[iid].name}`).join(' + ')}`.slice(0, 34),
    fn: () => {
      take(game, r.inputs);
      const days = daysFor(game, r.days);
      const n = r.n + (r.out === 'apple_butter' && game.keepsake('copper_ladle') ? 1 : 0);
      game.progress.artisan.machines[k] = { out: r.out, n, ready: game.clock.day + days };
      sfx.plant();
      game.toast(`The ${def.name.toLowerCase()} is ${def.verb}. ${n} ${ITEMS[r.out].name} in ${days} day${days > 1 ? 's' : ''}.`);
    },
  }));
  choices.push({ label: 'Pick it up', fn: pickUp });
  choices.push({ label: 'Never mind', fn: () => undefined });
  const menu = def.recipes.map((r) => `${r.inputs.map(([iid, n]) => `${n} ${ITEMS[iid].name}`).join(' + ')} -> ${r.n} ${ITEMS[r.out].name} (${daysFor(game, r.days)}d)`);
  sfx.blip();
  game.openOverlay(new Dialog([`${def.name.toUpperCase()}. ${menu.join('. ')}.${choices.length > 2 ? '' : ' (You don\'t have what any of these need yet.)'}`], choices));
  return true;
}

/**
 * The whiskey barrel's loop: a fresh barrel that has given up its whiskey is
 * seasoned (its own object, so it keeps that through a save or a pick-up);
 * a seasoned barrel that has given up its Perique is fresh again. The first
 * Perique ever is the rare achievement and the censer.
 */
function barrelTurns(game: Game, id: MachineId, i: number): void {
  const m = game.cur;
  if (id === 'barrel') {
    m.placeObject(i, O.SEASONED_BARREL);
    game.toast('The barrel smells of whiskey now: a Seasoned Whiskey Barrel, ready for Cured Golden Burley.');
  } else if (id === 'seasoned') {
    m.placeObject(i, O.WHISKEY_BARREL);
    if (!game.progress.flags.has(ACADIAN_FLAG)) {
      game.progress.flags.add(ACADIAN_FLAG);
      const left = game.inv.add('perique_censer', 1);
      if (left) game.storage.add('perique_censer', left);
      gainXp(game, 'homestead', 60);
      sfx.levelUp();
      game.openOverlay(new Dialog([...ACADIAN_TEXT]));
    }
  }
}

/* ------------------------------------------------------------------ */
/* Tree taps                                                           */
/* ------------------------------------------------------------------ */

function treeKind(o: number): keyof typeof TAP_YIELD | null {
  return o === O.MAPLE ? 'maple' : o === O.BIRCH ? 'birch' : o === O.PINE ? 'pine' : null;
}

export function isTapped(game: Game, map: MapId, i: number): boolean { return key(map, i) in game.progress.artisan.taps; }

/** Use a Tree Tap on the tree you face. */
export function tapTree(game: Game, tx: number, ty: number): boolean {
  const m = game.cur, kind = treeKind(m.obj(tx, ty));
  if (!kind) { sfx.error(); game.notice('Face a sugar maple, a sweet birch or a pitch pine to tap it.'); return true; }
  if (m.def.indoor || m.id.startsWith('MINE')) return true;
  const k = key(m.id, m.idx(tx, ty));
  if (k in game.progress.artisan.taps) { game.notice('That tree already has a tap in it.'); return true; }
  game.progress.artisan.taps[k] = game.clock.day;
  game.inv.remove('tree_tap', 1);
  sfx.chop();
  game.toast(`You drive a spile into the ${TAP_YIELD[kind].name} and hang the pail. Check back in ${TAP_YIELD[kind].every} days.`);
  return true;
}

/** Press A on a tapped tree: collect, or take the tap back. */
export function tapInteract(game: Game, tx: number, ty: number): boolean {
  const m = game.cur, kind = treeKind(m.obj(tx, ty));
  if (!kind) return false;
  const k = key(m.id, m.idx(tx, ty)), last = game.progress.artisan.taps[k];
  if (last === undefined) return false;
  const y = TAP_YIELD[kind];
  // Maple sap runs best in the late-winter thaw and spring.
  const every = kind === 'maple' && (game.clock.season === 'Spring' || game.clock.season === 'Winter') ? 1 : y.every;
  if (game.clock.day - last >= every) {
    const n = 1 + (Math.random() < 0.3 ? 1 : 0);
    if (!game.inv.canFit(y.out)) { sfx.error(); game.notice('Your bag is full.'); return true; }
    game.inv.add(y.out, n);
    game.progress.artisan.taps[k] = game.clock.day;
    gainXp(game, 'homestead', 4);
    sfx.harvest();
    game.toast(`${n} ${ITEMS[y.out].name} from the pail.`);
    return true;
  }
  sfx.blip();
  game.openOverlay(new Dialog([`The pail on the ${y.name} is filling, drip by drip. Back in ${every - (game.clock.day - last)} day${every - (game.clock.day - last) > 1 ? 's' : ''}.`], [
    { label: 'Leave it be', fn: () => undefined },
    { label: 'Take the tap down', fn: () => { delete game.progress.artisan.taps[k]; game.inv.add('tree_tap', 1); sfx.chop(); } },
  ]));
  return true;
}

/* ------------------------------------------------------------------ */
/* Cellar aging racks                                                  */
/* ------------------------------------------------------------------ */

function rackQuality(game: Game, r: RackState): 0 | 1 | 2 {
  const step = prof(game, 'cellar') ? Math.ceil(AGE_DAYS * 0.75) : AGE_DAYS;
  return Math.min(2, r.q + Math.floor((game.clock.day - r.since) / step)) as 0 | 1 | 2;
}

export function rackInteract(game: Game, tx: number, ty: number): boolean {
  const m = game.cur, k = key(m.id, m.idx(tx, ty)), r = game.progress.artisan.racks[k];
  if (r) {
    const q = rackQuality(game, r);
    const days = game.clock.day - r.since;
    sfx.blip();
    game.openOverlay(new Dialog([`${q ? `${QNAME[q]} ` : ''}${ITEMS[r.id].name}, aging ${days} day${days === 1 ? '' : 's'} on the rack.${q >= 2 ? ' It will not get any better than this.' : ` Another step in about ${(prof(game, 'cellar') ? Math.ceil(AGE_DAYS * 0.75) : AGE_DAYS) - (days % (prof(game, 'cellar') ? Math.ceil(AGE_DAYS * 0.75) : AGE_DAYS))} days.`}`], [
      { label: 'Take it down', fn: () => {
        if (!game.inv.canFit(r.id, q)) { sfx.error(); game.notice('Your bag is full.'); return; }
        game.inv.add(r.id, 1, q);
        let bonus = 0;
        if (prof(game, 'cellar') && CELLAR_BONUS.has(r.id) && Math.random() < 0.25) {
          const left = game.inv.add(r.id, 1, q);
          if (left) game.storage.add(r.id, left);
          bonus = 1;
        }
        delete game.progress.artisan.racks[k]; sfx.harvest();
        if (q > r.q) gainXp(game, 'homestead', 10 * (q - r.q));
        if (bonus) game.toast(`Cellar Master: the ${ITEMS[r.id].name.toLowerCase()} came off the rack with an extra piece!`);
      } },
      { label: 'Leave it to age', fn: () => undefined },
    ]));
    return true;
  }
  const stacks = game.inv.slots.map((s, i) => [s, i] as const).filter(([s]) => s && AGEABLE.has(s.id) && (s.q ?? 0) < 2);
  if (!stacks.length) { sfx.blip(); game.openOverlay(new Dialog(['An oak aging rack. Set a jar or jug of apple butter, cider, syrup or lantern fuel, or a wheel of cheese or Tidewater butter, here and the cellar will do the rest: plain to Silver, Silver to Gold, a week at a time. (Cellar Master: 25% faster, and Tidewater cheese and butter sometimes give an extra piece.)'])); return true; }
  const openPage = (from: number): void => {
    const page = stacks.slice(from, from + 5);
    const choices: Choice[] = page.map(([s, i]) => ({ label: `${s!.q ? `${QNAME[s!.q]} ` : ''}${ITEMS[s!.id].name}`, fn: () => {
      game.progress.artisan.racks[k] = { id: s!.id, q: s!.q ?? 0, since: game.clock.day };
      game.inv.removeAt(i, 1);
      sfx.knock();
      game.toast(`You set the ${ITEMS[s!.id].name.toLowerCase()} on the rack.`);
    } }));
    const rest = stacks.length - (from + page.length);
    if (rest > 0) choices.push({ label: `More to choose (${rest} more)`, fn: () => openPage(from + 5) });
    choices.push({ label: 'Never mind', fn: () => undefined });
    game.openOverlay(new Dialog([from ? `Set something on the rack to age? (${from + 1}-${from + page.length} of ${stacks.length})` : 'Set something on the rack to age?'], choices));
  };
  openPage(0);
  return true;
}

/* ------------------------------------------------------------------ */
/* The home darkroom                                                   */
/* ------------------------------------------------------------------ */

/** The darkroom bench in the Side Study: develop overnight at home; read them yourself at Folklore 6. */
export function darkroomInteract(game: Game): void {
  const p = game.progress, f = p.film;
  if (!p.flags.has('darkroom_taught')) {
    if (hearts(game, 'clara') >= 3) {
      p.flags.add('darkroom_taught');
      const left = game.inv.add('darkroom_chems', 6);
      if (left) game.storage.add('darkroom_chems', left);
      sfx.trustChime();
      game.openOverlay(new Dialog([
        'Amara came up on Sunday to see the study and stayed three hours. She rewired the safelight, labelled every bottle, and made you develop a roll of nothing until you stopped flinching at the timer.',
        'AMARA: "Developer, stop, fixer, wash. Same as mine, smaller sink. Bring me the strips if you can\'t read them. I mean it. I like reading them."',
        '(The darkroom is yours. You got six packets of Developer & Fixer; Caleb stocks more. Each roll takes one.)',
      ]));
      return;
    }
    sfx.blip();
    game.openOverlay(new Dialog(['A sink, a timer, three trays and a dark red bulb. You know what it is for. You do not know how to use it without ruining a roll. Amara would have to show you. (Get to know Dr. Okafor: 3 hearts.)']));
    return;
  }
  const opts: Choice[] = [];
  if (f.exposed > 0) {
    const chems = haveCount(game, 'darkroom_chems');
    if (chems >= f.exposed) opts.push({ label: `Develop ${f.exposed} roll${f.exposed > 1 ? 's' : ''} overnight`, fn: () => {
      take(game, [['darkroom_chems', f.exposed]]);
      const n = dropFilm(game);
      sfx.water();
      game.toast(`${n} roll${n > 1 ? 's' : ''} in the tank. The negatives will be hanging to dry in the morning.`);
    } });
    else opts.push({ label: `Need ${f.exposed} Developer & Fixer (have ${chems})`, fn: () => undefined });
  }
  if (f.strips > 0) {
    if (skillLevel(game, 'folklore') >= 6) opts.push({ label: `Read ${f.strips} strip${f.strips > 1 ? 's' : ''} yourself`, fn: () => {
      const pages = collectFilm(game).filter((pg) => !/^(DR\. OKAFOR|AMARA)|Amara /.test(pg));
      sfx.open();
      game.openOverlay(new Dialog(['You hold the strips up to the safelight and read them the way Amara taught you, slowly, background first.', ...pages]));
    } });
    else opts.push({ label: 'Take the strips to Amara', fn: () => game.toast('The strips are dry. Amara reads them better than you can yet (or reach Folklore 6 to read them here).') });
  }
  opts.push({ label: 'Leave it', fn: () => undefined });
  sfx.blip();
  game.openOverlay(new Dialog([`THE DARKROOM. Exposed rolls on you: ${f.exposed}. In the tank: ${f.dropRolls}. Dry strips: ${f.strips}. Developer & Fixer: ${haveCount(game, 'darkroom_chems')}.`], opts));
}

/** The keepsake shelf in the study: everything people have given you. */
export function keepsakeShelf(game: Game): void {
  const ids = new Set<string>();
  for (const box of [game.inv, game.storage, game.pantry]) for (const s of box.slots) if (s && ITEMS[s.id]?.kind === 'keepsake') ids.add(s.id);
  sfx.blip();
  game.openOverlay(new Dialog(ids.size
    ? ['THE KEEPSAKE SHELF.', ...[...ids].map((id) => `${ITEMS[id].name}: ${ITEMS[id].desc}`)]
    : ['An empty shelf, dusted and waiting. The things people give you will find their way here.']));
}

/* ------------------------------------------------------------------ */
/* Building the new rooms                                               */
/* ------------------------------------------------------------------ */

export const upgradeBuilt = (game: Game, id: UpgradeId) => game.progress.flags.has(`cabin_${id}`);
export const upgradePending = (game: Game, id: UpgradeId) => game.progress.days[`build_${id}`] !== undefined && !upgradeBuilt(game, id);

/** Why an upgrade can't be ordered yet (or null). */
export function upgradeBlocked(game: Game, id: UpgradeId): string | null {
  const u = UPGRADE_BY_ID[id];
  if (upgradeBuilt(game, id)) return 'Built.';
  if (upgradePending(game, id)) return 'Caleb is working on it: done tomorrow morning.';
  if (u.needs && !upgradeBuilt(game, u.needs)) return `Needs the ${UPGRADE_BY_ID[u.needs].name} first.`;
  if (id === 'barn') return barnSiteBlocked(game);
  return null;
}

/** Order an upgrade: pay now, Caleb builds it overnight. */
export function orderUpgrade(game: Game, id: UpgradeId): void {
  const u = UPGRADE_BY_ID[id];
  const why = upgradeBlocked(game, id);
  if (why) { sfx.error(); game.toast(why); return; }
  if (game.gold < u.gold) { sfx.error(); game.toast(`Not enough gold: the ${u.name} costs ${u.gold}g.`); return; }
  const short = u.mats.filter(([iid, n]) => haveCount(game, iid) < n);
  if (short.length) { sfx.error(); game.toast(`Still need: ${short.map(([iid, n]) => `${n - haveCount(game, iid)} ${ITEMS[iid].name}`).join(', ')}.`); return; }
  game.gold -= u.gold;
  take(game, u.mats);
  game.progress.days[`build_${id}`] = game.clock.day + 1;
  sfx.fanfare();
  game.toast(`Caleb will build your ${u.name} overnight. It will be ready in the morning.`);
}

/** Overnight: finished rooms. */
export function upgradesOvernight(game: Game): string[] {
  const out: string[] = [];
  for (const u of CABIN_UPGRADES) {
    const d = game.progress.days[`build_${u.id}`];
    if (d !== undefined && !upgradeBuilt(game, u.id) && game.clock.day >= d) {
      game.progress.flags.add(`cabin_${u.id}`);
      out.push(`NEW: ${u.name}. ${u.done}`);
    }
  }
  if (out.length) applyUpgrades(game);
  return out;
}

/** Doors in the cabin walls, the cellar stairs and the shed door: opened (or closed) to match the save. Idempotent. */
export function applyUpgrades(game: Game): void {
  const cab = game.getMap('CABIN_INTERIOR');
  const door = (x: number, y: number, on: boolean, ground: number, closed: number, to: MapId, tx: number, ty: number, dir: 'left' | 'right' | 'up' | 'down') => {
    const i = cab.idx(x, y);
    cab.def.ground[i] = on ? ground : closed;
    const at = cab.def.portals.findIndex((p) => p.x === x && p.y === y);
    if (on && at < 0) cab.def.portals.push({ x, y, w: 1, h: 1, to, tx, ty, dir, closedMsg: '' });
    if (!on && at >= 0) cab.def.portals.splice(at, 1);
  };
  door(0, 5, upgradeBuilt(game, 'kitchen'), T.DOOR, T.WALL_SIDE, 'CABIN_KITCHEN', 7, 5, 'left');
  door(12, 4, upgradeBuilt(game, 'study'), T.DOOR, T.WALL_SIDE, 'CABIN_STUDY', 1, 4, 'right');
  door(2, 9, upgradeBuilt(game, 'cellar'), T.STAIRS, T.FLOOR, 'CABIN_CELLAR', 7, 4, 'left');
  // Caleb's mantel plaque, from his first year-end visit on.
  {
    const i = cab.idx(8, 1), on = Object.keys(game.progress.digs.stars).length > 0;
    if (on && cab.objects[i] === O.NONE) cab.objects[i] = O.STAR_PLAQUE;
    if (!on && cab.objects[i] === O.STAR_PLAQUE) cab.objects[i] = O.NONE;
  }
  // The old tool shed becomes the Artisan Shed.
  const yard = game.getMap('CABIN_YARD');
  const shed = yard.def.structures.find((s) => s.kind === 'shed');
  if (shed) {
    const on = upgradeBuilt(game, 'shed');
    shed.open = on;
    const di = yard.idx(shed.door.x, shed.door.y);
    yard.objects[di] = on ? O.NONE : O.BLOCK;
    const at = yard.def.portals.findIndex((p) => p.x === shed.door.x && p.y === shed.door.y);
    if (on && at < 0) yard.def.portals.push({ x: shed.door.x, y: shed.door.y, w: 1, h: 1, to: 'ARTISAN_SHED', tx: 5, ty: 6, dir: 'up', closedMsg: '' });
    if (!on && at >= 0) yard.def.portals.splice(at, 1);
  }
  // The small barn and its paddock.
  applyFarm(game);
}
