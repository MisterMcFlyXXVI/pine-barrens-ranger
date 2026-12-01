/**
 * Tool tiers (data: src/data/gear.ts): Gideon's forge (hand a tool in, it's
 * ready the next morning), what each tier does when you swing it, the
 * hold-to-charge areas for the hoe and watering can, and the scythe's sweep.
 */
import type { Game } from './game';
import type { MapRuntime } from './world';
import type { Dir } from '../util';
import { O, objProps } from '../data/tiles';
import { ITEMS, CROP_BY_ID } from '../data/items';
import {
  FORGE_ITEM, FORGE_NAMES, FORGE_COST, CAN_CAP, CHOP_DMG, SCYTHE_DMG, TREE_HP, HAY_CHANCE, type ForgeLine,
} from '../data/gear';
import { Dialog } from '../ui/menus';
import { sfx } from '../audio/sfx';
import { gainXp } from './skills';
import { isTapped } from './artisan';

export const tier = (game: Game, line: ForgeLine): number => game.progress.tools[line] ?? 0;
export const canCap = (game: Game): number => CAN_CAP[tier(game, 'can')] ?? 20;
const LINE_OF_TOOL: Record<string, ForgeLine> = { hoe: 'hoe', can: 'can', axe: 'axe', pick: 'pick', machete: 'machete' };
export const toolLine = (tool: string): ForgeLine | null => LINE_OF_TOOL[tool] ?? null;

/* ================================================================== */
/* The forge                                                           */
/* ================================================================== */

/** Hand a tool to Gideon (from the ForgeMenu). */
export function handIn(game: Game, line: ForgeLine): void {
  const lv = tier(game, line), next = lv + 1, cost = FORGE_COST[next], item = FORGE_ITEM[line];
  if (!cost || next > 3) { sfx.error(); game.toast(`Your ${FORGE_NAMES[line][lv]} is as good as Gideon can make it.`); return; }
  if (game.progress.forge) { sfx.error(); game.toast(`GIDEON: "One at a time. I've still got your ${ITEMS[FORGE_ITEM[game.progress.forge.line]].name.toLowerCase()} on the anvil."`); return; }
  if (game.inv.count(item) < 1) { sfx.error(); game.toast(`Bring the ${ITEMS[item].name.toLowerCase()} in your bag.`); return; }
  const price = game.upgradePrice(cost.gold);
  if (game.gold < price) { sfx.error(); game.toast(`Not enough gold: ${price}g.`); return; }
  const short = cost.mats.filter(([id, n]) => game.inv.count(id) < n);
  if (short.length) { sfx.error(); game.toast(`GIDEON: "Bring me ${short.map(([id, n]) => `${n} ${ITEMS[id].name}`).join(' and ')} first."`); return; }
  game.gold -= price;
  for (const [id, n] of cost.mats) game.inv.remove(id, n);
  game.inv.remove(item, 1);
  game.progress.forge = { line, ready: game.clock.day + 1 };
  sfx.rockHit(); sfx.coin();
  // The garden can't wait a day: Gideon lends a plain one off the wall.
  const loaner = line === 'hoe' ? 'loaner_hoe' : line === 'can' ? 'loaner_can' : null;
  if (loaner) { const left = game.inv.add(loaner, 1); if (left) game.storage.add(loaner, left); }
  game.openOverlay(new Dialog([
    ...(loaner ? [`GIDEON takes a ${line === 'hoe' ? 'hoe' : 'watering can'} down off the wall and hands it over. "Loaner. Your garden doesn't stop for my anvil. Bring it back when you pick yours up."`] : []),
    `Gideon weighs your ${ITEMS[item].name.toLowerCase()} in one hand, squints down the edge, and sets it by the forge.`,
    `GIDEON: "${FORGE_NAMES[line][next]}. Come by in the morning. Tools don't hurry, and neither does iron."`,
    `(Your ${ITEMS[item].name.toLowerCase()} will be ready tomorrow morning. Talk to Gideon to pick it up.)`,
  ]));
}

/** Gideon's forge lines in talk.ts. */
export function forgeChoices(game: Game, openMenu: () => void): Array<{ label: string; fn: () => void }> {
  const f = game.progress.forge;
  if (f && game.clock.day >= f.ready) {
    return [{ label: `Pick up your ${ITEMS[FORGE_ITEM[f.line]].name.toLowerCase()}`, fn: () => pickUp(game) }];
  }
  return [{ label: 'Upgrade tools', fn: openMenu }];
}

