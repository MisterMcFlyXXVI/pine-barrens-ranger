/**
 * Living World pass, part 2: ambient life and atmosphere.
 *
 * Everything here is drawn, never saved. Positions come from tile hashes and a local
 * clock (`lt`) that only runs while no menu or dialogue is open, so the valley holds
 * still behind an overlay. The few creatures that react to you (perched birds, squirrels,
 * hares) keep a small per-map table of when they fled, cleared on a map change. Every
 * frame has a critter budget (`CAP`), and only tiles in view are looked at.
 *
 *   drawLiving()    - world space, above the world and under the lighting tint
 *   drawLivingTop() - after lighting (lighthouse beam, wire glints, bats, chapel candles)
 */
import type { Game } from '../engine/game';
import { O, T } from '../data/tiles';
import { hash2 } from '../util';
import { hex, P } from './palette';
import { sfx } from '../audio/sfx';
import { fountainTiles } from '../engine/detail';
import { isMineMap } from '../data/mine';
import type { View } from './ambient';

const CAP = 30;
const PERCH = new Set<number>([O.FENCE, O.STONE_WALL, O.RUIN_WALL]);
const CLIMB_TREES = new Set<number>([O.PINE, O.OAK, O.MAPLE, O.BIRCH, O.HEMLOCK_TREE, O.RED_SPRUCE]);
const FOGGY_MAPS = new Set<string>(['OLD_GROWTH_AND_SAWMILL', 'CRANBERRY_BOG_AND_SPRINGS', 'TIDEWATER_VILLAGE', 'TIDEWATER_MARSH', 'TIDEWATER_BAY']);
const BAT_MAPS = new Set<string>(['OLD_GROWTH_AND_SAWMILL', 'PINE_HOLLOW_TOWN', 'CABIN_YARD', 'PINE_TRAIL_AND_ORCHARD', 'CRANBERRY_BOG_AND_SPRINGS']);
const SOAR_MAPS = new Set<string>(['RADIO_RIDGE_AND_CROSSROADS', 'BARRENS_PLATEAU', 'BARRENS_CRAGS']);

/** Local clock: stops while an overlay (menu, dialogue, encounter) is up. */
let lt = 0;
let mapId = '';
/** Creatures that fled: key -> local time they left. */
const fled = new Map<number, number>();
/** Fish-jump plops already heard: tile index -> jump cycle. */
const plopped = new Map<number, number>();
let budget = 0;
/** Grass you just walked through, springing back: tile, direction of travel, when. */
const bent: Array<{ x: number; y: number; dx: number; t: number }> = [];
export function bendGrass(x: number, y: number, dx: number): void {
  bent.push({ x, y, dx, t: lt });
  if (bent.length > 12) bent.shift();
}

export function livingTick(game: Game, dt: number): void {
  if (game.mode !== 'play' || game.overlays.length) return;
  lt += dt;
}

const dot = (g: CanvasRenderingContext2D, x: number, y: number, c: number, w = 1, h = 1) => { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), w, h); };
const spend = (): boolean => (budget-- > 0);

function reset(game: Game): void {
  if (mapId === game.cur.id) return;
  mapId = game.cur.id;
  fled.clear(); plopped.clear(); bent.length = 0;
}

