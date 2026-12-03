/**
 * Living World pass: small transparent overlays that break up the tile grid.
 * Every one is drawn over a base tile by src/engine/detail.ts, picked by a hash of
 * the tile's (x, y), so the same paver is always chipped and the same plank always
 * sunken, and nothing is saved.
 *
 *   DET.brick*      town plaza: tone shifts, chipped corners, sunken pavers, moss in the joints, damp ring
 *   DET.pebbles/rut dirt paths: loose stones and wagon ruts
 *   DET.tuft<N|E|S|W> grass and clover feathering over a path's edge
 *   DET.plank*      boardwalks, piers, bridges: grain, nail heads, mossy and sunken boards
 *   DET.ties/ballast C&O track: tie grain, spike heads, ballast stones
 *   DET.strata/lichen/scrub cliffs and rocky ground; DET.scree loose stone
 *   DET.coal/seep   the Deep Seam's rib faces: glints in the coal, wet sheen down the slate
 *   DET.roots/petals/windfall under trees; DET.wallBase ferns and rubble along stone walls
 *
 * Plus extra tree and wall variants appended to OBJ (leaning trunks, knotholes,
 * different block coursing), baked from the existing art.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { OBJ } from './sprites';
import { BS } from './barrensSprites';
import { bakeHemlock } from './wildSprites';
import { mulberry32 } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST } = P;

export const DET: Record<string, Canv[]> = {};

function art(draw: (p: Pen, r: () => number) => void, seed: number, w = 16, h = 16): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g), mulberry32(seed));
  return c;
}

/** The plaza's cobbles are 4x4 with the odd row offset by 2: find a paver's top-left. */
function paver(row: number, col: number): [number, number] { return [col * 4 - (row % 2 ? 2 : 0), row * 4]; }

function bricks(): void {
  // Five looks per paver tile: a lighter course, chipped corners, a sunken paver, moss in the joints, worn smooth.
  DET.brick = [
    art((p, r) => { for (let k = 0; k < 3; k++) { const [x, y] = paver(Math.floor(r() * 4), Math.floor(r() * 4)); p.hline(x + 1, x + 2, y + 1, FOG); p.px(x + 1, y + 2, FOG); } }, 3101),
    art((p, r) => { for (let k = 0; k < 2; k++) { const [x, y] = paver(Math.floor(r() * 4), Math.floor(r() * 4)); p.px(x + 3, y + 3, TWILIGHT); p.px(x + 2, y + 3, SHADOW); p.px(x + 3, y + 2, TWILIGHT); } }, 3102),
    art((p, r) => { const [x, y] = paver(1 + Math.floor(r() * 2), 1 + Math.floor(r() * 2)); p.rect(x + 1, y + 1, 3, 3, TWILIGHT); p.hline(x + 1, x + 3, y + 1, SHADOW); p.px(x + 3, y + 3, MIST); }, 3103),
    art((p, r) => { for (let k = 0; k < 4; k++) { const row = Math.floor(r() * 4), x = Math.floor(r() * 16); p.px(x, row * 4, MOSS); if (r() < 0.6) p.px(x + 1, row * 4, FOREST); if (r() < 0.4) p.px(x, row * 4 - 1, FERN); } }, 3104),
    art((p, r) => { for (let k = 0; k < 5; k++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), FOG); p.px(Math.floor(r() * 16), Math.floor(r() * 16), LANTERN); }, 3105),
  ];
  // Damp pavers round the fountain basin: the tops go dark, a few puddle highlights.
  DET.damp = [0, 1].map((k) => art((p, r) => {
    for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
      const [x, y] = paver(row, col);
      if (r() < 0.7) { p.rect(x + 1, y + 1, 3, 3, TWILIGHT); if (r() < 0.3) p.px(x + 2, y + 1, MIST); }
    }
  }, 3110 + k));
}

