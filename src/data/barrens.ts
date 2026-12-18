/**
 * The Ranger's Rail Pass, Stop 1: the High Barrens.
 *
 * Eleven miles up the old Spruce Knob branch from Radio Ridge (the grade post on the
 * High Bald says so), the C&O's last whistle stop sits under a high, cold plateau
 * modeled on Dolly Sods: wind-flagged red spruce, sphagnum bogs, blueberry heath and
 * Seneca-style sandstone fins. The village below it is modeled on Helvetia, WV: a
 * Swiss and German settlement of the 1860s with a hutte, a cheese house and a hall.
 *
 *   BARRENS_VILLAGE (48x40)   depot platform (south) -> village -> north trail
 *     lodge / creamery & bakery / mountain hall doors -> interiors
 *   BARRENS_PLATEAU (72x72)   lower heath -> the Allegheny Front (cliff, steps) -> upper heath -> Bald Knob
 *     Opa Walter's forager's hut by the creek; Josef's surveyor cairn on Bald Knob; east -> the crags
 *   BARRENS_CRAGS (64x64)     sandstone fins, ledges, a ladder and two rope pitches; the old prospect adit
 *
 * Nothing here connects to Pine Holler on foot: the only way in or out is the train.
 */
import { T, O } from './tiles';
import { Builder } from './mapgen';
import type { MapDef, MapId, Climb } from './mapgen';
import { hash2, mulberry32, valueNoise } from '../util';
import { P } from '../graphics/palette';
import { shell, wrap } from './town';

/** Every map of the stop (the trip engine checks this). */
export const BARRENS_MAPS: ReadonlySet<MapId> = new Set<MapId>(['BARRENS_VILLAGE', 'BARRENS_LODGE', 'BARRENS_SHOP', 'BARRENS_HALL', 'BARRENS_PLATEAU', 'BARRENS_CRAGS', 'BARRENS_STILL']);
export const isBarrens = (id: MapId): boolean => BARRENS_MAPS.has(id);
/** The open, windswept maps where the cold wind drains you without the Loden Cape. */
export const WINDY_MAPS: ReadonlySet<MapId> = new Set<MapId>(['BARRENS_PLATEAU', 'BARRENS_CRAGS']);

/** Where the train lets you off, and where you wake in the lodge. */
export const BARRENS_ARRIVE = { map: 'BARRENS_VILLAGE' as MapId, x: 12, y: 33, dir: 'up' as const };
export const LODGE_BED = { map: 'BARRENS_LODGE' as MapId, x: 2, y: 5, dir: 'down' as const };
/** Opa Walter's forager's hut on the plateau (its door), and where he stands outside it. */
export const WALTER_HUT = { x: 14, y: 52, w: 3, h: 3 };
export const WALTER_SPOT = { map: 'BARRENS_PLATEAU' as MapId, x: 17, y: 55, dir: 'left' as const };
/** Great-Uncle Josef's surveyor cairn on Bald Knob. */
export const CAIRN_AT: [number, number] = [36, 8];
/** The moonshiner's hut, hidden in a laurel hell in the plateau's southeast corner (its footprint), and the middle of the thicket. */
export const STILL_HUT = { x: 61, y: 59, w: 3, h: 3 };
export const STILL_HELL: [number, number] = [62, 61];

/** Put a scenery prop (O.SCENERY, drawn and described by its key) on a tile. */
function prop(b: Builder, x: number, y: number, key: string): void {
  b.setO(x, y, O.SCENERY); b.meta.set(b.i(x, y), key);
}

function wild(b: Builder, base: Omit<MapDef, 'ground' | 'objects' | 'anchors' | 'structAt' | 'structures' | 'signs' | 'zones' | 'indoor' | 'wild' | 'plots' | 'w' | 'h'>): MapDef {
  return {
    ...base,
    w: b.w, h: b.h, indoor: false, wild: true, plots: [],
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt,
    structures: b.structures, signs: b.signs, zones: b.zones, meta: b.meta,
  };
}

/** A spruce for the high country: wind-flagged (branches on the lee side only) where it's exposed. */
const spruce = (x: number, y: number, exposed: boolean) => (exposed && hash2(x, y, 41) < 0.55 ? O.FLAG_SPRUCE : O.RED_SPRUCE);

/* ================================================================== */
/* BARRENS_VILLAGE — 48x40                                             */
/* ================================================================== */

