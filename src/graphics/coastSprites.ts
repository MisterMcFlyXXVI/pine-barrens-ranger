/**
 * Tidewater's coastal buildings and shore dressing, drawn from the same 16
 * colours. Houses are `kind: 'house'` structures with variants 10-15, which the
 * renderer finds as STRUCT[`house${variant}`] (day, night):
 *
 *   house10  Mrs. Pearce's boarding house: white clapboard, slate hip roof, a
 *            widow's walk, and a glassed-in storm-window porch across the front
 *   house11  the oyster shanty & chandlery: silver shingle, rusted tin gable,
 *            loft hoist, sliding boat door, buoys on the wall
 *   house12  the Ashby stilt house: butter-yellow cottage up on pilings, a long
 *            stair to the porch, a weed line where the '33 water came
 *   house13  a soft-crab shanty out over the water on its own pilings
 *   house14  a waterman's Cape: blue-grey clapboard, red door, window boxes
 *   house15  the old Cedar Island life-saving station, boarded up, its lookout
 *
 * Plus the beached bugeye (CS.bugeye), a deadrise workboat on blocks
 * (CS.deadrise), shore props by meta key (CS[`prop_<key>`]) and the crabs and
 * sandpipers that run the beaches (CS.ghost / CS.fiddler / CS.piper / CS.hole).
 */
import { makeCanvas, Pen, outline, flipH, Canv } from './canvas';
import { P } from './palette';
import { STRUCT } from './sprites';
import { mulberry32 } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, MOON } = P;

/** Coast sprites, keyed by name. */
export const CS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w: number, h: number, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

/* ---------- little building kit ---------- */

/** Clapboard: a base colour with a shadow line every `step` rows. */
function clap(p: Pen, x: number, y: number, w: number, h: number, base: number, line: number, step = 3): void {
  p.rect(x, y, w, h, base);
  for (let yy = y + step - 1; yy < y + h; yy += step) p.hline(x, x + w - 1, yy, line);
}

/** Cedar shakes: staggered courses with joints and a few silver highlights. */
function shakes(p: Pen, x: number, y: number, w: number, h: number, base: number, dark: number, light: number, seed: number): void {
  const r = mulberry32(seed);
  p.rect(x, y, w, h, base);
  for (let yy = y, row = 0; yy < y + h; yy += 4, row++) {
    p.hline(x, x + w - 1, yy + 3, dark);
    for (let xx = x + (row % 2) * 3; xx < x + w; xx += 4 + Math.floor(r() * 3)) p.vline(xx, yy, Math.min(y + h - 1, yy + 3), dark);
    for (let k = 0; k < w / 6; k++) p.px(x + Math.floor(r() * w), yy + 1 + Math.floor(r() * 2), light);
  }
}

/** Board-and-batten siding. */
function batten(p: Pen, x: number, y: number, w: number, h: number, base: number, bat: number, every = 5): void {
  p.rect(x, y, w, h, base);
  for (let xx = x + 2; xx < x + w; xx += every) p.vline(xx, y, y + h - 1, bat);
}

/** A sash window: trim frame, four panes, a sill; lit panes glow lantern-warm. */
function win(p: Pen, x: number, y: number, w: number, h: number, lit: boolean, trim: number = FOG, shutter = -1): void {
  if (shutter >= 0) { p.rect(x - 4, y - 1, 3, h + 2, shutter); p.rect(x + w + 1, y - 1, 3, h + 2, shutter); for (let yy = y + 1; yy < y + h; yy += 2) { p.px(x - 3, yy, SHADOW); p.px(x + w + 2, yy, SHADOW); } }
  p.rect(x - 1, y - 1, w + 2, h + 2, trim);
  p.rect(x, y, w, h, lit ? LANTERN : TWILIGHT);
  if (lit) { p.rect(x + 1, y + 1, w - 2, h - 2, LANTERN); p.px(x + 1, y + h - 2, AMBER); }
  else { p.px(x + 1, y + 1, MIST); p.px(x + 2, y + 1, MOON); p.px(x + 1, y + 2, MIST); }
  p.vline(x + Math.floor(w / 2), y, y + h - 1, trim);
  p.hline(x, x + w - 1, y + Math.floor(h / 2), trim);
  p.hline(x - 2, x + w + 1, y + h + 1, trim);
  p.hline(x - 2, x + w + 1, y + h + 2, SHADOW);
}

/** A trapezoid roof band: top edge [tx0, tx1] at y0 widening to [bx0, bx1] at y1. */
function band(p: Pen, tx0: number, tx1: number, y0: number, bx0: number, bx1: number, y1: number, fill: (x: number, y: number) => number): void {
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0);
    const a = Math.round(tx0 + (bx0 - tx0) * t), b = Math.round(tx1 + (bx1 - tx1) * t);
    for (let x = a; x <= b; x++) p.px(x, y, fill(x, y));
  }
}

/** A tiny 3x5 sign font (just the letters the signs need). */
const GLYPH: Record<string, string> = {
  O: '111101101101111', F: '111100110100100', Y: '101101010010010', S: '111100111001111', T: '111010010010010', E: '111100110100111',
  R: '110101110101101', A: '010101111101101', B: '110101110101110', C: '111100100100111', K: '101101110101101',
  U: '101101101101111', L: '100100100100111', '.': '000000000000010', M: '101111111101101', I: '111010010010111', N: '110101101101101',
};
function letters(p: Pen, text: string, x: number, y: number, c: number): void {
  let cx = x;
  for (const ch of text) {
    const gl = GLYPH[ch];
    if (gl) for (let k = 0; k < 15; k++) if (gl[k] === '1') p.px(cx + (k % 3), y + Math.floor(k / 3), c);
    cx += ch === ' ' ? 2 : 4;
  }
}

