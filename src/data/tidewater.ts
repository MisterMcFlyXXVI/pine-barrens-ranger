/**
 * The Ranger's Rail Pass, Stop 2: Tidewater, the Chesapeake terminus.
 *
 * The C&O ran its coal from the Holler hollows all the way east to the piers at
 * Newport News. At the end of the line sits a foggy oyster-tonging village in the
 * style of the old bay towns (Newport News' waterfront, Tangier Island's crab
 * shanties): a boardwalk waterfront, a working lighthouse, the oyster shanty &
 * chandlery, a boarding house, and the ruined C&O coal pier.
 *
 *   TIDEWATER_VILLAGE (56x44)  platform (north) -> lanes -> the waterfront boardwalk -> harbor flats
 *     boarding house / chandlery / lighthouse doors -> interiors; west -> the marsh; east -> the bay
 *   TIDEWATER_MARSH (72x64)    salt marsh: cordgrass, tidal guts, mud flats, oyster beds, a boardwalk loop
 *   TIDEWATER_BAY (72x64)      the mainland beach, a barrier island, sandbars, the outer bar with the wreck
 *
 * The tide (engine/tide.ts) floods T.FLAT near high water and uncovers T.BAR only near low.
 * The skiff (regional kit) rows over open water at any tide. Every road a story needs is
 * on dry boardwalk or beach; sandbars are for low tide or the skiff.
 */
import { T, O } from './tiles';
import { Builder } from './mapgen';
import type { MapDef, MapId } from './mapgen';
import { hash2, mulberry32, valueNoise } from '../util';
import { P } from '../graphics/palette';
import { shell, wrap } from './town';

export const TIDE_MAPS: ReadonlySet<MapId> = new Set<MapId>(['TIDEWATER_VILLAGE', 'TIDEWATER_INN', 'TIDEWATER_SHOP', 'TIDEWATER_LIGHT', 'TIDEWATER_MARSH', 'TIDEWATER_BAY', 'TIDEWATER_GAUGE']);
export const isTidewater = (id: MapId): boolean => TIDE_MAPS.has(id);
/** Outdoor maps where the tide runs (and the skiff rows). */
export const TIDAL_MAPS: ReadonlySet<MapId> = new Set<MapId>(['TIDEWATER_VILLAGE', 'TIDEWATER_MARSH', 'TIDEWATER_BAY']);

export const TIDE_ARRIVE = { map: 'TIDEWATER_VILLAGE' as MapId, x: 12, y: 6, dir: 'down' as const };
export const INN_BED = { map: 'TIDEWATER_INN' as MapId, x: 2, y: 5, dir: 'down' as const };
/** Captain Maeve Callahan, in the keeper's room at the foot of the lighthouse. */
export const MAEVE_SPOT = { map: 'TIDEWATER_LIGHT' as MapId, x: 5, y: 10, dir: 'down' as const };
/** The Hinton's bones on the outer bar, and the thing in the sand beside them. */
export const WRECK_CHEST_AT: [number, number] = [58, 43];

function wild(b: Builder, base: Omit<MapDef, 'ground' | 'objects' | 'anchors' | 'structAt' | 'structures' | 'signs' | 'zones' | 'indoor' | 'wild' | 'plots' | 'w' | 'h'>): MapDef {
  return {
    ...base,
    w: b.w, h: b.h, indoor: false, wild: true, plots: [],
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt,
    structures: b.structures, signs: b.signs, zones: b.zones, meta: b.meta,
  };
}

/* ================================================================== */
/* TIDEWATER_VILLAGE — 56x44                                           */
/* ================================================================== */