function pickUp(game: Game): void {
  const f = game.progress.forge;
  if (!f) return;
  const item = FORGE_ITEM[f.line];
  // The loaner goes back on the wall (from the bag or the crate, wherever it ended up).
  for (const id of ['loaner_hoe', 'loaner_can']) { const n = game.inv.count(id); if (n) game.inv.remove(id, n); const c = game.storage.count(id); if (c) game.storage.remove(id, c); }
  game.progress.tools[f.line] = Math.min(3, tier(game, f.line) + 1);
  game.progress.forge = null;
  const left = game.inv.add(item, 1);
  if (left) game.storage.add(item, left);
  if (f.line === 'can') game.water = canCap(game);
  sfx.fanfare();
  const lv = tier(game, f.line);
  game.openOverlay(new Dialog([
    `Gideon hands it over still warm from the quench: your ${FORGE_NAMES[f.line][lv].toUpperCase()}.`,
    `GIDEON: "${['', 'Good honest iron. It\'ll outlast the handle.', 'Coke-fired. Charcoal never got iron this hot. Listen to it ring.', 'Blue-steel. I made two of these in my life, and the other one is mine.'][lv]}"`,
    ...(left ? ['(Your bag was full, so it went to the Storage Crate.)'] : []),
    ...(f.line === 'hoe' || f.line === 'can' ? ['(Hold A to charge it, then let go: the highlighted tiles all get worked at once.)'] : []),
  ]));
}

export function forgeOvernight(game: Game): string[] {
  const f = game.progress.forge;
  return f && game.clock.day === f.ready ? [`Gideon's forge: your ${FORGE_NAMES[f.line][tier(game, f.line) + 1]} is ready for pickup at the Outfitter.`] : [];
}

export function forgeLead(game: Game): { hot?: boolean; text: string } | null {
  const f = game.progress.forge;
  if (!f) return null;
  return game.clock.day >= f.ready ? { hot: true, text: `FORGE: your ${FORGE_NAMES[f.line][tier(game, f.line) + 1]} is ready. Pick it up from Gideon.` }
    : { text: `FORGE: Gideon has your ${ITEMS[FORGE_ITEM[f.line]].name.toLowerCase()}. Ready tomorrow morning.` };
}

/** Saves from before the axe and pickaxe: Gideon leaves them on the porch. */
export function ensureTools(game: Game): void {
  const owned = (id: string) => game.inv.count(id) + game.storage.count(id) > 0 || game.progress.forge?.line === (id === 'felling_axe' ? 'axe' : 'pick');
  const missing = ['felling_axe', 'pickaxe'].filter((id) => !owned(id));
  if (!missing.length) return;
  for (const id of missing) { const left = game.inv.add(id, 1); if (left) game.storage.add(id, left); }
  if (!game.progress.flags.has('got_axe_pick')) {
    game.progress.flags.add('got_axe_pick');
    game.afterOverlays(() => game.toast('Gideon left a felling axe and a pickaxe by your door: rocks are pickaxe work now, stumps and logs axe work, and your machete is a scythe.'));
  }
}

/* ================================================================== */
/* Charging (hoe & watering can)                                       */
/* ================================================================== */

const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** How far a tool can charge (0 = no charging). */
export function maxCharge(game: Game, tool: string): number {
  const line = toolLine(tool);
  return line === 'hoe' || line === 'can' ? tier(game, line) : 0;
}

/** Tiles a charged swing covers: 1 tile, a 1x3 row, a 3x3 square, a 3x6 plot, all ahead of you. */
export function areaTiles(px: number, py: number, dir: Dir, level: number): Array<[number, number]> {
  const [dx, dy] = VEC[dir];
  const [sx, sy] = [-dy, dx]; // sideways
  const out: Array<[number, number]> = [];
  const depth = [1, 3, 3, 6][level] ?? 1, width = level >= 2 ? 3 : 1;
  for (let d = 1; d <= depth; d++) for (let w = -(width >> 1); w <= width >> 1; w++) out.push([px + dx * d + sx * w, py + dy * d + sy * w]);
  return out;
}

/** A charged hoe: till every open tile in the area (bonus clay or a geode at tier 3+). */
export function chargedHoe(game: Game, tiles: Array<[number, number]>, till: (x: number, y: number) => boolean): number {
  let n = 0;
  for (const [x, y] of tiles) {
    if (!till(x, y)) continue;
    n++;
    if (tier(game, 'hoe') >= 2) {
      const r = Math.random();
      if (r < 0.04) game.give('clay', 1, x * 16 + 8, y * 16 + 8);
      else if (r < 0.055) game.give('river_geode', 1, x * 16 + 8, y * 16 + 8);
    }
  }
  return n;
}

/* ================================================================== */
/* Axe, pickaxe and scythe                                             */
/* ================================================================== */