export function buildBarrensVillage(): MapDef {
  const W = 48, H = 40;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(8101);
  const exit = (x: number, y: number) => (y < 6 && x >= 21 && x <= 26) || y >= 30;
  b.border(3, 3, T.FOREST, (x, y) => spruce(x, y, false), exit, (x, y) => valueNoise(x, y, 81));
  // The whistle stop: the rails along the south edge, a plank platform, a departure board and a bench.
  for (let x = 0; x < W; x++) for (const y of [36, 37]) { b.setG(x, y, T.RAIL); b.setO(x, y, O.NONE); }
  for (let x = 0; x < W; x++) for (const y of [38, 39]) { b.setG(x, y, T.FOREST); b.setO(x, y, hash2(x, y, 3) < 0.8 ? O.RED_SPRUCE : O.NONE); }
  for (let y = 30; y < 36; y++) for (let x = 0; x < W; x++) { b.setO(x, y, O.NONE); b.setG(x, y, T.GRASS); }
  for (const x of [0, 1, W - 2, W - 1]) for (let y = 30; y < 36; y++) b.setO(x, y, O.RED_SPRUCE);
  b.rectG(5, 32, 18, 4, T.PLATFORM);
  b.setO(8, 32, O.BENCH); b.setO(18, 32, O.BENCH);
  b.setO(6, 35, O.SIGNAL_LANTERN);
  b.setO(21, 32, O.MILK_CANS);
  b.sign(5, 32, 'HIGH BARRENS -- C&O SPRUCE KNOB BRANCH. Elev. 3,620 ft. "Willkommen." The trains turn around here and go back down the mountain.');

  // Village lanes: from the platform up through the green to the plateau trail.
  b.trail([[13, 31], [13, 26], [20, 22], [24, 16], [24, 8], [24, -1]]);
  b.trail([[8, 22], [20, 22], [34, 22], [40, 26]]);
  b.trail([[11, 18], [11, 22]], 1);
  b.trail([[31, 18], [31, 22]], 1);
  b.trail([[40, 26], [40, 28]], 1);

  // The green: a plaza with a fountain trough and the cheese racks set out to air.
  b.rectG(17, 23, 7, 5, T.PLAZA);
  prop(b, 20, 25, 'brunnen');
  prop(b, 22, 23, 'maibaum');
  b.setO(18, 24, O.FLOWERBED); b.setO(22, 24, O.FLOWERBED);
  b.setO(17, 27, O.BENCH);
  b.setO(23, 27, O.ALPHORN_STAND);
  b.sign(16, 22, 'THE GREEN. Founded 1869 by Swiss and German families who came up the mountain from the Valley of the Buckhannon. Fasnacht in February, the Fair in August, a dance at the Hall most Saturdays.');

  // The lodge (west), the creamery & bakery (east), the mountain hall with its little bell-cote (southeast).
  // Art: alpineSprites.ts (house20 the chalet Hutte, house21 the half-timbered Kaeserei, house24 the onion-domed Hall).
  b.structure({ kind: 'house', x: 8, y: 13, w: 6, h: 5, door: { x: 11, y: 17 }, open: true, variant: 20, windows: [[19, 7], [77, 7], [21, 52], [79, 52]], chimney: [74, -38] });
  b.structure({ kind: 'house', x: 28, y: 13, w: 6, h: 5, door: { x: 31, y: 17 }, open: true, variant: 21, windows: [[36, 17], [60, 17], [24, 56]], chimney: [17, -36] });
  b.structure({ kind: 'house', x: 37, y: 22, w: 6, h: 6, door: { x: 40, y: 27 }, open: true, variant: 24, windows: [[19, 51], [77, 51], [48, 4]] });
  b.sign(14, 18, 'THE BARRENS HUTTE. Rooms for rail travelers -- your Rail Pass includes a bed. Supper is roesti.');
  b.sign(34, 18, 'KAESEREI & BAECKEREI. Cheese, bread, and we buy what you pick on the Sods.');
  b.sign(36, 28, 'THE MOUNTAIN HALL. Dances Saturdays. Chapel Sundays. Wipe your boots.');
  // A couple of old houses, shut for the season, and a cheese cellar cut into the bank.
  b.structure({ kind: 'house', x: 3, y: 23, w: 5, h: 4, door: { x: 5, y: 26 }, open: false, variant: 22, windows: [[17, 15]], chimney: [61, -26], lockedMsg: 'A tidy Swiss cottage with geraniums in the window boxes. Nobody answers: a note says "GONE TO ELKINS, BACK THURSDAY."' });
  b.structure({ kind: 'house', x: 39, y: 11, w: 5, h: 4, door: { x: 41, y: 14 }, open: false, variant: 23, windows: [[17, 11], [17, 37], [63, 37]], chimney: [19, -36], lockedMsg: 'Green shutters with hearts cut in them, a red door, wood shingle on every wall the way they do it in the Allgaeu, and a painted sun between the windows. Locked: the family winters down in Buckhannon.' });

  // Gardens, fences, woodpiles: a village that has been here a long time.
  for (let x = 3; x <= 8; x++) b.setO(x, 29, O.FENCE);
  for (const [x, y] of [[26, 14], [7, 28], [44, 20]]) b.setO(x, y, O.WOODPILE);
  // Round woodstacks, painted hives, the cheese cellar in the bank, a wayside shrine at the top of the lane,
  // and hay drying on its racks in the little meadow under the woods.
  for (const [x, y] of [[15, 14], [36, 16]]) prop(b, x, y, 'beige');
  prop(b, 9, 25, 'bienen');
  prop(b, 34, 13, 'keller');
  prop(b, 26, 6, 'shrine');
  for (const x of [30, 32, 34, 36]) prop(b, x, 7, 'heinzen');
  for (const [x, y] of [[4, 11], [44, 30], [27, 29]]) b.setO(x, y, O.FLOWER_POT);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (b.g(x, y) !== T.GRASS || b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y)) || y >= 30) continue;
    const roll = r();
    if (roll < 0.03) b.setO(x, y, O.FLOWERS);
    else if (roll < 0.05) b.setO(x, y, O.APPLE_TREE);
    else if (roll < 0.06) b.setO(x, y, O.BOULDER);
  }
  // The departure board goes up last, so no lane runs over it.
  b.setO(13, 32, O.RAIL_BOARD);
  // Keep the lanes, doors and platform walk clear.
  for (const [x, y] of [[11, 18], [31, 18], [40, 28], [13, 31], [12, 33], [12, 32]]) b.setO(x, y, O.NONE);

  return wrap(b, 'BARRENS_VILLAGE', 'High Barrens Village', {
    indoor: false, wild: false, battleColors: [P.FOG, P.MOSS],
    portals: [
      { x: 21, y: 0, w: 6, h: 1, to: 'BARRENS_PLATEAU', tx: 34, ty: 69, dir: 'up', closedMsg: '' },
      { x: 11, y: 17, w: 1, h: 1, to: 'BARRENS_LODGE', tx: 6, ty: 8, dir: 'up', closedMsg: '' },
      { x: 31, y: 17, w: 1, h: 1, to: 'BARRENS_SHOP', tx: 6, ty: 8, dir: 'up', closedMsg: '' },
      { x: 40, y: 27, w: 1, h: 1, to: 'BARRENS_HALL', tx: 7, ty: 10, dir: 'up', closedMsg: '' },
    ],
  });
}

