/**
 * Art for the homestead expansion, from the same 16 colours: sprinklers,
 * the five fruit trees (sapling, young, leafed, in blossom, bare, and with
 * one to three fruit), berry canes, the small red barn, the goat and the cow,
 * the butter churn and cheese press, and bag icons for every new item.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';
import { TREES, CANES } from '../data/farm';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

export const FS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}
function mirror(c: Canv): Canv {
  const { c: o, g } = makeCanvas(c.width, c.height);
  g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0);
  return o;
}

/* ------------------------------ sprinklers ------------------------------ */

function sprinkler(plus: boolean, f: number): Canv {
  return art((p) => {
    p.ellipse(8, 13, 4, 1.5, SHADOW);
    p.rect(6, 10, 4, 3, MIST); p.hline(6, 9, 10, FOG);
    p.rect(7, 6, 2, 4, plus ? AMBER : RUST); p.px(7, 6, LANTERN);
    if (plus) { p.hline(4, 11, 5, AMBER); p.px(4, 6, RUST); p.px(11, 6, RUST); }
    else { p.rect(6, 5, 4, 1, RUST); }
    if (f) for (const [x, y] of plus ? [[2, 3], [13, 3], [3, 8], [12, 8], [8, 1]] : [[3, 4], [12, 4], [8, 1]]) p.px(x, y, MIST);
  }, 16, 16);
}

/* ------------------------------ fruit trees ------------------------------ */

function trunk(p: Pen, h: number, w = 2): void {
  p.ellipse(12, h - 2, 6, 1.8, PINE);
  p.rect(12 - Math.floor(w / 2), h - 11, w, 10, RUST); p.vline(12, h - 11, h - 2, CRAN);
}

/** stage: 0 sapling, 1 young, 2 leafed, 3 blossom, 4 bare (winter), 5..7 leafed with 1..3 fruit. */
function fruitTree(kind: number, stage: number): Canv {
  const t = TREES[kind];
  if (stage === 0) return art((p) => {
    p.ellipse(8, 14, 3, 1, PINE); p.vline(8, 8, 14, RUST);
    p.px(7, 8, FERN); p.px(9, 9, FERN); p.px(6, 10, MOSS); p.px(10, 7, MOSS); p.px(8, 7, FERN);
  }, 16, 16);
  if (stage === 1) return art((p) => {
    p.ellipse(8, 21, 4, 1.4, PINE); p.vline(8, 11, 21, RUST);
    p.ellipse(8, 9, 5, 4, FOREST); p.ellipse(7, 8, 3, 2.4, MOSS); p.px(6, 7, FERN); p.px(10, 10, PINE);
  }, 16, 24);
  const h = 32;
  return art((p) => {
    trunk(p, h, 3);
    if (stage === 4) {
      for (const [x0, y0, x1, y1] of [[12, 21, 6, 12], [12, 21, 18, 11], [12, 18, 12, 7], [8, 15, 4, 11], [16, 14, 20, 10]]) p.line(x0, y0, x1, y1, RUST);
      return;
    }
    const leaf = t.id === 'pawpaw' ? MOSS : FOREST;
    for (const [cx, cy, r] of [[12, 12, 8], [6, 15, 5], [18, 15, 5], [12, 7, 6]] as const) p.ellipse(cx, cy, r, r * 0.85, leaf);
    for (const [cx, cy, r] of [[10, 9, 3.5], [16, 12, 3], [6, 14, 2.5]] as const) p.ellipse(cx, cy, r, r * 0.8, t.id === 'pawpaw' ? FERN : MOSS);
    p.px(9, 8, FERN); p.px(15, 11, FERN); p.hline(8, 16, 19, PINE);
    if (stage === 3) for (const [x, y] of [[7, 9], [11, 5], [16, 8], [19, 14], [5, 15], [13, 13], [9, 16], [16, 17]]) { p.px(x, y, t.blossom); p.px(x + 1, y, MOON); }
    if (stage >= 5) {
      const spots = [[7, 11], [15, 13], [11, 16]];
      for (let k = 0; k < stage - 4; k++) { const [x, y] = spots[k]; p.rect(x - 1, y, 4, 3, SHADOW); p.rect(x, y, 3, 3, t.fruitColor); p.px(x, y, t.fruitColor === FERN ? FOG : LANTERN); p.px(x + 1, y - 1, RUST); }
    }
  }, 24, h);
}

/* ------------------------------ berry canes ------------------------------ */

