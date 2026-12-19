/** World renderer: ground autotiles → y-sorted objects/actors → particles → lighting. */
import { SS } from '../graphics/secretSprites';
import { BS } from '../graphics/barrensSprites';
import { TS } from '../graphics/tideSprites';
import { TIDE, FLAT_DRY, BAR_DRY } from './tideState';
import { AL } from '../graphics/alpineSprites';
import { CS } from '../graphics/coastSprites';
import { GS } from '../graphics/ghostSprites';
import { shoreDrawables } from './shore';
import { altarSprite, choirDrawables, choirLook, drawChoirGlow, npcSprite } from './resonance';
import { alpineDrawables } from './alpineLife';
import { tideFog, rowing } from './tidewater';
import { DS, caseWith } from '../graphics/digSprites';
import { plaqueStars } from './digs';
import { AS, withPail } from '../graphics/artisanSprites';
import { machineState, isTapped } from './artisan';
import { eventNow, eventSpot, eventLook } from './calendar';
import { CANDLE_TREES, candleSeason } from '../data/calendar';
import { MG, MO } from '../graphics/mineSprites';
import { isMineMap } from '../data/mine';
import { dropsOn } from './drops';
import { mineDrawables, drawMineOverlay, drawMineHud, drawLampHouseTint, cribWired } from './mineRender';
import { petFrame, heartIcon } from '../graphics/petSprites';
import { settings } from './settings';
import { farmSprite, farmMachineSprite, farmDrawables } from './farm';
import { decoSprite, decoLight, henDrawables, eaveLights, eaveLightSources } from './homestead';
import { FLAT_DECOS } from '../data/homestead';
import { wildVariant } from '../data/film';
import { isDangerous } from './risk';
import { travelerPos, travelerLook } from './oddities';
import { bodyFor } from '../data/appearance';
import { HS } from '../graphics/homeSprites';
import { rescueTracks } from './heartScenes';
import { visitorHere, visitorPos } from './bonds';
import type { Game } from './game';
import type { MapRuntime, PlotState } from './world';
import { GROUND, OVER, OBJ, STRUCT, CROP, ICON, MISC } from '../graphics/sprites';
import type { Canv } from '../graphics/canvas';
import { Pen } from '../graphics/canvas';
import { playerFrame, handPivot, personFrame } from '../graphics/playerSprite';
import { cryptidFrame } from '../graphics/cryptidSprites';
import { CRYPTIDS } from '../data/cryptids';
import { TOWN_SQUARE, FESTIVAL_SPOTS, FESTIVAL_STALLS, TOWN_SHADOWS, TOWN_PRINTS } from '../data/town';
import { carvingSprite } from '../ui/intro';
import type { Light } from '../graphics/lighting';
import { hex, P } from '../graphics/palette';
import { O, T, objProps } from '../data/tiles';
import { CROP_BY_ID } from '../data/items';
import type { ToolKind } from '../data/items';
import { hash2, valueNoise } from '../util';
import { cryptidSilhouette } from '../graphics/cryptidSprites';
import type { Dir } from '../util';
import { deerKey } from '../graphics/outdoorSprites';
import { STOPS } from '../data/handcar';
import { NPCS_BY_ID } from '../data/npcs';
import { DECOR, PROP, DECAL } from '../graphics/decorSprites';
import { TOWN_ART } from '../graphics/townSprites';
import type { MapDef, MapId, Structure } from '../data/mapgen';
import { drawAmbient, drawFireflies } from '../graphics/ambient';
import { drawLiving, drawLivingTop } from '../graphics/living';
import { drawBreathing } from '../graphics/breathe';
import { drawDetail } from './detail';
import { drawCameo } from './cameo';
import type { View } from '../graphics/ambient';
import { SEASONS } from './clock';
import { makeCanvas, recolor } from '../graphics/canvas';
import { rgbOf } from '../graphics/palette';

interface Drawable {
  y: number;
  fn: () => void;
}

const NEIGH: Array<[string, number, number]> = [['N', 0, -1], ['S', 0, 1], ['W', -1, 0], ['E', 1, 0]];

function pick(arr: Canv[], h: number): Canv {
  return arr[Math.floor(h * arr.length) % arr.length];
}

function soilKey(st: PlotState): string {
  const bog = !!st.bog;
  if (!st.tilled) return bog ? 'bog' : 'soil';
  return bog ? (st.watered ? 'bogWet' : 'bogTilled') : st.watered ? 'tilledWet' : 'tilled';
}

/** Climbs by tile: the face tiles a rope or ladder runs over, and the top tile (piton or ladder head). */
type ClimbMark = { k: 'top' | 'face'; look: 'rope' | 'ladder' | 'roots' };
const CLIMB_MARKS = new WeakMap<MapDef, Map<number, ClimbMark>>();
function climbMarks(def: MapDef): Map<number, ClimbMark> {
  let out = CLIMB_MARKS.get(def);
  if (!out) {
    out = new Map();
    for (const c of def.climbs ?? []) {
      const look = c.free ?? 'rope';
      out.set(c.top * def.w + c.x, { k: 'top', look });
      for (let y = c.top + 1; y < c.bottom; y++) out.set(y * def.w + c.x, { k: 'face', look });
    }
    CLIMB_MARKS.set(def, out);
  }
  return out;
}

function drawGround(g: CanvasRenderingContext2D, m: MapRuntime, x: number, y: number, sx: number, sy: number, time: number): void {
  const t = m.ground(x, y);
  const h = hash2(x, y, 1);
  const h2 = hash2(x, y, 2);
  // A garden bed dug in open yard: tilled earth over the grass.
  if (t !== T.SOIL) {
    const pi = m.plotIndex(x, y);
    if (pi >= 0) { g.drawImage(GROUND[soilKey(m.plots[pi])][0], sx, sy); return; }
  }
  switch (t) {
    case T.GRASS:
      g.drawImage(h2 < 0.06 ? pick(GROUND.flowers, h) : pick(GROUND.grass, h), sx, sy);
      return;
    case T.FOREST:
      g.drawImage(pick(GROUND.forest, h), sx, sy);
      return;
    case T.PATH: {
      g.drawImage(pick(GROUND.path, h), sx, sy);
      for (const [side, dx, dy] of NEIGH) {
        const n = m.ground(x + dx, y + dy);
        if (n === T.GRASS || n === T.FOREST) g.drawImage(OVER[`path${side}`], sx, sy);
      }
      return;
    }
    case T.SOIL: {
      const pi = m.plotIndex(x, y);
      g.drawImage(GROUND[pi >= 0 ? soilKey(m.plots[pi]) : 'soil'][0], sx, sy);
      return;
    }
    case T.WATER: {
      const f = Math.floor(time * 1.4 + h * 2) % 2;
      g.drawImage(GROUND.water[f], sx, sy);
      for (const [side, dx, dy] of NEIGH) {
        if (!m.inBounds(x + dx, y + dy)) continue;
        const n = m.ground(x + dx, y + dy);
        if (n !== T.WATER && n !== T.BRIDGE && n !== T.SHALLOW && n !== T.SPRING && n !== T.BOARDWALK && !flooded(n)) g.drawImage(OVER[`bank${side}`], sx, sy);
      }
      return;
    }
    // Tidewater: dry sand; tidal flats and sandbars that are water whenever the tide covers them.
    case T.SAND: g.drawImage(pick(TS.sand, h), sx, sy); return;
    case T.FLAT:
    case T.BAR: {
      if (flooded(t)) { g.drawImage(GROUND.water[Math.floor(time * 1.4 + h * 2) % 2], sx, sy); return; }
      g.drawImage(t === T.FLAT ? pick(TS.flat, h) : pick(TS.bar, h), sx, sy);
      return;
    }
    case T.BOG: g.drawImage(pick(GROUND.bog, h), sx, sy); return;
    case T.SHALLOW:
    case T.SPRING: {
      const arr = t === T.SHALLOW ? GROUND.shallow : GROUND.spring;
      g.drawImage(arr[Math.floor(time * 1.2 + h * 2) % 2], sx, sy);
      for (const [side, dx, dy] of NEIGH) {
        const n = m.ground(x + dx, y + dy);
        if (m.inBounds(x + dx, y + dy) && n !== T.SHALLOW && n !== T.SPRING && n !== T.WATER && n !== T.BOARDWALK) g.drawImage(OVER[`shallow${side}`], sx, sy);
      }
      return;
    }
    case T.BOARDWALK: g.drawImage(GROUND.boardwalk[0], sx, sy); return;
    case T.HEMLOCK: g.drawImage(pick(GROUND.hemlock, h), sx, sy); return;
    case T.ROCKY: g.drawImage(pick(GROUND.rocky, h), sx, sy); return;
    case T.SLOPE: g.drawImage(pick(GROUND.slope, h), sx, sy); return;
    case T.CLIFF: {
      const rim = m.def.rims?.get(m.idx(x, y));
      if (rim !== undefined) {
        g.drawImage(pick(GROUND.rocky, h), sx, sy);
        if (rim & 1) g.drawImage(OVER.plateauN, sx, sy);
        if (rim & 2) g.drawImage(OVER.plateauE, sx, sy);
        if (rim & 4) g.drawImage(OVER.plateauW, sx, sy);
        return;
      }
      g.drawImage(pick(GROUND.cliff, h), sx, sy);
      const up = m.ground(x, y - 1);
      if (up !== T.CLIFF && up !== T.STEPS) g.drawImage(OVER.cliffRim, sx, sy);
      if (m.ground(x, y + 1) !== T.CLIFF) g.drawImage(OVER.cliffBase, sx, sy);
      if (m.inBounds(x - 1, y) && m.ground(x - 1, y) !== T.CLIFF) g.drawImage(OVER.cliffSideW, sx, sy);
      if (m.inBounds(x + 1, y) && m.ground(x + 1, y) !== T.CLIFF) g.drawImage(OVER.cliffSideE, sx, sy);
      return;
    }
    case T.STEPS:
      g.drawImage(pick(GROUND.steps, h), sx, sy);
      if (m.ground(x - 1, y) === T.CLIFF) g.drawImage(OVER.cliffSideW, sx, sy);
      if (m.ground(x + 1, y) === T.CLIFF) g.drawImage(OVER.cliffSideE, sx, sy);
      return;
    case T.LEDGE: {
      const above = m.ground(x, y - 1);
      if (above === T.LEDGE) g.drawImage(pick(GROUND.chute, h), sx, sy);
      else if (above === T.COAL_FLOOR) g.drawImage(pick(MG.floor, h), sx, sy);
      else g.drawImage(above === T.GRASS ? pick(GROUND.grass, h) : above === T.HEMLOCK ? pick(GROUND.hemlock, h) : above === T.BOG ? pick(GROUND.bog, h) : pick(GROUND.rocky, h), sx, sy);
      g.drawImage(h < 0.5 ? OVER.ledgeLip : OVER.ledgeLip2, sx, sy);
      return;
    }
    case T.RUIN_FLOOR: g.drawImage(pick(GROUND.ruin, h), sx, sy); return;
    case T.CLOVER: g.drawImage(pick(GROUND.clover, h), sx, sy); return;
    case T.PLAZA: g.drawImage(pick(GROUND.plaza, h), sx, sy); return;
    case T.PLATFORM: g.drawImage(GROUND.platform[0], sx, sy); return;
    case T.RAIL: g.drawImage(GROUND.rail[0], sx, sy); return;
    case T.CHECKER: g.drawImage(GROUND.checker[0], sx, sy); return;
    case T.MARBLE: g.drawImage(pick(GROUND.marble, h), sx, sy); return;
    case T.STAIRS: g.drawImage(GROUND.stairs[0], sx, sy); return;
    case T.BRIDGE:
      g.drawImage(GROUND.water[0], sx, sy);
      g.drawImage(GROUND.bridge[0], sx, sy);
      if (m.ground(x, y - 1) !== T.BRIDGE) g.drawImage(OVER.railN, sx, sy);
      if (m.ground(x, y + 1) !== T.BRIDGE) g.drawImage(OVER.railS, sx, sy);
      return;
    case T.PORCH: g.drawImage(GROUND.porch[0], sx, sy); return;
    case T.FLOOR: g.drawImage(pick(GROUND.floor, h), sx, sy); return;
    case T.WALL_TOP: g.drawImage(GROUND.wallTop[0], sx, sy); return;
    case T.WALL_FACE: g.drawImage(GROUND.wallFace[0], sx, sy); return;
    case T.WALL_BASE: g.drawImage(GROUND.wallBase[0], sx, sy); return;
    case T.WALL_SIDE: g.drawImage(GROUND.wallSide[0], sx, sy); return;
    case T.RUG:
      g.drawImage(GROUND.rug[0], sx, sy);
      for (const [side, dx, dy] of NEIGH) if (m.ground(x + dx, y + dy) !== T.RUG) g.drawImage(OVER[`rug${side}`], sx, sy);
      return;
    case T.DOORMAT: g.drawImage(GROUND.doormat[0], sx, sy); return;
    case T.DOOR: g.drawImage(GROUND.door[0], sx, sy); return;
    case T.HEARTH: g.drawImage(GROUND.hearth[0], sx, sy); return;
    // ---- The Deep Seam ----
    case T.COAL_FLOOR:
      g.drawImage(pick(MG.floor, h), sx, sy);
      // Seep water pools on the floor around the drips.
      if (h2 < 0.5 && [[0, -1], [1, 0], [-1, 0], [0, 1], [0, -2]].some(([dx, dy]) => m.obj(x + dx, y + dy) === O.SEEP)) g.drawImage(pick(MG.puddle, h2 * 2), sx, sy);
      return;
    case T.COAL_RIB: {
      const below = m.ground(x, y + 1);
      const face = below === T.COAL_FLOOR || below === T.MINE_RAIL || below === T.ALCOVE;
      g.drawImage(face ? pick(MG.ribFace, h) : pick(MG.ribTop, h), sx, sy);
      return;
    }
    case T.MINE_RAIL: g.drawImage(m.ground(x - 1, y) === T.MINE_RAIL || m.ground(x + 1, y) === T.MINE_RAIL ? MG.railH[0] : MG.railV[0], sx, sy); return;
    case T.ALCOVE: g.drawImage(MG.alcove[0], sx, sy); return;
    case T.GOB: g.drawImage(pick(MG.gob, h), sx, sy); return;
    case T.LAMP_FLOOR: g.drawImage(pick(MG.lampFloor, h), sx, sy); return;
    case T.CRAWL: g.drawImage(m.ground(x - 1, y) === T.CRAWL || m.ground(x + 1, y) === T.CRAWL ? MG.crawlH[0] : MG.crawlV[0], sx, sy); return;
    default: g.drawImage(GROUND.void[0], sx, sy);
  }
}

