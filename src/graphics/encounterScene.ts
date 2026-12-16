/**
 * What the camcorder sees behind the creature: a region-matched backdrop (ridge lines and misty pines,
 * bog reeds and drift, hemlock trunks, Barrens heath and crags, the Tidewater sea line, mine timbers),
 * lit for the hour (dawn, day, dusk, night with a lantern glow) and layered with the weather
 * (far and near rain, fog banks, snow, storm flashes). Everything is drawn from the 16-colour palette.
 * Pure drawing: no game state, so `Encounter` just hands it a `SceneCtx` each frame.
 */
import { hex, P } from './palette';
import type { Weather } from '../data/weather';

export type Look = 'valley' | 'ridge' | 'woods' | 'bog' | 'heath' | 'crags' | 'coast' | 'bay' | 'mine';
export type Tod = 'dawn' | 'day' | 'dusk' | 'night';

export interface SceneCtx {
  map: string;
  W: number;
  /** Height of the arena (the picture above the text box). */
  H: number;
  horizon: number;
  minutes: number;
  weather: Weather;
  time: number;
  sky: number;
  ground: number;
  /** 0 = wide (1.0x), 1 = tight (2.0x), tweened. Backdrop layers slide apart a little as it grows. */
  zoom: number;
  /** Subject x (the focus point the zoom closes on). */
  cx: number;
  /** Extra mist (0..1) that creeps in as the creature slips away. */
  mist?: number;
}

export function lookOf(map: string): Look {
  if (map === 'RADIO_RIDGE_AND_CROSSROADS') return 'ridge';
  if (map === 'OLD_GROWTH_AND_SAWMILL') return 'woods';
  if (map === 'CRANBERRY_BOG_AND_SPRINGS') return 'bog';
  if (map === 'BARRENS_CRAGS') return 'crags';
  if (map.startsWith('BARRENS')) return 'heath';
  if (map === 'TIDEWATER_BAY') return 'bay';
  if (map.startsWith('TIDEWATER')) return 'coast';
  if (map.includes('MINE') || map === 'COAL_MINE') return 'mine';
  return 'valley';
}

export function todOf(minutes: number): Tod {
  if (minutes < 450) return 'dawn';
  if (minutes < 1080) return 'day';
  if (minutes < 1200) return 'dusk';
  return 'night';
}

/** How much the light has gone: 0 bright day, 1 full dark. Drives vignette and glow strength. */
export function darkness(minutes: number): number {
  const t = todOf(minutes);
  return t === 'night' ? 1 : t === 'dusk' ? 0.55 : t === 'dawn' ? 0.35 : 0;
}

const hsh = (n: number): number => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const fract = (n: number): number => n - Math.floor(n);

