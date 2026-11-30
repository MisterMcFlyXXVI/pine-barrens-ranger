/** Phase 3 art: town tiles & props, building facades, interiors, Buster, tracks, festival decor, food icons. */
import { makeCanvas, Pen, outline, fromArt, flipH, Canv } from './canvas';
import { P } from './palette';
import { mulberry32 } from '../util';
import { GROUND, OBJ, STRUCT, ICON, MISC, tile, plankTile } from './sprites';

/* ---------------- ground ---------------- */

function cobble(seed: number): Canv {
  const { c, p, r } = tile(P.MIST, [[P.TWILIGHT, 0.04]], seed);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 2 : 0;
    for (let x = -off; x < 16; x += 4) {
      p.hline(x, x + 3, row * 4, P.TWILIGHT);
      p.vline(x, row * 4, row * 4 + 3, P.TWILIGHT);
      if (r() < 0.5) p.px(x + 1, row * 4 + 1, P.FOG);
    }
  }
  return c;
}

function railTile(): Canv {
  const { c, p, r } = tile(P.RUST, [[P.MIST, 0.12], [P.CRAN, 0.1]], 1210);
  for (let y = 1; y < 16; y += 4) p.rect(0, y, 16, 2, P.CRAN);
  for (let y = 1; y < 16; y += 4) p.hline(0, 15, y, P.AMBER);
  p.vline(3, 0, 15, P.MIST); p.vline(4, 0, 15, P.TWILIGHT);
  p.vline(11, 0, 15, P.MIST); p.vline(12, 0, 15, P.TWILIGHT);
  for (let i = 0; i < 3; i++) p.px(r() * 16, r() * 16, P.FOREST);
  return c;
}

function checker(): Canv {
  const { c, p } = tile(P.FOG, [], 1220);
  for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x += 4) if (((x + y) / 4) % 2 === 0) p.rect(x, y, 4, 4, P.SHADOW);
  p.px(1, 1, P.MOON);
  return c;
}

function marble(seed: number): Canv {
  const { c, p, r } = tile(P.FOG, [[P.LANTERN, 0.05], [P.MIST, 0.02]], seed);
  p.hline(0, 15, 15, P.MIST); p.vline(15, 0, 15, P.MIST);
  for (let i = 0; i < 2; i++) { let x = r() * 16; for (let y = 0; y < 16; y += 2) { p.px(x, y, P.MIST); x += r() < 0.5 ? 1 : -1; } }
  return c;
}

function stairs(): Canv {
  const { c, p } = tile(P.SHADOW, [], 1230);
  for (let k = 0; k < 4; k++) { p.rect(0, k * 4, 16, 3, k % 2 ? P.RUST : P.AMBER); p.hline(0, 15, k * 4, P.LANTERN); }
  p.rect(0, 0, 2, 16, P.CRAN); p.rect(14, 0, 2, 16, P.CRAN);
  return c;
}

/* ---------------- props ---------------- */

const mk = (w: number, h: number): { c: Canv; p: Pen } => { const { c, g } = makeCanvas(w, h); return { c, p: new Pen(g) }; };

function fountain(f: number): Canv {
  const { c, p } = mk(32, 34);
  p.ellipse(16, 25, 15, 8, P.MIST); p.ellipse(16, 24, 13, 6.5, P.TWILIGHT);
  p.ellipse(16, 23, 11, 5, f ? P.MIST : P.TWILIGHT);
  p.rect(14, 8, 4, 16, P.FOG); p.vline(17, 8, 23, P.MIST);
  p.ellipse(16, 9, 6, 2.5, P.MIST); p.ellipse(16, 8, 4, 1.5, P.TWILIGHT);
  const drops = f ? [[12, 4], [20, 5], [10, 12], [22, 13]] : [[13, 6], [19, 3], [9, 14], [23, 11]];
  for (const [x, y] of drops) { p.px(x, y, P.MOON); p.px(x, y + 1, P.MIST); }
  p.px(16, 2, P.FOG); p.px(16, 3, P.MOON);
  return outline(c);
}

function board(): Canv {
  const { c, p } = mk(16, 24);
  p.rect(2, 14, 2, 10, P.RUST); p.rect(12, 14, 2, 10, P.RUST);
  p.rect(0, 2, 16, 14, P.RUST); p.rect(1, 3, 14, 12, P.AMBER);
  p.rect(0, 0, 16, 3, P.CRAN);
  const notes: Array<[number, number, number]> = [[2, 4, P.FOG], [7, 5, P.LANTERN], [11, 4, P.MOON], [3, 9, P.LANTERN], [9, 10, P.FOG]];
  for (const [x, y, col] of notes) { p.rect(x, y, 4, 4, col); p.px(x + 1, y, P.RED); p.hline(x, x + 3, y + 2, P.MIST); }
  return outline(c);
}

function bench(): Canv {
  const { c, p } = mk(16, 14);
  p.rect(1, 2, 14, 3, P.AMBER); p.hline(1, 14, 4, P.RUST);
  p.rect(1, 7, 14, 3, P.AMBER); p.hline(1, 14, 9, P.RUST);
  p.rect(2, 10, 2, 4, P.SHADOW); p.rect(12, 10, 2, 4, P.SHADOW);
  return outline(c);
}

function flowerbed(): Canv {
  const { c, p } = mk(16, 14);
  p.rect(0, 6, 16, 8, P.RUST); p.hline(0, 15, 6, P.AMBER); p.rect(1, 7, 14, 4, P.CRAN);
  const r = mulberry32(1240);
  for (let i = 0; i < 10; i++) { const x = 1 + r() * 14, y = 2 + r() * 7; p.px(x, y + 1, P.FOREST); p.px(x, y, [P.RED, P.LANTERN, P.MOON, P.VIOLET][i % 4]); }
  return outline(c);
}

function counter(): Canv {
  const { c, p } = mk(16, 18);
  p.rect(0, 4, 16, 4, P.FOG); p.hline(0, 15, 4, P.MOON); p.hline(0, 15, 7, P.MIST);
  p.rect(0, 8, 16, 10, P.RED); p.hline(0, 15, 8, P.CRAN);
  for (let x = 3; x < 16; x += 5) p.vline(x, 9, 17, P.CRAN);
  return c;
}

function stool(): Canv {
  const { c, p } = mk(16, 16);
  p.ellipse(8, 7, 4, 2, P.RED); p.hline(5, 10, 6, P.LANTERN);
  p.rect(7, 9, 2, 6, P.MIST); p.hline(5, 10, 15, P.TWILIGHT);
  return outline(c);
}

function grill(): Canv {
  const { c, p } = mk(16, 22);
  p.rect(0, 6, 16, 16, P.SHADOW); p.rect(1, 6, 14, 4, P.MIST); p.hline(1, 14, 6, P.FOG);
  p.ellipse(5, 8, 2, 1, P.AMBER); p.ellipse(11, 8, 2, 1, P.LANTERN);
  p.rect(2, 12, 12, 6, P.TWILIGHT); p.px(4, 14, P.RED); p.px(8, 14, P.RED);
  p.px(5, 4, P.FOG); p.px(6, 2, P.MOON); p.px(11, 3, P.FOG);
  return outline(c);
}

function jukebox(f: number): Canv {
  const { c, p } = mk(16, 26);
  p.rect(1, 4, 14, 22, P.CRAN); p.ellipse(8, 6, 7, 4, P.CRAN);
  p.ellipse(8, 7, 5, 3, f ? P.LANTERN : P.AMBER);
  p.rect(3, 12, 10, 6, P.MIST); for (let x = 4; x < 12; x += 2) p.vline(x, 13, 16, P.TWILIGHT);
  p.rect(3, 20, 10, 4, P.SHADOW);
  for (let y = 5; y < 25; y += 3) { p.px(1, y, (y + f) % 2 ? P.RED : P.LANTERN); p.px(14, y, (y + f) % 2 ? P.LANTERN : P.RED); }
  return outline(c);
}

function shelf(seed: number): Canv {
  const { c, p } = mk(16, 26);
  const r = mulberry32(seed);
  p.rect(0, 0, 16, 26, P.RUST); p.rect(1, 1, 14, 24, P.CRAN);
  for (const y of [1, 9, 17]) {
    for (let x = 1; x < 15;) {
      const w = 2 + Math.floor(r() * 2), h = 3 + Math.floor(r() * 4);
      p.rect(x, y + 7 - h, w, h, [P.RED, P.MIST, P.FERN, P.LANTERN, P.AMBER, P.VIOLET][Math.floor(r() * 6)]);
      x += w + 1;
    }
    p.hline(0, 15, y + 7, P.AMBER);
  }
  return outline(c);
}

