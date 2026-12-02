/**
 * Art for the Rail Pass's first stop, the High Barrens: wind-flagged red spruce,
 * lowbush blueberry, the depot's departure board, Josef's surveyor cairn, the
 * alphorn on its stand, the Kaeserei's cheese rack; the souvenirs that come home
 * (the Dolly Sods postcard, the carved Wolpertinger); and bag / kit-tray icons.
 * Same 16 colours.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';
import { mulberry32 } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

/** Barrens object sprites, keyed by name (see render.ts). */
export const BS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

/** A red spruce on the open plateau: the wind strips the west side, so every branch points east like a flag. */
function flagSpruce(seed: number): Canv {
  return art((p) => {
    const r = mulberry32(seed);
    p.ellipse(9, 32, 6, 1.6, SHADOW);
    p.rect(7, 4, 2, 29, RUST); p.vline(8, 4, 32, CRAN);
    for (let y = 4; y < 29; y += 3) {
      const len = 3 + Math.floor(r() * 6) + (y > 16 ? 2 : 0);
      for (let k = 0; k < len; k++) {
        const x = 9 + k, yy = y + Math.floor(k / 4);
        p.px(x, yy, k === len - 1 ? SHADOW : (k % 2 ? PINE : FOREST));
        p.px(x, yy + 1, SHADOW);
      }
      if (r() < 0.35) { p.px(6, y + 1, PINE); p.px(5, y + 2, SHADOW); }
    }
    p.px(8, 3, FOREST); p.px(9, 2, PINE);
  }, 20, 34);
}

/** Lowbush blueberry: a low mat of small leaves with dusty blue berries (red leaves in fall). */
function blueberry(fall: boolean): Canv {
  return art((p) => {
    const r = mulberry32(fall ? 77 : 76);
    const leaf = fall ? [CRAN, RED] : [PINE, FOREST];
    // Two or three low, rounded mats of little leaves.
    for (const [cx, cy, rx, ry] of [[5, 11, 4.5, 3], [11, 12, 4.5, 2.8], [8, 8, 3.5, 2.5]] as const) {
      p.ellipse(cx, cy, rx, ry, leaf[0]);
      for (let i = 0; i < 10; i++) p.px(cx - rx + 1 + r() * (rx * 2 - 2), cy - ry + 1 + r() * (ry * 2 - 1), leaf[1]);
      p.px(cx - 1, cy - ry + 1, fall ? LANTERN : MOSS);
    }
    // Dusty blue berries in little clusters.
    for (const [x, y] of [[4, 10], [6, 12], [10, 11], [12, 13], [8, 7], [13, 10]]) { p.px(x, y, TWILIGHT); p.px(x + 1, y, MIST); p.px(x, y + 1, SHADOW); }
  }, 16, 16, true);
}

