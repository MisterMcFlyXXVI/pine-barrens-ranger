/**
 * Tidewater's beach life and surf, drawn into the depth-sorted list.
 *
 * Crabs: ghost crabs on dry sand (mostly at dusk and night, a few by day) and
 * fiddlers on the uncovered flats and bars. Each has a burrow; it scuttles
 * sideways between nearby dry spots, pauses, and bolts for its hole when you
 * come within a couple of tiles, coming back out once you've moved off. A
 * flooded burrow keeps its crab in. Sandpipers work the wet edge and run ahead
 * of you instead of hiding. Surf: a line of foam that laps each beach edge.
 *
 * Purely decorative state (positions), kept per map and rebuilt on arrival.
 */
import type { Game } from './game';
import { T, O } from '../data/tiles';
import { TIDAL_MAPS } from '../data/tidewater';
import { TIDE, FLAT_DRY, BAR_DRY } from './tideState';
import { CS } from '../graphics/coastSprites';
import { hash2 } from '../util';
import { P, hex } from '../graphics/palette';

type Kind = 'ghost' | 'fiddler' | 'piper';
interface Critter { kind: Kind; hx: number; hy: number; x: number; y: number; tx: number; ty: number; wait: number; hidden: boolean; out: number; right: boolean; moving: boolean }

let mapId = '';
let last = 0;
const crits = new Map<number, Critter>();

const wet = (g: number): boolean => g === T.WATER || (g === T.FLAT && TIDE.level > FLAT_DRY) || (g === T.BAR && TIDE.level > BAR_DRY);
const dryBeach = (g: number): boolean => g === T.SAND || (g === T.FLAT && TIDE.level <= FLAT_DRY) || (g === T.BAR && TIDE.level <= BAR_DRY);

type Drawable = { y: number; fn: (g: CanvasRenderingContext2D) => void };