function anvil(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(2, 4, 13, 4, P.TWILIGHT); p.hline(2, 14, 4, P.MIST); p.rect(0, 5, 3, 2, P.TWILIGHT);
  p.rect(5, 8, 6, 3, P.SHADOW); p.rect(3, 11, 10, 4, P.RUST); p.hline(3, 12, 11, P.AMBER);
  p.rect(9, 1, 1, 3, P.RUST); p.rect(7, 0, 5, 2, P.MIST);
  return outline(c);
}

function forge(f: number): Canv {
  const { c, p } = mk(16, 30);
  p.rect(2, 0, 12, 30, P.MIST);
  for (let y = 2; y < 30; y += 4) p.hline(2, 13, y, P.TWILIGHT);
  p.rect(4, 16, 8, 8, P.VOID);
  p.rect(5, 19, 6, 5, f ? P.AMBER : P.RED); p.rect(6, 21, 4, 3, P.LANTERN);
  return outline(c);
}

function displayCase(): Canv {
  const { c, p } = mk(16, 26);
  p.rect(1, 20, 14, 6, P.AMBER); p.hline(1, 14, 20, P.LANTERN); p.hline(1, 14, 25, P.RUST);
  p.rect(2, 2, 12, 18, P.MOON); p.rect(3, 3, 10, 16, P.TWILIGHT);
  p.px(4, 4, P.FOG); p.px(4, 5, P.FOG); p.px(5, 4, P.FOG);
  p.hline(2, 13, 2, P.FOG);
  return outline(c);
}

function kiosk(open: boolean): Canv {
  const { c, p } = mk(16, 28);
  p.rect(1, 12, 14, 16, P.RUST); p.hline(1, 14, 12, P.AMBER);
  p.rect(0, 0, 16, 6, open ? P.RED : P.SHADOW);
  for (let x = 0; x < 16; x += 4) p.rect(x, 4, 2, 3, open ? P.FOG : P.TWILIGHT);
  p.vline(1, 6, 12, P.RUST); p.vline(14, 6, 12, P.RUST);
  if (open) { p.rect(3, 9, 3, 3, P.MOON); p.rect(7, 8, 3, 4, P.LANTERN); p.rect(11, 9, 3, 3, P.FERN); }
  return outline(c);
}

function mapTable(): Canv {
  const { c, p } = mk(16, 18);
  p.rect(0, 4, 16, 8, P.RUST); p.rect(1, 3, 14, 7, P.LANTERN);
  p.line(2, 5, 7, 8, P.FOREST); p.line(7, 8, 13, 4, P.TWILIGHT); p.px(10, 6, P.RED); p.px(11, 6, P.RED);
  p.rect(1, 12, 2, 6, P.CRAN); p.rect(13, 12, 2, 6, P.CRAN);
  p.px(13, 3, P.FOG); p.px(14, 4, P.FOG);
  return outline(c);
}

function railcar(restored: boolean): Canv {
  const { c, p } = mk(32, 52);
  const body = restored ? P.CRAN : P.RUST, trim = restored ? P.LANTERN : P.AMBER;
  p.rect(1, 4, 30, 44, body);
  p.rect(0, 2, 32, 4, restored ? P.SHADOW : P.CRAN);
  for (let y = 10; y < 44; y += 10) { p.rect(4, y, 10, 6, restored ? P.MIST : P.SHADOW); p.rect(18, y, 10, 6, restored ? P.MIST : P.SHADOW); }
  p.hline(1, 30, 8, trim);
  if (!restored) { const r = mulberry32(1250); for (let i = 0; i < 40; i++) p.px(1 + r() * 30, 4 + r() * 44, r() < 0.5 ? P.CRAN : P.AMBER); }
  p.rect(2, 48, 6, 4, P.SHADOW); p.rect(24, 48, 6, 4, P.SHADOW);
  return outline(c);
}

function ticketBooth(): Canv {
  const { c, p } = mk(16, 28);
  p.rect(1, 8, 14, 20, P.CRAN); p.rect(0, 4, 16, 5, P.FOREST); p.hline(0, 15, 4, P.MOSS);
  p.rect(3, 11, 10, 7, P.TWILIGHT); p.rect(4, 12, 8, 5, P.MIST); p.hline(3, 12, 18, P.AMBER);
  p.rect(5, 21, 6, 3, P.LANTERN); p.hline(6, 9, 22, P.RUST);
  p.rect(5, 0, 6, 4, P.AMBER);
  return outline(c);
}

function signalLantern(lit: boolean): Canv {
  const { c, p } = mk(16, 32);
  p.rect(7, 8, 2, 24, P.SHADOW); p.rect(5, 29, 6, 3, P.SHADOW);
  p.rect(4, 1, 8, 8, P.VOID); p.rect(5, 2, 6, 6, lit ? P.RED : P.CRAN); p.px(6, 3, lit ? P.LANTERN : P.RUST);
  p.hline(3, 12, 0, P.SHADOW);
  return outline(c);
}

function register(): Canv {
  const { c, p } = mk(16, 18);
  p.rect(0, 4, 16, 4, P.FOG); p.rect(0, 8, 16, 10, P.RED); p.hline(0, 15, 8, P.CRAN);
  p.rect(3, 0, 10, 5, P.AMBER); p.rect(4, 1, 8, 2, P.LANTERN); p.px(6, 3, P.SHADOW); p.px(9, 3, P.SHADOW);
  return c;
}

function poster(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(3, 2, 10, 13, P.LANTERN); p.hline(3, 12, 2, P.RED);
  p.ellipse(8, 8, 3, 3, P.SHADOW); p.px(7, 7, P.RED); p.px(9, 7, P.RED);
  p.hline(4, 11, 12, P.RUST); p.hline(5, 10, 13, P.RUST);
  return outline(c);
}

function hedge(): Canv {
  const { c, p } = mk(16, 16);
  const r = mulberry32(1260);
  p.rect(0, 4, 16, 11, P.FOREST);
  for (let i = 0; i < 30; i++) p.px(r() * 16, 4 + r() * 11, r() < 0.4 ? P.MOSS : P.PINE);
  p.hline(0, 15, 4, P.MOSS); p.hline(0, 15, 14, P.PINE);
  return c;
}

function boothSeat(): Canv {
  const { c, p } = mk(16, 20);
  p.rect(2, 0, 12, 12, P.RED); p.hline(2, 13, 0, P.LANTERN); p.vline(13, 0, 11, P.CRAN);
  p.rect(1, 11, 14, 5, P.RED); p.hline(1, 14, 11, P.LANTERN); p.rect(2, 16, 12, 4, P.SHADOW);
  return outline(c);
}

/* ---------------- buildings ---------------- */

/**
 * A town building's looks: by day; at night with every window dark (porch lamps on);
 * and one overlay per group of windows ('main' rooms, 'attic', 'upper' floor, the
 * diner 'sign') that the renderer lays on top when someone is there to light them.
 * `lights` holds each group's window centres for the night lighting.
 */
export interface TownArt { day: Canv; night: Canv; layers: Record<string, Canv>; lights: Record<string, Array<[number, number]>> }
export const TOWN_ART: Record<string, TownArt> = {};
/** While baking a night look: which window groups are lit (null = all), and where lit windows were drawn. */
let onGroups: Set<string> | null = null;
let litNow: Array<[string, number, number]> | null = null;
const glow = (night: boolean, group: string) => night && group !== 'never' && (group === 'lamp' || onGroups === null || onGroups.has(group));

/** Trim colour of the building being drawn (window frames, sills, corner boards). */
let trimNow: number = P.FOG;

/**
 * A wall-and-roof front: clapboard siding, a shingled roof with staggered tabs, a shadow under the
 * eaves, painted corner boards (`trim`, or -1 for brick/plaster), and a fieldstone foundation.
 */
