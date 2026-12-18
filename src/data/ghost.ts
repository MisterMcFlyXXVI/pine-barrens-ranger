/**
 * The Ranger's Rail Pass, Stop 3: Cinderbank in the Gorge.
 *
 * A coal-and-rail ghost town in the New River Gorge style, inspired by Thurmond,
 * West Virginia (a C&O boom town that outlived its coal trade). Cinderbank's
 * company store, depot and tenant houses stand empty except for Ada Redfern,
 * the depot agent and self-appointed archivist.
 *
 *   GHOST_VILLAGE (44x36)  platform and rails (south), company store, depot,
 *                          boarded tenant houses, lanes north to the gorge
 *   GHOST_GORGE   (64x60)  the wild: river and trestle, old tipple, sealed adit,
 *                          mine office, overlook, forage and ghost-town creatures
 *   GHOST_STORE   (15x11)  company store counter and darkroom
 *   GHOST_DEPOT   (15x11)  depot waiting room: Ada, the stove, your cot
 *
 * Saves stay compatible: these are new ids only, no existing ids change, and
 * every rail save field was already optional.
 */import { T, O } from './tiles';
import { Builder } from './mapgen';
import type { MapDef, MapId } from './mapgen';
import { hash2, mulberry32, valueNoise } from '../util';
import { P } from '../graphics/palette';
import { shell, wrap } from './town';

export const GHOST_MAPS: ReadonlySet<MapId> = new Set<MapId>(['GHOST_VILLAGE', 'GHOST_GORGE', 'GHOST_STORE', 'GHOST_DEPOT']);
export const isGhost = (id: MapId): boolean => GHOST_MAPS.has(id);

export const GHOST_ARRIVE = { map: 'GHOST_VILLAGE' as MapId, x: 11, y: 30, dir: 'up' as const };
/** The cot in the depot waiting room (the bed tile is at 10,3-4; you wake below it). */export const DEPOT_BED = { map: 'GHOST_DEPOT' as MapId, x: 10, y: 5, dir: 'down' as const };
/** Ada Redfern, depot agent and archivist, at her table. */export const ADA_SPOT = { map: 'GHOST_DEPOT' as MapId, x: 5, y: 5, dir: 'down' as const };

function wild(b: Builder, id: MapId, name: string, extra: Partial<MapDef>): MapDef {
  return {
    ...extra,
    id, name, w: b.w, h: b.h, indoor: extra.indoor ?? false, wild: extra.wild ?? true, plots: [],
    forage: extra.forage ?? [], portals: extra.portals ?? [],
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt,
    structures: b.structures, signs: b.signs, zones: b.zones, meta: b.meta,
    battleColors: extra.battleColors ?? [P.FOG, P.FOREST],
  };
}

function prop(b: Builder, x: number, y: number, key: string): void {
  b.setO(x, y, O.SCENERY);
  b.meta.set(b.i(x, y), key);
}

