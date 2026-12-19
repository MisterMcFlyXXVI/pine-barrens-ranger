/**
 * The homestead expansion at work (data: src/data/farm.ts, art: src/graphics/farmSprites.ts):
 *
 *  - garden anywhere: any open ground in the Cabin Yard can be hoed into a bed
 *    (creekside beds are damp bog soil); empty beds go back to grass;
 *  - crop seasons: full speed in a crop's home seasons, half speed otherwise;
 *  - sprinklers water their neighbours each morning; fertilizer per bed;
 *  - fruit trees and berry canes planted in the yard;
 *  - the small barn, its paddock, hay loft, manure pile, and Esther's goat and cow.
 *
 * State lives in `progress.farm` (FarmSave); trees and canes are also ordinary
 * placed objects on the yard map, so they save and load with it.
 */
import { drawBreathing } from '../graphics/breathe';
import type { Game } from './game';
import type { MapRuntime, PlotState } from './world';
import { O, T } from '../data/tiles';
import { CROP_BY_ID, ITEMS } from '../data/items';
import {
  CROP_SEASONS, IDLE_REVERT, TREE_BY_ID, TREE_BY_SAPLING, TREE_MATURE, TREE_MAX_FRUIT, CANE_BY_START, CANE_BY_ID,
  CANE_SETTLE, CANE_REPICK, CANE_SPREAD, CANE_MAX, BARN, PADDOCK, GATE, LOFT_MAX, MANURE_MAX, ANIMALS, COW_AFTER, HEN_NAMES,
  type TreeKind, type CaneKind, type AnimalKind,
} from '../data/farm';
import { rollQuality, gainXp, prof } from './skills';
import { QNAME } from './skills';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { voice } from '../data/voice';
import { FS } from '../graphics/farmSprites';
import type { Canv } from '../graphics/canvas';

const YARD = 'CABIN_YARD';

export interface TreeState { kind: TreeKind; day: number; fruit: number }
export interface CaneState { kind: CaneKind; day: number; picked: number }
export interface AnimalState { kind: AnimalKind; name: string; day: number; fed: boolean; milk: boolean; petted: number; bond: number }
export interface FarmSave {
  /** Keyed by the tile index on the Cabin Yard. */
  trees: Record<string, TreeState>;
  canes: Record<string, CaneState>;
  animals: AnimalState[];
  /** Hay in the loft; manure waiting by the barn door. */
  hay: number;
  manure: number;
  /** An animal Esther is bringing (arrives the morning after `day`). */
  order: { kind: AnimalKind; day: number } | null;
}

/**
 * Rain waters the garden: every tilled bed, whenever it is raining (or storming) outdoors, including beds
 * tilled or planted after the rain began and rain that starts in the evening. Runs twice a second.
 */
export function rainTick(game: Game): void {
  const w = game.weatherNow();
  if (w !== 'RAIN' && w !== 'STORM') return;
  let n = 0;
  for (const m of game.maps.values()) {
    if (m.def.indoor) continue;
    for (const plot of m.plots) if (plot.tilled && !plot.watered) { plot.watered = true; n++; }
  }
  const d = game.progress.days;
  if (n && game.cur.id === 'CABIN_YARD' && d.rainwater !== game.clock.day) { d.rainwater = game.clock.day; game.toast('The rain is watering the garden.'); }
}

export function freshFarm(): FarmSave { return { trees: {}, canes: {}, animals: [], hay: 0, manure: 0, order: null }; }

export function loadFarm(d: unknown): FarmSave {
  const f = freshFarm();
  if (!d || typeof d !== 'object') return f;
  const s = d as Partial<FarmSave>;
  for (const [k, t] of Object.entries(s.trees ?? {})) if (t && TREE_BY_ID[t.kind]) f.trees[k] = { kind: t.kind, day: t.day | 0, fruit: Math.min(TREE_MAX_FRUIT, t.fruit | 0) };
  for (const [k, c] of Object.entries(s.canes ?? {})) if (c && CANE_BY_ID[c.kind]) f.canes[k] = { kind: c.kind, day: c.day | 0, picked: c.picked ?? -99 };
  for (const a of s.animals ?? []) if (a && ANIMALS[a.kind]) f.animals.push({ kind: a.kind, name: a.name || ANIMALS[a.kind].name, day: a.day | 0, fed: !!a.fed, milk: !!a.milk, petted: a.petted ?? -1, bond: Math.min(10, a.bond | 0) });
  f.hay = Math.max(0, Math.min(LOFT_MAX, s.hay ?? 0));
  f.manure = Math.max(0, Math.min(MANURE_MAX, s.manure ?? 0));
  f.order = s.order && ANIMALS[s.order.kind] ? { kind: s.order.kind, day: s.order.day | 0 } : null;
  return f;
}

const seasonIdx = (game: Game) => Math.max(0, ['Spring', 'Summer', 'Fall', 'Winter'].indexOf(game.clock.season));
const yearOf = (day: number) => Math.floor((day - 1) / 112);

