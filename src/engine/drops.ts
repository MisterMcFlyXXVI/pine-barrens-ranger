/**
 * Items set down from the bag lie on the ground where you left them. One pile per tile:
 * face a pile and press A to pick it up. Piles are saved with your progress.
 */
import type { Game } from './game';
import type { MapId } from '../data/mapgen';
import { ITEMS } from '../data/items';
import { O } from '../data/tiles';
import { isMineMap } from '../data/mine';
import { ICON } from '../graphics/sprites';
import { sfx } from '../audio/sfx';
import { voice } from '../data/voice';

export interface GroundDrop {
  map: MapId;
  x: number;
  y: number;
  id: string;
  n: number;
  /** 0 plain, 1 silver, 2 gold: kept so a dropped Gold crop is still Gold. */
  q: 0 | 1 | 2;
}

/** The pile on this tile of the current map, if any. */
export function dropAt(game: Game, x: number, y: number): GroundDrop | null {
  return game.progress.drops.find((d) => d.map === game.cur.id && d.x === x && d.y === y) ?? null;
}

/** The pile in reach: on the tile you face, or one under your feet. */
export function dropInReach(game: Game, x: number, y: number): GroundDrop | null {
  return dropAt(game, x, y) ?? dropAt(game, game.player.tx, game.player.ty);
}

/** Every pile in a region (the renderer draws these). */
export function dropsOn(game: Game, map: MapId): GroundDrop[] {
  return game.progress.drops.filter((d) => d.map === map);
}

/** Open, walkable ground with nothing already lying on it. */
function spotFree(game: Game, x: number, y: number): boolean {
  const m = game.cur;
  return m.inBounds(x, y) && !m.blocked(x, y) && !m.portalAt(x, y) && m.obj(x, y) === O.NONE
    && !game.progress.drops.some((d) => d.map === m.id && d.x === x && d.y === y);
}

/** A tile to put a pile on: in front of you first, then under your feet and around you. */
function findSpot(game: Game): [number, number] | null {
  const [fx, fy] = game.player.facing();
  const p = game.player;
  const spots: Array<[number, number]> = [[fx, fy], [p.tx, p.ty], [fx, fy + 1], [fx, fy - 1], [fx + 1, fy], [fx - 1, fy]];
  return spots.find(([x, y]) => spotFree(game, x, y)) ?? null;
}

/** Drop `n` from bag slot `slot` onto the ground. Returns true if anything went down. */
export function dropItem(game: Game, slot: number, n: number): boolean {
  const st = game.inv.slots[slot];
  if (!st) return false;
  const def = ITEMS[st.id];
  if (!def) return false;
  if (def.kind === 'tool' || def.kind === 'keepsake') { sfx.error(); game.notice(`You keep the ${def.name}.`); return false; }
  if (isMineMap(game.cur.id)) { sfx.error(); game.notice('Not down here. What falls in the mine is lost in the dark. Drop it above ground.'); return false; }
  const spot = findSpot(game);
  if (!spot) { sfx.error(); game.notice('No clear ground here to set it down.'); return false; }
  const k = Math.max(1, Math.min(n, st.n));
  game.inv.removeAt(slot, k);
  game.progress.drops.push({ map: game.cur.id, x: spot[0], y: spot[1], id: st.id, n: k, q: st.q ?? 0 });
  sfx.plant();
  game.particles.clods(spot[0] * 16 + 8, spot[1] * 16 + 12, [9, 10, 7]);
  game.toast(`Set down ${k > 1 ? `${k} ${def.name}s` : `the ${def.name}`}. Face it and press A to pick it up.`);
  return true;
}

/** Pick a pile back up (as much of it as the bag takes). */
export function pickUp(game: Game, d: GroundDrop): void {
  const left = game.inv.add(d.id, d.n, d.q);
  if (left === d.n) { sfx.error(); game.notice(voice('bag')); return; }
  const took = d.n - left;
  d.n = left;
  if (left <= 0) { const k = game.progress.drops.indexOf(d); if (k >= 0) game.progress.drops.splice(k, 1); }
  sfx.harvest();
  const icon = ICON[d.id];
  if (icon) game.particles.pop(d.x * 16 + 8, d.y * 16 + 10, icon);
  game.toast(`Picked up ${took > 1 ? `${took} ` : ''}${ITEMS[d.id].name}.`);
}

/** Saved piles, kept only when the item still exists and the entry is sound. */
export function loadDrops(raw: unknown): GroundDrop[] {
  if (!Array.isArray(raw)) return [];
  const out: GroundDrop[] = [];
  for (const x of raw) {
    if (!x || typeof x !== 'object') continue;
    const d = x as Partial<GroundDrop>;
    if (typeof d.map !== 'string' || typeof d.id !== 'string' || !ITEMS[d.id]) continue;
    if (typeof d.x !== 'number' || typeof d.y !== 'number' || !isFinite(d.x) || !isFinite(d.y)) continue;
    const max = ITEMS[d.id].stack ?? 99;
    const n = Math.max(1, Math.min(max, Math.floor(d.n ?? 1)));
    const q: 0 | 1 | 2 = d.q === 1 || d.q === 2 ? d.q : 0;
    const px = Math.max(0, Math.floor(d.x)), py = Math.max(0, Math.floor(d.y));
    // One pile per tile, as when they were dropped.
    if (out.some((o) => o.map === d.map && o.x === px && o.y === py)) continue;
    out.push({ map: d.map as MapId, x: px, y: py, id: d.id, n, q });
  }
  return out;
}
