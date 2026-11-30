/**
 * Rare-variant effects, drawn around a cryptid frame at integer pixel scale.
 *
 * Albino: slow frost motes rising through the silhouette.
 * Static-Charged: short jagged arcs snapping around the body.
 *
 * Everything is a pure function of (time, id, variant), so there is no state to
 * update and no allocation per frame. Drawn in screen pixels so the sparks are
 * not swallowed by the sprite's 24x24 outline.
 */
import { hex, P } from './palette';
import { hash2 } from '../util';
import type { Variant } from '../data/cryptids';

export interface FxBox {
  /** Screen position of the sprite's top-left corner. */
  x: number;
  y: number;
  /** On-screen size of the 24x24 frame. */
  w: number;
  h: number;
  /** Pixels per sprite pixel (2-4 in the encounter). */
  scale: number;
  time: number;
  seed?: number;
}

export function drawCryptidFx(g: CanvasRenderingContext2D, variant: Variant, box: FxBox): void {
  if (variant === 'normal') return;
  const s = Math.max(1, Math.round(box.scale));
  const px = (x: number, y: number, color: number, size = 1) => {
    g.fillStyle = hex(color);
    g.fillRect(Math.round(box.x + x * box.scale), Math.round(box.y + y * box.scale), size * s, size * s);
  };
  const seed = box.seed ?? 5;

  if (variant === 'albino') {
    // Frost motes drift up around the body; each has its own speed and sway.
    for (let i = 0; i < 5; i++) {
      const r1 = hash2(i, seed, 17);
      const r2 = hash2(i, seed + 3, 29);
      const sx = 3.5 + r1 * 17;
      const cycle = (box.time * (2.4 + r2 * 2.6) + i * 7.3 + r1 * 11) % (box.h / box.scale + 6);
      const sy = 25 - cycle;
      if (sy < -1) continue;
      const wob = Math.sin(box.time * 1.2 + i * 2.1) * 1.2;
      px(sx + wob, sy, P.FOG);
      px(sx + wob, sy + 1, P.MOON);
    }
    // A pale ring at the feet.
    g.fillStyle = hex(P.MOON);
    g.globalAlpha = 0.18;
    g.fillRect(Math.round(box.x + 3 * box.scale), Math.round(box.y + 22.5 * box.scale), Math.round(18 * box.scale), Math.max(1, s));
    g.globalAlpha = 1;
    return;
  }

  // Static-Charged: reseed a handful of arcs every ~1/7 second.
  const k = Math.floor(box.time * 7);
  for (let i = 0; i < 3; i++) {
    const roll = hash2(k, i, 41);
    if (roll < 0.22) continue;
    const ax = 2 + hash2(k, i, 53) * 20;
    const ay = 1 + hash2(k, i, 61) * 21;
    const bx = 2 + hash2(k, i, 71) * 20;
    const by = 1 + hash2(k, i, 83) * 21;
    const steps = 5;
    for (let n = 0; n <= steps; n++) {
      const t = n / steps;
      const jitter = n === 0 || n === steps ? 0 : (hash2(k * 9 + n, i, 97) - 0.5) * 3.2;
      const x = ax + (bx - ax) * t + jitter;
      const y = ay + (by - ay) * t - jitter * 0.5;
      px(x, y, P.MIST);
      if (n === Math.floor(steps / 2)) px(x, y, P.LANTERN);
    }
    px(ax, ay, P.LANTERN);
    px(bx, by, P.LANTERN);
  }
  // Two embers circling the silhouette.
  for (let i = 0; i < 2; i++) {
    const a = box.time * (1.6 + i * 0.5) + i * Math.PI;
    const cx = 12 + Math.cos(a) * (10 + i);
    const cy = 12 + Math.sin(a) * (9 + i);
    px(cx, cy, i ? P.MIST : P.LANTERN);
  }
}