/* ================================================================== */
/* Garden anywhere                                                     */
/* ================================================================== */

export const barnBuilt = (game: Game) => game.progress.flags.has('cabin_barn');
const barnPending = (game: Game) => game.progress.days.build_barn !== undefined && !barnBuilt(game);

/** The barn's footprint and paddock (kept clear once the barn is ordered). */
export function inBarnSite(x: number, y: number): boolean {
  return x >= PADDOCK.x && x < PADDOCK.x + PADDOCK.w && y >= BARN.y && y < PADDOCK.y + PADDOCK.h;
}
/** Is this yard tile spoken for by the barn (built or being built)? */
export function barnReserved(game: Game, x: number, y: number): boolean {
  return (barnBuilt(game) || barnPending(game)) && inBarnSite(x, y);
}

/** Anything in the way of Caleb building the barn? */
export function barnSiteBlocked(game: Game): string | null {
  const m = game.getMap(YARD);
  for (let y = BARN.y; y < PADDOCK.y + PADDOCK.h; y++) for (let x = PADDOCK.x; x < PADDOCK.x + PADDOCK.w; x++) {
    const i = m.idx(x, y);
    if (m.placed.has(i) || m.plotIndex(x, y) >= 0 || m.obj(x, y) !== O.NONE || m.forage.has(i) || m.portalAt(x, y) || m.structureAt(x, y)) return 'Clear the barn site first: the open ground west of the garden (beds, trees, rocks and things you set out).';
  }
  return null;
}

const OPEN_GROUND: ReadonlySet<number> = new Set([T.GRASS, T.SOIL]);

/** Damp ground: a bed beside the creek or pond (or the old garden's bog column). */
export function creekside(m: MapRuntime, x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const g = m.ground(x + dx, y + dy);
    if ((dx || dy) && (g === T.WATER || g === T.SHALLOW)) return true;
  }
  return false;
}

/** Could a new bed be dug here? */
export function canTill(game: Game, m: MapRuntime, x: number, y: number): boolean {
  if (m.id !== YARD || !m.inBounds(x, y) || m.plotIndex(x, y) >= 0) return false;
  if (!OPEN_GROUND.has(m.ground(x, y)) || m.obj(x, y) !== O.NONE || m.blocked(x, y)) return false;
  if (m.portalAt(x, y) || m.structureAt(x, y) || m.forage.has(m.idx(x, y)) || barnReserved(game, x, y)) return false;
  // Keep the porch steps and doors walkable.
  return m.ground(x, y - 1) !== T.PORCH;
}

/** Hoe on open yard ground: dig a new bed. Returns the plot index, or -1. */
export function digBed(game: Game, m: MapRuntime, x: number, y: number): number {
  if (!canTill(game, m, x, y)) return -1;
  return m.addPlot(x, y, creekside(m, x, y));
}

/** Seasons a crop grows at full speed in. */
export function inSeason(game: Game, cropId: string): boolean {
  const s = CROP_SEASONS[cropId];
  return !s || s.includes(seasonIdx(game));
}

/** The night's growth over every bed (runs before the day turns). */
export function growPlots(game: Game): { grew: number; ready: number; thirsty: number; slow: number; reverted: number } {
  const out = { grew: 0, ready: 0, thirsty: 0, slow: 0, reverted: 0 };
  for (const m of game.maps.values()) {
    const gone: number[] = [];
    m.plots.forEach((plot, pi) => {
      const crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
      if (crop) {
        plot.idle = 0;
        if (plot.watered && plot.days < crop.days) {
          const home = inSeason(game, crop.id);
          let step = home ? 1 : 0.5;
          if (plot.fert === 'ash') step += 0.25;
          if (home && prof(game, 'greenthumb') && Math.random() < 0.2) step += 1;
          plot.days = Math.min(crop.days, plot.days + step);
          out.grew++;
          if (!home) out.slow++;
        } else if (!plot.watered && plot.days < crop.days) out.thirsty++;
        if (plot.days >= crop.days) out.ready++;
      } else if (plot.tilled) {
        plot.idle = (plot.idle ?? 0) + 1;
        if (plot.idle >= IDLE_REVERT) {
          if (plot.dug) gone.push(pi);
          else { plot.tilled = false; plot.fert = undefined; plot.idle = 0; }
          out.reverted++;
        }
      } else if (plot.dug) gone.push(pi);
      plot.watered = false;
    });
    for (const pi of gone.reverse()) m.removePlot(pi);
  }
  return out;
}