/* ================================================================== */
/* Interiors                                                           */
/* ================================================================== */

/** The Barrens Hutte: a pine-panelled travelers' room with a feather bed, a tile stove and a guest book. */
export function buildBarrensLodge(): MapDef {
  const W = 13, H = 10;
  const b = shell(W, H, T.FLOOR, 6);
  for (const x of [3, 9]) b.setO(x, 1, O.WINDOW);
  b.place(2, 3, O.BED, 1, 2);
  b.setO(4, 3, O.DESK);
  b.place(9, 3, O.FIREPLACE, 2, 1);
  b.setO(8, 6, O.TABLE); b.setO(7, 6, O.CHAIR); b.setO(9, 6, O.CHAIR);
  b.setO(11, 6, O.BOOKSHELF);
  b.setO(1, 8, O.PLANT); b.setO(11, 8, O.WOODPILE);
  b.setG(2, 6, T.RUG); b.setG(3, 6, T.RUG);
  return wrap(b, 'BARRENS_LODGE', 'The Barrens Hutte', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 6, y: 9, w: 1, h: 1, to: 'BARRENS_VILLAGE', tx: 11, ty: 18, dir: 'down', closedMsg: '' }],
  });
}

/** The Kaeserei & Baeckerei: cheese wheels on racks, a bread oven, and the counter that buys your Sods finds. */
export function buildBarrensShop(): MapDef {
  const W = 13, H = 10;
  const b = shell(W, H, T.FLOOR, 6);
  for (const x of [3, 9]) b.setO(x, 1, O.WINDOW);
  for (let x = 4; x <= 8; x++) b.setO(x, 5, O.COUNTER);
  b.setO(6, 5, O.CHEESE_WHEEL);
  b.setO(1, 3, O.SHELF); b.setO(2, 3, O.SHELF);
  b.setO(10, 3, O.SHELF); b.setO(11, 3, O.SHELF);
  b.setO(1, 7, O.MILK_CANS); b.setO(11, 7, O.CRATE); b.setO(11, 8, O.PLANT);
  b.setO(3, 6, O.DARKROOM);
  return wrap(b, 'BARRENS_SHOP', 'Kaeserei & Baeckerei', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 6, y: 9, w: 1, h: 1, to: 'BARRENS_VILLAGE', tx: 31, ty: 18, dir: 'down', closedMsg: '' }],
  });
}

/** The Mountain Hall: a dance floor with benches, a little stage, the alphorn on its stand, a chapel corner. */
export function buildBarrensHall(): MapDef {
  const W = 15, H = 12;
  const b = shell(W, H, T.FLOOR, 7);
  for (const x of [3, 11]) b.setO(x, 1, O.WINDOW);
  b.setO(7, 1, O.POSTER);
  b.rectG(4, 3, 7, 2, T.RUG); // the stage
  b.setO(5, 3, O.ALPHORN_STAND);
  b.setO(9, 3, O.CHAIR);
  for (const y of [7, 9]) for (const x of [2, 3, 11, 12]) b.setO(x, y, O.PEW);
  b.setO(1, 4, O.PLANT); b.setO(13, 4, O.PLANT);
  b.setO(13, 10, O.CRATE);
  return wrap(b, 'BARRENS_HALL', 'The Mountain Hall', {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 7, y: 11, w: 1, h: 1, to: 'BARRENS_VILLAGE', tx: 40, ty: 28, dir: 'down', closedMsg: '' }],
  });
}

/** The moonshiner's hut inside: a cold firebox, the copper still, a cot, a shelf of jugs, a ledger nailed to the wall. */
export function buildBarrensStill(): MapDef {
  const W = 9, H = 7;
  const b = shell(W, H, T.FLOOR, 4);
  b.setO(2, 1, O.WINDOW);
  prop(b, 6, 3, 'still');
  prop(b, 7, 3, 'jugs');
  b.place(1, 3, O.BED, 1, 2);
  b.setO(3, 3, O.TABLE);
  b.setO(7, 5, O.SHELF);
  b.setO(1, 5, O.WOODPILE);
  return wrap(b, 'BARRENS_STILL', "The Moonshiner's Hut", {
    indoor: true, battleColors: [P.AMBER, P.RUST],
    portals: [{ x: 4, y: 6, w: 1, h: 1, to: 'BARRENS_PLATEAU', tx: STILL_HUT.x + 1, ty: STILL_HUT.y + 3, dir: 'down', closedMsg: '' }],
  });
}

/* ================================================================== */
/* BARRENS_PLATEAU — 72x72                                             */
/* ================================================================== */

