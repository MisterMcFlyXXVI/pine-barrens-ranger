/**
 * Little life: butterflies over meadows by day, fireflies at dusk, dragonflies
 * over water, frogs that plop off the bank as you come near, dawn mist and
 * ripples on creeks, and leaves drifting down in the fall. Mostly stateless,
 * derived from tile hashes and the clock, so nothing needs saving.
 */
import type { Game } from '../engine/game';
import { O, T } from '../data/tiles';
import { hash2 } from '../util';
import { hex, P } from './palette';
import { sfx } from '../audio/sfx';

const WATERY = new Set<number>([T.WATER, T.SHALLOW, T.SPRING]);
const MEADOW_OBJ = new Set<number>([O.TALLGRASS, O.FLOWERS, O.THISTLE, O.ASTER, O.CHICORY, O.QUEEN_ANNE, O.FORGET_ME_NOT]);
const BUTTERFLY = [P.LANTERN, P.FOG, P.AMBER, P.MIST, P.MOON];

/** Frogs that have jumped in: tile index -> time they come back. Reset on map change. */
const frogGone = new Map<number, number>();
let frogMap = '';
let lastChime = 0;
/** Backyard chickens in town: home tile and whether it's a white hen (else a red one). */
const CHICKENS: Array<[number, number, boolean]> = [[40, 54, true], [42, 53, false], [39, 56, true], [43, 55, true], [20, 51, true], [16, 50, false]];

export interface View { x0: number; x1: number; y0: number; y1: number; cx: number; cy: number; season: number; time: number }

const dot = (g: CanvasRenderingContext2D, x: number, y: number, c: number, w = 1, h = 1) => { g.fillStyle = hex(c); g.fillRect(Math.round(x), Math.round(y), w, h); };