function rect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: number, a = 1): void {
  g.globalAlpha = a; g.fillStyle = hex(col);
  g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

const kOf = (c: SceneCtx, depth: number): number => 1 + c.zoom * 0.35 * depth;

/** A far ridge line: noise skyline filled down to the horizon. `jag` makes peaks instead of rolls. */
function ridge(g: CanvasRenderingContext2D, c: SceneCtx, lift: number, amp: number, freq: number, seed: number, col: number, alpha: number, depth: number, jag = false): void {
  const k = kOf(c, depth);
  g.globalAlpha = alpha; g.fillStyle = hex(col);
  for (let x = 0; x < c.W; x += 2) {
    const u = c.cx + (x - c.cx) / k;
    let n = (Math.sin(u * freq + seed) + 0.5 * Math.sin(u * freq * 2.3 + seed * 1.7) + 0.25 * Math.sin(u * freq * 5.1 + seed * 0.3)) / 1.75;
    if (jag) n = 1 - 2 * Math.abs(n);
    const top = Math.round(c.horizon - (lift + amp * (0.5 + 0.5 * n)) * k);
    g.fillRect(x, top, 2, Math.max(1, c.horizon - top));
  }
}

/** A row of tiered pines standing on `baseY`. */
function pineRow(g: CanvasRenderingContext2D, c: SceneCtx, baseY: number, n: number, hmin: number, hmax: number, col: number, alpha: number, depth: number, seed: number): void {
  const k = kOf(c, depth);
  g.globalAlpha = alpha; g.fillStyle = hex(col);
  for (let i = 0; i < n; i++) {
    const x0 = ((i + hsh(i + seed) * 0.8) / n) * c.W * 1.1 - c.W * 0.05;
    const x = Math.round(c.cx + (x0 - c.cx) * k);
    const h = Math.round((hmin + hsh(i * 3 + seed) * (hmax - hmin)) * k);
    const w = h * 0.5;
    for (let r = 0; r < h; r += 2) {
      const t = r / h, tier = (r / (h / 4)) % 1;
      const half = Math.max(1, Math.round((t * w * 0.5) * (1 - 0.2 * tier)));
      g.fillRect(x - half, baseY - h + r, half * 2, 2);
    }
    g.fillRect(x, baseY - 2, 1, 2);
  }
}

/** Soft horizontal mist bands that drift. */
function mistBands(g: CanvasRenderingContext2D, c: SceneCtx, y: number, rows: number, alpha: number, speed: number, col: number = P.FOG): void {
  g.fillStyle = hex(col);
  for (let i = 0; i < rows; i++) {
    const yy = y + i * 7 + Math.round(Math.sin(c.time * 0.5 + i * 1.7) * 2);
    const off = (c.time * speed * (1 + i * 0.25) + i * 53) % (c.W + 80);
    g.globalAlpha = alpha * (1 - i / (rows + 1));
    g.fillRect(0, yy, c.W, 4);
    g.globalAlpha = alpha * 0.9;
    g.fillRect(Math.round(off - 60), yy - 1, 60, 6);
  }
}

function sky(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const { W, horizon } = c;
  rect(g, 0, 0, W, horizon, c.sky);
  // Four bands, lightening toward the horizon in the colour of the hour.
  const band = tod === 'dawn' ? P.AMBER : tod === 'dusk' ? P.RUST : tod === 'night' ? P.TWILIGHT : P.FOG;
  const amax = tod === 'night' ? 0.16 : tod === 'day' ? 0.28 : 0.4;
  for (let i = 0; i < 4; i++) {
    const y0 = Math.round(horizon * (0.4 + i * 0.15));
    rect(g, 0, y0, W, horizon - y0, band, amax / 4);
  }
  if (tod === 'night') {
    for (let i = 0; i < 34; i++) {
      const x = Math.floor(hsh(i * 3.1) * W), y = Math.floor(hsh(i * 7.7 + 1) * horizon * 0.8);
      const tw = Math.sin(c.time * 2 + i) > 0.6 ? 0.35 : 0.9;
      rect(g, x, y, 1, 1, P.MOON, tw);
    }
    const mx = Math.round(W * 0.2), my = Math.round(horizon * 0.34);
    rect(g, mx - 7, my - 7, 14, 14, P.MOON, 0.08);
    rect(g, mx - 5, my - 5, 10, 10, P.MOON, 0.1);
    g.globalAlpha = 1; g.fillStyle = hex(P.MOON);
    g.beginPath(); g.arc(mx, my, 3.5, 0, Math.PI * 2); g.fill();
  } else if (tod === 'dusk' || tod === 'dawn') {
    const sx = Math.round(W * (tod === 'dusk' ? 0.78 : 0.22));
    rect(g, sx - 6, horizon - 9, 12, 9, P.AMBER, 0.2);
    rect(g, sx - 3, horizon - 6, 6, 6, P.LANTERN, 0.45);
  }
  // Cloud smears.
  const cloud = c.weather === 'CLEAR' ? 0.1 : 0.22;
  for (let i = 0; i < 4; i++) {
    const x = ((c.time * (2 + i) + i * 90) % (W + 80)) - 40, y = Math.round(horizon * (0.14 + i * 0.13));
    rect(g, x, y, 34 + i * 10, 3, tod === 'night' ? P.SHADOW : P.FOG, cloud);
  }
  g.globalAlpha = 1;
}

/* ---------------------------- regions ---------------------------- */

function valley(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  ridge(g, c, 6, 20, 0.021, 1.3, night ? P.TWILIGHT : P.MIST, night ? 0.5 : 0.6, 0.2);
  mistBands(g, c, c.horizon - 20, 2, 0.14, 3);
  ridge(g, c, 2, 16, 0.034, 4.1, night ? P.SHADOW : P.FOREST, 0.85, 0.5);
  pineRow(g, c, c.horizon, 16, 14, 26, night ? P.VOID : P.PINE, 0.95, 0.8, 11);
  mistBands(g, c, c.horizon - 8, 2, 0.1, 5);
  pineRow(g, c, c.horizon + 2, 9, 24, 40, night ? P.VOID : P.SHADOW, 1, 1.2, 77);
}

function ridgeLook(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  ridge(g, c, 12, 34, 0.017, 0.7, night ? P.TWILIGHT : P.MIST, 0.55, 0.2, true);
  ridge(g, c, 4, 26, 0.027, 2.9, night ? P.SHADOW : P.TWILIGHT, 0.85, 0.5, true);
  // The radio tower on the far summit, with its blinking lamp.
  const k = kOf(c, 0.4), tx = Math.round(c.cx + (c.W * 0.78 - c.cx) * k), ty = c.horizon - Math.round(46 * k);
  g.globalAlpha = 1; g.fillStyle = hex(night ? P.VOID : P.SHADOW);
  g.fillRect(tx, ty, 1, Math.round(20 * k)); g.fillRect(tx - 2, ty + 5, 5, 1); g.fillRect(tx - 3, ty + 10, 7, 1);
  if (Math.floor(c.time * 1.2) % 2 === 0) rect(g, tx, ty - 1, 1, 1, P.RED, 1);
  ridge(g, c, 0, 18, 0.04, 6.2, night ? P.VOID : P.PINE, 1, 0.9, true);
  mistBands(g, c, c.horizon - 14, 3, 0.18, 7);
}

function woods(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  rect(g, 0, 0, c.W, c.horizon, night ? P.VOID : P.PINE, 0.5);
  // Light shafts through the canopy.
  const shaft = night ? P.MOON : P.LANTERN, sa = night ? 0.05 : tod === 'day' ? 0.1 : 0.14;
  for (let i = 0; i < 4; i++) {
    const x0 = c.W * (0.1 + i * 0.26) + Math.sin(c.time * 0.3 + i) * 3;
    for (let y = 0; y < c.horizon + 12; y += 3) rect(g, x0 + y * 0.28, y, 7 + (i % 2) * 3, 3, shaft, sa);
  }
  // Hemlock trunks at three depths, far to near.
  for (let layer = 0; layer < 3; layer++) {
    const depth = 0.25 + layer * 0.4, k = kOf(c, depth), n = 7 - layer * 2;
    for (let i = 0; i < n; i++) {
      const x0 = ((i + hsh(i + layer * 9) * 0.7) / n) * c.W * 1.1 - c.W * 0.05;
      const x = Math.round(c.cx + (x0 - c.cx) * k), w = Math.round((3 + layer * 3) * k);
      const col = layer === 0 ? (night ? P.SHADOW : P.FOREST) : layer === 1 ? (night ? P.VOID : P.PINE) : (night ? P.VOID : P.SHADOW);
      rect(g, x, 0, w, c.horizon + 4, col, layer === 0 ? 0.7 : 0.95);
      if (layer > 0) rect(g, x + 1, 0, 1, c.horizon + 4, night ? P.SHADOW : P.FOREST, 0.35);
    }
    mistBands(g, c, c.horizon - 12 + layer * 3, 1, 0.12, 3 + layer);
  }
}

function bog(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  ridge(g, c, 3, 9, 0.03, 2.2, night ? P.TWILIGHT : P.MIST, 0.55, 0.2);
  // Willow islands.
  const k = kOf(c, 0.5);
  for (let i = 0; i < 5; i++) {
    const x = Math.round(c.cx + (c.W * (0.08 + i * 0.22 + hsh(i) * 0.06) - c.cx) * k), w = Math.round((16 + hsh(i + 5) * 12) * k);
    rect(g, x - w / 2, c.horizon - 7 * k, w, 7 * k, night ? P.VOID : P.FOREST, 0.9);
    for (let l = 0; l < 4; l++) rect(g, x - w / 2 + l * (w / 4), c.horizon - 3 * k, 1, 10 * k, night ? P.SHADOW : P.MOSS, 0.55);
  }
  // Standing water with glints.
  rect(g, 0, c.horizon, c.W, Math.round((c.H - c.horizon) * 0.34), night ? P.SHADOW : P.TWILIGHT, 0.55);
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(hsh(i * 2.3) * c.W), y = c.horizon + 2 + Math.floor(hsh(i * 5.1) * (c.H - c.horizon) * 0.3);
    if (Math.sin(c.time * 1.5 + i * 2) > 0.2) rect(g, x, y, 3, 1, P.MOON, 0.5);
  }
  // Reed clumps on the far bank.
  for (let i = 0; i < 30; i++) {
    const x = Math.round(c.cx + ((i / 30) * c.W * 1.1 - c.cx) * kOf(c, 0.8)), h = 6 + Math.floor(hsh(i + 3) * 9);
    rect(g, x, c.horizon - h + Math.round(Math.sin(c.time + i) * 0.7), 1, h + 2, night ? P.VOID : P.FOREST, 0.9);
  }
  mistBands(g, c, c.horizon - 10, 3, 0.2, 4);
  if (night) for (let i = 0; i < 3; i++) {
    const x = (c.W * (0.2 + i * 0.3) + Math.sin(c.time * 0.6 + i * 2) * 14), y = c.horizon - 6 + Math.cos(c.time * 0.8 + i) * 5;
    rect(g, x - 2, y - 2, 5, 5, P.VIOLET, 0.12); rect(g, x, y, 1, 1, P.MOON, 0.9);
  }
}

