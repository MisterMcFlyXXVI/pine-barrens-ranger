/**
 * Art for Valley Resonance: the four Cryptid Altars (dormant / awake), the marks a
 * Hollow Choir convert wears over their usual sprite (a red glass-bead Mothman pin, a
 * paper lantern at dusk, faintly luminous eyes at night), the Black Shuck & Moth Shrine
 * over the fountain, barn stars and Watcher Lanterns for the cottages, and bag icons.
 * The same marks are applied to the overworld sprite and the dialogue portrait (both
 * go through `choirMarked`), so the two always match. Same 16 colours.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';
import type { Dir } from '../util';

const { VOID, SHADOW, PINE, FOREST, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, VIOLET, MOON } = P;

/** Resonance sprites by name (render.ts picks by altar id and state). */
export const RS: Record<string, Canv[]> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

function icon(draw: (p: Pen) => void): Canv { return art(draw); }

export function bakeChoir(): void {
  // ---- The Wayside Altar: a fieldstone table with a moth scratched in the top ----
  const town = (awake: boolean, f: number) => art((p) => {
    p.rect(2, 7, 12, 4, MIST); p.hline(2, 13, 7, FOG); p.hline(2, 13, 10, TWILIGHT);
    p.rect(3, 11, 3, 4, TWILIGHT); p.rect(10, 11, 3, 4, TWILIGHT); p.hline(3, 12, 14, SHADOW);
    // The moth: wings and body.
    const c = awake ? RED : SHADOW;
    p.px(7, 8, c); p.px(8, 8, c); p.px(6, 9, c); p.px(9, 9, c); p.px(5, 8, c); p.px(10, 8, c);
    p.px(4, 13, MOSS); p.px(12, 13, MOSS); p.px(1, 14, FERN); p.px(14, 14, FERN);
    if (awake) {
      for (const x of [3, 12]) { p.vline(x, 4, 6, MOON); p.px(x, 3 - (f + (x > 6 ? 1 : 0)) % 2, LANTERN); p.px(x, 2 - (f + (x > 6 ? 1 : 0)) % 2, RED); }
      p.px(7, 6, CRAN); p.px(8, 6, CRAN);
    }
  });
  RS.altar_town = [town(false, 0), town(true, 0), town(true, 1)];

  // ---- The Wayside Altar dedicated to Keep the Quiet: white cloth, green sprig, moth in fern ----
  const townQuiet = () => art((p) => {
    p.rect(2, 7, 12, 4, MIST); p.hline(2, 13, 7, FOG); p.hline(2, 13, 10, TWILIGHT);
    p.rect(3, 11, 3, 4, TWILIGHT); p.rect(10, 11, 3, 4, TWILIGHT); p.hline(3, 12, 14, SHADOW);
    const c = FERN;
    p.px(7, 8, c); p.px(8, 8, c); p.px(6, 9, c); p.px(9, 9, c); p.px(5, 8, c); p.px(10, 8, c);
    p.px(4, 13, MOSS); p.px(12, 13, MOSS); p.px(1, 14, FERN); p.px(14, 14, FERN);
    p.hline(4, 11, 6, MOON); p.px(4, 7, FOG); p.px(11, 7, FOG);
    p.px(6, 5, MOSS); p.px(7, 4, FERN); p.px(8, 5, MOSS);
  });
  RS.altar_town_quiet = [townQuiet()];

  // ---- The Spring Altar: a travertine basin, rimmed orange, warm water through it ----
  const glades = (awake: boolean, f: number) => art((p) => {
    p.rect(1, 9, 14, 5, AMBER); p.hline(1, 14, 9, LANTERN); p.hline(2, 13, 13, RUST); p.rect(2, 14, 12, 1, CRAN);
    p.rect(3, 10, 10, 2, awake ? MIST : TWILIGHT); p.hline(4, 11, 10, awake ? FOG : MIST);
    p.px(0, 12, RUST); p.px(15, 11, RUST);
    if (awake) {
      // Steam standing up in a slow, turning figure.
      const o = f ? 1 : 0;
      p.vline(7 + o, 3, 8, MIST); p.vline(8 - o, 2, 7, FOG); p.px(6, 5 + o, MIST); p.px(9, 4 + o, MIST); p.px(7, 1, MOON); p.px(8, 1, MOON);
    }
  }, 16, 16, true);
  RS.altar_glades = [glades(false, 0), glades(true, 0), glades(true, 1)];

  // ---- The Hemlock Altar: a great stump hollowed to a bowl, quartz pressed into the bark ----
  const hemlock = (awake: boolean, f: number) => art((p) => {
    p.rect(1, 6, 14, 9, RUST); p.rect(2, 6, 12, 2, AMBER); p.rect(4, 6, 8, 1, SHADOW);
    for (let x = 2; x < 14; x += 3) p.vline(x, 8, 14, CRAN);
    p.hline(0, 15, 15, SHADOW); p.px(0, 14, RUST); p.px(15, 14, RUST);
    const q = awake ? (f ? VIOLET : MOON) : FOG;
    for (const [x, y] of [[3, 9], [7, 11], [11, 9], [5, 13], [12, 12], [9, 8]]) p.px(x, y, q);
    if (awake) { p.px(7, 4 + f, VIOLET); p.px(9, 3 + (1 - f), MOON); }
  });
  RS.altar_hemlock = [hemlock(false, 0), hemlock(true, 0), hemlock(true, 1)];

  // ---- The Crossroads Altar: a flat stone with four grooves and a radio tube ----
  const cross = (awake: boolean, f: number) => art((p) => {
    p.rect(1, 9, 14, 5, MIST); p.hline(1, 14, 9, FOG); p.hline(1, 14, 13, TWILIGHT); p.hline(2, 13, 14, SHADOW);
    p.hline(3, 12, 11, TWILIGHT); p.vline(8, 10, 12, TWILIGHT);
    // The tube in the north groove.
    p.rect(7, 5, 3, 5, awake ? (f ? LANTERN : AMBER) : SHADOW); p.px(8, 4, awake ? RED : SHADOW); p.hline(7, 9, 9, RUST);
    if (awake) { p.px(6, 6, RED); p.px(10, 7, RED); }
  });
  RS.altar_crossroads = [cross(false, 0), cross(true, 0), cross(true, 1)];

  // ---- The Black Shuck & Moth Shrine, laid over the Founders Fountain (32x40) ----
  const shrine = (f: number) => art((p) => {
    // White-oak moth on a post at the fountain's heart.
    p.rect(15, 6, 2, 14, AMBER); p.vline(15, 6, 19, LANTERN);
    p.rect(9, 3, 6, 6, MOON); p.rect(17, 3, 6, 6, MOON); p.rect(10, 9, 4, 3, FOG); p.rect(18, 9, 4, 3, FOG);
    p.rect(15, 2, 2, 8, FOG); p.px(15, 1, MOON); p.px(16, 1, MOON);
    p.px(11, 5, RED); p.px(20, 5, RED); p.px(12, 5, CRAN); p.px(19, 5, CRAN);
    // Ribbons streaming from the wingtips.
    for (let k = 0; k < 9; k++) { p.px(8 - (k % 2) * (f ? 1 : 0), 9 + k * 2, k % 2 ? VIOLET : MOON); p.px(23 + (k % 2) * (f ? 1 : 0), 9 + k * 2, k % 2 ? MOON : VIOLET); }
    // Candles on the rim.
    for (const x of [3, 28]) { p.vline(x, 30, 33, MOON); p.px(x, 29 - f, LANTERN); }
  }, 32, 40, false);
  RS.shrine = [shrine(0), shrine(1)];

  // ---- Cottage dressing: a seven-pointed barn star and an amber/red Watcher Lantern ----
  RS.barnstar = [art((p) => {
    const cx = 4.5, cy = 4.5;
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2 - Math.PI / 2;
      p.line(cx, cy, cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, k % 2 ? RED : LANTERN);
    }
    p.px(4, 4, CRAN); p.px(5, 5, CRAN);
  }, 10, 10, false)];
  RS.watcher = [0, 1].map((f) => art((p) => {
    p.px(2, 0, SHADOW); p.rect(1, 1, 3, 1, SHADOW); p.rect(0, 2, 5, 5, f ? RED : AMBER); p.rect(1, 3, 3, 3, LANTERN); p.px(2, 4, f ? MOON : LANTERN); p.hline(1, 3, 7, SHADOW);
  }, 5, 8, false));

  // ---- Bag icons ----
  const icons: Record<string, Canv> = {
    lantern_sigil: icon((p) => { p.ellipse(8, 8, 5, 5, AMBER); p.ellipse(8, 8, 3, 3, SHADOW); p.rect(7, 5, 2, 6, MOON); p.px(7, 4, FERN); p.px(8, 4, FERN); p.px(5, 8, RUST); p.px(11, 8, RUST); }),
    unburdened_lantern: icon((p) => { p.hline(6, 9, 2, SHADOW); p.px(7, 1, AMBER); p.rect(4, 3, 8, 10, AMBER); p.rect(5, 4, 6, 8, LANTERN); p.rect(7, 6, 2, 4, FOG); p.px(5, 13, RUST); p.px(10, 13, RUST); p.vline(3, 5, 10, MOON); }),
    exclusivity_ledger: icon((p) => { p.rect(3, 2, 10, 12, MOON); p.rect(3, 2, 10, 2, TWILIGHT); for (let y = 6; y < 13; y += 2) p.hline(4, 11, y, MIST); p.hline(8, 12, 12, CRAN); p.px(12, 13, RED); }),
    tabloid_print: icon((p) => { p.rect(2, 3, 12, 10, FOG); p.rect(3, 4, 10, 7, SHADOW); p.ellipse(8, 7, 2, 2, VOID); p.px(7, 7, RED); p.px(9, 7, RED); p.hline(3, 12, 12, RED); }),
    collector_case: icon((p) => { p.rect(2, 5, 12, 8, CRAN); p.hline(2, 13, 5, RED); p.rect(6, 3, 4, 2, SHADOW); p.rect(7, 8, 2, 2, LANTERN); p.hline(2, 13, 12, SHADOW); }),
    signal_booster: icon((p) => { p.rect(4, 7, 8, 7, TWILIGHT); p.hline(4, 11, 7, MIST); p.vline(8, 1, 6, MIST); p.px(8, 1, RED); p.px(6, 3, MIST); p.px(10, 3, MIST); p.px(6, 10, FERN); p.px(9, 10, RED); }),
    quiet_stone: icon((p) => { p.ellipse(8, 9, 5, 4, MIST); p.ellipse(7, 8, 3, 2, FOG); p.px(6, 7, MOON); p.px(9, 10, TWILIGHT); p.px(10, 6, FERN); p.px(11, 5, MOSS); }),
  };
  for (const [k, v] of Object.entries(icons)) ICON[k] = v;
}

