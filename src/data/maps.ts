/**
 * World map definitions. Maps are generated deterministically at boot from
 * a seeded layout script, so saves only need to store *changes* (cleared
 * brush, crops, forage) rather than whole tile arrays.
 */
import { sealShortcuts } from './shortcuts';
import { T, O } from './tiles';
import type { Dir } from '../util';
import { mulberry32, valueNoise, hash2 } from '../util';
import { Builder } from './mapgen';
import type { MapDef, MapId, PlotDef } from './mapgen';
import { P } from '../graphics/palette';
import { buildPineTrail, buildCranberryBog, buildOldGrowth, buildRadioRidge } from './wilds';
import { buildTown, buildDiner, buildStore, buildMuseum, buildBasement, buildChapel } from './town';
import { placeStop } from './handcar';
import { decorate } from './decor';
import { buildLampHouse, buildMineL1, buildMineL2, buildMineL3, buildMineL4 } from './mine';
import { buildBarrensVillage, buildBarrensLodge, buildBarrensShop, buildBarrensHall, buildBarrensPlateau, buildBarrensCrags, buildBarrensStill } from './barrens';
import { buildTideVillage, buildTideInn, buildTideShop, buildTideLight, buildTideMarsh, buildTideBay, buildTideGauge } from './tidewater';
import { buildGhostVillage, buildGhostGorge, buildGhostStore, buildGhostDepot } from './ghost';
import { buildVance, buildFinch, buildMiller, buildCalloway, buildRuth, buildLoft, buildDinerRoom, buildMeissgeier } from './homes';

export type { MapDef, MapId, Portal, Structure, PlotDef, ZoneRect, ForageGroup } from './mapgen';

/** Regions that are fully built in this version. Others are portal stubs. */
export const BUILT_MAPS: ReadonlySet<MapId> = new Set<MapId>([
  'CABIN_YARD', 'CABIN_INTERIOR', 'PINE_TRAIL_AND_ORCHARD', 'CRANBERRY_BOG_AND_SPRINGS', 'OLD_GROWTH_AND_SAWMILL', 'RADIO_RIDGE_AND_CROSSROADS',
  'PINE_HOLLOW_TOWN', 'DINER_INT', 'STORE_INT', 'MUSEUM_INT', 'MUSEUM_BASEMENT', 'CHAPEL_INT', 'CABIN_KITCHEN', 'CABIN_STUDY', 'CABIN_CELLAR', 'ARTISAN_SHED',
  'HOUSE_VANCE', 'HOUSE_FINCH', 'HOUSE_MILLER', 'HOUSE_CALLOWAY', 'HOUSE_RUTH', 'STORE_LOFT', 'DINER_ROOM', 'HOUSE_MEISSGEIER',
  'LAMP_HOUSE', 'MINE_L1', 'MINE_L2', 'MINE_L3', 'MINE_L4',
  'BARRENS_VILLAGE', 'BARRENS_LODGE', 'BARRENS_SHOP', 'BARRENS_HALL', 'BARRENS_PLATEAU', 'BARRENS_CRAGS', 'BARRENS_STILL',
  'TIDEWATER_VILLAGE', 'TIDEWATER_INN', 'TIDEWATER_SHOP', 'TIDEWATER_LIGHT', 'TIDEWATER_MARSH', 'TIDEWATER_BAY', 'TIDEWATER_GAUGE',
  'GHOST_VILLAGE', 'GHOST_GORGE', 'GHOST_STORE', 'GHOST_DEPOT',
]);