function heath(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  ridge(g, c, 4, 22, 0.014, 5.5, night ? P.TWILIGHT : P.MIST, 0.55, 0.2);
  ridge(g, c, 0, 9, 0.025, 1.1, night ? P.SHADOW : P.MOSS, 0.8, 0.5);
  // Wind-flagged spruce: crowns blown to one side.
  const k = kOf(c, 0.9);
  for (let i = 0; i < 6; i++) {
    const x = Math.round(c.cx + (c.W * (0.06 + i * 0.18 + hsh(i + 8) * 0.05) - c.cx) * k), h = Math.round((12 + hsh(i) * 14) * k);
    g.globalAlpha = 1; g.fillStyle = hex(night ? P.VOID : P.PINE);
    g.fillRect(x, c.horizon - h, 1, h + 2);
    for (let r = 0; r < h * 0.7; r += 3) g.fillRect(x + 1, c.horizon - h + r, Math.round(2 + r * 0.25), 2);
  }
  mistBands(g, c, c.horizon - 16, 2, 0.12, 8);
}

function crags(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  const night = tod === 'night';
  ridge(g, c, 8, 26, 0.02, 3.3, night ? P.TWILIGHT : P.MIST, 0.5, 0.2, true);
  // Sandstone fins with strata.
  const k = kOf(c, 0.7);
  for (let i = 0; i < 6; i++) {
    const x = Math.round(c.cx + (c.W * (0.04 + i * 0.19 + hsh(i + 2) * 0.05) - c.cx) * k), w = Math.round((9 + hsh(i + 4) * 10) * k), h = Math.round((24 + hsh(i + 6) * 30) * k);
    rect(g, x, c.horizon - h, w, h + 2, night ? P.SHADOW : P.RUST, 0.95);
    rect(g, x + w - 2, c.horizon - h, 2, h + 2, night ? P.VOID : P.CRAN, 0.7);
    for (let s = 3; s < h; s += 5) rect(g, x, c.horizon - h + s, w, 1, night ? P.VOID : P.CRAN, 0.4);
  }
  for (let i = 0; i < 3; i++) {
    const x = (c.time * (9 + i * 2) + i * 70) % (c.W + 20) - 10, y = c.horizon * (0.3 + i * 0.1) + Math.sin(c.time + i) * 3;
    rect(g, x, y, 2, 1, P.VOID, 0.8); rect(g, x + 2, y + (Math.floor(c.time * 4) % 2 ? -1 : 1), 2, 1, P.VOID, 0.8);
  }
  mistBands(g, c, c.horizon - 12, 2, 0.12, 6);
}