/** Under the lighting: water life, perching birds, tree critters, wind, fog, the fountain. */
export function drawLiving(game: Game, g: CanvasRenderingContext2D, v: View): void {
  reset(game);
  budget = CAP;
  const m = game.cur;
  if (isMineMap(m.id)) { drawMineLife(game, g, v); return; }
  if (m.def.indoor) return;
  const { x0, x1, y0, y1, cx, cy, season } = v;
  const ph = game.clock.phase();
  const mins = game.clock.minutes;
  const w = game.weatherNow();
  const wet = w === 'RAIN' || w === 'STORM';
  const day = ph === 'day';
  const p = game.player;
  const ptx = (p.x + 8) / 16, pty = (p.y + 8) / 16;
  const near = (x: number, y: number) => Math.hypot(ptx - x - 0.5, pty - y - 0.5);
  const tidal = m.id.startsWith('TIDEWATER');

  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const gr = m.ground(x, y), o = m.obj(x, y);
    const bx = x * 16 - cx, by = y * 16 - cy;
    const h = hash2(x, y, 501);
    const i = m.idx(x, y);
    if (gr === T.WATER && o === O.NONE) {
      // A fish jumps now and then: a silver arc, a plop, a spreading ring.
      if (h < (tidal ? 0.006 : 0.014) && season !== 3 && ph !== 'witching') {
        const per = 7 + h * 300 % 6, cyc = Math.floor(lt / per + h * 50), k = (lt / per + h * 50) % 1;
        if (k < 0.3 && spend()) {
          const fx = bx + 4 + hash2(cyc, x, 502) * 8, fy = by + 8 + hash2(cyc, y, 503) * 4;
          if (k < 0.08) {
            const a = k / 0.08, ax = fx - 4 + a * 8, ay = fy - Math.sin(a * Math.PI) * 7;
            dot(g, ax, ay, P.MIST, 3, 1); dot(g, ax + 1, ay - 1, P.FOG); dot(g, ax - 1, ay + 1, P.TWILIGHT);
          } else {
            if (plopped.get(i) !== cyc) {
              plopped.set(i, cyc);
              const d = near(x, y);
              if (d < 7) sfx.spatial(Math.max(-1, Math.min(1, (x - ptx) / 7)), 1 - d / 8, () => sfx.plop());
            }
            const t = (k - 0.08) / 0.22, r = 1 + t * 6;
            g.globalAlpha = (1 - t) * 0.85;
            for (let n = 0; n < 12; n++) { const a = (n / 12) * Math.PI * 2; dot(g, fx + 4 + Math.cos(a) * r, fy + Math.sin(a) * r * 0.5, P.FOG); }
            if (t < 0.4) { dot(g, fx + 3, fy - 3 - t * 6, P.FOG); dot(g, fx + 6, fy - 2 - t * 5, P.MIST); }
            g.globalAlpha = 1;
          }
        }
      }
      continue;
    }
    if (gr === T.SHALLOW && !tidal && day && !wet && h < 0.3) {
      // Riffles: the sun winking off moving water.
      const tw = Math.sin(lt * 4 + h * 90);
      if (tw > 0.75 && spend()) { const sx = bx + 2 + (h * 997) % 12, sy = by + 3 + (h * 613) % 10; dot(g, sx, sy, P.FOG); dot(g, sx - 1, sy, P.MIST); dot(g, sx + 1, sy, P.MIST); }
      continue;
    }
    if (o === O.LILYPAD && h < 0.5 && spend()) {
      // A pad nods in the current: a faint ring rocks out from its edge.
      const t = (lt * 0.35 + h * 9) % 1;
      if (t < 0.5) { g.globalAlpha = (0.5 - t) * 0.9; const r = 6 + t * 8; for (let n = 0; n < 10; n++) { const a = (n / 10) * Math.PI * 2; dot(g, bx + 8 + Math.cos(a) * r, by + 9 + Math.sin(a) * r * 0.45, P.MIST); } g.globalAlpha = 1; }
      continue;
    }
    if (gr === T.BOG && h < 0.18 && (ph !== 'day' || w === 'FOG' || mins < 540)) {
      // Peat mist hanging low over the sphagnum.
      if (spend()) { const dr = Math.sin(lt * 0.25 + h * 30) * 5; g.globalAlpha = 0.16; g.fillStyle = hex(P.FOG); g.fillRect(Math.round(bx - 4 + dr), by + 9, 24, 4); g.fillRect(Math.round(bx + 2 + dr * 0.6), by + 6, 14, 3); g.globalAlpha = 1; }
      continue;
    }
    // Perching birds on fences and walls (gulls on the old pier pilings); they scatter.
    const gull = o === O.PILING;
    if ((PERCH.has(o) && h < 0.07) || (gull && h < 0.3)) {
      if (!day || wet || (season === 3 && !gull)) continue;
      perch(g, i, bx + 5, by + (gull ? -6 : 0), near(x, y), gull, h);
      continue;
    }
    // Squirrels (chipmunks in the hemlocks) foraging at a trunk; up the tree when you come close.
    if (CLIMB_TREES.has(m.obj(x, y - 1)) && o === O.NONE && h < 0.045 && day && !wet && season !== 3 && (gr === T.GRASS || gr === T.FOREST || gr === T.HEMLOCK || gr === T.CLOVER)) {
      squirrel(g, i, bx, by, near(x, y), gr === T.HEMLOCK, h);
      continue;
    }
    // Snowshoe hares on the Barrens heath; they freeze, then bolt.
    if (m.id.startsWith('BARRENS_') && m.id !== 'BARRENS_VILLAGE' && gr === T.GRASS && o === O.NONE && h < 0.012 && ph !== 'witching') {
      hare(g, i, bx, by, near(x, y), season, h, ptx > x + 0.5);
    }
  }

  // Grass pressed flat where you stepped, rising again over a second and a half.
  for (const b of bent) {
    const age = lt - b.t;
    if (age > 1.6 || age < 0) continue;
    const bx = b.x * 16 - cx, by = b.y * 16 - cy, rise = Math.min(1, age / 1.6);
    const lean = b.dx === 0 ? 1 : b.dx;
    for (let n = 0; n < 4; n++) {
      const ox = bx + 3 + n * 3 + ((n * 5) % 3), oy = by + 10 + (n % 2) * 3;
      const len = 1 + Math.round(rise * 2);
      g.globalAlpha = 1 - rise * 0.6;
      dot(g, ox, oy, P.PINE, 1, 1);
      for (let k = 1; k <= len; k++) dot(g, ox + Math.round(lean * (1 - rise) * k * 0.9), oy - Math.round(k * (0.3 + rise * 0.7)), n % 2 ? P.FOREST : P.MOSS);
    }
    g.globalAlpha = 1;
  }

  if (m.id === 'PINE_HOLLOW_TOWN') town(game, g, cx, cy, wet);
  if (SOAR_MAPS.has(m.id) && day && !wet) soar(g, cx, cy);
  if (m.id === 'RADIO_RIDGE_AND_CROSSROADS') guyWires(game, g, cx, cy, false);
  wind(game, g, cx, cy, season, wet, day);
  if (FOGGY_MAPS.has(m.id) && (w === 'FOG' || mins < 450 || (mins > 1110 && mins < 1230))) fogTendrils(game, g, cx, cy, w === 'FOG' ? 1 : 0.55);
}

