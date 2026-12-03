/**
 * Life on the High Barrens, drawn into the depth-sorted list (decorative only):
 *
 *   - The village flock summering on the upper heath (spring to fall): sheep drift
 *     and graze round a spot that changes from day to day, and amble off when you
 *     walk into them.
 *   - Groundhogs at their burrows on the grassy ground, by day: out feeding, up on
 *     their haunches when you come near, and down the hole if you keep coming.
 *   - Ravens wheeling over the crags and the Front, their shadows sliding over the rock.
 *
 * State (positions) is kept per map and rebuilt on arrival, like shore.ts.
 */
import { drawBreathing } from '../graphics/breathe';
import type { Game } from './game';
import { T, O } from '../data/tiles';
import { AL } from '../graphics/alpineSprites';
import { hash2 } from '../util';
import { P, hex } from '../graphics/palette';

type Drawable = { y: number; fn: (g: CanvasRenderingContext2D) => void };
interface Sheep { x: number; y: number; tx: number; ty: number; wait: number; graze: boolean; right: boolean; moving: boolean }
interface Hog { hx: number; hy: number; x: number; y: number; tx: number; ty: number; wait: number; hidden: boolean; out: number; alert: boolean; right: boolean; moving: boolean }

let mapId = '';
let day = -1;
let last = 0;
const flock: Sheep[] = [];
const hogs = new Map<number, Hog>();

const LIFE_MAPS: ReadonlySet<string> = new Set(['BARRENS_PLATEAU', 'BARRENS_CRAGS', 'BARRENS_VILLAGE']);
/** Where the flock might be grazing today on the plateau's upper heath. */
const PASTURES: ReadonlyArray<[number, number]> = [[44, 16], [20, 14], [54, 22], [26, 22], [48, 8]];