export function buildTideVillage(): MapDef {
  const W = 56, H = 44;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(9101);
  // Pines along the north and the sides; the rails come in along the top.
  for (let y = 0; y < 2; y++) for (let x = 0; x < W; x++) { b.setG(x, y, T.FOREST); b.setO(x, y, O.PINE); }
  for (const y of [2, 3]) for (let x = 0; x < W; x++) { b.setG(x, y, T.RAIL); b.setO(x, y, O.NONE); }
  for (let y = 4; y < 30; y++) for (const x of [0, 1, W - 2, W - 1]) {
    if (x < 2 && y >= 18 && y <= 24) continue; // the marsh road out west
    b.setG(x, y, T.FOREST); b.setO(x, y, O.PINE);
  }
  // The platform and the end-of-line board.
  b.rectG(4, 4, 22, 3, T.PLATFORM);
  b.setO(6, 4, O.BENCH); b.setO(20, 4, O.BENCH); b.setO(24, 4, O.SIGNAL_LANTERN); b.setO(23, 6, O.MILK_CANS);
  b.sign(4, 4, 'C&O RY. -- TIDEWATER. End of the line from the mountains: every car of Holler coal for eighty years rolled down to these piers. Mind the gap; mind the gulls.');

  // The waterfront: the boardwalk promenade, then a ragged shore: a little cove of mud flats under
  // the boarding house, a sandy beach by the pier, and the lighthouse point running out into the harbor.
  const shore = (x: number) => {
    const n = valueNoise(x / 5, 0.5, 71) - 0.5;
    let sandTo = 34 + Math.round(Math.sin(x * 0.27) * 1.2 + n * 2); // first flat row
    let waterAt = sandTo + 2 + Math.round((valueNoise(x / 4, 3.5, 72) - 0.3) * 3);
    if (x >= 2 && x <= 10) { const t = Math.abs(x - 6) / 4; sandTo = 32 + Math.round(t); waterAt = 34 + Math.round(t * 2); } // Pearce's Cove
    if (x >= 44) { sandTo = 38 + Math.round(Math.sin((x - 44) * 0.35) * 1.5); waterAt = sandTo + 1; } // the point
    return { sandTo: Math.min(sandTo, 38), waterAt: Math.max(waterAt, sandTo + 1) };
  };
  for (let x = 0; x < W; x++) {
    const { sandTo, waterAt } = shore(x);
    for (const y of [30, 31]) { b.setG(x, y, T.BOARDWALK); b.setO(x, y, O.NONE); }
    for (let y = 32; y < H; y++) { b.setG(x, y, y < sandTo ? T.SAND : y < waterAt ? T.FLAT : T.WATER); b.setO(x, y, O.NONE); }
  }
  for (const x of [0, 1]) for (const y of [30, 31]) { b.setG(x, y, T.SAND); b.setO(x, y, O.PINE); }
  // Riprap round the point's seaward edge, keeping the harbor off the lighthouse.
  for (let x = 43; x < W; x++) {
    const { sandTo } = shore(x);
    b.setO(x, sandTo - 1, O.SCENERY); b.meta.set(b.i(x, sandTo - 1), 'riprap');
  }
  for (let y = shore(43).sandTo; y < shore(44).sandTo - 1; y++) { b.setO(44, y, O.SCENERY); b.meta.set(b.i(44, y), 'riprap'); }
  // The ruined C&O coal pier: a trestle of black pilings marching out into the harbor, its deck long gone in the middle.
  for (let y = 32; y < H; y++) for (const x of [19, 22]) if (y % 2 === 0) { b.setO(x, y, O.PILING); }
  for (let y = 32; y < 37; y++) for (const x of [20, 21]) { b.setG(x, y, T.BOARDWALK); b.setO(x, y, O.NONE); }
  for (let y = 40; y < 43; y++) for (const x of [20, 21]) { b.setG(x, y, T.BOARDWALK); b.setO(x, y, O.NONE); }
  b.sign(23, 32, 'C&O COAL PIER No. 9 (RUINS). Built 1904, burned 1955. Colliers loaded here for Boston, Baltimore and the world. The deck fell in the hurricane of \'33; the pilings are hard pine and will outlast us all.');

  // The lighthouse on the point (east), with its little sand apron.
  for (let y = 18; y < 30; y++) for (let x = 42; x < W - 2; x++) { b.setG(x, y, T.SAND); b.setO(x, y, O.NONE); }
  b.place(47, 21, O.LIGHTHOUSE, 3, 3);
  b.setO(48, 23, O.NONE); b.anchors.delete(b.i(48, 23)); // the door
  b.sign(51, 24, 'TIDEWATER POINT LIGHT. Est. 1872. Keeper: Capt. M. Callahan (ret.). The light is on from sunset to sunrise. Visitors knock.');

  // Lanes: platform -> green -> waterfront; a road west to the marsh; the point.
  b.trail([[12, 7], [13, 12], [20, 17], [27, 21], [28, 29]]);
  b.trail([[13, 12], [7, 18], [3, 21], [-1, 21]]);
  b.trail([[27, 21], [36, 22], [44, 24], [48, 24]]);
  b.trail([[8, 17], [8, 18]], 1);
  b.trail([[36, 17], [36, 21]], 1);

  // The boarding house (storm-window porch, widow's walk) and the oyster shanty & chandlery.
  b.structure({ kind: 'house', x: 5, y: 12, w: 6, h: 5, door: { x: 8, y: 16 }, open: true, variant: 10, windows: [[15, 10], [83, 10], [30, 58], [72, 58]], chimney: [15, -37] });
  b.structure({ kind: 'house', x: 33, y: 12, w: 6, h: 5, door: { x: 36, y: 16 }, open: true, variant: 11, windows: [[80, 40], [66, 38]] });
  b.sign(11, 17, 'MRS. PEARCE\'S BOARDING HOUSE. Clean rooms, hot water, fish on Fridays. Rail Pass holders welcome. Mind the porch: it\'s all windows.');
  b.sign(39, 17, 'TIDEWATER OYSTER SHANTY & CHANDLERY. Rope, tar, tongs, bait. WE BUY: oysters, crabs, rockfish, toadfish, glasswort, sea glass.');
  // The Ashbys' stilt house on the low lot by the cove, up out of reach of the next big storm.
  for (let y = 24; y < 30; y++) for (let x = 2; x < 19; x++) if (b.g(x, y) === T.GRASS) { b.setG(x, y, valueNoise(x / 3, y / 2.5, 31) < 0.62 || y >= 28 ? T.SAND : T.GRASS); b.setO(x, y, O.NONE); }
  b.structure({ kind: 'house', x: 13, y: 24, w: 5, h: 5, door: { x: 15, y: 28 }, open: false, variant: 12, windows: [[17, -5], [63, -5]],
    lockedMsg: 'The Ashby place stands on eight-foot pilings. The August storm of \'33 put four feet of bay in the old parlor, so when they rebuilt they built up. A note on the stair: "GONE TONGING. BACK ON THE EVENING TIDE."' });
  b.trail([[15, 29], [15, 30]], 1, T.SAND);
  for (const [x, y] of [[4, 27], [7, 26], [10, 28], [3, 25]]) b.setO(x, y, O.CORDGRASS);
  // A waterman's Cape up the lane, wash on the line, a buoy tree by the gate.
  b.structure({ kind: 'house', x: 42, y: 9, w: 5, h: 4, door: { x: 44, y: 12 }, open: false, variant: 14, windows: [[16, 24], [65, 24], [40, -8]], chimney: [40, -36],
    lockedMsg: 'Blue-grey clapboard and a red door. The Tylers: Captain Ben works the deadrise on the beach; Junie keeps the window boxes and, she\'ll tell you, the whole waterfront.' });
  b.trail([[44, 13], [44, 23]], 1);
  for (const [x, y, k] of [[48, 11, 'clothes'], [49, 11, 'clothes_end'], [41, 12, 'buoytree']] as const) { b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), k); }
  // A soft-crab shanty out over the harbor on its own pilings, and the dock down its west side.
  for (let y = 32; y < 41; y++) for (const x of [36, 37]) { b.setG(x, y, T.BOARDWALK); b.setO(x, y, O.NONE); }
  for (let y = 36; y < 40; y++) for (let x = 38; x < 42; x++) { b.setG(x, y, T.WATER); b.setO(x, y, O.NONE); }
  b.structure({ kind: 'house', x: 38, y: 37, w: 4, h: 3, door: { x: 39, y: 39 }, open: false, variant: 13, windows: [[36, -10], [49, -2]],
    lockedMsg: 'The shedding shanty. Under the bare bulb, rows of floats hold peeler crabs waiting to slip their shells: a soft crab has to come out of the water within hours. Nobody\'s here but the crabs.' });
  b.setO(38, 32, O.SCENERY); b.meta.set(b.i(38, 32), 'shanty_sign');
  // Crab pots, a beached skiff, a deadrise on blocks, driftwood and an old anchor along the waterfront.
  for (const [x, y] of [[4, 29], [12, 29], [19, 29], [31, 29], [40, 29]]) b.setO(x, y, O.CRAB_POTS);
  b.setO(25, 33, O.SKIFF);
  b.place(28, 32, O.DEADRISE, 2, 1);
  for (const [x, y, k] of [[13, 33, 'driftwood'], [33, 32, 'anchor'], [16, 32, 'driftwood']] as const) if (b.g(x, y) === T.SAND) { b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), k); }
  b.sign(25, 29, 'TIDE BOARD. Low water uncovers the flats and the bars; high water floods them. Your skiff rows anywhere there\'s water: walk off the dock and you\'re rowing.');
  b.zone('marsh', 0, 34, W, 10);

  // A few loblolly pines, wax myrtle and fence along the lanes.
  for (let y = 7; y < 29; y++) for (let x = 2; x < W - 2; x++) {
    if (b.g(x, y) !== T.GRASS || b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y))) continue;
    const roll = r();
    if (roll < 0.03) b.setO(x, y, O.PINE);
    else if (roll < 0.05) b.setO(x, y, O.BRUSH);
    else if (roll < 0.065) b.setO(x, y, O.FLOWERS);
  }
  for (const [x, y] of [[12, 7], [8, 17], [36, 17], [48, 24], [12, 6]]) b.setO(x, y, O.NONE);
  // The departure board goes up last, so no lane runs over it.
  b.setO(13, 4, O.RAIL_BOARD);

  const beach = b.collect((x, y) => (y === 32 || y === 33) && b.free(x, y) && hash2(x, y, 3) < 0.5);
  const flats = b.collect((x, y) => b.g(x, y) === T.FLAT && b.free(x, y) && hash2(x, y, 5) < 0.2);
  return wild(b, {
    id: 'TIDEWATER_VILLAGE', name: 'Tidewater', battleColors: [P.FOG, P.MIST],
    portals: [
      { x: 0, y: 18, w: 1, h: 7, to: 'TIDEWATER_MARSH', tx: 70, ty: 21, dir: 'left', closedMsg: '' },
      { x: W - 1, y: 30, w: 1, h: 2, to: 'TIDEWATER_BAY', tx: 1, ty: 10, dir: 'right', closedMsg: '' },
      { x: 8, y: 16, w: 1, h: 1, to: 'TIDEWATER_INN', tx: 6, ty: 8, dir: 'up', closedMsg: '' },
      { x: 36, y: 16, w: 1, h: 1, to: 'TIDEWATER_SHOP', tx: 6, ty: 8, dir: 'up', closedMsg: '' },
      { x: 48, y: 23, w: 1, h: 1, to: 'TIDEWATER_LIGHT', tx: 5, ty: 13, dir: 'up', closedMsg: '' },
    ],
    forage: [
      { spots: beach, count: 2, table: ['sea_glass', 'sea_glass', 'glasswort'] },
      { spots: flats, count: 2, table: ['glasswort', 'sea_glass'] },
    ],
  });
}