function coast(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod, bay: boolean): void {
  const night = tod === 'night';
  // The sea line: the picture's far third is water, with a sandbar and glints.
  const seaTop = c.horizon - Math.round(c.horizon * 0.2);
  rect(g, 0, seaTop, c.W, c.horizon - seaTop + 2, night ? P.TWILIGHT : P.MIST, 0.7);
  for (let i = 0; i < 18; i++) {
    const x = Math.floor(hsh(i * 3.3) * c.W), y = seaTop + 1 + Math.floor(hsh(i * 7.1) * (c.horizon - seaTop));
    if (Math.sin(c.time * 1.8 + i * 3) > 0.1) rect(g, x, y, 3, 1, night ? P.MOON : P.FOG, 0.55);
  }
  rect(g, Math.round(c.W * 0.55), seaTop - 1, Math.round(c.W * 0.32), 2, night ? P.SHADOW : P.AMBER, 0.55);
  // Point light: a lighthouse on the far shore with a sweeping beam after dark.
  const k = kOf(c, 0.3), lx = Math.round(c.cx + (c.W * 0.84 - c.cx) * k), ly = seaTop - Math.round(24 * k);
  rect(g, lx - 1, ly, 3, Math.round(24 * k), night ? P.SHADOW : P.FOG, 0.9);
  rect(g, lx - 2, ly - 2, 5, 3, night ? P.LANTERN : P.RUST, night ? 0.9 : 0.8);
  if (night || tod === 'dusk') {
    const sweep = Math.sin(c.time * 0.7);
    g.globalAlpha = 0.14; g.fillStyle = hex(P.LANTERN);
    g.beginPath(); g.moveTo(lx, ly - 1); g.lineTo(lx + sweep * c.W * 0.7 - 12, ly - 14); g.lineTo(lx + sweep * c.W * 0.7 + 12, ly + 6); g.closePath(); g.fill();
  }
  if (bay) {
    // Bell buoy bobbing out on the water.
    const bx = Math.round(c.W * 0.3), by = seaTop + 6 + Math.round(Math.sin(c.time * 1.6) * 1);
    rect(g, bx, by - 5, 1, 5, night ? P.VOID : P.SHADOW, 1); rect(g, bx - 2, by, 5, 2, P.RUST, 1);
  } else {
    // Cordgrass along the near bank.
    for (let i = 0; i < 26; i++) {
      const x = Math.round(c.cx + ((i / 26) * c.W * 1.1 - c.cx) * kOf(c, 0.8)), h = 5 + Math.floor(hsh(i + 9) * 7);
      rect(g, x, c.horizon - h + Math.round(Math.sin(c.time * 1.3 + i) * 0.8), 1, h + 2, night ? P.VOID : P.MOSS, 0.9);
    }
  }
  if (!night) for (let i = 0; i < 3; i++) {
    const x = (c.time * (14 + i * 3) + i * 80) % (c.W + 30) - 15, y = c.horizon * (0.25 + i * 0.09) + Math.sin(c.time * 2 + i) * 2;
    rect(g, x, y, 2, 1, P.FOG, 0.9); rect(g, x + 2, y + 1, 2, 1, P.FOG, 0.9);
  }
  mistBands(g, c, seaTop - 6, 3, 0.18, 5);
}

