/**
 * Elevation on foot: one-way rock ledges you hop down (Pokémon-style), and rope
 * pitches up cliff faces for anyone carrying a Climbing Rope. Ropes only ever lead
 * to optional places (nooks, lookouts, shortcuts); every road a story needs has steps.
 */
import type { Game } from './game';
import type { Dir } from '../util';
import type { Climb } from '../data/mapgen';
import { O, T, objProps } from '../data/tiles';
import { sfx } from '../audio/sfx';
import { Dialog } from '../ui/menus';
import { gainXp } from './skills';
import { note } from './mine';
import { isMineMap } from '../data/mine';
import { cramponsOn } from './rail';
import { tierShort } from './forge';

export const ROPE = 'climbing_rope';

/** What to do when the current move finishes. */
let pending: { kind: 'hop' } | { kind: 'climb'; c: Climb; up: boolean } | null = null;

const hasRope = (game: Game) => game.inv.count(ROPE) > 0;

/** A move onto a ledge: hop down if heading south, otherwise a bump and a hint. Returns true if handled. */
export function ledgeStep(game: Game, d: Dir, nx: number, ny: number): boolean {
  const m = game.cur, p = game.player;
  if (m.ground(nx, ny) !== T.LEDGE) return false;
  if (d !== 'down') {
    if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.45; }
    game.notice('A rock ledge, too high to climb back up. Ledges only go one way: down. Look for steps or a switchback.');
    p.chain = false;
    return true;
  }
  let ly = ny;
  while (m.ground(nx, ly) === T.LEDGE && ly - ny < 6) ly++;
  if (m.blocked(nx, ly, game.hasWaders()) || m.portalAt(nx, ly) || game.townsfolk.at(m.id, nx, ly)) {
    if (p.bumpCd <= 0) { sfx.bump(); p.bumpCd = 0.45; }
    p.chain = false;
    return true;
  }
  sfx.swing();
  p.beginHop(nx, ly, ly - p.ty);
  p.chain = false;
  pending = { kind: 'hop' };
  return true;
}

/** The rope pitch you're facing: from below (looking up the face) or from the piton at the rim (looking down). */
function climbAt(game: Game, tx: number, ty: number): { c: Climb; up: boolean } | null {
  const p = game.player;
  for (const c of game.cur.def.climbs ?? []) {
    if (p.tx !== c.x || tx !== c.x) continue;
    if (p.ty === c.bottom && ty === c.bottom - 1) return { c, up: true };
    if (p.ty === c.top && ty === c.top + 1) return { c, up: false };
  }
  return null;
}

export function climbPrompt(game: Game, tx: number, ty: number): string | null {
  const at = climbAt(game, tx, ty);
  if (!at) return null;
  return at.c.free || hasRope(game) ? (at.up ? 'CLIMB UP' : 'CLIMB DOWN') : 'LOOK';
}

export function climbInteract(game: Game, tx: number, ty: number): boolean {
  const at = climbAt(game, tx, ty);
  if (!at) return false;
  const { c, up } = at, p = game.player, m = game.cur;
  if (!c.free && !hasRope(game)) {
    sfx.blip();
    game.openOverlay(new Dialog([up
      ? 'An old iron piton is driven into the rim above, and a rotten rope hangs down the rock from it, too frayed to trust.'
      : 'An old iron piton is driven into the rock at your feet. A rotten rope hangs from it down the face, too frayed to trust.',
    'With a Climbing Rope of your own clipped to it you could go ' + (up ? 'up' : 'down') + '. (The Outfitter sells them, or braid one on the Workbench from Plant Fiber.)']));
    return true;
  }
  const dest = up ? c.top : c.bottom;
  if (m.blocked(c.x, dest, false) || game.townsfolk.at(m.id, c.x, dest)) { sfx.bump(); return true; }
  const wet = ['RAIN', 'STORM', 'SNOW'].includes(game.weatherNow());
  // Alpine Crampons (the Rail Pass kit): half the energy, and no slick-rock penalty.
  const crampons = cramponsOn(game);
  const cost = Math.max(1, Math.round((up ? 4 : 2) * (wet && !c.free && !crampons ? 2 : 1) * (crampons ? 0.5 : 1)));
  if (game.stamina < cost) { game.notice('Your arms are shaking. Rest or eat something before you climb.'); sfx.error(); return true; }
  game.stamina -= cost;
  if (wet && !crampons && !game.progress.flags.has('climb_wet')) { game.progress.flags.add('climb_wet'); game.toast('The rock is slick. Climbing in the wet takes twice the energy.'); }
  p.dir = up ? 'up' : 'down';
  if (c.free === 'ladder') sfx.creak(); else if (c.free === 'roots') sfx.rustle(); else sfx.chain();
  p.beginClimb(c.x, dest, Math.abs(dest - p.ty), !!c.free);
  p.chain = false;
  pending = { kind: 'climb', c, up };
  return true;
}

