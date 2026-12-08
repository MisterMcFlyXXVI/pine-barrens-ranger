/**
 * Art for the artisan pass: five machines (idle / working / ready), the cellar
 * aging rack (empty / full), the tobacco drying rack and the whiskey barrel (fresh and seasoned), the darkroom bench, the pantry, the six-lid range,
 * the keepsake shelf, sugar maples and sweet birches (with and without a tap
 * pail), and bag icons for every new item. Same 16 colours as everything else.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

/** Artisan sprites by key. */
export const AS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

function shrink(c: Canv): Canv {
  const s = Math.min(1, 14 / Math.max(c.width, c.height));
  const { c: o, g } = makeCanvas(16, 16);
  g.imageSmoothingEnabled = false;
  const w = Math.round(c.width * s), h = Math.round(c.height * s);
  g.drawImage(c, Math.floor((16 - w) / 2), Math.floor((16 - h) / 2), w, h);
  return o;
}

/* ------------------------------ machines ------------------------------ */

/** Steam or smoke curling up while a machine works; a lantern-gold glint when it's ready. */
function state(p: Pen, s: number, x: number, y: number): void {
  if (s === 1) { p.px(x, y, FOG); p.px(x + 1, y - 2, MIST); p.px(x - 1, y - 4, FOG); p.px(x + 2, y - 5, MIST); }
  if (s === 2) { p.px(x, y - 3, LANTERN); p.px(x - 1, y - 2, LANTERN); p.px(x + 1, y - 2, LANTERN); p.px(x, y - 1, LANTERN); }
}

function kettle(s: number): Canv {
  return art((p) => {
    p.line(3, 10, 6, 21, SHADOW); p.line(12, 10, 9, 21, SHADOW); // tripod
    p.ellipse(8, 14, 6, 4.5, AMBER); p.ellipse(8, 13, 5, 3.5, LANTERN); p.ellipse(8, 11, 5, 1.6, s ? RUST : SHADOW);
    p.px(5, 15, RUST); p.px(11, 15, RUST);
    if (s === 1) { p.px(6, 20, RED); p.px(8, 21, AMBER); p.px(10, 20, RED); }
    state(p, s, 8, 9);
  }, 16, 24);
}

function press(s: number): Canv {
  return art((p) => {
    p.rect(2, 4, 2, 18, RUST); p.rect(12, 4, 2, 18, RUST); p.rect(2, 4, 12, 2, AMBER); // frame
    p.vline(8, 2, 12, SHADOW); p.hline(5, 11, 2, SHADOW); // screw + bar
    p.rect(4, 13, 8, 7, AMBER); for (let x = 5; x < 12; x += 2) p.vline(x, 13, 19, RUST); // slatted tub
    p.rect(5, 12, 6, 2, s ? LANTERN : MOSS);
    if (s === 1) { p.px(8, 20, LANTERN); p.px(8, 21, AMBER); }
    state(p, s, 8, 1);
  }, 16, 24);
}

function mill(s: number): Canv {
  return art((p) => {
    p.line(1, 6, 15, 4, AMBER); p.hline(1, 3, 6, RUST); // the sweep
    p.rect(5, 6, 6, 8, SHADOW); p.rect(6, 7, 4, 6, TWILIGHT); p.vline(8, 7, 12, MIST); // iron rollers
    p.rect(2, 16, 12, 5, SHADOW); p.rect(3, 17, 10, 3, s ? AMBER : VOID); // boiling pan
    if (s) p.hline(4, 11, 17, LANTERN);
    state(p, s, 8, 15);
  }, 16, 24);
}

function canner(s: number): Canv {
  return art((p) => {
    p.rect(1, 18, 14, 4, RUST); p.hline(1, 14, 18, AMBER); // rack shelf
    for (const x of [2, 6, 10]) { p.rect(x, 12, 3, 6, s === 2 ? LANTERN : TWILIGHT); p.hline(x, x + 2, 11, MIST); p.px(x + 1, 14, s ? RED : MIST); }
    p.ellipse(8, 7, 5, 3, SHADOW); p.ellipse(8, 6, 4, 1.5, s ? MIST : TWILIGHT); // the water-bath pot
    state(p, s, 8, 4);
  }, 16, 24);
}