/** Morning: sprinklers water the beds around them. */
export function sprinklersMorning(game: Game): number {
  const m = game.getMap(YARD);
  let n = 0;
  for (const [i, o] of m.placed) {
    if (o !== O.SPRINKLER && o !== O.SPRINKLER_PLUS) continue;
    const x = i % m.w, y = Math.floor(i / m.w);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      if (o === O.SPRINKLER && dx && dy) continue;
      const pi = m.plotIndex(x + dx, y + dy);
      if (pi >= 0 && m.plots[pi].tilled && !m.plots[pi].watered) { m.plots[pi].watered = true; n++; }
    }
  }
  return n;
}

const FERTS: Record<string, string> = { compost: 'Rich compost', wood_ash: 'Wood ash', manure: 'Barn manure' };
const FERT_KEY: Record<string, string> = { compost: 'compost', wood_ash: 'ash', manure: 'manure' };

/** Use fertilizer on a bed from the hotbar. */
function fertilize(game: Game, item: string, tx: number, ty: number): void {
  const m = game.cur, pi = m.plotIndex(tx, ty);
  if (pi < 0 || !m.plots[pi].tilled) { sfx.error(); game.notice('Work fertilizer into a tilled bed (hoe the ground first).'); return; }
  const plot = m.plots[pi];
  if (plot.fert) { sfx.error(); game.notice('This bed is already fertilized. It lasts until the crop comes out.'); return; }
  plot.fert = FERT_KEY[item];
  game.inv.removeAt(game.sel, 1);
  sfx.till(); game.particles.clods(tx * 16 + 8, ty * 16 + 12, [1, 9, 2]);
  game.toast(`${FERTS[item]} worked in. ${item === 'wood_ash' ? 'The crop will grow faster.' : item === 'manure' ? 'Good odds of Gold.' : 'Better odds of Silver.'}`);
}

/** A harvest's quality, nudged by the bed's fertilizer. */
export function fertQuality(plot: PlotState, q: 0 | 1 | 2): 0 | 1 | 2 {
  if (plot.fert === 'compost' && q < 1 && Math.random() < 0.4) return 1;
  if (plot.fert === 'manure') { if (Math.random() < 0.3) return 2; if (q < 1 && Math.random() < 0.5) return 1; }
  return q;
}

/* ================================================================== */
/* Fruit trees & berry canes                                           */
/* ================================================================== */

function yardGround(game: Game, m: MapRuntime, x: number, y: number): boolean {
  return m.id === YARD && m.inBounds(x, y) && OPEN_GROUND.has(m.ground(x, y)) && m.obj(x, y) === O.NONE && !m.blocked(x, y)
    && m.plotIndex(x, y) < 0 && !m.portalAt(x, y) && !m.forage.has(m.idx(x, y)) && !barnReserved(game, x, y);
}

function plantTree(game: Game, sapling: string, tx: number, ty: number): void {
  const m = game.cur, t = TREE_BY_SAPLING[sapling];
  if (m.id !== YARD) { sfx.error(); game.notice('Plant fruit trees in your own Cabin Yard.'); return; }
  if (!yardGround(game, m, tx, ty) || m.ground(tx, ty) === T.PATH) { sfx.error(); game.notice('A fruit tree needs open ground: not a path, a bed or anything set out.'); return; }
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const x = tx + dx, y = ty + dy, o = m.obj(x, y);
    const g = m.ground(x, y);
    if ((o !== O.NONE && o !== O.TALLGRASS && o !== O.FLOWERS) || g === T.WATER || m.plotIndex(x, y) >= 0 || m.structureAt(x, y)) {
      sfx.error(); game.notice('A fruit tree needs room: clear every tile around it first (no trees, beds, rocks or things set out).'); return;
    }
  }
  const i = m.idx(tx, ty);
  m.placeObject(i, O.FRUIT_TREE);
  game.progress.farm.trees[String(i)] = { kind: t.id, day: game.clock.day, fruit: 0 };
  game.inv.removeAt(game.sel, 1);
  sfx.plant(); game.particles.clods(tx * 16 + 8, ty * 16 + 12, [9, 10, 3]);
  gainXp(game, 'homestead', 5);
  game.toast(`${t.name} sapling planted. Give it about a season.`);
}

function plantCane(game: Game, start: string, tx: number, ty: number): void {
  const m = game.cur, c = CANE_BY_START[start];
  if (m.id !== YARD) { sfx.error(); game.notice('Plant berry canes in your own Cabin Yard.'); return; }
  if (!yardGround(game, m, tx, ty) || m.ground(tx, ty) === T.PATH) { sfx.error(); game.notice('Berry canes need open ground: not a path, a bed or anything set out.'); return; }
  const i = m.idx(tx, ty);
  m.placeObject(i, O.BERRY_CANE);
  game.progress.farm.canes[String(i)] = { kind: c.id, day: game.clock.day, picked: -99 };
  game.inv.removeAt(game.sel, 1);
  sfx.plant(); game.particles.clods(tx * 16 + 8, ty * 16 + 12, [9, 10, 3]);
  gainXp(game, 'homestead', 2);
  game.toast(`${c.name} set in the ground. They bear every summer, and they will wander.`);
}