function fenceMask(m: MapRuntime, x: number, y: number): number {
  const f = (dx: number, dy: number) => m.obj(x + dx, y + dy) === O.FENCE;
  return (f(0, -1) ? 1 : 0) | (f(1, 0) ? 2 : 0) | (f(0, 1) ? 4 : 0) | (f(-1, 0) ? 8 : 0);
}

/** Pick the sprite for an object tile, honouring variants & animation frames. */
/** Progress-dependent visuals, set once per frame by renderWorld. */
const flags = { grant: false, gift: false, station: false, mine: false, neon: false, chapel: false };

/** Set each frame: is this map's handcar stop repaired? (objSprite has no game handle.) */
let stopFixed = false;
/** Set each frame: 0 Spring, 1 Summer, 2 Fall, 3 Winter (outdoors only for seasonal looks). */
let season = 0;
/** How hard the wind blows this frame (sway speed for chimes and washing lines). */
let gust = 1;
/** The game being drawn (homestead pieces read the clock and flags). */
let homeGame: Game | null = null;
/** The game being drawn (for the few object sprites that depend on progress). */
let mineGame: Game | null = null;
/** Set each frame: someone is calling on the porch radio tonight. */
let radioCalling = false;

/** Scenery that animates (frames cycle) rather than picking a look by tile hash. */
const ANIMATED_SCENERY: ReadonlySet<string> = new Set(['brunnen', 'shrine', 'still']);

/** Things that wear a cap of snow in winter. */
const SNOWCAP: ReadonlySet<number> = new Set<number>([O.PINE, O.OAK, O.MAPLE, O.BIRCH, O.ROCK, O.BOULDER, O.STUMP, O.LOG, O.HEMLOCK_TREE, O.RED_SPRUCE, O.FLAG_SPRUCE, O.CAIRN, O.DEAD_TREE, O.TOR, O.HEUSTADEL,
  O.WILLOW, O.APPLE_TREE, O.RHODODENDRON, O.BRUSH, O.FENCE, O.STONE_WALL, O.SLAG, O.HOLLOW_LOG, O.LUMBER, O.MAILBOX, O.WOODPILE, O.SHIP_BIN,
  O.STOP_SIGN, O.HANDCAR, O.CROSSBUCK, O.TRAILHEAD, O.HEDGE, O.BENCH, O.TRASH_CAN, O.NEWS_BOX, O.MILK_CANS, O.FLOWERBED, O.FOUNTAIN, O.STATUE, O.WATER_TOWER, O.TIPPLE, O.MINE_CART, O.LAMP_HOUSE, O.GUMBALL,
  O.UTILITY_POLE, O.HYDRANT, O.COAL_BIN, O.GRAVESTONE]);
const snowCache = new WeakMap<Canv, Canv>();
/** A copy of a sprite with snow settled on every upward-facing edge. */
function snowy(src: Canv): Canv {
  const hit = snowCache.get(src);
  if (hit) return hit;
  const { c, g } = makeCanvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data, W = c.width;
  const [fr, fg, fb] = rgbOf(P.FOG), [mr, mg, mb] = rgbOf(P.MOON);
  const solid = (x: number, y: number) => y >= 0 && d[(y * W + x) * 4 + 3] > 0;
  for (let x = 0; x < W; x++) {
    for (let y = 0; y < c.height; y++) {
      if (!solid(x, y) || solid(x, y - 1)) continue;
      // Settle 3px of snow just under the dark outline of every upward-facing surface.
      for (let k = 1; k < 4; k++) {
        const yy = y + k;
        if (yy >= c.height || !solid(x, yy)) break;
        const o = (yy * W + x) * 4;
        const shade = k === 3 || (x + y) % 5 === 0;
        d[o] = shade ? mr : fr; d[o + 1] = shade ? mg : fg; d[o + 2] = shade ? mb : fb;
      }
    }
  }
  g.putImageData(img, 0, 0);
  snowCache.set(src, c);
  return c;
}

/** Broadleaf things that turn in the fall (pines, hemlock and spruce stay green). */
const AUTUMN: ReadonlySet<number> = new Set<number>([O.OAK, O.BRUSH, O.WILLOW, O.APPLE_TREE, O.BRIAR]);
const autumnCache = [new WeakMap<Canv, Canv>(), new WeakMap<Canv, Canv>()];
/** Fall colours: some trees go amber-gold, others rust-red. */
function autumn(src: Canv, h: number): Canv {
  const k = h < 0.5 ? 0 : 1;
  const hit = autumnCache[k].get(src);
  if (hit) return hit;
  const c = recolor(src, k === 0
    ? [[P.FOREST, P.RUST], [P.MOSS, P.AMBER], [P.FERN, P.LANTERN]]
    : [[P.FOREST, P.CRAN], [P.MOSS, P.RUST], [P.FERN, P.AMBER]]);
  autumnCache[k].set(src, c);
  return c;
}

/** Trail-blaze colours per region (painted on trees beside the trails). */
const BLAZE: Partial<Record<string, number>> = {
  PINE_TRAIL_AND_ORCHARD: P.LANTERN, OLD_GROWTH_AND_SAWMILL: P.FOG, RADIO_RIDGE_AND_CROSSROADS: P.RED, CABIN_YARD: P.MIST,
};
const BLAZE_TREES: ReadonlySet<number> = new Set<number>([O.PINE, O.OAK, O.HEMLOCK_TREE, O.RED_SPRUCE]);

/** The player's frame with the boots darkened (wet from the creek or the rain). Cached per frame image. */
const wetCache = new WeakMap<Canv, Canv>();
function wetBoots(img: Canv): Canv {
  let w = wetCache.get(img);
  if (!w) {
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const x = c.getContext('2d')!;
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = 0.45; x.fillStyle = hex(P.SHADOW);
    x.fillRect(0, img.height - 4, img.width, 4);
    w = c as unknown as Canv;
    wetCache.set(img, w);
  }
  return w;
}

/** Set each frame: is there a letter in the mailbox (flag up)? */
let mailUp = true;
/** The game being drawn (machine states, taps and racks live in its save). */
let artGame: Game | null = null;
/** The bed is unmade until noon after a night in it; the barrel shows how much rain it holds. */
let bedSlept = false;
let barrelLevel = 2;