function paths(): void {
  DET.pebbles = [0, 1, 2].map((k) => art((p, r) => {
    for (let i = 0; i < 3 + k; i++) { const x = 1 + Math.floor(r() * 13), y = 1 + Math.floor(r() * 13); p.px(x, y, r() < 0.5 ? MIST : FOG); p.px(x, y + 1, RUST); }
  }, 3200 + k));
  // Two worn wheel tracks, a little darker, with a crown of grass between on quiet lanes.
  DET.rutV = [art((p, r) => { for (let y = 0; y < 16; y++) { p.px(4 + (r() < 0.15 ? 1 : 0), y, RUST); p.px(11 - (r() < 0.15 ? 1 : 0), y, RUST); if (r() < 0.18) p.px(8, y, MOSS); } }, 3210)];
  DET.rutH = [art((p, r) => { for (let x = 0; x < 16; x++) { p.px(x, 4 + (r() < 0.15 ? 1 : 0), RUST); p.px(x, 11 - (r() < 0.15 ? 1 : 0), RUST); if (r() < 0.18) p.px(x, 8, MOSS); } }, 3211)];
  // Grass blades and clover reaching over a path's edge (side = where the grass is).
  const tuft = (side: 'N' | 'E' | 'S' | 'W', seed: number) => art((p, r) => {
    for (let i = 0; i < 6; i++) {
      const a = Math.floor(r() * 16), d = Math.floor(r() * 3) + 1;
      const [x, y] = side === 'N' ? [a, d - 1] : side === 'S' ? [a, 16 - d] : side === 'W' ? [d - 1, a] : [16 - d, a];
      p.px(x, y, r() < 0.5 ? MOSS : FOREST);
      if (side === 'N' || side === 'S') { if (r() < 0.6) p.px(x, y + (side === 'N' ? 1 : -1), FERN); }
      else if (r() < 0.6) p.px(x + (side === 'W' ? 1 : -1), y, FERN);
      if (r() < 0.12) { p.px(x + 1, y, MOSS); p.px(x, y + 1, MOSS); p.px(x + 1, y + 1, FERN); } // a clover leaf
    }
  }, seed);
  for (const [k, s] of (['N', 'E', 'S', 'W'] as const).entries()) DET[`tuft${s}`] = [tuft(s, 3220 + k * 3), tuft(s, 3221 + k * 3), tuft(s, 3222 + k * 3)];
}

function planks(): void {
  // Boards run in 4 px courses: grain streaks, nail heads at the joists, a mossy board, a sunken one.
  DET.plank = [
    art((p, r) => { for (let i = 0; i < 4; i++) { const y = Math.floor(r() * 4) * 4 + 1 + Math.floor(r() * 2), x = Math.floor(r() * 10); p.hline(x, x + 3 + Math.floor(r() * 3), y, SHADOW); } }, 3300),
    art((p) => { for (let y = 1; y < 16; y += 4) { p.px(1, y + 1, VOID); p.px(14, y + 1, VOID); p.px(1, y, MIST); p.px(14, y, MIST); } }, 3301),
    art((p, r) => { const y = Math.floor(r() * 4) * 4; for (let x = 0; x < 16; x++) if (r() < 0.55) p.px(x, y + 1 + Math.floor(r() * 2), r() < 0.5 ? MOSS : FOREST); p.px(3, y + 2, FERN); }, 3302),
    art((p, r) => { const y = Math.floor(r() * 4) * 4; p.rect(0, y + 1, 16, 3, SHADOW); p.hline(0, 15, y + 1, VOID); for (let x = 0; x < 16; x += 3) p.px(x + Math.floor(r() * 2), y + 2, RUST); }, 3303),
    art((p, r) => { const x = 3 + Math.floor(r() * 9), y = Math.floor(r() * 4) * 4 + 2; p.px(x, y, VOID); p.px(x + 1, y, SHADOW); p.px(x, y - 1, AMBER); }, 3304), // a knot
  ];
  // Vertical boards (piers, bridges run the other way on some maps).
  DET.plankV = DET.plank.map((src, k) => art((p) => { p.g.save(); p.g.translate(16, 0); p.g.rotate(Math.PI / 2); p.g.drawImage(src, 0, 0); p.g.restore(); }, 3310 + k));
}