/* ================================================================== *//* GHOST_VILLAGE — Cinderbank, 44x36                                   *//* ================================================================== */
export function buildGhostVillage(): MapDef {
  const W = 44, H = 36;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(9401);
  // Cinderbank is cut into a steep hollow: forest on three sides, the gorge
  // trail leaving by the north edge, the old C&O grade along the south.
  const exit = (x: number, y: number) => (y < 6 && x >= 19 && x <= 24) || y >= 30;
  b.border(3, 3, T.FOREST, (x, y) => (hash2(x, y, 941) < 0.55 ? O.PINE : O.HEMLOCK_TREE), exit, (x, y) => valueNoise(x, y, 941));

  // The grade: rails along the south edge, a plank platform and the end-of-branch stops.
  for (let x = 0; x < W; x++) for (const y of [32, 33]) { b.setG(x, y, T.RAIL); b.setO(x, y, O.NONE); }
  for (let x = 0; x < W; x++) for (const y of [34, 35]) { b.setG(x, y, T.FOREST); b.setO(x, y, hash2(x, y, 943) < 0.75 ? O.PINE : O.NONE); }
  for (let y = 28; y < 32; y++) for (let x = 4; x < 26; x++) { b.setG(x, y, T.PLATFORM); b.setO(x, y, O.NONE); }
  for (let y = 28; y < 32; y++) for (const x of [0, 1, W - 2, W - 1]) b.setO(x, y, O.PINE);
  b.setO(8, 28, O.BENCH); b.setO(17, 28, O.BENCH);
  b.setO(14, 28, O.RAIL_BOARD);
  b.setO(5, 31, O.SIGNAL_LANTERN);
  b.setO(21, 28, O.MILK_CANS);
  b.sign(4, 28, 'CINDERBANK -- C&O RY. NEW RIVER GORGE BRANCH. Elev. 1,180 ft. The company store keeps what the company town needs. Trains stop here twice a week, and go back down when they are told.');

  // Lanes: platform up the hollow to the store, depot, and the gorge trail.
  b.trail([[11, 27], [11, 22], [15, 19], [21, 18], [26, 16], [30, 14]], 2);
  b.trail([[11, 22], [9, 14]], 1);
  b.trail([[21, 18], [21, 0]], 2);
  for (let y = 0; y < 6; y++) for (let x = 19; x <= 24; x++) b.setO(x, y, O.NONE);

  // The company store, the depot, and the empty tenant houses.
  b.structure({ kind: 'house', x: 27, y: 9, w: 6, h: 5, door: { x: 30, y: 13 }, open: true, variant: 30, windows: [[18, 22], [76, 22], [34, 62]], lockedMsg: '' });
  b.structure({ kind: 'house', x: 6, y: 9, w: 6, h: 5, door: { x: 9, y: 13 }, open: true, variant: 31, windows: [[18, 20], [76, 20]], chimney: [68, -38] });
  const BOARDED = 'Boarded up since the mine closed. Through a gap in the planks: bare floor, a cold stove, and a calendar still turned to October 1958. Nobody has come back for it.';
  b.structure({ kind: 'house', x: 14, y: 8, w: 5, h: 4, door: { x: 16, y: 11 }, open: false, variant: 32, windows: [[16, 12], [58, 12]], lockedMsg: BOARDED });
  b.structure({ kind: 'house', x: 36, y: 15, w: 4, h: 4, door: { x: 37, y: 18 }, open: false, variant: 32, windows: [[16, 14]], lockedMsg: BOARDED });
  b.structure({ kind: 'house', x: 35, y: 22, w: 5, h: 4, door: { x: 37, y: 25 }, open: false, variant: 32, windows: [[18, 12], [56, 12]], lockedMsg: BOARDED });
  b.sign(11, 15, 'CINDERBANK DEPOT. Agent on duty. Mail, freight and gossip. The waiting room stove is kept lit.');
  b.sign(33, 14, 'CINDERBANK COMPANY STORE. Everything for the miner and the miner\'s family. We buy what the gorge grows (and what you haul out of it).');
  b.sign(37, 26, 'CINDERBANK MINING & MANUFACTURING CO. --- No. 2 GORGE DRIFT. Property of the company. Keep out.');

  // Company-town furniture: the water tower above the roofs, a stray coal car on a spur, lamps.
  prop(b, 22, 11, 'watertower');
  prop(b, 24, 26, 'coalcar');
  for (const [x, y] of [[6, 27], [18, 25], [34, 22], [27, 20], [21, 8]]) b.setO(x, y, O.LAMP);
  for (const [x, y] of [[3, 15], [12, 24], [34, 29]]) b.setO(x, y, O.WOODPILE);
  for (const [x, y] of [[26, 23], [5, 24], [41, 20]]) b.setO(x, y, O.FENCE);
  for (const [x, y] of [[25, 22], [13, 26]]) b.setO(x, y, O.CRATE);
  for (const [x, y] of [[3, 12], [40, 12]]) b.setO(x, y, O.FLOWERS);

  // Clutter in the empty lots.
  for (let y = 6; y < 28; y++) for (let x = 2; x < W - 2; x++) {
    if (b.g(x, y) !== T.GRASS || b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y)) || b.signs.has(b.i(x, y))) continue;
    const roll = r();
    if (roll < 0.035) { b.setG(x, y, T.FOREST); b.setO(x, y, O.PINE); }
    else if (roll < 0.055) b.setO(x, y, O.TALLGRASS);
    else if (roll < 0.07) b.setO(x, y, O.BRUSH);
    else if (roll < 0.078) b.setO(x, y, O.BOULDER);
  }
  // Keep the platform, doors and lanes clear.
  for (const [x, y] of [[11, 30], [11, 29], [11, 28], [11, 27], [11, 26], [11, 25], [11, 24], [9, 14], [9, 15], [30, 14], [30, 15], [21, 18], [21, 17], [21, 16], [21, 1], [10, 26], [13, 27], [29, 27]]) b.setO(x, y, O.NONE);

  const village = b.collect((x, y) => y >= 12 && y < 27 && b.g(x, y) === T.GRASS && b.free(x, y) && hash2(x, y, 947) < 0.35);
  return wild(b, 'GHOST_VILLAGE', 'Cinderbank', {
    wild: false,
    battleColors: [P.FOG, P.FOREST],
    forage: [{ spots: village, table: ['gorge_serviceberry', 'gorge_pawpaw', 'gorge_walnut', 'gorge_ramp'], count: 4 }],
    portals: [
      { x: 19, y: 0, w: 6, h: 1, to: 'GHOST_GORGE', tx: 31, ty: 58, dir: 'up', closedMsg: '' },
      { x: 9, y: 13, w: 1, h: 1, to: 'GHOST_DEPOT', tx: 7, ty: 8, dir: 'up', closedMsg: '' },
      { x: 30, y: 13, w: 1, h: 1, to: 'GHOST_STORE', tx: 7, ty: 8, dir: 'up', closedMsg: '' },
    ],
  });
}