function perch(g: CanvasRenderingContext2D, key: number, x: number, y: number, d: number, gull: boolean, h: number): void {
  const gone = fled.get(key);
  if (gone === undefined && d < (gull ? 2.6 : 3.4)) { fled.set(key, lt); sfx.flutter(); }
  const left = fled.get(key);
  if (left !== undefined) {
    const t = lt - left;
    if (t > 45 + h * 60 && d > 6) { fled.delete(key); return; }
    if (t > 2.5 || !spend()) return;
    // Flying off, up and away from the perch.
    const dir = h > 0.5 ? 1 : -1, fx = x + dir * t * 46, fy = y - t * 30 - Math.sin(t * 6) * 2;
    const up = Math.floor(lt * 16) % 2;
    dot(g, fx, fy, gull ? P.FOG : P.SHADOW, 3, 2);
    dot(g, fx - 2, fy + (up ? -1 : 1), gull ? P.MIST : P.PINE, 2, 1); dot(g, fx + 3, fy + (up ? -1 : 1), gull ? P.MIST : P.PINE, 2, 1);
    return;
  }
  if (!spend()) return;
  const peck = Math.floor(lt * 1.3 + h * 40) % 6 === 0, hop = Math.floor(lt * 0.5 + h * 20) % 9 === 0 ? -1 : 0;
  const face = Math.floor(lt * 0.2 + h * 7) % 2 ? 1 : -1;
  if (gull) {
    dot(g, x - 1, y + 1, P.FOG, 6, 3); dot(g, x - 1, y + 1, P.MIST, 6, 1);
    dot(g, x + (face > 0 ? 4 : -2), y - 1 + (peck ? 1 : 0), P.FOG, 2, 2); dot(g, x + (face > 0 ? 6 : -3), y + (peck ? 1 : 0), P.AMBER);
    dot(g, x + (face > 0 ? -2 : 5), y + 2, P.SHADOW, 2, 1);
    return;
  }
  const body = h < 0.03 ? P.RED : h < 0.05 ? P.MIST : P.AMBER; // cardinal, bluebird, sparrow
  dot(g, x, y + 2 + hop, body, 4, 2); dot(g, x + (face > 0 ? 3 : -1), y + 1 + hop + (peck ? 1 : 0), body, 2, 2);
  dot(g, x + (face > 0 ? 5 : -2), y + 2 + hop + (peck ? 1 : 0), P.AMBER);
  dot(g, x + (face > 0 ? -1 : 4), y + 2 + hop, P.SHADOW, 1, 1);
  dot(g, x + 1, y + 4 + hop, P.SHADOW); dot(g, x + 2, y + 4 + hop, P.SHADOW);
}