function facade(W: number, H: number, wallTop: number, wall: number, wallSh: number, roof: number, roofSh: number, seed: number, wear = 0, trim: number = P.FOG): { c: Canv; p: Pen } {
  const { c, p } = mk(W, H);
  const r = mulberry32(seed);
  trimNow = trim < 0 ? P.FOG : trim;
  p.rect(2, wallTop, W - 4, H - wallTop, wall);
  for (let y = wallTop + 3; y < H; y += 4) p.hline(2, W - 3, y, wallSh);
  const inset = (y: number) => Math.round((1 - (y - 4) / (wallTop - 1)) * 8);
  for (let y = 4; y <= wallTop + 3; y++) {
    // Courses of shingles: a dark butt line every 4 rows and staggered joints between the tabs.
    const course = (y - 4) >> 2;
    for (let x = inset(y); x < W - inset(y); x++) p.px(x, y, (y - 4) % 4 === 3 ? roofSh : ((x + course * 3) % 6 === 0 ? roofSh : roof));
  }
  p.hline(8, W - 9, 4, P.SHADOW);
  p.hline(9, W - 10, 5, roofSh); // ridge cap
  for (let i = 0; i < 6; i++) p.px(10 + r() * (W - 20), 8 + r() * (wallTop - 8), roofSh);
  if (wear > 0) {
    // Moss creeping over the shingles, a few slipped shingles.
    for (let i = 0; i < Math.round(8 * wear); i++) {
      const y = Math.round(10 + r() * (wallTop - 10)), x = Math.round(inset(y) + 3 + r() * (W - 2 * inset(y) - 8));
      p.rect(x, y, 3, 2, P.MOSS); p.px(x + 1, y - 1, P.FOREST); p.px(x + 3, y + 1, P.FERN);
    }
    for (let i = 0; i < Math.round(4 * wear); i++) {
      const y = Math.round(8 + r() * (wallTop - 12)), x = Math.round(inset(y) + 4 + r() * (W - 2 * inset(y) - 10));
      p.rect(x, y, 4, 2, P.SHADOW);
    }
    // Rain streaks under the eaves, a cracked board and a patched one.
    for (let i = 0; i < Math.round(6 * wear); i++) {
      const x = Math.round(6 + r() * (W - 12)), len = Math.round(5 + r() * 12);
      p.vline(x, wallTop + 4, wallTop + 4 + len, wallSh);
    }
    for (let i = 0; i < Math.round(3 * wear); i++) {
      const x = Math.round(6 + r() * (W - 20)), y = wallTop + 6 + Math.round(r() * (H - wallTop - 14) / 4) * 4;
      p.hline(x, x + 5 + Math.round(r() * 4), y, P.SHADOW);
    }
    const px = Math.round(8 + r() * (W - 26)), py = wallTop + 10 + Math.round(r() * (H - wallTop - 22));
    p.rect(px, py, 10, 4, P.AMBER); p.hline(px, px + 9, py + 3, P.RUST); p.px(px + 1, py + 1, P.SHADOW); p.px(px + 8, py + 1, P.SHADOW);
  }
  p.hline(0, W - 1, wallTop + 3, P.SHADOW);
  p.hline(2, W - 3, wallTop + 4, wallSh); p.hline(2, W - 3, wallTop + 5, wallSh); // shadow under the eaves
  if (trim >= 0) for (const x of [2, W - 5]) { p.rect(x, wallTop + 4, 3, H - wallTop - 10, trim); p.vline(x + 2, wallTop + 6, H - 7, wallSh); }
  // Fieldstone foundation.
  p.rect(2, H - 6, W - 4, 6, P.SHADOW);
  for (let y = H - 6; y < H; y += 3) for (let x = 2 + ((y >> 1) % 2) * 3; x < W - 4; x += 6) { p.rect(x, y, 5, 2, P.TWILIGHT); p.px(x, y, P.MIST); }
  return { c, p };
}

/** A window; at night the pane glows and (when lit) is recorded for the lighting. Curtains make it lived-in. */
function window4(p: Pen, x: number, y: number, night: boolean, w = 18, h = 14, curtain = -1, group = 'main', shutter = -1): void {
  const lit = glow(night, group);
  if (shutter >= 0) for (const sx of [x - 5, x + w + 1]) { p.rect(sx, y, 4, h, shutter); for (let k = y + 2; k < y + h - 1; k += 2) p.hline(sx + 1, sx + 2, k, P.SHADOW); }
  p.rect(x - 1, y - 1, w + 2, h + 2, P.SHADOW);
  p.rect(x, y, w, h, trimNow); p.rect(x + 2, y + 2, w - 4, h - 4, lit ? P.LANTERN : night ? P.SHADOW : P.TWILIGHT);
  p.rect(x - 2, y + h, w + 4, 2, trimNow); p.hline(x - 2, x + w + 1, y + h + 2, P.SHADOW); // sill
  if (!night) { p.px(x + 3, y + 3, P.MIST); p.px(x + 4, y + 3, P.MIST); p.px(x + 3, y + 4, P.MIST); }
  p.hline(x + 2, x + w - 3, y + (h >> 1), P.SHADOW); // the sash
  if (curtain >= 0) {
    // Tied-back curtains in the corners.
    for (let k = 0; k < 3; k++) { p.hline(x + 2, x + 4 - k, y + 2 + k, curtain); p.hline(x + w - 5 + k, x + w - 3, y + 2 + k, curtain); }
    p.vline(x + 2, y + 2, y + h - 3, curtain); p.vline(x + w - 3, y + 2, y + h - 3, curtain);
  }
  p.vline(x + (w >> 1), y + 2, y + h - 3, P.SHADOW);
  if (lit && litNow) litNow.push([group, x + (w >> 1), y + (h >> 1)]);
}

/** A small attic window up in the gable. */
function atticWindow(p: Pen, cx: number, y: number, night: boolean, group = 'attic'): void {
  const lit = glow(night, group);
  p.rect(cx - 5, y, 10, 9, P.SHADOW); p.rect(cx - 4, y + 1, 8, 7, P.AMBER);
  p.rect(cx - 3, y + 2, 6, 5, lit ? P.LANTERN : night ? P.SHADOW : P.MIST);
  p.vline(cx, y + 2, y + 6, P.RUST); p.hline(cx - 3, cx + 2, y + 4, P.RUST);
  if (lit && litNow) litNow.push([group, cx, y + 4]);
}

/** A brick chimney poking up through the roof. */
function chimneyStack(p: Pen, x: number, y0: number, y1: number): void {
  p.rect(x, y0, 7, y1 - y0, P.RUST); p.rect(x - 1, y0, 9, 2, P.SHADOW);
  for (let y = y0 + 3; y < y1; y += 3) p.hline(x, x + 6, y, P.CRAN);
  for (let y = y0 + 4; y < y1; y += 6) p.px(x + 3, y, P.CRAN);
}

/** Window box with geraniums or marigolds. */
function flowerBox(p: Pen, x: number, y: number, w: number, bloom: number): void {
  for (let k = 0; k < w; k += 2) { p.px(x + k, y - 1, P.MOSS); p.px(x + k + 1, y - 2, k % 4 ? bloom : P.FERN); }
  p.rect(x - 1, y, w + 2, 3, P.RUST); p.hline(x - 1, x + w, y, P.AMBER);
}

/** Ivy climbing from the ground: wandering stems with clusters of leaves. */
function ivy(p: Pen, x: number, yBottom: number, height: number, spread: number, seed: number, xMin = 1, xMax = 999): void {
  const r = mulberry32(seed);
  const stems = 2 + Math.round(spread / 6);
  for (let s = 0; s < stems; s++) {
    let cx = x + Math.round((r() - 0.5) * spread);
    const top = yBottom - Math.round(height * (0.45 + r() * 0.55));
    for (let y = yBottom; y > top; y--) {
      if (r() < 0.3) cx += r() < 0.5 ? -1 : 1;
      cx = Math.max(xMin, Math.min(xMax, cx));
      p.px(cx, y, P.PINE);
      if ((y + s) % 2 === 0) {
        const lx = Math.max(xMin, Math.min(xMax - 1, cx + Math.round((r() - 0.5) * 4)));
        const c = r() < 0.4 ? P.MOSS : r() < 0.7 ? P.FOREST : P.PINE;
        p.px(lx, y, c); p.px(lx + 1, y, c); p.px(lx, y - 1, c);
        if (r() < 0.25) p.px(lx + 1, y - 1, P.FERN);
      }
    }
  }
}

function door(p: Pen, x: number, y: number, h: number, col: number): void {
  p.rect(x - 1, y - 1, 14, h + 1, P.SHADOW); p.rect(x, y, 12, h, col);
  p.vline(x + 5, y, y + h - 1, P.SHADOW); p.px(x + 9, y + h / 2, P.LANTERN);
}

/** A porch lamp beside a door (glows at night). */
function porchLamp(p: Pen, x: number, y: number, night: boolean): void {
  p.rect(x, y, 4, 5, P.SHADOW); p.rect(x + 1, y + 1, 2, 3, night ? P.LANTERN : P.MIST); p.px(x + 1, y - 1, P.SHADOW);
  if (night && litNow) litNow.push(['lamp', x + 2, y + 3]);
}