export const MAP_NAMES: Record<MapId, string> = {
  CABIN_YARD: 'Cabin Yard',
  CABIN_INTERIOR: 'Ranger Cabin',
  CABIN_KITCHEN: 'Cabin Kitchen',
  CABIN_STUDY: 'Side Study',
  CABIN_CELLAR: 'Root Cellar',
  ARTISAN_SHED: 'Artisan Shed',
  PINE_TRAIL_AND_ORCHARD: 'Pine Trail & Orchard',
  PINE_HOLLOW_TOWN: 'Pine Hollow Town',
  CRANBERRY_BOG_AND_SPRINGS: 'Cranberry Glades',
  OLD_GROWTH_AND_SAWMILL: 'Old Growth & Sawmill',
  RADIO_RIDGE_AND_CROSSROADS: 'Radio Ridge & Crossroads',
  COAL_MINE: 'Abandoned Coal Mine',
  DINER_INT: 'Whistle-Stop Diner',
  STORE_INT: 'General Store & Outfitter',
  MUSEUM_INT: 'Pine Hollow Historical Society',
  CHAPEL_INT: 'Pine Hollow Methodist Chapel',
  MUSEUM_BASEMENT: 'Archive Basement',
  HOUSE_VANCE: "Nora Vance's Cottage",
  HOUSE_FINCH: "Artie Finch's House",
  HOUSE_MILLER: 'The Miller-Thorne House',
  HOUSE_CALLOWAY: 'The Calloway House',
  HOUSE_RUTH: "Esther Haddix's House",
  STORE_LOFT: "Milo's Loft",
  DINER_ROOM: "Dr. Okafor's Room",
  HOUSE_MEISSGEIER: 'The Meissgeier House',
  LAMP_HOUSE: 'The No. 3 Lamp House',
  MINE_L1: 'The Deep Seam: Level 1',
  MINE_L2: 'The Deep Seam: Level 2',
  MINE_L3: 'The Deep Seam: Level 3',
  MINE_L4: 'The Old Works',
  EXPANSION_RAIL: 'Rail Line',
  BARRENS_VILLAGE: 'High Barrens Village',
  BARRENS_LODGE: 'The Barrens Hutte',
  BARRENS_SHOP: 'Kaeserei & Baeckerei',
  BARRENS_HALL: 'The Mountain Hall',
  BARRENS_PLATEAU: 'The High Barrens',
  BARRENS_CRAGS: 'The Crags',
  BARRENS_STILL: "The Moonshiner's Hut",
  TIDEWATER_VILLAGE: 'Tidewater',
  TIDEWATER_INN: "Mrs. Pearce's Boarding House",
  TIDEWATER_SHOP: 'Oyster Shanty & Chandlery',
  TIDEWATER_LIGHT: 'Tidewater Point Light',
  TIDEWATER_MARSH: 'The Salt Marsh',
  TIDEWATER_BAY: 'The Bay & the Bars',
  TIDEWATER_GAUGE: 'The Tide-Gauge House',
  GHOST_VILLAGE: 'Cinderbank',
  GHOST_GORGE: 'The Gorge',
  GHOST_STORE: 'Cinderbank Company Store',
  GHOST_DEPOT: 'Cinderbank Depot',
};

/* ------------------------------------------------------------------ */
/* CABIN_YARD — 64x64 homestead clearing                               */
/* ------------------------------------------------------------------ */

