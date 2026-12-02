/**
 * Procedural tool icons: bold silhouettes on a 16x16 slot, one per forge tier.
 *
 * Gideon reworks five tools through four tiers (Tin > Wrought Iron >
 * Coke-Fired Steel > Masterwork Blue-Steel), and Barney sells four rods, so
 * each tier gets its own look — the metal changes, then the fittings do.
 * Every tool keeps a silhouette that cannot be mistaken for a neighbour:
 * the scythe has a long snath and a swept blade, the pickaxe two opposed
 * spikes, the hoe a flat blade set across its handle, the axe a wedge.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';

type Tier = 0 | 1 | 2 | 3;
type Draw = (p: Pen) => void;

/** Metal per tier: bright edge, body, shadow. */
const STEEL: ReadonlyArray<readonly [number, number, number]> = [
  [P.FOG, P.MIST, P.TWILIGHT],     // tin: pale and soft
  [P.MIST, P.TWILIGHT, P.SHADOW],  // wrought iron: dark, with rust
  [P.FOG, P.MIST, P.TWILIGHT],     // coke-fired steel: bright and polished
  [P.MOON, P.TWILIGHT, P.SHADOW],  // blue-steel: moonlit edge, deep body
];
/** Handle per tier: lit side, shadow side, fitting. */
const WOOD: ReadonlyArray<readonly [number, number, number]> = [
  [P.AMBER, P.RUST, P.RUST],
  [P.RUST, P.CRAN, P.RUST],
  [P.AMBER, P.RUST, P.LANTERN],
  [P.CRAN, P.SHADOW, P.MOON],
];

function icon(draw: Draw): Canv {
  const { c } = makeCanvas(16, 16);
  const g = c.getContext('2d');
  if (!g) throw new Error('Canvas 2D is not supported on this device.');
  draw(new Pen(g));
  return outline(c, P.VOID);
}

/** A diagonal band: `w` parallel strokes, each one pixel further right. */
function band(p: Pen, x0: number, y0: number, x1: number, y1: number, w: number, cols: number[]): void {
  for (let i = 0; i < w; i++) p.line(x0 + i, y0, x1 + i, y1, cols[Math.min(cols.length - 1, i)]);
}

/** A wooden handle: lit side, shadow side, dark butt. */
function handle(p: Pen, x0: number, y0: number, x1: number, y1: number, t: Tier): void {
  const [lit, shade] = WOOD[t];
  band(p, x0, y0, x1, y1, 2, [shade, lit]);
  p.px(x0, y0, shade);
}

/** Tier fittings, so a reworked tool looks reworked. */
function fittings(p: Pen, t: Tier): void {
  if (t === 2) p.px(3, 13, P.LANTERN);
  if (t === 3) { p.px(3, 13, P.MOON); p.px(2, 14, P.VIOLET); }
}

// ---- Hoe: a flat blade set across a straight handle -------------------------
function hoe(p: Pen, t: Tier): void {
  const [hi, body] = STEEL[t];
  // A thin flat plate set across the end of the handle and tipped down: a hoe, not a hammer.
  p.blob(16, 16,
    (x, y) => (y === 2 && x >= 4 && x <= 12) || (y === 3 && x >= 3 && x <= 11) || (y === 4 && x >= 2 && x <= 10),
    (_x, y, edge) => (edge ? P.SHADOW : y === 2 ? hi : body));
  p.px(9, 2, hi); p.px(10, 3, hi); p.px(9, 4, P.TWILIGHT);
  p.rect(9, 3, 2, 3, P.TWILIGHT);
  p.px(9, 4, t >= 2 ? P.LANTERN : P.MIST);
  handle(p, 10, 5, 4, 13, t);
  fittings(p, t);
}

// ---- Watering can: body, top handle, long spout, rose -----------------------
function can(p: Pen, t: Tier): void {
  const [hi, body, low] = STEEL[t];
  p.rect(3, 7, 9, 7, body);
  p.hline(3, 11, 7, hi);
  p.hline(3, 11, 13, low);
  p.vline(4, 8, 12, hi);
  if (t >= 2) p.hline(3, 11, 10, P.LANTERN);
  if (t === 3) p.px(6, 8, P.MOON);
  // Handle arching over the top, spout off the upper right, sprinkler head.
  for (const [x, y] of [[4, 6], [5, 5], [6, 4], [7, 4], [8, 5], [9, 6], [10, 7]]) p.px(x, y, low);
  band(p, 11, 8, 14, 4, 2, [low, hi]);
  p.rect(13, 3, 2, 2, hi);
}

// ---- Axe: a wedge head on a long handle ------------------------------------
function axe(p: Pen, t: Tier): void {
  const [hi, body, low] = STEEL[t];
  handle(p, 6, 14, 10, 5, t);
  // Head: a tall wedge flaring off the eye, its bit a curved vertical edge.
  p.blob(16, 16,
    (x, y) => y >= 1 && y <= 8 && x >= 8 && x <= 13 - Math.round(Math.abs(y - 4.5) * 0.4),
    (x, _y, edge) => (edge ? P.SHADOW : x >= 12 ? hi : body));
  p.rect(8, 3, 2, 4, low);        // the eye the handle passes through
  p.hline(8, 11, 4, low);         // the bevel
  p.px(12, 2, hi); p.px(12, 7, hi);
  fittings(p, t);
}

