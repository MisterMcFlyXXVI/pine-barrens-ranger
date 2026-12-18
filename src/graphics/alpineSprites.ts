/**
 * The High Barrens' village and high-country dressing, drawn from the same 16
 * colours. Houses are `kind: 'house'` structures with variants 20-25, which the
 * renderer finds as STRUCT[`house${variant}`] (day, night):
 *
 *   house20  the Barrens Hutte: a Swiss chalet, whitewashed stone below, a log
 *            storey above, a deep shingle roof weighted with stones, a carved
 *            balcony of heart-cut boards and geraniums
 *   house21  the Kaeserei & Baeckerei: half-timbered (Fachwerk) over a sandstone
 *            shop floor, red tile roof, the bakehouse chimney, a pretzel sign
 *   house22  a small Swiss cottage, shingle-hung, with window boxes everywhere
 *   house23  the hearts house: Allgaeu shingle-clad, a clipped-gable roof, green
 *            shutters with hearts cut in them, a red door and a painted (Lueftlmalerei) panel
 *   house24  the Mountain Hall: a whitewashed hall with painted corners and a
 *            ridge turret under a verdigris onion dome
 *   house25  the moonshiner's slab hut, hidden in the laurel on the plateau
 *
 * Plus scenery by meta key (AL[`prop_<key>`], the O.SCENERY object), sandstone
 * tors (AL.tor, O.TOR), the hay barn (AL.stadel, O.HEUSTADEL) and the critters
 * of the Sods (AL.sheep, AL.hog, AL.burrow, AL.raven).
 */
import { makeCanvas, Pen, outline, flipH, Canv } from './canvas';
import { P } from './palette';
import { STRUCT } from './sprites';
import { mulberry32 } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

/** Alpine sprites, keyed by name. */
export const AL: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w: number, h: number, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

/* ---------- building kit ---------- */

/** Horizontal logs (Strickbau): 4 px courses with a highlight, a shadowed joint and the odd knot. */
function logs(p: Pen, x: number, y: number, w: number, h: number, seed: number, base: number = AMBER, joint: number = RUST): void {
  const r = mulberry32(seed);
  p.rect(x, y, w, h, base);
  for (let yy = y; yy < y + h; yy += 4) {
    p.hline(x, x + w - 1, yy, LANTERN);
    if (yy + 3 < y + h) p.hline(x, x + w - 1, yy + 3, joint);
    for (let k = 0; k < w / 14; k++) { const kx = x + Math.floor(r() * w); p.px(kx, yy + 1, joint); p.px(kx + 1, yy + 2, RUST); }
  }
}

/** Rubble stone, whitewashed: irregular courses with mortar joints. */
function stone(p: Pen, x: number, y: number, w: number, h: number, seed: number, base: number = FOG, joint: number = MIST, high: number = MOON): void {
  const r = mulberry32(seed);
  p.rect(x, y, w, h, base);
  for (let yy = y, row = 0; yy < y + h; row++) {
    const ch = 4 + Math.floor(r() * 3);
    if (yy + ch < y + h) p.hline(x, x + w - 1, yy + ch, joint);
    for (let xx = x + Math.floor(r() * 5); xx < x + w; xx += 5 + Math.floor(r() * 6)) {
      p.vline(xx, yy + 1, Math.min(y + h - 1, yy + ch - 1), joint);
      if (r() < 0.4) p.px(xx + 2, yy + 1, high);
    }
    yy += ch + 1;
  }
}

/** Wood shingles (roof or wall): staggered courses. */
function shingle(p: Pen, x: number, y: number, w: number, h: number, base: number, dark: number, light: number, seed: number, step = 3): void {
  const r = mulberry32(seed);
  for (let yy = y, row = 0; yy < y + h; yy += step, row++) {
    p.rect(x, yy, w, Math.min(step, y + h - yy), base);
    p.hline(x, x + w - 1, Math.min(y + h - 1, yy + step - 1), dark);
    for (let xx = x + (row % 2) * 2; xx < x + w; xx += 3 + Math.floor(r() * 2)) p.vline(xx, yy, Math.min(y + h - 1, yy + step - 1), dark);
    if (r() < 0.7) p.px(x + Math.floor(r() * w), yy, light);
  }
}

/** Fish-scale shingles (the Allgaeu's silvered wall cladding). */
function scales(p: Pen, x: number, y: number, w: number, h: number, base: number, edge: number, light: number): void {
  p.rect(x, y, w, h, base);
  for (let yy = y, row = 0; yy < y + h; yy += 3, row++) {
    for (let xx = x + (row % 2) * 2; xx < x + w; xx += 4) {
      p.px(xx, yy + 2, edge); p.px(xx + 1, yy + 2, edge); p.px(xx + 2, yy + 1, edge);
      if ((xx + row) % 7 === 0) p.px(xx + 1, yy + 1, light);
    }
  }
}

/** A trapezoid band: top edge [tx0, tx1] at y0 widening to [bx0, bx1] at y1. */
function band(p: Pen, tx0: number, tx1: number, y0: number, bx0: number, bx1: number, y1: number, fill: (x: number, y: number) => number): void {
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0);
    const a = Math.round(tx0 + (bx0 - tx0) * t), b = Math.round(tx1 + (bx1 - tx1) * t);
    for (let x = a; x <= b; x++) p.px(x, y, fill(x, y));
  }
}

/** A little heart, 5x4 (the cut-outs in Alpine shutters and balcony boards). */
function heart(p: Pen, x: number, y: number, c: number): void {
  p.px(x, y, c); p.px(x + 1, y, c); p.px(x + 3, y, c); p.px(x + 4, y, c);
  p.hline(x, x + 4, y + 1, c); p.hline(x + 1, x + 3, y + 2, c); p.px(x + 2, y + 3, c);
}

/** A casement window with open shutters either side; lit panes glow. */
function win(p: Pen, x: number, y: number, w: number, h: number, lit: boolean, shutter: number, trim: number = FOG, hearts = false): void {
  const sw = Math.ceil(w / 2);
  for (const sx of [x - sw - 2, x + w + 2]) {
    p.rect(sx, y - 1, sw, h + 2, shutter);
    for (let yy = y + 1; yy < y + h; yy += 3) p.hline(sx, sx + sw - 1, yy, shutter === RED ? CRAN : SHADOW);
    p.line(sx, y + h, sx + sw - 1, y, shutter === RED ? CRAN : PINE);
    if (hearts) { p.rect(sx, y + 1, sw, 5, shutter); heart(p, sx + Math.floor((sw - 5) / 2), y + 2, FOG); }
  }
  p.rect(x - 1, y - 1, w + 2, h + 2, trim);
  p.rect(x, y, w, h, lit ? LANTERN : TWILIGHT);
  if (lit) { p.px(x + 1, y + h - 2, AMBER); p.px(x + w - 2, y + h - 2, AMBER); }
  else { p.px(x + 1, y + 1, MIST); p.px(x + 2, y + 1, MOON); p.px(x + 1, y + 2, MIST); }
  p.vline(x + Math.floor(w / 2), y, y + h - 1, trim);
  p.hline(x, x + w - 1, y + Math.floor(h / 2), trim);
}