/** A beehive coke oven: a brick dome, the arched mouth dark, glowing while it bakes. */
function cokeOven(s: number): Canv {
  return art((p) => {
    p.ellipse(8, 21, 7, 1.5, SHADOW);
    p.ellipse(8, 15, 7, 7, RUST); p.rect(1, 15, 14, 6, RUST);
    for (let y = 10; y < 21; y += 3) p.hline(2, 13, y, CRAN);
    for (const [x, y] of [[4, 12], [9, 13], [6, 16], [11, 17], [3, 19], [8, 19]]) p.px(x, y, AMBER);
    p.rect(6, 15, 4, 6, s === 1 ? RED : VOID); p.rect(7, 14, 2, 1, s === 1 ? RED : VOID);
    if (s === 1) { p.px(7, 18, LANTERN); p.px(8, 17, AMBER); }
    if (s === 2) { p.rect(6, 19, 4, 2, MIST); p.px(7, 19, FOG); }
    p.rect(7, 7, 2, 2, SHADOW);
    state(p, s, 8, 5);
  }, 16, 24);
}

function still(s: number): Canv {
  return art((p) => {
    p.ellipse(6, 15, 5, 6, AMBER); p.ellipse(5, 13, 3, 3, LANTERN); p.rect(4, 6, 3, 4, AMBER); // the pot and cap
    p.line(6, 6, 13, 9, RUST); // the arm
    p.rect(11, 10, 4, 9, AMBER); for (let y = 11; y < 18; y += 2) p.hline(11, 14, y, RUST); // the worm
    p.rect(2, 20, 8, 2, s ? RED : SHADOW); // the firebox
    if (s) p.px(13, 20, LANTERN);
    state(p, s, 5, 4);
  }, 16, 24);
}

/* ------------------------------ rooms ------------------------------ */

function rack(full: boolean): Canv {
  return art((p) => {
    p.rect(1, 4, 14, 2, RUST); p.rect(1, 11, 14, 2, RUST); p.vline(1, 2, 18, AMBER); p.vline(14, 2, 18, AMBER);
    if (full) {
      for (const x of [3, 7, 11]) { p.rect(x, 7, 2, 4, x === 7 ? AMBER : CRAN); p.px(x, 6, MIST); }
      p.ellipse(5, 16, 2, 2, AMBER); p.ellipse(11, 16, 2, 2, LANTERN);
    } else { p.px(5, 9, SHADOW); p.px(10, 16, SHADOW); }
  }, 16, 20);
}

function darkroom(): Canv {
  return art((p) => {
    p.rect(1, 9, 14, 3, SHADOW); p.rect(2, 12, 12, 8, RUST); p.vline(8, 12, 19, CRAN); // bench + cupboard
    for (const [x, c] of [[3, AMBER], [7, MIST], [11, TWILIGHT]] as const) p.rect(x, 8, 3, 1, c); // three trays
    p.hline(2, 13, 3, SHADOW); for (const x of [4, 8, 12]) p.rect(x, 4, 1, 3, FOG); // the drying line and strips
    p.rect(7, 0, 2, 2, RED); p.px(6, 1, CRAN); p.px(9, 1, CRAN); // the safelight
  }, 16, 20);
}

function pantry(): Canv {
  return art((p) => {
    p.rect(1, 1, 14, 21, RUST); p.rect(2, 2, 12, 19, AMBER);
    for (const y of [7, 13, 19]) p.hline(2, 13, y, RUST);
    for (const [x, y, c] of [[3, 4, CRAN], [6, 4, LANTERN], [10, 4, MOSS], [3, 10, AMBER], [7, 10, RED], [11, 10, TWILIGHT], [4, 16, LANTERN], [9, 16, CRAN]] as const) { p.rect(x, y, 2, 3, c); p.px(x, y - 1, MIST); }
  }, 16, 24);
}

function bigStove(): Canv {
  return art((p) => {
    p.rect(1, 6, 30, 14, SHADOW); p.rect(2, 7, 28, 3, VOID); // the range top
    for (const x of [4, 10, 16, 22, 26]) p.ellipse(x + 1, 8, 2, 0.8, TWILIGHT);
    p.rect(3, 11, 11, 7, VOID); p.rect(4, 12, 9, 5, RED); p.hline(4, 12, 12, AMBER); // firebox glow
    p.rect(17, 11, 11, 7, TWILIGHT); p.hline(18, 26, 14, MIST); // oven door
    p.rect(26, 0, 3, 6, SHADOW); // stovepipe
    p.px(14, 8, FOG); p.px(15, 6, MIST);
  }, 32, 22);
}