export function alpineDrawables(game: Game, time: number, cx: number, cy: number): Drawable[] {
  const m = game.cur;
  const out: Drawable[] = [];
  if (!LIFE_MAPS.has(m.id)) return out;
  const season = Math.floor((game.clock.day - 1) / 28) % 4;
  if (mapId !== m.id || day !== game.clock.day) {
    mapId = m.id; day = game.clock.day; last = time;
    flock.length = 0; hogs.clear();
    if (m.id === 'BARRENS_PLATEAU' && season !== 3) {
      const [px0, py0] = PASTURES[Math.floor(hash2(game.clock.day, 3, 161) * PASTURES.length)];
      for (let k = 0; k < 9; k++) {
        for (let t = 0; t < 12; t++) {
          const sx = px0 * 16 + (hash2(k, t, 162) - 0.5) * 120, sy = py0 * 16 + (hash2(k, t, 163) - 0.5) * 70;
          if (!grazeable(game, sx, sy)) continue;
          flock.push({ x: sx, y: sy, tx: sx, ty: sy, wait: hash2(k, 0, 164) * 4, graze: true, right: hash2(k, 1, 164) < 0.5, moving: false });
          break;
        }
      }
    }
  }
  const dt = Math.min(0.1, Math.max(0, time - last)); last = time;
  const pl = game.player;
  const px = pl.x + 8, py = pl.y + 12;
  const phase = game.clock.phase();

  // The flock.
  if (flock.length) {
    let fx = 0, fy = 0;
    for (const s of flock) { fx += s.x; fy += s.y; }
    fx /= flock.length; fy /= flock.length;
    for (const s of flock) {
      const d = Math.hypot(s.x - px, s.y - py);
      if (d < 30 && !s.moving) {
        // Amble away from you, staying with the others.
        const ax = (s.x - px) / (d || 1), ay = (s.y - py) / (d || 1);
        const nx = s.x + ax * 26 + (fx - s.x) * 0.15, ny = s.y + ay * 18 + (fy - s.y) * 0.15;
        if (grazeable(game, nx, ny)) { s.tx = nx; s.ty = ny; s.graze = false; s.wait = 0.5; }
      }
      const ddx = s.tx - s.x, ddy = s.ty - s.y, dd = Math.hypot(ddx, ddy);
      if (dd > 0.6) {
        const step = Math.min(dd, (d < 30 ? 30 : 9) * dt);
        s.x += (ddx / dd) * step; s.y += (ddy / dd) * step; s.moving = true;
        if (Math.abs(ddx) > 0.3) s.right = ddx > 0;
      } else {
        s.moving = false;
        s.wait -= dt;
        if (s.wait <= 0) {
          if (Math.random() < 0.55) { s.graze = !s.graze; s.wait = 2 + Math.random() * 5; }
          else {
            const nx = s.x + (Math.random() - 0.5) * 40 + (fx - s.x) * 0.3, ny = s.y + (Math.random() - 0.5) * 24 + (fy - s.y) * 0.3;
            if (grazeable(game, nx, ny)) { s.tx = nx; s.ty = ny; s.graze = false; }
            s.wait = 1 + Math.random() * 3;
          }
        }
      }
      const sx = Math.round(s.x - cx - 8), sy = Math.round(s.y - cy - 10);
      if (sx < -20 || sy < -20 || sx > game.w + 20 || sy > game.h + 20) continue;
      const img = AL.sheep[s.moving ? Math.floor(time * 6) % 2 : s.graze ? 2 : 0];
      const flip = !s.right;
      out.push({ y: s.y + 2, fn: (g) => {
        g.globalAlpha = 0.25; g.fillStyle = hex(P.VOID); g.fillRect(sx + 3, sy + 12, 11, 2); g.globalAlpha = 1;
        if (flip) { g.save(); g.translate(sx + img.width, sy); g.scale(-1, 1); if (s.moving) g.drawImage(img, 0, 0); else drawBreathing(g, img, 0, 0, time, s.tx * 0.013); g.restore(); }
        else if (s.moving) g.drawImage(img, sx, sy);
        else drawBreathing(g, img, sx, sy, time, s.tx * 0.013);
      } });
    }
  }

  // Groundhogs: by day, on grass, round their burrows.
  const x0 = Math.max(0, Math.floor(cx / 16) - 1), y0 = Math.max(0, Math.floor(cy / 16) - 1);
  const x1 = Math.min(m.def.w - 1, Math.ceil((cx + game.w) / 16) + 1), y1 = Math.min(m.def.h - 1, Math.ceil((cy + game.h) / 16) + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = m.idx(x, y);
    if (hogs.has(i) || m.ground(x, y) !== T.GRASS || m.obj(x, y) !== O.NONE || hash2(x, y, 171) > (m.id === 'BARRENS_VILLAGE' ? 0.006 : 0.014)) continue;
    const hx = x * 16 + 2, hy = y * 16 + 8;
    hogs.set(i, { hx, hy, x: hx, y: hy, tx: hx, ty: hy, wait: hash2(x, y, 172) * 3, hidden: phase !== 'day', out: 0, alert: false, right: hash2(x, y, 173) < 0.5, moving: false });
  }
  for (const [i, h] of hogs) {
    const tx = i % m.def.w, ty = Math.floor(i / m.def.w);
    if (tx < x0 - 2 || tx > x1 + 2 || ty < y0 - 2 || ty > y1 + 2) { hogs.delete(i); continue; }
    const dist = Math.hypot(h.x + 5 - px, h.y + 4 - py);
    if (phase !== 'day') { h.hidden = true; h.x = h.hx; h.y = h.hy; }
    else if (h.hidden) {
      h.out += dt;
      if (dist > 64 && h.out > 3) { h.hidden = false; h.out = 0; h.wait = 1; h.alert = true; }
    } else if (dist < 30) {
      h.tx = h.hx; h.ty = h.hy; h.alert = false; h.wait = 0;
      if (Math.hypot(h.x - h.hx, h.y - h.hy) < 2) { h.hidden = true; h.out = 0; }
    } else if (dist < 56) {
      if (!h.alert && !h.moving) h.alert = true;
    } else if (h.alert && dist > 70) h.alert = false;
    if (!h.hidden) {
      const ddx = h.tx - h.x, ddy = h.ty - h.y, d = Math.hypot(ddx, ddy);
      if (d > 0.6 && !(h.alert && dist >= 30)) {
        const step = Math.min(d, (dist < 30 ? 60 : 14) * dt);
        h.x += (ddx / d) * step; h.y += (ddy / d) * step; h.moving = true;
        if (Math.abs(ddx) > 0.3) h.right = ddx > 0;
      } else {
        h.moving = false;
        h.wait -= dt;
        if (h.wait <= 0 && !h.alert) {
          const nx = h.hx + (Math.random() - 0.5) * 36, ny = h.hy + (Math.random() - 0.5) * 16;
          const gx = Math.floor((nx + 5) / 16), gy = Math.floor((ny + 5) / 16);
          if (gx >= 0 && gy >= 0 && gx < m.def.w && gy < m.def.h && m.ground(gx, gy) === T.GRASS && m.obj(gx, gy) === O.NONE) { h.tx = nx; h.ty = ny; }
          h.wait = 1.5 + Math.random() * 4;
        }
      }
    }
    const bx = h.hx - cx - 1, by = h.hy - cy + 3;
    out.push({ y: h.hy - 8, fn: (g) => g.drawImage(AL.burrow[0], bx, by) });
    if (h.hidden) continue;
    const img = AL.hog[h.alert && !h.moving ? 0 : 1 + (h.moving ? Math.floor(time * 9) % 2 : 0)];
    const sx = Math.round(h.x - cx), sy = Math.round(h.y - cy - 2);
    const flip = !h.right;
    out.push({ y: h.y + 2, fn: (g) => {
      if (flip) { g.save(); g.translate(sx + img.width, sy); g.scale(-1, 1); g.drawImage(img, 0, 0); g.restore(); }
      else g.drawImage(img, sx, sy);
    } });
  }

  // Ravens wheeling on the updraft: over the crags all day, over the Front by day.
  if (m.id !== 'BARRENS_VILLAGE' && phase !== 'night') {
    const centres: Array<[number, number]> = m.id === 'BARRENS_CRAGS' ? [[30, 22], [44, 8], [14, 10]] : [[60, 30], [40, 33]];
    centres.forEach(([rx, ry], k) => {
      const t = time * (0.22 + k * 0.05) + k * 2.1;
      const wx = rx * 16 + Math.cos(t) * (70 + k * 14), wy = ry * 16 + Math.sin(t) * (42 + k * 8);
      const sx = Math.round(wx - cx), sy = Math.round(wy - cy);
      if (sx < -60 || sy < -90 || sx > game.w + 60 || sy > game.h + 60) return;
      const img = AL.raven[Math.floor(time * (Math.sin(t * 3) > 0.6 ? 7 : 1.5) + k) % 2];
      out.push({ y: 1e9, fn: (g) => {
        g.globalAlpha = 0.18; g.fillStyle = hex(P.VOID); g.fillRect(sx + 2, sy + 40, 9, 2); g.fillRect(sx + 5, sy + 39, 3, 1); g.globalAlpha = 1;
        g.drawImage(img, sx, sy);
      } });
    });
  }
  return out;
}

/** Open grass or heath a sheep can stand on (pixel coords of its feet). */
function grazeable(game: Game, x: number, y: number): boolean {
  const m = game.cur;
  const gx = Math.floor(x / 16), gy = Math.floor(y / 16);
  if (gx < 1 || gy < 1 || gx >= m.def.w - 1 || gy >= m.def.h - 1) return false;
  const g = m.ground(gx, gy), o = m.obj(gx, gy);
  return (g === T.GRASS || g === T.ROCKY) && (o === O.NONE || o === O.BLUEBERRY || o === O.TALLGRASS);
}