/* ================================================================== */
/* Interiors                                                           */
/* ================================================================== */

export function buildTideInn(): MapDef {
  const W = 13, H = 10;
  const b = shell(W, H, T.FLOOR, 6);
  for (const x of [3, 9]) b.setO(x, 1, O.WINDOW);
  b.place(2, 3, O.BED, 1, 2);
  b.setO(4, 3, O.DESK);
  b.setO(9, 3, O.BOOKSHELF); b.setO(10, 3, O.BOOKSHELF);
  b.setO(8, 6, O.TABLE); b.setO(7, 6, O.CHAIR); b.setO(9, 6, O.CHAIR);
  b.setO(1, 8, O.PLANT); b.setO(11, 8, O.CRATE);
  b.setG(2, 6, T.RUG); b.setG(3, 6, T.RUG);
  return wrap(b, 'TIDEWATER_INN', "Mrs. Pearce's Boarding House", {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 6, y: 9, w: 1, h: 1, to: 'TIDEWATER_VILLAGE', tx: 8, ty: 17, dir: 'down', closedMsg: '' }],
  });
}

export function buildTideShop(): MapDef {
  const W = 13, H = 10;
  const b = shell(W, H, T.FLOOR, 6);
  for (const x of [3, 9]) b.setO(x, 1, O.WINDOW);
  for (let x = 4; x <= 8; x++) b.setO(x, 5, O.COUNTER);
  b.setO(6, 5, O.NET_RACK);
  b.setO(1, 3, O.SHELF); b.setO(2, 3, O.SHELF); b.setO(10, 3, O.SHELF); b.setO(11, 3, O.SHELF);
  b.setO(1, 7, O.CRAB_POTS); b.setO(11, 7, O.CRATE); b.setO(11, 8, O.CRATE);
  b.setO(3, 6, O.DARKROOM);
  return wrap(b, 'TIDEWATER_SHOP', 'Oyster Shanty & Chandlery', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 6, y: 9, w: 1, h: 1, to: 'TIDEWATER_VILLAGE', tx: 36, ty: 17, dir: 'down', closedMsg: '' }],
  });
}