function mine(g: CanvasRenderingContext2D, c: SceneCtx): void {
  const k = kOf(c, 0.6);
  for (let i = 0; i < 5; i++) {
    const x = Math.round(c.cx + (c.W * (0.04 + i * 0.23) - c.cx) * k), w = Math.round(5 * k);
    rect(g, x, 0, w, c.horizon + 6, P.RUST, 0.55);
    rect(g, x - 3 * k, 0, w + 6 * k, 5, P.RUST, 0.55);
  }
  for (let i = 0; i < 4; i++) {
    const x = c.W * (0.15 + i * 0.25), y = c.horizon * 0.6;
    rect(g, x - 5, y - 5, 10, 10, P.AMBER, 0.1 + 0.03 * Math.sin(c.time * 5 + i)); rect(g, x, y, 1, 1, P.LANTERN, 0.9);
  }
}

/* ---------------------------- ground & light ---------------------------- */

function groundPlane(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod, look: Look): void {
  const { W, H, horizon } = c, night = tod === 'night';
  const gcol = look === 'bay' || look === 'coast' ? (night ? P.SHADOW : P.AMBER) : night ? P.PINE : c.ground;
  rect(g, 0, horizon, W, H - horizon, gcol);
  // Darker toward the viewer, with sparse tufts that grow with depth.
  const bands = 5;
  for (let b = 0; b < bands; b++) {
    const y0 = horizon + Math.round(((H - horizon) * b) / bands);
    rect(g, 0, y0, W, 1, P.VOID, 0.06 + b * 0.03);
    const n = 6 + b * 3, k = kOf(c, 0.9 + b * 0.05);
    for (let i = 0; i < n; i++) {
      const x = Math.round(c.cx + ((hsh(i + b * 31) * W * 1.1 - W * 0.05) - c.cx) * k), h = 1 + Math.floor(b * 0.8);
      rect(g, x, y0 + 2 + Math.floor(hsh(i * 7 + b) * 5), 1, h, night ? P.VOID : P.FOREST, 0.5);
    }
  }
}