/** Drawn above the world but under the lighting tint. */
export function drawAmbient(game: Game, g: CanvasRenderingContext2D, v: View): void {
  const m = game.cur;
  if (m.def.indoor) return;
  if (frogMap !== m.id) { frogGone.clear(); frogMap = m.id; }
  const { x0, x1, y0, y1, cx, cy, season, time } = v;
  const phase = game.clock.phase();
  const mins = game.clock.minutes;
  const w = game.weatherNow();
  const wet = w === 'RAIN' || w === 'STORM' || w === 'SNOW';
  const day = phase === 'day';
  const warm = season < 3;
  const p = game.player;
  const ptx = (p.x + 8) / 16, pty = (p.y + 8) / 16;

  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const gr = m.ground(x, y), o = m.obj(x, y);
    const h = hash2(x, y, 77);
    const bx = x * 16 - cx, by = y * 16 - cy;
    if (WATERY.has(gr)) {
      // Ripples: a ring that spreads and fades every few seconds.
      if (h < 0.025 && season !== 3) {
        const t = (time * 0.4 + h * 40) % 1;
        const r = 1 + t * 5;
        g.globalAlpha = (1 - t) * 0.8;
        for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; dot(g, bx + 8 + Math.cos(a) * r, by + 8 + Math.sin(a) * r * 0.55, P.MIST); }
        g.globalAlpha = 1;
      }
      // Dawn mist off the water before 8 o'clock.
      if (mins < 480 && h < 0.5) {
        const fade = Math.min(1, (480 - mins) / 60);
        const drift = Math.sin(time * 0.3 + h * 20) * 6;
        g.globalAlpha = 0.18 * fade;
        g.fillStyle = hex(P.FOG);
        g.fillRect(Math.round(bx - 6 + drift), by + 3, 28, 5);
        g.fillRect(Math.round(bx + drift * 0.5), by - 2, 18, 4);
        g.globalAlpha = 1;
      }
      // Dragonflies dart over the water by day.
      if (day && warm && !wet && h > 0.975) {
        const hop = Math.floor(time / 1.3 + h * 9);
        const k = (time / 1.3 + h * 9) % 1;
        const ax = hash2(hop, x, 5) * 40 - 20, ay = hash2(hop, y, 6) * 24 - 16;
        const nx = hash2(hop + 1, x, 5) * 40 - 20, ny = hash2(hop + 1, y, 6) * 24 - 16;
        const e = k < 0.75 ? 0 : (k - 0.75) * 4;
        const dx = bx + 8 + ax + (nx - ax) * e, dy = by + ay + (ny - ay) * e;
        dot(g, dx, dy, P.TWILIGHT, 4, 1); dot(g, dx + 3, dy, P.MIST);
        if (Math.floor(time * 20) % 2) { dot(g, dx + 1, dy - 1, P.FOG); dot(g, dx + 2, dy - 1, P.FOG); }
        else { dot(g, dx + 1, dy + 1, P.FOG); dot(g, dx + 2, dy + 1, P.FOG); }
      }
      continue;
    }
    // Frogs on the bank: they plop into the water when you get close.
    if (warm && !wet && phase !== 'witching' && (gr === T.BOG || gr === T.GRASS || gr === T.CLOVER) && o === O.NONE && h < 0.06) {
      const toWater = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => WATERY.has(m.ground(x + dx, y + dy)));
      if (toWater) {
        const i = m.idx(x, y);
        const gone = frogGone.get(i) ?? 0;
        if (gone > time) { /* in the water */ }
        else if (Math.hypot(ptx - x - 0.5, pty - y - 0.5) < 2.4) {
          frogGone.set(i, time + 40 + h * 200);
          const wx = (x + toWater[0]) * 16 + 8, wy = (y + toWater[1]) * 16 + 8;
          game.particles.splash(wx, wy);
          sfx.plop();
        } else {
          const fx = bx + 6 + toWater[0] * 3, fy = by + 9 + toWater[1] * 3;
          const puff = Math.floor(time * 1.5 + h * 50) % 5 === 0;
          dot(g, fx, fy + 1, P.PINE, 5, 2); dot(g, fx, fy, P.MOSS, 5, 2);
          dot(g, fx + 1, fy - 1, P.FERN); dot(g, fx + 3, fy - 1, P.FERN);
          if (puff) dot(g, fx + 1, fy + 2, P.FOG, 3, 1); // throat puff
        }
      }
    }
    // Butterflies over the meadow flowers by day.
    if (day && warm && !wet && (gr === T.CLOVER || MEADOW_OBJ.has(o)) && h > 0.955) {
      const c = BUTTERFLY[Math.floor(h * 1000) % BUTTERFLY.length];
      const t = time * 0.8 + h * 30;
      const fx = bx + 8 + Math.sin(t) * 14 + Math.sin(t * 2.3) * 4, fy = by - 4 + Math.cos(t * 1.3) * 7;
      const open = Math.floor(time * 9 + h * 7) % 2 === 0;
      if (open) { dot(g, fx - 2, fy - 1, c, 2, 2); dot(g, fx + 1, fy - 1, c, 2, 2); }
      else { dot(g, fx - 1, fy - 2, c, 1, 2); dot(g, fx + 1, fy - 2, c, 1, 2); }
      dot(g, fx, fy - 1, P.VOID, 1, 2);
    }
    // Cicadas: summer days in the grass and pines, a tiny amber speck with buzzing wings.
    if (season === 1 && day && !wet && (gr === T.GRASS || gr === T.FOREST || gr === T.CLOVER) && o === O.NONE && h > 0.992 && h < 0.995) {
      const t = time * 2 + h * 60;
      const fx = bx + 4 + Math.sin(t) * 8, fy = by + 6 + Math.cos(t * 1.3) * 5;
      const wing = Math.floor(time * 30 + h * 20) % 2;
      dot(g, fx, fy, P.AMBER, 2, 1);
      if (wing) { dot(g, fx - 2, fy, P.FOG, 2, 1); dot(g, fx + 2, fy, P.FOG, 2, 1); }
      dot(g, fx, fy - 1, P.SHADOW);
    }
    // Porch wind chimes ring now and then when you're nearby.
    if (o === O.CHIMES && time - lastChime > (wet ? 2.5 : 6) && Math.hypot(ptx - x, pty - y) < 5 && Math.random() < (wet ? 0.04 : 0.01)) { lastChime = time; sfx.chimes(); }
  }

  // Chickens scratching around the backyards in town by day; they scatter from you.
  if (m.id === 'PINE_HOLLOW_TOWN' && (phase === 'day' || phase === 'dusk') && w !== 'STORM') {
    CHICKENS.forEach(([hx, hy, hen], k) => {
      const t = time * 0.22 + k * 3.7;
      const seg = Math.floor(t), f = t - seg;
      const wp = (n: number): [number, number] => [hx + hash2(n, k, 61) * 4 - 2, hy + hash2(n, k, 62) * 2.4 - 1.2];
      const [ax, ay] = wp(seg), [bx2, by2] = wp(seg + 1);
      const e = f < 0.6 ? 0 : (f - 0.6) / 0.4;
      let fx = (ax + (bx2 - ax) * e) * 16, fy = (ay + (by2 - ay) * e) * 16;
      // Scatter: push away from the player.
      const dxp = fx + 8 - (p.x + 8), dyp = fy + 8 - (p.y + 8), dp = Math.hypot(dxp, dyp);
      if (dp < 30 && dp > 0.1) { fx += (dxp / dp) * (30 - dp); fy += (dyp / dp) * (30 - dp) * 0.6; }
      const sx = Math.round(fx - cx + 4), sy = Math.round(fy - cy + 8);
      if (sx < -10 || sy < -10 || sx > game.w + 10 || sy > game.h + 10) return;
      const left = (e > 0 ? bx2 - ax : Math.sin(seg + k)) < 0;
      const peck = e === 0 && Math.floor(time * 3 + k) % 4 === 0;
      const body = hen ? P.FOG : P.AMBER, d = left ? -1 : 1;
      g.globalAlpha = 0.35; dot(g, sx, sy + 5, P.VOID, 6, 1); g.globalAlpha = 1;
      dot(g, sx, sy, body, 6, 4); dot(g, sx + (left ? 5 : -1), sy - 1, hen ? P.MIST : P.RUST, 2, 3); // tail
      const hx2 = left ? sx - 1 : sx + 5, hy2 = peck ? sy + 2 : sy - 2;
      dot(g, hx2, hy2, body, 2, 2); dot(g, hx2 + (left ? 0 : 1), hy2 - 1, P.RED); dot(g, hx2 + d * 2 + (left ? 1 : -1), hy2 + 1, P.AMBER);
      dot(g, sx + 2, sy + 4, P.AMBER, 1, 1); dot(g, sx + 4, sy + 4, P.AMBER, 1, 1);
    });
  }

  // Wild turkeys: spring and fall days, scratching in the Old Growth, Pine Trail and Ridge.
  if ((season === 0 || season === 2) && (phase === 'day' || phase === 'dusk') && !wet && (m.id === 'OLD_GROWTH_AND_SAWMILL' || m.id === 'PINE_TRAIL_AND_ORCHARD' || m.id === 'RADIO_RIDGE_AND_CROSSROADS')) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (m.obj(x, y) !== O.NONE) continue;
      const gr = m.ground(x, y);
      if (gr !== T.GRASS && gr !== T.FOREST && gr !== T.CLOVER) continue;
      const h = hash2(x, y, 211);
      if (h > 0.0016) continue;
      const bx2 = x * 16 - cx, by2 = y * 16 - cy;
      if (Math.hypot(bx2 + 8 - (p.x + 8 - cx), by2 + 8 - (p.y + 8 - cy)) < 24) continue;
      const t = time * 0.45 + h * 400;
      const wx = Math.round(bx2 + 1 + Math.sin(t) * 5), wy = Math.round(by2 + 2 + Math.cos(t * 0.7) * 2);
      if (wx < -12 || wy < -12 || wx > game.w + 12 || wy > game.h + 12) continue;
      const peck = Math.floor(time * 2.2 + h * 50) % 5 === 0;
      const flip = Math.cos(t) < 0;
      dot(g, wx + 2, wy + 8, P.AMBER); dot(g, wx + 5, wy + 8, P.AMBER);
      dot(g, wx + (flip ? 7 : -1), wy + 1, P.RUST, 4, 4); dot(g, wx + (flip ? 8 : 0), wy + 2, P.CRAN, 2, 2);
      dot(g, wx + 1, wy + 2, P.FOREST, 6, 4); dot(g, wx + 2, wy + 3, P.PINE, 4, 2);
      const hx2 = flip ? wx - 1 : wx + 5;
      dot(g, hx2, peck ? wy + 5 : wy - 1, P.PINE, 2, 3); dot(g, hx2, peck ? wy + 4 : wy - 2, P.FOG, 2, 2);
      dot(g, hx2, peck ? wy + 5 : wy - 1, P.RED); dot(g, hx2 + (flip ? -1 : 1), peck ? wy + 5 : wy - 1, P.AMBER);
    }
  }

  // Canada geese crossing the sky in spring and fall, in a loose V. Their path is
  // anchored to the map (wrapping around the view), not the screen, so their speed
  // does not depend on which way the player travels.
  if ((season === 0 || season === 2) && (phase === 'day' || phase === 'dusk') && w !== 'RAIN' && w !== 'STORM' && w !== 'SNOW' && w !== 'FOG') {
    const cycle = 46;
    const k = (time % cycle) / cycle;
    if (k < 0.32) {
      const dir = season === 0 ? 1 : -1;
      const span = game.w + 96, p = k / 0.32;
      const wx = dir > 0 ? -48 + p * span : span - 48 - p * span;
      const lead = (((wx - cx) % span) + span) % span - 48;
      const baseY = 26 + Math.sin(time * 0.7) * 8;
      for (let i = 0; i < 7; i++) {
        const rank = Math.ceil(i / 2), side = i === 0 ? 0 : (i % 2 ? -1 : 1);
        const gx = Math.round(lead - dir * rank * 6), gy = Math.round(baseY + side * rank * 3 + Math.sin(time * 2 + i));
        const flap = Math.floor(time * 6 + i) % 2;
        dot(g, gx, gy + 1, P.SHADOW, 2, 1);
        dot(g, gx - 1, gy + (flap ? 0 : 2), P.VOID); dot(g, gx + 2, gy + (flap ? 0 : 2), P.VOID);
        dot(g, gx - 1, gy, P.MIST, 4, 1);
        dot(g, gx - 2, gy + (flap ? 1 : -1), P.FOG); dot(g, gx + 3, gy + (flap ? 1 : -1), P.FOG);
      }
    }
  }

  // Leaves drifting down in the fall: anchored to the map, wrapping around the view.
  if (season === 2 && !wet) {
    const n = m.id === 'PINE_HOLLOW_TOWN' ? 6 : 14;
    const spanW = game.w + 20, spanH = game.h + 20;
    for (let k = 0; k < n; k++) {
      const s1 = hash2(k, 3, 91), s2 = hash2(k, 7, 92);
      const fall = 14 + s2 * 12;
      const wy = s1 * 400 + time * fall;
      const wx = s2 * 600 + time * 9 + Math.sin(time * 1.4 + k) * 10;
      const yy = ((((wy - cy) % spanH) + spanH) % spanH) - 10;
      const xx = ((((wx - cx) % spanW) + spanW) % spanW) - 10;
      const c = [P.AMBER, P.RUST, P.CRAN, P.LANTERN][k % 4];
      const flip = Math.floor(time * 3 + k) % 2;
      dot(g, xx, yy, c, flip ? 2 : 1, flip ? 1 : 2);
    }
  }
}