/** A window box of geraniums: red heads, leaves trailing over the board. */
function geraniums(p: Pen, x: number, y: number, w: number, seed: number): void {
  const r = mulberry32(seed);
  p.rect(x, y + 2, w, 3, AMBER); p.hline(x, x + w - 1, y + 4, RUST);
  for (let k = 0; k < w; k += 2) { p.px(x + k, y + 1, MOSS); p.px(x + k + 1, y + 1, FOREST); if (r() < 0.5) p.px(x + k, y + 5 + Math.floor(r() * 2), MOSS); }
  for (let k = 1; k < w - 1; k += 3) { const c = r() < 0.2 ? FOG : RED; p.px(x + k, y, c); p.px(x + k + 1, y, c); p.px(x + k, y - 1, c === RED ? CRAN : MOON); }
}

/** Stones laid on a shingle roof to hold it down in the wind. */
function roofStones(p: Pen, pts: Array<[number, number]>): void {
  for (const [x, y] of pts) { p.ellipse(x, y, 2.4, 1.6, MIST); p.px(x - 1, y - 1, MOON); p.px(x + 1, y + 1, TWILIGHT); }
}

/** A tiny 3x5 sign font. */
const GLYPH: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '111100101101111', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101',
  N: '110101101101101', O: '111101101101111', P: '111101111100100', R: '110101110101101', S: '111100111001111', T: '111010010010010',
  U: '101101101101111', W: '101101111111101', Z: '111001010100111',
  1: '010110010010111', 6: '111100111101111', 8: '111101111101111', 9: '111101111001111',
};
function letters(p: Pen, text: string, x: number, y: number, c: number): void {
  let cx = x;
  for (const ch of text) {
    const gl = GLYPH[ch];
    if (gl) for (let k = 0; k < 15; k++) if (gl[k] === '1') p.px(cx + (k % 3), y + Math.floor(k / 3), c);
    cx += ch === ' ' ? 2 : 4;
  }
}

/** A plank door under a round arch, with strap hinges. */
function archDoor(p: Pen, x: number, y: number, w: number, h: number, frame: number, wood: number = AMBER): void {
  p.ellipse(x + w / 2 - 0.5, y + w / 2, w / 2 + 1, w / 2 + 1, frame);
  p.rect(x - 1, y + w / 2, w + 2, h - w / 2, frame);
  p.ellipse(x + w / 2 - 0.5, y + w / 2 + 1, w / 2 - 0.5, w / 2 - 0.5, wood);
  p.rect(x, y + w / 2 + 1, w, h - w / 2 - 1, wood);
  for (let xx = x + 2; xx < x + w; xx += 3) p.vline(xx, y + 3, y + h - 1, RUST);
  for (const hy of [y + w / 2 + 3, y + h - 6]) p.hline(x, x + Math.floor(w * 0.7), hy, SHADOW);
  p.px(x + w - 3, y + Math.floor(h * 0.6), LANTERN);
}

/* ---------- house20: the Barrens Hutte (Swiss chalet) ---------- */
function hutte(lit: boolean): Canv {
  return art((p) => {
    // Chimney through the roof.
    p.rect(70, 2, 8, 14, FOG); stone(p, 70, 2, 8, 14, 2001, FOG, MIST); p.rect(68, 1, 12, 2, SHADOW);
    // The low, wide gable with a deep overhang: grey shingles weighted with stones.
    band(p, 48, 48, 6, -2, 97, 40, () => MIST);
    shingle(p, 0, 6, 96, 35, MIST, TWILIGHT, FOG, 2002);
    // Clip the shingle rect back to the gable outline.
    for (let y = 0; y < 41; y++) {
      const t = (y - 6) / 34, a = Math.round(48 - 50 * t), b = Math.round(48 + 49 * t);
      for (let x = 0; x < 96; x++) if (y < 6 || x < a || x > b) p.g.clearRect(x, y, 1, 1);
    }
    p.rect(70, 2, 8, 6, FOG); p.hline(70, 77, 4, MIST); p.rect(68, 1, 12, 2, SHADOW);
    roofStones(p, [[30, 22], [18, 31], [64, 24], [78, 33], [46, 12], [8, 37], [40, 32], [88, 38]]);
    // Carved bargeboards along both roof edges.
    for (let k = 0; k <= 50; k++) {
      const yl = Math.round(6 + (k / 50) * 34);
      p.px(48 - k, yl, AMBER); p.px(48 - k, yl + 1, RUST); p.px(48 + k, yl, AMBER); p.px(48 + k, yl + 1, RUST);
      if (k % 4 === 0) { p.px(48 - k, yl + 2, AMBER); p.px(48 + k, yl + 2, AMBER); }
    }
    // The gable end: log ends and a little window with a carved heart above.
    band(p, 48, 48, 14, 14, 82, 38, (_x, y) => (y % 4 === 3 ? RUST : y % 4 === 0 ? LANTERN : AMBER));
    win(p, 44, 24, 8, 8, lit, PINE, AMBER);
    heart(p, 46, 18, CRAN);
    // The log storey.
    logs(p, 4, 38, 88, 34, 2003);
    for (const cx0 of [2, 91]) for (let y = 38; y < 72; y += 4) { p.rect(cx0, y, 3, 3, AMBER); p.px(cx0 + 1, y + 1, RUST); }
    for (const wx of [14, 43, 72]) win(p, wx, 42, 10, 10, lit && wx !== 43, PINE, LANTERN);
    // The carved balcony: heart-cut boards, a rail and geraniums all along it.
    p.rect(2, 64, 92, 2, RUST);
    p.rect(3, 54, 90, 10, AMBER);
    for (let x = 4; x < 92; x += 4) { p.vline(x + 3, 54, 63, RUST); if ((x / 4) % 2 === 0) heart(p, x - 1, 57, SHADOW); }
    p.hline(2, 93, 54, LANTERN); p.hline(2, 93, 53, RUST);
    geraniums(p, 4, 49, 40, 2004); geraniums(p, 52, 49, 40, 2005);
    p.rect(2, 66, 92, 2, SHADOW);
    // Whitewashed rubble-stone ground floor.
    stone(p, 4, 72, 88, 44, 2006);
    p.rect(4, 72, 88, 1, TWILIGHT);
    win(p, 16, 86, 10, 12, lit, FOREST, MOON); win(p, 74, 86, 10, 12, lit, FOREST, MOON);
    geraniums(p, 12, 100, 18, 2007); geraniums(p, 70, 100, 18, 2008);
    // The arched door with its sign board and a lantern.
    archDoor(p, 50, 88, 12, 28, MIST);
    p.rect(40, 76, 32, 9, AMBER); p.rect(41, 77, 30, 7, LANTERN); letters(p, 'HUTTE', 46, 78, CRAN);
    p.rect(66, 92, 3, 2, SHADOW); p.rect(66, 94, 3, 4, lit ? LANTERN : AMBER);
    // A bench by the door and the woodpile under the balcony end.
    p.rect(30, 108, 14, 2, AMBER); p.vline(31, 110, 113, RUST); p.vline(42, 110, 113, RUST);
    for (let y = 104; y < 116; y += 3) for (let x = 86; x < 93; x += 3) { p.ellipse(x + 1, y + 1, 1.5, 1.5, AMBER); p.px(x + 1, y + 1, RUST); }
    p.rect(2, 116, 92, 4, TWILIGHT); p.rect(48, 116, 16, 4, MIST); p.hline(48, 63, 118, FOG);
  }, 96, 120);
}

