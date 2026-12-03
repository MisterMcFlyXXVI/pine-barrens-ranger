/**
 * Living World pass, part 1: per-tile detail over the base ground.
 *
 * drawDetail() runs right after drawGround() for every visible tile. Everything it
 * picks comes from hash2(x, y, seed), so a tile always looks the same, costs a hash
 * and a drawImage or two, and nothing is stored. Art lives in graphics/detailSprites.ts.
 */
import type { MapRuntime } from './world';
import { O, T } from '../data/tiles';
import { DET } from '../graphics/detailSprites';
import { hash2 } from '../util';

const pick = <A>(arr: readonly A[], h: number): A => arr[Math.floor(h * arr.length) % arr.length];
const OPEN = new Set<number>([T.GRASS, T.FOREST, T.CLOVER, T.HEMLOCK, T.ROCKY]);
const GREEN = new Set<number>([T.GRASS, T.CLOVER, T.FOREST, T.HEMLOCK]);
const TREES = new Set<number>([O.PINE, O.OAK, O.APPLE_TREE, O.FRUIT_TREE, O.HEMLOCK_TREE, O.RED_SPRUCE, O.FLAG_SPRUCE, O.MAPLE, O.BIRCH, O.WILLOW]);
const WALLS = new Set<number>([O.STONE_WALL, O.RUIN_WALL]);
const SIDES: ReadonlyArray<['N' | 'E' | 'S' | 'W', number, number]> = [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]];

/** Fountain tiles per map (scanned once), for the damp ring of pavers round the basin. */
const fountains = new Map<string, Array<[number, number]>>();
function fountainsOn(m: MapRuntime): Array<[number, number]> {
  let f = fountains.get(m.id);
  if (!f) {
    f = [];
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.obj(x, y) === O.FOUNTAIN) f.push([x, y]);
    fountains.set(m.id, f);
  }
  return f;
}
export function fountainTiles(m: MapRuntime): ReadonlyArray<[number, number]> { return fountainsOn(m); }

export function drawDetail(g: CanvasRenderingContext2D, m: MapRuntime, x: number, y: number, sx: number, sy: number, season: number): void {
  const t = m.ground(x, y);
  const h = hash2(x, y, 401), h2 = hash2(x, y, 402);
  const d = (img: HTMLCanvasElement) => g.drawImage(img, sx, sy);
  switch (t) {
    case T.PLAZA: {
      const wet = fountainsOn(m).some(([fx, fy]) => Math.abs(fx + 0.5 - x - 0.5) <= 2.2 && Math.abs(fy - y) <= 2.2);
      if (wet) d(pick(DET.damp, h));
      else if (h < 0.6) d(pick(DET.brick, h2));
      return;
    }
    case T.PATH: {
      if (m.plotIndex(x, y) >= 0) return;
      const pathN = m.ground(x, y - 1) === T.PATH && m.ground(x, y + 1) === T.PATH;
      const pathE = m.ground(x - 1, y) === T.PATH && m.ground(x + 1, y) === T.PATH;
      if (pathN && !pathE && h < 0.35) d(DET.rutV[0]);
      else if (pathE && !pathN && h < 0.35) d(DET.rutH[0]);
      if (h2 < 0.3) d(pick(DET.pebbles, h));
      for (const [s, dx, dy] of SIDES) if (GREEN.has(m.ground(x + dx, y + dy)) && hash2(x * 4 + dx, y * 4 + dy, 403) < 0.75) d(pick(DET[`tuft${s}`], hash2(x, y, 404 + dx * 3 + dy)));
      return;
    }
    case T.BOARDWALK:
    case T.BRIDGE:
      if (h < 0.7) d(pick(DET.plank, h2));
      if (h2 > 0.82) d(DET.plank[1]);
      return;
    case T.PORCH:
    case T.PLATFORM:
      if (!m.def.indoor && h < 0.35) d(pick(DET.plank, h2));
      return;
    case T.RAIL:
      d(pick(DET.ties, h));
      d(pick(DET.ballast, h2));
      return;
    case T.CLIFF:
      if (m.def.rims?.has(m.idx(x, y))) { if (h < 0.3) d(pick(DET.lichen, h2)); return; }
      if (h < 0.5) d(pick(DET.strata, h2));
      if (h2 < 0.32) d(pick(DET.lichen, h));
      if (m.ground(x, y + 1) !== T.CLIFF && h > 0.7) d(pick(DET.scrub, h2));
      return;
    case T.ROCKY:
    case T.SLOPE:
    case T.STEPS: {
      // The wind-scoured high ground (the ridge and the Barrens) gets more loose stone.
      const high = m.id === 'RADIO_RIDGE_AND_CROSSROADS' || m.id.startsWith('BARRENS');
      if (h < (high ? 0.32 : 0.18)) d(pick(DET.scree, h2));
      if (h2 < 0.16) d(pick(DET.lichen, h));
      if (t !== T.STEPS) underTree(g, m, x, y, sx, sy, season, h);
      return;
    }
    case T.COAL_RIB: {
      const below = m.ground(x, y + 1);
      if (below !== T.COAL_FLOOR && below !== T.MINE_RAIL && below !== T.ALCOVE) return;
      if (h < 0.4) d(pick(DET.coal, h2));
      if (h2 < 0.14) d(pick(DET.seep, h));
      return;
    }
    default:
      if (OPEN.has(t)) underTree(g, m, x, y, sx, sy, season, h);
  }
}

/** Roots, seasonal windfall and wall-foot growth on open ground next to trees and walls. */
function underTree(g: CanvasRenderingContext2D, m: MapRuntime, x: number, y: number, sx: number, sy: number, season: number, h: number): void {
  if (m.obj(x, y) !== O.NONE) return;
  const above = m.obj(x, y - 1);
  const d = (img: HTMLCanvasElement) => g.drawImage(img, sx, sy);
  if (TREES.has(above)) {
    const h3 = hash2(x, y, 405);
    if (h < 0.4) d(pick(DET.roots, h3));
    const orchard = above === O.APPLE_TREE || above === O.FRUIT_TREE;
    if (season === 0 && orchard && h3 < 0.75) d(pick(DET.petals, h));
    else if (season === 2 && orchard && h3 < 0.65) d(pick(above === O.FRUIT_TREE && h > 0.6 ? DET.windfallPear : DET.windfallApple, h));
    else if (season === 2 && above === O.OAK && h3 < 0.5) d(DET.acorns[0]);
    else if (season !== 3 && (above === O.PINE || above === O.RED_SPRUCE) && h3 < 0.22) d(DET.cones[0]);
    return;
  }
  if (WALLS.has(above) && season !== 3 && h < 0.55) { d(pick(DET.wallBase, hash2(x, y, 406))); return; }
  // Fallen stone beside the end of a wall run (a gap or a broken end).
  const left = m.obj(x - 1, y), right = m.obj(x + 1, y);
  if ((WALLS.has(left) || WALLS.has(right)) && h < 0.5) d(pick(DET.rubble, hash2(x, y, 407)));
}