function rails(): void {
  // Ties are the CRAN bands at y = 1 + 4k: grain, a split, spike heads; ballast between.
  DET.ties = [0, 1, 2].map((k) => art((p, r) => {
    for (let y = 1; y < 16; y += 4) {
      if (r() < 0.6) { const x = Math.floor(r() * 12); p.hline(x, x + 3, y + 1, RUST); }
      if (r() < 0.25) p.px(Math.floor(r() * 16), y + 1, SHADOW); // a split
      p.px(2, y + 1, VOID); p.px(5, y + 1, VOID); p.px(10, y + 1, VOID); p.px(13, y + 1, VOID); // spikes
      if (k === 2 && r() < 0.5) { p.px(7 + Math.floor(r() * 2), y + 1, MOSS); } // weeds through the ties
    }
  }, 3400 + k));
  DET.ballast = [0, 1, 2].map((k) => art((p, r) => {
    for (let i = 0; i < 9; i++) {
      const y = 3 + Math.floor(r() * 4) * 4 - 1 + (r() < 0.5 ? 0 : 1), x = Math.floor(r() * 16);
      if (x === 3 || x === 4 || x === 11 || x === 12) continue;
      p.px(x, y, r() < 0.4 ? FOG : r() < 0.5 ? MIST : TWILIGHT);
    }
  }, 3410 + k));
}

function rock(): void {
  // Bedding planes across a cliff face, wavering a little; lichen; a tuft of scrub clinging on.
  DET.strata = [0, 1].map((k) => art((p, r) => {
    let y = 4 + Math.floor(r() * 8);
    for (let x = 0; x < 16; x++) { p.px(x, y, SHADOW); p.px(x, y + 1, CRAN); if (r() < 0.2) y += r() < 0.5 ? -1 : 1; y = Math.max(2, Math.min(13, y)); }
  }, 3500 + k));
  DET.lichen = [0, 1, 2].map((k) => art((p, r) => {
    const cx = 3 + Math.floor(r() * 10), cy = 3 + Math.floor(r() * 10);
    const col = k === 2 ? LANTERN : k === 1 ? FERN : MOSS;
    for (let i = 0; i < 7; i++) p.px(cx + Math.floor(r() * 4) - 2, cy + Math.floor(r() * 3) - 1, i < 2 ? FOG : col);
  }, 3510 + k));
  DET.scrub = [0, 1].map((k) => art((p, r) => {
    const x = 3 + Math.floor(r() * 9), y = 11 + Math.floor(r() * 3);
    p.px(x, y, FOREST); p.px(x + 1, y, MOSS); p.px(x - 1, y + 1, FOREST); p.px(x + 2, y + 1, FOREST);
    p.px(x, y - 1, MOSS); p.px(x + 1, y - 2, FERN); p.px(x + 1, y + 1, PINE);
  }, 3520 + k));
  // Loose scree: a few stones with a shadow, wind-sorted along one side.
  DET.scree = [0, 1, 2].map((k) => art((p, r) => {
    for (let i = 0; i < 5; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); p.px(x, y, r() < 0.5 ? MIST : FOG); p.px(x + 1, y, TWILIGHT); p.px(x, y + 1, SHADOW); }
  }, 3530 + k));
}

function mine(): void {
  // Bright coal glints (the twinkle is added live by living.ts), and a wet sheen down the slate.
  DET.coal = [0, 1].map((k) => art((p, r) => { for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 15), y = 3 + Math.floor(r() * 10); p.px(x, y, MIST); if (r() < 0.4) p.px(x + 1, y, TWILIGHT); } }, 3600 + k));
  DET.seep = [0, 1].map((k) => art((p, r) => {
    let x = 4 + Math.floor(r() * 8);
    for (let y = 2; y < 16; y++) { p.px(x, y, y % 3 ? TWILIGHT : MIST); if (r() < 0.2) x += r() < 0.5 ? -1 : 1; }
  }, 3610 + k));
}