export function bakeBarrens(): void {
  BS.flagSpruce = [flagSpruce(311), flagSpruce(312), flagSpruce(313)];
  BS.blueberry = [blueberry(false), blueberry(true)];
  // The depot's departure board: a slate under a little shingled roof, chalked times, two posts.
  BS.board = [art((p) => {
    p.rect(2, 9, 2, 13, RUST); p.rect(12, 9, 2, 13, RUST);
    p.rect(0, 2, 16, 3, CRAN); p.hline(0, 15, 2, RUST);
    p.rect(1, 5, 14, 9, SHADOW); p.rect(2, 6, 12, 7, PINE);
    for (const y of [7, 9, 11]) { p.hline(3, 7, y, FOG); p.hline(9, 12, y, LANTERN); }
    p.px(8, 13, AMBER);
  }, 16, 22)];
  // Josef's surveyor cairn: stacked flat stones, a weathered post and a brass plumb-bob hanging on a line.
  const cairn = (bob: boolean) => art((p) => {
    p.ellipse(8, 20, 7, 2, SHADOW);
    p.rect(2, 16, 12, 4, MIST); p.hline(2, 13, 16, FOG);
    p.rect(3, 12, 10, 4, FOG); p.hline(3, 12, 15, MIST);
    p.rect(4, 8, 8, 4, MIST); p.hline(4, 11, 8, FOG);
    p.rect(7, 0, 2, 9, RUST); p.hline(7, 12, 1, RUST);
    if (bob) { p.vline(12, 2, 5, FOG); p.rect(11, 5, 3, 2, AMBER); p.px(12, 7, LANTERN); }
    p.px(5, 17, MOSS); p.px(11, 13, MOSS);
  }, 16, 22);
  BS.cairn = [cairn(true), cairn(false)];
  // A long spruce alphorn on a trestle, its bell end on the grass.
  BS.alphorn = [art((p) => {
    p.vline(3, 6, 13, RUST); p.vline(10, 6, 13, RUST);
    p.line(1, 5, 12, 9, AMBER); p.line(1, 6, 12, 10, RUST);
    p.ellipse(13, 11, 2.5, 3, AMBER); p.ellipse(13, 11, 1.2, 1.8, CRAN);
    for (const x of [3, 6, 9]) p.px(x, 6 + Math.floor(x / 3), LANTERN);
    p.px(0, 5, SHADOW);
  })];
  // Rounds of cheese on a pine rack.
  BS.cheese = [art((p) => {
    p.rect(1, 2, 2, 13, RUST); p.rect(13, 2, 2, 13, RUST);
    for (const y of [5, 11]) { p.hline(1, 14, y, AMBER); }
    for (const [x, y] of [[4, 2], [9, 2], [5, 8], [10, 8]]) { p.ellipse(x + 1, y + 1, 2.5, 1.8, LANTERN); p.hline(x - 1, x + 3, y + 2, AMBER); }
  })];
  // Souvenirs: the Dolly Sods postcard (framed, on the wall) and the carved Wolpertinger (in the yard).
  BS.postcard = [art((p) => {
    p.rect(1, 3, 14, 11, RUST); p.rect(2, 4, 12, 9, AMBER);
    p.rect(3, 5, 10, 7, MIST); p.rect(3, 9, 10, 3, MOSS);
    p.px(5, 8, FOREST); p.vline(5, 7, 9, PINE); p.px(6, 7, PINE); p.px(10, 8, PINE); p.vline(10, 7, 9, SHADOW); p.px(11, 7, PINE);
    p.px(8, 6, MOON); p.hline(3, 12, 9, FERN);
  })];
  BS.wolpertinger = [art((p) => {
    p.ellipse(8, 19, 6, 1.6, SHADOW);
    p.rect(4, 15, 8, 4, RUST); p.hline(4, 11, 15, AMBER); // the stump base
    p.ellipse(8, 11, 4, 3.2, AMBER); p.ellipse(7, 12, 2.5, 1.5, LANTERN);
    p.ellipse(11, 7, 2.6, 2.4, AMBER); p.px(12, 7, VOID); p.px(13, 8, FOG);
    p.vline(10, 2, 5, LANTERN); p.px(9, 2, LANTERN); p.vline(12, 2, 5, LANTERN); p.px(13, 2, LANTERN);
    p.line(4, 9, 2, 5, RUST); p.line(5, 9, 3, 6, FOREST); p.px(2, 5, FERN);
    p.rect(9, 3, 1, 2, RUST);
  }, 16, 20)];

  const icons: Record<string, Canv> = {
    wild_blueberry: art((p) => { for (const [x, y] of [[5, 7], [9, 6], [7, 10], [11, 10], [4, 11]]) { p.ellipse(x, y, 2.2, 2.2, TWILIGHT); p.px(x - 1, y - 1, MIST); p.px(x, y + 1, SHADOW); } p.line(8, 2, 9, 5, FOREST); p.ellipse(11, 3, 2, 1, MOSS); }),
    sphagnum_peat: art((p) => { p.ellipse(8, 10, 6, 4, RUST); for (let i = 0; i < 14; i++) p.px(3 + (i * 5) % 10, 7 + (i * 3) % 6, i % 2 ? FERN : MOSS); p.px(6, 9, MIST); p.px(10, 12, MIST); }),
    edelweiss_sprig: art((p) => { p.vline(8, 9, 14, MOSS); for (const [dx, dy] of [[0, -3], [3, 0], [0, 3], [-3, 0], [2, -2], [2, 2], [-2, 2], [-2, -2]]) p.px(8 + dx, 6 + dy, FOG); p.ellipse(8, 6, 1.4, 1.4, LANTERN); p.px(6, 12, FERN); p.px(10, 11, FERN); }),
    alpine_gentian: art((p) => { p.vline(8, 8, 14, FOREST); p.ellipse(8, 6, 3, 4, TWILIGHT); p.ellipse(8, 5, 1.5, 2.5, MIST); p.px(5, 11, MOSS); p.px(11, 10, MOSS); }),
    golden_trout: art((p) => { p.ellipse(8, 8, 6, 2.6, AMBER); p.ellipse(7, 7, 4, 1.2, LANTERN); p.hline(4, 11, 9, RUST); p.line(13, 8, 15, 6, AMBER); p.line(13, 8, 15, 10, AMBER); p.px(4, 7, VOID); }),
    alpine_char: art((p) => { p.ellipse(8, 8, 6, 2.6, FOREST); p.ellipse(7, 9, 4, 1.2, RED); for (const x of [5, 8, 11]) p.px(x, 7, LANTERN); p.line(13, 8, 15, 6, FOREST); p.line(13, 8, 15, 10, FOREST); p.px(4, 7, VOID); p.hline(5, 10, 10, FOG); }),
    plumb_bob: art((p) => { p.vline(8, 1, 5, FOG); p.rect(6, 5, 5, 2, AMBER); p.ellipse(8, 9, 3, 3, LANTERN); p.ellipse(8, 9, 2, 2, AMBER); p.line(6, 11, 8, 14, AMBER); p.line(10, 11, 8, 14, RUST); p.px(7, 8, MOON); }),
    field_potato: art((p) => { for (const [x, y] of [[6, 9], [10, 8], [8, 12]]) { p.ellipse(x, y, 3, 2.4, AMBER); p.px(x - 1, y, RUST); p.px(x + 1, y - 1, RUST); } }),
    dried_blueberries: art((p) => { p.rect(4, 4, 8, 10, FOG); p.rect(5, 3, 6, 2, RUST); p.rect(5, 7, 6, 6, MIST); for (const [x, y] of [[6, 8], [9, 9], [7, 11], [10, 11]]) p.px(x, y, TWILIGHT); }),
    rosti_egg: art((p) => { p.ellipse(8, 9, 7, 4, SHADOW); p.ellipse(8, 8, 6, 3.4, AMBER); for (let i = 0; i < 8; i++) p.px(4 + i, 7 + (i % 3), LANTERN); p.ellipse(9, 7, 2.6, 1.8, MOON); p.ellipse(9, 7, 1, 0.8, LANTERN); }),
    blueberry_kuchen: art((p) => { p.ellipse(8, 10, 7, 3.5, RUST); p.ellipse(8, 9, 6, 2.8, AMBER); for (const [x, y] of [[5, 9], [8, 8], [11, 9], [7, 10], [10, 10]]) p.px(x, y, TWILIGHT); for (const [x, y] of [[6, 8], [9, 10], [12, 8]]) p.px(x, y, LANTERN); p.line(8, 9, 14, 6, SHADOW); }),
    // Kit tray icons.
    kit_crampons: art((p) => { p.rect(3, 6, 10, 3, MIST); p.hline(3, 12, 6, FOG); for (const x of [3, 6, 9, 12]) { p.vline(x, 9, 12, FOG); p.px(x, 13, MIST); } p.line(2, 5, 5, 2, RUST); p.line(13, 5, 10, 2, RUST); }),
    kit_cape: art((p) => { p.rect(5, 2, 6, 2, FOREST); p.ellipse(8, 9, 6, 6, FOREST); p.ellipse(8, 9, 4, 5, PINE); p.vline(8, 4, 14, SHADOW); p.px(8, 4, AMBER); p.hline(2, 13, 14, PINE); }),
    kit_alphorn: art((p) => { p.line(1, 3, 11, 11, AMBER); p.line(2, 3, 12, 11, RUST); p.ellipse(13, 12, 2.4, 2.4, AMBER); p.ellipse(13, 12, 1.2, 1.2, CRAN); for (const k of [3, 6, 9]) p.px(k, k + 1, LANTERN); }),
    kit_satchel: art((p) => { p.rect(3, 6, 10, 8, AMBER); p.rect(3, 6, 10, 3, RUST); p.px(8, 8, LANTERN); p.line(4, 6, 8, 2, CRAN); p.line(12, 6, 8, 2, CRAN); p.px(5, 11, MOSS); p.px(6, 12, FERN); p.px(10, 12, VIOLET); }),
    // Homestead decorations (bag icons).
    deco_postcard: BS.postcard[0],
    deco_wolpertinger: art((p) => { p.ellipse(8, 9, 4, 3, AMBER); p.ellipse(11, 5, 2.4, 2.2, AMBER); p.vline(10, 1, 3, LANTERN); p.vline(12, 1, 3, LANTERN); p.line(4, 7, 2, 3, FOREST); p.rect(4, 12, 8, 3, RUST); p.px(12, 5, VOID); }),
    deco_pennants: art((p) => { p.line(0, 4, 15, 4, SHADOW); [RED, FOG, LANTERN, FOREST, TWILIGHT].forEach((c, i) => { const x = 1 + i * 3; p.px(x, 5, c); p.px(x + 1, 5, c); p.px(x, 6, c); p.px(x + 1, 6, c); p.px(x, 7, c); }); p.line(0, 10, 15, 10, SHADOW); [FOREST, RED, FOG].forEach((c, i) => { const x = 3 + i * 4; p.px(x, 11, c); p.px(x + 1, 11, c); p.px(x, 12, c); }); }),
    rail_ticket: art((p) => { p.rect(2, 4, 12, 8, LANTERN); p.rect(2, 4, 12, 2, CRAN); p.vline(10, 6, 11, AMBER); for (const y of [7, 9]) p.hline(3, 8, y, RUST); p.px(12, 8, RED); }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}