const treeMature = (game: Game, t: TreeState) => game.clock.day - t.day >= TREE_MATURE;
const frostedThisYear = (game: Game) => game.clock.season === 'Winter' || game.progress.days[`frost_${yearOf(game.clock.day)}`] !== undefined;
const caneSettled = (game: Game, c: CaneState) => game.clock.day - c.day >= CANE_SETTLE;
const caneReady = (game: Game, c: CaneState) => game.clock.season === 'Summer' && caneSettled(game, c) && game.clock.day - c.picked >= CANE_REPICK;

/** Is there a bearing fruit tree next to this tile (for a bench in its shade)? */
export function treeShade(game: Game, x: number, y: number): TreeKind | null {
  const m = game.cur;
  if (m.id !== YARD) return null;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const t = game.progress.farm.trees[String(m.idx(x + dx, y + dy))];
    if (t && m.obj(x + dx, y + dy) === O.FRUIT_TREE && game.clock.day - t.day >= 10) return t.kind;
  }
  return null;
}

function treeInteract(game: Game, x: number, y: number): boolean {
  const m = game.cur, i = m.idx(x, y), t = game.progress.farm.trees[String(i)];
  if (!t) return false;
  const def = TREE_BY_ID[t.kind];
  if (t.fruit > 0) {
    const green = t.kind === 'persimmon' && !frostedThisYear(game);
    const id = green ? 'green_persimmon' : def.fruit;
    const q = rollQuality(game, 'orchard');
    if (!game.inv.canFit(id, q)) { sfx.error(); game.notice(voice('bag')); return true; }
    const n = t.fruit;
    t.fruit = 0;
    game.give(id, n, x * 16 + 8, y * 16 - 8, q);
    gainXp(game, 'homestead', 3 * n);
    sfx.harvest(); m.shake.set(i, game.time + 0.3);
    game.toast(green ? `${n} hard, unripe persimmon${n === 1 ? '' : 's'}. They won't sweeten till after the first frost.` : `${n} ${q ? `${QNAME[q]} ` : ''}${ITEMS[id].name} from your ${def.name.toLowerCase()} tree.`);
    return true;
  }
  const age = game.clock.day - t.day;
  const season = seasonIdx(game);
  const lines = [!treeMature(game, t)
    ? `Your ${def.name.toLowerCase()} sapling. ${TREE_MATURE - age} more day${TREE_MATURE - age === 1 ? '' : 's'} until it bears.`
    : def.seasons.includes(season) ? `Your ${def.name.toLowerCase()} tree. Fruit sets overnight: come back in the morning.`
      : `Your ${def.name.toLowerCase()} tree. It fruits in ${def.seasons.map((k) => ['spring', 'summer', 'fall', 'winter'][k]).join(' and ')}.${t.kind === 'persimmon' ? ' Wait for the first frost before you eat one.' : ''}`];
  game.openOverlay(new Dialog(lines, [
    { label: 'Leave it be', fn: () => undefined },
    { label: 'Chop it down', fn: () => game.openOverlay(new Dialog(['Cut down the tree? You will get some timber back, and that is all.'], [
      { label: 'No', fn: () => undefined },
      { label: 'Yes, chop it', fn: () => { m.removeObject(i); delete game.progress.farm.trees[String(i)]; sfx.chop(); game.give('timber', treeMature(game, t) ? 4 : 1, x * 16 + 8, y * 16); } },
    ])) },
  ]));
  return true;
}

function caneInteract(game: Game, x: number, y: number): boolean {
  const m = game.cur, i = m.idx(x, y), c = game.progress.farm.canes[String(i)];
  if (!c) return false;
  const def = CANE_BY_ID[c.kind];
  if (caneReady(game, c)) {
    const q = rollQuality(game, 'forage');
    if (!game.inv.canFit(def.fruit, q)) { sfx.error(); game.notice(voice('bag')); return true; }
    const n = 2 + (Math.random() < 0.4 ? 1 : 0);
    c.picked = game.clock.day;
    game.give(def.fruit, n, x * 16 + 8, y * 16, q);
    gainXp(game, 'homestead', 2);
    sfx.harvest(); m.shake.set(i, game.time + 0.25);
    game.toast(`${n} ${q ? `${QNAME[q]} ` : ''}${ITEMS[def.fruit].name}. ${Math.random() < 0.3 ? 'And a thorn in your thumb.' : ''}`);
    return true;
  }
  const line = !caneSettled(game, c) ? `${def.name}, still settling in. They'll bear next summer at the earliest.`
    : game.clock.season === 'Summer' ? `${def.name}. Picked clean for now: more ripen in a few days.` : `${def.name}. They fruit in summer, and creep a little further every spring.`;
  game.openOverlay(new Dialog([line], [
    { label: 'Leave them', fn: () => undefined },
    { label: 'Dig them up', fn: () => { m.removeObject(i); delete game.progress.farm.canes[String(i)]; sfx.till(); game.give(def.start, 1, x * 16 + 8, y * 16 + 8); } },
  ]));
  return true;
}

