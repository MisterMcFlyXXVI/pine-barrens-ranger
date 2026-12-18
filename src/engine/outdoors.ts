/**
 * Fishing, trapping & hunting rules (the mini-game overlays live in src/ui/outdoors.ts).
 */
import { FISH_IDS } from './skills';
import type { MapRuntime } from './world';
import type { MapId } from '../data/maps';
import { O, T } from '../data/tiles';
import type { Game } from './game';
import { FISHES, FISH_BY_ID, SIZE_RANK, type CastCtx, type FishInfo, type Water } from '../data/fish';
import { timeTags } from '../data/weather';
import { TIDE, FLAT_DRY, BAR_DRY } from './tideState';
import { tidePhase } from './tide';

/* ------------------------------------------------------------------ */
/* Snares                                                              */
/* ------------------------------------------------------------------ */

/** Overnight: each empty snare may catch something. Grouse only in the deep woods. */
export function checkSnares(m: MapRuntime): void {
  for (const [i, caught] of m.snares) {
    if (caught || m.objects[i] !== O.SNARE) continue;
    if (Math.random() > 0.55) continue;
    const r = Math.random();
    const woods = m.id === 'OLD_GROWTH_AND_SAWMILL' || m.id === 'RADIO_RIDGE_AND_CROSSROADS';
    m.snares.set(i, woods && r < 0.15 ? 'grouse' : r < 0.6 ? 'cottontail' : 'squirrel');
  }
}

/* ------------------------------------------------------------------ */
/* Fishing                                                             */
/* ------------------------------------------------------------------ */

export type { Water } from '../data/fish';

/** Which water the player is casting into, or null if it isn't fishable. Flooded tidal ground counts. */
export function waterAt(m: MapRuntime, x: number, y: number): Water | null {
  if (!m.inBounds(x, y)) return null;
  // Cinderbank's gorge river is scenery and a boundary, not a fishery: no valley fish leak into the satchel.
  if (m.id.startsWith('GHOST_')) return null;
  const g = m.ground(x, y);
  const tidal = m.id === 'TIDEWATER_VILLAGE' || m.id === 'TIDEWATER_MARSH' || m.id === 'TIDEWATER_BAY';
  const flooded = tidal && ((g === T.FLAT && TIDE.level >= FLAT_DRY) || (g === T.BAR && TIDE.level >= BAR_DRY));
  if (g !== T.WATER && g !== T.SHALLOW && !flooded) return null;
  if (m.id === 'MINE_L4') return 'cave';
  if (m.id === 'BARRENS_PLATEAU' || m.id === 'BARRENS_CRAGS') return 'alpine';
  if (tidal) return 'bay';
  const zones = m.zonesAt(x, y);
  if (zones.includes('deep')) return 'deep';
  if (zones.includes('lake') || zones.includes('canal')) return 'lake';
  if (m.id === 'CRANBERRY_BOG_AND_SPRINGS') return g === T.WATER ? 'lake' : 'creek';
  return 'creek';
}

/** Every fish id (for profession bonuses). */
for (const f of FISHES) FISH_IDS.add(f.id);

/** The conditions for a cast landing at (x, y), `dist` tiles out. */
export function castCtx(game: Game, x: number, y: number, dist: number, frenzy: boolean): CastCtx {
  const m = game.cur;
  let structure = false;
  for (let dy = -3; dy <= 3 && !structure; dy++) for (let dx = -3; dx <= 3; dx++) {
    const o = m.inBounds(x + dx, y + dy) ? m.obj(x + dx, y + dy) : O.NONE;
    if (o === O.PILING || o === O.BELL_BUOY) { structure = true; break; }
  }
  const tidal = m.id.startsWith('TIDEWATER');
  return {
    tags: timeTags(game.clock.minutes), season: game.clock.season, weather: game.weatherNow(),
    zones: m.zonesAt(x, y), far: dist >= 4, open: m.ground(x, y) === T.WATER,
    tide: tidal ? tidePhase(game.clock.day, game.clock.minutes) : null,
    structure, frenzy, map: m.id,
  };
}

/** Everything that can bite on this cast, with weights. */
export function fishPool(water: Water, c: CastCtx): { f: FishInfo; w: number }[] {
  const out: { f: FishInfo; w: number }[] = [];
  for (const f of FISHES) {
    if (!f.waters.includes(water) || (f.when && !f.when(c))) continue;
    let w = f.weight * (f.boost ? f.boost(c) : 1);
    // Big fish like big water: a long cast, a deep zone, and (on the coast) a high or rising tide.
    const big = SIZE_RANK[f.size] >= 2;
    if (big && (c.far || c.zones.includes('deep'))) w *= 1.5;
    if (big && (c.tide === 'HIGH' || c.tide === 'RISING')) w *= 1.6;
    if (!big && c.far && water === 'bay') w *= 0.8;
    out.push({ f, w });
  }
  return out;
}

export function pickFish(water: Water, c: CastCtx, rareMult = 1): FishInfo {
  const pool = fishPool(water, c).map((e) => ({ f: e.f, w: e.w * (e.f.rare ? rareMult : 1) }));
  if (!pool.length) return FISH_BY_ID.creek_chub;
  const total = pool.reduce((a, e) => a + e.w, 0);
  let r = Math.random() * total;
  for (const e of pool) { r -= e.w; if (r <= 0) return e.f; }
  return pool[0].f;
}

/* ------------------------------------------------------------------ */
/* Hunting                                                             */
/* ------------------------------------------------------------------ */

export const DEER_MAPS: ReadonlySet<MapId> = new Set<MapId>(['PINE_TRAIL_AND_ORCHARD', 'OLD_GROWTH_AND_SAWMILL', 'RADIO_RIDGE_AND_CROSSROADS']);

export interface WeaponDef { range: number; zone: number; ammo: string; recover: number; loud: boolean; name: string }

export const WEAPONS: Record<'bow' | 'rifle', WeaponDef> = {
  bow: { name: 'Hunting Bow', range: 3, zone: 0.2, ammo: 'arrow', recover: 0.7, loud: false },
  rifle: { name: 'Deer Rifle', range: 6, zone: 0.34, ammo: 'rifle_cartridge', recover: 0, loud: true },
};