function squirrel(g: CanvasRenderingContext2D, key: number, bx: number, by: number, d: number, chipmunk: boolean, h: number): void {
  const left = fled.get(key);
  if (left === undefined && d < 3) { fled.set(key, lt); sfx.rustle(); }
  // A fox squirrel is one rusty colour, tail and all (no pale upright bits that read as ears or
  // antlers); a chipmunk is smaller and amber with a dark stripe and a thin tail.
  const fur = chipmunk ? P.AMBER : P.RUST;
  if (left !== undefined) {
    const t = lt - left;
    if (t > 40 + h * 40 && d > 5) { fled.delete(key); return; }
    if (t > 1 || !spend()) return;
    // Up the trunk in a few bounds, then gone into the crown.
    const sy = by + 8 - t * 34, sx = bx + 7;
    dot(g, sx, sy, fur, chipmunk ? 1 : 2, 3); dot(g, sx, sy + 3 + (Math.floor(lt * 14) % 2), chipmunk ? P.RUST : fur, 1, 2);
    return;
  }
  if (!spend()) return;
  const k = (lt * 0.4 + h * 30) % 6, run = k < 0.6 ? k / 0.6 : 0;
  const sx = bx + 4 + Math.round(Math.sin((lt * 0.4 + h * 30) / 6 * Math.PI * 2) * 4 + run * 2), sy = by + 10;
  const up = Math.floor(lt * 0.7 + h * 9) % 4 === 0 ? -1 : 0; // sits up now and then
  if (chipmunk) {
    dot(g, sx, sy, fur, 3, 1); dot(g, sx, sy - 1, P.SHADOW, 2, 1); dot(g, sx + 2, sy - 1 + up, fur);
    dot(g, sx - 1, sy - 2, P.RUST, 1, 2);
    return;
  }
  // Body, a small head with one dark eye, and the plume curled up over the back.
  dot(g, sx, sy + up, fur, 2, 2 - up); dot(g, sx + 2, sy - 1 + up, fur, 2, 1); dot(g, sx + 2, sy + up, fur); dot(g, sx + 2, sy - 1 + up, P.VOID);
  dot(g, sx - 1, sy - 2, fur, 1, 3); dot(g, sx - 2, sy - 1, fur, 1, 2); dot(g, sx, sy - 3, fur, 2, 1);
}

function hare(g: CanvasRenderingContext2D, key: number, bx: number, by: number, d: number, season: number, h: number, fromRight: boolean): void {
  const coat = season === 3 ? P.FOG : P.AMBER;
  const left = fled.get(key);
  if (left === undefined && d < 3.5) fled.set(key, lt);
  const l = fled.get(key);
  if (l !== undefined) {
    const t = lt - l;
    if (t > 60 && d > 7) { fled.delete(key); return; }
    if (t > 1.6 || !spend()) return;
    // A beat frozen, ears up; then away in long bounds.
    const go = Math.max(0, t - 0.4), dir = fromRight ? -1 : 1;
    const hx = bx + 6 + dir * go * 70, hy = by + 9 - Math.abs(Math.sin(go * 9)) * 4;
    dot(g, hx, hy, coat, 4, 2); dot(g, hx + (dir > 0 ? 3 : -1), hy - 2, coat, 2, 2); dot(g, hx + (dir > 0 ? 4 : -1), hy - 4, coat, 1, 2);
    return;
  }
  if (!spend()) return;
  const nib = Math.floor(lt * 1.1 + h * 13) % 5 === 0;
  const hx = bx + 5, hy = by + 9;
  dot(g, hx, hy, coat, 4, 2); dot(g, hx + 3, hy - 1 + (nib ? 1 : 0), coat, 2, 2);
  dot(g, hx + 3, hy - 3 + (nib ? 1 : 0), coat, 1, 2); dot(g, hx + 4, hy - 3 + (nib ? 1 : 0), coat === P.FOG ? P.VOID : coat, 1, 1);
  dot(g, hx - 1, hy, P.FOG);
}