/** Morning: fruit sets, canes spread. */
function orchardMorning(game: Game): string[] {
  const m = game.getMap(YARD), f = game.progress.farm, season = seasonIdx(game);
  let fruit = 0;
  for (const [k, t] of Object.entries(f.trees)) {
    if (m.objects[+k] !== O.FRUIT_TREE) { delete f.trees[k]; continue; }
    const inS = TREE_BY_ID[t.kind].seasons.includes(season);
    if (!inS) { t.fruit = 0; continue; }
    if (treeMature(game, t) && t.fruit < TREE_MAX_FRUIT) { t.fruit++; fruit++; }
  }
  let spread = 0, ripe = 0;
  const canes = Object.entries(f.canes);
  for (const [k, c] of canes) {
    if (m.objects[+k] !== O.BERRY_CANE) { delete f.canes[k]; continue; }
    if (caneReady(game, c)) ripe++;
    if ((season === 0 || season === 1) && caneSettled(game, c) && Object.keys(f.canes).length < CANE_MAX && Math.random() < CANE_SPREAD) {
      const i = +k, x = i % m.w, y = Math.floor(i / m.w);
      const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(Math.random() * 4)];
      if (yardGround(game, m, x + dx, y + dy) && m.ground(x + dx, y + dy) !== T.PATH && !m.structureAt(x + dx, y + dy)) {
        const ni = m.idx(x + dx, y + dy);
        m.placeObject(ni, O.BERRY_CANE);
        f.canes[String(ni)] = { kind: c.kind, day: game.clock.day, picked: -99 };
        spread++;
      }
    }
  }
  const out: string[] = [];
  if (fruit) out.push(`Fruit is ripening in the orchard: ${fruit} tree${fruit === 1 ? '' : 's'} set fruit overnight.`);
  if (ripe && season === 1) out.push('The berry canes are heavy: time to pick.');
  if (spread) out.push(`Your berry canes sent up ${spread === 1 ? 'a new shoot' : `${spread} new shoots`} along the edge.`);
  return out;
}

/* ================================================================== */
/* The barn and its animals                                            */
/* ================================================================== */

const BARN_ANCHOR = { x: BARN.x, y: BARN.y + BARN.h - 1 };

/** Put the barn and paddock fence on the yard (on load, new game and when it is built). Idempotent. */
export function applyFarm(game: Game): void {
  const m = game.getMap(YARD);
  const anchor = m.idx(BARN_ANCHOR.x, BARN_ANCHOR.y);
  if (!barnBuilt(game)) {
    // A fresh game after a barn save in the same session: the shared map def still remembers the barn's anchors.
    for (const [i, a] of [...m.def.anchors]) if (a === anchor) m.def.anchors.delete(i);
    return;
  }
  for (let y = BARN.y; y < PADDOCK.y + PADDOCK.h; y++) for (let x = PADDOCK.x; x < PADDOCK.x + PADDOCK.w; x++) {
    const i = m.idx(x, y);
    if (m.placed.has(i)) continue;
    const inBarn = x >= BARN.x && x < BARN.x + BARN.w && y >= BARN.y && y < BARN.y + BARN.h;
    const edge = y >= PADDOCK.y && (x === PADDOCK.x || x === PADDOCK.x + PADDOCK.w - 1 || y === PADDOCK.y + PADDOCK.h - 1 || (y === PADDOCK.y && !inBarn));
    if (inBarn) { if (i !== anchor) { m.objects[i] = O.BLOCK; m.def.anchors.set(i, anchor); } }
    else if (edge && !(x === GATE.x && y === GATE.y)) m.objects[i] = O.FENCE;
    else m.objects[i] = O.NONE;
  }
  m.objects[anchor] = O.BARN;
}

/** Is this tile inside the paddock fence? */
const inPen = (x: number, y: number) => x > PADDOCK.x && x < PADDOCK.x + PADDOCK.w - 1 && y > PADDOCK.y && y < PADDOCK.y + PADDOCK.h - 1;

/** Out in the paddock by day, in dry weather. */
function outside(game: Game): boolean {
  const mins = game.clock.minutes, w = game.weatherNow();
  return mins >= 6 * 60 + 30 && mins < 19 * 60 + 30 && w !== 'RAIN' && w !== 'STORM' && w !== 'SNOW';
}