/** The ranger's lantern (low, off to the left of frame) lights the near ground after dark. */
function lanternGlow(g: CanvasRenderingContext2D, c: SceneCtx, tod: Tod): void {
  if (tod !== 'night' && tod !== 'dusk') return;
  const a = (tod === 'night' ? 0.26 : 0.12) * (0.92 + 0.08 * Math.sin(c.time * 9));
  const gx = c.W * 0.14, gy = c.H * 0.98, r = c.W * 0.55;
  const grd = g.createRadialGradient(gx, gy, 2, gx, gy, r);
  grd.addColorStop(0, 'rgba(244,228,184,1)'); grd.addColorStop(0.45, 'rgba(217,155,82,0.45)'); grd.addColorStop(1, 'rgba(217,155,82,0)');
  g.globalAlpha = a; g.fillStyle = grd; g.fillRect(0, 0, c.W, c.H); g.globalAlpha = 1;
}

/* ---------------------------- public ---------------------------- */

/** Sky, region scenery, ground, lantern glow and the weather that hangs behind the creature. */
export function drawBackdrop(g: CanvasRenderingContext2D, c: SceneCtx): void {
  const tod = todOf(c.minutes), look = lookOf(c.map);
  sky(g, c, tod);
  switch (look) {
    case 'ridge': ridgeLook(g, c, tod); break;
    case 'woods': woods(g, c, tod); break;
    case 'bog': bog(g, c, tod); break;
    case 'heath': heath(g, c, tod); break;
    case 'crags': crags(g, c, tod); break;
    case 'coast': coast(g, c, tod, false); break;
    case 'bay': coast(g, c, tod, true); break;
    case 'mine': mine(g, c); break;
    default: valley(g, c, tod);
  }
  g.globalAlpha = 1;
  groundPlane(g, c, tod, look);
  lanternGlow(g, c, tod);
  // Far weather: a fog bank on the horizon, and a thin sheet of distant rain.
  const w = c.weather;
  if (w === 'FOG') mistBands(g, c, c.horizon - 14, 4, 0.3, 6);
  if (w === 'RAIN' || w === 'STORM') {
    g.fillStyle = hex(P.MIST); g.globalAlpha = 0.3;
    for (let i = 0; i < 36; i++) { const x = (i * 37 + c.time * 70) % c.W, y = (i * 23 + c.time * 150) % c.H; g.fillRect(Math.floor(x), Math.floor(y), 1, 2); }
    mistBands(g, c, c.horizon - 10, 2, 0.14, 9, P.MIST);
  }
  g.globalAlpha = 1;
}

