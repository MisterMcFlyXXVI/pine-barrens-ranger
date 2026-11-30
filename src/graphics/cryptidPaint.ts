/**
 * The shared cryptid paint pipeline.
 *
 * Sprites are built as a stack of named material masks (wool, hide, bone, horn,
 * eye sockets...), then rendered in one pass: a distance-field normal gives
 * every mass a lit edge, a mid tone and a shadow side; a texture pass adds fur,
 * wool or scale grain; and a selective outline pass draws the contour in each
 * material's own dark line colour instead of a universal black ring.
 *
 * This keeps the strict 16-colour palette and 24x24 grid while giving the art
 * the warm, readable plating the old flat-ellipse sprites were missing.
 */
import { Canv, makeCanvas, Pen } from './canvas';
import { rgbOf } from './palette';
import { hash2 } from '../util';

/** Three-tone ramp plus the colour used for that material's contour. */
export interface Ramp {
  dark: number;
  mid: number;
  light: number;
  line: number;
  /** Flat materials (mist, metal highlights) skip shading. */
  flat?: boolean;
}
export type Ramps = Record<string, Ramp>;
export type Texture = 'fur' | 'wool' | 'scale' | 'smooth';

export interface PaintOpts {
  /** Direction toward the key light, screen space. Defaults to upper-left. */
  light?: [number, number];
  textures?: Record<string, Texture>;
  seed?: number;
}

function norm(v: [number, number]): [number, number] {
  const l = Math.hypot(v[0], v[1]) || 1;
  return [v[0] / l, v[1] / l];
}

/** Chamfer distance to the nearest empty pixel, so every mass gets a local normal. */
function distanceField(mask: Uint8Array, w: number, h: number): Float32Array {
  const d = new Float32Array(w * h);
  const INF = 999;
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? INF : 0;
  const D = Math.SQRT2;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!mask[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 1);
      if (y > 0) v = Math.min(v, d[i - w] + 1);
      if (x > 0 && y > 0) v = Math.min(v, d[i - w - 1] + D);
      if (x < w - 1 && y > 0) v = Math.min(v, d[i - w + 1] + D);
      d[i] = v;
    }
  }
  for (let y = h - 1; y >= 0; y--) {
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!mask[i]) continue;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
      if (y < h - 1) v = Math.min(v, d[i + w] + 1);
      if (x < w - 1 && y < h - 1) v = Math.min(v, d[i + w + 1] + D);
      if (x > 0 && y < h - 1) v = Math.min(v, d[i + w - 1] + D);
      d[i] = v;
    }
  }
  return d;
}

/** A 24x24 material-mask canvas. Draw shapes with `use(name)`, then `render()`. */
export class Paint {
  readonly w: number;
  readonly h: number;
  private mat: Int16Array;
  private index = new Map<string, number>();
  private names: string[] = [];
  private cur = -1;

  constructor(w = 24, h = 24) {
    this.w = w;
    this.h = h;
    this.mat = new Int16Array(w * h).fill(-1);
  }

  /** Make `name` the active material for the next shapes. */
  use(name: string): this {
    let id = this.index.get(name);
    if (id === undefined) {
      id = this.names.length;
      this.index.set(name, id);
      this.names.push(name);
    }
    this.cur = id;
    return this;
  }