function underTrees(): void {
  // Surface roots spreading from a trunk on the tile above.
  DET.roots = [0, 1].map((k) => art((p, r) => {
    const cx = 8;
    for (const dir of [-1, 1]) { let x = cx + dir, y = 0; for (let i = 0; i < 4 + Math.floor(r() * 3); i++) { p.px(x, y, RUST); p.px(x, y + 1, CRAN); x += dir; if (r() < 0.5) y++; } }
    if (k) { p.px(cx, 1, RUST); p.px(cx, 2, CRAN); }
  }, 3700 + k));
  DET.petals = [0, 1].map((k) => art((p, r) => { for (let i = 0; i < 7; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.7 ? FOG : LANTERN); }, 3710 + k));
  DET.windfallApple = [0, 1].map((k) => art((p, r) => { for (let i = 0; i < 2 + k; i++) { const x = 2 + Math.floor(r() * 11), y = 3 + Math.floor(r() * 10); p.px(x, y, LANTERN); p.px(x + 1, y, AMBER); p.px(x, y + 1, AMBER); p.px(x + 1, y + 1, RUST); } }, 3720 + k));
  DET.windfallPear = [art((p, r) => { for (let i = 0; i < 2; i++) { const x = 2 + Math.floor(r() * 11), y = 3 + Math.floor(r() * 10); p.px(x, y, FERN); p.px(x, y + 1, LANTERN); p.px(x + 1, y + 1, AMBER); } }, 3730)];
  DET.cones = [art((p, r) => { for (let i = 0; i < 3; i++) { const x = 2 + Math.floor(r() * 12), y = 2 + Math.floor(r() * 12); p.px(x, y, RUST); p.px(x, y + 1, CRAN); } }, 3740)];
  DET.acorns = [art((p, r) => { for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(r() * 12), y = 2 + Math.floor(r() * 12); p.px(x, y, AMBER); p.px(x, y - 1, RUST); } }, 3741)];
  // Ferns, a wildflower or two and fallen stones along the foot of a dry-stack wall.
  DET.wallBase = [0, 1, 2].map((k) => art((p, r) => {
    for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 14); p.px(x, 1, FOREST); p.px(x + 1, 0, MOSS); p.px(x - 1, 0, FERN); }
    if (k === 1) { const x = 4 + Math.floor(r() * 8); p.px(x, 2, FOG); p.px(x, 1, LANTERN); }
    if (k === 2) { const x = 4 + Math.floor(r() * 8); p.px(x, 2, RED); p.px(x + 1, 3, AMBER); }
  }, 3750 + k));
  DET.rubble = [0, 1].map((k) => art((p, r) => {
    for (let i = 0; i < 3; i++) { const x = 2 + Math.floor(r() * 10), y = 4 + Math.floor(r() * 8); p.rect(x, y, 3, 2, r() < 0.5 ? MIST : TWILIGHT); p.hline(x, x + 2, y, FOG); p.hline(x, x + 2, y + 2, SHADOW); }
  }, 3760 + k));
}

/** A tree that has grown at a lean: shift each row sideways, more toward the top. */
function lean(src: Canv, dir: 1 | -1, amt = 3): Canv {
  const { c, g } = makeCanvas(src.width + amt, src.height);
  const h = src.height;
  for (let y = 0; y < h; y++) {
    const off = Math.round((1 - y / h) * amt * (y < h - 10 ? 1 : 0.3));
    g.drawImage(src, 0, y, src.width, 1, dir > 0 ? off : amt - off, y, src.width, 1);
  }
  return c;
}

/** A dark knothole on the trunk (trunk spans x0..x0+3 at rows y). */
function knot(src: Canv, x: number, y: number): Canv {
  const { c, g } = makeCanvas(src.width, src.height);
  g.drawImage(src, 0, 0);
  const p = new Pen(g);
  p.rect(x, y, 2, 2, SHADOW); p.px(x, y, VOID); p.px(x + 1, y - 1, AMBER);
  return c;
}

/** Dry-stack wall coursing of a different rhythm, with a mossy capstone or two. */
function wall(seed: number, mossy: boolean): Canv {
  const { c, g } = makeCanvas(16, 16);
  const p = new Pen(g);
  const r = mulberry32(seed);
  for (let row = 0; row < 3; row++) {
    let x = -Math.floor(r() * 4);
    const y = 5 + row * 4;
    while (x < 16) {
      const w = 3 + Math.floor(r() * 5);
      p.rect(x, y, w, 4, r() < 0.5 ? MIST : TWILIGHT);
      p.hline(x + 1, x + w - 2, y, FOG);
      p.hline(x, x + w - 1, y + 3, SHADOW);
      if (r() < 0.25) p.px(x + 1, y + 1, MOSS);
      x += w;
    }
  }
  if (mossy) for (let x = 0; x < 16; x++) if (r() < 0.45) { p.px(x, 5, r() < 0.5 ? MOSS : FERN); if (r() < 0.4) p.px(x, 4, MOSS); }
  return outline(c);
}