/** Where an animal is right now (pixels), wandering the paddock. */
function animalPos(k: number, time: number): { x: number; y: number; flip: boolean; f: number } {
  const t = time * 0.12 + k * 3.7;
  const ix0 = (PADDOCK.x + 1) * 16, iy0 = (PADDOCK.y + 1) * 16, iw = (PADDOCK.w - 3) * 16, ih = (PADDOCK.h - 3) * 16;
  const x = ix0 + iw * (0.5 + 0.45 * Math.sin(t) * Math.cos(t * 0.37 + k));
  const y = iy0 + ih * (0.5 + 0.45 * Math.sin(t * 0.71 + k * 2));
  const dx = Math.cos(t) * Math.cos(t * 0.37 + k) - 0.37 * Math.sin(t) * Math.sin(t * 0.37 + k);
  const grazing = Math.floor(time * 0.4 + k) % 4 === 0;
  return { x: Math.round(x), y: Math.round(y), flip: dx < 0, f: grazing ? Math.floor(time * 2) % 2 : 0 };
}

export function farmDrawables(game: Game, time: number, cx: number, cy: number): Array<{ y: number; fn: (g: CanvasRenderingContext2D) => void }> {
  if (game.cur.id !== YARD || !barnBuilt(game) || !outside(game)) return [];
  return game.progress.farm.animals.map((a, k) => {
    const p = animalPos(k, time);
    const img = FS[a.kind][p.f + (p.flip ? 2 : 0)];
    return { y: p.y + 14, fn: (g: CanvasRenderingContext2D) => drawBreathing(g, img, p.x - Math.floor(img.width / 2) + 8 - cx, p.y - cy, time, k * 0.37) };
  });
}

function animalAt(game: Game, tx: number, ty: number): AnimalState | null {
  if (game.cur.id !== YARD || !barnBuilt(game) || !outside(game) || !inPen(tx, ty)) return null;
  let best: AnimalState | null = null, bd = 1.3;
  game.progress.farm.animals.forEach((a, k) => {
    const p = animalPos(k, game.time);
    const d = Math.hypot((p.x + 8) / 16 - (tx + 0.5), (p.y + 8) / 16 - (ty + 0.5));
    if (d < bd) { bd = d; best = a; }
  });
  return best;
}

/** Pet an animal (once a day) and milk it if it has milk. */
function tend(game: Game, a: AnimalState): void {
  const day = game.clock.day, def = ANIMALS[a.kind];
  const bits: string[] = [];
  if (a.petted !== day) {
    a.petted = day;
    gainXp(game, 'homestead', 2);
    bits.push(a.kind === 'goat' ? `${a.name} butts your hand for more scratching.` : `${a.name} leans her whole warm side against you.`);
  }
  if (a.milk) {
    let q = rollQuality(game, 'animal');
    if (q < 2 && a.bond >= 6 && Math.random() < 0.35) q = (q + 1) as 1 | 2;
    a.milk = false;
    const left = game.inv.add(def.milk, 1, q);
    if (left) game.storage.add(def.milk, left);
    gainXp(game, 'homestead', 5);
    bits.push(`You milk ${a.name}: 1 ${q ? `${QNAME[q]} ` : ''}${ITEMS[def.milk].name}.${left ? ' (Your bag is full: it went to your Storage Crate.)' : ''}`);
    sfx.plop();
  }
  if (!bits.length) bits.push(`${a.name} has had her scratch and given her milk today. ${a.fed ? 'She looks content.' : 'She looks hungry: fork some hay into the loft.'}`);
  sfx.cluck();
  game.toast(bits.join(' '));
}

function barnInteract(game: Game): void {
  const f = game.progress.farm;
  const lines = [`THE SMALL BARN. Hay in the loft: ${f.hay}/${LOFT_MAX}. ${f.animals.length ? `In the stalls: ${f.animals.map((a) => `${a.name} the ${a.kind}`).join(' and ')}.` : 'The stalls are empty and swept. Esther Haddix knows where to find a good goat.'}`];
  if (f.animals.length) lines.push(game.clock.season === 'Summer' ? 'Summer: the animals graze the paddock and leave the hay alone.' : 'They eat a forkful of hay from the loft every night. No hay, no milk.');
  const opts: Array<{ label: string; fn: () => void }> = [];
  const have = game.inv.count('hay');
  if (have && f.hay < LOFT_MAX) opts.push({ label: `Fork in hay (${Math.min(have, LOFT_MAX - f.hay)})`, fn: () => {
    const n = Math.min(have, LOFT_MAX - f.hay);
    game.inv.remove('hay', n); f.hay += n; sfx.rustle();
    game.toast(`You fork ${n} hay into the loft. (${f.hay}/${LOFT_MAX})`);
  } });
  if (f.manure > 0) opts.push({ label: `Shovel manure (${f.manure})`, fn: () => {
    const n = f.manure; f.manure = 0;
    const left = game.inv.add('manure', n);
    if (left) game.storage.add('manure', left);
    sfx.till();
    game.toast(`${n} barn manure, well rotted. Work it into a bed for Gold odds.${left ? ' (Some went to your Storage Crate.)' : ''}`);
  } });
  if (!outside(game)) for (const a of f.animals) opts.push({ label: `Tend ${a.name}`, fn: () => tend(game, a) });
  opts.push({ label: 'Leave', fn: () => undefined });
  sfx.door();
  game.openOverlay(new Dialog(lines, opts));
}