/** Fireflies glow over the grass on warm evenings; drawn on top of the night lighting. */
export function drawFireflies(game: Game, g: CanvasRenderingContext2D, v: View): void {
  const m = game.cur;
  if (m.def.indoor || v.season > 1) return;
  const phase = game.clock.phase();
  if (phase === 'day' || phase === 'witching') return;
  const w = game.weatherNow();
  if (w === 'RAIN' || w === 'STORM') return;
  const { x0, x1, y0, y1, cx, cy, time } = v;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const gr = m.ground(x, y);
    if (!(gr === T.GRASS || gr === T.CLOVER || gr === T.FOREST || gr === T.BOG)) continue;
    const h = hash2(x, y, 55);
    if (h > 0.22) continue;
    const t = time * 0.5 + h * 100;
    const glow = Math.sin(time * 1.7 + h * 60);
    if (glow < 0.05) continue;
    const fx = x * 16 - cx + 8 + Math.sin(t) * 10, fy = y * 16 - cy + 4 + Math.cos(t * 0.7) * 6;
    g.globalAlpha = 0.18 * glow;
    dot(g, fx - 2, fy - 2, P.FERN, 5, 5);
    g.globalAlpha = 0.45 * glow;
    dot(g, fx - 1, fy - 1, P.LANTERN, 3, 3);
    g.globalAlpha = Math.min(1, glow + 0.2);
    dot(g, fx, fy, P.LANTERN);
    g.globalAlpha = 1;
  }
}