function keepsakes(): Canv {
  return art((p) => {
    p.rect(1, 2, 14, 18, RUST); p.rect(2, 3, 12, 16, CRAN);
    for (const y of [8, 14]) p.hline(2, 13, y, AMBER);
    p.rect(3, 5, 2, 3, LANTERN); p.rect(7, 4, 3, 4, FOG); p.px(12, 6, RED);
    p.rect(4, 11, 4, 3, AMBER); p.px(11, 12, MOON); p.px(10, 13, VIOLET);
    p.rect(5, 16, 6, 2, FOG);
  }, 16, 20);
}

/** Tobacco hang drying rack: a little shingled roof over sticks of hanging leaf (green while curing, gold when done). */
function dryingRack(s: number): Canv {
  return art((p) => {
    p.rect(1, 3, 14, 2, RUST); p.hline(0, 15, 2, CRAN); p.hline(2, 13, 1, CRAN); // roof
    p.vline(2, 5, 22, AMBER); p.vline(13, 5, 22, AMBER); // posts
    for (const y of [7, 14]) p.hline(2, 13, y, SHADOW); // tobacco sticks
    if (s) {
      const leaf = s === 2 ? [LANTERN, AMBER] : [MOSS, AMBER];
      for (const y of [7, 14]) for (const x of [4, 7, 10]) { p.vline(x, y + 1, y + 5, leaf[0]); p.vline(x + 1, y + 1, y + 4, leaf[(x + y) % 2]); }
    }
    p.hline(1, 14, 22, SHADOW);
    if (s === 2) state(p, s, 8, 4);
  }, 16, 24);
}

/** Charred oak barrel on its cradle; the seasoned one is darker, whiskey-stained, with a chalk mark. */
function barrel(s: number, seasoned: boolean): Canv {
  return art((p) => {
    const stave = seasoned ? [CRAN, RUST] : [AMBER, RUST];
    p.ellipse(8, 13, 6, 7, stave[0]);
    for (let x = 4; x <= 12; x += 3) p.vline(x, 7, 19, stave[1]);
    for (const y of [8, 13, 18]) p.hline(3, 13, y, SHADOW); // hoops
    p.ellipse(8, 6, 4, 1.5, seasoned ? SHADOW : RUST); p.px(8, 6, VOID); // bung
    if (seasoned) { p.line(6, 10, 9, 12, FOG); p.line(9, 10, 6, 12, FOG); p.px(11, 16, AMBER); p.px(11, 17, LANTERN); }
    p.rect(2, 20, 12, 2, SHADOW); // cradle
    if (s === 1) { p.px(8, 4, MIST); p.px(9, 2, FOG); }
    if (s === 2) state(p, s, 12, 5);
  }, 16, 24);
}

/* ------------------------------ trees ------------------------------ */

function tree(kind: 'maple' | 'birch', fall: boolean, pail: boolean): Canv {
  return art((p) => {
    const w = 24, h = 30;
    p.ellipse(12, h - 3, 8, 2.5, PINE);
    if (kind === 'birch') { p.rect(11, h - 14, 3, 12, FOG); p.px(11, h - 10, VOID); p.px(13, h - 7, VOID); p.px(12, h - 12, SHADOW); }
    else { p.rect(10, h - 12, 4, 10, RUST); p.rect(12, h - 12, 2, 10, CRAN); }
    const leaf = fall ? (kind === 'maple' ? [RED, AMBER, CRAN] : [LANTERN, AMBER, RUST]) : kind === 'maple' ? [MOSS, FOREST, PINE] : [FERN, MOSS, FOREST];
    const blobs: Array<[number, number, number]> = kind === 'maple' ? [[12, 9, 8], [6, 12, 5], [18, 12, 5], [12, 15, 6]] : [[12, 8, 6], [8, 13, 5], [16, 13, 5]];
    for (const [cx, cy, r] of blobs) for (let y = 0; y < 22; y++) for (let x = 0; x < w; x++) {
      const d = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
      if (d <= r * r) p.px(x, y, d > (r - 1) ** 2 ? SHADOW : leaf[(x * 7 + y * 3) % 5 === 0 ? 0 : (x + y) % 3 === 0 ? 2 : 1]);
    }
    if (!fall && kind === 'maple') { p.px(7, 9, RED); p.px(16, 6, AMBER); }
    if (pail) { p.rect(14, h - 9, 4, 4, MIST); p.hline(14, 17, h - 9, FOG); p.px(13, h - 10, AMBER); }
  }, 24, 30);
}