// ---- Pickaxe: two opposed spikes on one eye --------------------------------
function pick(p: Pen, t: Tier): void {
  const [hi, body, low] = STEEL[t];
  handle(p, 5, 14, 9, 7, t);
  // The head: a long double spike, dipping toward each point.
  for (let x = 2; x <= 14; x++) {
    const d = Math.abs(x - 8);
    const y = 4 + Math.round(d * 0.35);
    p.px(x, y, hi);
    if (d <= 4) p.px(x, y + 1, low);
    if (d <= 2) p.px(x, y + 1, body);
  }
  p.rect(7, 3, 3, 3, body);
  p.px(8, 4, t >= 2 ? P.LANTERN : low);
  fittings(p, t);
}

// ---- Scythe: a long snath with a swept blade --------------------------------
function scythe(p: Pen, t: Tier): void {
  const [hi, body] = STEEL[t];
  handle(p, 3, 14, 10, 5, t);
  // Two grip nibs on the snath.
  p.px(6, 10, WOOD[t][1]); p.px(8, 7, WOOD[t][1]);
  // The blade: a long crescent off the top of the snath, edge underneath.
  const rows: Array<[number, number]> = [[9, 12], [9, 13], [10, 14], [11, 15], [13, 15]];
  rows.forEach(([x0, x1], i) => {
    p.hline(x0, x1, 4 + i, i >= 3 ? hi : body);
    if (i < 3) p.px(x1, 4 + i, hi);
  });
  fittings(p, t);
}

// ---- Brush Hook: a hooked bill on a two-handed handle ----------------------
function brushHook(p: Pen, t: Tier): void {
  const [hi, body, low] = STEEL[t];
  handle(p, 3, 14, 9, 8, t);
  band(p, 9, 8, 10, 3, 3, [low, body, hi]);
  band(p, 10, 3, 13, 2, 3, [low, body, hi]);
  band(p, 13, 2, 14, 4, 3, [body, hi, hi]);
  p.px(14, 5, hi); p.px(14, 6, body); p.px(13, 7, body);
  p.rect(7, 10, 3, 1, t >= 2 ? P.LANTERN : P.RUST);
  if (t === 3) p.px(3, 13, P.MOON);
  fittings(p, t);
}

// ---- Fishing rod: cane > split-cane > brass reel > master angler -----------
function rod(p: Pen, t: Tier): void {
  const wood: ReadonlyArray<[number, number]> = [[P.AMBER, P.RUST], [P.AMBER, P.CRAN], [P.AMBER, P.RUST], [P.CRAN, P.SHADOW]];
  const [lit, shade] = wood[t];
  p.line(3, 14, 8, 8, shade);
  p.line(4, 14, 9, 8, lit);
  p.line(9, 7, 14, 1, lit);
  p.px(14, 1, t >= 2 ? P.FOG : lit);
  // Cork grip and butt cap.
  p.rect(1, 12, 3, 3, P.CRAN);
  p.rect(2, 12, 1, 2, P.RUST);
  if (t === 0) return; // a plain cane pole has no reel
  // Reel: grows from a plain drum to brass with a bright rim.
  p.line(6, 9, 6, 10, P.SHADOW);
  p.ellipse(6, 11, 2, 2, t >= 2 ? P.LANTERN : P.TWILIGHT);
  p.px(6, 11, P.SHADOW);
  if (t >= 2) p.px(4, 11, P.FOG);
  if (t === 3) { p.px(8, 11, P.RED); p.px(7, 10, P.AMBER); } // the spinner on the clip
}

// ---- Bow: a drawn stave and string -----------------------------------------
function bow(p: Pen): void {
  for (let y = 1; y <= 14; y++) {
    const x = 3 + Math.round(((y - 7.5) * (y - 7.5)) / 6);
    p.px(x, y, P.AMBER);
    p.px(x + 1, y, P.RUST);
    if (y >= 6 && y <= 9) p.px(x + 1, y, P.CRAN); // the leather grip
  }
  p.line(11, 1, 11, 14, P.MIST);
  p.px(11, 1, P.FOG); p.px(11, 14, P.FOG);
}

// ---- Deer rifle: wood stock, scoped breech, long barrel --------------------
function deerRifle(p: Pen): void {
  p.blob(16, 16,
    (x, y) => y >= 5 && y <= 11 && x >= 1 && x <= 5 && x + y >= 8,
    (x, y, edge) => (edge ? P.SHADOW : (x + y) % 4 === 0 ? P.RUST : P.AMBER));
  p.rect(4, 4, 4, 3, P.SHADOW);
  p.hline(4, 7, 4, P.MIST);
  p.rect(4, 2, 4, 2, P.TWILIGHT);
  p.px(7, 2, P.FOG);
  p.rect(8, 4, 7, 2, P.TWILIGHT);
  p.hline(8, 14, 4, P.MIST);
  p.px(15, 4, P.FOG); p.px(15, 5, P.TWILIGHT);
  p.px(12, 3, P.FOG);
  p.hline(5, 7, 7, P.SHADOW); p.vline(5, 7, 8, P.SHADOW); p.px(7, 8, P.SHADOW);
  p.px(2, 11, P.LANTERN);
}

const FORGE_DRAW: Record<string, (p: Pen, t: Tier) => void> = {
  hoe, can, axe, pick, machete: scythe, brush: brushHook, rod,
};

export function bakeTools(): Record<string, Canv> {
  const out: Record<string, Canv> = {};
  for (const name of ['hoe', 'can', 'axe', 'pick', 'machete', 'brush', 'rod']) {
    for (let t = 0; t < 4; t++) out[`${name}_${t}`] = icon((p) => FORGE_DRAW[name](p, t as Tier));
  }
  out.hunting_bow = icon(bow);
  out.deer_rifle = icon(deerRifle);
  return out;
}
