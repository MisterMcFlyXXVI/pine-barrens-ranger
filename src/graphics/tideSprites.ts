/**
 * Art for the Rail Pass's second stop, Tidewater: beach sand, mud flats and
 * sandbars (drawn as water when the tide covers them), the lighthouse, the coal
 * pier's pilings, cordgrass and dune grass, oyster beds, the Hinton's ribs and
 * the thing in the sand beside them, bell buoys, the oystermen's gear, your skiff
 * (also drawn under you while you row), the souvenirs and the bag / kit icons.
 * Same 16 colours.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';
import { mulberry32 } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, MOON } = P;

/** Tidewater sprites, keyed by name. */
export const TS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

function speckle(base: number, dots: Array<[number, number]>, seed: number): Canv {
  return art((p) => {
    const r = mulberry32(seed);
    p.rect(0, 0, 16, 16, base);
    for (const [c, n] of dots) for (let i = 0; i < n; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), c);
  }, 16, 16, false);
}

export function bakeTide(): void {
  // Ground: dry sand, wet mud flat (with little pools), a sandbar at low water (ribbed by the waves).
  TS.sand = [0, 1, 2].map((k) => speckle(LANTERN, [[AMBER, 14], [FOG, 6], [RUST, 2]], 400 + k));
  // Now and then a sand tile carries shells (a scallop, a whelk, a horseshoe crab's moult) or a wrack line.
  const plain = TS.sand;
  TS.sand = [...plain, ...plain, ...plain, ...plain, ...plain, ...plain, art((p) => {
    p.g.drawImage(plain[0], 0, 0);
    p.ellipse(4, 5, 2, 1.6, FOG); p.px(3, 4, MOON); p.px(4, 6, AMBER); p.px(5, 5, AMBER);
    p.ellipse(11, 11, 2.4, 1.2, MOON); p.px(12, 11, MIST); p.px(10, 10, FOG);
    p.px(8, 2, CRAN); p.px(9, 2, RUST);
  }, 16, 16, false), art((p) => {
    p.g.drawImage(plain[1], 0, 0);
    p.ellipse(8, 9, 4, 3, RUST); p.ellipse(8, 8, 3, 2, AMBER); p.line(8, 11, 9, 15, RUST); p.px(7, 7, LANTERN);
  }, 16, 16, false), art((p) => {
    p.g.drawImage(plain[2], 0, 0);
    for (let x = 0; x < 16; x++) { const y = 9 + Math.round(Math.sin(x * 0.7) * 1.5); if (x % 4 !== 3) p.px(x, y, x % 2 ? FOREST : AMBER); if (x % 3 === 0) p.px(x, y - 1, MOSS); }
    p.px(5, 7, FOG); p.px(12, 11, MOON);
  }, 16, 16, false)];
  TS.flat = [0, 1].map((k) => art((p) => {
    const r = mulberry32(410 + k);
    p.rect(0, 0, 16, 16, RUST);
    for (let i = 0; i < 18; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), CRAN);
    p.ellipse(4 + k * 6, 6 + k * 4, 2.6, 1.4, MIST); p.px(3 + k * 6, 5 + k * 4, FOG);
    for (let i = 0; i < 4; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), AMBER);
  }, 16, 16, false));
  TS.bar = [0, 1].map((k) => art((p) => {
    p.rect(0, 0, 16, 16, AMBER);
    for (let y = 2 + k; y < 16; y += 4) for (let x = 0; x < 16; x++) if ((x + y) % 5 < 3) p.px(x, y, LANTERN);
    p.px(5 + k * 5, 9, FOG); p.px(11 - k * 4, 4, MIST);
  }, 16, 16, false));

  // The lighthouse: a white tower banded in red, a black lantern room, a lit lens at night.
  const tower = (lit: boolean) => art((p) => {
    p.ellipse(24, 78, 22, 3, SHADOW);
    p.rect(6, 62, 36, 16, FOG); p.rect(6, 62, 36, 3, MOON); p.rect(20, 68, 8, 10, SHADOW); p.rect(21, 69, 6, 9, RUST); // keeper's room + door
    p.rect(8, 58, 32, 4, RED); p.hline(8, 39, 58, CRAN);
    for (let y = 14; y < 62; y++) {
      const half = 7 + (y - 14) * 0.1;
      for (let x = Math.round(24 - half); x <= Math.round(24 + half); x++) p.px(x, y, (Math.floor((y - 14) / 12) % 2 === 1) ? RED : FOG);
      p.px(Math.round(24 + half), y, MIST);
    }
    p.rect(23, 24, 3, 4, SHADOW); p.rect(23, 44, 3, 4, SHADOW);
    p.rect(14, 12, 20, 2, SHADOW); // gallery
    for (let x = 14; x < 34; x += 3) p.vline(x, 8, 12, SHADOW);
    p.rect(17, 4, 14, 8, lit ? LANTERN : TWILIGHT); p.rect(19, 5, 10, 6, lit ? MOON : MIST);
    p.rect(16, 1, 16, 3, VOID); p.px(24, 0, VOID);
  }, 48, 80);
  TS.lighthouse = [tower(false), tower(true)];
  TS.piling = [art((p) => { p.rect(5, 2, 6, 14, SHADOW); p.rect(6, 2, 4, 14, VOID); p.hline(5, 10, 2, RUST); p.hline(5, 10, 10, MOSS); p.px(7, 12, FERN); })];
  // Cordgrass: green in summer, tawny gold in fall and winter.
  const cord = (fall: boolean) => art((p) => {
    const r = mulberry32(fall ? 421 : 420);
    const [lo, hi, tip] = fall ? [RUST, AMBER, LANTERN] : [FOREST, MOSS, FERN];
    for (let i = 0; i < 14; i++) {
      const x = 1 + Math.floor(r() * 14), hgt = 6 + Math.floor(r() * 7), lean = r() < 0.5 ? -1 : 1;
      p.line(x, 15, x + lean, 15 - hgt, i % 3 ? hi : lo);
      p.px(x + lean, 15 - hgt, tip);
    }
    p.hline(1, 14, 15, lo);
  }, 16, 16, true);
  TS.cordgrass = [cord(false), cord(true)];
  TS.dunegrass = [art((p) => { for (const x of [4, 7, 10, 12]) { p.line(x, 15, x - 2, 7, FOREST); p.line(x, 15, x + 2, 8, MOSS); } }, 16, 16, false)];
  TS.oyster = [art((p) => {
    for (const [x, y] of [[4, 9], [8, 11], [11, 8], [6, 13], [12, 12]]) { p.ellipse(x, y, 2.4, 1.6, MIST); p.px(x - 1, y - 1, FOG); p.px(x + 1, y, SHADOW); }
    p.px(9, 7, MOSS); p.px(3, 12, MOSS);
  }, 16, 16, false)];
  TS.wreck = [art((p) => { p.line(4, 15, 7, 2, RUST); p.line(5, 15, 8, 2, CRAN); p.line(12, 15, 9, 3, RUST); p.line(11, 15, 8, 3, CRAN); p.px(7, 1, AMBER); p.px(9, 2, AMBER); p.hline(3, 13, 14, SHADOW); })];
  TS.chest = [art((p) => { p.ellipse(8, 12, 7, 3, AMBER); p.rect(3, 6, 10, 6, RUST); p.rect(3, 6, 10, 2, CRAN); p.px(8, 9, LANTERN); p.hline(3, 12, 10, SHADOW); p.ellipse(8, 13, 6, 2, LANTERN); })];
  const buoy = (f: number) => art((p) => {
    p.ellipse(8, 14 - f, 6, 2, RED); p.rect(5, 6 - f, 6, 8, RED); p.rect(6, 6 - f, 4, 8, CRAN);
    p.vline(8, 1 - f, 6 - f, SHADOW); p.ellipse(8, 3 - f, 2, 2, AMBER); p.px(8, 4 - f, LANTERN);
    p.hline(2, 13, 15, MIST);
  }, 16, 16);
  TS.buoy = [buoy(0), buoy(1)];
  TS.netrack = [art((p) => { p.rect(0, 6, 16, 8, RUST); p.hline(0, 15, 6, AMBER); for (let x = 1; x < 16; x += 3) for (let y = 0; y < 6; y++) p.px(x + (y % 2), y, MIST); p.rect(6, 8, 4, 3, MOSS); })];
  TS.crabpots = [art((p) => { for (const [x, y] of [[2, 6], [8, 4], [5, 10]]) { p.rect(x, y, 7, 5, SHADOW); for (let k = 0; k < 7; k += 2) p.vline(x + k, y, y + 4, MIST); p.hline(x, x + 6, y + 2, MIST); p.px(x + 3, y + 1, RED); } })];
  TS.skiff = [art((p) => { p.ellipse(8, 11, 7.5, 3, PINE); p.ellipse(8, 10, 6.5, 2.2, AMBER); p.hline(3, 13, 10, RUST); p.line(2, 6, 12, 13, LANTERN); p.px(13, 13, LANTERN); })];
  // Rowing: the skiff drawn under the player (the hull, and the oars out either side).
  TS.row = [0, 1].map((f) => art((p) => {
    p.ellipse(12, 19, 10, 4, PINE); p.ellipse(12, 18, 8.5, 3, AMBER); p.hline(5, 19, 18, RUST);
    p.line(3, 17 + f, 0, 21 - f, LANTERN); p.line(21, 17 + f, 23, 21 - f, LANTERN);
    p.hline(2, 22, 22, MIST);
  }, 24, 24, false));
  // Souvenirs: a framed lighthouse print, the Hinton's brass bell on a post.
  TS.print = [art((p) => {
    p.rect(1, 2, 14, 12, AMBER); p.rect(2, 3, 12, 10, MIST); p.rect(2, 9, 12, 4, TWILIGHT);
    p.rect(9, 4, 2, 6, FOG); p.px(9, 6, RED); p.px(10, 6, RED); p.rect(9, 3, 2, 1, LANTERN); p.hline(2, 13, 9, MOON);
  })];
  TS.tidebell = [art((p) => {
    p.ellipse(8, 21, 5, 1.4, SHADOW);
    p.rect(7, 6, 2, 15, RUST); p.hline(3, 12, 5, RUST); p.vline(4, 5, 7, SHADOW);
    p.ellipse(4, 10, 3, 3, AMBER); p.rect(1, 10, 7, 3, AMBER); p.hline(1, 7, 12, RUST); p.px(3, 9, LANTERN); p.px(4, 13, SHADOW);
  }, 16, 22)];

  // The lamp room's Fresnel lens: a beehive of glass prisms on a brass pedestal, ticking as it turns.
  TS.fresnel = [0, 1].map((f) => art((p) => {
    p.ellipse(8, 23, 6, 1.4, SHADOW);
    p.rect(6, 17, 4, 6, RUST); p.hline(5, 11, 23, SHADOW);
    p.rect(4, 14, 8, 3, AMBER);
    p.ellipse(8, 9, 5.5, 5, FOG); p.ellipse(8, 9, 4.5, 4, MIST);
    for (let y = 6; y < 13; y += 2) for (let x = 4; x < 13; x += 2) p.px(x + ((f + y) % 2), y, LANTERN);
    p.px(7 + f, 7, MOON); p.px(8, 9, MOON); p.px(8, 2, AMBER); p.px(7, 3, LANTERN);
  }, 16, 24));

  const icons: Record<string, Canv> = {
    eastern_oyster: art((p) => { p.ellipse(8, 9, 6, 4, MIST); p.ellipse(8, 9, 4.5, 2.8, FOG); p.ellipse(9, 9, 2, 1.4, MOON); p.px(6, 7, SHADOW); p.px(11, 11, SHADOW); }),
    glasswort: art((p) => { for (const x of [5, 8, 11]) { p.vline(x, 5, 14, MOSS); for (let y = 6; y < 14; y += 2) { p.px(x - 1, y, FERN); p.px(x + 1, y + 1, FERN); } p.px(x, 4, x === 8 ? RED : FERN); } }),
    sea_glass: art((p) => { p.ellipse(6, 9, 3, 2.5, FERN); p.px(5, 8, FOG); p.ellipse(11, 7, 2.5, 2, MIST); p.px(10, 6, MOON); p.ellipse(9, 12, 2, 1.5, AMBER); }),
    blue_crab: art((p) => { p.ellipse(8, 9, 5.5, 3.5, TWILIGHT); p.ellipse(8, 8, 4, 2, MIST); p.line(2, 6, 0, 3, CRAN); p.line(14, 6, 15, 3, CRAN); p.px(0, 2, RED); p.px(15, 2, RED); for (const x of [3, 5, 11, 13]) p.vline(x, 11, 13, MIST); p.px(6, 7, VOID); p.px(10, 7, VOID); }),
    striped_bass: art((p) => { p.ellipse(8, 8, 6.5, 2.6, MIST); p.ellipse(7, 7, 4.5, 1.2, FOG); for (const y of [7, 9]) p.hline(3, 12, y, SHADOW); p.line(14, 8, 15, 6, MIST); p.line(14, 8, 15, 10, MIST); p.px(3, 7, VOID); }),
    oyster_toadfish: art((p) => { p.ellipse(7, 9, 6, 3.5, RUST); p.ellipse(6, 8, 4, 2, AMBER); for (const [x, y] of [[4, 9], [8, 10], [10, 8]]) p.px(x, y, CRAN); p.line(13, 9, 15, 7, RUST); p.line(13, 9, 15, 11, RUST); p.px(3, 7, VOID); p.hline(1, 4, 11, FOG); }),
    ship_bottle: art((p) => { p.ellipse(8, 10, 6.5, 4, MIST); p.ellipse(8, 10, 5.5, 3, FOG); p.rect(13, 9, 3, 2, RUST); p.rect(5, 10, 6, 2, SHADOW); p.vline(8, 6, 10, RUST); p.rect(6, 7, 2, 2, MOON); p.rect(9, 6, 2, 3, MOON); p.hline(3, 12, 12, TWILIGHT); }),
    honorary_pass: art((p) => { p.rect(2, 4, 12, 8, LANTERN); p.rect(2, 4, 12, 2, CRAN); p.ellipse(11, 9, 2, 2, AMBER); p.px(11, 9, CRAN); for (const y of [7, 9]) p.hline(3, 8, y, RUST); p.px(4, 11, RED); }),
    hinton_bell: art((p) => { p.ellipse(8, 9, 5, 5, AMBER); p.rect(3, 9, 11, 4, AMBER); p.hline(3, 13, 12, RUST); p.px(6, 7, LANTERN); p.rect(7, 2, 2, 3, RUST); p.px(8, 13, SHADOW); }),
    corn_cakes: art((p) => { p.ellipse(8, 11, 7, 3, SHADOW); for (const [x, y] of [[5, 8], [11, 9], [8, 11]]) { p.ellipse(x, y, 3, 2, AMBER); p.px(x - 1, y - 1, LANTERN); p.px(x + 1, y, RED); } }),
    hardtack: art((p) => { p.rect(2, 4, 8, 8, LANTERN); p.rect(2, 4, 8, 1, AMBER); for (const [x, y] of [[4, 6], [7, 6], [4, 9], [7, 9]]) p.px(x, y, RUST); p.ellipse(12, 11, 3, 2.5, CRAN); p.ellipse(12, 10, 2, 1.4, RED); }),
    flour_sack: art((p) => { p.ellipse(8, 10, 5.5, 5, FOG); p.rect(6, 2, 4, 4, MIST); p.hline(5, 10, 5, RUST); p.rect(6, 9, 4, 3, TWILIGHT); }),
    kit_skiff: art((p) => { p.ellipse(8, 10, 7.5, 3, PINE); p.ellipse(8, 9, 6.5, 2, AMBER); p.line(1, 5, 14, 13, LANTERN); p.line(14, 5, 2, 13, LANTERN); }),
    kit_tongs: art((p) => { p.line(4, 1, 7, 12, RUST); p.line(11, 1, 8, 12, RUST); p.px(6, 7, SHADOW); for (let x = 4; x < 12; x += 2) p.vline(x, 12, 15, MIST); p.hline(4, 11, 12, MIST); }),
    kit_foghorn: art((p) => { p.rect(2, 7, 5, 3, AMBER); p.line(7, 8, 13, 4, AMBER); p.line(7, 9, 13, 13, AMBER); p.vline(13, 4, 13, RUST); p.px(1, 8, SHADOW); p.ellipse(4, 13, 2, 2, LANTERN); p.px(4, 13, MOON); }),
    kit_tides: art((p) => { p.rect(2, 2, 12, 12, FOG); p.rect(2, 2, 12, 2, TWILIGHT); for (let x = 3; x < 13; x++) p.px(x, 9 + Math.round(Math.sin(x * 0.9) * 2.5), TWILIGHT); p.px(8, 6, RED); }),
    kit_basket: art((p) => { p.rect(3, 6, 10, 8, AMBER); for (let y = 7; y < 14; y += 2) p.hline(3, 12, y, RUST); p.line(3, 6, 8, 2, RUST); p.line(12, 6, 8, 2, RUST); p.ellipse(7, 6, 2, 1, MIST); p.px(10, 5, FERN); }),
    deco_lighthouse_print: TS.print[0],
    deco_tide_bell: art((p) => { p.rect(7, 4, 2, 11, RUST); p.hline(3, 11, 4, RUST); p.ellipse(5, 9, 3, 3, AMBER); p.rect(2, 9, 7, 3, AMBER); p.px(4, 8, LANTERN); }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}