/* ---------------- New trees: tall, young and broad shapes in the house style ---------------- */

/** An eastern white pine in tiers, any size: `tiers` are [top, bottom, half-width] from the crown down. */
function pineShape(seed: number, w: number, h: number, trunk: number, tiers: Array<[number, number, number]>): Canv {
  const { c, g } = makeCanvas(w, h);
  const p = new Pen(g);
  const r = mulberry32(seed);
  const cx = Math.floor(w / 2);
  p.ellipse(cx, h - 3, Math.min(cx - 1, tiers[tiers.length - 1][2] - 1), 2.5, P.PINE);
  const tw = trunk >= 10 ? 4 : 3;
  p.rect(cx - 2, h - trunk, tw, trunk - 1, P.RUST);
  p.rect(cx - 2 + tw - 2, h - trunk, 2, trunk - 1, P.CRAN);
  p.px(cx - 2, h - 3, P.CRAN); p.px(cx + 1, h - 3, P.SHADOW);
  const sway = r() < 0.5 ? 0 : 1;
  for (let ti = tiers.length - 1; ti >= 0; ti--) {
    const [y0, y1, wm] = tiers[ti];
    const off = ti === 0 ? sway : 0;
    for (let y = y0; y <= y1; y++) {
      const f = (y - y0) / Math.max(1, y1 - y0);
      const wd = Math.max(1, Math.round(1 + f * (wm - 1)));
      for (let x = cx - wd + off; x < cx + wd + off; x++) {
        const rel = (x - (cx - wd + off)) / (2 * wd);
        let col: number = P.FOREST;
        if (rel < 0.32) col = r() < 0.22 ? P.FERN : P.MOSS;
        else if (rel > 0.66) col = P.PINE;
        if (y === y1 || (y === y1 - 1 && r() < 0.45)) col = P.PINE;
        if (x === cx - wd + off || x === cx + wd + off - 1) col = P.SHADOW;
        p.px(x, y, col);
      }
      if (y === y1) for (let x = cx - wd + 1; x < cx + wd - 1; x += 2) if (r() < 0.55) p.px(x, y + 1, P.SHADOW);
    }
  }
  p.px(cx - 1 + sway, tiers[0][0] - 1, P.SHADOW); p.px(cx + sway, tiers[0][0] - 1, P.SHADOW);
  for (let i = 0; i < Math.round(h / 16); i++) p.px(cx - 4 + r() * 8, tiers[1][0] + r() * (h - trunk - tiers[1][0]), P.RUST);
  return c;
}

/** A broad-crowned oak (or a sapling) from overlapping leaf circles. */
function oakShape(seed: number, w: number, h: number, trunk: number, circles: Array<[number, number, number]>, acorns: number): Canv {
  const { c, g } = makeCanvas(w, h);
  const p = new Pen(g);
  const r = mulberry32(seed);
  const cx = Math.floor(w / 2);
  p.ellipse(cx, h - 3, Math.min(cx - 1, w * 0.36), 2.5, P.PINE);
  const tw = trunk >= 12 ? 5 : 3;
  p.rect(cx - Math.floor(tw / 2), h - trunk, tw, trunk - 1, P.RUST); p.rect(cx - Math.floor(tw / 2) + tw - 2, h - trunk, 2, trunk - 1, P.CRAN);
  if (tw >= 5) { p.px(cx - 3, h - 3, P.RUST); p.px(cx + 3, h - 3, P.CRAN); p.line(cx - 1, h - trunk + 2, cx - 5, h - trunk - 3, P.RUST); p.line(cx + 1, h - trunk + 1, cx + 5, h - trunk - 4, P.CRAN); }
  const inside = (x: number, y: number) => circles.some(([ox, oy, rr]) => (x + 0.5 - ox) ** 2 + (y + 0.5 - oy) ** 2 <= rr * rr);
  const noise = new Map<number, number>();
  p.blob(w, h - trunk + 4, inside, (x, y, edge) => {
    if (edge) return P.SHADOW;
    let v = noise.get(y * w + x);
    if (v === undefined) { v = r(); noise.set(y * w + x, v); }
    const light = (x - y) / w + v * 0.35;
    if (light > 0.25) return v > 0.8 ? P.FERN : P.MOSS;
    if (light > -0.25) return P.FOREST;
    return P.PINE;
  });
  for (let i = 0; i < acorns; i++) p.px(4 + r() * (w - 8), 6 + r() * (h - trunk - 6), P.AMBER);
  return c;
}