function diner(night: boolean, wear = 0.6): Canv {
  const W = 128, H = 112;
  const { c, p } = facade(W, H, 44, P.FOG, P.MIST, P.RED, P.CRAN, 1300, wear);
  chimneyStack(p, 104, 4, 22);
  p.rect(2, 72, W - 4, 4, P.RED); p.rect(2, 80, W - 4, 2, P.RED);
  const neon = glow(night, 'sign');
  p.rect(28, 22, 72, 16, P.SHADOW); p.rect(30, 24, 68, 12, neon ? P.LANTERN : P.AMBER);
  for (let x = 34; x < 94; x += 8) p.rect(x, 27, 5, 6, neon ? P.RED : P.RUST);
  if (neon) p.rect(82, 27, 5, 6, P.SHADOW); // one letter of the sign is burnt out
  window4(p, 12, 56, night, 22, 14, P.RED); window4(p, 92, 56, night, 22, 14, P.RED);
  flowerBox(p, 13, 74, 20, P.RED); flowerBox(p, 93, 74, 20, P.RED);
  door(p, 52, 84, 28, P.RED);
  porchLamp(p, 44, 86, night);
  // A blade sign on the corner: EAT, in letters that glow at night.
  p.rect(114, 44, 10, 27, P.SHADOW); p.rect(115, 45, 8, 25, neon ? P.RED : P.CRAN);
  const L = neon ? P.LANTERN : night ? P.MIST : P.FOG;
  p.vline(117, 47, 51, L); p.hline(117, 120, 47, L); p.hline(117, 119, 49, L); p.hline(117, 120, 51, L);           // E
  p.vline(117, 54, 58, L); p.vline(120, 54, 58, L); p.hline(117, 120, 54, L); p.hline(117, 120, 56, L);           // A
  p.hline(117, 121, 61, L); p.vline(119, 61, 66, L);                                                              // T
  if (neon && litNow) litNow.push(['sign', 119, 57]);
  ivy(p, 6, H - 1, 40, 8, 1301, 2, W - 3);
  if (neon && litNow) litNow.push(['sign', 64, 30]); // the neon-ish sign
  return outline(c);
}

function store(night: boolean, wear = 0.8): Canv {
  const W = 128, H = 112;
  const { c, p } = facade(W, H, 44, P.AMBER, P.RUST, P.FOREST, P.PINE, 1310, wear);
  atticWindow(p, 64, 10, night);
  p.rect(6, 50, W - 12, 6, P.FOREST); for (let x = 6; x < W - 6; x += 8) p.rect(x, 50, 4, 6, P.FOG);
  p.rect(84, 50, 4, 6, P.RUST); // a faded awning stripe
  p.rect(30, 26, 68, 12, P.LANTERN); p.hline(34, 92, 31, P.RUST); p.hline(36, 88, 33, P.RUST);
  window4(p, 12, 60, night, 24, 18); window4(p, 92, 60, night, 24, 18);
  door(p, 52, 82, 30, P.FOREST);
  p.rect(100, 84, 12, 10, P.RUST); p.rect(102, 86, 8, 4, P.MIST);
  porchLamp(p, 70, 84, night);
  ivy(p, W - 8, H - 1, 62, 12, 1311, 2, W - 3);
  return outline(c);
}

function museum(night: boolean): Canv {
  const W = 192, H = 144;
  const { c, p } = mk(W, H);
  const r = mulberry32(1340);
  trimNow = P.FOG;
  // Red brick, the way county seats built them: white stone columns, cornice and pediment.
  p.rect(4, 54, W - 8, H - 54, P.RUST);
  for (let y = 57; y < H - 8; y += 4) {
    p.hline(4, W - 5, y, P.CRAN);
    for (let x = 6 + ((y >> 2) % 2) * 4; x < W - 5; x += 8) p.vline(x, y + 1, y + 3, P.CRAN);
  }
  for (let i = 0; i < 14; i++) p.rect(8 + Math.round(r() * (W - 20)), 58 + Math.round(r() * 60), 3, 1, P.AMBER); // weathered bricks
  // Pediment and its slate roof.
  for (let y = 10; y < 54; y++) {
    const half = Math.round(((y - 10) / 44) * (W / 2 - 4));
    p.hline(W / 2 - half, W / 2 + half - 1, y, y < 16 || y > 47 ? P.TWILIGHT : (y % 6 === 0 ? P.MIST : P.FOG));
  }
  for (let y = 16; y < 48; y++) { const half = Math.round(((y - 10) / 44) * (W / 2 - 4)); p.px(W / 2 - half + 1, y, P.TWILIGHT); p.px(W / 2 + half - 2, y, P.TWILIGHT); }
  // Weathering: moss in the pediment corners, streaks under the cornice.
  for (let i = 0; i < 7; i++) { const y = 30 + Math.round(r() * 16), half = Math.round(((y - 10) / 44) * (W / 2 - 4)); const x = W / 2 - half + 6 + Math.round(r() * (half * 2 - 12)); p.rect(x, y, 3, 2, P.MOSS); p.px(x + 1, y - 1, P.FERN); }
  for (let i = 0; i < 9; i++) { const x = 8 + Math.round(r() * (W - 16)); p.vline(x, 58, 60 + Math.round(r() * 12), P.CRAN); }
  p.rect(0, 48, W, 6, P.FOG); p.hline(0, W - 1, 52, P.MIST); p.hline(0, W - 1, 53, P.SHADOW); // cornice
  for (let x = 4; x < W - 4; x += 6) p.rect(x, 50, 3, 2, P.MIST);                          // dentils
  p.ellipse(W / 2, 34, 7, 7, P.AMBER); p.ellipse(W / 2, 34, 5, 5, P.LANTERN);            // the clock
  p.vline(W / 2, 30, 34, P.SHADOW); p.hline(W / 2, W / 2 + 3, 34, P.SHADOW);
  if (night && litNow) litNow.push(['lamp', W / 2, 34]);
  // Two storeys of tall windows set in the bays between the columns (the columns stand in front of the wall).
  // Agnes's office upstairs stays lit late; a couple of rooms are always dark.
  for (const [x, y, grp] of [[19, 64, 'never'], [43, 64, 'upper'], [135, 64, 'upper'], [159, 64, 'never'], [19, 90, 'main'], [43, 90, 'main'], [135, 90, 'main'], [159, 90, 'main']] as Array<[number, number, string]>) {
    window4(p, x, y, night, 14, y < 80 ? 16 : 20, y < 80 ? P.CRAN : -1, grp);
  }
  // White columns with capitals and bases, in pairs either side of the wide centre bay with the door.
  for (const x of [8, 32, 56, 128, 152, 176]) { p.rect(x - 2, 55, 12, 3, P.FOG); p.rect(x, 58, 8, H - 66, P.FOG); p.vline(x + 6, 58, H - 9, P.MIST); p.vline(x + 7, 58, H - 9, P.MIST); p.rect(x - 2, H - 10, 12, 3, P.FOG); }
  // Granite steps up to the door.
  p.rect(74, H - 7, 44, 7, P.MIST); p.hline(74, 117, H - 7, P.FOG); p.hline(78, 113, H - 4, P.FOG);
  p.rect(4, H - 7, 70, 7, P.SHADOW); p.rect(118, H - 7, W - 122, 7, P.SHADOW);
  for (let x = 6; x < W - 6; x += 7) if (x < 72 || x > 118) { p.rect(x, H - 6, 5, 2, P.TWILIGHT); p.rect(x + 3, H - 3, 5, 2, P.TWILIGHT); }
  door(p, 86, 102, 35, P.FOREST);
  p.rect(70, 62, 52, 10, P.SHADOW); p.rect(72, 64, 48, 6, P.AMBER);
  porchLamp(p, 74, 104, night); porchLamp(p, 114, 104, night);
  ivy(p, 8, H - 8, 80, 10, 1341, 4, W - 5);
  ivy(p, W - 10, H - 8, 50, 8, 1342, 4, W - 5);
  return outline(c);
}

/**
 * A house's roof shape and how far gone it is. Paint is separate (HOUSE_PAINT), so
 * the six homes on Hollow Lane read as six different buildings, not one recoloured.
 */