/** The town: fountain shimmer and droplets, and the weathervane above the chapel cross. */
function town(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, wet: boolean): void {
  const m = game.cur;
  for (const [fx, fy] of fountainTiles(m)) {
    const bx = fx * 16 + 8 - cx, by = fy * 16 - cy;
    if (bx < -30 || by < -40 || bx > game.w + 30 || by > game.h + 30) continue;
    for (let k = 0; k < 6; k++) {
      const t = (lt * 0.9 + k / 6) % 1, a = (k / 6) * Math.PI * 2 + 0.4;
      const dx = Math.cos(a) * t * 9, dy = -10 + t * 18 - Math.sin(t * Math.PI) * 8;
      g.globalAlpha = 0.8 * (1 - t);
      dot(g, bx + dx, by + dy, k % 2 ? P.FOG : P.MIST);
    }
    // Shimmer on the basin water.
    for (let k = 0; k < 3; k++) if (Math.sin(lt * 3 + k * 2.1 + fx) > 0.6) { g.globalAlpha = 0.7; dot(g, bx - 6 + k * 5, by + 9 + (k % 2), P.FOG, 2, 1); }
    g.globalAlpha = 1;
  }
  const church = m.def.structures.find((s) => s.kind === 'church');
  if (church) {
    // The steeple cross is at art (64, 0) on a 128x144 piece, bottom-aligned to the footprint.
    const vx = church.x * 16 + 64 - cx, vy = (church.y + church.h) * 16 - 144 - cy - 5;
    if (vx > -20 && vx < game.w + 20 && vy > -20 && vy < game.h + 20) {
      const gust = wet ? 1.6 : 0.6, ang = Math.sin(lt * 0.35) * 0.9 + Math.sin(lt * gust * 2.3) * 0.25;
      const c = Math.cos(ang);
      dot(g, vx + 1, vy, P.SHADOW, 1, 5);
      const len = Math.round(5 * Math.abs(c)) + 1, dir = c >= 0 ? 1 : -1;
      for (let k = -len; k <= len; k++) dot(g, vx + 1 + k * dir, vy + 1, P.SHADOW);
      dot(g, vx + 1 + len * dir, vy, P.SHADOW); dot(g, vx + 1 + len * dir, vy + 2, P.SHADOW);      // arrowhead
      dot(g, vx + 1 - len * dir, vy - 1, P.SHADOW, 1, 3); dot(g, vx + 1 - (len - 1) * dir, vy - 1, P.SHADOW, 1, 3); // tail fin
    }
  }
}

/** A red-tailed hawk riding the updraft in slow circles, with its shadow on the ground. */
function soar(g: CanvasRenderingContext2D, cx: number, cy: number): void {
  if (!spend()) return;
  const ox = (Math.floor(cx / 400) * 400 + 220), oy = (Math.floor(cy / 300) * 300 + 140);
  const a = lt * 0.32, hx = ox + Math.cos(a) * 70 - cx, hy = oy + Math.sin(a) * 34 - cy;
  const flap = Math.floor(lt * 2) % 7 === 0 ? 1 : 0;
  g.globalAlpha = 0.18; g.fillStyle = hex(P.VOID);
  g.fillRect(Math.round(hx + 30) - 6, Math.round(hy + 40), 13, 2); g.globalAlpha = 1;
  dot(g, hx - 1, hy - 1, P.SHADOW, 3, 3);
  dot(g, hx - 7, hy - flap, P.SHADOW, 6, 1); dot(g, hx + 2, hy - flap, P.SHADOW, 6, 1);
  dot(g, hx - 5, hy + 1 - flap, P.RUST, 3, 1); dot(g, hx + 3, hy + 1 - flap, P.RUST, 3, 1);
  dot(g, hx, hy + 2, P.RUST, 1, 2);
}