/** In front of the creature: nearer fog veil, long rain streaks, snow, storm flashes, and any creeping mist. */
export function drawAtmosphere(g: CanvasRenderingContext2D, c: SceneCtx): void {
  const w = c.weather;
  if (w === 'FOG') {
    for (let i = 0; i < 3; i++) { g.fillStyle = hex(P.FOG); g.globalAlpha = 0.1; g.fillRect(0, c.horizon - 4 + i * 11 + Math.round(Math.sin(c.time * 0.6 + i) * 3), c.W, 7); }
  } else if (w === 'RAIN' || w === 'STORM') {
    g.fillStyle = hex(P.MIST); g.globalAlpha = 0.55;
    for (let i = 0; i < 26; i++) { const x = (i * 41 + c.time * 120) % c.W, y = (i * 29 + c.time * 300) % c.H; g.fillRect(Math.floor(x), Math.floor(y), 1, 4); }
    if (w === 'STORM') {
      const bucket = Math.floor(c.time * 1.3), f = fract(c.time * 1.3);
      if (hsh(bucket) > 0.78 && f < 0.14) { g.fillStyle = hex(P.FOG); g.globalAlpha = 0.3 * (1 - f / 0.14); g.fillRect(0, 0, c.W, c.H); }
    }
  } else if (w === 'SNOW') {
    g.fillStyle = hex(P.FOG); g.globalAlpha = 1;
    for (let i = 0; i < 34; i++) { const x = (i * 41 + Math.sin(c.time + i) * 6 + c.time * 4) % c.W, y = (i * 17 + c.time * (14 + (i % 3) * 7)) % c.H; g.fillRect(Math.floor(x), Math.floor(y), 1 + (i % 4 === 0 ? 1 : 0), 1 + (i % 4 === 0 ? 1 : 0)); }
  }
  if (c.mist && c.mist > 0) {
    g.fillStyle = hex(P.FOG);
    for (let i = 0; i < 5; i++) { g.globalAlpha = c.mist * 0.28; g.fillRect(0, c.H * 0.3 + i * (c.H * 0.13) + Math.round(Math.sin(c.time * 1.2 + i) * 4), c.W, c.H * 0.1); }
  }
  g.globalAlpha = 1;
}

/** Soft edge darkening that deepens after dark and lifts a little in fog. */
export function drawVignette(g: CanvasRenderingContext2D, W: number, H: number, minutes: number, weather: Weather, extra = 0): void {
  let a = 0.16 + darkness(minutes) * 0.28 + extra;
  if (weather === 'FOG') a -= 0.06;
  a = Math.max(0, Math.min(0.75, a));
  const r = Math.hypot(W, H) * 0.55;
  const grd = g.createRadialGradient(W / 2, H / 2, r * 0.45, W / 2, H / 2, r);
  grd.addColorStop(0, 'rgba(11,19,22,0)'); grd.addColorStop(1, 'rgba(11,19,22,1)');
  g.globalAlpha = a; g.fillStyle = grd; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
}