/* ---------- house21: Kaeserei & Baeckerei (Fachwerk) ---------- */
function kaeserei(lit: boolean): Canv {
  return art((p) => {
    // The bakehouse chimney, stone, tall.
    stone(p, 12, 0, 10, 26, 2101, MIST, TWILIGHT, FOG); p.rect(10, 0, 14, 2, SHADOW);
    // Steep red tile roof with a dormer.
    band(p, 48, 48, 4, -1, 96, 40, (x, y) => (y % 3 === 2 ? RUST : (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 ? RUST : CRAN));
    for (let k = 0; k <= 48; k++) { const y = Math.round(4 + (k / 48) * 36); p.px(48 - k, y, RUST); p.px(48 + k, y, RUST); }
    stone(p, 12, 0, 10, 14, 2101, MIST, TWILIGHT, FOG); p.rect(10, 0, 14, 2, SHADOW);
    band(p, 62, 62, 14, 54, 70, 20, () => CRAN); p.rect(55, 20, 15, 12, FOG); win(p, 58, 22, 9, 8, lit, CRAN, RUST);
    p.hline(-1, 96, 40, SHADOW);
    // Upper storey: white plaster and dark oak timbers, jettied out over the street.
    p.rect(0, 41, 96, 30, FOG);
    p.rect(0, 41, 96, 2, CRAN); p.rect(0, 69, 96, 2, CRAN);
    for (const x of [0, 24, 47, 71, 94]) p.rect(x, 41, 2, 30, CRAN);
    // Braces: St Andrew's crosses and K-braces between the posts.
    for (const [x0, x1] of [[2, 24], [71, 94]] as const) { p.line(x0, 43, x1 - 1, 68, CRAN); p.line(x1 - 1, 43, x0, 68, CRAN); }
    for (const [x0, x1] of [[26, 47], [49, 71]] as const) { p.line(x0, 68, x0 + 6, 56, CRAN); p.line(x1 - 1, 68, x1 - 7, 56, CRAN); }
    for (const wx of [31, 55]) win(p, wx, 48, 10, 11, lit, PINE, CRAN);
    p.rect(30, 61, 12, 3, AMBER); p.rect(54, 61, 12, 3, AMBER);
    geraniums(p, 30, 59, 12, 2102); geraniums(p, 54, 59, 12, 2103);
    // Beam ends under the jetty.
    for (let x = 3; x < 94; x += 8) { p.rect(x, 71, 3, 2, CRAN); p.px(x + 1, 71, RUST); }
    p.hline(0, 95, 73, SHADOW);
    // Sandstone shop floor.
    stone(p, 2, 74, 92, 38, 2104, LANTERN, AMBER, MOON);
    // The shop window: an awning, cheese wheels and loaves on the sill.
    for (let x = 6; x < 42; x++) for (let y = 75; y < 80; y++) p.px(x, y, Math.floor((x - 6) / 3) % 2 ? FOG : RED);
    for (let x = 6; x < 42; x += 3) p.px(x + 1, 80, RED);
    p.rect(7, 82, 34, 20, RUST); p.rect(8, 83, 32, 18, lit ? LANTERN : TWILIGHT);
    p.hline(8, 39, 92, RUST); p.vline(24, 83, 100, RUST);
    for (const [cx0, cy0] of [[12, 89], [19, 89], [28, 98], [35, 98]]) { p.ellipse(cx0, cy0, 3, 2.2, LANTERN); p.hline(cx0 - 3, cx0 + 3, cy0, AMBER); p.px(cx0, cy0 - 1, MOON); }
    for (const [bx, by] of [[11, 97], [18, 97]]) { p.ellipse(bx, by, 3, 2, AMBER); p.px(bx - 1, by - 1, LANTERN); p.line(bx - 2, by, bx + 2, by - 1, RUST); }
    for (const [bx, by] of [[29, 89], [35, 89]]) { p.ellipse(bx, by, 2.4, 2.4, RUST); p.px(bx, by - 1, AMBER); }
    if (!lit) { p.line(9, 100, 15, 84, MIST); p.px(30, 84, MOON); }
    p.rect(5, 102, 38, 2, RUST);
    // The door.
    archDoor(p, 50, 84, 12, 28, RUST, PINE);
    // The guild sign: a wrought-iron bracket with a pretzel and a cheese wheel.
    p.hline(64, 82, 78, SHADOW); p.line(64, 82, 72, 78, SHADOW); p.px(82, 79, SHADOW);
    p.vline(70, 78, 81, SHADOW); p.vline(80, 78, 81, SHADOW);
    for (let a = 0; a < 40; a++) { const t = (a / 40) * Math.PI * 2; p.px(Math.round(70 + Math.cos(t) * 3.6), Math.round(85 + Math.sin(t) * 3), AMBER); }
    p.line(67, 83, 73, 87, AMBER); p.line(73, 83, 67, 87, AMBER); p.px(70, 82, RUST);
    p.ellipse(80, 85, 3.4, 2.6, LANTERN); p.hline(77, 83, 85, AMBER); p.px(79, 84, MOON);
    // Lettering on the sill board, and milk cans by the step.
    p.rect(66, 92, 26, 9, AMBER); p.rect(67, 93, 24, 7, FOG); letters(p, 'KAESE', 69, 94, CRAN);
    for (const mx of [68, 74]) { p.rect(mx, 103, 5, 9, MIST); p.hline(mx, mx + 4, 103, FOG); p.rect(mx + 1, 101, 3, 2, MIST); p.hline(mx, mx + 4, 107, TWILIGHT); }
    p.rect(2, 112, 92, 4, TWILIGHT); p.rect(48, 112, 16, 4, LANTERN); p.hline(48, 63, 114, AMBER);
  }, 96, 116);
}

/* ---------- house22: the geranium cottage ---------- */
function cottage(lit: boolean): Canv {
  return art((p) => {
    band(p, 40, 40, 4, -1, 80, 32, () => MIST);
    for (let y = 4; y <= 32; y++) {
      const t = (y - 4) / 28, a = Math.round(40 - 41 * t), b = Math.round(40 + 40 * t);
      for (let x = a; x <= b; x++) p.px(x, y, (y % 3 === 2 || (x + Math.floor(y / 3) * 2) % 4 === 0) ? TWILIGHT : MIST);
    }
    for (let k = 0; k <= 41; k++) { const y = Math.round(4 + (k / 41) * 28); p.px(40 - k, y, AMBER); p.px(40 + k, y, AMBER); }
    roofStones(p, [[24, 20], [56, 22], [12, 29], [40, 14], [68, 30]]);
    p.rect(58, 6, 6, 10, FOG); p.rect(57, 5, 8, 2, SHADOW);
    // Board-and-batten gable with a heart window.
    band(p, 40, 40, 12, 12, 68, 30, (x) => ((x % 4) === 0 ? RUST : AMBER));
    p.ellipse(40, 23, 3, 3, SHADOW); heart(p, 38, 21, lit ? LANTERN : TWILIGHT);
    // Shingle-hung walls over a stone footing.
    shingle(p, 2, 32, 76, 36, AMBER, RUST, LANTERN, 2201);
    stone(p, 2, 68, 76, 26, 2202);
    win(p, 12, 42, 10, 11, lit, FOREST, FOG); win(p, 58, 42, 10, 11, false, FOREST, FOG);
    geraniums(p, 9, 55, 16, 2203); geraniums(p, 55, 55, 16, 2204);
    win(p, 12, 74, 8, 8, false, FOREST, MOON); geraniums(p, 10, 84, 12, 2205);
    archDoor(p, 34, 68, 12, 26, MIST, FOREST);
    // The bench by the door and a pair of clogs.
    p.rect(52, 84, 16, 2, AMBER); p.vline(53, 86, 92, RUST); p.vline(66, 86, 92, RUST);
    p.rect(55, 90, 4, 2, AMBER); p.rect(60, 90, 4, 2, AMBER);
    p.rect(2, 94, 76, 2, TWILIGHT);
  }, 80, 96);
}

/* ---------- house23: the hearts house (Allgaeu) ---------- */
function hearts(lit: boolean): Canv {
  return art((p) => {
    // Clipped-gable (Kruppelwalm) roof of dark old shingle.
    band(p, 28, 52, 6, 0, 79, 34, (x, y) => (y % 3 === 2 ? SHADOW : (x + Math.floor(y / 3) * 3) % 5 === 0 ? SHADOW : TWILIGHT));
    band(p, 34, 46, 2, 28, 52, 6, () => SHADOW);
    p.hline(28, 52, 6, MIST);
    p.rect(16, 0, 7, 14, RUST); for (let y = 2; y < 14; y += 3) p.hline(16, 22, y, CRAN); p.rect(15, 0, 9, 2, SHADOW);
    band(p, 34, 46, 2, 28, 52, 6, () => SHADOW);
    // The gable under the clip: silvered fish-scale shingles and the painted panel.
    band(p, 30, 50, 8, 8, 72, 34, () => RUST);
    for (let y = 8; y <= 34; y++) {
      const t = (y - 8) / 26, a = Math.round(30 - 22 * t), b = Math.round(50 + 22 * t);
      for (let x = a; x <= b; x++) if ((x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 && y % 3 === 2) p.px(x, y, CRAN);
    }
    for (let k = 0; k <= 28; k++) { const y = Math.round(6 + (k / 28) * 28); p.px(28 - k, y, FOG); p.px(52 + k, y, FOG); }
    win(p, 36, 16, 8, 8, lit, FOREST, FOG, false);
    // Walls: fish-scale shingle, silver-grey.
    scales(p, 2, 34, 76, 62, RUST, CRAN, AMBER);
    p.rect(2, 34, 76, 1, SHADOW);
    // The Lueftlmalerei: a painted panel between the upper windows, a sun in a garland of flowers.
    p.rect(29, 38, 22, 20, FOG); p.rect(29, 38, 22, 1, AMBER); p.rect(29, 57, 22, 1, AMBER); p.vline(29, 38, 57, AMBER); p.vline(50, 38, 57, AMBER);
    p.ellipse(40, 47, 4, 4, LANTERN); p.ellipse(40, 47, 2.5, 2.5, AMBER);
    for (let a = 0; a < 8; a++) { const t = (a / 8) * Math.PI * 2; p.px(Math.round(40 + Math.cos(t) * 6), Math.round(47 + Math.sin(t) * 6), LANTERN); }
    for (let x = 31; x < 50; x += 2) { p.px(x, 40 + (x % 4 === 1 ? 1 : 0), MOSS); p.px(x, 55 - (x % 4 === 1 ? 1 : 0), MOSS); }
    for (const [fx, fy] of [[32, 41], [47, 41], [32, 54], [47, 54], [40, 40], [40, 55]]) { p.px(fx, fy, RED); p.px(fx + 1, fy, CRAN); }
    // Red shutters with hearts cut in them.
    win(p, 13, 42, 9, 10, lit, FOREST, FOG, true); win(p, 58, 42, 9, 10, false, FOREST, FOG, true);
    win(p, 13, 68, 9, 10, lit, FOREST, FOG, true); win(p, 58, 68, 9, 10, lit, FOREST, FOG, true);
    geraniums(p, 10, 54, 15, 2301); geraniums(p, 55, 54, 15, 2302);
    // The green door with its own heart, and a stone stoop.
    p.rect(32, 66, 16, 30, FOG); p.rect(34, 68, 12, 28, RED);
    for (let x = 36; x < 46; x += 3) p.vline(x, 68, 95, CRAN);
    heart(p, 38, 72, FOG); p.px(44, 84, LANTERN);
    p.rect(2, 94, 76, 6, TWILIGHT); stone(p, 30, 94, 20, 6, 2303, MIST, TWILIGHT, FOG);
  }, 80, 100);
}

/* ---------- house24: the Mountain Hall ---------- */
function hall(lit: boolean): Canv {
  return art((p) => {
    // The ridge turret: a louvred belfry under a verdigris onion dome, a gilt ball and cross on top.
    p.vline(48, 0, 6, AMBER); p.hline(46, 50, 2, AMBER); p.ellipse(48, 7, 1.6, 1.6, LANTERN);
    p.ellipse(48, 17, 8, 7, FOREST); p.ellipse(47, 16, 6.5, 5.5, MOSS); p.ellipse(45, 14, 2.5, 2.5, FERN);
    band(p, 48, 48, 9, 44, 52, 12, () => MOSS);
    p.rect(40, 23, 17, 2, FOREST); p.hline(40, 56, 23, FERN);
    p.rect(41, 25, 15, 16, FOG); p.rect(41, 25, 1, 16, MIST); p.rect(55, 25, 1, 16, MIST);
    for (const lx of [44, 50]) { p.ellipse(lx + 1.5, 29, 2, 2, SHADOW); p.rect(lx, 29, 4, 8, SHADOW); for (let y = 30; y < 37; y += 2) p.hline(lx, lx + 3, y, TWILIGHT); }
    p.ellipse(48, 33, 1.6, 1.6, lit ? LANTERN : AMBER);
    // The hall's broad gable roof.
    band(p, 48, 48, 38, -1, 96, 74, (x, y) => (y % 3 === 1 ? SHADOW : (x + (Math.floor(y / 3) % 2) * 2) % 5 === 0 ? SHADOW : TWILIGHT));
    p.rect(41, 36, 15, 5, FOG);
    for (let k = 0; k <= 49; k++) { const y = Math.round(38 + (k / 49) * 36); p.px(48 - k, y, FOG); p.px(48 + k, y, FOG); if (k % 3 === 0) { p.px(48 - k, y + 1, MIST); p.px(48 + k, y + 1, MIST); } }
    // The gable end: whitewash, a round window, the date painted under it.
    band(p, 48, 48, 46, 10, 86, 74, () => FOG);
    p.ellipse(48, 58, 6, 6, AMBER); p.ellipse(48, 58, 4.6, 4.6, lit ? LANTERN : TWILIGHT);
    p.hline(44, 52, 58, AMBER); p.vline(48, 54, 62, AMBER);
    letters(p, '1869', 41, 67, RUST);
    // Walls: whitewash with painted corner quoins and painted window surrounds.
    p.rect(3, 74, 90, 72, FOG);
    p.hline(3, 92, 74, MIST);
    for (let y = 76, k = 0; y < 144; y += 6, k++) for (const qx of [3, 87]) { p.rect(qx + (k % 2 ? 0 : 0), y, k % 2 ? 4 : 6, 5, k % 2 ? MIST : TWILIGHT); }
    for (const wx of [14, 72]) {
      p.ellipse(wx + 5, 92, 9, 7, MOSS); p.rect(wx - 4, 92, 18, 28, MOSS); p.rect(wx - 3, 93, 16, 26, FOG);
      for (const [ox, oy] of [[-3, 88], [13, 88], [-2, 120], [12, 120]]) p.px(wx + ox, oy, RED);
      p.ellipse(wx + 5, 94, 5, 4, AMBER); p.rect(wx, 94, 11, 24, AMBER);
      p.ellipse(wx + 5, 95, 4, 3, lit ? LANTERN : TWILIGHT); p.rect(wx + 1, 95, 9, 22, lit ? LANTERN : TWILIGHT);
      p.vline(wx + 5, 92, 117, AMBER); p.hline(wx + 1, wx + 9, 104, AMBER);
      if (!lit) { p.px(wx + 2, 97, MOON); p.px(wx + 3, 96, MIST); }
      p.hline(wx - 1, wx + 11, 119, MIST);
    }
    // The double door, its painted arch, a lantern either side.
    p.ellipse(56, 112, 10, 8, RED); p.ellipse(56, 113, 9, 7, FOG);
    archDoor(p, 49, 108, 14, 38, MIST);
    p.vline(56, 112, 145, RUST);
    for (const lx of [42, 68]) { p.rect(lx, 112, 3, 2, SHADOW); p.rect(lx, 114, 3, 4, lit ? LANTERN : AMBER); }
    p.rect(3, 146, 90, 4, TWILIGHT); p.rect(46, 146, 20, 4, MIST); p.hline(46, 65, 148, FOG);
  }, 96, 150);
}

/* ---------- house25: the moonshiner's slab hut ---------- */
function shine(): Canv {
  return art((p) => {
    // A crooked tin stovepipe with its rain cap.
    p.line(37, 2, 38, 14, MIST); p.line(38, 2, 39, 14, FOG); p.rect(35, 1, 6, 2, TWILIGHT);
    // Tarpaper shed roof, patched with flattened tins, moss in the low corner.
    band(p, 2, 46, 8, 0, 47, 18, (x, y) => ((x + y) % 7 === 0 ? TWILIGHT : SHADOW));
    for (let y = 8; y <= 18; y++) { const x0 = 0; p.px(x0, y, SHADOW); }
    p.rect(10, 11, 8, 4, RUST); p.hline(10, 17, 11, AMBER); p.rect(28, 13, 6, 3, AMBER); p.px(29, 13, LANTERN);
    for (const [mx, my] of [[3, 16], [6, 17], [42, 10], [44, 12], [20, 17]]) { p.px(mx, my, MOSS); p.px(mx + 1, my, FOREST); }
    p.rect(37, 8, 4, 2, MIST);
    // Slab walls: sawmill slabs nailed up bark and all.
    for (let x = 2; x < 46; x += 4) {
      const c = (x * 7) % 3 === 0 ? RUST : AMBER;
      p.rect(x, 19, 4, 39, c); p.vline(x, 19, 57, SHADOW); p.vline(x + 3, 19, 57, (x * 5) % 3 ? RUST : CRAN);
      for (let y = 22; y < 56; y += 7) p.px(x + 1, y + (x % 3), (x * y) % 2 ? FOREST : SHADOW);
    }
    p.hline(2, 45, 19, SHADOW);
    // A sacking-hung window, a door hanging off one hinge.
    p.rect(32, 26, 9, 8, SHADOW); p.rect(33, 27, 7, 6, AMBER); for (let x = 33; x < 40; x += 2) p.vline(x, 27, 32, RUST);
    p.rect(18, 30, 13, 28, SHADOW); p.rect(19, 31, 11, 27, RUST);
    for (let x = 20; x < 30; x += 3) p.vline(x, 31, 57, CRAN);
    p.line(19, 34, 29, 32, AMBER); p.line(19, 52, 29, 50, AMBER); p.px(28, 44, LANTERN);
    // Moss and ferns banked against the sill, a stoneware jug by the door.
    for (let x = 1; x < 47; x += 2) p.px(x, 57 - ((x * 3) % 2), (x % 4) ? MOSS : FOREST);
    p.ellipse(10, 54, 3, 3.6, FOG); p.rect(9, 49, 3, 2, MIST); p.px(8, 52, SHADOW); p.hline(7, 13, 55, AMBER);
    p.line(42, 58, 44, 50, MOSS); p.line(44, 58, 46, 52, FERN); p.line(40, 58, 39, 51, MOSS);
  }, 48, 60);
}

/* ---------- scenery (O.SCENERY, by meta key) ---------- */
function props(): void {
  // The Maibaum on the green: a peeled spruce pole painted in a spiral, a wreath and the guild boards.
  AL.prop_maibaum = [art((p) => {
    p.ellipse(16, 78, 5, 1.6, SHADOW);
    for (let y = 10; y < 78; y++) { p.px(15, y, ((y + 0) >> 2) % 2 ? FOG : TWILIGHT); p.px(16, y, ((y + 1) >> 2) % 2 ? FOG : TWILIGHT); p.px(17, y, ((y + 2) >> 2) % 2 ? MIST : SHADOW); }
    // The little spruce left at the top, and the wreath with ribbons.
    for (let k = 0; k < 9; k++) { p.hline(16 - Math.floor(k / 2), 16 + Math.floor(k / 2), 1 + k, k % 2 ? PINE : FOREST); }
    for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; p.px(Math.round(16 + Math.cos(t) * 7), Math.round(16 + Math.sin(t) * 2), a % 3 ? MOSS : FOREST); }
    for (const rx of [9, 23]) { p.line(rx, 17, rx + (rx < 16 ? -1 : 1), 27, RED); p.line(rx + 1, 17, rx + (rx < 16 ? 0 : 2), 26, FOG); }
    // Guild boards on their arms: a cheese wheel, a loaf, a sheep, a pick.
    const boards: Array<[number, number, number]> = [[30, -1, 0], [30, 1, 1], [46, -1, 2], [46, 1, 3]];
    for (const [by, side, kind] of boards) {
      const bx = side < 0 ? 2 : 21;
      p.hline(side < 0 ? 9 : 17, side < 0 ? 14 : 22, by, SHADOW);
      p.rect(bx, by + 1, 9, 9, AMBER); p.rect(bx + 1, by + 2, 7, 7, LANTERN);
      if (kind === 0) { p.ellipse(bx + 4, by + 6, 2.6, 2, AMBER); p.px(bx + 4, by + 5, MOON); }
      else if (kind === 1) { p.ellipse(bx + 4, by + 6, 3, 1.8, RUST); p.px(bx + 3, by + 5, AMBER); }
      else if (kind === 2) { p.ellipse(bx + 4, by + 5, 2.4, 1.6, FOG); p.px(bx + 6, by + 5, SHADOW); p.vline(bx + 3, by + 7, by + 8, SHADOW); p.vline(bx + 5, by + 7, by + 8, SHADOW); }
      else { p.line(bx + 2, by + 3, bx + 6, by + 7, SHADOW); p.line(bx + 2, by + 7, bx + 6, by + 3, RUST); }
    }
    p.rect(12, 62, 9, 4, MIST); letters(p, '1869', 9, 70, RUST);
  }, 32, 80)];
  // The village Brunnen: a hollowed-log trough fed by a spout on a post. Two frames: the water running.
  AL.prop_brunnen = [0, 1].map((f) => art((p) => {
    p.ellipse(16, 22, 15, 2, SHADOW);
    p.rect(3, 4, 3, 16, AMBER); p.vline(4, 4, 19, RUST); p.rect(2, 3, 5, 2, RUST);
    p.rect(6, 6, 7, 2, MIST); p.px(12, 7, TWILIGHT);
    for (let y = 8; y < 13; y++) p.px(12 + ((y + f) % 2), y, y % 2 === f ? MOON : MIST);
    p.ellipse(18, 15, 13, 5, AMBER); p.rect(5, 15, 26, 5, AMBER); p.hline(5, 30, 19, RUST);
    p.ellipse(18, 14, 11, 2.6, TWILIGHT); p.hline(10, 26, 14, MIST); p.px(12 + f * 3, 13, MOON); p.px(20 - f * 2, 15, MOON);
    for (let x = 7; x < 30; x += 4) p.vline(x, 16, 19, RUST);
    p.rect(26, 6, 1, 6, SHADOW); p.rect(25, 11, 3, 3, MIST);
    p.px(30, 17, RED); p.px(31, 16, CRAN); p.px(29, 16, MOSS);
  }, 34, 24));
  // The prospect adit's lamp hook: a miner's lamp on an iron bracket (the Bergmoench's light).
  AL.prop_adit_lamp = [0, 1].map((f) => art((p) => {
    p.ellipse(8, 30, 5, 1.4, SHADOW);
    p.vline(7, 8, 30, RUST); p.vline(8, 8, 30, AMBER); p.hline(4, 11, 9, RUST); p.px(4, 10, AMBER);
    p.rect(2, 11, 5, 6, TWILIGHT); p.rect(3, 12, 3, 4, f ? LANTERN : AMBER); p.px(4, 13, f ? MOON : LANTERN);
    p.hline(1, 7, 10, SHADOW); p.rect(3, 17, 3, 1, SHADOW); p.px(2, 8, SHADOW);
  }, 16, 32));
  // A wayside shrine (Bildstock): a little roofed niche on a stone post, a jar candle, flowers at its foot.
  AL.prop_shrine = [0, 1].map((f) => art((p) => {
    p.ellipse(8, 30, 6, 1.4, SHADOW);
    stone(p, 5, 14, 6, 16, 3101, MIST, TWILIGHT, FOG);
    band(p, 8, 8, 1, 1, 15, 5, () => SHADOW); p.hline(1, 15, 5, TWILIGHT);
    p.rect(3, 6, 10, 8, AMBER); p.rect(4, 7, 8, 6, TWILIGHT);
    p.rect(6, 8, 4, 5, FOG); p.px(7, 8, LANTERN); p.px(8, 8, LANTERN); p.px(7, 10, VIOLET); p.px(8, 10, VIOLET);
    p.px(5, 12, f ? LANTERN : AMBER); p.px(5, 11, f ? MOON : LANTERN);
    for (const [x, c] of [[3, RED], [5, LANTERN], [11, VIOLET], [13, RED]] as const) { p.px(x, 28, c); p.px(x, 29, MOSS); }
  }, 16, 32));
  // Hay drying racks (Heinzen): poles with pegs and hay draped over them.
  AL.prop_heinzen = [0, 1].map((k) => {
    const c = art((p) => {
      p.ellipse(8, 30, 6, 1.4, SHADOW);
      p.vline(8, 2, 30, RUST); p.vline(7, 2, 30, AMBER);
      for (let y = 6; y < 26; y += 5) { p.hline(4, 12, y, RUST); }
      for (let y = 6; y < 26; y += 5) for (let x = 3 + k; x < 14; x++) { p.px(x, y + 1, (x + y) % 3 ? LANTERN : AMBER); p.px(x, y + 2 + ((x + k) % 2), (x * y) % 4 ? AMBER : LANTERN); }
      for (let x = 3; x < 14; x += 2) p.px(x, 29, LANTERN);
    }, 16, 32);
    return k ? flipH(c) : c;
  });
  // A round Holzbeige woodstack under its own little shingle cap.
  AL.prop_beige = [art((p) => {
    p.ellipse(8, 23, 7, 1.6, SHADOW);
    p.ellipse(8, 15, 7, 8, AMBER);
    for (let y = 9; y < 23; y += 3) for (let x = 2; x < 15; x += 3) if (((x - 8) / 7) ** 2 + ((y - 15) / 8) ** 2 < 0.95) { p.ellipse(x + 1, y + 1, 1.4, 1.2, LANTERN); p.px(x + 1, y + 1, RUST); }
    band(p, 8, 8, 1, 1, 15, 7, (x) => (x % 3 ? TWILIGHT : SHADOW)); p.hline(1, 15, 7, MIST);
  }, 16, 24)];
  // Painted bee hives on a stand.
  AL.prop_bienen = [art((p) => {
    p.ellipse(8, 22, 7, 1.4, SHADOW);
    p.rect(1, 18, 14, 2, AMBER); p.vline(2, 20, 22, RUST); p.vline(13, 20, 22, RUST);
    const cols = [RED, FOREST, LANTERN];
    for (let k = 0; k < 3; k++) { const x = 1 + k * 5; p.rect(x, 8, 4, 10, cols[k]); p.rect(x, 7, 4, 2, TWILIGHT); p.px(x + 1, 16, SHADOW); p.px(x + 2, 12, FOG); }
    p.px(4, 4, LANTERN); p.px(9, 3, LANTERN); p.px(12, 5, LANTERN);
  }, 16, 24)];
  // The cheese cellar door cut into the bank.
  AL.prop_keller = [art((p) => {
    p.ellipse(8, 9, 8, 8, MOSS); p.rect(0, 9, 16, 7, MOSS);
    for (let x = 0; x < 16; x += 2) p.px(x, 2 + (x % 4 === 0 ? 1 : 0), FERN);
    stone(p, 2, 4, 12, 12, 3201, MIST, TWILIGHT, FOG);
    p.ellipse(8, 9, 3.5, 3.5, SHADOW); p.rect(5, 9, 7, 7, SHADOW);
    p.ellipse(8, 10, 2.6, 2.6, RUST); p.rect(6, 10, 5, 6, RUST); p.vline(8, 8, 15, CRAN); p.px(10, 12, LANTERN);
  }, 16, 16)];
  // The moonshiner's copper pot still on a stone firebox, its worm running to a barrel.
  AL.prop_still = [0, 1].map((f) => art((p) => {
    p.ellipse(10, 22, 9, 1.6, SHADOW);
    stone(p, 2, 15, 10, 7, 3301, MIST, TWILIGHT, FOG);
    p.rect(5, 18, 4, 3, SHADOW); p.px(6, 19, f ? LANTERN : AMBER); p.px(7, 20, RED);
    p.ellipse(7, 11, 5, 4.5, AMBER); p.ellipse(6, 10, 3, 2.6, LANTERN); p.px(5, 9, MOON);
    p.rect(6, 4, 3, 4, RUST); p.line(8, 4, 14, 8, AMBER);
    p.rect(13, 9, 6, 12, RUST); for (const y of [11, 15, 19]) p.hline(13, 18, y, SHADOW); p.hline(13, 18, 9, AMBER);
    for (let y = 9; y < 20; y += 3) { p.px(14 + (y % 2), y + 1, LANTERN); }
    if (f) { p.px(6, 2, FOG); p.px(7, 1, MIST); }
  }, 20, 24));
  // Barrels, a keg and stoneware jugs.
  AL.prop_jugs = [art((p) => {
    p.ellipse(8, 15, 7, 1.4, SHADOW);
    p.rect(1, 4, 7, 11, AMBER); for (const y of [5, 9, 13]) p.hline(1, 7, y, SHADOW); p.vline(2, 4, 14, LANTERN);
    p.ellipse(11, 11, 3, 3.6, FOG); p.rect(10, 6, 3, 2, MIST); p.hline(8, 14, 11, AMBER); p.px(13, 9, SHADOW);
    p.ellipse(14, 13, 1.8, 2, MIST); p.px(14, 11, FOG);
  }, 16, 16)];
  // Sandstone outcrop pieces: a bedded slab, a weathered pinnacle, tumbled blocks.
  AL.prop_slab = [0, 1, 2].map((k) => art((p) => {
    const r = mulberry32(3401 + k);
    p.ellipse(8, 14, 7.5, 1.6, SHADOW);
    const w = 11 + Math.floor(r() * 4), x0 = Math.floor((16 - w) / 2);
    for (let l = 0; l < 3; l++) {
      const y = 4 + l * 3 + (k % 2), lw = w - Math.abs(l - 1) * 2 - Math.floor(r() * 2), lx = x0 + Math.floor((w - lw) / 2) + (l === 1 ? Math.floor(r() * 2) - 1 : 0);
      p.rect(lx, y, lw, 3, l === 0 ? LANTERN : FOG); p.hline(lx, lx + lw - 1, y + 2, MIST); p.px(lx + lw - 1, y + 2, TWILIGHT); p.px(lx + Math.floor(r() * lw), y + 1, SHADOW);
    }
    p.px(x0 + 2, 5 + (k % 2), LANTERN); p.px(x0 + 3, 5 + (k % 2), AMBER); p.px(x0 + w - 3, 10, FERN); p.px(x0 + w - 2, 11, MOSS);
  }, 16, 16));
  AL.prop_pinnacle = [0, 1].map((k) => {
    const c = art((p) => {
      const r = mulberry32(3501 + k);
      p.ellipse(8, 30, 7, 1.6, SHADOW);
      for (let y = 2; y < 30; y++) {
        const half = 2.2 + (y / 28) * 3.4 + Math.sin(y * 0.6 + k * 2) * 0.9;
        const a = Math.round(8 - half), b = Math.round(8 + half - 1);
        for (let x = a; x <= b; x++) p.px(x, y, x <= a + 1 ? LANTERN : x >= b - 1 ? MIST : FOG);
        if (y % 5 === 0) { p.hline(a, b, y, MIST); p.px(b, y, TWILIGHT); }
      }
      p.hline(6, 9, 2, LANTERN);
      for (let i = 0; i < 4; i++) p.px(5 + Math.floor(r() * 6), 6 + Math.floor(r() * 20), r() < 0.5 ? LANTERN : AMBER);
      p.px(10, 24, FERN); p.px(11, 25, MOSS); p.px(4, 27, MOSS);
    }, 16, 32);
    return k ? flipH(c) : c;
  });
}

/* ---------- tors (O.TOR, 2 tiles wide) and the hay barn (O.HEUSTADEL, 3x2) ---------- */
function tors(): void {
  AL.tor = [0, 1, 2].map((k) => {
    const c = art((p) => {
      const r = mulberry32(3601 + k * 17);
      p.ellipse(16, 38, 15, 2, SHADOW);
      // Stacked sandstone beds, each a slightly different width: weathered, overhanging, cracked.
      const beds = k === 0 ? [14, 20, 26, 22, 28] : k === 1 ? [10, 12, 22, 26, 18, 28] : [24, 18, 12, 16, 22, 26, 28];
      let y = 38 - beds.length * 5 - 2;
      beds.forEach((w) => {
        const off = Math.round((r() - 0.5) * 4);
        const x0 = 16 - Math.floor(w / 2) + off;
        const h = 5;
        p.rect(x0, y, w, h, FOG);
        p.hline(x0, x0 + w - 1, y, LANTERN);
        p.rect(x0, y + 1, 2, h - 1, LANTERN);
        p.rect(x0 + w - 3, y + 1, 3, h - 1, MIST);
        p.hline(x0, x0 + w - 1, y + h - 1, TWILIGHT);
        // Joints and pits.
        for (let n = 0; n < 2; n++) { const jx = x0 + 3 + Math.floor(r() * (w - 6)); p.vline(jx, y + 1, y + h - 2, SHADOW); }
        if (r() < 0.6) p.px(x0 + 2 + Math.floor(r() * (w - 4)), y + 2, TWILIGHT);
        // Lichen: orange and sage.
        for (let n = 0; n < 2; n++) p.px(x0 + 1 + Math.floor(r() * (w - 2)), y + 1 + Math.floor(r() * 3), r() < 0.5 ? LANTERN : AMBER);
        if (r() < 0.5) { const lx = x0 + 1 + Math.floor(r() * (w - 3)); p.px(lx, y + 3, FERN); p.px(lx + 1, y + 3, MOSS); }
        y += h;
      });
      // Heath and a blueberry sprig tucked against the foot.
      for (let x = 3; x < 30; x += 3) p.px(x + (x % 2), 37, (x % 6) ? MOSS : FOREST);
      p.px(5, 36, CRAN); p.px(26, 36, TWILIGHT);
    }, 32, 40);
    return k === 1 ? c : k === 2 ? flipH(c) : c;
  });
  AL.stadel = [art((p) => {
    p.ellipse(24, 46, 23, 2, SHADOW);
    // Shingle roof with stones.
    band(p, 24, 24, 2, -1, 48, 20, (x, y) => (y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0 ? TWILIGHT : MIST));
    for (let k = 0; k <= 25; k++) { const y = Math.round(2 + (k / 25) * 18); p.px(24 - k, y, AMBER); p.px(24 + k, y, AMBER); }
    roofStones(p, [[14, 13], [32, 12], [24, 7], [40, 18]]);
    // Log walls with gaps for the air, hay showing through, a plank door.
    for (let y = 21; y < 44; y += 4) {
      p.rect(2, y, 44, 3, AMBER); p.hline(2, 45, y, LANTERN); p.hline(2, 45, y + 2, RUST);
      for (let x = 3; x < 45; x += 2) p.px(x, y + 3, (x * y) % 3 ? LANTERN : AMBER);
    }
    for (const cx0 of [1, 44]) for (let y = 21; y < 44; y += 4) p.rect(cx0, y, 3, 3, RUST);
    band(p, 24, 24, 10, 10, 38, 20, (x, y) => ((x + y) % 3 ? LANTERN : AMBER));
    p.rect(17, 27, 14, 17, RUST); for (let x = 19; x < 31; x += 3) p.vline(x, 27, 43, CRAN); p.line(17, 27, 30, 43, AMBER);
    p.rect(2, 44, 44, 2, TWILIGHT);
  }, 48, 48)];
}

/* ---------- critters of the Sods ---------- */
function critters(): void {
  // Sheep, facing right: walk0, walk1, graze (head down).
  const sheep = (pose: number) => art((p) => {
    p.g.translate(1, 1);
    p.ellipse(7, 7, 5.6, 3.6, FOG); p.ellipse(6, 6, 4.2, 2.4, LANTERN);
    for (const [x, y] of [[3, 5], [6, 4], [9, 5], [4, 8], [8, 8]]) p.px(x, y, MIST);
    const legs = pose === 1 ? [[3, 1], [5, 0], [8, 1], [10, 0]] : [[3, 0], [5, 1], [8, 0], [10, 1]];
    for (const [lx, o] of legs) p.vline(lx, 10, 11 - o, SHADOW);
    if (pose === 2) { p.ellipse(13, 9, 1.8, 1.6, SHADOW); p.px(13, 8, VOID); p.px(12, 7, FOG); }
    else { p.ellipse(13, 5, 2, 1.8, SHADOW); p.px(14, 5, VOID); p.px(12, 4, FOG); p.px(12, 6, SHADOW); }
  }, 17, 14);
  AL.sheep = [sheep(0), sheep(1), sheep(2)];
  // A groundhog: up on its haunches (alert), and two walking frames.
  const hog = (pose: number) => art((p) => {
    p.g.translate(1, 1);
    if (pose === 0) {
      p.ellipse(5, 6, 3, 3.6, AMBER); p.ellipse(5, 3, 2.4, 2, RUST); p.px(6, 2, VOID); p.px(7, 3, SHADOW); p.px(4, 7, LANTERN); p.px(5, 7, LANTERN);
      p.px(3, 1, RUST); p.px(7, 1, RUST); p.hline(3, 7, 9, RUST);
    } else {
      p.ellipse(5, 6, 4.4, 2.6, AMBER); p.ellipse(9, 5, 2, 1.8, RUST); p.px(10, 4, VOID); p.px(1, 5, RUST); p.px(0, 6, RUST);
      p.hline(2, 8, 4, LANTERN);
      p.px(2 + pose, 9, SHADOW); p.px(7 - pose, 9, SHADOW);
    }
  }, 13, 12);
  AL.hog = [hog(0), hog(1), hog(2)];
  AL.burrow = [art((p) => { p.ellipse(6, 4, 6, 2.6, RUST); p.ellipse(6, 3, 4.6, 1.6, AMBER); p.ellipse(6, 4, 2.6, 1.4, VOID); }, 13, 7, false)];
  // A raven, two wingbeats (drawn high over the crags; its shadow is drawn on the ground).
  AL.raven = [0, 1].map((f) => art((p) => {
    p.hline(3, 9, 4, VOID); p.px(10, 3, VOID); p.px(11, 3, SHADOW);
    if (f) { p.line(4, 4, 1, 0, VOID); p.line(8, 4, 11, 0, VOID); }
    else { p.line(4, 4, 0, 6, VOID); p.line(8, 4, 12, 6, VOID); }
    p.px(2, 5, VOID); p.px(1, 5, SHADOW);
  }, 13, 8, false));
}

/** Bake everything (after the town and Tidewater art). */
export function bakeAlpine(): void {
  STRUCT.house20 = [hutte(false), hutte(true)];
  STRUCT.house21 = [kaeserei(false), kaeserei(true)];
  STRUCT.house22 = [cottage(false), cottage(true)];
  STRUCT.house23 = [hearts(false), hearts(true)];
  STRUCT.house24 = [hall(false), hall(true)];
  STRUCT.house25 = [shine()];
  props();
  tors();
  critters();
}