/** Guy wires from the radio tower's crown, with a glint that runs down them by day. */
function guyWires(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, glintOnly: boolean): void {
  const s = game.cur.def.structures.find((st) => st.kind === 'tower');
  if (!s) return;
  const topX = s.x * 16 + 24 - cx, topY = (s.y + s.h) * 16 - 112 + 14 - cy, baseY = (s.y + s.h) * 16 - 4 - cy;
  if (topX < -120 || topX > game.w + 120 || baseY < -10 || topY > game.h + 10) return;
  const anchors: Array<[number, number]> = [[topX - 58, baseY + 6], [topX + 58, baseY + 6], [topX - 30, baseY + 22]];
  for (const [ax, ay] of anchors) {
    const n = Math.round(Math.hypot(ax - topX, ay - topY));
    if (!glintOnly) {
      g.globalAlpha = 0.6; g.fillStyle = hex(P.VOID);
      for (let k = 0; k <= n; k += 2) g.fillRect(Math.round(topX + (ax - topX) * k / n), Math.round(topY + (ay - topY) * k / n), 1, 1);
      g.globalAlpha = 1;
      dot(g, ax - 1, ay, P.TWILIGHT, 3, 2);
    } else {
      const t = (lt * 0.25 + ax * 0.01) % 1.6;
      if (t > 1) continue;
      g.globalAlpha = Math.sin(t * Math.PI);
      dot(g, topX + (ax - topX) * t, topY + (ay - topY) * t, P.FOG);
      g.globalAlpha = 1;
    }
  }
}

/** Drift on the wind: anchored to the map (wrapping around the view), by season and place. */
function wind(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, season: number, wet: boolean, day: boolean): void {
  const id = game.cur.id;
  const W = game.w + 20, H = game.h + 20;
  const gust = Math.sin(lt * 0.15) * 0.5 + 0.8;
  const barrensHigh = id === 'BARRENS_PLATEAU' || id === 'BARRENS_CRAGS';
  const tidal = id.startsWith('TIDEWATER');
  type Mote = { n: number; c: number[]; speed: number; fall: number; size: 'leaf' | 'fluff' | 'mote' | 'flake' | 'streak' };
  const kinds: Mote[] = [];
  if (!wet) {
    if (season === 0) kinds.push({ n: 6, c: [P.FERN, P.MOSS, P.FOG], speed: 22, fall: 8, size: 'leaf' });
    if (season === 1 && day) kinds.push({ n: 7, c: [P.FOG], speed: 10, fall: -2, size: 'fluff' });
    if (id === 'OLD_GROWTH_AND_SAWMILL' && day && season < 3) kinds.push({ n: 10, c: [P.LANTERN], speed: 3, fall: 1, size: 'mote' });
    if (season === 3 && game.weatherNow() !== 'SNOW') kinds.push({ n: 8, c: [P.FOG], speed: 14, fall: 12, size: 'flake' });
  }
  if (barrensHigh) kinds.push({ n: season === 3 ? 14 : 6, c: [P.FOG, P.MIST], speed: 120, fall: 4, size: 'streak' });
  if (tidal && !wet) kinds.push({ n: 6, c: [P.FOG, P.MIST], speed: 40, fall: -6, size: 'mote' });
  let seed = 0;
  for (const k of kinds) for (let n = 0; n < k.n; n++) {
    if (!spend()) return;
    seed++;
    const s1 = hash2(seed, 11, 611), s2 = hash2(seed, 13, 612);
    const xx = (((s1 * 997 + lt * k.speed * gust * (0.7 + s2 * 0.6) - cx) % W) + W) % W - 10;
    const yy = (((s2 * 701 + lt * k.fall + Math.sin(lt * 1.2 + seed) * 6 - cy) % H) + H) % H - 10;
    const c = k.c[seed % k.c.length];
    if (k.size === 'leaf') { const f = Math.floor(lt * 4 + seed) % 2; dot(g, xx, yy, c, f ? 2 : 1, f ? 1 : 2); }
    else if (k.size === 'fluff') { g.globalAlpha = 0.8; dot(g, xx, yy, c); dot(g, xx - 1, yy, c); dot(g, xx, yy - 1, c); g.globalAlpha = 1; }
    else if (k.size === 'mote') { g.globalAlpha = 0.35 + 0.35 * Math.sin(lt * 2 + seed); dot(g, xx, yy, c); g.globalAlpha = 1; }
    else if (k.size === 'flake') { g.globalAlpha = 0.85; dot(g, xx, yy, c); g.globalAlpha = 1; }
    else { g.globalAlpha = 0.35; dot(g, xx, yy, c, 5 + Math.round(s2 * 6), 1); g.globalAlpha = 1; }
  }
}