/** The lighthouse: the lamp room at the top of the iron ladder, and the keeper's room at the foot. */
export function buildTideLight(): MapDef {
  const W = 11, H = 15;
  const b = shell(W, H, T.FLOOR, 5);
  // The floor between the two rooms: a wall with the ladder hatch at x=5.
  for (let x = 1; x < W - 1; x++) { b.setG(x, 7, T.WALL_FACE); b.setO(x, 7, O.NONE); }
  b.setO(5, 6, O.NONE); b.setO(5, 8, O.NONE);
  // The lamp room (rows 3-6): the Fresnel lens on its pedestal, the watch table and chair.
  for (const x of [2, 4, 6, 8]) b.setO(x, 1, O.WINDOW);
  b.setO(5, 4, O.FRESNEL);
  b.setO(2, 3, O.TABLE); b.setO(3, 3, O.CHAIR);
  b.setO(8, 3, O.CRATE);
  // The keeper's room (rows 8-13): log books, the stove, the chart table, the kettle.
  b.setO(1, 9, O.BOOKSHELF); b.setO(2, 9, O.BOOKSHELF);
  b.setO(8, 9, O.STOVE); b.setO(9, 9, O.SHELF);
  b.setO(3, 11, O.MAP_TABLE); b.setO(7, 11, O.TABLE); b.setO(8, 11, O.CHAIR);
  b.setO(1, 13, O.PLANT); b.setO(9, 13, O.CRATE);
  for (let x = 4; x <= 6; x++) b.setG(x, 13, T.RUG);
  return wrap(b, 'TIDEWATER_LIGHT', 'Tidewater Point Light', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    climbs: [{ x: 5, top: 6, bottom: 8, name: 'the lamp room', free: 'ladder' }],
    portals: [{ x: 5, y: 14, w: 1, h: 1, to: 'TIDEWATER_VILLAGE', tx: 48, ty: 24, dir: 'down', closedMsg: '' }],
  });
}