/** stage: 0 new, 1 leafed, 2 fruiting, 3 winter. */
function cane(kind: number, stage: number): Canv {
  const berry = CANES[kind].color;
  return art((p) => {
    p.ellipse(8, 14, 6, 1.6, PINE);
    const arch = (x: number, h: number, c: number) => { p.line(x, 14, x - 2, 14 - h, c); p.line(x - 2, 14 - h, x - 5, 14 - h + 3, c); };
    const stem = stage === 3 ? CRAN : kind ? VIOLET : RUST;
    arch(6, stage ? 9 : 5, stem); arch(11, stage ? 10 : 6, stem); if (stage) arch(14, 7, stem);
    if (stage === 1 || stage === 2) {
      for (const [x, y] of [[3, 6], [5, 4], [9, 4], [10, 7], [13, 6], [7, 9], [12, 10], [2, 9]]) { p.px(x, y, FOREST); p.px(x + 1, y, MOSS); }
    }
    if (stage === 2) for (const [x, y] of [[4, 7], [8, 6], [11, 5], [13, 9], [6, 11], [10, 10]]) { p.px(x, y, berry === 0 ? VOID : CRAN); p.px(x, y - 1, berry === 0 ? TWILIGHT : RED); }
    if (stage === 3) { p.px(4, 5, FOG); p.px(9, 3, FOG); }
  }, 16, 16);
}

/* ------------------------------ the barn ------------------------------ */

function barn(): Canv {
  const w = 64, h = 64;
  return art((p) => {
    // Gambrel roof.
    const top = 14;
    for (let y = 0; y < 22; y++) {
      const inset = y < 9 ? Math.round(18 - y * 1.6) : Math.round(4 - (y - 9) * 0.3);
      p.hline(Math.max(1, inset), w - 1 - Math.max(1, inset), top - 8 + y, y % 3 === 0 ? SHADOW : y < 9 ? TWILIGHT : SHADOW);
    }
    p.hline(19, 44, 6, MIST); p.vline(32, 2, 6, AMBER); p.px(31, 2, LANTERN); p.px(33, 3, LANTERN); // cupola & vane
    // Walls: red board and batten.
    for (let y = 28; y < h - 2; y++) p.hline(3, w - 4, y, RUST);
    for (let x = 4; x < w - 4; x += 3) p.vline(x, 28, h - 3, CRAN);
    p.hline(3, w - 4, 28, CRAN);
    // Hay-loft door.
    p.rect(26, 18, 12, 9, CRAN); p.rect(27, 19, 10, 7, AMBER); p.line(27, 19, 36, 25, LANTERN); p.line(36, 19, 27, 25, LANTERN);
    p.hline(25, 38, 17, FOG); p.vline(32, 12, 17, SHADOW); p.px(32, 16, AMBER);
    // Big doors with white X braces.
    p.rect(20, 36, 24, h - 38, CRAN);
    for (const x0 of [20, 32]) { p.rect(x0 + 1, 37, 10, h - 40, RUST); p.line(x0 + 1, 37, x0 + 10, h - 4, FOG); p.line(x0 + 10, 37, x0 + 1, h - 4, FOG); p.hline(x0 + 1, x0 + 10, 37, FOG); p.hline(x0 + 1, x0 + 10, h - 4, FOG); }
    p.vline(32, 36, h - 3, SHADOW);
    // Trim, windows, foundation.
    for (const x of [8, 50]) { p.rect(x, 38, 6, 6, FOG); p.rect(x + 1, 39, 4, 4, TWILIGHT); p.px(x + 1, 39, MIST); }
    p.vline(3, 28, h - 3, FOG); p.vline(w - 4, 28, h - 3, FOG);
    p.hline(2, w - 3, h - 2, MIST); p.hline(2, w - 3, h - 1, SHADOW);
    p.px(14, h - 3, FERN); p.px(48, h - 3, FERN); p.px(47, h - 4, MOSS);
  }, w, h);
}

/* ------------------------------ animals ------------------------------ */

function goat(f: number): Canv {
  return art((p) => {
    p.ellipse(8, 14, 5, 1.3, SHADOW);
    p.rect(4, 7, 8, 5, FOG); p.hline(4, 11, 11, MIST);
    for (const x of [5, 10]) p.vline(x, 12, 13 - (f && x === 5 ? 1 : 0), MIST);
    p.rect(11, 4 + f, 3, 4, FOG); p.px(14, 6 + f, MIST); p.px(12, 5 + f, VOID);
    p.px(11, 3 + f, AMBER); p.px(12, 2 + f, AMBER); p.vline(10, 5 + f, 7 + f, RUST); // horn, floppy ear
    p.px(13, 8 + f, FOG); p.px(3, 7, MIST); p.px(4, 6, FOG);
  }, 16, 16);
}