/** Long low fog tendrils that drift across the map, anchored to it rather than the screen. */
function fogTendrils(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number, k: number): void {
  g.fillStyle = hex(P.FOG);
  const W = game.w + 160, H = game.h;
  for (let n = 0; n < 6; n++) {
    const s = hash2(n, 3, 621);
    const y = (((s * game.h * 1.3 + Math.sin(lt * 0.05 + n) * 12 - cy) % H) + H) % H;
    const x = ((((lt * (5 + s * 6) + s * 800 - cx) % W) + W) % W) - 140;
    g.globalAlpha = 0.1 * k;
    g.fillRect(Math.round(x), Math.round(y), 120, 5);
    g.fillRect(Math.round(x + 18), Math.round(y - 3), 70, 3);
    g.fillRect(Math.round(x + 40), Math.round(y + 5), 60, 2);
  }
  g.globalAlpha = 1;
}

/** The Deep Seam: beetles on the floor, drips ringing the water, dust off the props. */
function drawMineLife(game: Game, g: CanvasRenderingContext2D, v: View): void {
  const m = game.cur;
  const { x0, x1, y0, y1, cx, cy } = v;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const gr = m.ground(x, y), o = m.obj(x, y);
    const h = hash2(x, y, 631);
    const bx = x * 16 - cx, by = y * 16 - cy;
    if (gr === T.COAL_FLOOR && o === O.NONE && h < 0.035 && spend()) {
      const a = lt * 0.6 + h * 40, bxx = bx + 8 + Math.cos(a) * 4, byy = by + 9 + Math.sin(a * 1.3) * 3;
      dot(g, bxx, byy, P.VOID, 2, 1); if (Math.floor(lt * 3 + h * 9) % 3 === 0) dot(g, bxx, byy, P.VIOLET);
    } else if (gr === T.SHALLOW && h < 0.2 && spend()) {
      const t = (lt * 0.5 + h * 17) % 1;
      if (t < 0.6) { g.globalAlpha = (0.6 - t) * 1.2; const r = 1 + t * 7; for (let n = 0; n < 10; n++) { const a = (n / 10) * Math.PI * 2; dot(g, bx + 8 + Math.cos(a) * r, by + 8 + Math.sin(a) * r * 0.5, P.MIST); } g.globalAlpha = 1; }
      if (t > 0.92) dot(g, bx + 8, by + 8 - (1 - t) * 60, P.MIST);
    } else if (gr === T.MINE_RAIL && h < 0.1 && Math.sin(lt * 2.5 + h * 70) > 0.9 && spend()) {
      dot(g, bx + 4 + (h * 100 % 8), by + 7, P.FOG); // a spike head catching the lamp
    } else if (o === O.MINE_POST && h < 0.5) {
      // Every so often the prop settles and a thread of dust sifts down from the cap.
      const t = (lt * 0.12 + h * 11) % 1;
      if (t < 0.12 && spend()) {
        const f = t / 0.12;
        for (let n = 0; n < 4; n++) { g.globalAlpha = 0.6 * (1 - f); dot(g, bx + 5 + n * 2, by - 14 + f * 22 + n * 2, P.MIST); }
        g.globalAlpha = 1;
      }
    }
  }
}