/** The U.S. Coast & Geodetic Survey tide-gauge house in the marsh: the float well, the drum, sixty years of ink. */
export function buildTideGauge(): MapDef {
  const W = 13, H = 10;
  const b = shell(W, H, T.FLOOR, 6);
  for (const x of [3, 9]) b.setO(x, 1, O.WINDOW);
  b.setO(2, 3, O.TABLE); b.setO(3, 3, O.CHAIR);
  b.setO(8, 3, O.MAP_TABLE);
  b.setO(9, 2, O.SHELF); b.setO(10, 2, O.SHELF);
  b.setO(1, 6, O.BOOKSHELF); b.setO(2, 6, O.BOOKSHELF);
  b.setO(10, 6, O.DESK);
  b.setO(3, 7, O.CRATE);
  b.setO(10, 8, O.PLANT);
  b.rectG(5, 6, 3, 1, T.RUG);
  return wrap(b, 'TIDEWATER_GAUGE', 'The Tide-Gauge House', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 6, y: 9, w: 1, h: 1, to: 'TIDEWATER_MARSH', tx: 27, ty: 7, dir: 'down', closedMsg: '' }],
  });
}

/* ================================================================== */
/* TIDEWATER_MARSH — 72x64                                             */
/* ================================================================== */

export function buildTideMarsh(): MapDef {
  const W = 72, H = 64;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(9201);
  // The bay along the south; a fringe of loblolly pine and wax myrtle on the north.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (y >= 56) { b.setG(x, y, T.WATER); continue; }
    if (y >= 52) { b.setG(x, y, T.FLAT); continue; }
    if (y < 3 || x < 2 || (x > W - 3 && (y < 17 || y > 25))) { b.setG(x, y, T.FOREST); b.setO(x, y, hash2(x, y, 7) < 0.7 ? O.PINE : O.BRUSH); }
  }
  // Tidal guts: winding creeks out of the bay. The main gut has deep water down its middle.
  const gut = (x0: number, amp: number, freq: number, top: number, width: number, deep: boolean) => {
    for (let y = top; y < 56; y++) {
      const cx = Math.round(x0 + amp * Math.sin(y * freq + x0));
      for (let dx = -width; dx <= width; dx++) { b.setG(cx + dx, y, deep && Math.abs(dx) < 1 ? T.WATER : T.FLAT); b.setO(cx + dx, y, O.NONE); }
    }
  };
  gut(18, 5, 0.12, 8, 1, true);
  gut(42, 4, 0.15, 14, 1, false);
  gut(58, 3, 0.2, 24, 1, false);
  // Mud flats and salt pannes in the high marsh, and a couple of ponds.
  for (const [cx, cy, rx, ry] of [[30, 34, 5, 3], [50, 40, 6, 3], [10, 44, 4, 2.5], [64, 12, 3.5, 2.5]] as const) b.ellipseG(cx, cy, rx, ry, T.FLAT);
  b.ellipseG(36, 10, 3, 2, T.WATER); b.ellipseG(52, 28, 2.5, 1.8, T.WATER);
  // Hummocks: little islands of pine in the marsh.
  for (const [cx, cy, rr] of [[28, 18, 3], [46, 46, 2.5], [62, 36, 2.5], [8, 30, 3]] as const) {
    for (let y = cy - rr; y <= cy + rr; y++) for (let x = cx - rr; x <= cx + rr; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rr * rr) { b.setG(x, y, T.FOREST); b.setO(x, y, hash2(x, y, 9) < 0.5 ? O.PINE : O.NONE); }
  }
  // The boardwalk: in from the village (east), a long loop over the guts, spurs to the blind and the gauge house.
  const bw = (pts: Array<[number, number]>) => b.trail(pts, 2, T.BOARDWALK, T.BOARDWALK);
  bw([[72, 21], [60, 21], [46, 20], [32, 21], [20, 22], [8, 22]]);
  bw([[46, 20], [44, 30], [38, 40], [26, 44], [14, 38], [8, 30], [8, 22]]);
  bw([[38, 40], [44, 50]]);
  bw([[32, 21], [28, 14], [28, 8]]);
  // The old tide-gauge house on its hummock, and a duck blind at the edge of the flats.
  for (let y = 4; y <= 9; y++) for (let x = 24; x <= 32; x++) { b.setG(x, y, T.FOREST); if (b.g(x, y) !== T.BOARDWALK) b.setO(x, y, O.NONE); }
  b.structure({ kind: 'shed', x: 26, y: 4, w: 3, h: 3, door: { x: 27, y: 6 }, open: true, windows: [[24, 20]] });
  b.setO(29, 7, O.SIGN); b.signs.set(b.i(29, 7), 'TIDE GAUGE, U.S.C.&G.S. The bay rises and falls twice a day, a little under three feet here, about fifty minutes later every day. The door is unlocked: mind the gut at high water.');
  b.setO(45, 51, O.WOODPILE);
  b.sign(46, 50, 'DUCK BLIND. Cedar boughs on a frame at the edge of the flats. Somebody left a thermos and a crossword, 7 across filled in: "WATERMAN."');
  b.sign(68, 20, 'THE SALT MARSH. Cordgrass, guts and mud as far as the bay. Stay on the boardwalk at high water: the guts fill fast.');

  // Cordgrass everywhere it's grass; glasswort and spartina on the high marsh.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y))) continue;
    const g = b.g(x, y), roll = r();
    if (g === T.GRASS && valueNoise(x / 4, y / 4, 93) > 0.38 && roll < 0.7) b.setO(x, y, O.CORDGRASS);
    else if (g === T.GRASS && roll < 0.02) b.setO(x, y, O.BRUSH);
  }
  // Oyster beds along the guts and the bay edge.
  for (let i = 0; i < 16; i++) {
    for (let k = 0; k < 30; k++) {
      const x = 4 + Math.floor(r() * (W - 8)), y = 10 + Math.floor(r() * 46);
      if (b.g(x, y) !== T.FLAT || b.o(x, y) !== O.NONE) continue;
      b.setO(x, y, O.OYSTER_BED);
      break;
    }
  }
  // Driftwood fetched up along the bay edge, and a buoy tree by the gauge house.
  for (let i = 0, k = 0; i < 7 && k < 600; k++) {
    const x = 3 + Math.floor(r() * (W - 6)), y = 46 + Math.floor(r() * 6);
    if (b.g(x, y) !== T.GRASS || b.o(x, y) === O.SCENERY || b.g(x, y + 1) === T.BOARDWALK) continue;
    b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), 'driftwood'); i++;
  }
  b.setO(30, 5, O.SCENERY); b.meta.set(b.i(30, 5), 'buoytree');
  b.zone('marsh', 0, 0, W, H);

  const marsh = b.collect((x, y) => b.g(x, y) === T.GRASS && b.free(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => b.g(x + dx, y + dy) === T.FLAT));
  const boards = b.collect((x, y) => b.g(x, y) === T.GRASS && b.free(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => b.g(x + dx, y + dy) === T.BOARDWALK));
  return wild(b, {
    id: 'TIDEWATER_MARSH', name: 'The Salt Marsh', battleColors: [P.FOG, P.MOSS],
    portals: [
      { x: W - 1, y: 17, w: 1, h: 9, to: 'TIDEWATER_VILLAGE', tx: 1, ty: 21, dir: 'right', closedMsg: '' },
      { x: 27, y: 6, w: 1, h: 1, to: 'TIDEWATER_GAUGE', tx: 6, ty: 8, dir: 'up', closedMsg: '' },
    ],
    forage: [
      { spots: marsh, count: 6, table: ['glasswort', 'glasswort', 'glasswort', 'sea_glass'] },
      { spots: boards, count: 3, table: ['glasswort', 'wild_onion', 'foraged_egg'] },
    ],
  });
}