const HOUSE_ROOF: Array<[number, number, number]> = [
  [P.TWILIGHT, P.SHADOW, 0.5],  // 0 gable-front, cedar shingle
  [P.CRAN, P.SHADOW, 0.7],      // 1 white clapboard with a full front porch
  [P.FOREST, P.PINE, 1],        // 2 sagging side-gable, dormer, bare board
  [P.SHADOW, P.VOID, 0.45],     // 3 sage with shutters and a porch
  [P.PINE, P.SHADOW, 0.7],      // 4 brick front, attic window
  [P.RUST, P.CRAN, 0.3],        // 5 half-timbered plaster
];

interface HousePaint { wall: number; wallSh: number; trim: number; shutter: number; curtain: number; door: number; bloom: number }

const HOUSE_PAINT: HousePaint[] = [
  { wall: P.AMBER, wallSh: P.RUST, trim: P.FOG, shutter: -1, curtain: P.CRAN, door: P.FOREST, bloom: P.RED },
  { wall: P.FOG, wallSh: P.MIST, trim: P.LANTERN, shutter: P.FOREST, curtain: P.RED, door: P.FOREST, bloom: P.LANTERN },
  { wall: P.LANTERN, wallSh: P.AMBER, trim: P.FOG, shutter: P.FOREST, curtain: P.RED, door: P.TWILIGHT, bloom: P.VIOLET },
  { wall: P.MOSS, wallSh: P.FOREST, trim: P.FOG, shutter: P.SHADOW, curtain: P.LANTERN, door: P.CRAN, bloom: P.RED },
  { wall: P.RUST, wallSh: P.CRAN, trim: -1, shutter: -1, curtain: P.FOG, door: P.FOREST, bloom: P.LANTERN },
  { wall: P.MIST, wallSh: P.TWILIGHT, trim: P.FOG, shutter: P.SHADOW, curtain: P.FOG, door: P.FOREST, bloom: P.MOON },
];

/** style + paint for the six homes on Hollow Lane (Agnes, Miller-Thorne, Finch, Calloway, Ruth, Meissgeier). */
const HOUSE_LOOKS: Array<[number, number]> = [[0, 0], [1, 1], [2, 5], [3, 3], [4, 4], [5, 2]];

/** A sagging full-width porch: shed roof on posts, a rail, boards underfoot. */
function porch(p: Pen, W: number, H: number, roof: number, roofSh: number, floorCol: number): void {
  const y0 = 52;
  p.rect(3, H - 14, W - 6, 8, floorCol);
  for (let y = H - 13; y < H - 6; y += 3) p.hline(3, W - 4, y, P.SHADOW);
  p.rect(W / 2 - 10, H - 5, 20, 4, P.MIST); p.hline(W / 2 - 10, W / 2 + 9, H - 2, P.SHADOW);
  for (const x of [7, 30, 62, W - 10]) { p.rect(x, y0 + 4, 3, H - 12 - y0, P.SHADOW); p.vline(x, y0 + 4, H - 12, P.TWILIGHT); }
  p.hline(7, W - 10, H - 22, P.AMBER); p.hline(7, W - 10, H - 21, P.RUST);
  for (let x = 10; x < W - 10; x += 6) p.px(x, H - 21, P.SHADOW);
  // The porch roof sags a little in the middle.
  for (let x = 2; x < W - 2; x++) {
    const sag = Math.round(Math.sin((x / (W - 4)) * Math.PI) * 2);
    p.px(x, y0 + sag, P.SHADOW);
    p.px(x, y0 + 1 + sag, roof);
    p.px(x, y0 + 2 + sag, roofSh);
  }
  p.hline(2, W - 3, y0 + 4, P.SHADOW);
}

/** A gabled dormer in the roof; its window lights with the attic. */
function dormer(p: Pen, cx: number, y: number, night: boolean): void {
  for (let k = 0; k < 9; k++) p.hline(cx - 2 - k, cx + 2 + k, y + k, k === 8 ? P.SHADOW : P.TWILIGHT);
  p.rect(cx - 8, y + 9, 17, 15, P.FOG); p.rect(cx - 7, y + 10, 15, 13, night ? P.SHADOW : P.MIST);
  p.rect(cx - 5, y + 12, 11, 9, night ? P.SHADOW : P.TWILIGHT);
  p.vline(cx, y + 12, y + 20, P.SHADOW);
  if (night && litNow && glow(night, 'attic')) litNow.push(['attic', cx, y + 16]);
}

function house(night: boolean, style: number, paint: number): Canv {
  const W = 96, H = 96;
  const [rf, rs, wear] = HOUSE_ROOF[style % 6];
  const pt = HOUSE_PAINT[paint % 6];
  const { c, p } = facade(W, H, 44, pt.wall, pt.wallSh, rf, rs, 1320 + style * 7 + paint, wear, pt.trim);
  if (style === 5) fachwerk(p, W, H);
  if (paint === 4) { for (let y = 46; y < H - 6; y += 4) for (let x = 3 + ((y >> 2) % 2) * 4; x < W - 3; x += 8) p.vline(x, y + 1, y + 3, P.CRAN); } // brick coursing
  chimneyStack(p, style === 1 || paint === 4 ? 18 : 70, 2, 20);
  if (style === 0 || style === 4) atticWindow(p, 48, 18, night);
  if (style === 2) dormer(p, 40, 20, night);
  if (style === 3) { atticWindow(p, 30, 18, night); atticWindow(p, 66, 18, night); }
  if (style === 1 || style === 3) porch(p, W, H, rf, rs, P.AMBER);
  window4(p, 14, 60, night, 16, 14, pt.curtain, 'main', pt.shutter);
  flowerBox(p, 14, 78, 16, pt.bloom);
  door(p, 38, 66, 30, pt.door);
  window4(p, 70, 60, night, 14, 14, pt.curtain, 'main', pt.shutter);
  porchLamp(p, 54, 68, night);
  if (style === 0) ivy(p, 6, H - 1, 50, 8, 1325, 2, W - 3);
  if (style === 1) { ivy(p, W - 8, H - 1, 70, 14, 1326, 2, W - 3); ivy(p, 30, H - 1, 22, 4, 1327, 2, W - 3); }
  if (style === 2) { ivy(p, 88, H - 1, 36, 6, 1328, 2, W - 3); ivy(p, 6, H - 1, 44, 8, 1336, 2, W - 3); }
  if (style === 3) ivy(p, 8, H - 1, 30, 6, 1329, 2, W - 3);
  if (style === 4) { ivy(p, 6, H - 1, 58, 10, 1330, 2, W - 3); ivy(p, W - 8, H - 1, 40, 8, 1334, 2, W - 3); }
  if (style === 5) { barnStar(p, 77, 51, 6); ivy(p, 6, H - 1, 26, 4, 1335, 2, W - 3); }
  if (paint === 5) { // weathered grey: bare wood where the paint has gone
    const r = mulberry32(1337);
    for (let i = 0; i < 5; i++) p.rect(6 + Math.round(r() * (W - 20)), 50 + Math.round(r() * 30), 5, 3, P.AMBER);
  }
  return outline(c);
}

/** Dark timber framing over pale plaster (posts, rails and braces that stay clear of the windows and door). */
function fachwerk(p: Pen, W: number, H: number): void {
  const T = P.SHADOW;
  for (const x of [3, 34, 62, W - 4]) p.rect(x - 1, 45, 2, H - 52, T);
  p.rect(2, 45, W - 4, 2, T); p.rect(2, 57, 36, 2, T); p.rect(60, 57, W - 62, 2, T); p.rect(2, H - 8, W - 4, 2, T);
  for (let k = 0; k < 10; k++) { p.px(5 + k, 47 + k, T); p.px(6 + k, 47 + k, T); p.px(32 - k, 47 + k, T); p.px(33 - k, 47 + k, T); }
  for (let k = 0; k < 10; k++) { p.px(64 + k, 47 + k, T); p.px(65 + k, 47 + k, T); p.px(W - 6 - k, 47 + k, T); p.px(W - 7 - k, 47 + k, T); }
  for (let k = 0; k < 24; k++) { p.px(5 + Math.floor(k * 0.9), 64 + k, T); }
  for (let k = 0; k < 10; k++) p.px(30 - k, 76 + k, T);
}

/** A Pennsylvania Dutch hex sign: an eight-point star in a ring. */
export function barnStar(p: Pen, cx: number, cy: number, r: number): void {
  p.ellipse(cx, cy, r + 1, r + 1, P.SHADOW); p.ellipse(cx, cy, r, r, P.LANTERN);
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * Math.PI * 2;
    for (let k = 1; k < r; k++) p.px(Math.round(cx + Math.cos(t) * k), Math.round(cy + Math.sin(t) * k), a % 2 ? P.AMBER : P.RED);
  }
  p.px(cx, cy, P.CRAN);
}