export function buildBarrensPlateau(): MapDef {
  const W = 72, H = 72;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(8201);
  const exit = (x: number, y: number) => (y > H - 6 && x >= 31 && x <= 37) || (x > W - 6 && y >= 22 && y <= 29);
  b.border(4, 3, T.FOREST, (x, y) => spruce(x, y, y < 30), exit, (x, y) => valueNoise(x, y, 82));

  // Heath and rock: the open plateau is grass and blueberry, with sandstone pavement poking through.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (b.g(x, y) !== T.GRASS) continue;
    if (valueNoise(x / 7, y / 7, 83) > 0.62) b.setG(x, y, T.ROCKY);
  }
  // Sphagnum bogs: soft hollows with dark pools in the middle (you skirt the water, the moss holds you).
  const bogs: Array<[number, number, number, number]> = [[16, 26, 7, 4], [48, 44, 8, 5], [24, 62, 5, 3], [56, 14, 6, 4]];
  for (const [cx, cy, rx, ry] of bogs) {
    b.ellipseG(cx, cy, rx, ry, T.BOG);
    b.ellipseG(cx, cy, rx * 0.4, ry * 0.4, T.WATER);
  }
  // A brook off the upper heath, down past Walter's hut to the woods (trout and char in the pools).
  for (let y = 18; y < H - 4; y++) {
    const cx = Math.round(9 + 2.5 * Math.sin(y * 0.14) + (y > 50 ? 1 : 0));
    b.setG(cx, y, T.WATER); b.setO(cx, y, O.NONE);
    if (y % 9 === 0) { b.setG(cx + 1, y, T.WATER); b.setO(cx + 1, y, O.NONE); }
  }
  b.ellipseG(10, 40, 2.6, 1.8, T.WATER);
  b.zone('lake', 7, 37, 7, 6);

  // The Allegheny Front: a long sandstone face across the plateau, upper heath (north) above the lower heath.
  const face = (x: number) => Math.round(32 + 2 * Math.sin(x * 0.19 + 1) + 1.5 * Math.sin(x * 0.07));
  for (let x = 0; x < W; x++) {
    const yy = face(x);
    for (let k = 0; k < 3; k++) { b.setG(x, yy + k, T.CLIFF); b.setO(x, yy + k, O.NONE); }
    for (let k = 3; k < 6; k++) if (valueNoise(x / 4, (yy + k) / 4, 84) > 0.48) { b.setG(x, yy + k, T.ROCKY); b.setO(x, yy + k, O.NONE); }
  }
  // The Front is not a clean line: buttresses jut out below it and bays bite into the heath above,
  // except where the trail, the brook, the scree chute and Raven Rock need it as it is.
  const plainFront = (x: number) => (x >= 4 && x <= 14) || (x >= 23 && x <= 32) || (x >= 49 && x <= 56) || (x >= 57 && x <= 67);
  for (let x = 1; x < W - 1; x++) {
    if (plainFront(x)) continue;
    const yy = face(x), n = valueNoise(x / 2.5, 3, 88);
    if (n > 0.58) { b.setG(x, yy + 3, T.CLIFF); b.setO(x, yy + 3, O.NONE); }
    if (n > 0.74) { b.setG(x, yy + 4, T.CLIFF); b.setO(x, yy + 4, O.NONE); }
    if (valueNoise(x / 3, 9, 89) > 0.66) { b.setG(x, yy - 1, T.CLIFF); b.setO(x, yy - 1, O.NONE); }
  }
  // Bald Knob: a rocky knob in the north with a short face round its south side.
  for (let y = 3; y <= 12; y++) for (let x = 28; x <= 44; x++) if (((x - 36) / 8.5) ** 2 + ((y - 8) / 5.2) ** 2 <= 1) { b.setG(x, y, T.ROCKY); b.setO(x, y, O.NONE); }
  const knob = (x: number) => Math.round(13 - 0.9 * Math.abs(x - 36) / 4);
  for (let x = 29; x <= 43; x++) for (let k = 0; k < 2; k++) { b.setG(x, knob(x) + k, T.CLIFF); b.setO(x, knob(x) + k, O.NONE); }
  b.zone('summit', 27, 2, 19, 11);

  // Trails: up from the village, past the hut, through the Front by stone steps, across the upper heath to
  // Bald Knob; a branch east to the crags; a loop round the lower heath.
  b.trail([[34, 72], [33, 64], [27, 58], [18, 56], [14, 50], [20, 44], [26, 40], [27, 34], [28, 29], [33, 24], [36, 18], [36, 14], [36, 11]]);
  b.trail([[33, 24], [44, 25], [56, 25], [66, 26], [72, 26]]);
  b.trail([[33, 64], [44, 60], [54, 54], [58, 46], [56, 40], [44, 40], [26, 40]], 1);
  b.trail([[18, 56], [12, 58], [8, 60]], 1);

  // Ledge rows across the heath (hop down for a shortcut), a scree chute down the Front, and two rope pitches.
  const ledgeRow = (y: number, x0: number, x1: number) => {
    for (let x = x0 - 1; x <= x1 + 1; x++) for (let dy = -1; dy <= 1; dy++) if (b.o(x, y + dy) !== O.BLOCK) b.setO(x, y + dy, O.NONE);
    for (let x = x0; x <= x1; x++) if (b.g(x, y) !== T.PATH && b.g(x, y) !== T.CLIFF && b.g(x, y) !== T.STEPS && b.g(x, y) !== T.WATER) b.setG(x, y, T.LEDGE);
  };
  const chute = (x: number) => {
    const yy = face(x);
    for (let k = 0; k < 3; k++) { b.setG(x, yy + k, T.LEDGE); b.setO(x, yy + k, O.NONE); }
    for (const y of [yy - 1, yy + 3]) { if (b.g(x, y) === T.CLIFF || b.g(x, y) === T.LEDGE) b.setG(x, y, T.ROCKY); b.setO(x, y, O.NONE); }
  };

  // Walter's forager's hut: one room and a drying rack, on a bench above the brook.
  for (let y = WALTER_HUT.y - 1; y <= WALTER_HUT.y + WALTER_HUT.h + 1; y++) for (let x = WALTER_HUT.x - 1; x <= WALTER_HUT.x + WALTER_HUT.w + 1; x++) { b.setG(x, y, T.GRASS); b.setO(x, y, O.NONE); }
  b.structure({ kind: 'shed', x: WALTER_HUT.x, y: WALTER_HUT.y, w: WALTER_HUT.w, h: WALTER_HUT.h, door: { x: WALTER_HUT.x + 1, y: WALTER_HUT.y + 2 }, open: false, windows: [[24, 20]], chimney: [36, -8],
    lockedMsg: 'Opa Walter\'s forager\'s hut: one room, a cot, a stove the size of a bread box, and bundles of herbs hanging from every rafter. He sleeps in town; this is where he dries what he picks up here. The door is latched with a twist of wire.' });
  b.setO(WALTER_HUT.x + 3, WALTER_HUT.y + 2, O.CLOTHESLINE);
  b.setO(WALTER_HUT.x - 1, WALTER_HUT.y + 2, O.WOODPILE);
  b.sign(WALTER_HUT.x + 4, WALTER_HUT.y + 3, 'Burned into a shingle: "W. MEISSGEIER -- KRAEUTER. Take what you need, leave the roots."');

  // Clutter: blueberry heath, flagged spruce in clumps, rock, laurel.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const g = b.g(x, y);
    if ((g !== T.GRASS && g !== T.ROCKY && g !== T.BOG) || b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y))) continue;
    const roll = r();
    const exposed = y < face(x);
    if (g === T.BOG) { if (roll < 0.25) b.setO(x, y, O.REEDS); else if (roll < 0.3) b.setO(x, y, O.SKUNK_CABBAGE); continue; }
    if (g === T.GRASS && valueNoise(x / 4, y / 4, 85) > 0.55 && roll < 0.55) b.setO(x, y, O.BLUEBERRY);
    else if (valueNoise(x / 5, y / 5, 86) > 0.7 && roll < 0.5) b.setO(x, y, spruce(x, y, exposed));
    else if (roll < 0.03) b.setO(x, y, spruce(x, y, exposed));
    else if (roll < 0.05) b.setO(x, y, g === T.ROCKY ? O.BOULDER : O.TALLGRASS);
    else if (roll < 0.06) b.setO(x, y, O.ROCK);
    else if (roll < 0.075) b.setO(x, y, O.RHODODENDRON);
    else if (roll < 0.09 && g === T.GRASS) b.setO(x, y, O.TALLGRASS);
  }
  b.zone('heath', 1, 1, 70, 30);
  b.zone('spruce', 1, 36, 70, 34);

  // Sandstone outcrops: the Sods' pavement heaves up in clusters, tors of stacked beds, weathered
  // pinnacles and tumbled slabs, never on a path or right beside one.
  const nearWay = (x: number, y: number) => {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) {
      const g = b.g(x + dx, y + dy);
      if (g === T.PATH || g === T.STEPS || g === T.LEDGE || g === T.WATER || g === T.BOG) return true;
      if (b.signs.has(b.i(x + dx, y + dy))) return true;
    }
    return false;
  };
  const rocky = (x: number, y: number) => {
    const g = b.g(x, y), o = b.o(x, y);
    return (g === T.ROCKY || g === T.GRASS) && (o === O.NONE || o === O.ROCK || o === O.BOULDER || o === O.TALLGRASS) && !b.structAt.has(b.i(x, y));
  };
  for (let y = 4; y < H - 5; y++) for (let x = 4; x < W - 5; x++) {
    if (valueNoise(x / 5, y / 5, 87) < 0.64 || !rocky(x, y) || nearWay(x, y)) continue;
    if (Math.abs(y - face(x)) < 5 && !plainFront(x)) continue;
    const roll = r();
    if (roll < 0.12 && rocky(x + 1, y) && b.g(x, y) === T.ROCKY) b.place(x, y, O.TOR, 2, 1);
    else if (roll < 0.22) prop(b, x, y, 'pinnacle');
    else if (roll < 0.4) prop(b, x, y, 'slab');
  }

  // A wayside shrine where the trail forks for the crags.
  for (const [x, y] of [[31, 23], [32, 22], [34, 22], [31, 25]]) if (b.g(x, y) !== T.PATH && b.g(x, y) !== T.CLIFF) { b.setG(x, y, T.GRASS); prop(b, x, y, 'shrine'); break; }
  // The Dahle hay barn on the lower heath, with hay drying on its racks beside it.
  for (let y = 61; y <= 65; y++) for (let x = 41; x <= 48; x++) if (b.g(x, y) !== T.PATH) { b.setG(x, y, T.GRASS); b.setO(x, y, O.NONE); }
  b.place(42, 62, O.HEUSTADEL, 3, 2);
  for (const [x, y] of [[46, 63], [47, 64], [46, 65]]) prop(b, x, y, 'heinzen');

  // The moonshiner's hut, in a laurel hell: a ring of rhododendron with one way in, round the back from the south.
  const [hx, hy] = STILL_HELL;
  for (let y = hy - 6; y <= hy + 6; y++) for (let x = hx - 6; x <= hx + 6; x++) {
    const d = ((x - hx) / 5.5) ** 2 + ((y - hy) / 5) ** 2;
    if (d > 1.25 || x < 4 || x > W - 4) continue;
    b.setG(x, y, T.GRASS); b.setO(x, y, O.NONE);
    if (d < 0.42 || ((x === hx || x === hx - 1) && y > hy)) continue;
    // Laurel close round the clearing, red spruce outside it: from the trail it is just a dark copse.
    if (d <= 0.72) b.setO(x, y, O.RHODODENDRON);
    else if (d <= 1.2) b.setO(x, y, hash2(x, y, 44) < 0.8 ? O.RED_SPRUCE : O.RHODODENDRON);
  }
  for (let x = hx - 3; x <= hx + 2; x++) for (const y of [hy + 5, hy + 6]) if (b.g(x, y) !== T.PATH) { b.setG(x, y, T.GRASS); if (b.o(x, y) !== O.RHODODENDRON) b.setO(x, y, O.NONE); }
  b.structure({ kind: 'house', x: STILL_HUT.x, y: STILL_HUT.y, w: STILL_HUT.w, h: STILL_HUT.h, door: { x: STILL_HUT.x + 1, y: STILL_HUT.y + 2 }, open: true, variant: 25, windows: [], chimney: [38, -10] });
  prop(b, hx - 2, hy + 1, 'still');
  prop(b, hx + 2, hy + 1, 'jugs');
  b.setO(hx + 2, hy - 1, O.NONE); b.setO(hx - 1, hy + 1, O.NONE); b.setO(hx, hy + 1, O.NONE);

  chute(52); chute(53);
  ledgeRow(48, 28, 38); ledgeRow(18, 46, 56); ledgeRow(60, 46, 54);
  // Rope pitches: up the Front to Raven Rock, a lookout shelf; and the knob's west face.
  const ravenX = 62;
  for (let y = face(ravenX) - 4; y < face(ravenX); y++) for (let x = ravenX - 3; x <= ravenX + 3; x++) { b.setG(x, y, T.CLIFF); b.setO(x, y, O.NONE); }
  for (let x = ravenX - 2; x <= ravenX + 2; x++) for (const y of [face(ravenX) - 3, face(ravenX) - 2]) { b.setG(x, y, T.ROCKY); b.setO(x, y, O.NONE); }
  const climbs: Climb[] = [
    { x: ravenX, top: face(ravenX) - 2, bottom: face(ravenX) + 3, name: 'Raven Rock', reveal: 40 },
    { x: 30, top: knob(30) - 1, bottom: knob(30) + 2, name: 'Bald Knob' },
  ];
  for (const c of climbs) for (const y of [c.top, c.bottom]) { b.setO(c.x, y, O.NONE); if (b.g(c.x, y) === T.CLIFF || b.g(c.x, y) === T.LEDGE) b.setG(c.x, y, T.ROCKY); }
  // Raven Rock's top: draw its edge as seen from above.
  const rims = new Map<number, number>();
  const ry0 = face(ravenX) - 4;
  for (let x = ravenX - 3; x <= ravenX + 3; x++) rims.set(b.i(x, ry0), 1 | (x === ravenX - 3 ? 4 : 0) | (x === ravenX + 3 ? 2 : 0));
  for (const y of [ry0 + 1, ry0 + 2, ry0 + 3]) { rims.set(b.i(ravenX - 3, y), 4); rims.set(b.i(ravenX + 3, y), 2); }

  // The cairn on Bald Knob, and its view.
  for (let y = CAIRN_AT[1] - 2; y <= CAIRN_AT[1] + 2; y++) for (let x = CAIRN_AT[0] - 3; x <= CAIRN_AT[0] + 3; x++) if (b.g(x, y) === T.ROCKY) b.setO(x, y, O.NONE);
  b.setO(CAIRN_AT[0], CAIRN_AT[1], O.CAIRN);
  b.sign(39, 6, 'BALD KNOB. Elev. 4,000 ft and a little. The wind never stops up here: every spruce on the knob grows its branches on the east side only, like flags.');
  b.sign(35, 66, 'THE BARRENS. Old-timers call it "the Sods": the Dahle family grazed sheep up here on the heath they called the sods. Bogs, laurel and blueberry for miles. Stay on the paths in fog.');
  b.sign(29, 36, 'THE ALLEGHENY FRONT. The plateau breaks off here. Stone steps cut by the CCC, 1935. In the wet, mind your feet.');
  b.sign(66, 24, 'EAST: THE CRAGS. Sandstone fins standing on edge. Ladders and ropes; no place for a slip.');
  b.sign(ravenX + 1, face(ravenX) - 3, 'RAVEN ROCK. A survey bench mark is chiselled into the stone: a broad arrow and "J.M. 1913". The whole plateau lies below you.');

  // Keep paths, signs, the hut and the climbs open.
  for (const c of climbs) for (const y of [c.top, c.bottom]) b.setO(c.x, y, O.NONE);

  const heath = b.collect((x, y) => y < face(x) && b.g(x, y) === T.GRASS && b.free(x, y) && hash2(x, y, 7) < 0.5);
  const lower = b.collect((x, y) => y > face(x) + 3 && (b.g(x, y) === T.GRASS || b.g(x, y) === T.ROCKY) && b.free(x, y));
  const bog = b.collect((x, y) => b.g(x, y) === T.BOG && b.free(x, y));
  const knobTop = b.collect((x, y) => y < 12 && b.g(x, y) === T.ROCKY && b.free(x, y) && ((x - 36) / 8.5) ** 2 + ((y - 8) / 5.2) ** 2 <= 1);
  const raven = b.collect((x, y) => x >= ravenX - 2 && x <= ravenX + 2 && y >= ry0 + 1 && y <= ry0 + 2 && b.free(x, y) && b.g(x, y) === T.ROCKY);
  return wild(b, {
    id: 'BARRENS_PLATEAU', name: 'The High Barrens', climbs, rims,
    portals: [
      { x: 31, y: 71, w: 7, h: 1, to: 'BARRENS_VILLAGE', tx: 24, ty: 1, dir: 'down', closedMsg: '' },
      { x: 71, y: 22, w: 1, h: 8, to: 'BARRENS_CRAGS', tx: 1, ty: 32, dir: 'right', closedMsg: '' },
      { x: STILL_HUT.x + 1, y: STILL_HUT.y + 2, w: 1, h: 1, to: 'BARRENS_STILL', tx: 4, ty: 5, dir: 'up', closedMsg: '' },
    ],
    forage: [
      { spots: heath, count: 6, table: ['wild_blueberry', 'wild_blueberry', 'wild_blueberry', 'alpine_gentian', 'mountain_mint'] },
      { spots: bog, count: 4, table: ['sphagnum_peat', 'sphagnum_peat', 'wild_blueberry', 'cranberries'] },
      { spots: lower, count: 4, table: ['wild_blueberry', 'wild_onion', 'mountain_mint', 'foraged_egg', 'wild_acorn'] },
      { spots: knobTop, count: 2, table: ['edelweiss_sprig', 'alpine_gentian', 'crushed_quartz'] },
      { spots: raven, count: 1, table: ['edelweiss_sprig', 'jay_feather', 'smoky_quartz'] },
    ],
    battleColors: [P.MOON, P.MOSS],
  });
}