/* ------------------------------ icons ------------------------------ */

function jar(fill: number, lid: number, label?: number): Canv {
  return art((p) => {
    p.rect(4, 4, 8, 10, MIST); p.rect(5, 5, 6, 8, fill); p.rect(4, 2, 8, 2, lid);
    if (label !== undefined) p.rect(5, 8, 6, 3, label);
    p.px(5, 5, FOG);
  });
}

function jug(fill: number): Canv {
  return art((p) => {
    p.ellipse(8, 10, 5, 4.5, fill); p.rect(6, 2, 4, 4, fill); p.rect(6, 1, 4, 1, RUST);
    p.line(11, 4, 13, 8, SHADOW); p.px(6, 8, FOG);
  });
}

export function bakeArtisan(): void {
  AS.kettle = [0, 1, 2].map(kettle); AS.press = [0, 1, 2].map(press); AS.mill = [0, 1, 2].map(mill);
  AS.canner = [0, 1, 2].map(canner); AS.still = [0, 1, 2].map(still); AS.coke = [0, 1, 2].map(cokeOven);
  AS.rack = [rack(false), rack(true)];
  AS.drying = [0, 1, 2].map(dryingRack); AS.barrel = [0, 1, 2].map((k) => barrel(k, false)); AS.seasoned = [0, 1, 2].map((k) => barrel(k, true));
  AS.darkroom = [darkroom()]; AS.pantry = [pantry()]; AS.bigstove = [bigStove()]; AS.keepsakes = [keepsakes()];
  // [summer, fall] x [no pail, pail]
  AS.maple = [tree('maple', false, false), tree('maple', true, false), tree('maple', false, true), tree('maple', true, true)];
  AS.birch = [tree('birch', false, false), tree('birch', true, false), tree('birch', false, true), tree('birch', true, true)];
  const icons: Record<string, Canv> = {
    deco_kettle: shrink(AS.kettle[0]), deco_press: shrink(AS.press[0]), deco_mill: shrink(AS.mill[0]), deco_canner: shrink(AS.canner[0]), deco_still: shrink(AS.still[0]), deco_coke_oven: shrink(AS.coke[0]),
    deco_drying_rack: shrink(AS.drying[2]), deco_whiskey_barrel: shrink(AS.barrel[0]), deco_seasoned_barrel: shrink(AS.seasoned[0]),
    fresh_burley: art((p) => { p.ellipse(8, 8, 4, 6, MOSS); p.vline(8, 3, 14, FERN); for (const y of [6, 9, 12]) { p.px(6, y, FOREST); p.px(10, y - 1, FOREST); } p.px(8, 15, FOREST); }),
    cured_burley: art((p) => { p.ellipse(8, 8, 4, 6, AMBER); p.vline(8, 3, 14, LANTERN); for (const y of [6, 9, 12]) { p.px(6, y, RUST); p.px(10, y - 1, RUST); } p.px(8, 15, RUST); }),
    perique: art((p) => { for (let k = 0; k < 6; k++) { p.rect(4 + k, 3 + k * 2, 3, 2, k % 2 ? SHADOW : CRAN); } p.px(5, 4, RUST); p.px(9, 10, RUST); p.hline(3, 6, 2, AMBER); }),
    aged_whiskey: art((p) => { p.rect(5, 6, 6, 8, AMBER); p.rect(6, 7, 4, 6, RUST); p.rect(7, 2, 2, 4, AMBER); p.rect(7, 1, 2, 1, SHADOW); p.rect(6, 9, 4, 2, FOG); p.px(6, 7, LANTERN); }),
    winter_squash: art((p) => { p.ellipse(8, 10, 6, 4.5, AMBER); for (const x of [5, 8, 11]) p.vline(x, 7, 13, RUST); p.px(6, 8, LANTERN); p.rect(7, 3, 2, 3, FOREST); p.px(9, 3, MOSS); }),
    roasted_squash: art((p) => { p.ellipse(8, 11, 7, 3.5, FOG); p.ellipse(8, 10, 5, 2.5, AMBER); p.hline(5, 11, 9, RUST); p.px(6, 10, LANTERN); p.px(10, 10, CRAN); p.px(8, 8, RUST); }),
    perique_censer: art((p) => { p.line(8, 1, 8, 5, SHADOW); p.ellipse(8, 10, 4, 4, MIST); p.hline(4, 12, 9, FOG); for (const x of [6, 8, 10]) p.px(x, 11, VOID); p.px(8, 13, AMBER); p.px(12, 5, MIST); p.px(13, 3, FOG); }),
    calcined_coal: art((p) => { p.ellipse(6, 10, 4, 3, MIST); p.ellipse(11, 9, 3, 2.5, FOG); p.ellipse(8, 12, 3.5, 2, MIST); p.px(5, 9, FOG); p.px(11, 8, MOON); }),
    tree_tap: art((p) => { p.rect(3, 6, 8, 8, MIST); p.hline(3, 10, 6, FOG); p.line(2, 6, 7, 2, SHADOW); p.rect(10, 3, 4, 2, AMBER); }),
    maple_sap: jar(FOG, AMBER), birch_water: jar(MIST, MOSS),
    sorghum_cane: art((p) => { for (const x of [5, 8, 11]) { p.vline(x, 5, 14, MOSS); p.rect(x - 1, 1, 3, 4, CRAN); p.px(x, 2, RUST); } }),
    apple_butter: jar(RUST, AMBER, LANTERN), maple_syrup: jar(AMBER, CRAN, LANTERN), sweet_cider: jug(AMBER), cranberry_cordial: jug(CRAN),
    sorghum_syrup: jar(LANTERN, RUST, AMBER), pickled_ramps: jar(MOSS, FOREST, FOG), chow_chow: jar(LANTERN, RED, RED), canned_goods: jar(MOON, TWILIGHT, VIOLET),
    lantern_fuel: art((p) => { p.rect(5, 4, 6, 10, FOG); p.rect(6, 5, 4, 8, MIST); p.rect(6, 2, 4, 2, VOID); p.rect(6, 8, 4, 3, RED); p.px(7, 9, LANTERN); }),
    darkroom_chems: art((p) => { p.rect(3, 6, 5, 8, AMBER); p.rect(4, 4, 3, 2, VOID); p.rect(9, 8, 5, 6, FOG); p.hline(9, 13, 10, RED); }),
    sunday_supper: art((p) => { p.ellipse(8, 10, 7, 4, FOG); p.ellipse(8, 9, 5, 2.5, RUST); p.px(6, 8, MOSS); p.px(10, 9, LANTERN); }),
    stack_cake: art((p) => { for (let k = 0; k < 6; k++) p.hline(3, 12, 13 - k * 2, k % 2 ? RUST : LANTERN); p.hline(3, 12, 3, AMBER); }),
    biscuits_sorghum: art((p) => { for (const x of [4, 9]) { p.ellipse(x + 1, 10, 3, 2.5, LANTERN); p.hline(x - 1, x + 3, 8, AMBER); } p.px(7, 12, AMBER); }),
    ramp_scramble: art((p) => { p.ellipse(8, 10, 6, 4, SHADOW); p.ellipse(8, 9, 5, 3, LANTERN); p.px(6, 8, MOSS); p.px(9, 10, MOSS); p.px(10, 8, FERN); }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}

const pailed = new WeakMap<Canv, Canv>();
/** A tree sprite with a tap pail hung on the trunk. */
export function withPail(c: Canv): Canv {
  let o = pailed.get(c);
  if (!o) {
    const { c: n, g } = makeCanvas(c.width, c.height);
    g.drawImage(c, 0, 0);
    const p = new Pen(g), x = Math.floor(c.width / 2) + 2, y = c.height - 9;
    p.rect(x, y, 4, 4, MIST); p.hline(x, x + 3, y, FOG); p.px(x - 1, y - 1, AMBER);
    o = n; pailed.set(c, o);
  }
  return o;
}