function station(night: boolean, restored: boolean): Canv {
  const W = 112, H = 112;
  const { c, p } = facade(W, H, 48, restored ? P.CRAN : P.RUST, P.SHADOW, restored ? P.FOREST : P.TWILIGHT, P.SHADOW, 1330, restored ? 0.3 : 1);
  p.rect(20, 28, 72, 12, P.LANTERN); p.hline(24, 88, 33, P.RUST);
  window4(p, 10, 60, night, 20, 16, -1, restored ? 'main' : 'never'); window4(p, 82, 60, night, 20, 16, -1, restored ? 'main' : 'never');
  if (!restored) {
    for (const x of [10, 82]) { p.line(x, 60, x + 20, 76, P.AMBER); p.line(x + 20, 60, x, 76, P.AMBER); }
    p.line(40, 70, 72, 100, P.AMBER); p.line(72, 70, 40, 100, P.AMBER);
  }
  door(p, 50, 72, 40, restored ? P.FOREST : P.SHADOW);
  // Barney keeps a lantern hung by the door, boarded up or not.
  porchLamp(p, 42, 74, night);
  p.ellipse(56, 18, 6, 6, P.FOG); p.px(56, 15, P.SHADOW); p.px(56, 16, P.SHADOW); p.px(57, 18, P.SHADOW);
  ivy(p, 6, H - 1, restored ? 30 : 70, 12, 1331, 2, W - 3);
  ivy(p, W - 8, H - 1, restored ? 20 : 58, 10, 1332, 2, W - 3);
  return outline(c);
}

/**
 * The old chapel on the hill above Main Street: white clapboard gone grey, a steeple
 * leaning a hair off plumb, windows boarded, and one votive candle somebody still keeps.
 */
function church(night: boolean, roofed = false): Canv {
  const W = 128, H = 144;
  const { c, p } = mk(W, H);
  const r = mulberry32(1710);
  trimNow = P.FOG;
  const wall = night ? P.SHADOW : P.FOG, wallSh = night ? P.TWILIGHT : P.MIST;
  const roof = night ? P.SHADOW : P.TWILIGHT, roofSh = night ? P.VOID : P.SHADOW;
  const pane = night ? P.SHADOW : P.TWILIGHT;
  // Fieldstone foundation under the whole front.
  p.rect(4, H - 8, W - 8, 8, P.SHADOW);
  for (let y = H - 8; y < H; y += 3) for (let x = 6 + ((y >> 1) % 2) * 3; x < W - 6; x += 6) { p.rect(x, y, 5, 2, P.TWILIGHT); p.px(x, y, P.MIST); }
  // The nave: clapboard wall under a long roof sagging between the gable ends.
  p.rect(6, 92, W - 12, H - 100, wall);
  for (let y = 95; y < H - 8; y += 4) p.hline(6, W - 7, y, wallSh);
  for (let y = 58; y < 92; y++) {
    const t = (y - 58) / 34, half = Math.round(t * 62), sag = Math.round(Math.sin(t * Math.PI) * 2);
    for (let x = W / 2 - half + sag; x < W / 2 + half + sag; x++) {
      const line = roofed
        ? (y - 58) % 5 === 0 ? (night ? P.TWILIGHT : P.MIST) : x % 13 === 0 ? (night ? P.SHADOW : P.MIST) : roof
        : (y - 58) % 4 === 3 || (x + (y >> 2) * 3) % 7 === 0 ? roofSh : roof;
      p.px(x, y, line);
    }
  }
  p.hline(2, W - 3, 92, P.SHADOW); p.hline(6, W - 7, 93, wallSh);
  if (roofed) {
    // New tin: the eave catches the light along both sides of the tower, and a
    // fresh gutter runs the length of the nave.
    p.hline(6, 43, 91, night ? P.TWILIGHT : P.FOG);
    p.hline(84, W - 7, 91, night ? P.TWILIGHT : P.FOG);
    p.hline(6, 43, 92, P.AMBER); p.hline(84, W - 7, 92, P.AMBER);
  } else {
    // Moss creeping over the shingles, a few slipped ones.
    for (let i = 0; i < 9; i++) {
      const y = 60 + Math.round(r() * 28), half = Math.round(((y - 58) / 34) * 62);
      const x = W / 2 - half + 8 + Math.round(r() * Math.max(4, half * 2 - 16));
      p.rect(x, y, 3, 2, P.MOSS); p.px(x + 1, y - 1, P.FERN);
    }
    for (let i = 0; i < 5; i++) {
      const y = 60 + Math.round(r() * 28), half = Math.round(((y - 58) / 34) * 62);
      p.rect(W / 2 - half + 10 + Math.round(r() * Math.max(4, half * 2 - 20)), y, 4, 2, P.SHADOW);
    }
  }
  // Tower, belfry and the bell.
  p.rect(44, 64, 40, H - 72, wall);
  for (let y = 70; y < H - 8; y += 4) p.hline(44, 83, y, wallSh);
  for (const x of [44, 80]) { p.rect(x, 64, 3, H - 72, trimNow); p.vline(x + 2, 70, H - 10, wallSh); }
  p.rect(54, 68, 20, 18, P.SHADOW); p.rect(55, 69, 18, 16, night ? P.VOID : P.TWILIGHT);
  for (let x = 57; x < 73; x += 2) p.vline(x, 69, 84, P.SHADOW);
  p.rect(62, 72, 4, 5, P.AMBER); p.hline(60, 67, 77, P.LANTERN); p.px(64, 78, P.SHADOW); p.px(64, 70, P.VOID);
  if (roofed) {
    // The bell swings free on a new yoke, its clapper showing under the mouth.
    p.rect(61, 70, 6, 2, P.AMBER); p.hline(60, 67, 69, P.LANTERN);
    p.rect(62, 72, 4, 5, P.AMBER); p.hline(60, 67, 77, P.LANTERN);
    p.px(64, 78, P.RUST); p.px(64, 79, P.SHADOW);
  }
  // Steeple, leaning a hair east, with a plain cross on top.
  for (let y = 10; y <= 66; y++) {
    const k = (y - 10) / 56, half = Math.round(2 + k * 19), lean = Math.round(k * 3);
    p.hline(64 - half + lean, 64 + half + lean, y, y < 14 ? P.TWILIGHT : y % 5 === 0 ? roofSh : roof);
  }
  p.vline(67, 12, 66, roofSh);
  p.rect(64, 0, 2, 11, P.SHADOW); p.hline(61, 68, 4, P.SHADOW);
  door(p, 52, 112, 24, P.TWILIGHT);
  if (roofed) {
    // Unlatched and standing open: dark nave, warm threshold, the old door leaf swung wide.
    p.rect(52, 113, 24, 20, P.SHADOW);
    p.rect(54, 114, 20, 18, night ? P.VOID : P.SHADOW);
    for (let y = 114; y < 132; y += 4) p.hline(54, 73, y, night ? P.SHADOW : P.TWILIGHT);
    // Candlelight on the floorboards, coming up the aisle to the threshold.
    p.rect(54, 126, 18, 5, P.AMBER); p.hline(55, 71, 126, P.LANTERN); p.hline(57, 69, 130, P.RUST);
    p.hline(52, 75, 133, P.LANTERN); p.hline(52, 75, 134, P.AMBER);
    p.rect(72, 112, 5, 22, P.RUST); p.vline(72, 112, 133, P.AMBER); p.px(74, 123, P.LANTERN);
  } else {
    // Boarded door, plank over plank.
    for (let y = 115; y < 134; y += 7) { p.rect(50, y, 16, 3, P.AMBER); p.hline(50, 65, y + 2, P.RUST); p.px(52, y + 1, P.SHADOW); p.px(63, y + 1, P.SHADOW); }
  }
  // Two tall windows: one boarded, one with a pane left in it.
  for (const wx of [14, 96]) {
    p.rect(wx - 2, 102, 16, 30, P.SHADOW); p.rect(wx, 104, 12, 26, trimNow);
    p.rect(wx + 2, 106, 8, 22, pane);
    p.px(wx + 5, 102, P.SHADOW); p.px(wx + 4, 103, P.SHADOW); p.px(wx + 6, 103, P.SHADOW);
    if (wx === 96) {
      for (const yy of [110, 118]) { p.rect(wx + 1, yy, 10, 3, P.AMBER); p.hline(wx + 1, wx + 10, yy + 2, P.RUST); }
      p.line(wx + 2, 107, wx + 9, 126, P.AMBER); p.line(wx + 9, 107, wx + 2, 126, P.AMBER);
    } else if (night) p.rect(wx + 2, 106, 3, 4, P.MIST);
  }
  // The votive window over the door: still burning, whoever keeps it.
  p.rect(58, 96, 12, 14, P.SHADOW); p.rect(59, 97, 10, 12, trimNow);
  p.rect(61, 99, 6, 8, glow(night, 'main') ? P.LANTERN : pane);
  if (glow(night, 'main') && litNow) litNow.push(['main', 64, 103]);
  // A lantern by the door, ivy up both corners, weeds in the foundation.
  p.rect(84, 100, 4, 5, P.SHADOW); p.rect(85, 101, 2, 3, night ? P.LANTERN : P.MIST);
  if (night && litNow) litNow.push(['lamp', 86, 103]);
  ivy(p, 8, H - 1, 56, 10, 1711, 5, W - 6);
  ivy(p, W - 10, H - 1, 70, 12, 1712, 5, W - 6);
  for (let i = 0; i < 12; i++) p.px(8 + Math.round(r() * (W - 16)), H - 9 - Math.round(r() * 3), r() < 0.5 ? P.MOSS : P.FERN);
  return outline(c);
}