/**
 * One-line reason a blocked step is refused, naming the exact missing tool or state
 * (briar scythe tier, deadfall axe tier, boulder pickaxe tier, Bog Waders, Climbing Rope,
 * the locked Lamp House). Null for plain terrain walls. Call from the movement bump.
 */
export function gateRefusal(game: Game, nx: number, ny: number): string | null {
  const m = game.cur;
  const g = m.ground(nx, ny), o = m.obj(nx, ny), props = objProps(o);
  if (g === T.SHALLOW || g === T.SPRING) return 'Deep, cold muck. You need Bog Waders to wade through (Caleb\'s Outfitter in town).';
  if (g === T.CLIFF) {
    const pitch = (m.def.climbs ?? []).some((c) => c.x === nx && ny < c.bottom && ny > c.top);
    if (pitch) return hasRope(game)
      ? 'An old rope pitch. Face it and press A to climb.'
      : 'A sheer rock face with an old rope pitch. You need a Climbing Rope (the Outfitter sells them, or braid one on the Workbench from Plant Fiber).';
    return 'A sheer rock face. Look for stone steps or a switchback trail.';
  }
  if (g === T.LEDGE) return 'A rock ledge, too high to climb back up. Ledges only go one way: down. Look for steps or a switchback.';
  if (props.solid) {
    if (o === O.LAMP_HOUSE) return 'The lamp house is padlocked. Restore the No. 3 Mine in the Town Restoration Ledger (Caleb\'s Lamp-House Key and the story\'s end) to open it.';
    const short = props.tool ? tierShort(game, props.tool, o) : null;
    if (short) return `It barely marks the ${props.name.toLowerCase()}. You need a ${short} (Caleb\'s forge).`;
    if (m.def.sealed?.has(m.idx(nx, ny))) return 'This one has stood here longer than the town. Leave it be.';
  }
  return null;
}

/** Called when a move completes (before portals and pickups). */
export function landed(game: Game): void {
  const done = pending;
  pending = null;
  if (!done) return;
  const p = game.player, f = game.progress.flags;
  if (done.kind === 'hop') {
    sfx.bump();
    game.particles.dust(p.tx * 16 + 8, p.ty * 16 + 15, 'down');
    game.shake(0.08);
    if (!f.has('tut_ledge')) { f.add('tut_ledge'); game.toast('You hopped down a ledge. Ledges are one-way: quick down, the long way back up.'); }
    return;
  }
  sfx.rustle();
  game.particles.dust(p.tx * 16 + 8, p.ty * 16 + 15, done.up ? 'up' : 'down');
  const key = `climbed_${game.cur.id}_${done.c.x}_${done.c.top}`;
  if (!f.has(key)) {
    f.add(key);
    gainXp(game, 'fieldcraft', 12);
    if (done.up) game.toast(`You climbed up to ${done.c.name}.`);
  }
  if (done.c.free === 'ladder' && isMineMap(game.cur.id)) note(game, 'manway');
  if (done.up && done.c.reveal) game.cur.reveal(p.tx, p.ty, done.c.reveal);
}