export function shoreDrawables(game: Game, time: number, cx: number, cy: number): Drawable[] {
  const m = game.cur;
  const out: Drawable[] = [];
  if (!TIDAL_MAPS.has(m.id)) return out;
  if (mapId !== m.id) { crits.clear(); mapId = m.id; last = time; }
  const dt = Math.min(0.1, Math.max(0, time - last)); last = time;
  const x0 = Math.max(0, Math.floor(cx / 16) - 1), y0 = Math.max(0, Math.floor(cy / 16) - 1);
  const x1 = Math.min(m.def.w - 1, Math.ceil((cx + game.w) / 16) + 1), y1 = Math.min(m.def.h - 1, Math.ceil((cy + game.h) / 16) + 1);
  const phase = game.clock.phase();
  const darkish = phase !== 'day';
  const pl = game.player;
  const px = pl.x + 8, py = pl.y + 12;
  const free = (tx: number, ty: number) => { const o = m.obj(tx, ty); return o === O.NONE || o === O.OYSTER_BED; };

  // Surf: foam along every water edge that meets dry ground, lapping in and out.
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const g = m.ground(x, y);
    if (!wet(g)) continue;
    const edges: Array<[number, number]> = [];
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]] as const) {
      const n = m.ground(x + dx, y + dy);
      if (x + dx < 0 || y + dy < 0 || x + dx >= m.def.w || y + dy >= m.def.h) continue;
      if (dryBeach(n)) edges.push([dx, dy]);
    }
    if (!edges.length) continue;
    const wave = (Math.sin(time * 1.4 + x * 0.6 + y * 0.45) + 1) / 2; // 0 = drawn back, 1 = up the beach
    const bx = x * 16 - cx, by = y * 16 - cy;
    out.push({ y: y * 16 - 8, fn: (c) => {
      for (const [dx, dy] of edges) {
        const off = Math.round(1 + (1 - wave) * 5);
        for (let k = 0; k < 16; k++) {
          const wob = Math.round(Math.sin(k * 0.9 + time * 2 + x) * 0.8);
          // Along the edge: k runs the edge, d steps away from the land into the water.
          const at = (d: number): [number, number] => dy !== 0
            ? [bx + k, dy < 0 ? by + d : by + 15 - d]
            : [dx < 0 ? bx + d : bx + 15 - d, by + k];
          // The swash: wet sand the last wave reached, on the beach side.
          if (wave > 0.6 && k % 2 === 0) { c.globalAlpha = (wave - 0.6) * 1.5; const [wx, wy] = dy !== 0 ? [bx + k, dy < 0 ? by - 1 : by + 16] : [dx < 0 ? bx - 1 : bx + 16, by + k]; c.fillStyle = hex(P.AMBER); c.fillRect(wx, wy, 1, 1); c.globalAlpha = 1; }
          if ((k + Math.floor(time * 3)) % 7 === 6) continue;
          const [f1x, f1y] = at(off + wob), [f2x, f2y] = at(off + wob + 1), [f3x, f3y] = at(off + wob + 2);
          c.fillStyle = hex(k % 3 ? P.FOG : P.MOON); c.fillRect(f1x, f1y, 1, 1);
          c.fillStyle = hex(P.FOG); if (k % 4 !== 1) c.fillRect(f2x, f2y, 1, 1);
          c.fillStyle = hex(P.MIST); c.fillRect(f3x, f3y, 1, 1);
        }
      }
    } });
  }

  // Spawn the critters that live on visible tiles.
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = m.idx(x, y);
    if (crits.has(i)) continue;
    const g = m.ground(x, y);
    if (g !== T.SAND && g !== T.FLAT && g !== T.BAR) continue;
    const h = hash2(x, y, 151);
    const nearWater = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => { const n = m.ground(x + dx, y + dy); return n === T.WATER || n === T.FLAT || n === T.BAR; });
    let kind: Kind | null = null;
    if (g === T.SAND && h < 0.06) kind = 'ghost';
    else if ((g === T.FLAT || g === T.BAR) && h < 0.07) kind = 'fiddler';
    else if (g === T.SAND && nearWater && h > 0.975) kind = 'piper';
    if (!kind || !free(x, y)) continue;
    const c0 = { x: x * 16 + 4, y: y * 16 + 8 };
    crits.set(i, { kind, hx: c0.x, hy: c0.y, x: c0.x, y: c0.y, tx: c0.x, ty: c0.y, wait: hash2(x, y, 152) * 3, hidden: false, out: 0, right: h * 1000 % 2 < 1, moving: false });
  }

  for (const [i, c] of crits) {
    const tx = i % m.def.w, ty = Math.floor(i / m.def.w);
    if (tx < x0 - 2 || tx > x1 + 2 || ty < y0 - 2 || ty > y1 + 2) { crits.delete(i); continue; }
    const home = m.ground(tx, ty);
    const flooded = wet(home);
    // Ghost crabs keep to their holes in the heat of the day, mostly.
    const shy = c.kind === 'ghost' && !darkish && hash2(tx, ty, 153) < 0.4;
    const dist = Math.hypot(c.x + 4 - px, c.y + 3 - py);
    if (c.kind === 'piper') {
      if (flooded) { c.hidden = true; } else c.hidden = false;
      if (dist < 34) {
        // Run ahead of you along the beach.
        const ax = (c.x - px) / (dist || 1), ay = (c.y - py) / (dist || 1);
        c.tx = c.x + ax * 30; c.ty = c.y + ay * 14; c.wait = 0;
      }
    } else if (flooded || shy) {
      c.hidden = true; c.x = c.hx; c.y = c.hy; c.out = 0;
    } else if (c.hidden) {
      c.out += dt;
      if (dist > 52 && c.out > 1.5) { c.hidden = false; c.out = 0; c.wait = 0.6; }
    } else if (dist < 34) {
      // Bolt for the burrow.
      c.tx = c.hx; c.ty = c.hy; c.wait = 0;
      if (Math.hypot(c.x - c.hx, c.y - c.hy) < 2) { c.hidden = true; c.out = 0; }
    }
    if (!c.hidden) {
      const ddx = c.tx - c.x, ddy = c.ty - c.y, d = Math.hypot(ddx, ddy);
      const speed = c.kind === 'piper' ? 46 : dist < 34 ? 64 : 26;
      if (d > 0.6) {
        const step = Math.min(d, speed * dt);
        c.x += (ddx / d) * step; c.y += (ddy / d) * step; c.moving = true;
        if (Math.abs(ddx) > 0.3) c.right = ddx > 0;
      } else {
        c.moving = false;
        c.wait -= dt;
        if (c.wait <= 0) {
          // Pick a new dry spot within reach of home.
          for (let k = 0; k < 6; k++) {
            const nx = c.hx + (Math.random() * 2 - 1) * (c.kind === 'piper' ? 26 : 18), ny = c.hy + (Math.random() * 2 - 1) * 8;
            const gx = Math.floor((nx + 4) / 16), gy = Math.floor((ny + 4) / 16);
            if (gx < 0 || gy < 0 || gx >= m.def.w || gy >= m.def.h) continue;
            if (!dryBeach(m.ground(gx, gy)) || !free(gx, gy)) continue;
            c.tx = nx; c.ty = ny; break;
          }
          c.wait = 0.4 + Math.random() * (c.kind === 'piper' ? 1.2 : 2.6);
        }
      }
    }
    const fr = c.moving ? Math.floor(time * (c.kind === 'piper' ? 14 : 10)) % 2 : 0;
    const hx = c.hx - cx, hy = c.hy - cy;
    if (c.kind !== 'piper' && !flooded) out.push({ y: c.hy - 8, fn: (g) => g.drawImage(CS.hole[0], hx, hy + 4) });
    if (c.hidden) continue;
    const img = (c.kind === 'ghost' ? CS.ghost : c.kind === 'fiddler' ? CS.fiddler : CS.piper)[fr];
    const sx = Math.round(c.x - cx), sy = Math.round(c.y - cy);
    const flip = c.kind !== 'ghost' && !c.right;
    out.push({ y: c.y + 2, fn: (g) => {
      if (flip) { g.save(); g.translate(sx + img.width, sy); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); }
      else g.drawImage(img, sx, sy);
    } });
  }
  return out;
}