function cow(f: number): Canv {
  return art((p) => {
    p.ellipse(12, 15, 8, 1.5, SHADOW);
    p.rect(4, 6, 14, 7, AMBER); p.hline(4, 17, 12, RUST); p.rect(8, 7, 4, 3, LANTERN);
    for (const x of [5, 8, 14, 17]) p.vline(x, 13, 14 - (f && (x === 5 || x === 14) ? 1 : 0), RUST);
    p.rect(18, 4 + f, 4, 5, AMBER); p.rect(19, 7 + f, 3, 2, MIST); p.px(19, 5 + f, VOID);
    p.px(18, 3 + f, FOG); p.px(21, 3 + f, FOG); p.px(17, 5 + f, RUST);
    p.px(11, 13, MIST); p.vline(3, 7, 10, RUST); p.px(2, 10, SHADOW);
  }, 24, 16);
}

/* ------------------------------ machines ------------------------------ */

function churn(state: number): Canv {
  return art((p) => {
    p.ellipse(8, 14, 5, 1.4, SHADOW);
    p.rect(4, 6, 8, 8, FOG); p.hline(4, 11, 9, TWILIGHT); p.hline(4, 11, 6, MIST); p.px(5, 7, MOON);
    p.vline(8, 1 + (state === 1 ? 1 : 0), 6, AMBER); p.hline(6, 10, 2 + (state === 1 ? 1 : 0), RUST);
    if (state === 2) { p.px(12, 3, LANTERN); p.px(13, 2, MOON); }
  }, 16, 16);
}

function cheesePress(state: number): Canv {
  return art((p) => {
    p.ellipse(8, 14, 6, 1.4, SHADOW);
    p.rect(2, 11, 12, 3, AMBER); p.vline(3, 2, 11, RUST); p.vline(12, 2, 11, RUST); p.hline(3, 12, 2, RUST);
    p.vline(8, 2, 6 + (state === 1 ? 1 : 0), MIST); p.hline(6, 10, 1, MIST);
    p.rect(5, 7 + (state === 1 ? 1 : 0), 6, 4 - (state === 1 ? 1 : 0), FOG); p.hline(5, 10, 10, MIST);
    if (state === 2) { p.rect(5, 8, 6, 3, LANTERN); p.px(13, 5, MOON); }
  }, 16, 16);
}

/* ------------------------------ icons ------------------------------ */

function fruitIcon(a: number, b: number, shape: 'round' | 'pear' | 'long' | 'berries'): Canv {
  return art((p) => {
    if (shape === 'berries') { for (const [x, y] of [[6, 7], [9, 6], [7, 10], [10, 9], [8, 8]]) { p.ellipse(x, y, 2, 2, a); p.px(x - 1, y - 1, b); } p.px(9, 3, FOREST); p.px(10, 4, MOSS); return; }
    if (shape === 'pear') { p.ellipse(8, 11, 4, 3.5, a); p.ellipse(8, 6, 2.5, 3, a); p.px(7, 9, b); }
    else if (shape === 'long') { p.ellipse(8, 9, 3.5, 5, a); p.px(7, 6, b); }
    else { p.ellipse(8, 9, 5, 4.5, a); p.px(6, 7, b); }
    p.vline(8, 2, 4, RUST); p.px(9, 3, FOREST); p.px(10, 3, MOSS);
  });
}