/** A cluster of hung floats (buoys) on a wall: painted bands, each its own colours. */
function buoys(p: Pen, x: number, y: number, n: number, seed: number): void {
  const r = mulberry32(seed);
  const sets: Array<[number, number]> = [[RED, FOG], [LANTERN, TWILIGHT], [FERN, FOG], [FOG, RED], [AMBER, PINE], [MIST, LANTERN]];
  for (let k = 0; k < n; k++) {
    const bx = x + k * 6 + Math.floor(r() * 2), by = y + (k % 2) * 5 + Math.floor(r() * 2);
    const [a, b2] = sets[Math.floor(r() * sets.length)];
    p.vline(bx + 2, by - 3, by, SHADOW);
    p.ellipse(bx + 2, by + 4, 2.4, 3.6, a);
    p.hline(bx, bx + 4, by + 4, b2); p.px(bx + 1, by + 2, MOON);
  }
}

/** A life ring: red and white quarters. */
function lifeRing(p: Pen, cx: number, cy: number): void {
  for (let a = 0; a < 32; a++) {
    const t = (a / 32) * Math.PI * 2;
    for (const rr of [3.2, 4.2]) p.px(Math.round(cx + Math.cos(t) * rr), Math.round(cy + Math.sin(t) * rr), Math.floor(a / 4) % 2 ? RED : FOG);
  }
}