/** Esther's offers once there is a barn (talk.ts). */
export function ruthFarmChoices(game: Game): Array<{ label: string; fn: () => void }> {
  const f = game.progress.farm;
  if (!barnBuilt(game) || f.order) return [];
  const has = (k: AnimalKind) => f.animals.some((a) => a.kind === k);
  const offer = (k: AnimalKind): { label: string; fn: () => void } => {
    const def = ANIMALS[k];
    return { label: `Ask about a ${k} (${def.price}g)`, fn: () => game.openOverlay(new Dialog([
      `ESTHER: "${k === 'goat' ? `I've got a doe I'd let go to a good barn. ${def.name}: ${def.desc}. Sweet as pie, eats like a furnace.` : `So the goat didn't run you off. Well. ${def.name}: ${def.desc}. You'll never drink store milk again.`}"`,
      `ESTHER: "${def.price} dollars, and I'll walk her up myself in the morning. Keep hay in the loft, or let her graze come summer, and give her a scratch every day."`,
    ], [
      { label: `Yes (${def.price}g)`, fn: () => {
        if (game.gold < def.price) { sfx.error(); game.toast(`Not enough gold: ${def.price}g.`); return; }
        game.gold -= def.price; f.order = { kind: k, day: game.clock.day }; sfx.coin();
        game.toast(`Esther will bring ${def.name} up to your barn in the morning.`);
      } },
      { label: 'Not yet', fn: () => undefined },
    ])) };
  };
  const goat = f.animals.find((a) => a.kind === 'goat');
  if (!has('goat')) return [offer('goat')];
  if (!has('cow') && goat && game.clock.day - goat.day >= COW_AFTER) return [offer('cow')];
  return [];
}

/** Morning at the barn: deliveries, feeding, milk and manure. */
function barnMorning(game: Game): string[] {
  if (!barnBuilt(game)) return [];
  const f = game.progress.farm, out: string[] = [];
  if (f.order && game.clock.day > f.order.day) {
    const def = ANIMALS[f.order.kind];
    f.animals.push({ kind: def.kind, name: def.name, day: game.clock.day, fed: true, milk: false, petted: -1, bond: 0 });
    out.push(`Esther Haddix walked ${def.name} up the road at first light on a length of rope. "${def.kind === 'goat' ? 'She\'ll try to eat your hat. Don\'t let her.' : 'She\'s a good girl. Milk her of a morning and she\'ll love you for it.'}"`);
    f.order = null;
  }
  if (!f.animals.length) return out;
  const graze = game.clock.season === 'Summer';
  let hungry = 0, ate = 0;
  for (const a of f.animals) {
    if (a.petted === game.clock.day - 1) a.bond = Math.min(10, a.bond + 1);
    if (graze) a.fed = true;
    else if (f.hay > 0) { f.hay--; a.fed = true; ate++; }
    else { a.fed = false; hungry++; }
    if (a.fed) { a.milk = game.clock.day > a.day; f.manure = Math.min(MANURE_MAX, f.manure + 1); }
    else a.milk = false;
  }
  const names = f.animals.map((a) => a.name).join(' and ');
  if (graze) out.push(`${names} spent the night out on the summer grass.`);
  else if (ate) out.push(`${names} ate from the loft (${f.hay} hay left).`);
  if (hungry) out.push(`The barn is out of hay: ${hungry === 1 ? 'one animal' : 'the animals'} went hungry and gave no milk. Cut tall grass with the Scythe for hay.`);
  return out;
}

/* ================================================================== */
/* Hooks for game.ts                                                   */
/* ================================================================== */

/** Hotbar use: saplings, canes, fertilizer. True if handled. */
export function farmUse(game: Game, item: string, tx: number, ty: number): boolean {
  if (TREE_BY_SAPLING[item]) { plantTree(game, item, tx, ty); return true; }
  if (CANE_BY_START[item]) { plantCane(game, item, tx, ty); return true; }
  if (FERT_KEY[item]) { fertilize(game, item, tx, ty); return true; }
  return false;
}

/** For the action hint over the facing tile. */
export function farmHint(game: Game, item: string, tx: number, ty: number): string | null {
  const m = game.cur;
  if (TREE_BY_SAPLING[item] || CANE_BY_START[item]) return yardGround(game, m, tx, ty) ? 'PLANT' : null;
  if (FERT_KEY[item]) { const pi = m.plotIndex(tx, ty); return pi >= 0 && m.plots[pi].tilled && !m.plots[pi].fert ? 'FEED' : null; }
  return null;
}