function objSprite(m: MapRuntime, o: number, x: number, y: number, time: number, night: boolean, rustling: boolean): Canv | null {
  const h = hash2(x, y, 3);
  // Decos are spread through the object ids up to the mannequin; only return when decoSprite
  // has art, so the other objects in that range (farm plants, machines, digs, props) fall through.
  if (o >= O.FIRE_PIT && o <= O.MANNEQUIN && homeGame) {
    const d = decoSprite(homeGame, o, x, y, time, night, season);
    if (d) return d;
  }
  if (o >= O.SPRINKLER && o <= O.CHEESE_PRESS) {
    if (o === O.BUTTER_CHURN || o === O.CHEESE_PRESS) return farmMachineSprite(o, artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0);
    return farmSprite(artGame, m, o, x, y, time, season);
  }
  if (o === O.PET_HOUSE) return HS[`pethouse_${homeGame?.progress.pet?.kind ?? 'pup'}`]?.[0] ?? null;
  switch (o) {
    case O.FOUNTAIN: return OBJ.fountain[Math.floor(time * 3) % 2];
    case O.BOARD: return OBJ.board[0];
    case O.BENCH: return OBJ.bench[0];
    case O.FLOWERBED: return OBJ.flowerbed[0];
    case O.COUNTER: return OBJ.counter[0];
    case O.STOOL: return OBJ.stool[0];
    case O.GRILL: return OBJ.grill[0];
    case O.JUKEBOX: return OBJ.jukebox[Math.floor(time * 2) % 2];
    case O.SHELF: return pick(OBJ.shelf, h);
    case O.ANVIL: return OBJ.anvil[0];
    case O.FORGE: return OBJ.forge[Math.floor(time * 5) % 2];
    case O.CASE: return OBJ.case[0];
    case O.KIOSK: return OBJ.kiosk[flags.gift ? 1 : 0];
    case O.MAP_TABLE: return OBJ.maptable[0];
    case O.RAILCAR: return OBJ.railcar[flags.grant ? 1 : 0];
    case O.TICKET_BOOTH: return OBJ.booth[0];
    case O.SIGNAL_LANTERN: return OBJ.signal[flags.station ? 1 : Math.floor(time * 7 + h * 5) % 5 === 0 ? 1 : 0];
    case O.REGISTER: return OBJ.register[0];
    case O.POSTER: return OBJ.poster[0];
    case O.HEDGE: return OBJ.hedge[0];
    case O.BOOTH_SEAT: return OBJ.boothseat[0];
    case O.UTILITY_POLE: return OBJ.utilitypole[0];
    case O.HYDRANT: return OBJ.hydrant[0];
    case O.COAL_BIN: return OBJ.coalbin[0];
    case O.GRAVESTONE: return pick(OBJ.gravestone, h);
    case O.WILD_FRAME: return HS.wild[wildVariant(x, y)];
    case O.PEW: return HS.pew[0];
    case O.SPILLED_PACK: return HS.pack[0];
    case O.DIG_SPOT: return DS.dig[Math.floor(time * 2 + x) % 2];
    case O.ARTIFACT_CASE: { const id = m.def.meta?.get(m.idx(x, y)) ?? ''; return caseWith('artifact', artGame?.progress.digs.artifacts.includes(id) ? id : null); }
    case O.MINERAL_CASE: { const id = m.def.meta?.get(m.idx(x, y)) ?? ''; return caseWith('mineral', artGame?.progress.digs.minerals.includes(id) ? id : null); }
    case O.STAR_PLAQUE: return DS.plaque[artGame ? plaqueStars(artGame) : 0];
    case O.KETTLE: return AS.kettle[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.CIDER_PRESS: return AS.press[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.SORGHUM_MILL: return AS.mill[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.CANNING_RACK: return AS.canner[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.STILL: return AS.still[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.COKE_OVEN: return AS.coke[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.DRYING_RACK: return AS.drying[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.WHISKEY_BARREL: return AS.barrel[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.SEASONED_BARREL: return AS.seasoned[artGame ? machineState(artGame, m.id, m.idx(x, y)) : 0];
    case O.AGING_RACK: return AS.rack[artGame && `${m.id}:${m.idx(x, y)}` in artGame.progress.artisan.racks ? 1 : 0];
    case O.DARKROOM: return AS.darkroom[0];
    case O.PANTRY: return AS.pantry[0];
    case O.BIG_STOVE: return AS.bigstove[0];
    case O.KEEPSAKE_SHELF: return AS.keepsakes[0];
    case O.MAPLE: return AS.maple[(season === 2 ? 1 : 0) + (artGame && isTapped(artGame, m.id, m.idx(x, y)) ? 2 : 0)];
    case O.BIRCH: return AS.birch[(season === 2 ? 1 : 0) + (artGame && isTapped(artGame, m.id, m.idx(x, y)) ? 2 : 0)];
    case O.LECTERN: return HS.lectern[0];
    case O.BELL_ROPE: return HS.bellrope[0];
    case O.HYMN_BOARD: return HS.hymnboard[0];
    case O.CHAPEL_PLAQUE: return HS.plaque[0];
    case O.MEMORIAL_STONE: return HS.memorial[0];
    case O.PINE: return artGame && isTapped(artGame, m.id, m.idx(x, y)) ? withPail(pick(OBJ.pine, h)) : pick(OBJ.pine, h);
    case O.OAK: return pick(OBJ.oak, h);
    case O.BRUSH: return pick(OBJ.brush, h);
    case O.ROCK: return pick(OBJ.rock, h);
    case O.STUMP: return OBJ.stump[0];
    case O.LOG: return OBJ.log[0];
    case O.BOULDER: return OBJ.boulder[0];
    case O.DEADFALL: return DS.deadfall[0];
    case O.OUTCROP: return DS.outcrop[0];
    case O.FENCE: return OBJ.fence[fenceMask(m, x, y)];
    case O.TALLGRASS: return OBJ.tallgrass[rustling ? Math.floor(time * 16) % 2 : Math.floor(time * 1.2 + h * 3) % 2];
    case O.FERN: return OBJ.fern[0];
    case O.FLOWERS: return OBJ.flowers[0];
    case O.BRIAR: return OBJ.briar[0];
    case O.REEDS: return OBJ.reeds[Math.floor(time * 0.9 + h * 4) % 2];
    case O.MUSHROOMS: return OBJ.mushrooms[0];
    case O.SIGN: return OBJ.sign[0];
    case O.MAILBOX: return OBJ.mailbox[mailUp ? 0 : 1];
    case O.WORKBENCH: return OBJ.workbench[0];
    case O.SHIP_BIN: return OBJ.shipbin[0];
    case O.RAIN_BARREL: return OBJ.barrel[barrelLevel];
    case O.LAMP: return OBJ.lamp[0];
    case O.BED: return OBJ.bed[bedSlept ? 1 : 0];
    case O.DESK: return OBJ.desk[0];
    case O.DRESSER: return OBJ.dresser[0];
    case O.FIREPLACE: return OBJ.fireplace[Math.floor(time * 6) % 2];
    case O.PEDESTAL: return OBJ.pedestal[0];
    case O.TABLE: return OBJ.table[0];
    case O.CHAIR: return OBJ.chair[0];
    case O.BOOKSHELF: return OBJ.bookshelf[0];
    case O.STOVE: return OBJ.stove[0];
    case O.PLANT: return OBJ.plant[0];
    case O.CRATE: return OBJ.crate[0];
    case O.WOODPILE: return OBJ.woodpile[0];
    case O.WINDOW: return OBJ.window[night ? 1 : 0];
    case O.LILYPAD: return OBJ.lilypad[h < 0.2 ? 1 : 0];
    case O.APPLE_TREE: return pick(OBJ.apple, h);
    case O.STONE_WALL: return pick(OBJ.stonewall, h);
    case O.WILLOW: return pick(OBJ.willow, h);
    case O.HEMLOCK_TREE: return pick(OBJ.hemlock, h);
    case O.HOLLOW_LOG: return OBJ.hollowlog[0];
    case O.RUIN_WALL: return pick(OBJ.ruinwall, h);
    case O.LUMBER: return OBJ.lumber[0];
    case O.SAW_BLADE: return OBJ.sawblade[0];
    case O.SLAG: return OBJ.slag[0];
    case O.DEAD_TREE: return pick(OBJ.deadtree, h);
    case O.CRAN_BUSH: return OBJ.cranbush[0];
    case O.RED_SPRUCE: return pick(OBJ.spruce, h);
    case O.SKUNK_CABBAGE: return OBJ.skunkcabbage[0];
    case O.SNARE: return OBJ.snare[m.snares.get(m.idx(x, y)) ? 1 : 0];
    case O.HANDCAR: return OBJ.handcar[stopFixed ? 0 : 1];
    case O.STOP_SIGN: return OBJ.stopsign[0];
    case O.FORGET_ME_NOT: return DECOR.forgetmenot[season];
    case O.THISTLE: return DECOR.thistle[season];
    case O.RHODODENDRON: return DECOR.rhododendron[season];
    case O.TRILLIUM: return DECOR.trillium[season];
    case O.MAYAPPLE: return DECOR.mayapple[season];
    case O.INDIAN_PIPE: return DECOR.indianpipe[season];
    case O.PITCHER_PLANT: return DECOR.pitcher[season];
    case O.CHICORY: return DECOR.chicory[season];
    case O.QUEEN_ANNE: return DECOR.queenanne[season];
    case O.RAMP_PATCH: return DECOR.ramps[season];
    case O.ASTER: return DECOR.aster[season];
    case O.CROSSBUCK: return PROP.crossbuck[0];
    case O.MILEPOST: return PROP.milepost[0];
    case O.WHISTLE_POST: return PROP.whistle[0];
    case O.TRAILHEAD: return PROP.trailhead[0];
    case O.ROCKER: return PROP.rocker[Math.floor(time * 0.9 + h) % 4 === 0 ? 1 : 0];
    case O.CHIMES: return PROP.chimes[Math.floor(Math.max(0, time * 2 * gust + h + Math.sin(time * 0.7 + h * 9) * 0.8)) % 2];
    case O.CLOTHESLINE: return PROP.clothesline[Math.floor(time * 1.1) % 2];
    case O.CREEK_STONE: return PROP.creekstones[0];
    case O.TRASH_CAN: return PROP.trashcan[0];
    case O.BIKE: return PROP.bike[0];
    case O.CAT: { const t = (time * 0.8 + h * 9) % 6; return PROP.cat[t > 5.4 ? 2 : Math.floor(time * 0.9) % 2]; }
    case O.NEWS_BOX: return PROP.newsbox[0];
    case O.FLOWER_POT: return pick(PROP.flowerpot, h);
    case O.MILK_CANS: return PROP.milkcans[0];
    case O.STATUE: return PROP.statue[0];
    case O.FLAGPOLE: return PROP.flagpole[Math.floor(time * 2.5) % 2];
    case O.GUMBALL: return PROP.gumball[0];
    case O.WATER_TOWER: return PROP.watertower[0];
    case O.TIPPLE: return PROP.tipple[0];
    case O.MINE_CART: return PROP.minecart[0];
    case O.LAMP_HOUSE: return PROP.lamphouse[night && flags.mine ? 1 : 0];
    case O.GAZEBO: return PROP.gazebo[night ? 1 : 0];
    case O.LEDGER: return PROP.ledger[0];
    case O.BARN_STAR: return PROP.barnstar[0];
    case O.DOG: return PROP.dog[Math.floor(time * 0.7 + h * 3) % 2];
    case O.WALL_FRAME: return (PROP[`frame_${m.def.meta?.get(m.idx(x, y)) ?? 'photo'}`] ?? PROP.frame_photo)[0];
    case O.MODEL_TRAIN: return PROP.modeltrain[Math.floor(time * 3) % 8];
    case O.RADIO_RIG: return PROP.radiorig[Math.floor(time * 2 + h) % 2];
    case O.OLD_TRAP: return PROP.oldtrap[0];
    case O.STATION_CLOCK: return PROP.stationclock[0];
    case O.BROOM_RACK: return PROP.broomrack[0];
    case O.RANGER_CAMP: return PROP.rangercamp[Math.floor(time * 3) % 2];
    case O.TOAST_BOARD: return PROP.toastboard[0];
    case O.KEEPSAKE_DRAWER: return PROP.drawer[0];
    case O.CELL_TOWER: return PROP.celltower[0];
    case O.EMERGENCY_BOX: return PROP.emergencybox[0];
    case O.COUNTY_TOWER: return PROP.countytower[0];
    case O.SURVEY_STAKE: return PROP.surveystake[0];
    case O.WIRELESS_SIGN: return PROP.wirelesssign[0];
    case O.DEEP_SEAM_MEMORIAL: return PROP.deepseammemorial[0];
    case O.COMPLETION_PLAQUE: return PROP.completionplaque[0];
    case O.ALTAR: return homeGame ? altarSprite(homeGame, m.id, time) : null;
    case O.TRACK_CHEST: return SS.chest;
    case O.GEN_SHED: return SS.shed;
    case O.OILSKIN_BUNDLE: return SS.bundle;
    case O.MOSS_STUMP: return SS.stump;
    case O.WALL_NICHE: return SS.niche;
    case O.TIN_BOX: return SS.tinbox;
    case O.LOOSE_EARTH: return SS.earth;
    case O.SURVEY_SATCHEL: return SS.satchel;
    case O.SAW_BOILER: return SS.boiler;
    // ---- The High Barrens (Rail Pass) ----
    case O.FLAG_SPRUCE: return pick(BS.flagSpruce, h);
    case O.BLUEBERRY: return BS.blueberry[season === 2 ? 1 : 0];
    case O.RAIL_BOARD: return BS.board[0];
    case O.CAIRN: return BS.cairn[homeGame?.progress.flags.has('rail_bob') ? 1 : 0];
    case O.ALPHORN_STAND: return BS.alphorn[0];
    case O.CHEESE_WHEEL: return BS.cheese[0];
    case O.WALL_POSTCARD: return BS.postcard[0];
    // ---- Tidewater (Rail Pass Stop 2) ----
    case O.LIGHTHOUSE: return TS.lighthouse[night ? 1 : 0];
    case O.PILING: return TS.piling[0];
    case O.CORDGRASS: return TS.cordgrass[season >= 2 ? 1 : 0];
    case O.DUNE_GRASS: return TS.dunegrass[0];
    case O.OYSTER_BED: return TS.oyster[0];
    case O.WRECK: return TS.wreck[0];
    case O.WRECK_CHEST: return homeGame?.progress.flags.has('tide_bell') ? null : TS.chest[0];
    case O.BELL_BUOY: return TS.buoy[Math.floor(time * 1.2 + h) % 2];
    case O.NET_RACK: return TS.netrack[0];
    case O.CRAB_POTS: return TS.crabpots[0];
    case O.SKIFF: return TS.skiff[0];
    case O.BEACH_WRECK: return CS.bugeye[0];
    case O.DEADRISE: return CS.deadrise[0];
    case O.SCENERY: {
      const key = m.def.meta?.get(m.idx(x, y)) ?? 'riprap';
      const fr = GS[`prop_${key}`] ?? CS[`prop_${key}`] ?? AL[`prop_${key}`] ?? CS.prop_riprap;
      return key.startsWith('clothes') ? fr[Math.floor(Math.max(0, time * 2.2 * gust + x + Math.sin(time * 0.6 + x) * 0.9)) % fr.length] : ANIMATED_SCENERY.has(key) ? fr[Math.floor(time * 2.2 + x) % fr.length] : fr[Math.floor(h * fr.length) % fr.length];
    }
    case O.TOR: return AL.tor[Math.floor(h * 3) % 3];
    case O.HEUSTADEL: return AL.stadel[0];
    case O.WALL_LIGHTHOUSE: return TS.print[0];
    case O.TIDE_BELL: return TS.tidebell[0];
    case O.WOLPERTINGER_CARVING: return BS.wolpertinger[0];
    case O.PORCH_RADIO: return PROP.porchradio[radioCalling && Math.floor(time * 2) % 2 === 0 ? 1 : 0];
    case O.TOTEM: return OBJ.totem[0];
    case O.ROD: return OBJ.rod[Math.floor(time * 3) % 2];
    case O.CHIME: return OBJ.chime[Math.floor(time * 1.5 + h) % 2];
    case O.PYLON: return OBJ.pylon[Math.floor(time * 6) % 2];
    case O.ROD_BASE: return OBJ.rodbase[0];
    // ---- The Deep Seam ----
    case O.CALCIFIED: return MO.calcified[Math.floor(time * 1.5 + h * 2) % 2];
    case O.HEMLOCK_PROP: return MO.hemlock[0];
    case O.MINE_POST: return MO.post[0];
    case O.RUBBLE: return pick(MO.rubble, h);
    case O.BUCKET: return MO.bucket[0];
    case O.CHALK: return MO.chalk[0];
    case O.LEDGER_PAGE: return MO.page[0];
    case O.SEEP: return MO.seep[Math.floor(time * 2 + h * 3) % 2];
    case O.CARBIDE: return MO.carbide[0];
    case O.CRIB: return MO.crib[mineGame && cribWired(mineGame, x, y) ? 1 : 0];
    case O.LIFT: return MO.lift[0];
    case O.INOUT_BOARD: return MO.board[0];
    case O.LOCKER: return MO.locker[0];
    case O.TIMBER_RACK: return MO.rack[0];
    case O.ORE_CART: return MO.cart[0];
    case O.BRATTICE: return MO.brattice[Math.floor(time * 1.2) % 2];
    case O.FIRST_AID: return MO.firstAid[0];
    case O.CUPBOARD: return MO.cupboard[0];
    case O.TORCH: return MO.torch[Math.floor(time * 6 + h * 4) % 2];
    case O.COAL_SEAM: return MO.seam[Math.floor(time * 1.3 + h * 5) % 2];
    case O.RIDE_CART: return MO.rideCart[0];
    case O.CANARY_CAGE: return MO.canaryCage[Math.floor(time * 2) % 2];
    case O.GLOW_FUNGUS: return MO.fungus[Math.floor(time * 0.8 + h * 3) % 2];
    case O.DEEP_GLIMMER: return MO.glimmer[Math.floor(time * 1.2 + h * 3) % 2];
    case O.FRESNEL: return TS.fresnel[Math.floor(time * 0.6 + h) % 2];
    default: return null;
  }
}

/** Flat decals drawn with the ground layer (never occlude actors). */
const SNOW_GROUND: ReadonlySet<number> = new Set<number>([T.GRASS, T.FOREST, T.CLOVER, T.HEMLOCK, T.ROCKY, T.SLOPE, T.PATH, T.BOG, T.RUIN_FLOOR, T.PLAZA, T.SOIL, T.STEPS]);
/** How deep the winter snow lies on a tile (0..1): open ground deepest, trails and gardens trampled. */
function snowDepth(m: MapRuntime, x: number, y: number): number {
  const gt = m.ground(x, y);
  if (!SNOW_GROUND.has(gt)) return 0;
  if (gt === T.PATH || gt === T.PLAZA || gt === T.SOIL) return 0.2;
  return valueNoise(x / 5, y / 5, 61) + (gt === T.FOREST || gt === T.HEMLOCK ? -0.05 : 0.1);
}
const LITTER_GROUND: ReadonlySet<number> = new Set<number>([T.GRASS, T.FOREST, T.CLOVER, T.HEMLOCK, T.PATH, T.PLAZA]);

/** Barn-quilt height on the shed's gable (px from the sprite top). */
const QUILT_Y = 14;

const FLAT: ReadonlySet<number> = new Set<number>([O.WINDOW, O.LILYPAD, O.POSTER, O.CREEK_STONE, O.WALL_FRAME, O.OYSTER_BED, ...FLAT_DECOS]);
/** Tidal ground the tide has covered (draws as water). */
const flooded = (g: number) => (g === T.FLAT && TIDE.level > FLAT_DRY) || (g === T.BAR && TIDE.level > BAR_DRY);

const SWING: Record<Dir, Array<[number, number]>> = {
  right: [[-120, 1], [-55, 1], [25, 1]],
  left: [[-60, 1], [-125, 1], [155, 1]],
  down: [[-90, 1], [-90, 0.45], [90, 1]],
  up: [[-90, 0.45], [-90, 0.85], [-90, 1.25]],
};

function drawTool(g: CanvasRenderingContext2D, tool: ToolKind, dir: Dir, f: number, x: number, y: number): void {
  const pen = new Pen(g);
  if (tool === 'can') {
    const left = dir === 'left';
    const tilt = f === 2;
    const img = tilt ? (left ? MISC.canTiltL : MISC.canTilt) : left ? MISC.canUpL : MISC.canUp;
    const lift = f === 1 ? -1 : 0;
    if (dir === 'down') g.drawImage(img, x - 6, y - 4 + lift);
    else if (dir === 'up') g.drawImage(img, x - 6, y - 9 + lift);
    else g.drawImage(img, left ? x - 10 : x - 2, y - 7 + lift);
    if (tilt) {
      const sx = dir === 'left' ? x - 11 : dir === 'right' ? x + 9 : x + 5;
      for (let k = 0; k < 3; k++) pen.px(sx + (dir === 'left' ? -k : k) * 0.5, y + 1 + k * 2, k % 2 ? P.MOON : P.MIST);
    }
    return;
  }
  const [deg, lf] = SWING[dir][f];
  const len = (tool === 'hoe' ? 10 : 11) * lf;
  const rad = (deg * Math.PI) / 180;
  const cx = Math.cos(rad), cy = Math.sin(rad);
  const ex = x + cx * len, ey = y + cy * len;
  if (tool === 'axe' || tool === 'pick') {
    pen.line(x, y, ex, ey, P.RUST);
    pen.line(x + 1, y, ex + 1, ey, P.AMBER);
    const nx = -cy, ny = cx; // across the haft
    if (tool === 'axe') { for (let k = -1; k <= 2; k++) pen.line(ex - cx * 2 + nx * k, ey - cy * 2 + ny * k, ex + nx * k, ey + ny * k, k === 2 ? P.FOG : P.MIST); }
    else { pen.line(ex - nx * 4, ey - ny * 4, ex + nx * 4, ey + ny * 4, P.MIST); pen.px(ex - nx * 4, ey - ny * 4, P.FOG); pen.px(ex + nx * 4, ey + ny * 4, P.FOG); }
  } else if (tool === 'hoe') {
    pen.line(x, y, ex, ey, P.RUST);
    pen.line(x + 1, y, ex + 1, ey, P.AMBER);
    pen.rect(ex - 2, ey - 2, 4, 4, P.SHADOW);
    pen.rect(ex - 1, ey - 1, 3, 2, P.MIST);
    pen.px(ex - 1, ey - 1, P.FOG);
  } else {
    const hx = x + cx * 3, hy = y + cy * 3;
    pen.line(x, y, hx, hy, P.RUST);
    pen.line(hx, hy, ex, ey, P.FOG);
    pen.line(hx + 1, hy + 1, ex + 1, ey + 1, P.MIST);
    pen.px(ex, ey, P.MOON);
  }
  if (f === 2 && dir !== 'up') {
    // swing smear arc
    const [d0] = SWING[dir][1];
    const a0 = (d0 * Math.PI) / 180, a1 = rad;
    g.globalAlpha = 0.55;
    for (let k = 0; k <= 8; k++) {
      const a = a0 + ((a1 - a0) * k) / 8;
      pen.px(x + Math.cos(a) * (len + 1), y + Math.sin(a) * (len + 1), P.FOG);
    }
    g.globalAlpha = 1;
  }
}

export function renderWorld(game: Game, g: CanvasRenderingContext2D): void {
  mailUp = game.hasMail();
  artGame = game;
  bedSlept = game.progress.days.slept === game.clock.day && game.clock.minutes < 12 * 60;
  barrelLevel = game.progress.days.barrel ?? 2;
  const m = game.cur;
  mineGame = game;
  stopFixed = game.stopRepaired(m.id);
  const railBits = STOPS.get(m.id) ?? null;
  homeGame = game;
  { const wq = game.weatherNow(); gust = (wq === 'STORM' ? 2.6 : wq === 'RAIN' || wq === 'SNOW' ? 1.7 : 1) * (m.id.startsWith('TIDEWATER') || m.id === 'BARRENS_PLATEAU' || m.id === 'BARRENS_CRAGS' || m.id === 'RADIO_RIDGE_AND_CROSSROADS' ? 1.4 : 1); }
  season = m.def.indoor ? 1 : Math.max(0, SEASONS.indexOf(game.clock.season as typeof SEASONS[number]));
  const winter = season === 3, fall = season === 2;
  const wNow = game.weatherNow();
  const rainy = (w: string) => w === 'RAIN' || w === 'STORM';
  const wet = !m.def.indoor && !winter && (rainy(wNow) || (rainy(game.dayWeather.morning) && game.clock.minutes >= 720));
  const blaze = BLAZE[m.id];
  radioCalling = m.id === 'CABIN_YARD' && game.clock.phase() !== 'day' && game.progress.radioDay !== game.clock.day;
  const cam = game.cam;
  // Screen shake (thunder, a train whistle), if the player hasn't turned it off.
  const sk = settings().shake && game.shakeT > game.time ? Math.min(1, game.shakeT - game.time) * 2 : 0;
  const cx = cam.ix + Math.round(Math.sin(game.time * 61) * sk), cy = cam.iy + Math.round(Math.cos(game.time * 53) * sk);
  const time = game.time;
  const phase = game.clock.phase();
  const night = phase === 'night' || phase === 'witching' || (phase === 'dusk' && game.clock.minutes > 1140);
  const x0 = Math.max(0, Math.floor(cx / 16) - 1), x1 = Math.min(m.w - 1, Math.floor((cx + game.w) / 16) + 1);
  const y0 = Math.max(0, Math.floor(cy / 16) - 1), y1 = Math.min(m.h - 1, Math.floor((cy + game.h) / 16) + 3);
  const lights: Light[] = [];
  const shadowsDrawn = new Set<string>();

  // ---- Ground + flat decals ----
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const sx = x * 16 - cx, sy = y * 16 - cy;
      drawGround(g, m, x, y, sx, sy, time);
      drawDetail(g, m, x, y, sx, sy, season);
      if (m.ground(x, y - 1) === T.CLIFF && m.ground(x, y) !== T.CLIFF) g.drawImage(OVER.cliffShadow, sx, sy);
      if (m.def.climbs) {
        const cm = climbMarks(m.def).get(m.idx(x, y));
        if (cm?.k === 'face') g.drawImage(cm.look === 'rope' ? OVER.rope : cm.look === 'ladder' ? OVER.ladder : OVER.roots, sx, sy + (cm.look === 'rope' ? Math.round(Math.sin(time * 1.3 + x) * 0.6) : 0));
        else if (cm?.k === 'top') g.drawImage(cm.look === 'rope' ? OVER.piton : cm.look === 'ladder' ? OVER.ladderTop : OVER.rootsTop, sx, sy);
      }
      if (!m.def.indoor) {
        const gt = m.ground(x, y);
        if (winter && SNOW_GROUND.has(gt)) {
          // Deep snow in the open, drifts at its edges, a dusting on trails.
          const depth = snowDepth(m, x, y);
          const hs = hash2(x, y, 31);
          if (depth > 0.55) g.drawImage(pick(DECAL.snowFull, hs), sx, sy);
          else if (depth > 0.38) {
            let side = 0, best = -1;
            NEIGH.forEach(([, ddx, ddy], k) => { const dd = snowDepth(m, x + ddx, y + ddy); if (dd > best) { best = dd; side = [0, 2, 3, 1][k]; } });
            g.drawImage(pick(DECAL[`snowDrift${side}`], hs), sx, sy);
            g.drawImage(pick(DECAL.snowLight, hs), sx, sy);
          } else g.drawImage(pick(DECAL.snowLight, hs), sx, sy);
        }
        else if (fall && LITTER_GROUND.has(gt) && hash2(x, y, 9) < 0.6) g.drawImage(pick(DECAL.leaves, hash2(x, y, 10)), sx, sy);
        if (wet && gt === T.PATH && hash2(x, y, 13) < 0.13) g.drawImage(pick(DECAL.puddle, hash2(x, y, 14)), sx, sy);
      }
      // Bits of the old C&O spur peeking through the woods (drawn under trees and objects).
      if (railBits) {
        const ri = m.idx(x, y);
        const dir = railBits.route.get(ri);
        if (dir !== undefined) {
          const lk = railBits.links.get(ri) ?? 0;
          const vert = (lk & 5) !== 0, horiz = (lk & 10) !== 0;
          const nBits = (lk & 1) + ((lk >> 1) & 1) + ((lk >> 2) & 1) + ((lk >> 3) & 1);
          const straightV = (x + y) % 2 ? MISC.oldRailV0 : MISC.oldRailV1, straightH = (x + y) % 2 ? MISC.oldRailH0 : MISC.oldRailH1;
          if (railBits.trestle.has(ri)) g.drawImage(vert && !horiz ? MISC.trestleV : MISC.trestleH, sx, sy);
          else if (nBits === 2 && vert && horiz) g.drawImage(MISC[`oldRail${lk & 1 ? 'N' : 'S'}${lk & 2 ? 'E' : 'W'}`], sx, sy); // curve
          else if (nBits >= 3) { g.drawImage(straightH, sx, sy); g.drawImage(straightV, sx, sy); } // junction / crossing
          else g.drawImage(vert || (!horiz && dir === 1) ? straightV : straightH, sx, sy);
        }
      }
      const o = m.obj(x, y);
      if (FLAT.has(o)) {
        const img = objSprite(m, o, x, y, time, night, false);
        if (img) g.drawImage(img, sx, sy);
      }
    }
  }

  // ---- Cryptid clues on the ground: prints and ripples ----
  drawSignsGround(game, g, cx, cy, time);
  // The morning after a Wendigo night: long, narrow frost prints up the porch steps to the door, and no prints going back.
  if (m.id === 'CABIN_YARD' && game.progress.days.frost_porch === game.clock.day && game.clock.minutes < 13 * 60) {
    g.fillStyle = hex(P.FOG);
    g.globalAlpha = 0.75;
    [[28, 22, 3], [28, 21, 9], [28, 20, 3], [28, 19, 9]].forEach(([tx, ty, ox], k) => {
      const bx = tx * 16 + ox - cx, by = ty * 16 + 3 - cy;
      g.fillRect(bx, by, 2, 7); g.fillRect(bx - 1, by, 1, 2); g.fillRect(bx + 2, by, 1, 2);
      if (k % 2) { g.globalAlpha = 0.35; g.fillRect(bx - 3, by + 9, 8, 1); g.globalAlpha = 0.75; }
    });
    g.globalAlpha = 1;
  }
  // Your own prints in snow and mud, fading.
  for (const pr of game.prints) {
    g.globalAlpha = Math.max(0, 0.4 * (1 - pr.t / 7));
    g.fillStyle = hex(game.weatherNow() === 'SNOW' ? P.MIST : P.SHADOW);
    const ox = pr.d === 'left' || pr.d === 'right' ? 0 : 2;
    g.fillRect(Math.round(pr.x - cx - ox - 1), Math.round(pr.y - cy), 2, 1);
    g.fillRect(Math.round(pr.x - cx + ox), Math.round(pr.y - cy + 2), 2, 1);
  }
  g.globalAlpha = 1;
  if (m.id === 'PINE_HOLLOW_TOWN') drawTownPrints(game, g, cx, cy);

  // ---- Charged swing: the whole area it will work, brighter with each step ----
  const p = game.player;
  if (game.charge) {
    const lv = game.charge.level;
    g.globalAlpha = 0.28 + 0.1 * lv + (Math.floor(time * 6) % 2) * 0.08;
    g.fillStyle = hex(lv >= 3 ? P.LANTERN : lv === 2 ? P.FERN : lv === 1 ? P.MIST : P.FOG);
    for (const [ax, ay] of game.chargeTiles()) if (m.inBounds(ax, ay)) g.fillRect(ax * 16 - cx + 1, ay * 16 - cy + 1, 14, 14);
    g.globalAlpha = 1;
  }
  // ---- Facing-tile cursor (when holding a tool or seed) ----
  const st = game.selected;
  if (st && !p.moving && !game.overlays.length) {
    const [fx, fy] = p.facing();
    if (m.inBounds(fx, fy)) {
      const sx = fx * 16 - cx, sy = fy * 16 - cy;
      const blink = Math.floor(time * 3) % 2 === 0;
      g.fillStyle = hex(blink ? P.FOG : P.LANTERN);
      g.globalAlpha = 0.85;
      for (const [ox, oy, w, hh] of [[0, 0, 3, 1], [0, 0, 1, 3], [13, 0, 3, 1], [15, 0, 1, 3], [0, 15, 3, 1], [0, 13, 1, 3], [13, 15, 3, 1], [15, 13, 1, 3]]) {
        g.fillRect(sx + ox, sy + oy, w, hh);
      }
      g.globalAlpha = 1;
    }
  }

  flags.grant = game.progress.has('grant');
  flags.station = game.progress.flags.has('proj_station');
  flags.mine = game.progress.flags.has('mine_open');
  flags.neon = game.progress.flags.has('proj_neon');
  flags.chapel = game.progress.flags.has('proj_chapel');
  flags.gift = game.progress.has('giftshop');

  // ---- Quest tracks / pages (flat decals) ----
  for (const { spec, tracks } of game.progress.tracksOn(m.id)) {
    const found = game.progress.quests[spec.quest].found;
    tracks.forEach((t, k) => {
      if (t.x < x0 || t.x > x1 || t.y < y0 || t.y > y1) return;
      if ((t.kind === 'page' || t.kind === 'book') && found.includes(k)) return;
      const img = t.kind === 'paw' ? MISC.paw : t.kind === 'boot' ? MISC.boot : t.kind === 'page' ? MISC.page : MISC.sketchbook;
      const bob = t.kind === 'page' || t.kind === 'book' ? Math.round(Math.sin(time * 3 + k)) : 0;
      g.drawImage(img, t.x * 16 - cx, t.y * 16 - cy + bob);
    });
  }

  // The kids' boot prints, heading off toward the sawmill.
  for (const t of rescueTracks(game)) {
    if (t.x < x0 || t.x > x1 || t.y < y0 || t.y > y1) continue;
    g.drawImage(MISC.boot, t.x * 16 - cx, t.y * 16 - cy);
  }

  // ---- Torn Vance journal pages (fluttering) ----
  for (const pg of game.journalPagesOn(m.id)) {
    if (pg.x < x0 || pg.x > x1 || pg.y < y0 || pg.y > y1) continue;
    const flutter = Math.round(Math.sin(time * 4 + pg.id) * 1.5);
    g.drawImage(MISC.page, pg.x * 16 - cx + flutter, pg.y * 16 - cy - 2 + Math.round(Math.sin(time * 2 + pg.id)));
    if (Math.floor(time * 2 + pg.id) % 3 === 0) { g.fillStyle = hex(P.LANTERN); g.fillRect(pg.x * 16 + 12 - cx, pg.y * 16 + 1 - cy, 1, 1); }
  }

  // ---- Y-sorted world ----
  const list: Drawable[] = [];
  const festival = m.id === 'PINE_HOLLOW_TOWN' && game.isFestival();
  for (let y = y0; y <= Math.min(m.h - 1, y1 + 2); y++) {
    for (let x = x0; x <= x1; x++) {
      const i = m.idx(x, y);
      const o = m.objects[i];
      if (o !== O.NONE && o !== O.BLOCK && !FLAT.has(o)) {
        const shakeUntil = m.shake.get(i) ?? 0;
        const shaking = shakeUntil > time;
        const base = objSprite(m, o, x, y, time, night, shaking);
        const img = base && winter && SNOWCAP.has(o) ? snowy(base) : base && fall && AUTUMN.has(o) ? autumn(base, hash2(x, y, 41)) : base;
        if (img) {
          const fw = objProps(o).fw ?? 1;
          let dx = x * 16 + Math.floor((fw * 16 - img.width) / 2) - cx;
          const dy = (y + 1) * 16 - img.height - cy - (o === O.CHIMES ? 11 : 0);
          if (shaking && o !== O.TALLGRASS) dx += Math.round(Math.sin(time * 70));
          let extra: Canv | null = null;
          let ex = 0, ey = 0, es = 16;
          if (o === O.CASE) {
            const cid = m.def.meta?.get(i);
            if (cid === 'sheepsquatch' && game.progress.flags.has('carving')) { extra = carvingSprite(); ex = dx + 2; ey = dy + 4; es = 12; }
            else if (cid && game.progress.donated.has(cid)) { extra = cryptidFrame(cid, 'normal', Math.floor(time * 2 + x)); ex = dx + 2; ey = dy + 4; es = 12; }
          } else if (o === O.TABLE && m.id === 'CABIN_INTERIOR') {
            extra = MISC.vanceBook; ex = dx + 2; ey = dy - 1; es = 12;
          } else if (o === O.PEDESTAL) {
            const item = game.progress.displays[`${m.id}:${i}`];
            if (item) {
              const c = CRYPTIDS.find((cc) => cc.drop.id === item);
              extra = c ? cryptidFrame(c.id, 'normal', Math.floor(time * 2.4)) : ICON[item] ?? null;
              ex = dx + 2; ey = dy + 1; es = 12;
            }
          }
          const ext = extra;
          // Paint blazes on trailside trees.
          const bl = blaze !== undefined && BLAZE_TREES.has(o) && hash2(x, y, 21) < 0.3
            && NEIGH.some(([, ddx, ddy]) => m.ground(x + ddx, y + ddy) === T.PATH) ? blaze : -1;
          const bx = x * 16 + 7 - cx, by = (y + 1) * 16 - 11 - cy;
          list.push({ y: (y + 1) * 16, fn: () => {
            g.drawImage(img, dx, dy);
            if (ext) g.drawImage(ext, ex, ey, es, es);
            if (bl >= 0) { g.fillStyle = hex(P.VOID); g.fillRect(bx - 1, by - 1, 4, 5); g.fillStyle = hex(bl); g.fillRect(bx, by, 2, 3); }
          } });
        }
        if (o === O.LAMP && night) lights.push({ x: x * 16 + 8 - cx, y: y * 16 - 10 - cy, r: 46, flicker: true });
        if (o === O.GAZEBO && night) for (const lx of [6, 24, 42]) lights.push({ x: x * 16 + lx - cx, y: (y + 1) * 16 - 30 - cy, r: 22, flicker: true });
        if (o === O.LAMP_HOUSE && night && flags.mine) lights.push({ x: x * 16 + 9 - cx, y: (y + 1) * 16 - 15 - cy, r: 13 });
        if (o === O.PYLON && night) lights.push({ x: x * 16 + 8 - cx, y: y * 16 - 12 - cy, r: 30, flicker: true });
        if (o === O.LIGHTHOUSE && night) lights.push({ x: x * 16 + 24 - cx, y: (y + 1) * 16 - 72 - cy, r: 60 + Math.round(Math.sin(time * 1.3) * 14) });
        if (o === O.TOTEM || o === O.CHIME || o === O.ROD || o === O.PYLON) {
          const c = game.summonAt(o);
          if (c && !shadowsDrawn.has(c.id)) {
            shadowsDrawn.add(c.id);
            const sil = cryptidSilhouette(c.id, P.VOID, true);
            const flick = 0.55 + Math.sin(time * 5) * 0.25;
            list.push({ y: (y + 1) * 16 - 0.5, fn: () => { g.globalAlpha = flick; g.drawImage(sil, (x + 1) * 16 - 4 - cx, (y + 1) * 16 - 24 - cy); g.globalAlpha = 1; } });
          }
        }
        const dl = o >= O.FIRE_PIT && o <= O.MANNEQUIN ? decoLight(game, o, x, y, cx, cy, night) : null;
        if (dl) lights.push(dl);
        if (o === O.FIREPLACE) lights.push({ x: x * 16 + 16 - cx, y: y * 16 + 4 - cy, r: 68, flicker: true });
      }
      const fi = m.forage.get(i);
      if (fi) {
        const icon = ICON[fi];
        const bob = Math.round(Math.sin(time * 3 + x + y) * 1);
        list.push({
          y: (y + 1) * 16 - 2,
          fn: () => {
            g.globalAlpha = 0.45;
            g.fillStyle = hex(P.SHADOW);
            g.fillRect(x * 16 + 4 - cx, y * 16 + 13 - cy, 8, 2);
            g.globalAlpha = 1;
            if (icon) g.drawImage(icon, x * 16 - cx, y * 16 - 2 + bob - cy);
          },
        });
      }
    }
  }
  // Crops
  m.plots.forEach((plot) => {
    const pd = { x: plot.x ?? -99, y: plot.y ?? -99 };
    if (pd.x < x0 || pd.x > x1 || pd.y < y0 || pd.y > y1) return;
    if (!plot.crop) return;
    const crop = CROP_BY_ID[plot.crop];
    const stage = plot.days >= crop.days ? 3 : plot.days === 0 ? 0 : plot.days / crop.days < 0.5 ? 1 : 2;
    const img = CROP[crop.id][stage];
    const sway = stage === 3 && Math.floor(time * 1.5 + pd.x) % 4 === 0 ? 1 : 0;
    list.push({ y: (pd.y + 1) * 16 - 1, fn: () => g.drawImage(img, pd.x * 16 - cx + sway, pd.y * 16 - 3 - cy) });
  });
  // Items set down from the bag, lying on the ground until you pick them up.
  for (const d of dropsOn(game, m.id)) {
    if (d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) continue;
    const icon = ICON[d.id];
    if (!icon) continue;
    const bob = Math.round(Math.sin(time * 2.5 + d.x * 1.3 + d.y) * 1);
    list.push({
      y: (d.y + 1) * 16 - 1,
      fn: () => {
        g.globalAlpha = 0.4; g.fillStyle = hex(P.SHADOW);
        g.fillRect(d.x * 16 + 4 - cx, d.y * 16 + 13 - cy, 8, 2); g.globalAlpha = 1;
        g.drawImage(icon, d.x * 16 - cx, d.y * 16 - 1 + bob - cy);
        // A slow twinkle, so a pile does not vanish into a busy tile.
        if (Math.floor(time * 1.5 + d.x + d.y) % 4 === 0) { g.fillStyle = hex(P.LANTERN); g.fillRect(d.x * 16 + 12 - cx, d.y * 16 + 1 + bob - cy, 1, 1); }
      },
    });
  }
  // Structures
  for (const s of m.def.structures) {
    const artKey = s.kind === 'house' ? `house${s.variant ?? (s.x + s.y) % 3}`
      : s.kind === 'station' ? `station${flags.station ? 1 : 0}`
        : (s.kind === 'diner' || s.kind === 'store') && flags.grant ? `${s.kind}2` // County Grant money: fresh paint
          : s.kind === 'church' && flags.chapel ? 'churchRoof' // Restoration Ledger P5
            : s.kind;
    const art = TOWN_ART[artKey];
    let img: Canv;
    let layers: Canv[] = [];
    if (art) {
      img = night ? art.night : art.day;
      if (night) {
        const groups = litGroups(game, s, m.def.portals.find((p) => p.x === s.door.x && p.y === s.door.y)?.to);
        layers = groups.map((k) => art.layers[k]).filter((c) => !!c);
        for (const k of ['lamp', ...groups]) for (const [wx, wy] of art.lights[k] ?? []) lights.push({ x: s.x * 16 + wx - cx, y: (s.y + s.h) * 16 - img.height + wy - cy, r: k === 'lamp' ? 11 : 13 });
      }
    } else {
      const frames = s.kind === 'mine' ? (flags.mine ? STRUCT.mineOpen : m.id === 'PINE_HOLLOW_TOWN' ? STRUCT.mineBoarded : STRUCT.mine) : STRUCT[artKey] ?? STRUCT[s.kind];
      img = s.kind === 'tower' ? frames[Math.floor(time * 1.2) % 2] : frames[night && frames.length > 1 ? 1 : 0];
      if (night) for (const [wx, wy] of s.windows) lights.push({ x: s.x * 16 + wx - cx, y: s.y * 16 + wy - cy, r: s.kind === 'tower' ? 18 : 26 });
    }
    const dx = s.x * 16 - cx, dy = (s.y + s.h) * 16 - img.height - cy;
    if (dx > game.w || dy > game.h || dx + img.width < 0 || dy + img.height < 0) continue;
    const simg = winter && !m.def.indoor ? snowy(img) : img;
    const quilt = s.kind === 'shed' ? PROP.barnquilt[0] : null;
    const over = layers;
    list.push({ y: (s.y + s.h) * 16, fn: () => { g.drawImage(simg, dx, dy); for (const l of over) g.drawImage(l, dx, dy); if (quilt) g.drawImage(quilt, dx + Math.floor(simg.width / 2) - 6, dy + QUILT_Y); } });
  }
  // Candlelit Christmas trees, Fall 22 through Old Christmas.
  const cday = ((game.clock.day - 1) % 28) + 1, cseason = Math.floor((game.clock.day - 1) / 28) % 4;
  if (candleSeason(cseason, cday)) for (const [tx, ty] of CANDLE_TREES[m.id] ?? []) {
    const img = PROP.candletree[Math.floor(time * 3 + tx) % 2];
    const dx = tx * 16 - cx, dy = (ty + 1) * 16 - 32 - cy;
    list.push({ y: (ty + 1) * 16 - 0.5, fn: () => g.drawImage(img, dx, dy) });
    if (night || m.def.indoor) lights.push({ x: tx * 16 + 8 - cx, y: ty * 16 - cy, r: 30, flicker: true });
  }
  // A town gathering's stall (kettle, skillets, griddle, lanterns).
  const tev = m.id === 'PINE_HOLLOW_TOWN' ? eventNow(game) : null;
  if (tev) {
    const [ex, ey] = eventSpot(game, tev);
    const burnt = tev.id === 'fasnacht' && game.progress.days.fasnacht_burn === game.clock.day;
    const img = PROP[`ev_${burnt ? 'fasnacht_burnt' : tev.id}`][Math.floor(time * 3) % 2];
    const dx = ex * 16 - 8 - cx, dy = (ey + 1) * 16 - 32 - cy;
    list.push({ y: (ey + 1) * 16 - 0.5, fn: () => g.drawImage(img, dx, dy) });
    if (night || tev.id === 'old_christmas' || burnt) lights.push({ x: ex * 16 + 8 - cx, y: ey * 16 - cy, r: tev.id === 'old_christmas' || burnt ? 60 : tev.id === 'st_martin' ? 50 : 36, flicker: true });
  }
  // Your companion
  const pet = game.progress.pet, comp = game.companion;
  if (pet && comp.map === m.id) {
    const sleeping = comp.mode === 'sleep';
    const flying = pet.kind === 'raven' && comp.moving && !sleeping;
    const step = Math.floor(time * 7) % 2;
    const pose = sleeping ? 'sleep' : flying ? (step ? 'fly0' : 'fly1') : comp.moving ? (step ? 'walk1' : 'walk0') : 'sit';
    const lift = flying ? 7 : comp.perched ? 9 : 0;
    const img = petFrame(pet.kind, pose, comp.right);
    const px = Math.round(comp.x) - cx, py = Math.round(comp.y) - cy;
    list.push({ y: comp.y + 16.2 + (comp.perched ? 2 : 0), fn: () => {
      g.globalAlpha = 0.3; g.fillStyle = hex(P.VOID); g.fillRect(px + 4, py + 14, 8, 2); g.globalAlpha = 1;
      if (pose === 'sit' || pose === 'sleep') drawBreathing(g, img, px, py - lift, time, 0.2, sleeping); else g.drawImage(img, px, py - lift);
      if (sleeping) drawZzz(g, px + 10, py + 2, time);
      const e = comp.emote;
      if (e) {
        const ey = py - lift - 8 - Math.round((1.6 - Math.min(1.6, e.t)) * 3);
        if (e.kind === 'heart') g.drawImage(heartIcon(), px + 5, ey);
        else {
          g.fillStyle = hex(P.FOG); g.fillRect(px + 4, ey - 1, 9, 8); g.fillStyle = hex(P.VOID); g.fillRect(px + 7, ey + 7, 2, 1);
          if (e.kind === 'bark') { g.fillStyle = hex(P.RED); g.fillRect(px + 8, ey, 1, 4); g.fillRect(px + 8, ey + 5, 1, 1);
            const [bx, by] = comp.barkDir; g.fillStyle = hex(P.RUST); g.fillRect(px + 8 + bx * 3, ey + 2 + by * 2, 1, 1); g.fillRect(px + 8 + bx * 2, ey + 2 + by, 1, 1); }
          else { g.fillStyle = hex(P.TWILIGHT); g.fillRect(px + 6, ey + 1, 1, 4); g.fillRect(px + 6, ey + 1, 3, 1); g.fillRect(px + 8, ey + 1, 1, 3); g.fillRect(px + 5, ey + 4, 2, 2); g.fillRect(px + 7, ey + 3, 2, 2); }
        }
      }
    } });
  }
  // Townsfolk
  for (const npc of game.townsfolk.on(m.id)) {
    const nx = Math.round(npc.x) - 4 - cx, ny = Math.round(npc.y) - 7 - cy;
    if (nx < -30 || ny < -30 || nx > game.w + 30 || ny > game.h + 30) continue;
    if (npc.inBed) {
      const bx = npc.tx * 16 - cx, by = (npc.ty - 1) * 16 - cy;
      if (npc.def.kind === 'dog') {
        const dimg = PROP.dog[Math.floor(time * 0.7) % 2];
        list.push({ y: (npc.ty + 1) * 16 - 1, fn: () => { g.drawImage(dimg, bx, by + 16); drawZzz(g, bx + 4, by + 14, time); } });
        continue;
      }
      // Tucked in: just the head on the pillow, quilt pulled up to the chin.
      const head = personFrame(npc.def.body, choirLook(game, npc.def.id, eventLook(game, npc.def.id, npc.def.look)), 'down', 0, 'walk');
      const bed = OBJ.bed[0];
      list.push({ y: (npc.ty + 1) * 16 + 0.5, fn: () => {
        g.drawImage(head, 5, 0, 14, 12, bx + 1, by + 1, 14, 12);
        g.drawImage(bed, 0, 11, 16, 10, bx, by + 11, 16, 10);
        drawZzz(g, bx + 10, by, time);
      } });
      continue;
    }
    if (npc.def.kind === 'dog') {
      const left = npc.dir === 'left';
      const f = (npc.moving ? Math.floor(time * 8) : Math.floor(time * 2)) % 2;
      const img = left ? (f ? MISC.busterL1 : MISC.busterL) : f ? MISC.busterR1 : MISC.busterR;
      list.push({ y: npc.y + 16.4, fn: () => g.drawImage(img, Math.round(npc.x) - 2 - cx, Math.round(npc.y) + 2 - cy) });
      continue;
    }
    // Event costumes first, else the Hollow Choir's clothes and marks (Valley Resonance).
    const ev = eventLook(game, npc.def.id, npc.def.look);
    const img = ev !== npc.def.look ? personFrame(npc.def.body, ev, npc.dir, npc.frame, 'walk') : npcSprite(game, npc.def.id, personFrame(npc.def.body, choirLook(game, npc.def.id, ev), npc.dir, npc.frame, 'walk'), npc.dir);
    const fishing = npc.stop?.tag === 'fishing' && npc.map === npc.stop.map && !npc.moving;
    list.push({
      y: npc.y + 16.4,
      fn: () => {
        g.globalAlpha = 0.35; g.fillStyle = hex(P.VOID); g.fillRect(nx + 7, ny + 21, 10, 2); g.globalAlpha = 1;
        g.drawImage(img, nx, ny);
        if (fishing) {
          // A line out over the pond, bobber riding the ripples.
          const pen = new Pen(g);
          const bob = Math.round(Math.sin(time * 2.2 + nx) * 1);
          pen.line(nx + 17, ny + 13, nx + 22, ny + 2, P.RUST);
          pen.line(nx + 22, ny + 2, nx + 20, ny + 30 + bob, P.MIST);
          pen.px(nx + 20, ny + 30 + bob, P.RED); pen.px(nx + 20, ny + 31 + bob, P.FOG);
        }
        if (npc.talkT > 0) { g.fillStyle = hex(P.LANTERN); g.fillRect(nx + 11, ny - 3, 2, 2); }
      },
    });
  }
  // Festival stalls in the park (going up over three days after Ida's letter), lit with lanterns on festival nights.
  const prep = m.id === 'PINE_HOLLOW_TOWN' ? game.prepStage() : -1;
  if (prep >= 0) {
    for (const [sx, sy, kind] of FESTIVAL_STALLS) {
      const img = PROP[`stall_${kind}`][prep];
      list.push({ y: (sy + 1) * 16, fn: () => g.drawImage(img, sx * 16 - cx, (sy + 1) * 16 - 32 - cy) });
      if (festival) lights.push({ x: sx * 16 + 8 - cx, y: sy * 16 - 10 - cy, r: 22, flicker: true });
    }
  }
  // A letter waiting: an envelope bobs over the cabin mailbox.
  if (m.id === 'CABIN_YARD' && game.hasMail()) {
    const bob = Math.round(Math.sin(time * 3) * 1.5);
    const ex2 = 34 * 16 + 4 - cx, ey2 = 22 * 16 - 20 + bob - cy;
    list.push({ y: 23 * 16 + 1, fn: () => { g.fillStyle = hex(P.VOID); g.fillRect(ex2 - 1, ey2 - 1, 10, 8); g.fillStyle = hex(P.FOG); g.fillRect(ex2, ey2, 8, 6); g.fillStyle = hex(P.RUST); g.fillRect(ex2 + 1, ey2 + 1, 1, 1); g.fillRect(ex2 + 2, ey2 + 2, 4, 1); g.fillRect(ex2 + 6, ey2 + 1, 1, 1); } });
  }
  if (festival) {
    const [bx, by] = FESTIVAL_SPOTS.bonfire;
    const fire = Math.floor(time * 6) % 2 ? MISC.bonfire1 : MISC.bonfire0;
    list.push({ y: (by + 1) * 16, fn: () => g.drawImage(fire, bx * 16 - 2 - cx, (by + 1) * 16 - 24 - cy) });
    lights.push({ x: bx * 16 + 8 - cx, y: by * 16 - cy, r: 80, flicker: true });
    if (Math.random() < 0.3) game.particles.sparkle(bx * 16 + 8, by * 16 - 4, Math.random() < 0.5 ? P.AMBER : P.LANTERN);
  }
  if (m.id === 'PINE_HOLLOW_TOWN') {
    for (const [who, wagon] of [['ezri', MISC.wagonEzri], ['pike', MISC.wagonPike]] as const) {
      const npc = game.townsfolk.npcs.find((n) => n.def.id === who && n.map === m.id);
      if (!npc) continue;
      const [wx, wy] = FESTIVAL_SPOTS[who];
      list.push({ y: (wy - 1) * 16, fn: () => g.drawImage(wagon, wx * 16 - 12 - cx, (wy - 1) * 16 - 36 + 8 - cy) });
      lights.push({ x: wx * 16 + 8 - cx, y: (wy - 1) * 16 - cy, r: 30, flicker: true });
    }
  }
  // Artie waits on his handcar at any working stop (in town he's at the station himself).
  const stop = STOPS.get(m.id);
  if (stop && m.id !== 'PINE_HOLLOW_TOWN' && game.stopActive(m.id)) {
    const bdef = NPCS_BY_ID.barnaby;
    if (bdef) {
      const img = personFrame(bdef.body, bdef.look, 'down', 0, 'walk');
      const bx = stop.car.x * 16 - 4 - cx, by = stop.car.y * 16 - 12 - cy;
      list.push({ y: (stop.car.y + 1) * 16 + 0.2, fn: () => g.drawImage(img, bx, by) });
    }
  }
  // Deer
  for (const d of game.wildlife.deer) {
    const img = MISC[deerKey(d.buck, d.left, d.state === 'graze', d.frame)];
    const dx = Math.round(d.x) - 4 - cx, dy = Math.round(d.y) + 16 - img.height - cy;
    if (dx < -30 || dy < -30 || dx > game.w + 30 || dy > game.h + 30) continue;
    list.push({ y: d.y + 16.3, fn: () => { g.globalAlpha = 0.35; g.fillStyle = hex(P.VOID); g.fillRect(dx + 6, dy + img.height - 2, 12, 2); g.globalAlpha = 1; if (d.state === 'flee' || d.state === 'walk') g.drawImage(img, dx, dy); else drawBreathing(g, img, dx, dy, time, d.x * 0.01, d.state === 'graze'); } });
  }
  // Player
  const px = Math.round(p.x) - 4 - cx, py = Math.round(p.y) - 7 - cy;
  list.push({
    y: p.y + 16.5,
    fn: () => {
      g.globalAlpha = 0.4;
      g.fillStyle = hex(P.VOID);
      g.fillRect(px + 7, py + 21, 10, 2);
      g.fillRect(px + 8, py + 23, 8, 1);
      g.globalAlpha = 1;
      const act = p.action;
      const pose = act ? 'act' : 'walk';
      const img = playerFrame(game.look, p.dir, act ? 0 : p.frame, pose);
      const af = p.actionFrame;
      const [hx, hy] = handPivot(p.dir);
      const behind = act && (p.dir === 'up' || (af === 0 && act.tool !== 'can'));
      if (act && behind) drawTool(g, act.tool, p.dir, af, px + hx, py + hy);
      // Rowing the skiff on open water (Tidewater): the boat under you, oars out.
      const row = rowing(game);
      if (row) g.drawImage(row, px, py + 4);
      g.drawImage(game.wetT > 0 ? wetBoots(img) : img, px, py - p.lift);
      if (row) g.drawImage(row, 0, 15, 24, 9, px, py + 19, 24, 9);
      if (act && !behind) drawTool(g, act.tool, p.dir, af, px + hx, py + hy);
      // Tall grass hides the boots (Pokémon-style)
      const ftx = Math.floor((p.x + 8) / 16), fty = Math.floor((p.y + 8) / 16);
      if (m.obj(ftx, fty) === O.TALLGRASS) {
        const grass = OBJ.tallgrass[Math.floor(time * 16) % 2];
        g.drawImage(grass, 0, 10, 16, 6, ftx * 16 - cx, fty * 16 + 10 - cy, 16, 6);
      }
    },
  });

  for (const sg of game.sightings.signs) {
    if (sg.kind !== 'rustle' && sg.kind !== 'tracks') continue;
    const k = sg.live ? 1 : Math.max(0, sg.fade);
    const bx = sg.x * 16 - cx, by = sg.y * 16 - cy;
    list.push({ y: (sg.y + 1) * 16 + 0.3, fn: () => drawRustle(g, bx, by, time + sg.seed, k) });
  }
  // A mastered cryptid dropping by the homestead.
  const visitor = visitorHere(game);
  if (visitor) {
    const [vx, vy] = visitorPos(game, visitor);
    const spr = cryptidFrame(visitor.id, 'normal', Math.floor(time * 2.4));
    const lift = visitor.lift ?? 0;
    const flip = visitor.id === 'nightcrawler' && (time * 0.12) % 2 > 1;
    list.push({ y: (vy + 1) * 16 + (visitor.id === 'mothman' ? 64 : 0.6), fn: () => {
      const sx = vx * 16 - cx - 4, sy = vy * 16 - cy - 8 - lift;
      g.globalAlpha = 0.3; g.fillStyle = hex(P.VOID); g.fillRect(sx + 6, sy + 22, 12, 2); g.globalAlpha = 1;
      if (flip) { g.save(); g.translate(sx + 24, sy); g.scale(-1, 1); g.drawImage(spr, 0, 0); g.restore(); } else g.drawImage(spr, sx, sy);
    } });
  }
  // Today's traveler on the station platform.
  const tp = m.id === 'PINE_HOLLOW_TOWN' ? travelerPos(game) : null;
  const tl = tp ? travelerLook(game) : null;
  if (tp && tl) {
    const body = bodyFor({ name: '', facial: 'none', ...tl.appearance });
    const fr = tp.walking ? Math.floor(time * 6) % 3 : 0;
    const spr = personFrame(body, tl.look, tp.dir, fr, 'walk');
    list.push({ y: (tp.y + 1) * 16, fn: () => {
      const sx = Math.round(tp.x * 16 - cx - 4), sy = Math.round(tp.y * 16 - cy - 8);
      g.globalAlpha = 0.4; g.fillStyle = hex(P.VOID); g.fillRect(sx + 7, sy + 21, 10, 2); g.globalAlpha = 1;
      g.drawImage(spr, sx, sy);
    } });
  }
  mineDrawables(game, g, cx, cy, time, list);
  for (const hd of henDrawables(game, time, cx, cy)) list.push({ y: hd.y, fn: () => hd.fn(g) });
  for (const sd of shoreDrawables(game, time, cx, cy)) list.push({ y: sd.y, fn: () => sd.fn(g) });
  for (const ad of alpineDrawables(game, time, cx, cy)) list.push({ y: ad.y, fn: () => ad.fn(g) });
  for (const fd of farmDrawables(game, time, cx, cy)) list.push({ y: fd.y, fn: () => fd.fn(g) });
  for (const rd of choirDrawables(game, time, cx, cy, lights)) list.push({ y: rd.y, fn: () => rd.fn(g) });
  const eaves = eaveLights(game, time, cx, cy);
  if (eaves) { list.push({ y: eaves.y, fn: () => eaves.fn(g) }); lights.push(...eaveLightSources(game, cx, cy)); }
  list.sort((a, b) => a.y - b.y);
  for (const d of list) d.fn();
  if (m.id === 'PINE_HOLLOW_TOWN') { drawTownWires(game, g, cx, cy, time); drawTownSeason(game, g, cx, cy, time); }

  const view: View = { x0, x1, y0, y1, cx, cy, season, time };
  drawAmbient(game, g, view);
  drawLiving(game, g, view);
  game.particles.draw(g, cx, cy);
  drawCameo(game, g, cx, cy);
  if (festival || prep >= 0 || tev) {
    const S = TOWN_SQUARE;
    for (const yy of [S.y, S.y + S.h - 1]) for (let xx = S.x; xx < S.x + S.w; xx++) g.drawImage(MISC.bunting, xx * 16 - cx, yy * 16 - 14 - cy);
  }

  // A hawk's shadow sweeping across the yard.
  if (game.hawk && m.id === 'CABIN_YARD') {
    const h = game.hawk, hx = h.x + h.t * 70, hy = h.y + h.t * 18;
    const flap = Math.sin(h.t * 5) > 0 ? 1 : 0;
    g.globalAlpha = 0.22 * Math.min(1, h.t, 6 - h.t);
    g.fillStyle = hex(P.VOID);
    g.fillRect(Math.round(hx) - 2, Math.round(hy) - 1, 5, 3);
    g.fillRect(Math.round(hx) - 9, Math.round(hy) - flap, 7, 2); g.fillRect(Math.round(hx) + 3, Math.round(hy) - flap, 7, 2);
    g.fillRect(Math.round(hx) - 1, Math.round(hy) + 2, 3, 3);
    g.globalAlpha = 1;
  }

  // ---- Weather tint (outdoors) ----
  const wthr = game.weatherNow();
  const outdoors = !m.def.indoor;
  if (outdoors) game.weatherFx.drawTint(g, game.w, game.h, wthr);

  // ---- The Deep Seam: its own darkness instead of the day/night tint ----
  if (isMineMap(m.id)) { drawMineOverlay(game, g, cx, cy, time); drawMineHud(game, g); return; }
  if (m.id === 'LAMP_HOUSE') { drawLampHouseTint(game, g, time); return; }
  // ---- Lighting ----
  const ph = game.clock.phase();
  if (ph !== 'day') {
    const lr = (m.def.indoor ? 30 : ph === 'dusk' ? 34 : ph === 'witching' ? 40 : 50) + (m.def.indoor ? 0 : game.lanternBonus());
    lights.push({ x: px + 12, y: py + 12, r: lr, flicker: true });
  }
  if (game.wisp && m.id === 'CRANBERRY_BOG_AND_SPRINGS') lights.push({ x: game.wisp.x + 8 - cx, y: game.wisp.y + 4 - cy, r: 10, flicker: true });
  if (game.ghost.on) lights.push({ x: game.ghost.x * 16 + 8 - cx, y: game.ghost.y * 16 + 4 - cy, r: 16, flicker: true });
  game.lighting.render(g, game.w, game.h, game.clock.minutes, m.def.indoor, lights, time);
  if (m.id === 'PINE_HOLLOW_TOWN' && night) drawTownShadows(game, g, cx, cy, time);
  drawChoirGlow(game, g, cx, cy, time);
  drawFireflies(game, g, view);
  drawLivingTop(game, g, view);
  drawSignsGlow(game, g, cx, cy, time);
  drawStalkerEyes(game, g, cx, cy, time);
  if (visitor && ph !== 'day') {
    // Their eyes catch the light after dark.
    const [vx, vy] = visitorPos(game, visitor);
    g.drawImage(eyesOf(visitor.id, Math.floor(time * 2) % 2), vx * 16 - cx - 4, vy * 16 - cy - 8 - (visitor.lift ?? 0));
  }
  // Tidewater's sea fog: a white wall past a few tiles (the foghorn and lamp push it back).
  if (outdoors) tideFog(game, g, px + 12, py + 12, time);
  if (outdoors) {
    game.weatherFx.drawParticles(g, game.w, game.h, wthr, time, cx, cy);
    game.weatherFx.drawFlash(g, game.w, game.h);
  } else if (!isMineMap(m.id)) {
    // Indoors: rain on the panes and soft lightning at the windows.
    game.weatherFx.drawIndoor(g, game.w, game.h, wthr, time);
  }
}

/** Floating Zs over a sleeper. */
function drawZzz(g: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  for (let k = 0; k < 2; k++) {
    const t = (time * 0.5 + k * 0.5) % 1;
    const zx = Math.round(x + t * 6 + k * 2), zy = Math.round(y - t * 10);
    g.globalAlpha = 1 - t;
    g.fillStyle = hex(P.FOG);
    g.fillRect(zx, zy, 3, 1); g.fillRect(zx + 1, zy + 1, 1, 1); g.fillRect(zx, zy + 2, 3, 1);
  }
  g.globalAlpha = 1;
}

/** Which window groups of a town building are lit tonight: only where somebody is home and awake. */
function litGroups(game: Game, s: Structure, home: MapId | undefined): string[] {
  const tf = game.townsfolk;
  const late = game.clock.minutes >= 19 * 60 + 30;
  switch (s.kind) {
    case 'house': return home && tf.awakeIn(home) ? (late ? ['main', 'attic'] : ['main']) : [];
    // The EAT sign only glows once the town has paid to rewire it (Restoration Ledger P1).
    case 'diner': return [...(tf.awakeIn('DINER_INT') ? ['main'] : []), ...(flags.neon && game.clock.phase() !== 'day' ? ['sign'] : [])];
    case 'store': return [...(tf.awakeIn('STORE_INT') ? ['main'] : []), ...(tf.awakeIn('STORE_LOFT') ? ['attic'] : [])];
    case 'museum': return tf.awakeIn('MUSEUM_INT') ? ['main', 'upper'] : [];
    case 'station': return flags.station && game.clock.minutes < 24 * 60 ? ['main'] : [];
    // Nobody preaches here now, but somebody still keeps a candle in the window.
    case 'church': return ['main'];
    default: return [];
  }
}

/* ------------------------------------------------------------------ */
/* Cryptid clues                                                       */
/* ------------------------------------------------------------------ */

function drawSignsGround(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  for (const sg of game.sightings.signs) {
    const k = sg.live ? 1 : Math.max(0, sg.fade);
    if (sg.kind === 'tracks') {
      g.globalAlpha = 0.85 * k;
      for (const [px, py] of sg.prints) g.drawImage(MISC.paw, px * 16 - cx, py * 16 - cy);
      g.globalAlpha = 1;
    } else if (sg.kind === 'ripple') {
      const bx = sg.x * 16 + 8 - cx, by = sg.y * 16 + 9 - cy;
      for (let ring = 0; ring < 2; ring++) {
        const t = (time * 0.7 + sg.seed + ring * 0.5) % 1;
        const r = 2 + t * 7;
        g.globalAlpha = (1 - t) * 0.9 * k;
        g.fillStyle = hex(P.FOG);
        for (let a = 0; a < 14; a++) { const ang = (a / 14) * Math.PI * 2; g.fillRect(Math.round(bx + Math.cos(ang) * r), Math.round(by + Math.sin(ang) * r * 0.5), 1, 1); }
      }
      // A dark shape just under the surface.
      g.globalAlpha = 0.35 * k; g.fillStyle = hex(P.SHADOW);
      g.fillRect(Math.round(bx - 5 + Math.sin(time + sg.seed) * 2), by - 1, 10, 3);
      g.globalAlpha = 1;
    }
  }
}

/** Something heavy moving in the cover. */
function drawRustle(g: CanvasRenderingContext2D, bx: number, by: number, t: number, k: number): void {
  const shake = Math.sin(t * 18) * (Math.sin(t * 1.3) > 0.2 ? 2 : 0.5);
  g.globalAlpha = k;
  for (const [ox, oy, c] of [[3, 6, P.FERN], [7, 3, P.MOSS], [11, 6, P.FERN], [5, 10, P.MOSS], [10, 10, P.FOREST], [8, 7, P.FERN]] as Array<[number, number, number]>) {
    g.fillStyle = hex(c);
    g.fillRect(Math.round(bx + ox + shake * (oy < 8 ? 1 : 0.5)), Math.round(by + oy), 1, 4);
  }
  g.globalAlpha = 1;
}

/** Eyes in the brush shine through the dark; Wisp-Light Oil makes every clue glow. */
/** Just the red and lantern-yellow pixels of a cryptid frame (its eyes), to draw over the night tint. */
const eyeCache = new Map<string, HTMLCanvasElement>();
function eyesOf(id: string, f: number): HTMLCanvasElement {
  const key = `${id}:${f}`;
  const hit = eyeCache.get(key);
  if (hit) return hit;
  const src = cryptidFrame(id, 'normal', f);
  const { c, g: cg } = makeCanvas(src.width, src.height);
  cg.drawImage(src, 0, 0);
  const img = cg.getImageData(0, 0, c.width, c.height);
  const [rr, rg, rb] = rgbOf(P.RED), [lr, lg, lb] = rgbOf(P.LANTERN);
  for (let k = 0; k < img.data.length; k += 4) {
    const r = img.data[k], gg = img.data[k + 1], b = img.data[k + 2];
    const eye = (r === rr && gg === rg && b === rb) || (r === lr && gg === lg && b === lb);
    if (!eye) img.data[k + 3] = 0;
  }
  cg.putImageData(img, 0, 0);
  eyeCache.set(key, c);
  return c;
}

/** Something keeping pace at the edge of your lantern. */
function drawStalkerEyes(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  // A wisp over the Glades: violet, slow, never stops, never stays. Not a clue.
  const ws = game.wisp;
  if (ws && game.cur.id === 'CRANBERRY_BOG_AND_SPRINGS') {
    const a = Math.min(1, ws.t / 2, (14 - ws.t) / 2) * (0.75 + Math.sin(time * 9) * 0.25);
    const wx = Math.round(ws.x + 8 - cx), wy = Math.round(ws.y + 4 - cy);
    g.globalAlpha = 0.18 * a; g.fillStyle = hex(P.VIOLET); g.fillRect(wx - 5, wy - 5, 10, 10);
    g.globalAlpha = 0.5 * a; g.fillStyle = hex(P.MOON); g.fillRect(wx - 2, wy - 2, 4, 4);
    g.globalAlpha = a; g.fillStyle = hex(P.FOG); g.fillRect(wx, wy, 1, 1);
    g.globalAlpha = 1;
  }
  const gl = game.ghost;
  if (gl.on) {
    const gx = gl.x * 16 + 8 - cx, gy = gl.y * 16 + 4 - cy + Math.sin(time * 2) * 2;
    g.fillStyle = hex(P.MOON);
    g.globalAlpha = 0.12 + Math.sin(time * 3) * 0.04; g.fillRect(gx - 7, gy - 7, 14, 14);
    g.globalAlpha = 0.35; g.fillRect(gx - 3, gy - 3, 6, 6);
    g.globalAlpha = 0.9; g.fillStyle = hex(P.FOG); g.fillRect(gx - 1, gy - 1, 2, 2);
    g.globalAlpha = 1;
  }
  const e = game.stalker.eyesNow();
  if (!e || (time * 0.7) % 2.6 < 0.1) return;
  const ex = Math.round(game.player.x + 8 + e.dx - cx), ey = Math.round(game.player.y + 4 + e.dy - cy);
  g.fillStyle = hex(P.RED);
  g.globalAlpha = 0.2; g.fillRect(ex - 3, ey - 2, 13, 5);
  g.globalAlpha = 1; g.fillRect(ex, ey, 2, 1); g.fillRect(ex + 5, ey, 2, 1);
}

function drawSignsGlow(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  const wisp = game.wispNight === game.clock.day;
  for (const sg of game.sightings.signs) {
    const k = sg.live ? 1 : Math.max(0, sg.fade);
    const bx = sg.x * 16 - cx, by = sg.y * 16 - cy;
    if (wisp) {
      g.globalAlpha = (0.18 + Math.sin(time * 3 + sg.seed) * 0.06) * k;
      g.fillStyle = hex(P.VIOLET); g.fillRect(bx - 2, by - 2, 20, 20);
      g.globalAlpha = 1;
    }
    if (sg.kind !== 'eyes') continue;
    const blink = (time * 0.6 + sg.seed) % 3 < 0.12;
    if (blink) continue;
    const col = sg.variant === 'albino' ? P.MOON : sg.variant === 'static' ? P.LANTERN : isDangerous(sg.def.id) ? P.RED : (Math.floor(sg.seed) % 3 === 0 ? P.LANTERN : P.FERN);
    const look = Math.round(Math.sin(time * 0.5 + sg.seed) * 1.5);
    const ex = bx + 3 + look, ey = by + 7;
    g.globalAlpha = 0.18 * k; g.fillStyle = hex(col);
    g.fillRect(ex - 3, ey - 3, 14, 7);
    g.globalAlpha = 0.45 * k;
    g.fillRect(ex - 1, ey - 1, 4, 3); g.fillRect(ex + 5, ey - 1, 4, 3);
    g.globalAlpha = k;
    g.fillRect(ex, ey, 2, 1); g.fillRect(ex + 6, ey, 2, 1);
    if (sg.variant === 'static' && Math.floor(time * 8 + sg.seed) % 5 === 0) { g.fillStyle = hex(P.MIST); g.fillRect(ex + 2, ey - 3, 1, 2); }
    g.globalAlpha = 1;
  }
}

/* ------------------------------------------------------------------ */
/* Pine Hollow's own weather: wires, dressing, and what's out there     */
/* ------------------------------------------------------------------ */

/** How far up a pole's 46px sprite the crossarm sits (the wires hang from there). */
const WIRE_LIFT = 36;

/** Pole tiles on a map, west to east (cached per map's object grid). */
const poleCache = new WeakMap<Uint16Array, Array<[number, number]>>();
function townPoles(m: MapRuntime): Array<[number, number]> {
  const hit = poleCache.get(m.objects);
  if (hit) return hit;
  const out: Array<[number, number]> = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.objects[m.idx(x, y)] === O.UTILITY_POLE) out.push([x, y]);
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  poleCache.set(m.objects, out);
  return out;
}

/** Slack wires between the poles, with service drops to the roofs, and lights strung on them in December. */
function drawTownWires(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  const m = game.cur;
  const poles = townPoles(m);
  if (poles.length === 0) return;
  const segs: Array<[[number, number], [number, number]]> = [];
  for (let k = 0; k + 1 < poles.length; k++) segs.push([poles[k], poles[k + 1]]);
  // A pole also carries a drop in to the nearest house or storefront it can reach.
  for (const p of poles) {
    let drop: [number, number] | null = null, best = 8;
    for (const s of m.def.structures) {
      if (s.kind !== 'house' && s.kind !== 'store') continue;
      if (p[0] < s.x - 2 || p[0] > s.x + s.w + 2) continue;
      const d = Math.abs(s.y - p[1]) + Math.abs(s.door.x - p[0]) * 0.4;
      if (d < best) { best = d; drop = [s.door.x, s.y]; }
    }
    if (drop) segs.push([p, drop]);
  }
  const pen = new Pen(g);
  const cday = ((game.clock.day - 1) % 28) + 1, cseason = Math.floor((game.clock.day - 1) / 28) % 4;
  const strung = candleSeason(cseason, cday);
  segs.forEach(([a, b], wi) => {
    const ax = a[0] * 16 + 8 - cx, ay = (a[1] + 1) * 16 - WIRE_LIFT - cy;
    const bx = b[0] * 16 + 8 - cx, by = (b[1] + 1) * 16 - WIRE_LIFT - cy;
    if (Math.max(ax, bx) < -40 || Math.min(ax, bx) > game.w + 40 || Math.max(ay, by) < -60 || Math.min(ay, by) > game.h + 40) return;
    const sag = Math.min(16, Math.hypot(bx - ax, by - ay) / 6);
    const n = 12;
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const x = Math.round(ax + (bx - ax) * t);
      const y = Math.round(ay + (by - ay) * t + Math.sin(t * Math.PI) * sag + Math.sin(time * 1.2 + wi) * 0.3);
      pen.px(x, y, P.SHADOW);
      if (k % 3 === 0) pen.px(x, y - 1, P.MIST); // the sky catches the wire every few pixels
      if (k % 4 === 0) pen.px(x, y + 1, P.TWILIGHT);
      if (strung && k % 2 === 0 && k > 0 && k < n) pen.px(x, y + 1, [P.RED, P.LANTERN, P.FERN, P.MOON][(k + wi) % 4]);
    }
  });
}

/** Seasonal dressing on the same old houses: wreaths in winter, pumpkins in fall. */
function drawTownSeason(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  const s = season;
  if (s !== 2 && s !== 3) return;
  for (const st of game.cur.def.structures) {
    if (st.kind !== 'house' && st.kind !== 'church') continue;
    const dx = st.door.x * 16 + 3 - cx, dy = (st.door.y + 1) * 16 - 32 - cy;
    if (dx < -40 || dy < -40 || dx > game.w + 40 || dy > game.h + 40) continue;
    if (s === 3) {
      // A wreath on the door, the only thing on these houses that is new.
      g.fillStyle = hex(P.PINE);
      g.fillRect(dx + 2, dy, 7, 2); g.fillRect(dx + 2, dy + 6, 7, 2);
      g.fillRect(dx, dy + 2, 2, 4); g.fillRect(dx + 9, dy + 2, 2, 4);
      g.fillStyle = hex(P.MOSS); g.fillRect(dx + 3, dy + 1, 2, 1); g.fillRect(dx + 7, dy + 5, 2, 1);
      g.fillStyle = hex(P.RED); g.fillRect(dx + 4, dy + 2, 1, 1); g.fillRect(dx + 8, dy + 4, 1, 1);
    } else {
      // A pumpkin on the step, carved crooked, candle gone out.
      g.fillStyle = hex(P.RUST); g.fillRect(dx + 13, dy + 24, 7, 5);
      g.fillStyle = hex(P.AMBER); g.fillRect(dx + 14, dy + 24, 5, 1);
      g.fillStyle = hex(P.PINE); g.fillRect(dx + 16, dy + 23, 1, 1);
      if (Math.floor(time * 2) % 7 === 0) { g.fillStyle = hex(P.LANTERN); g.fillRect(dx + 15, dy + 26, 1, 1); g.fillRect(dx + 17, dy + 26, 1, 1); }
    }
  }
}

/** Eyes in the dark at the alley mouths and in the churchyard; they never blink together. */
function drawTownShadows(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, time: number): void {
  for (let i = 0; i < TOWN_SHADOWS.length; i++) {
    const [tx, ty] = TOWN_SHADOWS[i];
    const seed = hash2(game.clock.day, i, 7);
    if (seed > 0.55) continue; // only some of the shadows are occupied tonight
    const sx = tx * 16 + 3 - cx, sy = ty * 16 + 6 - cy;
    if (sx < -24 || sy < -24 || sx > game.w + 24 || sy > game.h + 24) continue;
    if ((time * 0.55 + seed * 11) % 5 < 0.16) continue; // a blink
    const gap = seed < 0.18 ? 5 : 3;
    g.globalAlpha = 0.22; g.fillStyle = hex(P.RED);
    g.fillRect(sx - 3, sy - 2, gap + 11, 5);
    g.globalAlpha = 1; g.fillStyle = hex(P.RED);
    g.fillRect(sx, sy, 2, 1); g.fillRect(sx + gap + 2, sy, 2, 1);
  }
}

/** Something crossed the lane before dawn: prints too big for any dog in town. */
function drawTownPrints(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number): void {
  if (game.clock.minutes > 10 * 60) return; // the dew, or the street sweeper, gets them
  if (hash2(game.clock.day, 5, 13) > 0.6) return;
  g.globalAlpha = 0.5;
  for (const [tx, ty] of TOWN_PRINTS) {
    const sx = tx * 16 - cx - 4, sy = ty * 16 - cy - 2;
    if (sx < -30 || sy < -30 || sx > game.w + 30 || sy > game.h + 30) continue;
    g.drawImage(MISC.paw, sx, sy, 22, 22);
  }
  g.globalAlpha = 1;
}