/* ---------- house10: Mrs. Pearce's boarding house ---------- */
function boarding(lit: boolean): Canv {
  return art((p) => {
    // Chimneys at either end.
    for (const cx0 of [12, 78]) { p.rect(cx0, 4, 7, 22, RUST); for (let y = 6; y < 26; y += 3) p.hline(cx0, cx0 + 6, y, CRAN); p.rect(cx0 - 1, 3, 9, 2, SHADOW); }
    // Slate hip roof.
    band(p, 30, 66, 12, 2, 94, 35, (x, y) => (y % 3 === 2 ? TWILIGHT : (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? TWILIGHT : SHADOW));
    p.hline(30, 66, 12, MIST);
    // The widow's walk on the ridge: a railed platform where the captains' wives watched the bay.
    p.rect(34, 11, 29, 2, FOG); p.hline(33, 63, 5, FOG); p.hline(33, 63, 6, MIST);
    for (let x = 34; x <= 62; x += 3) p.vline(x, 6, 10, FOG);
    p.vline(33, 5, 12, MOON); p.vline(63, 5, 12, MOON);
    // Two dormers.
    for (const dx of [16, 68]) {
      band(p, dx + 6, dx + 6, 15, dx, dx + 12, 21, () => SHADOW);
      p.rect(dx + 1, 21, 11, 12, FOG); win(p, dx + 3, 23, 7, 8, lit && dx === 16);
    }
    p.hline(1, 95, 35, FOG); p.hline(1, 95, 36, MOON);
    // The house: two storeys of white clapboard with corner boards.
    clap(p, 3, 37, 90, 46, FOG, MIST);
    p.rect(3, 37, 3, 46, MOON); p.rect(90, 37, 3, 46, MOON);
    for (const [wx, lx] of [[11, false], [31, lit], [59, false], [79, lit]] as Array<[number, boolean]>) win(p, wx, 44, 8, 13, lx, MOON, PINE);
    // The storm-window porch: a shed roof, then a wall of glass the width of the house.
    band(p, 4, 92, 80, 1, 95, 86, (x, y) => (x % 4 === 0 ? MIST : y === 86 ? FOG : TWILIGHT));
    p.hline(1, 95, 87, MOON);
    p.rect(3, 88, 90, 26, FOG);
    for (let x = 5; x < 91; x += 11) {
      if (x + 9 > 48 && x < 64) continue; // the door
      const g0 = lit ? LANTERN : MIST, g1 = lit ? AMBER : TWILIGHT;
      p.rect(x, 90, 9, 14, g0); p.hline(x, x + 8, 96, FOG);
      p.rect(x, 97, 9, 7, g1);
      if (!lit) { p.line(x + 1, 94, x + 4, 91, MOON); p.line(x + 3, 103, x + 7, 98, MIST); p.px(x + 7, 91, MOON); }
      else { p.px(x + 2, 99, LANTERN); p.rect(x + 3, 100, 3, 4, SHADOW); } // somebody reading on the porch
    }
    // Kickboards under the glass, and the storm door with its own panes.
    for (let x = 5; x < 91; x += 11) { if (x + 9 > 48 && x < 64) continue; p.rect(x + 1, 106, 7, 6, MIST); p.rect(x + 2, 107, 5, 4, FOG); }
    p.rect(50, 89, 13, 25, MOON); p.rect(52, 91, 9, 11, lit ? LANTERN : MIST); p.hline(52, 60, 96, MOON);
    if (!lit) p.line(53, 99, 58, 92, MOON);
    p.rect(52, 104, 9, 8, FOG); p.px(59, 103, AMBER);
    // Brick foundation, steps, and hydrangeas either side.
    p.rect(3, 114, 90, 6, RUST); for (let x = 4; x < 92; x += 5) p.vline(x, 114, 119, CRAN);
    for (let s = 0; s < 3; s++) p.rect(47 - s, 114 + s * 2, 19 + s * 2, 2, s % 2 ? RUST : AMBER);
    for (const hx of [38, 72]) {
      p.ellipse(hx, 114, 7, 5, FOREST); p.ellipse(hx, 113, 6, 3.6, MOSS);
      for (const [ox, oy] of [[-4, -2], [0, -3], [3, 0], [-2, 1], [4, -3]]) { p.ellipse(hx + ox, 112 + oy, 1.8, 1.4, MIST); p.px(hx + ox, 111 + oy, MOON); p.px(hx + ox + 1, 112 + oy, TWILIGHT); }
    }
    // A hanging ROOMS board under the porch eave.
    p.vline(72, 86, 88, SHADOW); p.vline(88, 86, 88, SHADOW);
    p.rect(70, 88, 21, 8, LANTERN); p.hline(70, 90, 95, AMBER);
    letters(p, 'ROOMS', 71, 90, CRAN);
  }, 96, 120);
}

/* ---------- house11: oyster shanty & chandlery ---------- */
function chandlery(lit: boolean): Canv {
  return art((p) => {
    // Rusted tin gable roof with ribs.
    band(p, 48, 48, 2, -2, 97, 40, (x, y) => (x % 4 === 0 ? AMBER : (x * 3 + y * 7) % 23 === 0 ? CRAN : RUST));
    for (let x = 0; x < 96; x += 2) p.px(x, 40, SHADOW);
    // Gable end: silver shingle, the loft door and its hoist.
    shakes(p, 12, 26, 72, 15, MIST, TWILIGHT, FOG, 611);
    band(p, 48, 48, 9, 13, 83, 26, (x, y) => ((y + Math.floor(x / 4)) % 4 === 0 ? TWILIGHT : MIST));
    p.rect(42, 18, 12, 18, AMBER); for (let x = 44; x < 54; x += 3) p.vline(x, 18, 35, RUST); p.line(42, 18, 53, 35, RUST);
    p.rect(46, 8, 4, 3, SHADOW); p.rect(40, 9, 18, 2, RUST); p.vline(56, 11, 30, SHADOW); p.ellipse(56, 31, 2, 2, AMBER);
    // The walls: weathered silver shingle.
    shakes(p, 1, 41, 94, 63, MIST, TWILIGHT, FOG, 612);
    // The big sign board.
    p.rect(17, 43, 62, 11, LANTERN); p.rect(17, 43, 62, 1, AMBER); p.hline(17, 78, 53, AMBER);
    letters(p, 'OYSTERS', 20, 46, RED); letters(p, 'TACKLE', 51, 46, TWILIGHT);
    // The sliding boat door on its track.
    p.hline(4, 40, 57, SHADOW);
    p.rect(6, 58, 28, 46, AMBER); for (let x = 8; x < 34; x += 4) p.vline(x, 58, 103, RUST);
    p.line(7, 59, 32, 102, CRAN); p.line(32, 59, 7, 102, CRAN); p.rect(6, 58, 28, 2, RUST);
    // The shop door, its lamp, a life ring and a window.
    p.rect(48, 68, 16, 36, FOG); p.rect(50, 70, 12, 34, RED); p.rect(52, 72, 8, 9, lit ? LANTERN : TWILIGHT); p.vline(56, 72, 80, FOG);
    p.px(60, 88, LANTERN);
    p.rect(65, 62, 3, 6, SHADOW); p.rect(64, 64, 5, 5, lit ? LANTERN : AMBER); p.px(66, 66, lit ? MOON : LANTERN);
    lifeRing(p, 41, 70);
    win(p, 73, 62, 14, 13, lit);
    buoys(p, 70, 84, 4, 613);
    // A heap of oyster shell at the corner, and the sill.
    p.hline(1, 94, 104, SHADOW); p.hline(1, 94, 105, PINE);
    for (const [ox, oy, rr] of [[86, 103, 8], [78, 105, 5], [92, 105, 5]] as const) {
      p.ellipse(ox, oy, rr, rr * 0.55, MIST);
      for (let k = 0; k < rr * 2; k++) p.px(ox - rr + 1 + ((k * 7) % (rr * 2 - 1)), oy - 1 + (k % 3) - 1, k % 3 ? FOG : MOON);
    }
  }, 96, 108);
}

/* ---------- house12: the stilt house ---------- */
function stilts(lit: boolean): Canv {
  return art((p) => {
    // Pilings, cross-bracing and the weed line where the August storm of '33 put four feet of bay in the parlor.
    for (const x of [5, 25, 52, 71]) {
      p.rect(x, 70, 5, 56, SHADOW); p.vline(x + 1, 70, 125, PINE); p.vline(x + 4, 70, 125, VOID);
      p.rect(x, 108, 5, 4, MOSS); p.px(x + 2, 112, FERN); p.px(x + 1, 113, MOSS);
      for (const yy of [114, 117, 121]) p.px(x + 1 + (yy % 3), yy, FOG);
    }
    p.line(10, 74, 25, 104, RUST); p.line(25, 74, 10, 104, RUST);
    p.line(57, 74, 71, 104, RUST); p.line(71, 74, 57, 104, RUST);
    // Underneath: an upturned skiff on horses, and a coil of line.
    p.ellipse(62, 118, 10, 3, PINE); p.ellipse(62, 117, 9, 2, FOREST); p.hline(54, 70, 118, AMBER);
    p.rect(54, 120, 2, 6, AMBER); p.rect(68, 120, 2, 6, AMBER);
    p.ellipse(44, 124, 4, 1.6, AMBER); p.ellipse(44, 124, 2, 0.8, SHADOW);
    // The floor joists and porch deck.
    p.rect(0, 66, 80, 5, AMBER); for (let x = 1; x < 80; x += 4) p.vline(x, 66, 70, RUST); p.hline(0, 79, 70, CRAN);
    // The cottage: butter-yellow clapboard, white corners, blue shutters.
    clap(p, 3, 26, 74, 40, LANTERN, AMBER);
    p.rect(3, 26, 3, 40, FOG); p.rect(74, 26, 3, 40, FOG);
    win(p, 12, 36, 10, 13, lit, FOG, TWILIGHT);
    win(p, 58, 36, 10, 13, false, FOG, TWILIGHT);
    p.rect(34, 40, 13, 26, FOG); p.rect(36, 42, 9, 24, TWILIGHT); p.rect(37, 44, 7, 7, lit ? LANTERN : MIST); p.px(43, 55, LANTERN);
    // Tin hip roof and a stovepipe.
    band(p, 22, 58, 8, -1, 81, 26, (x) => (x % 4 === 1 ? MIST : TWILIGHT));
    p.hline(-1, 81, 26, FOG); p.hline(22, 58, 8, MIST);
    p.rect(62, 0, 3, 14, SHADOW); p.rect(61, 0, 5, 2, VOID);
    // The porch railing and a rocker, a wind chime, a pot of geraniums.
    p.hline(0, 79, 56, FOG); p.hline(0, 79, 57, MIST);
    for (let x = 0; x < 80; x += 3) if (x < 30 || x > 50) p.vline(x, 57, 65, FOG);
    p.rect(52, 52, 2, 13, RUST); p.rect(52, 58, 8, 2, RUST); p.line(51, 65, 60, 65, CRAN); p.vline(59, 60, 64, RUST);
    p.vline(28, 27, 31, SHADOW); for (const dx of [-2, 0, 2]) p.vline(28 + dx, 32, 35 + (dx & 1), MOON);
    p.rect(22, 61, 5, 4, RUST); p.ellipse(24, 60, 3, 2, FOREST); p.px(23, 59, RED); p.px(25, 59, RED);
    // The long stair down to the ground, landing at the front door below.
    for (let i = 0; i < 14; i++) {
      const y = 126 - i * 4, x0 = 33 - i * 2;
      p.rect(x0, y, 14, 2, AMBER); p.hline(x0, x0 + 13, y + 2, RUST);
    }
    p.line(31, 127, 5, 71, RUST); p.line(48, 127, 22, 71, RUST);
    p.line(48, 118, 22, 62, FOG); p.line(30, 118, 4, 62, MIST);
  }, 80, 128);
}

/* ---------- house13: a soft-crab shanty over the water ---------- */
function crabShanty(lit: boolean): Canv {
  return art((p) => {
    // Pilings into the water, slick with weed.
    for (const x of [3, 20, 39, 56]) {
      p.rect(x, 50, 5, 28, SHADOW); p.vline(x + 1, 50, 77, PINE);
      p.rect(x, 68, 5, 4, MOSS); p.px(x + 3, 72, FERN);
      p.hline(x - 2, x + 6, 77, MIST); p.px(x - 3, 78, FOG); p.px(x + 7, 78, FOG);
    }
    // The deck all round, with a rail.
    p.rect(0, 46, 64, 5, AMBER); for (let x = 2; x < 64; x += 4) p.vline(x, 46, 50, RUST); p.hline(0, 63, 50, CRAN);
    // Faded red board-and-batten, a tin shed roof.
    batten(p, 7, 16, 50, 30, RUST, CRAN);
    band(p, 4, 60, 8, 3, 61, 16, (x, y) => (x % 4 === 0 ? MIST : y < 10 ? MIST : TWILIGHT));
    p.hline(3, 61, 16, FOG);
    // A SOFT CRABS board, the door, a bulb on a wire, a window.
    p.rect(9, 19, 21, 7, FOG); letters(p, 'SOFT', 10, 20, RED);
    p.rect(30, 26, 12, 20, AMBER); for (let x = 32; x < 42; x += 3) p.vline(x, 26, 45, RUST); p.px(39, 36, SHADOW);
    p.vline(36, 17, 21, SHADOW); p.ellipse(36, 23, 1.6, 2, lit ? MOON : LANTERN); p.px(36, 22, lit ? LANTERN : FOG);
    win(p, 45, 26, 9, 9, lit);
    // Crab pots stacked on the deck, and a shedding float tied off below.
    for (const [x, y] of [[1, 37], [1, 31], [52, 38]] as const) { p.rect(x, y, 8, 7, SHADOW); for (let k = 0; k < 8; k += 2) p.vline(x + k, y, y + 6, MIST); p.hline(x, x + 7, y + 3, MIST); p.px(x + 4, y + 1, RED); }
    p.rect(10, 74, 22, 4, AMBER); p.hline(10, 31, 74, LANTERN); for (let x = 12; x < 31; x += 4) p.vline(x, 74, 77, RUST);
    p.line(20, 51, 18, 74, SHADOW);
  }, 64, 80);
}

/* ---------- house14: the waterman's Cape ---------- */
function cape(lit: boolean): Canv {
  return art((p) => {
    // Centre chimney and a steep shingle roof.
    p.rect(36, 0, 8, 14, RUST); for (let y = 2; y < 14; y += 3) p.hline(36, 43, y, CRAN); p.rect(35, 0, 10, 2, SHADOW);
    band(p, 14, 66, 8, -2, 82, 40, (x, y) => (y % 4 === 3 ? PINE : (x + Math.floor(y / 4) * 3) % 7 === 0 ? PINE : SHADOW));
    p.hline(14, 66, 8, FOREST);
    // A gable dormer.
    band(p, 40, 40, 14, 31, 49, 22, () => SHADOW);
    p.rect(32, 22, 17, 14, FOG); win(p, 36, 24, 9, 9, lit);
    p.hline(-2, 82, 40, FOG); p.hline(-2, 82, 41, MOON);
    // Blue-grey clapboard, white corners, window boxes, the red door with its fanlight.
    clap(p, 2, 42, 76, 54, TWILIGHT, SHADOW);
    p.rect(2, 42, 3, 54, FOG); p.rect(75, 42, 3, 54, FOG);
    for (const wx of [11, 59]) {
      win(p, wx, 52, 11, 15, lit && wx === 59);
      p.rect(wx - 2, 70, 15, 4, RUST); p.hline(wx - 2, wx + 12, 70, AMBER);
      for (let k = 0; k < 6; k++) { p.px(wx - 1 + k * 2, 69, k % 2 ? FERN : MOSS); p.px(wx + k * 2, 68, k % 3 ? RED : LANTERN); }
    }
    p.rect(33, 58, 15, 38, FOG); p.rect(35, 63, 11, 33, RED); p.rect(36, 65, 9, 12, CRAN); p.rect(37, 66, 7, 10, RED);
    band(p, 40, 40, 58, 35, 45, 62, () => (lit ? LANTERN : MIST)); p.px(44, 82, LANTERN);
    lifeRing(p, 54, 50);
    buoys(p, 63, 80, 2, 614);
    // Stoop, foundation, and pots stacked against the wall.
    p.rect(2, 94, 76, 4, MIST); for (let x = 3; x < 78; x += 6) p.vline(x, 94, 97, TWILIGHT);
    p.rect(31, 96, 19, 2, AMBER); p.rect(29, 98, 23, 2, RUST);
    for (const [x, y] of [[4, 88], [4, 81], [12, 88]] as const) { p.rect(x, y, 8, 7, SHADOW); for (let k = 0; k < 8; k += 2) p.vline(x + k, y, y + 6, MIST); p.hline(x, x + 7, y + 3, MIST); p.px(x + 4, y + 1, RED); }
  }, 80, 100);
}

/* ---------- house15: the Cedar Island life-saving station ---------- */
function lifesaving(): Canv {
  return art((p) => {
    // The lookout on the ridge, its glass long gone.
    band(p, 40, 40, 0, 29, 51, 7, (x) => (x % 3 === 0 ? PINE : SHADOW));
    batten(p, 31, 8, 19, 18, AMBER, RUST, 4);
    for (const wx of [33, 41]) { p.rect(wx, 11, 6, 7, VOID); p.px(wx + 1, 12, SHADOW); }
    p.hline(28, 52, 18, FOG); for (let x = 28; x <= 52; x += 3) p.vline(x, 19, 24, FOG); p.hline(28, 52, 24, FOG);
    // Steep weathered roof with a hole through to the rafters.
    band(p, 22, 58, 24, -1, 81, 56, (x, y) => (y % 4 === 3 ? SHADOW : (x + Math.floor(y / 4) * 2) % 6 === 0 ? SHADOW : PINE));
    p.ellipse(64, 40, 6, 4, VOID); for (const rx of [60, 64, 68]) p.vline(rx, 37, 43, RUST);
    p.hline(-1, 81, 56, FOG);
    // Faded board-and-batten.
    batten(p, 1, 57, 78, 61, AMBER, RUST);
    for (let k = 0; k < 40; k++) p.px((k * 37) % 78 + 1, 58 + ((k * 13) % 60), LANTERN);
    // The boat-room doors, sprung on their hinges, and a boarded door and window.
    p.rect(4, 76, 26, 42, SHADOW);
    p.rect(5, 77, 12, 41, RUST); for (let x = 7; x < 17; x += 3) p.vline(x, 77, 117, CRAN);
    p.rect(18, 79, 11, 39, RUST); for (let x = 20; x < 29; x += 3) p.vline(x, 79, 117, CRAN);
    p.rect(3, 67, 28, 7, FOG); letters(p, 'U.S.L.S.S.', 5, 68, TWILIGHT);
    p.rect(33, 84, 14, 34, SHADOW); p.line(33, 86, 46, 116, AMBER); p.line(46, 86, 33, 116, AMBER); p.line(34, 86, 47, 116, RUST);
    p.rect(54, 72, 18, 18, SHADOW);
    for (const y of [74, 79, 84]) { p.rect(53, y, 20, 3, AMBER); p.hline(53, 72, y + 2, RUST); }
    // Sand drifted against the foot.
    p.ellipse(12, 120, 13, 4, LANTERN); p.ellipse(68, 121, 12, 3, LANTERN); p.ellipse(12, 119, 9, 2, AMBER);
    p.line(66, 118, 70, 110, FOREST); p.line(68, 118, 73, 111, MOSS); p.line(15, 117, 13, 109, FOREST);
  }, 80, 124);
}

/* ---------- the beached bugeye ---------- */
function bugeye(): Canv {
  return art((p) => {
    // Rigging first, so the hull sits in front of it: a snapped foremast, a mainmast stump, slack lines.
    p.line(48, 30, 37, 2, RUST); p.line(49, 30, 38, 2, CRAN); p.px(37, 1, AMBER); p.px(39, 3, AMBER);
    p.line(74, 18, 76, 6, RUST); p.line(75, 18, 77, 6, CRAN);
    p.line(38, 4, 88, 22, SHADOW); p.line(38, 4, 14, 30, SHADOW); p.line(76, 7, 92, 26, SHADOW);
    p.line(41, 9, 44, 20, SHADOW); p.line(44, 20, 43, 26, SHADOW);
    // The hull, lying over on her side, stern up the beach.
    for (let x = 30; x < 94; x++) {
      const top = Math.round(26 - (x - 30) * 0.12 + Math.sin(x * 0.08) * 1.5);
      for (let y = top; y < 48; y++) {
        const plank = (y - top) % 4 === 3;
        p.px(x, y, plank ? RUST : (x * 5 + y * 3) % 31 === 0 ? LANTERN : AMBER);
      }
      p.px(x, top, FOG); p.px(x, top + 1, MIST);
      if ((x * 7) % 13 === 0) for (let y = top + 6; y < 44; y += 5) p.px(x, y, SHADOW);
    }
    // A faded white stripe along her side, peeling.
    for (let x = 32; x < 92; x++) if ((x * 11) % 9 > 2) p.px(x, 31 - Math.round((x - 30) * 0.12), FOG);
    // Planks stove in toward the bow: dark gaps.
    for (const [x, y, w, h] of [[34, 34, 8, 6], [44, 38, 6, 5], [56, 40, 4, 3]] as const) { p.rect(x, y, w, h, VOID); p.hline(x, x + w - 1, y + h, SHADOW); }
    // The bow, broken away: just the ribs standing out of the sand.
    for (const [i, rx] of [4, 10, 16, 22, 28].entries()) {
      const top = 22 + i;
      for (let y = top; y < 48; y++) {
        const t = (y - top) / (48 - top);
        const x = Math.round(rx + 4 * Math.sin(t * Math.PI * 0.5) - 2 * t);
        p.px(x, y, RUST); p.px(x + 1, y, AMBER);
      }
      p.px(rx, top - 1, CRAN);
    }
    p.hline(2, 92, 47, SHADOW); p.hline(2, 92, 48, PINE); // the keel line
    // The deckhouse aft, its window dark, her name board on the stern.
    p.rect(62, 12, 20, 12, AMBER); p.rect(62, 12, 20, 2, FOG); for (let x = 64; x < 82; x += 4) p.vline(x, 14, 23, RUST);
    p.rect(66, 16, 5, 4, VOID); p.rect(74, 16, 5, 4, SHADOW);
    p.rect(80, 30, 13, 6, FOG); for (let x = 81; x < 92; x += 2) p.px(x, 32 + (x % 3 === 0 ? 1 : 0), TWILIGHT);
    // Weed and barnacles along her waterline.
    for (let x = 6; x < 92; x++) { if ((x * 3) % 5 < 2) p.px(x, 45, MOSS); if ((x * 7) % 11 === 0) p.px(x, 43, FOG); if ((x * 5) % 13 === 0) p.px(x, 44, FERN); }
    // Sand drifted up over her lower strakes.
    for (let x = 0; x < 96; x++) {
      const s = Math.round(48 - 3.5 - 3 * Math.sin(x * 0.11 + 1) - (x > 60 ? 1 : 0));
      for (let y = s; y < 56; y++) p.px(x, y, y === s ? LANTERN : y < s + 3 ? LANTERN : (x + y) % 7 === 0 ? FOG : AMBER);
    }
    for (const [x, y] of [[12, 52], [40, 51], [70, 53], [86, 50]]) { p.px(x, y, FOG); p.px(x + 1, y, MOON); }
  }, 96, 56);
}

/* ---------- a deadrise workboat up on blocks ---------- */
function deadrise(): Canv {
  return art((p) => {
    p.ellipse(16, 22, 15, 2, SHADOW);
    for (const x of [6, 22]) { p.rect(x, 17, 5, 5, AMBER); p.hline(x, x + 4, 19, RUST); }
    // Hull: a sharp bow to the left, white topsides, a red bottom, a blue boot stripe.
    for (let x = 1; x < 31; x++) {
      const bow = Math.max(0, 7 - x);
      const top = 8 + Math.floor(bow / 2), bot = 17 - Math.floor(bow / 1.5);
      for (let y = top; y <= bot; y++) p.px(x, y, y < 13 ? FOG : y === 13 ? TWILIGHT : RED);
      if (bot >= 14) p.px(x, bot, CRAN);
    }
    p.hline(2, 30, 8, MOON); p.hline(4, 30, 12, MIST);
    // The cuddy and wheelhouse forward, a mast with a flag.
    p.rect(8, 2, 11, 7, FOG); p.rect(8, 1, 12, 2, MOSS); p.rect(10, 4, 3, 3, TWILIGHT); p.rect(14, 4, 3, 3, TWILIGHT);
    p.vline(24, 0, 8, SHADOW); p.rect(25, 0, 4, 2, RED);
    p.rect(26, 10, 3, 2, AMBER);
    // A paint can on the sand.
    p.rect(28, 18, 3, 4, MIST); p.px(29, 18, RED);
  }, 32, 24);
}

/* ---------- shore props (SCENERY, by meta key) ---------- */
function props(): void {
  // A mail-order parcel on the cabin porch: brown paper, twine, a label.
  CS.prop_parcel = [art((p) => {
    p.rect(3, 7, 10, 7, AMBER); p.rect(3, 7, 10, 1, LANTERN); p.rect(12, 8, 1, 6, RUST); p.rect(3, 13, 10, 1, RUST);
    p.rect(7, 7, 1, 7, FOG); p.rect(3, 10, 10, 1, FOG);
    p.px(6, 6, FOG); p.px(8, 6, FOG); p.px(7, 5, FOG);
    p.rect(9, 11, 3, 2, FOG); p.px(10, 11, SHADOW);
  }, 16, 16)];
  CS.prop_riprap = [0, 1].map((k) => art((p) => {
    const r = mulberry32(620 + k);
    for (let i = 0; i < 5; i++) {
      const x = 2 + Math.floor(r() * 12), y = 6 + Math.floor(r() * 7), rx = 3 + r() * 2.5, ry = 2.4 + r() * 1.6;
      p.ellipse(x, y, rx, ry, i % 2 ? MIST : TWILIGHT); p.ellipse(x - 1, y - 1, rx - 1.5, ry - 1.2, i % 2 ? FOG : MIST); p.px(x + 1, y + 1, SHADOW);
    }
    for (let x = 1; x < 15; x++) if ((x * 3 + k) % 4 === 0) p.px(x, 14, MOSS);
    p.px(5, 13, FERN); p.px(11, 14, FOG);
  }, 16, 16));
  CS.prop_driftwood = [0, 1].map((k) => {
    const c = art((p) => {
      p.ellipse(8, 14, 7, 1.4, AMBER);
      // A silvered log lying on its side: rounded body, split grain, a broken root ball at one end.
      p.rect(3, 9, 10, 4, FOG); p.hline(3, 12, 9, MOON); p.hline(3, 12, 12, MIST);
      p.ellipse(3, 11, 1.6, 2, FOG); p.px(2, 11, AMBER); p.px(3, 10, AMBER);
      for (const x of [5, 8, 11]) p.px(x, 10 + (x % 2), AMBER);
      p.hline(6, 10, 11, LANTERN);
      p.ellipse(13, 10, 2.4, 3, LANTERN); p.px(13, 10, RUST);
      p.line(14, 8, 15, 5, LANTERN); p.line(13, 8, 12, 5, FOG); p.line(15, 11, 15, 13, AMBER);
    }, 16, 16);
    return k ? flipH(c) : c;
  });
  CS.prop_fence = [art((p) => {
    p.ellipse(8, 15, 8, 1.6, LANTERN);
    for (let x = 0; x < 16; x += 2) { const lean = (x * 7) % 3 === 0 ? 1 : 0; p.line(x, 15, x + lean, 5 + (x % 4 === 0 ? 1 : 0), x % 4 ? AMBER : RUST); }
    p.hline(0, 15, 7, SHADOW); p.hline(0, 15, 12, SHADOW);
    p.ellipse(4, 14, 4, 1.6, LANTERN); p.ellipse(12, 14, 3, 1.2, LANTERN);
  }, 16, 16)];
  // A clothesline in two halves: post + first laundry, then laundry + end post. Two frames: the wind.
  const line = (end: boolean, f: number) => art((p) => {
    const px = end ? 13 : 2;
    p.rect(px, 3, 2, 25, AMBER); p.vline(px, 3, 27, RUST); p.hline(px - 2, px + 3, 3, AMBER);
    const sag = (x: number) => 5 + Math.round(Math.sin(((end ? x + 16 : x) / 32) * Math.PI) * 2);
    for (let x = 0; x < 16; x++) p.px(x, sag(x), SHADOW);
    const flap = f ? 1 : 0;
    if (!end) {
      p.rect(5, sag(5) + 1, 7, 8, FOG); p.rect(4 + flap, sag(5) + 2, 2, 4, FOG); p.rect(11 - flap, sag(11) + 2, 2, 4, FOG); p.hline(5, 11, sag(8) + 4, MIST);
      p.px(6, sag(6), RED); p.px(10, sag(10), RED);
    } else {
      p.rect(0, sag(0) + 1, 9, 13 + flap, MIST); for (let y = sag(0) + 3; y < sag(0) + 13; y += 3) p.hline(0, 8, y, TWILIGHT);
      p.vline(9, sag(9) + 1, sag(9) + 12 - flap, FOG);
      p.px(1, sag(1), RED); p.px(8, sag(8), RED);
    }
  }, 16, 28);
  CS.prop_clothes = [line(false, 0), line(false, 1)];
  CS.prop_clothes_end = [line(true, 0), line(true, 1)];
  // A buoy tree: a cedar post hung with every float the family ever lost and found again.
  CS.prop_buoytree = [art((p) => {
    p.ellipse(8, 30, 6, 1.6, SHADOW);
    p.rect(7, 2, 3, 28, AMBER); p.vline(7, 2, 29, RUST);
    for (const [x, y] of [[2, 7], [12, 10], [3, 15], [12, 18], [3, 23]] as const) p.line(8, y - 2, x + 2, y - 3, RUST);
    const cols: Array<[number, number]> = [[RED, FOG], [LANTERN, TWILIGHT], [FERN, FOG], [FOG, RED], [MIST, LANTERN]];
    [[2, 7], [12, 10], [3, 15], [12, 18], [3, 23]].forEach(([x, y], k) => {
      const [a, b2] = cols[k];
      p.ellipse(x + 2, y + 2, 2.4, 3, a); p.hline(x, x + 4, y + 2, b2); p.px(x + 1, y, MOON);
    });
  }, 16, 32)];
  CS.prop_anchor = [art((p) => {
    p.ellipse(8, 14, 6, 1.6, AMBER);
    p.rect(7, 2, 2, 11, RUST); p.hline(4, 11, 4, RUST); p.ellipse(8, 1.5, 2, 1.5, CRAN);
    p.line(3, 10, 7, 13, RUST); p.line(13, 10, 9, 13, RUST); p.px(3, 9, CRAN); p.px(13, 9, CRAN);
    p.px(8, 7, CRAN); p.px(7, 10, AMBER); p.ellipse(8, 14, 4, 1, LANTERN);
  }, 16, 16)];
  CS.prop_shanty_sign = [art((p) => {
    p.rect(3, 8, 2, 8, AMBER); p.rect(11, 8, 2, 8, AMBER);
    p.rect(0, 2, 16, 8, FOG); p.hline(0, 15, 9, MIST);
    letters(p, 'CRABS', 1, 3, RED);
  }, 16, 16)];
}

/* ---------- beach life ---------- */
function critters(): void {
  // Ghost crab: pale, square, eyes on stalks; two leg frames.
  const ghost = (f: number) => art((p) => {
    p.g.translate(1, 1);
    p.rect(2, 3, 6, 4, LANTERN); p.hline(3, 6, 3, FOG); p.px(2, 6, AMBER); p.px(7, 6, AMBER);
    p.vline(3, 1, 2, AMBER); p.vline(6, 1, 2, AMBER); p.px(3, 0, VOID); p.px(6, 0, VOID);
    for (const [x, d] of [[1, -1], [8, 1]] as const) { p.px(x, 4 + f, AMBER); p.px(x + d, 5 + (1 - f), AMBER); p.px(x, 6 - f, AMBER); }
    p.px(1, 2, FOG); p.px(8, 2, FOG);
  }, 12, 10, false);
  CS.ghost = [outline(ghost(0), RUST), outline(ghost(1), RUST)];
  // Fiddler: dark carapace, one big pale claw.
  const fiddler = (f: number) => art((p) => {
    p.g.translate(1, 1);
    p.rect(3, 3, 5, 3, SHADOW); p.hline(4, 6, 3, TWILIGHT); p.px(4, 2, MIST); p.px(6, 2, MIST);
    p.rect(7, 2 + f, 3, 2, LANTERN); p.px(9, 1 + f, FOG); p.px(7, 4, AMBER);
    p.px(1, 3, RUST);
    for (const [x, d] of [[2, -1], [8, 1]] as const) { p.px(x, 5 + f, SHADOW); p.px(x + d, 6 + (1 - f), SHADOW); }
  }, 12, 10, false);
  CS.fiddler = [outline(fiddler(0)), outline(fiddler(1))];
  // Sandpiper: a little grey-brown shorebird; running and standing.
  const piper = (f: number) => art((p) => {
    p.g.translate(1, 1);
    p.ellipse(5, 4, 3, 2, AMBER); p.ellipse(5, 5, 2.4, 1.2, FOG); p.ellipse(7, 2, 1.6, 1.4, AMBER); p.px(7, 2, VOID);
    p.hline(9, 10, 2, SHADOW); p.px(2, 3, RUST);
    if (f) { p.px(4, 7, SHADOW); p.px(6, 6, SHADOW); p.px(7, 7, SHADOW); } else { p.vline(4, 6, 7, SHADOW); p.vline(6, 6, 7, SHADOW); }
  }, 14, 10, false);
  CS.piper = [outline(piper(0), SHADOW), outline(piper(1), SHADOW)];
  CS.hole = [art((p) => { p.ellipse(4, 2, 3.4, 1.6, AMBER); p.ellipse(4, 2, 2.2, 1, RUST); p.ellipse(4, 2, 1.4, 0.6, VOID); p.px(0, 3, AMBER); p.px(8, 1, AMBER); }, 9, 5, false)];
}

export function bakeCoast(): void {
  STRUCT.house10 = [boarding(false), boarding(true)];
  STRUCT.house11 = [chandlery(false), chandlery(true)];
  STRUCT.house12 = [stilts(false), stilts(true)];
  STRUCT.house13 = [crabShanty(false), crabShanty(true)];
  STRUCT.house14 = [cape(false), cape(true)];
  STRUCT.house15 = [lifesaving()];
  CS.bugeye = [bugeye()];
  CS.deadrise = [deadrise()];
  props();
  critters();
}