/* ================================================================== *//* GHOST_GORGE — the wild river gorge, 64x60                           *//* ================================================================== */
export function buildGhostGorge(): MapDef {
  const W = 64, H = 60;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(9410);
  const exit = (x: number, y: number) => y > H - 7 && x >= 27 && x <= 34;
  b.border(4, 3, T.FOREST, (x, y) => (hash2(x, y, 9411) < 0.55 ? O.PINE : O.HEMLOCK_TREE), exit, (x, y) => valueNoise(x, y, 9411));

  // The New River-style gorge: a broad river running east-west below the village side,
  // with shallow sandy bars on either bank.
  const riverY = (x: number) => 37 + Math.round(Math.sin(x * 0.12) * 1.2 + Math.sin(x * 0.31) * 0.5);
  for (let x = 0; x < W; x++) {
    const cy = riverY(x);
    for (const dy of [-2, 2]) {
      const y = cy + dy;
      if (b.in(x, y) && b.g(x, y) !== T.VOID && b.g(x, y) !== T.WATER && !b.structAt.has(b.i(x, y))) { b.setG(x, y, T.SAND); b.setO(x, y, O.NONE); }
    }
    for (let dy = -1; dy <= 1; dy++) {
      const y = cy + dy;
      if (!b.in(x, y)) continue;
      b.setG(x, y, T.WATER); b.setO(x, y, O.NONE);
    }
  }

  // Trails: village -> river crossing -> tipple and adit -> north to the overlook.
  b.trail([[31, 59], [31, 51], [29, 45], [31, 34], [32, 27], [37, 22], [46, 22], [50, 21]], 2);
  b.trail([[29, 45], [21, 44], [16, 44]], 2);
  b.trail([[29, 45], [20, 41], [13, 36], [10, 34]], 1);
  b.trail([[16, 44], [22, 39], [31, 34]], 1);
  b.trail([[42, 46], [36, 45], [29, 45]], 1);
  // Restore the bridge deck over the river after the trails.
  for (let x = 30; x <= 32; x++) for (let dy = -1; dy <= 1; dy++) { const y = riverY(x) + dy; if (b.g(x, y) === T.WATER || b.g(x, y) === T.BRIDGE) b.setG(x, y, T.BRIDGE); }

  // The tipple, the sealed adit, the old mine office and the overlook.
  prop(b, 16, 42, 'tipple');
  prop(b, 9, 32, 'adit');
  prop(b, 35, 39, 'trestle');
  prop(b, 50, 19, 'overlook');
  b.sign(18, 42, 'No. 2 TIPPLE. Coal rode the slope down from the drift, got sized and sorted in the tipple, and dropped into hoppers for the cars below. The timbers groan when the wind is up. Stay clear of the chutes.');
  b.sign(11, 32, 'NO. 2 DRIFT MOUTH. Sealed by the company in 1958 after the fire. Do not enter. The old miners left a lamp on the timbering; it is still there, and nobody admits to lighting it.');
  b.sign(48, 21, 'THE OVERLOOK. Cinderbank from above: the store, the depot, the rails, the river taking the broad curve west. The whole town fits in two hands.');

  // The old mine office, shut since the drift closed.
  for (let y = 41; y <= 45; y++) for (let x = 39; x <= 44; x++) { b.setG(x, y, T.GRASS); b.setO(x, y, O.NONE); }
  b.structure({ kind: 'shed', x: 40, y: 42, w: 4, h: 3, door: { x: 42, y: 44 }, open: false, windows: [[24, 12]], lockedMsg: 'CINDERBANK MINING & MANUFACTURING CO. --- No. 2 OFFICE. Padlocked. Through the dirty window: a roll-top desk, a shelf of ledgers, a coat still on its hook. The company left in a hurry in \'58.' });
  // A tenant house in the laurel above the tipple, roofline sagging.
  for (let y = 15; y <= 21; y++) for (let x = 5; x <= 11; x++) { if (b.g(x, y) !== T.WATER) { b.setG(x, y, T.GRASS); b.setO(x, y, O.NONE); } }
  b.structure({ kind: 'house', x: 6, y: 17, w: 5, h: 4, door: { x: 8, y: 20 }, open: false, variant: 32, windows: [[16, 12], [56, 12]], lockedMsg: 'An empty company house up the gorge. A child\'s chalk lines are still drawn on the porch step, though the rain is taking them.' });

  // Rhododendron, hemlock, brush and rock: the gorge has grown back over the works.
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const g = b.g(x, y);
    if ((g !== T.GRASS && g !== T.FOREST) || !b.free(x, y) || b.signs.has(b.i(x, y))) continue;
    if (b.neighbors4(x, y, (gg) => gg === T.PATH || gg === T.WATER || gg === T.BRIDGE || gg === T.SAND)) continue;
    const roll = r();
    if (g === T.GRASS) {
      if (roll < 0.05) { b.setG(x, y, T.FOREST); b.setO(x, y, O.PINE); }
      else if (roll < 0.085) b.setO(x, y, O.RHODODENDRON);
      else if (roll < 0.12) b.setO(x, y, O.BRUSH);
      else if (roll < 0.155) b.setO(x, y, O.TALLGRASS);
      else if (roll < 0.17) b.setO(x, y, O.FERN);
      else if (roll < 0.18) b.setO(x, y, O.BOULDER);
    }
  }
  // Clearings around the overlook and the trail head so they read.
  for (const [x, y] of [[50, 20], [49, 21], [50, 22], [51, 21], [31, 58], [31, 57], [30, 58], [32, 58], [16, 45], [15, 44], [17, 44]]) b.setO(x, y, O.NONE);

  b.zone('gorge', 0, 0, W, H);
  b.zone('tipple', 11, 38, 14, 12);

  const nearWater = (x: number, y: number) => b.neighbors4(x, y, (g) => g === T.WATER || g === T.BRIDGE || g === T.SAND);
  const inTipple = (x: number, y: number) => x >= 11 && x <= 24 && y >= 38 && y <= 49;
  const nearExit = (x: number, y: number) => y > 53 && x >= 26 && x <= 35;
  const shade = b.collect((x, y) => b.g(x, y) === T.GRASS && b.free(x, y) && !nearExit(x, y) && b.neighbors4(x, y, (g) => g === T.FOREST || g === T.HEMLOCK) && hash2(x, y, 9421) < 0.5);
  const meadow = b.collect((x, y) => b.g(x, y) === T.GRASS && b.free(x, y) && !nearExit(x, y) && hash2(x, y, 9422) < 0.4);
  const bank = b.collect((x, y) => (b.g(x, y) === T.SAND || b.g(x, y) === T.GRASS) && b.free(x, y) && !nearExit(x, y) && nearWater(x, y) && hash2(x, y, 9423) < 0.55);
  const grade = b.collect((x, y) => inTipple(x, y) && b.g(x, y) === T.GRASS && b.free(x, y) && hash2(x, y, 9424) < 0.6);

  return wild(b, 'GHOST_GORGE', 'The Gorge', {
    battleColors: [P.TWILIGHT, P.FOREST],
    forage: [
      { spots: shade, table: ['gorge_ramp', 'gorge_ramp', 'gorge_serviceberry'], count: 4 },
      { spots: meadow, table: ['gorge_serviceberry', 'gorge_pawpaw', 'gorge_walnut'], count: 5 },
      { spots: bank, table: ['gorge_glass', 'gorge_glass', 'gorge_spike'], count: 4 },
      { spots: grade, table: ['gorge_spike', 'gorge_spike', 'gorge_walnut'], count: 3 },
      { spots: meadow, table: ['wintergreen_berry', 'wintergreen_berry', 'gorge_walnut'], count: 4, only: 'season:Winter' },
    ],
    portals: [
      { x: 27, y: H - 1, w: 8, h: 1, to: 'GHOST_VILLAGE', tx: 21, ty: 1, dir: 'down', closedMsg: '' },
    ],
  });
}