/* ---------------- Main Street furniture & the churchyard ---------------- */

/** A creosote pole: crossarm, three insulators, a transformer can, an old bleached notice. */
function utilityPole(): Canv {
  const { c, p } = mk(16, 46);
  p.rect(7, 4, 3, 42, P.SHADOW); p.vline(7, 4, 45, P.TWILIGHT);
  p.rect(1, 9, 14, 3, P.AMBER); p.hline(1, 14, 11, P.RUST);
  for (const x of [2, 7, 12]) { p.rect(x, 6, 2, 3, P.FOG); p.px(x, 5, P.MIST); }
  p.rect(9, 18, 5, 7, P.MIST); p.hline(9, 13, 20, P.TWILIGHT);
  p.rect(6, 30, 5, 4, P.FOG); p.px(7, 31, P.SHADOW);
  for (let i = 0; i < 6; i++) p.px(8 + (i % 2), 40 - i, P.MOSS);
  return outline(c);
}

/** Something passed here: staggered prints in soft ground, a snapped stem. */
function wildFrame(): Canv {
  const { c, p } = mk(16, 16);
  for (let i = 0; i < 7; i++) p.px(2 + ((i * 5) % 12), 13 - ((i * 3) % 7), P.MOSS);
  const print = (x: number, y: number) => { p.rect(x, y, 2, 3, P.RUST); p.px(x, y, P.AMBER); p.px(x + 1, y + 2, P.SHADOW); };
  print(3, 5); print(7, 8); print(11, 4);
  p.line(2, 14, 8, 7, P.FERN); p.px(8, 7, P.MOSS); p.px(9, 6, P.FERN);
  return c;
}

function hydrant(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(5, 5, 6, 10, P.RED); p.rect(4, 4, 8, 2, P.CRAN); p.px(8, 3, P.RUST);
  p.rect(3, 8, 2, 3, P.CRAN); p.rect(11, 8, 2, 3, P.CRAN);
  p.rect(4, 15, 8, 1, P.SHADOW);
  p.px(6, 6, P.LANTERN); p.px(7, 12, P.RUST);
  return outline(c);
}

function coalBin(): Canv {
  const { c, p } = mk(16, 18);
  p.rect(1, 6, 14, 12, P.RUST); p.rect(1, 5, 14, 3, P.AMBER);
  for (let x = 3; x < 15; x += 4) p.vline(x, 8, 17, P.CRAN);
  for (let i = 0; i < 6; i++) p.px(2 + i * 2, 3 + (i % 2), P.SHADOW);
  p.px(3, 9, P.MIST);
  return outline(c);
}

function gravestone(seed: number): Canv {
  const { c, p } = mk(16, 22);
  const lean = seed === 1 ? 1 : seed === 2 ? -1 : 0;
  p.rect(4 + lean, 6, 9, 15, P.MIST);
  p.ellipse(8 + lean, 6, 4.5, 4, P.MIST);
  p.rect(5 + lean, 4, 7, 3, P.FOG);
  p.hline(6 + lean, 10 + lean, 10, P.TWILIGHT); p.hline(6 + lean, 9 + lean, 12, P.TWILIGHT);
  if (seed === 2) { p.px(5 + lean, 8, P.MOSS); p.px(6 + lean, 9, P.MOSS); }
  p.rect(3 + lean, 20, 11, 2, P.SHADOW);
  return outline(c);
}

/** Pixels of `top` that differ from `base` (a window group's glow, as an overlay). */
function diffLayer(base: Canv, top: Canv): Canv {
  const { c, g } = makeCanvas(base.width, base.height);
  const a = base.getContext('2d')!.getImageData(0, 0, base.width, base.height).data;
  const tImg = top.getContext('2d')!.getImageData(0, 0, top.width, top.height);
  const b = tImg.data;
  for (let i = 0; i < b.length; i += 4) if (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2] && a[i + 3] === b[i + 3]) b[i + 3] = 0;
  g.putImageData(tImg, 0, 0);
  return c;
}

/** Bake a building's day look, its dark night look, and one glow overlay per window group. */
function bakeArt(key: string, draw: (night: boolean) => Canv): Canv[] {
  const day = draw(false);
  litNow = [];
  onGroups = null;
  const full = draw(true);
  const groups = new Set(litNow.map(([g2]) => g2));
  const lights: Record<string, Array<[number, number]>> = {};
  for (const [g2, x, y] of litNow) (lights[g2] ??= []).push([x, y]);
  litNow = null;
  onGroups = new Set();
  const night = draw(true);
  const layers: Record<string, Canv> = {};
  for (const g2 of groups) {
    if (g2 === 'lamp') continue;
    onGroups = new Set([g2]);
    layers[g2] = diffLayer(night, draw(true));
  }
  onGroups = null;
  TOWN_ART[key] = { day, night, layers, lights };
  return [day, full];
}

function mineBoarded(): Canv {
  const src = STRUCT.mine[0];
  const { c, g } = makeCanvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const p = new Pen(g);
  for (let y = 36; y < 78; y += 8) { p.rect(24, y, 32, 4, P.AMBER); p.hline(24, 55, y + 3, P.RUST); p.px(26, y + 1, P.SHADOW); p.px(53, y + 1, P.SHADOW); }
  return c;
}

/** Post-Grant mine: gate swung open onto darkness, a lantern glinting far below. */
function mineOpen(): Canv {
  const src = STRUCT.mine[0];
  const { c, g } = makeCanvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const p = new Pen(g);
  p.rect(28, 34, 24, 46, P.VOID);
  for (let y = 34; y < 80; y += 3) p.px(29 + (y % 2), y, P.SHADOW);
  for (let x = 52; x < 60; x += 2) p.vline(x, 40, 76, P.MIST);
  p.hline(52, 59, 50, P.TWILIGHT);
  p.px(40, 70, P.LANTERN); p.px(40, 69, P.AMBER);
  p.rect(30, 26, 20, 3, P.FOG); p.hline(32, 47, 27, P.SHADOW);
  return c;
}

/* ---------------- characters & quest decals ---------------- */

function buster(f: number): Canv {
  const { c, p } = mk(20, 16);
  const b = f ? -1 : 0;
  p.ellipse(9, 9 + b, 6, 3.5, P.AMBER); p.ellipse(9, 10 + b, 4, 2, P.LANTERN);
  p.ellipse(15, 6 + b, 3, 2.5, P.AMBER); p.rect(16, 6 + b, 3, 2, P.RUST); p.px(18, 6 + b, P.VOID);
  p.rect(13, 6 + b, 2, 5, P.RUST); p.px(15, 5 + b, P.VOID);
  p.hline(12, 14, 8 + b, P.RED);
  for (const x of [5, 7, 11, 13]) p.rect(x, 12, 1, 3, P.RUST);
  p.line(3, 8 + b, 1, 5 + f * 2, P.AMBER);
  return outline(c);
}

/** Ranger Vance's half-burned field journal (sits on the cabin table). */
function vanceBook(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(2, 5, 12, 8, P.FOREST); p.rect(3, 6, 10, 6, P.FOG); p.vline(8, 5, 12, P.PINE);
  p.hline(4, 7, 8, P.MIST); p.hline(9, 12, 8, P.MIST); p.hline(4, 6, 10, P.MIST);
  for (const [x, y] of [[11, 6], [12, 7], [12, 10], [13, 11], [10, 11]]) p.px(x, y, P.SHADOW);
  p.px(12, 6, P.VOID); p.px(13, 9, P.AMBER);
  return outline(c);
}