/* ================================================================== */
/* TIDEWATER_BAY — 72x64                                               */
/* ================================================================== */

export function buildTideBay(): MapDef {
  const W = 72, H = 64;
  const b = new Builder(W, H, T.WATER);
  const r = mulberry32(9301);
  // The mainland beach on the west, with dunes behind it and tide pools in front.
  // The shore wanders: coves bitten out of it, a sandy knob where the Ida May grounded, and Sandy Hook
  // curling out at the south end with a granite jetty off its tip.
  const edgeAt = (y: number) => {
    let e = 10 + 2 * Math.sin(y * 0.15) + (valueNoise(0.5, y / 6, 81) - 0.5) * 5;
    if (y >= 35 && y <= 44) e = Math.max(e, 13 + 1.5 * Math.sin(((y - 35) / 9) * Math.PI)); // the wreck's knob
    if (y >= 15 && y <= 20) e -= 1.5 * Math.sin(((y - 15) / 5) * Math.PI); // a little cove
    return Math.max(8, Math.round(e));
  };
  for (let y = 0; y < H; y++) {
    const edge = edgeAt(y), flats = 2 + Math.round(valueNoise(2.5, y / 4, 82) * 3);
    for (let x = 0; x < edge; x++) { b.setG(x, y, x < 2 ? T.FOREST : T.SAND); b.setO(x, y, x < 2 ? O.PINE : O.NONE); }
    for (let x = edge; x < edge + flats; x++) b.setG(x, y, T.FLAT);
  }
  // Sandy Hook: a spit curling out southeast, tide pools in its crook.
  for (let y = 52; y < 60; y++) for (let x = 6; x < 30; x++) {
    const t = (x - 6) / 24, cyy = 55 + t * t * 3;
    if (Math.abs(y - cyy) <= 1.6 - t * 0.8) b.setG(x, y, T.SAND);
    else if (Math.abs(y - cyy) <= 2.8 - t && b.g(x, y) === T.WATER) b.setG(x, y, T.FLAT);
  }
  // A barrier island out in the bay: beach all round, dunes and maritime pine in the middle.
  // Its outline wobbles: a hooked west end, a bight on the north shore, a tail of sand to the east.
  for (let y = 10; y < 34; y++) for (let x = 28; x < 66; x++) {
    const dx = (x - 46) / 14, dy = (y - 22) / 6.5, a = Math.atan2(dy, dx);
    const wob = 1 + (valueNoise(Math.cos(a) * 1.6 + 5, Math.sin(a) * 1.6 + 5, 83) - 0.5) * 0.55;
    const d = Math.hypot(dx, dy) / wob;
    if (d <= 0.6) b.setG(x, y, T.GRASS); else if (d <= 1) b.setG(x, y, T.SAND); else if (d <= 1.2) b.setG(x, y, T.FLAT);
  }
  // Gull Rock: a granite knob off the mainland, white with birds.
  for (let y = 31; y < 38; y++) for (let x = 20; x < 28; x++) {
    const d = Math.hypot((x - 23.5) / 2.6, (y - 34) / 2.1);
    if (d <= 0.75) { b.setG(x, y, T.SAND); b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), 'riprap'); }
    else if (d <= 1.25) b.setG(x, y, T.FLAT);
  }
  // Sandbars: a causeway out to the island at low water, and a chain to the outer bar where the Hinton lies.
  const bar = (pts: Array<[number, number]>, wdt = 2) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, y0] = pts[k], [x1, y1] = pts[k + 1];
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
        for (let dx = 0; dx < wdt; dx++) for (let dy = 0; dy < wdt; dy++) if (b.g(x + dx, y + dy) === T.WATER) b.setG(x + dx, y + dy, T.BAR);
      }
    }
  };
  bar([[11, 24], [20, 23], [31, 22], [37, 22]]);
  bar([[53, 24], [56, 27], [58, 33], [57, 38]]);
  for (let y = 39; y <= 46; y++) for (let x = 50; x <= 66; x++) if (((x - 58) / 8.5) ** 2 + ((y - 42.5) / 3.6) ** 2 <= 1) b.setG(x, y, T.BAR);
  // The Hinton: a collier's iron ribs sticking up out of the outer bar.
  for (const [x, y] of [[54, 41], [55, 40], [57, 40], [59, 40], [61, 40], [62, 41], [55, 44], [61, 44]]) b.setO(x, y, O.WRECK);
  b.setO(WRECK_CHEST_AT[0], WRECK_CHEST_AT[1], O.WRECK_CHEST);
  // The Ida May, a bugeye driven up the beach in '33: bow ribs in the sand, stern in the surf.
  b.place(8, 41, O.BEACH_WRECK, 6, 3);
  // The jetty off Sandy Hook's tip: riprap marching into the bay.
  for (let x = 29; x < 34; x++) { const y = 58 + Math.round((x - 29) * 0.3); b.setG(x, y, T.SAND); b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), 'riprap'); }
  // Deep water to the south, the bell buoy on the channel edge, tide pools along the beach.
  // Deep water in the south bay, trimmed clear of the mainland beach and Sandy Hook.
  b.zone('deep', 32, 50, W - 32, 14);
  b.zone('shoal', 48, 36, 22, 14);
  b.zone('sandbar', 30, 14, 32, 18);
  b.zone('sandbar', 48, 37, 20, 11);
  b.zone('sandbar', 11, 21, 21, 4);
  b.setO(40, 52, O.BELL_BUOY);
  b.setO(20, 46, O.BELL_BUOY);
  // A path along the beach, from the village down to the point.
  b.trail([[-1, 10], [5, 12], [5, 30], [6, 50], [5, 62]], 2, T.SAND, T.SAND);
  // Dunes and maritime forest on the island; dune grass on the beaches.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (b.o(x, y) !== O.NONE) continue;
    const g = b.g(x, y), roll = r();
    if (g === T.GRASS) { if (roll < 0.18) b.setO(x, y, O.PINE); else if (roll < 0.3) b.setO(x, y, O.BRUSH); else if (roll < 0.75) b.setO(x, y, O.DUNE_GRASS); }
    else if (g === T.SAND && x > 2 && roll < 0.12 && b.g(x, y) !== T.PATH) b.setO(x, y, O.DUNE_GRASS);
  }
  // Keep the beach path clear (the trail laid SAND over SAND, so clear its line again).
  for (let y = 8; y < H; y++) for (const x of [5, 6]) if (b.g(x, y) === T.SAND && b.o(x, y) === O.DUNE_GRASS) b.setO(x, y, O.NONE);
  // Sand fences along the dunes, driftwood and an old anchor on the beach.
  for (let y = 4; y < H - 2; y++) if (b.g(3, y) === T.SAND && (y < 6 || y > 14) && Math.floor(y / 6) % 3 !== 2 && y % 6 !== 0) { b.setO(3, y, O.SCENERY); b.meta.set(b.i(3, y), 'fence'); }
  for (let i = 0, k = 0; i < 9 && k < 400; k++) {
    const x = 7 + Math.floor(r() * 6), y = 2 + Math.floor(r() * (H - 6));
    if (b.g(x, y) !== T.SAND || b.o(x, y) !== O.NONE || b.anchors.has(b.i(x, y)) || x === 5 || x === 6) continue;
    b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), i === 4 ? 'anchor' : 'driftwood'); i++;
  }
  // The old life-saving station on Cedar Island, boarded up, its lookout still watching the bar.
  for (let y = 16; y < 25; y++) for (let x = 41; x < 52; x++) if (b.g(x, y) === T.GRASS) b.setO(x, y, O.NONE);
  b.structure({ kind: 'house', x: 44, y: 19, w: 5, h: 4, door: { x: 46, y: 22 }, open: false, variant: 15, windows: [],
    lockedMsg: 'U.S. LIFE-SAVING STATION, CEDAR ISLAND. Boarded since the Coast Guard closed it. A crew of seven lived here and walked the beach all night in winter; when a ship struck the bar they rowed the surfboat out through the breakers. The Hinton went down in fog too far out for them to hear.' });
  b.trail([[46, 23], [46, 28]], 1, T.SAND, T.SAND);
  for (const [x, y, k] of [[42, 23, 'driftwood'], [50, 22, 'anchor']] as const) { b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), k); }
  b.sign(4, 14, 'THE BAY SHORE. Tide pools at low water. The bar runs out to the island when the tide is all the way out, and comes back under fast. The bell buoys mark the channel.');
  b.sign(40, 25, 'CEDAR ISLAND. Wild ponies once, a life-saving station once, now just the wind. The Hinton lies on the outer bar, southeast: you can walk to her at dead low, or row.');
  b.sign(60, 46, 'Rusted into a rib, a brass plate: "S.S. HINTON. C&O RY. NEWPORT NEWS. 1911."');
  const beach = b.collect((x, y) => b.g(x, y) === T.SAND && b.free(x, y) && x > 2 && hash2(x, y, 11) < 0.35);
  const island = b.collect((x, y) => x > 30 && b.g(x, y) === T.SAND && b.free(x, y));
  const pools = b.collect((x, y) => b.g(x, y) === T.FLAT && b.free(x, y) && hash2(x, y, 13) < 0.4);
  // Oyster beds in the shallows off the beach and the island.
  for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 40; k++) {
      const x = Math.floor(r() * W), y = Math.floor(r() * H);
      if (b.g(x, y) !== T.FLAT || b.o(x, y) !== O.NONE) continue;
      b.setO(x, y, O.OYSTER_BED);
      break;
    }
  }
  return wild(b, {
    id: 'TIDEWATER_BAY', name: 'The Bay & the Bars', battleColors: [P.MOON, P.MIST],
    portals: [{ x: 0, y: 7, w: 1, h: 6, to: 'TIDEWATER_VILLAGE', tx: 54, ty: 30, dir: 'left', closedMsg: '' }],
    forage: [
      { spots: beach, count: 4, table: ['sea_glass', 'sea_glass', 'glasswort'] },
      { spots: island, count: 3, table: ['sea_glass', 'glasswort', 'foraged_egg'] },
      { spots: pools, count: 2, table: ['sea_glass', 'glasswort'] },
    ],
  });
}