/* ================================================================== *//* Interiors                                                           *//* ================================================================== */
/** The Cinderbank depot: a waiting room, a stove, a cot and Ada's table. */export function buildGhostDepot(): MapDef {
  const W = 15, H = 11;
  const b = shell(W, H, T.FLOOR, 7);
  for (const x of [3, 11]) b.setO(x, 1, O.WINDOW);
  b.setO(5, 1, O.POSTER);
  b.place(8, 3, O.FIREPLACE, 2, 1);
  b.setO(3, 3, O.DESK);
  b.setO(1, 3, O.BOOKSHELF); b.setO(2, 3, O.BOOKSHELF);
  b.setO(12, 3, O.SHELF);
  b.place(10, 3, O.BED, 1, 2);
  b.setO(4, 5, O.TABLE); b.setO(3, 5, O.CHAIR);
  b.setO(12, 8, O.CRATE); b.setO(1, 8, O.PLANT); b.setO(1, 7, O.WOODPILE);
  for (let x = 5; x <= 8; x++) b.setG(x, 5, T.RUG);
  b.setG(7, 8, T.RUG);
  // Make sure the doorway and Ada's place are clear.
  for (const [x, y] of [[7, 10], [7, 9], [7, 8], [5, 5], [5, 6], [4, 4], [10, 5], [6, 7]]) b.setO(x, y, O.NONE);
  return wrap(b, 'GHOST_DEPOT', 'Cinderbank Depot', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 7, y: 10, w: 1, h: 1, to: 'GHOST_VILLAGE', tx: 9, ty: 14, dir: 'down', closedMsg: '' }],
  });
}