const YARD_TREES: ReadonlySet<number> = new Set([O.PINE, O.OAK, O.MAPLE, O.BIRCH]);

/** Can this tree be felled? Only in your own yard, and never a tapped one. */
export function choppableTree(game: Game, m: MapRuntime, x: number, y: number): boolean {
  return m.id === 'CABIN_YARD' && YARD_TREES.has(m.obj(x, y)) && !isTapped(game, m.id, m.idx(x, y)) && !m.portalAt(x, y);
}

/** Damage a swing of this tool does at its tier. */
export function swingDamage(game: Game, tool: string): number {
  const line = toolLine(tool);
  if (!line) return 1;
  return line === 'machete' ? SCYTHE_DMG[tier(game, line)] : CHOP_DMG[tier(game, line)];
}

/** Is the tool's tier too low for this object? Returns the name of the tier needed. */
export function tierShort(game: Game, tool: string, o: number): string | null {
  const need = objProps(o).minTier ?? 0, line = toolLine(tool);
  if (!line || tier(game, line) >= need) return null;
  return FORGE_NAMES[line][need];
}

/** Hit points to fell a yard tree. */
export const treeHp = TREE_HP;

/** A felled tree: timber, resin, bonus at higher tiers; it leaves a stump. */
export function fellTree(game: Game, m: MapRuntime, x: number, y: number): void {
  const i = m.idx(x, y), o = m.objects[i], lv = tier(game, 'axe');
  m.removeObject(i);
  m.placeObject(i, O.STUMP);
  const cx = x * 16 + 8, cy = y * 16 + 4;
  game.give('timber', 2 + Math.floor(Math.random() * 2) + (lv >= 2 ? 2 : 0), cx, cy);
  if (o === O.PINE || Math.random() < 0.3) game.give('pine_resin', 1, cx, cy);
  if (lv >= 3 && Math.random() < 0.35) game.give(Math.random() < 0.5 ? 'wild_honeycomb' : 'pine_resin', 1, cx, cy);
  gainXp(game, 'fieldcraft', 6);
  sfx.crumble();
  game.toast(['Timber!', 'Down she comes.', 'The whole yard shakes.'][Math.floor(Math.random() * 3)]);
}

/** Bonus finds from a Blue-Steel pickaxe strike. */
export function pickBonus(game: Game, x: number, y: number): void {
  if (tier(game, 'pick') >= 3 && Math.random() < 0.25) game.give(Math.random() < 0.7 ? 'crushed_quartz' : 'banded_agate', 1, x * 16 + 8, y * 16 + 8);
}

/** Hay from a tuft of tall grass, by scythe tier. */
export function hayFor(game: Game, x: number, y: number): void {
  const lv = tier(game, 'machete');
  if (Math.random() < HAY_CHANCE[lv]) game.give('hay', lv >= 3 && Math.random() < 0.5 ? 2 : 1, x * 16 + 8, y * 16 + 8);
}

/** Extra tiles the scythe reaches beyond the facing one (tier 2: either side; tier 4: a 3x3 ahead). */
export function scytheReach(game: Game, px: number, py: number, dir: Dir): Array<[number, number]> {
  const lv = tier(game, 'machete');
  if (lv < 1) return [];
  const [dx, dy] = VEC[dir], [sx, sy] = [-dy, dx];
  const fx = px + dx, fy = py + dy;
  const out: Array<[number, number]> = [[fx + sx, fy + sy], [fx - sx, fy - sy]];
  if (lv >= 3) for (const w of [-1, 0, 1]) for (const d of [2, 3]) out.push([px + dx * d + sx * w, py + dy * d + sy * w]);
  return out;
}

/** Tier 3+ scythe: ripe crops in the arc go straight into the bag (regrowing bushes keep their roots). */
export function scytheHarvest(game: Game, tiles: Array<[number, number]>, harvest: (x: number, y: number) => void, pickCane: (x: number, y: number) => boolean): number {
  const lv = tier(game, 'machete');
  if (lv < 2) return 0;
  const m = game.cur;
  let n = 0;
  for (const [x, y] of tiles) {
    const pi = m.plotIndex(x, y);
    if (pi >= 0) {
      const plot = m.plots[pi], crop = plot.crop ? CROP_BY_ID[plot.crop] : null;
      if (crop && plot.days >= crop.days) { harvest(x, y); n++; continue; }
    }
    if (lv >= 3 && m.obj(x, y) === O.BERRY_CANE && pickCane(x, y)) n++;
  }
  return n;
}

/** For the hint and fall-through messages. */
export function toolVerb(tool: string): string { return tool === 'axe' ? 'CHOP' : tool === 'pick' ? 'BREAK' : 'CUT'; }