export function bakeFarm(): void {
  FS.sprinkler = [sprinkler(false, 0), sprinkler(false, 1)];
  FS.sprinklerPlus = [sprinkler(true, 0), sprinkler(true, 1)];
  TREES.forEach((t, k) => { FS[`tree_${t.id}`] = [0, 1, 2, 3, 4, 5, 6, 7].map((s) => fruitTree(k, s)); });
  CANES.forEach((c, k) => { FS[`cane_${c.id}`] = [0, 1, 2, 3].map((s) => cane(k, s)); });
  FS.barn = [barn()];
  const g0 = goat(0), g1 = goat(1), c0 = cow(0), c1 = cow(1);
  FS.goat = [g0, g1, mirror(g0), mirror(g1)];
  FS.cow = [c0, c1, mirror(c0), mirror(c1)];
  FS.churn = [0, 1, 2].map(churn);
  FS.cheese = [0, 1, 2].map(cheesePress);
  const icons: Record<string, Canv> = {
    deco_sprinkler: FS.sprinkler[1], deco_sprinkler_plus: FS.sprinklerPlus[1], deco_churn: FS.churn[0], deco_cheese: FS.cheese[0],
    compost: art((p) => { p.ellipse(8, 10, 6, 4, SHADOW); p.ellipse(8, 9, 5, 3, PINE); for (const [x, y] of [[6, 8], [9, 9], [11, 8], [7, 10]]) p.px(x, y, RUST); p.px(8, 7, FERN); }),
    wood_ash: art((p) => { p.rect(4, 7, 8, 7, RUST); p.hline(4, 11, 7, AMBER); p.ellipse(8, 7, 4, 2, MIST); p.px(7, 6, FOG); p.px(9, 6, FOG); }),
    manure: art((p) => { p.rect(4, 6, 8, 8, AMBER); p.hline(4, 11, 6, LANTERN); p.rect(5, 8, 6, 3, RUST); p.px(6, 9, CRAN); p.px(9, 4, MIST); p.px(10, 3, MIST); }),
    cane_blackberry: art((p) => { p.ellipse(8, 13, 4, 2, RUST); p.line(8, 12, 6, 3, RUST); p.px(5, 5, FOREST); p.px(7, 6, MOSS); p.px(6, 8, VOID); }),
    cane_raspberry: art((p) => { p.ellipse(8, 13, 4, 2, RUST); p.line(8, 12, 10, 3, VIOLET); p.px(11, 5, FOREST); p.px(9, 6, MOSS); p.px(10, 8, CRAN); }),
    pear: fruitIcon(FERN, FOG, 'pear'), peach: fruitIcon(AMBER, LANTERN, 'round'), persimmon: fruitIcon(AMBER, RED, 'round'),
    green_persimmon: fruitIcon(MOSS, FERN, 'round'), blackberry: fruitIcon(VOID, TWILIGHT, 'berries'), raspberry: fruitIcon(CRAN, RED, 'berries'),
    hay: art((p) => { p.rect(3, 6, 10, 7, AMBER); for (let x = 4; x < 13; x += 2) p.vline(x, 6, 12, LANTERN); p.vline(6, 6, 12, RUST); p.vline(10, 6, 12, RUST); p.px(2, 5, LANTERN); p.px(13, 4, LANTERN); }),
    goat_milk: art((p) => { p.rect(5, 5, 6, 9, FOG); p.rect(6, 3, 4, 2, MIST); p.hline(5, 10, 8, MIST); p.px(6, 6, MOON); p.px(8, 10, AMBER); }),
    cow_milk: art((p) => { p.rect(4, 4, 8, 10, FOG); p.rect(6, 2, 4, 2, MIST); p.rect(5, 7, 6, 3, TWILIGHT); p.px(5, 5, MOON); }),
    butter: art((p) => { p.rect(3, 7, 10, 6, LANTERN); p.hline(3, 12, 7, FOG); p.rect(3, 12, 10, 1, AMBER); p.px(7, 9, AMBER); p.px(8, 10, AMBER); }),
    cheese: art((p) => { p.ellipse(8, 10, 6, 4, LANTERN); p.ellipse(8, 9, 6, 3, FOG); p.px(6, 9, AMBER); p.px(10, 10, AMBER); p.hline(3, 13, 11, AMBER); }),
    goat_cheese: art((p) => { p.rect(3, 8, 10, 5, FOG); p.hline(3, 12, 8, MOON); for (const [x, y] of [[5, 10], [8, 11], [11, 9]]) p.px(x, y, FOREST); }),
    fried_eggs: art((p) => { p.ellipse(8, 9, 6, 4, SHADOW); p.ellipse(6, 9, 3, 2.5, FOG); p.ellipse(10, 9, 3, 2.5, FOG); p.px(6, 9, LANTERN); p.px(10, 9, LANTERN); }),
    biscuits_gravy: art((p) => { p.ellipse(8, 10, 6, 3.5, MIST); p.ellipse(6, 9, 3, 2, AMBER); p.ellipse(10, 9, 3, 2, AMBER); p.ellipse(8, 9, 5, 2, FOG); p.px(7, 8, SHADOW); p.px(9, 9, SHADOW); }),
    spring_scramble: art((p) => { p.ellipse(8, 10, 6, 3.5, SHADOW); p.ellipse(8, 9, 5, 2.5, LANTERN); p.px(6, 8, FERN); p.px(9, 9, FERN); p.px(10, 8, MOSS); p.line(13, 9, 15, 7, SHADOW); }),
    deviled_eggs: art((p) => { p.ellipse(8, 10, 7, 3, MIST); for (const x of [4, 8, 12]) { p.ellipse(x, 9, 2, 1.5, FOG); p.px(x, 9, LANTERN); p.px(x, 8, RED); } }),
    berry_cobbler: art((p) => { p.rect(3, 7, 10, 7, RUST); p.rect(4, 8, 8, 5, VIOLET); for (const [x, y] of [[5, 8], [9, 9], [7, 11]]) p.ellipse(x, y, 1.5, 1, AMBER); p.px(10, 11, CRAN); }),
  };
  for (const t of TREES) icons[t.sapling] = art((p) => { p.rect(5, 11, 6, 4, RUST); p.hline(5, 10, 11, AMBER); p.vline(8, 3, 11, RUST); p.ellipse(8, 5, 3, 2.5, MOSS); p.px(7, 4, FERN); p.px(10, 6, t.fruitColor); });
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}