/** The Cinderbank Company Store: shelves, a counter and a darkroom in the back. */export function buildGhostStore(): MapDef {
  const W = 15, H = 11;
  const b = shell(W, H, T.FLOOR, 7);
  for (const x of [3, 11]) b.setO(x, 1, O.WINDOW);
  b.setO(7, 1, O.POSTER);
  b.setO(2, 3, O.DARKROOM);
  b.setO(1, 3, O.SHELF); b.setO(12, 3, O.SHELF); b.setO(13, 3, O.SHELF);
  b.setO(10, 3, O.COUNTER);
  for (let x = 4; x <= 9; x++) b.setO(x, 5, O.COUNTER);
  b.setO(11, 7, O.TABLE); b.setO(10, 7, O.CHAIR);
  b.setO(12, 8, O.CRATE); b.setO(1, 8, O.CRATE); b.setO(1, 7, O.PLANT);
  for (let x = 4; x <= 7; x++) b.setG(x, 7, T.RUG);
  for (const [x, y] of [[7, 10], [7, 9], [7, 8], [7, 6]]) b.setO(x, y, O.NONE);
  return wrap(b, 'GHOST_STORE', 'Cinderbank Company Store', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 7, y: 10, w: 1, h: 1, to: 'GHOST_VILLAGE', tx: 30, ty: 14, dir: 'down', closedMsg: '' }],
  });
}