function buildCabinYard(): MapDef {
  const W = 64, H = 64;
  const b = new Builder(W, H, T.GRASS);
  const r = mulberry32(1337);

  const northExit = (x: number, y: number) => y < 9 && x >= 29 && x <= 33;
  const eastExit = (x: number, y: number) => x > 54 && y >= 32 && y <= 36;

  // 1. Dense pine border (always closed at the outer two tiles except exits)
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const d = Math.min(x, y, W - 1 - x, H - 1 - y);
      const th = 3 + Math.floor(valueNoise(x / 5, y / 5, 9) * 4);
      if (d >= th) continue;
      if (northExit(x, y) || eastExit(x, y)) continue;
      b.setG(x, y, T.FOREST);
      const solidEdge = d < 2;
      const roll = r();
      if (solidEdge || roll < 0.82) b.setO(x, y, r() < 0.85 ? O.PINE : O.OAK);
      else if (roll < 0.9) b.setO(x, y, O.FERN);
      else if (roll < 0.94) b.setO(x, y, O.MUSHROOMS);
    }
  }

  // 2. Winding creek (east side) + lily pond (south)
  for (let y = 0; y < H; y++) {
    const cx = Math.round(47 + 2.2 * Math.sin(y * 0.16) + 1.5 * Math.sin(y * 0.05 + 2));
    const wd = 2 + (Math.sin(y * 0.3) > 0.6 ? 1 : 0);
    for (let x = cx; x < cx + wd; x++) { b.setG(x, y, T.WATER); b.setO(x, y, O.NONE); }
  }
  for (let y = 40; y < 54; y++) {
    for (let x = 30; x < 46; x++) {
      const nx = (x + 0.5 - 37.5) / 5, ny = (y + 0.5 - 47) / 3.4;
      if (nx * nx + ny * ny <= 1) { b.setG(x, y, T.WATER); b.setO(x, y, O.NONE); }
    }
  }

  // 3. Buildings
  b.structure({
    kind: 'cabin', x: 26, y: 14, w: 6, h: 5, door: { x: 28, y: 18 }, open: true,
    windows: [[19, 56], [73, 56]], chimney: [75, -16],
  });
  b.structure({
    kind: 'shed', x: 37, y: 14, w: 4, h: 4, door: { x: 38, y: 17 }, open: false,
    lockedMsg: 'The tool shed is padlocked. Caleb Thorne in town might have a key someday.',
    windows: [],
  });
  b.rectG(25, 19, 8, 1, T.PORCH);

  // 4. Trails
  b.trail([[28, 20], [27, 21], [25, 21], [24, 22]]);                                  // porch -> garden gate
  b.trail([[24, 20], [22, 17], [22, 12], [25, 8], [29, 5], [30, 2], [31, -1]]);     // north trail
  b.trail([[33, 20], [37, 21], [41, 25], [44, 31], [48, 33], [53, 33], [58, 34], [64, 34]]); // east trail + bridge
  b.trail([[37, 22], [36, 30], [35, 37], [36, 42]]);                                  // pond path
  b.trail([[22, 31], [20, 35], [17, 40], [14, 44], [11, 48]]);                        // SW hidden nook trail

  // 5. Garden: 6x6 plots inside a fence, gate at top
  const plots: PlotDef[] = [];
  const GX = 22, GY = 24;
  for (let x = GX - 1; x <= GX + 6; x++) {
    for (const y of [GY - 1, GY + 6]) {
      if (y === GY - 1 && (x === 24 || x === 25)) { b.setG(x, y, T.PATH); b.setO(x, y, O.NONE); continue; }
      b.setG(x, y, T.GRASS); b.setO(x, y, O.FENCE);
    }
  }
  for (let y = GY; y < GY + 6; y++) for (const x of [GX - 1, GX + 6]) { b.setG(x, y, T.GRASS); b.setO(x, y, O.FENCE); }
  for (let y = GY; y < GY + 6; y++) {
    for (let x = GX; x < GX + 6; x++) {
      const starter = y < GY + 2;
      const bog = x === GX + 5;
      b.setG(x, y, T.SOIL);
      b.setO(x, y, starter ? O.NONE : hash2(x, y, 4) < 0.55 ? O.BRUSH : O.ROCK);
      plots.push({ x, y, bog, starter });
    }
  }

  // 6. Homestead fixtures
  b.setO(25, 18, O.RAIN_BARREL);
  b.setO(31, 19, O.WORKBENCH);
  b.setO(33, 19, O.SHIP_BIN);
  b.setO(24, 19, O.LAMP);
  b.setO(34, 22, O.MAILBOX);
  b.setO(36, 18, O.WOODPILE);
  b.setO(41, 17, O.CRATE);
  b.setO(26, 19, O.ROCKER);  // porch rocker
  b.setO(27, 19, O.PORCH_RADIO);  // Harlan's old field radio: evening check-ins
  b.setO(30, 19, O.CHIMES);  // hung from the porch eave
  b.place(42, 20, O.CLOTHESLINE, 3, 1);
  b.sign(21, 22, 'HOMESTEAD GARDEN. Till beds with the Hoe -- here, or on any open ground in the yard -- plant lure seeds, and water them every day. Beds right by the creek are damp bog soil. Rocky plots clear with the Pickaxe, overgrown ones with the Scythe.');
  b.sign(28, 9, 'NORTH TRAIL: Pine Trail & Orchard. Heirloom apples, clover meadows... and something that hops.');
  b.sign(54, 31, 'EAST ROAD: Pine Hollow Town. The Whistle-Stop Diner, Outfitter, and Historical Society.');

  // 7. Hidden foraging nook (SW), ringed by trees with briars across the trail
  const NX = 10, NY = 49;
  const nook: number[] = [];
  for (let y = NY - 8; y <= NY + 8; y++) {
    for (let x = NX - 8; x <= NX + 8; x++) {
      if (!b.in(x, y)) continue;
      const d = Math.hypot(x - NX, y - NY);
      const isTrail = b.g(x, y) === T.PATH;
      if (d < 4.2) {
        b.setG(x, y, T.GRASS);
        b.setO(x, y, hash2(x, y, 7) < 0.25 ? O.FLOWERS : O.NONE);
        if (d < 3.5 && b.o(x, y) === O.NONE) nook.push(b.i(x, y));
      } else if (d < 6.8 && Math.min(x, y, W - 1 - x, H - 1 - y) >= 1) {
        if (isTrail) { if (d < 6) b.setO(x, y, O.BRIAR); }
        else { b.setG(x, y, T.FOREST); b.setO(x, y, hash2(x, y, 8) < 0.8 ? O.PINE : O.OAK); }
      }
    }
  }
  b.setO(NX, NY - 2, O.STUMP);
  b.sign(NX - 2, NY + 2, "RANGER'S NOTE: A secret foraging nook. Resin, acorns, and ramps turn up here every morning.");
  b.setO(NX + 2, NY + 1, O.LOG);

  // 8. Clutter, meadow patches, reeds & lily pads
  const nearHome = (x: number, y: number) => x >= 19 && x <= 43 && y >= 11 && y <= 32;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (b.g(x, y) !== T.GRASS || b.o(x, y) !== O.NONE) continue;
      if (Math.hypot(x - NX, y - NY) < 7) continue;
      const waterAdj = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => b.g(x + dx, y + dy) === T.WATER);
      if (waterAdj) { if (r() < 0.35) b.setO(x, y, O.REEDS); continue; }
      const meadow = valueNoise(x / 6, y / 6, 21) > 0.62;
      const roll = r();
      if (nearHome(x, y)) {
        if (roll < 0.012) b.setO(x, y, O.TALLGRASS);
        continue;
      }
      if (meadow && roll < 0.6) b.setO(x, y, O.TALLGRASS);
      else if (roll < 0.03) b.setO(x, y, O.BRUSH);
      else if (roll < 0.045) b.setO(x, y, O.ROCK);
      else if (roll < 0.052) b.setO(x, y, O.STUMP);
      else if (roll < 0.056) b.setO(x, y, O.LOG);
      else if (roll < 0.058) b.setO(x, y, O.BOULDER);
      else if (roll < 0.085) b.setO(x, y, r() < 0.7 ? O.PINE : O.OAK);
      else if (roll < 0.1) b.setO(x, y, O.FERN);
      else if (roll < 0.105) b.setO(x, y, O.FLOWERS);
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (b.g(x, y) !== T.WATER) continue;
      const allWater = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => b.g(x + dx, y + dy) === T.WATER);
      if (allWater && r() < 0.18) b.setO(x, y, O.LILYPAD);
    }
  }

  // 9. Forage candidate spots: open grass near trees (outside the home clearing)
  const forageSpots: number[] = [];
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      if (b.g(x, y) !== T.GRASS || b.o(x, y) !== O.NONE || nearHome(x, y)) continue;
      const treeAdj = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
        const o = b.o(x + dx, y + dy);
        return o === O.PINE || o === O.OAK;
      });
      if (treeAdj) forageSpots.push(b.i(x, y));
    }
  }

  return {
    id: 'CABIN_YARD', name: MAP_NAMES.CABIN_YARD, w: W, h: H, indoor: false, wild: true,
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt, structures: b.structures,
    portals: [
      { x: 28, y: 18, w: 1, h: 1, to: 'CABIN_INTERIOR', tx: 6, ty: 9, dir: 'up', closedMsg: '' },
      { x: 28, y: 0, w: 7, h: 1, to: 'PINE_TRAIL_AND_ORCHARD', tx: 39, ty: 78, dir: 'up', closedMsg: '' },
      { x: 63, y: 31, w: 1, h: 7, to: 'PINE_HOLLOW_TOWN', tx: 1, ty: 36, dir: 'right', closedMsg: '' },
    ],
    plots, signs: b.signs, zones: [], battleColors: [P.FOG, P.MOSS],
    forage: [
      { spots: nook, count: 3, table: ['pine_resin', 'wild_acorn', 'wild_onion', 'wild_honeycomb'] },
      { spots: forageSpots, count: 6, table: ['pine_resin', 'pine_resin', 'wild_acorn', 'wild_acorn', 'wild_onion', 'wild_onion', 'wild_honeycomb'] },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* CABIN_INTERIOR — 13x11                                              */
/* ------------------------------------------------------------------ */

function buildCabinInterior(): MapDef {
  // A one-room fire-watch cabin: bed and desk along the back wall, the hearth in the middle,
  // the woodstove and crate by the door, a table under the window and three trophy pedestals.
  const W = 13, H = 11;
  const b = new Builder(W, H, T.VOID);
  for (let x = 0; x < W; x++) { b.setG(x, 0, T.WALL_TOP); b.setG(x, 1, T.WALL_FACE); b.setG(x, 2, T.WALL_BASE); }
  for (let y = 3; y < H; y++) { b.setG(0, y, T.WALL_SIDE); b.setG(W - 1, y, T.WALL_SIDE); }
  for (let x = 0; x < W; x++) b.setG(x, H - 1, T.WALL_SIDE);
  b.setG(0, 1, T.WALL_SIDE); b.setG(0, 2, T.WALL_SIDE); b.setG(W - 1, 1, T.WALL_SIDE); b.setG(W - 1, 2, T.WALL_SIDE);
  b.rectG(1, 3, W - 2, H - 4, T.FLOOR);
  b.rectG(4, 5, 4, 3, T.RUG);
  b.setG(6, 9, T.DOORMAT);
  b.setG(6, 10, T.DOOR);
  b.rectG(6, 4, 2, 1, T.HEARTH);

  for (const x of [3, 10]) b.setO(x, 1, O.WINDOW);
  b.place(1, 3, O.BED, 1, 2);
  b.setO(3, 3, O.DESK);
  b.setO(4, 3, O.DRESSER);
  b.place(6, 3, O.FIREPLACE, 2, 1);
  b.setO(9, 3, O.BOOKSHELF);
  b.setO(11, 3, O.PLANT);
  b.setO(1, 6, O.STOVE);
  b.setO(1, 7, O.CRATE);
  b.setO(1, 9, O.WOODPILE);
  b.setO(10, 8, O.TABLE);
  b.setO(9, 8, O.CHAIR);
  b.setO(11, 8, O.CHAIR);
  b.setO(11, 5, O.PEDESTAL);
  b.setO(11, 6, O.PEDESTAL);
  b.setO(9, 5, O.PEDESTAL);

  return {
    id: 'CABIN_INTERIOR', name: MAP_NAMES.CABIN_INTERIOR, w: W, h: H, indoor: true, wild: false,
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt, structures: [],
    portals: [{ x: 6, y: 10, w: 1, h: 1, to: 'CABIN_YARD', tx: 28, ty: 19, dir: 'down', closedMsg: '' }],
    plots: [], signs: b.signs, forage: [], zones: [], battleColors: [P.AMBER, P.RUST],
  };
}

/* ------------------------------------------------------------------ */
/* The cabin's new rooms and the Artisan Shed (built through the HOME tab)  */
/* ------------------------------------------------------------------ */

/** A small room: back wall, side walls, floor, and one door (side wall or bottom). */
function room(W: number, H: number, floor: number, door: { x: number; y: number }): Builder {
  const b = new Builder(W, H, T.VOID);
  for (let x = 0; x < W; x++) { b.setG(x, 0, T.WALL_TOP); b.setG(x, 1, T.WALL_FACE); b.setG(x, 2, T.WALL_BASE); }
  for (let y = 0; y < H; y++) { b.setG(0, y, T.WALL_SIDE); b.setG(W - 1, y, T.WALL_SIDE); }
  for (let x = 0; x < W; x++) b.setG(x, H - 1, T.WALL_SIDE);
  b.rectG(1, 3, W - 2, H - 4, floor);
  b.setG(door.x, door.y, T.DOOR);
  return b;
}

function buildCabinRoom(id: 'CABIN_KITCHEN' | 'CABIN_STUDY' | 'CABIN_CELLAR' | 'ARTISAN_SHED'): MapDef {
  let b: Builder, portals: MapDef['portals'];
  if (id === 'CABIN_KITCHEN') {
    // West of the main room: the door is in this room's east wall.
    b = room(9, 8, T.FLOOR, { x: 8, y: 5 });
    b.place(2, 3, O.BIG_STOVE, 2, 1);
    b.setO(5, 3, O.PANTRY); b.setO(6, 3, O.PANTRY);
    b.setO(4, 1, O.WINDOW);
    b.setO(3, 5, O.TABLE); b.setO(2, 5, O.CHAIR); b.setO(4, 5, O.CHAIR);
    b.rectG(2, 4, 4, 3, T.RUG);
    portals = [{ x: 8, y: 5, w: 1, h: 1, to: 'CABIN_INTERIOR', tx: 1, ty: 5, dir: 'right', closedMsg: '' }];
  } else if (id === 'CABIN_STUDY') {
    // East of the main room: the door is in this room's west wall.
    b = room(9, 8, T.FLOOR, { x: 0, y: 4 });
    b.setO(6, 3, O.DARKROOM);
    b.setO(3, 3, O.KEEPSAKE_SHELF);
    b.setO(7, 6, O.PLANT);
    b.rectG(2, 5, 4, 2, T.RUG);
    portals = [{ x: 0, y: 4, w: 1, h: 1, to: 'CABIN_INTERIOR', tx: 11, ty: 4, dir: 'left', closedMsg: '' }];
  } else if (id === 'CABIN_CELLAR') {
    b = room(10, 7, T.FLOOR, { x: 8, y: 3 });
    b.setG(8, 3, T.STAIRS);
    for (const x of [1, 2, 3, 4, 5, 6]) b.setO(x, 3, O.AGING_RACK);
    portals = [{ x: 8, y: 3, w: 1, h: 1, to: 'CABIN_INTERIOR', tx: 3, ty: 9, dir: 'right', closedMsg: '' }];
  } else {
    b = room(10, 8, T.FLOOR, { x: 5, y: 7 });
    b.setG(5, 6, T.DOORMAT);
    b.setO(2, 1, O.WINDOW); b.setO(7, 1, O.WINDOW);
    b.setO(1, 3, O.WOODPILE);
    portals = [{ x: 5, y: 7, w: 1, h: 1, to: 'CABIN_YARD', tx: 38, ty: 18, dir: 'down', closedMsg: '' }];
  }
  return {
    id, name: MAP_NAMES[id], w: b.w, h: b.h, indoor: true, wild: false,
    ground: b.ground, objects: b.objects, anchors: b.anchors, structAt: b.structAt, structures: [],
    portals, plots: [], signs: b.signs, forage: [], zones: [], battleColors: [P.AMBER, P.RUST],
  };
}

/** Some of the oaks around the cabin, the trail and the old growth are sugar maples and sweet birches (tappable). */
function plantMaples(m: MapDef): void {
  if (m.id !== 'CABIN_YARD' && m.id !== 'PINE_TRAIL_AND_ORCHARD' && m.id !== 'OLD_GROWTH_AND_SAWMILL') return;
  for (let i = 0; i < m.objects.length; i++) {
    if (m.objects[i] !== O.OAK) continue;
    const r = hash2(i % m.w, Math.floor(i / m.w), 97);
    if (r < 0.4) m.objects[i] = O.MAPLE;
    else if (r < 0.6) m.objects[i] = O.BIRCH;
  }
}

const cache = new Map<MapId, MapDef>();

/** The town tile in front of the No. 3 Lamp House (its spot depends on the town layout). */
export function lampHouseFront(): [number, number] {
  const t = getMapDef('PINE_HOLLOW_TOWN');
  for (let i = 0; i < t.objects.length; i++) if (t.objects[i] === O.LAMP_HOUSE) return [i % t.w, Math.floor(i / t.w) + 1];
  return [48, 10];
}

export function getMapDef(id: MapId): MapDef {
  let m = cache.get(id);
  if (!m) {
    if (id === 'CABIN_YARD') m = buildCabinYard();
    else if (id === 'CABIN_INTERIOR') m = buildCabinInterior();
    else if (id === 'PINE_TRAIL_AND_ORCHARD') m = buildPineTrail();
    else if (id === 'CRANBERRY_BOG_AND_SPRINGS') m = buildCranberryBog();
    else if (id === 'OLD_GROWTH_AND_SAWMILL') m = buildOldGrowth();
    else if (id === 'RADIO_RIDGE_AND_CROSSROADS') m = buildRadioRidge();
    else if (id === 'PINE_HOLLOW_TOWN') m = buildTown();
    else if (id === 'DINER_INT') m = buildDiner();
    else if (id === 'STORE_INT') m = buildStore();
    else if (id === 'MUSEUM_INT') m = buildMuseum();
    else if (id === 'CHAPEL_INT') m = buildChapel();
    else if (id === 'MUSEUM_BASEMENT') m = buildBasement();
    else if (id === 'HOUSE_VANCE') m = buildVance();
    else if (id === 'HOUSE_FINCH') m = buildFinch();
    else if (id === 'HOUSE_MILLER') m = buildMiller();
    else if (id === 'HOUSE_CALLOWAY') m = buildCalloway();
    else if (id === 'HOUSE_RUTH') m = buildRuth();
    else if (id === 'STORE_LOFT') m = buildLoft();
    else if (id === 'DINER_ROOM') m = buildDinerRoom();
    else if (id === 'HOUSE_MEISSGEIER') m = buildMeissgeier();
    else if (id === 'LAMP_HOUSE') m = buildLampHouse(lampHouseFront());
    else if (id === 'MINE_L1') m = buildMineL1();
    else if (id === 'MINE_L2') m = buildMineL2();
    else if (id === 'MINE_L3') m = buildMineL3();
    else if (id === 'MINE_L4') m = buildMineL4();
    else if (id === 'BARRENS_VILLAGE') m = buildBarrensVillage();
    else if (id === 'BARRENS_LODGE') m = buildBarrensLodge();
    else if (id === 'BARRENS_SHOP') m = buildBarrensShop();
    else if (id === 'BARRENS_HALL') m = buildBarrensHall();
    else if (id === 'BARRENS_PLATEAU') m = buildBarrensPlateau();
    else if (id === 'BARRENS_CRAGS') m = buildBarrensCrags();
    else if (id === 'BARRENS_STILL') m = buildBarrensStill();
    else if (id === 'TIDEWATER_VILLAGE') m = buildTideVillage();
    else if (id === 'TIDEWATER_INN') m = buildTideInn();
    else if (id === 'TIDEWATER_SHOP') m = buildTideShop();
    else if (id === 'TIDEWATER_LIGHT') m = buildTideLight();
    else if (id === 'TIDEWATER_MARSH') m = buildTideMarsh();
    else if (id === 'TIDEWATER_BAY') m = buildTideBay();
    else if (id === 'TIDEWATER_GAUGE') m = buildTideGauge();
    else if (id === 'GHOST_VILLAGE') m = buildGhostVillage();
    else if (id === 'GHOST_GORGE') m = buildGhostGorge();
    else if (id === 'GHOST_STORE') m = buildGhostStore();
    else if (id === 'GHOST_DEPOT') m = buildGhostDepot();
    else if (id === 'CABIN_KITCHEN' || id === 'CABIN_STUDY' || id === 'CABIN_CELLAR' || id === 'ARTISAN_SHED') m = buildCabinRoom(id);
    else throw new Error(`Region ${id} is not built yet`);
    decorate(m);
    placeStop(m);
    plantMaples(m);
    sealShortcuts(m);
    cache.set(id, m);
  }
  return m;
}

/** Drop the cached MapDefs (new game / load): restoration mutates town signs and gazebo anchors, so a
 *  fresh session must rebuild them from the base builders rather than inherit another save's state. */
export function resetMapCache(): void { cache.clear(); }

/** Bed tile where the player wakes up. */
export const BED_SPAWN = { map: 'CABIN_INTERIOR' as MapId, x: 2, y: 4, dir: 'down' as Dir };