/** Which marks a convert shows right now. */
export interface ChoirMarks { pin: boolean; lantern: boolean; eyes: boolean }

const marked = new WeakMap<Canv, Map<string, Canv>>();

/** A person's sprite with the Choir's marks added (cached per sprite + marks). */
export function choirMarked(base: Canv, dir: Dir, m: ChoirMarks): Canv {
  if (!m.pin && !m.lantern && !m.eyes) return base;
  const key = `${dir}|${+m.pin}${+m.lantern}${+m.eyes}`;
  let per = marked.get(base);
  if (!per) { per = new Map(); marked.set(base, per); }
  const hit = per.get(key);
  if (hit) return hit;
  const { c, g } = makeCanvas(base.width, base.height);
  g.drawImage(base, 0, 0);
  const p = new Pen(g);
  const mirror = (x: number) => (dir === 'right' ? 23 - x : x);
  if (m.pin && dir !== 'up') {
    // A red glass-bead Mothman pin, over the heart.
    const x = dir === 'down' ? 14 : mirror(10);
    p.px(x, 13, RED); p.px(x + (dir === 'right' ? -1 : 1), 13, CRAN); p.px(x, 12, MOON);
  }
  if (m.lantern && dir !== 'up') {
    // A paper lantern hanging from the near hand.
    const x = dir === 'down' ? 18 : mirror(4);
    p.px(x + 1, 16, SHADOW); p.rect(x, 17, 3, 4, RED); p.px(x + 1, 18, LANTERN); p.px(x + 1, 19, LANTERN); p.hline(x, x + 2, 21, CRAN);
  }
  if (m.eyes && dir === 'down') {
    // Faintly luminous eyes.
    p.px(10, 7, FERN); p.px(13, 7, FERN);
  }
  per.set(key, c);
  return c;
}

/** Ambient silhouettes that lounge round the square once the town is awake. */
export const LOUNGERS: ReadonlyArray<{ id: string; x: number; y: number; alpha: number }> = [
  { id: 'jackalope', x: 33, y: 31, alpha: 0.9 },
  { id: 'nightcrawler', x: 43, y: 26, alpha: 0.75 },
  { id: 'wisp', x: 35, y: 25, alpha: 0.85 },
  { id: 'mothman', x: 44, y: 31, alpha: 0.7 },
  { id: 'flatwoods', x: 31, y: 27, alpha: 0.55 },
];

/** Pine and forest greens for the violet-green lamps. */
export const AWAKE_LAMP = [FERN, VIOLET, MOSS, FOREST, PINE, MIST] as const;