/** Press A in the yard: animals, trees, canes, the barn. */
export function farmInteract(game: Game, tx: number, ty: number): boolean {
  const m = game.cur;
  if (m.id !== YARD) return false;
  const a = animalAt(game, tx, ty);
  if (a) { tend(game, a); return true; }
  const i = m.anchorIdx(m.idx(tx, ty)), o = m.objects[i];
  if (o === O.FRUIT_TREE) return treeInteract(game, i % m.w, Math.floor(i / m.w));
  if (o === O.BERRY_CANE) return caneInteract(game, i % m.w, Math.floor(i / m.w));
  if (o === O.BARN) { barnInteract(game); return true; }
  return false;
}

/** Overnight lines (after the day turns). */
export function farmOvernight(game: Game): string[] {
  const out: string[] = [];
  const wet = sprinklersMorning(game);
  if (wet) out.push(`The sprinklers hissed at dawn: ${wet} bed${wet === 1 ? '' : 's'} watered.`);
  out.push(...orchardMorning(game), ...barnMorning(game));
  return out;
}

/** One NEXT STEPS line about the homestead, most urgent first. */
export function farmLead(game: Game): { text: string; hot?: boolean } | null {
  const f = game.progress.farm, day = game.clock.day;
  if (barnBuilt(game) && f.animals.length && f.hay < f.animals.length && game.clock.season !== 'Summer') return { hot: true, text: `BARN: the loft is ${f.hay ? 'nearly' : ''} out of hay. Cut tall grass with the Scythe and fork it in, or buy hay at the Outfitter.`.replace('  ', ' ') };
  const due = f.animals.filter((a) => a.milk || a.petted !== day);
  if (due.length) return { text: `BARN: ${due.map((a) => a.name).join(' and ')} ${due.length === 1 ? 'wants' : 'want'} a scratch${due.some((a) => a.milk) ? ' and milking' : ''}.` };
  if (barnBuilt(game) && !f.animals.length && !f.order) return { text: 'BARN: the stalls are empty. Ask Esther Haddix about a goat.' };
  const fruit = Object.values(f.trees).filter((t) => t.fruit > 0).length;
  if (fruit) return { text: `ORCHARD: ${fruit} tree${fruit === 1 ? ' has' : 's have'} fruit to pick in the yard.` };
  if (Object.values(f.canes).some((c) => caneReady(game, c))) return { text: 'BERRIES: the canes are ready to pick.' };
  let dry = 0;
  for (const p of game.getMap(YARD).plots) if (p.crop && !p.watered && p.days < (CROP_BY_ID[p.crop]?.days ?? 0)) dry++;
  if (dry && game.weatherNow() !== 'RAIN' && game.weatherNow() !== 'STORM') return { text: `GARDEN: ${dry} bed${dry === 1 ? ' needs' : 's need'} water today.` };
  return null;
}

/** Esther's hen names, three to a coop. */
export function henNames(coops: number): string[] { return HEN_NAMES.slice(0, Math.max(3, Math.min(HEN_NAMES.length, coops * 3))); }

/* ================================================================== */
/* Art                                                                 */
/* ================================================================== */

export function farmSprite(game: Game | null, m: MapRuntime, o: number, x: number, y: number, time: number, season: number): Canv | null {
  const morning = !!game && game.clock.minutes < 8 * 60;
  switch (o) {
    case O.SPRINKLER: return FS.sprinkler[morning ? Math.floor(time * 4) % 2 : 0];
    case O.SPRINKLER_PLUS: return FS.sprinklerPlus[morning ? Math.floor(time * 4) % 2 : 0];
    case O.BARN: return FS.barn[0];
    case O.FRUIT_TREE: {
      const t = game?.progress.farm.trees[String(m.idx(x, y))];
      if (!t || !game) return FS.tree_apple[2];
      const arr = FS[`tree_${t.kind}`], age = game.clock.day - t.day;
      if (age < 10) return arr[0];
      if (age < TREE_MATURE) return arr[1];
      if (season === 3 && !(t.kind === 'persimmon' && t.fruit)) return arr[4];
      if (t.fruit) return arr[4 + Math.min(3, t.fruit)];
      if (season === 0 && game.clock.dayOfSeason <= 14) return arr[3];
      return arr[2];
    }
    case O.BERRY_CANE: {
      const c = game?.progress.farm.canes[String(m.idx(x, y))];
      if (!c || !game) return FS.cane_blackberry[1];
      const arr = FS[`cane_${c.kind}`];
      if (season === 3) return arr[3];
      if (!caneSettled(game, c)) return arr[0];
      return caneReady(game, c) ? arr[2] : arr[1];
    }
  }
  return null;
}

/** Which art state a churn or press is in. */
export function farmMachineSprite(o: number, state: 0 | 1 | 2): Canv | null {
  if (o === O.BUTTER_CHURN) return FS.churn[state];
  if (o === O.CHEESE_PRESS) return FS.cheese[state];
  return null;
}

/** Things in the yard that block decor and beds (also used by the deco placer). */
export function farmBlocks(game: Game, x: number, y: number): boolean { return barnReserved(game, x, y); }