/** A red spruce, narrow and dark, at any height. */
function spruceShape(seed: number, w: number, h: number, maxHalf: number): Canv {
  const { c, g } = makeCanvas(w, h);
  const p = new Pen(g);
  const r = mulberry32(seed);
  const cx = Math.floor(w / 2), foot = h - 8;
  p.ellipse(cx, h - 2, Math.min(cx - 1, maxHalf - 1), 1.8, P.SHADOW);
  p.rect(cx - 1, foot, 3, 7, P.RUST); p.vline(cx + 1, foot, h - 2, P.CRAN);
  for (let y = 2; y < foot + 2; y++) {
    const half = Math.min(maxHalf, 1 + (y - 2) * (maxHalf / (foot - 2)) + (y % 4 === 0 ? 1 : 0));
    for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
      const edge = Math.abs(x - cx) >= half - 1;
      p.px(x, y, edge ? (r() < 0.5 ? P.PINE : P.SHADOW) : (x < cx ? P.FOREST : P.PINE));
    }
    if (y % 4 === 0) p.hline(Math.round(cx - half), Math.round(cx + half), y, P.SHADOW);
  }
  p.px(cx, 1, P.PINE); p.px(cx, 0, P.FOREST);
  return outline(c);
}

function bakeTrees(): void {
  // Pines: a tall old white pine with five tiers, a sapling, and a broad wind-thinned one.
  OBJ.pine.push(
    pineShape(1201, 26, 50, 12, [[2, 10, 4], [7, 17, 6], [13, 24, 8], [19, 31, 10], [26, 38, 12]]),
    pineShape(1202, 16, 24, 6, [[2, 8, 3], [6, 13, 5], [10, 18, 7]]),
    pineShape(1203, 24, 42, 11, [[1, 9, 4], [6, 16, 7], [12, 23, 9], [18, 31, 11]]),
  );
  // Oaks: a big spreading grandfather oak and a young one.
  OBJ.oak.push(
    oakShape(1211, 34, 40, 14, [[17, 11, 10], [8, 16, 7], [26, 16, 7], [17, 19, 8], [10, 8, 6], [24, 8, 6], [17, 4, 5]], 5),
    oakShape(1212, 18, 22, 8, [[9, 7, 5.5], [5, 10, 3.8], [13, 10, 3.8], [9, 11, 4.5]], 1),
  );
  // Hemlocks: a towering old-growth giant and a young one coming up in the shade.
  OBJ.hemlock.push(
    bakeHemlock(1231, 36, 70, 20, [[1, 12, 5], [7, 21, 8], [14, 31, 11], [22, 42, 14], [31, 52, 17]]),
    bakeHemlock(1232, 18, 32, 8, [[1, 9, 4], [6, 16, 6], [11, 24, 8]]),
  );
  // Red spruce: a tall one and a young one.
  OBJ.spruce.push(spruceShape(1221, 22, 46, 9), spruceShape(1222, 14, 22, 5));
}

export function bakeDetail(): void {
  bakeTrees();
  bricks(); paths(); planks(); rails(); rock(); mine(); underTrees();
  // Trees: a leaning copy and a knotholed copy of the existing art, so a stand isn't all clones.
  OBJ.pine.push(lean(OBJ.pine[1], 1), lean(OBJ.pine[2], -1, 2), knot(OBJ.pine[3], 9, 28));
  OBJ.oak.push(lean(OBJ.oak[0], -1), knot(OBJ.oak[1], 11, 22), knot(lean(OBJ.oak[1], 1, 2), 12, 23));
  OBJ.apple.push(lean(OBJ.apple[0], 1, 2), knot(OBJ.apple[1], 11, 23));
  OBJ.hemlock.push(lean(OBJ.hemlock[0], 1, 2));
  OBJ.spruce.push(lean(OBJ.spruce[0], -1, 2), lean(OBJ.spruce[1], 1, 2));
  BS.flagSpruce.push(lean(BS.flagSpruce[0], 1, 3));
  OBJ.stonewall.push(wall(905, false), wall(906, true), wall(907, true));
}