/** After the lighting: the lighthouse beam, chapel candles, bats, the tower's wire glint. */
export function drawLivingTop(game: Game, g: CanvasRenderingContext2D, v: View): void {
  const m = game.cur;
  if (m.def.indoor) return;
  const { cx, cy, season } = v;
  const ph = game.clock.phase();
  const mins = game.clock.minutes;
  const night = ph !== 'day';
  if (m.id === 'TIDEWATER_VILLAGE' && night) beam(game, g, cx, cy);
  if (m.id === 'RADIO_RIDGE_AND_CROSSROADS' && !night) guyWires(game, g, cx, cy, true);
  if (m.id === 'PINE_HOLLOW_TOWN' && game.progress.flags.has('proj_chapel') && mins >= 1080 && mins < 1320) {
    const ch = m.def.structures.find((s) => s.kind === 'church');
    if (ch) {
      const dx = ch.x * 16 + 64 - cx, dy = (ch.y + ch.h) * 16 - 18 - cy;
      const f = 0.25 + Math.sin(v.time * 9) * 0.05 + Math.sin(v.time * 23) * 0.04;
      g.globalAlpha = f; g.fillStyle = hex(P.LANTERN); g.fillRect(Math.round(dx - 8), Math.round(dy), 16, 8);
      g.globalAlpha = f * 0.6; g.fillRect(Math.round(dx - 5), Math.round(dy + 8), 10, 6); g.globalAlpha = 1;
    }
  }
  const w = game.weatherNow();
  if (BAT_MAPS.has(m.id) && season < 3 && (ph === 'dusk' || ph === 'night') && w !== 'RAIN' && w !== 'STORM') {
    const W = game.w + 80, H = game.h + 60;
    for (let n = 0; n < 4; n++) {
      const s = hash2(n, 5, 641);
      const t = lt * (0.9 + s * 0.5) + s * 40;
      const bxx = (((game.w * (0.15 + 0.7 * s) + Math.sin(t) * 60 + Math.sin(t * 3.1) * 14 - cx) % W) + W) % W - 40;
      const byy = (((game.h * 0.25 + Math.cos(t * 1.3) * 34 + Math.sin(t * 4.7) * 6 + n * 12 - cy) % H) + H) % H;
      const f = Math.floor(lt * 14 + n) % 2;
      g.globalAlpha = 0.85;
      dot(g, bxx, byy, P.VOID, 2, 2); dot(g, bxx - 3, byy - f, P.VOID, 3, 1); dot(g, bxx + 2, byy - f, P.VOID, 3, 1);
      g.globalAlpha = 1;
    }
  }
}

/** A slow sweeping beam from the lighthouse lamp out over the water. */
function beam(game: Game, g: CanvasRenderingContext2D, cx: number, cy: number): void {
  const m = game.cur;
  let lx = -1, ly = -1;
  for (let y = 0; y < m.h && lx < 0; y++) for (let x = 0; x < m.w; x++) if (m.obj(x, y) === O.LIGHTHOUSE) { lx = x * 16 + 24 - cx; ly = (y + 1) * 16 - 72 - cy; break; }
  if (lx < -400 || lx > game.w + 400) return;
  const a = lt * 0.6;
  const reach = 260, spread = 0.11;
  // Bright when it swings toward the viewer (south), thin when it points away.
  const facing = 0.5 + 0.5 * Math.sin(a);
  g.save();
  g.globalAlpha = 0.14 + 0.16 * facing;
  g.fillStyle = hex(P.LANTERN);
  g.beginPath();
  g.moveTo(lx, ly);
  g.lineTo(lx + Math.cos(a - spread) * reach, ly + Math.sin(a - spread) * reach * 0.55);
  g.lineTo(lx + Math.cos(a + spread) * reach, ly + Math.sin(a + spread) * reach * 0.55);
  g.closePath();
  g.fill();
  g.globalAlpha = 0.5 + 0.4 * facing;
  g.fillRect(Math.round(lx - 2), Math.round(ly - 2), 5, 4);
  g.restore();
}