function paw(): Canv {
  const { c, p } = mk(16, 16);
  for (const [x, y] of [[5, 5], [10, 9]]) {
    p.rect(x, y + 1, 2, 2, P.SHADOW); p.px(x - 1, y - 1, P.SHADOW); p.px(x + 1, y - 2, P.SHADOW); p.px(x + 3, y - 1, P.SHADOW);
  }
  return c;
}

function boot(): Canv {
  const { c, p } = mk(16, 16);
  for (const [x, y] of [[4, 3], [10, 8]]) { p.rect(x, y, 3, 5, P.SHADOW); p.px(x + 1, y + 2, P.PINE); p.rect(x, y + 6, 3, 2, P.SHADOW); }
  return c;
}

function page(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(4, 5, 9, 8, P.FOG); p.hline(4, 12, 5, P.MOON); p.line(5, 8, 11, 7, P.MIST); p.line(5, 10, 9, 10, P.MIST);
  p.ellipse(9, 9, 1.5, 1.5, P.SHADOW);
  return outline(c);
}

function sketchbook(): Canv {
  const { c, p } = mk(16, 16);
  p.rect(2, 4, 12, 9, P.RED); p.rect(3, 5, 10, 7, P.CRAN); p.vline(8, 4, 12, P.SHADOW);
  p.rect(4, 6, 3, 4, P.LANTERN); p.px(10, 7, P.LANTERN);
  return outline(c);
}

function bonfire(f: number): Canv {
  const { c, p } = mk(20, 24);
  p.ellipse(10, 21, 8, 2.5, P.SHADOW);
  for (const [x0, x1] of [[3, 16], [4, 17]]) p.line(x0, 21, x1, 17, P.RUST);
  const r = mulberry32(1400 + f);
  for (let i = 0; i < 40; i++) {
    const x = 5 + r() * 10, y = 4 + r() * 15;
    const k = (y - 4) / 15;
    p.px(x, y, k < 0.3 ? P.LANTERN : k < 0.7 ? P.AMBER : P.RED);
  }
  return c;
}

function wagon(main: number, trim: number): Canv {
  const { c, p } = mk(40, 36);
  p.rect(2, 8, 34, 20, main); p.ellipse(19, 9, 18, 7, main);
  p.hline(2, 35, 14, trim); p.rect(6, 16, 10, 8, P.SHADOW); p.rect(7, 17, 8, 6, P.LANTERN);
  for (let x = 20; x < 34; x += 4) p.vline(x, 16, 26, trim);
  for (const x of [8, 28]) { p.ellipse(x, 30, 5, 5, P.RUST); p.ellipse(x, 30, 2, 2, P.AMBER); }
  return outline(c);
}

function bunting(): Canv {
  const { c, p } = mk(16, 8);
  p.hline(0, 15, 1, P.SHADOW);
  const cols = [P.RED, P.LANTERN, P.FERN, P.MOON];
  for (let i = 0; i < 4; i++) { const x = i * 4; p.px(x, 2, cols[i]); p.px(x + 1, 2, cols[i]); p.px(x + 2, 2, cols[i]); p.px(x + 1, 3, cols[i]); p.px(x + 1, 4, cols[i]); }
  return c;
}

const FOOD_ICONS: Record<string, string[]> = {
  black_coffee: ['............', '....7.7.....', '.....7.7....', '..11111111..', '..16666661.1', '..10000001.1', '..10000001.1', '..10000001.1', '..16666661..', '...111111...', '.1111111111.', '............'],
  pancakes: ['............', '.....88.....', '....8778....', '..11111111..', '.1888888881.', '.1999999991.', '.1888888881.', '.1999999991.', '.1888888881.', '..11111111..', '..66666666..', '............'],
  cranberry_pie: ['............', '............', '...111111...', '..18888881..', '.1b8b8b8b81.', '.18b8b8b8b1.', '.1aaaaaaaa1.', '.1888888881.', '..19999991..', '...111111...', '............', '............'],
  ghost_chili: ['......4.....', '.....b4.....', '....bb......', '..11111111..', '.1bbbbbbbb1.', '.1b9b7bb9b1.', '.1bbbbbbbb1.', '.16666666661', '..16666661..', '...111111...', '............', '............'],
  pepperoni_roll: ['............', '............', '...111111...', '..18888881..', '.1887b78881.', '.18b8887b81.', '.1888b88881.', '.17b8887b81.', '..19999991..', '...111111...', '............', '............'],
  soup_beans: ['............', '.....7..7...', '......7..7..', '..11111111..', '.1999a99991.', '.19a999a991.', '.1666666661.', '..16666661..', '...111111...', '.1888888881.', '.1877878781.', '..11111111..'],
  display_pedestal: ['............', '...111111...', '..1fffff1...', '..1fcccf1...', '..1fcccf1...', '..1fffff1...', '..1888881...', '...16661....', '...16661....', '..1888881...', '.199999991..', '..1111111...'],
};

export function bakeTown(): void {
  GROUND.plaza = [cobble(1201), cobble(1202)];
  GROUND.platform = [plankTile(P.RUST, P.CRAN, P.AMBER, false, 1203, 4)];
  GROUND.rail = [railTile()];
  GROUND.checker = [checker()];
  GROUND.marble = [marble(1221), marble(1222)];
  GROUND.stairs = [stairs()];

  OBJ.fountain = [fountain(0), fountain(1)];
  OBJ.board = [board()];
  OBJ.bench = [bench()];
  OBJ.flowerbed = [flowerbed()];
  OBJ.counter = [counter()];
  OBJ.stool = [stool()];
  OBJ.grill = [grill()];
  OBJ.jukebox = [jukebox(0), jukebox(1)];
  OBJ.shelf = [shelf(1271), shelf(1272), shelf(1273)];
  OBJ.anvil = [anvil()];
  OBJ.forge = [forge(0), forge(1)];
  OBJ.case = [displayCase()];
  OBJ.kiosk = [kiosk(false), kiosk(true)];
  OBJ.maptable = [mapTable()];
  OBJ.railcar = [railcar(false), railcar(true)];
  OBJ.booth = [ticketBooth()];
  OBJ.signal = [signalLantern(false), signalLantern(true)];
  OBJ.register = [register()];
  OBJ.poster = [poster()];
  OBJ.hedge = [hedge()];
  OBJ.boothseat = [boothSeat()];
  OBJ.utilitypole = [utilityPole()];
  OBJ.hydrant = [hydrant()];
  OBJ.coalbin = [coalBin()];
  OBJ.gravestone = [gravestone(0), gravestone(1), gravestone(2)];
  OBJ.tracks = [wildFrame()];

  STRUCT.diner = bakeArt('diner', (n) => diner(n, 0.6));
  bakeArt('diner2', (n) => diner(n, 0.12)); // after the County Grant: cleaned up, repainted
  STRUCT.store = bakeArt('store', (n) => store(n, 0.8));
  bakeArt('store2', (n) => store(n, 0.15));
  STRUCT.museum = bakeArt('museum', museum);
  STRUCT.church = bakeArt('church', church);
  bakeArt('churchRoof', (n) => church(n, true));
  STRUCT.house = [0, 1, 2, 3, 4, 5].flatMap((k) => bakeArt(`house${k}`, (n) => house(n, HOUSE_LOOKS[k][0], HOUSE_LOOKS[k][1])));
  STRUCT.station = [...bakeArt('station0', (n) => station(n, false)), ...bakeArt('station1', (n) => station(n, true))];
  STRUCT.mineBoarded = [mineBoarded()];
  STRUCT.mineOpen = [mineOpen()];

  MISC.busterR = buster(0); MISC.busterR1 = buster(1);
  MISC.busterL = flipH(MISC.busterR); MISC.busterL1 = flipH(MISC.busterR1);
  MISC.vanceBook = vanceBook();
  MISC.paw = paw(); MISC.boot = boot(); MISC.page = page(); MISC.sketchbook = sketchbook();
  MISC.bonfire0 = bonfire(0); MISC.bonfire1 = bonfire(1);
  MISC.wagonEzri = wagon(P.VIOLET, P.MOON); MISC.wagonPike = wagon(P.TWILIGHT, P.AMBER);
  MISC.bunting = bunting();

  for (const [id, art] of Object.entries(FOOD_ICONS)) ICON[id] = fromArt(art, {}, 16, 16);
}