  px(x: number, y: number): void {
    x = Math.floor(x); y = Math.floor(y);
    if (this.cur < 0 || x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.mat[y * this.w + x] = this.cur;
  }

  rect(x: number, y: number, w: number, h: number): void {
    for (let yy = Math.floor(y); yy < Math.floor(y + h); yy++) {
      for (let xx = Math.floor(x); xx < Math.floor(x + w); xx++) this.px(xx, yy);
    }
  }

  hline(x0: number, x1: number, y: number): void {
    const a = Math.min(x0, x1), b = Math.max(x0, x1);
    for (let x = Math.floor(a); x <= Math.floor(b); x++) this.px(x, y);
  }

  vline(x: number, y0: number, y1: number): void {
    const a = Math.min(y0, y1), b = Math.max(y0, y1);
    for (let y = Math.floor(a); y <= Math.floor(b); y++) this.px(x, y);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny <= 1) this.px(x, y);
      }
    }
  }

  /** An ellipse with a gentle radial wobble, so hides and fleece are not perfect ovals. */
  organic(cx: number, cy: number, rx: number, ry: number, seed: number, amp = 0.09): void {
    for (let y = Math.floor(cy - ry * 1.25); y <= Math.ceil(cy + ry * 1.25); y++) {
      for (let x = Math.floor(cx - rx * 1.25); x <= Math.ceil(cx + rx * 1.25); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        const ang = Math.atan2(ny, nx);
        const r = 1 + amp * Math.sin(ang * 3 + seed) + amp * 0.55 * Math.sin(ang * 5 - seed * 1.7);
        if (nx * nx + ny * ny <= r * r) this.px(x, y);
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number): void {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let guard = 0; guard < 256; guard++) {
      this.px(x0, y0);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  thick(x0: number, y0: number, x1: number, y1: number, r: number): void {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= n; i++) this.ellipse(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, r);
  }

  /** Thick polyline through points: arms, tails, antler beams, curled horns. */
  curve(points: ReadonlyArray<readonly [number, number]>, r: number): void {
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay] = points[i], [bx, by] = points[i + 1];
      this.thick(ax, ay, bx, by, r * (1 - (i / Math.max(1, points.length - 1)) * 0.15));
    }
  }

  poly(points: ReadonlyArray<readonly [number, number]>): void {
    if (points.length < 3) return;
    let minY = Infinity, maxY = -Infinity;
    for (const [, y] of points) { minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = 0; x < this.w; x++) {
        let inside = false;
        const px = x + 0.5, py = y + 0.5;
        for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
          const [xi, yi] = points[i], [xj, yj] = points[j];
          if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.px(x, y);
      }
    }
  }

  /** True when a pixel belongs to any material (handy for placing details). */
  has(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h && this.mat[y * this.w + x] >= 0;
  }

  render(ramps: Ramps, opts: PaintOpts = {}): Canv {
    const { w, h } = this;
    const { c, g } = makeCanvas(w, h);
    const img = g.createImageData(w, h);
    const data = img.data;
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < mask.length; i++) mask[i] = this.mat[i] >= 0 ? 1 : 0;
    const depth = distanceField(mask, w, h);
    const [lx, ly] = norm(opts.light ?? [-0.62, -0.78]);
    const seed = opts.seed ?? 11;

    const put = (i: number, color: number) => {
      const [r, gg, b] = rgbOf(color);
      const k = i * 4;
      data[k] = r; data[k + 1] = gg; data[k + 2] = b; data[k + 3] = 255;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const mi = this.mat[i];
        if (mi < 0) continue;
        const name = this.names[mi];
        const ramp = ramps[name] ?? ramps.body;
        if (!ramp) continue;
        let color = ramp.mid;
        if (!ramp.flat) {
          // Outward normal from the mask's distance field; flat interior areas
          // fall back to the mid tone, so shapes read as cel-shaded volumes.
          const dl = x > 0 ? depth[i - 1] : 0;
          const dr = x < w - 1 ? depth[i + 1] : 0;
          const du = y > 0 ? depth[i - w] : 0;
          const dd = y < h - 1 ? depth[i + w] : 0;
          let nx = dl - dr, ny = du - dd;
          const len = Math.hypot(nx, ny);
          if (len > 0) { nx /= len; ny /= len; }
          // Shade as a banded volume: a lit contour of ~2px, a deeper shadow
          // band of ~3px, and a calm mid tone holding the interior together.
          // Fading the normal out by depth stops big masses splitting in half.
          const edge = Math.max(0, 1 - depth[i] / 2.8);
          const lit = (nx * lx + ny * ly) * edge;
          if (lit > 0.18) color = ramp.light;
          else if (lit < -0.26) color = ramp.dark;

          const tex = opts.textures?.[name];
          if (tex && tex !== 'smooth' && depth[i] > 1 && color === ramp.mid) {
            const h1 = hash2(x, y, seed + mi * 31);
            if (tex === 'fur') {
              if (h1 < 0.06) color = ramp.light;
            } else if (tex === 'wool') {
              const clump = hash2(Math.floor(x / 2), Math.floor(y / 2), seed + mi * 17);
              if (clump < 0.18) color = ramp.light;
            } else if (tex === 'scale') {
              if ((y + (x % 2)) % 3 === 0) color = ramp.dark;
            }
          }
        }
        put(i, color);
      }
    }

    // Selective contour: each outline pixel takes the line colour of the
    // material it borders, so wool gets a pine line and horns a cranberry one.
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (mask[i]) continue;
        const counts = new Map<number, number>();
        if (x > 0 && mask[i - 1]) counts.set(this.mat[i - 1], (counts.get(this.mat[i - 1]) ?? 0) + 1);
        if (x < w - 1 && mask[i + 1]) counts.set(this.mat[i + 1], (counts.get(this.mat[i + 1]) ?? 0) + 1);
        if (y > 0 && mask[i - w]) counts.set(this.mat[i - w], (counts.get(this.mat[i - w]) ?? 0) + 1);
        if (y < h - 1 && mask[i + w]) counts.set(this.mat[i + w], (counts.get(this.mat[i + w]) ?? 0) + 1);
        let best = -1, bestCount = 0;
        for (const [m, n] of counts) if (n > bestCount) { best = m; bestCount = n; }
        if (best < 0) continue;
        const ramp = ramps[this.names[best]] ?? ramps.body;
        if (ramp) put(i, ramp.line);
      }
    }

    g.putImageData(img, 0, 0);
    return c;
  }
}

/** Draw a 2-3px expressive eye with a socket, iris, pupil and glint. */
export function eye(p: Pen, x: number, y: number, iris: number, opts: { socket?: number; sclera?: number; glint?: number; closed?: boolean; wide?: boolean } = {}): void {
  const socket = opts.socket;
  if (opts.closed) {
    p.hline(x, x + 2, y, socket ?? iris);
    return;
  }
  if (socket !== undefined) p.hline(x - 1, x + 2, y - 1, socket);
  if (opts.sclera !== undefined) {
    p.rect(x, y, 2, 2, opts.sclera);
    p.px(x + 1, y, iris); p.px(x + 1, y + 1, iris);
    const glint = opts.glint ?? opts.sclera;
    p.px(x, y, glint);
  } else {
    p.rect(x, y, 2, opts.wide ? 3 : 2, iris);
    p.px(x, y, opts.glint ?? iris);
    p.px(x + 1, y + (opts.wide ? 2 : 1), opts.glint ?? iris);
  }
}