/* ================================================================== */
/* BARRENS_CRAGS — 64x64                                               */
/* ================================================================== */

export function buildBarrensCrags(): MapDef {
  const W = 64, H = 64;
  const b = new Builder(W, H, T.ROCKY);
  const r = mulberry32(8301);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (valueNoise(x / 6, y / 6, 91) > 0.56) b.setG(x, y, T.GRASS);
  const exit = (x: number, y: number) => x < 6 && y >= 28 && y <= 35;
  b.border(5, 3, T.ROCKY, (x, y) => spruce(x, y, true), exit, (x, y) => valueNoise(x, y, 92));

  // Seneca-style fins: thin walls of sandstone standing on edge, running north-south, with gaps to walk through.
  const fins: Array<[number, number, number]> = [[18, 14, 26], [27, 16, 52], [38, 16, 40], [47, 20, 58], [55, 15, 34]];
  for (const [fx, y0, y1] of fins) {
    for (let y = y0; y <= y1; y++) {
      // Fins wander, thicken and thin; a few stand three wide where a bed of harder rock held.
      const x = fx + Math.round(Math.sin(y * 0.3 + fx) * 1.2 + (valueNoise(fx, y / 4, 93) - 0.5) * 2);
      const thick = valueNoise(fx * 3, y / 3, 94) > 0.62 ? 3 : 2;
      for (let dx = 0; dx < thick; dx++) { b.setG(x + dx, y, T.CLIFF); b.setO(x + dx, y, O.NONE); }
    }
    // Broken ends: a detached pillar or two past each end of the fin.
    for (const [yy, dir] of [[y0, -1], [y1, 1]] as const) for (let k = 2; k <= 3; k++) if (hash2(fx, yy + k * dir, 95) < 0.6) { b.setG(fx, yy + k * dir * 2, T.CLIFF); b.setO(fx, yy + k * dir * 2, O.NONE); }
  }
  // Gaps through the fins (the trail threads them), and a high bench in the north behind a face.
  const gap = (x: number, y: number) => { for (let dx = -1; dx <= 2; dx++) for (const dy of [0, 1]) { b.setG(x + dx, y + dy, T.GRASS); b.setO(x + dx, y + dy, O.NONE); } };
  gap(18, 22); gap(27, 32); gap(27, 46); gap(38, 32); gap(47, 30); gap(55, 26);
  // The north bench: a face along y 12-13 from x 28 to 62 with steps at x 44.
  for (let x = 28; x < W - 2; x++) for (const y of [12, 13]) { b.setG(x, y, T.CLIFF); b.setO(x, y, O.NONE); }

  // Trail: in from the plateau, through the fins, up the steps to the north bench, and down to the adit.
  b.trail([[-1, 32], [10, 32], [20, 23], [24, 30], [29, 33], [36, 33], [40, 33], [44, 28], [44, 18], [44, 10], [50, 6]]);
  b.trail([[40, 33], [46, 38], [49, 31], [56, 27], [58, 36], [56, 48], [50, 56], [40, 58]], 1);
  b.trail([[29, 33], [30, 46], [24, 52], [14, 54]], 1);

  // Ledges along the fin foot (hop down), a scree chute off the bench, a fixed ladder up the tallest fin, two rope pitches.
  const ledgeRow = (y: number, x0: number, x1: number) => {
    for (let x = x0; x <= x1; x++) if (b.g(x, y) !== T.PATH && b.g(x, y) !== T.CLIFF && b.g(x, y) !== T.STEPS) { b.setG(x, y, T.LEDGE); b.setO(x, y, O.NONE); }
  };
  ledgeRow(40, 6, 14); ledgeRow(44, 31, 36); ledgeRow(22, 48, 53);
  for (const x of [58, 59]) for (const y of [12, 13]) { b.setG(x, y, T.LEDGE); b.setO(x, y, O.NONE); }
  for (const x of [58, 59]) { b.setG(x, 11, T.ROCKY); b.setO(x, 11, O.NONE); b.setG(x, 14, T.ROCKY); b.setO(x, 14, O.NONE); }
  const climbs: Climb[] = [
    { x: 38, top: 4, bottom: 9, name: 'the top of the Chimney Fin', free: 'ladder' },
    { x: 34, top: 11, bottom: 14, name: 'the north bench' },
    { x: 13, top: 6, bottom: 9, name: 'the Eyrie' },
  ];
  // The Chimney Fin: a tower of rock on the north bench, an iron ladder up its south face to the flat top.
  for (let y = 1; y <= 8; y++) for (let x = 35; x <= 41; x++) { b.setG(x, y, T.CLIFF); b.setO(x, y, O.NONE); }
  for (let y = 2; y <= 4; y++) for (let x = 36; x <= 40; x++) { b.setG(x, y, T.ROCKY); b.setO(x, y, O.NONE); }
  // The Eyrie: a ledge high on the west wall, with a rope.
  for (let y = 3; y <= 8; y++) for (let x = 10; x <= 16; x++) { b.setG(x, y, T.CLIFF); b.setO(x, y, O.NONE); }
  for (let y = 5; y <= 6; y++) for (let x = 11; x <= 15; x++) { b.setG(x, y, T.ROCKY); b.setO(x, y, O.NONE); }
  for (const c of climbs) for (const y of [c.top, c.bottom]) { b.setO(c.x, y, O.NONE); if (b.g(c.x, y) === T.CLIFF || b.g(c.x, y) === T.LEDGE) b.setG(c.x, y, T.ROCKY); }
  const rims = new Map<number, number>();
  for (let x = 10; x <= 16; x++) rims.set(b.i(x, 3), 1 | (x === 10 ? 4 : 0) | (x === 16 ? 2 : 0));
  for (const y of [4, 5, 6]) { rims.set(b.i(10, y), 4); rims.set(b.i(16, y), 2); }
  for (let x = 35; x <= 41; x++) rims.set(b.i(x, 1), 1 | (x === 35 ? 4 : 0) | (x === 41 ? 2 : 0));
  for (const y of [2, 3, 4]) { rims.set(b.i(35, y), 4); rims.set(b.i(41, y), 2); }

  // The prospect adit: an old hole in the hill where somebody looked for iron in 1880 and found nothing.
  b.structure({ kind: 'mine', x: 38, y: 53, w: 5, h: 4, door: { x: 40, y: 56 }, open: false, windows: [],
    lockedMsg: 'An old prospect adit, timbered with hemlock gone silver. Ten feet in it ends at rock. Somebody has left a candle stub on a ledge inside, and it is still warm.' });
  prop(b, 43, 53, 'adit_lamp');
  b.zone('adit', 30, 50, 22, 14);
  b.zone('fins', 14, 2, 46, 56);

  // Clutter: wind-flagged spruce, boulders, laurel, tall grass.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const g = b.g(x, y);
    if ((g !== T.GRASS && g !== T.ROCKY) || b.o(x, y) !== O.NONE || b.structAt.has(b.i(x, y))) continue;
    const roll = r();
    if (roll < 0.05) b.setO(x, y, spruce(x, y, true));
    else if (roll < 0.07) b.setO(x, y, g === T.ROCKY && hash2(x, y, 9) < 0.3 ? O.OUTCROP : O.BOULDER);
    else if (roll < 0.085) prop(b, x, y, 'pinnacle');
    else if (roll < 0.1) prop(b, x, y, 'slab');
    else if (roll < 0.105 && g === T.ROCKY && b.g(x + 1, y) === T.ROCKY && b.o(x + 1, y) === O.NONE && !b.structAt.has(b.i(x + 1, y))) b.place(x, y, O.TOR, 2, 1);
    else if (roll < 0.11) b.setO(x, y, O.ROCK);
    else if (roll < 0.14 && g === T.GRASS) b.setO(x, y, O.TALLGRASS);
    else if (roll < 0.16) b.setO(x, y, O.RHODODENDRON);
    else if (roll < 0.19 && g === T.GRASS) b.setO(x, y, O.BLUEBERRY);
  }
  for (const c of climbs) for (const y of [c.top, c.bottom]) b.setO(c.x, y, O.NONE);
  for (let y = 2; y <= 4; y++) for (let x = 36; x <= 40; x++) b.setO(x, y, O.NONE);
  for (let y = 5; y <= 6; y++) for (let x = 11; x <= 15; x++) b.setO(x, y, O.NONE);
  // A pool under the fins where the snowmelt collects (char in the cold water).
  b.ellipseG(20, 46, 3.2, 2.2, T.WATER);
  b.zone('deep', 16, 43, 9, 7);

  b.sign(7, 30, 'THE CRAGS. Sandstone fins stood on edge by the mountain\'s folding. The tallest, the Chimney Fin, has an iron ladder bolted up it by the CCC boys, who should not have.');
  b.sign(40, 2, 'THE CHIMNEY FIN. You can see three counties and a thunderstorm. A tin can is wired to the bolt: a register. The last name in it is "W. Meissgeier, Aug. 1979."');
  b.sign(13, 5, 'THE EYRIE. Old sticks and a ring of white streaks: a raven nest, used for longer than anybody remembers.');

  const general = b.collect((x, y) => (b.g(x, y) === T.GRASS || b.g(x, y) === T.ROCKY) && b.free(x, y) && hash2(x, y, 13) < 0.4);
  const bench = b.collect((x, y) => y < 12 && y > 2 && x > 28 && (b.g(x, y) === T.GRASS || b.g(x, y) === T.ROCKY) && b.free(x, y));
  const top = b.collect((x, y) => y >= 2 && y <= 4 && x >= 36 && x <= 40 && b.free(x, y));
  const eyrie = b.collect((x, y) => y >= 5 && y <= 6 && x >= 11 && x <= 15 && b.free(x, y));
  return wild(b, {
    id: 'BARRENS_CRAGS', name: 'The Crags', climbs, rims,
    portals: [{ x: 0, y: 28, w: 1, h: 8, to: 'BARRENS_PLATEAU', tx: 70, ty: 26, dir: 'left', closedMsg: '' }],
    forage: [
      { spots: general, count: 6, table: ['wild_blueberry', 'mineral_salt', 'crushed_quartz', 'alpine_gentian', 'wild_onion'] },
      { spots: bench, count: 3, table: ['edelweiss_sprig', 'alpine_gentian', 'alpine_gentian', 'smoky_quartz'] },
      { spots: top, count: 1, table: ['edelweiss_sprig', 'banded_agate', 'jay_feather'] },
      { spots: eyrie, count: 1, table: ['jay_feather', 'edelweiss_sprig', 'smoky_quartz'] },
    ],
    battleColors: [P.MOON, P.RUST],
  });
}
