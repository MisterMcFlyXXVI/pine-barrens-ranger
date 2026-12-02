/**
 * Art for the valley's Easter eggs (data/secrets.ts): the trackman's chest at the
 * end of the line, the tower's generator shed, a waxed oilskin bundle, the great
 * hollow stump, a loose stone in a wall, a tin box in the roots, a patch of
 * turned earth, a surveyor's satchel and the sawmill's old boiler; plus bag icons
 * for the letters and keepsakes. Same 16 colours.
 */
import { makeCanvas, Pen, outline, Canv } from './canvas';
import { P } from './palette';
import { ICON } from './sprites';

const { VOID, SHADOW, MOSS, FERN, FOG, LANTERN, AMBER, RUST, CRAN, RED, TWILIGHT, MIST, MOON } = P;

/** Secret object sprites, keyed by name (see render.ts). */
export const SS: Record<string, Canv> = {};

function art(draw: (p: Pen) => void, w = 16, h = 16, line = true): Canv {
  const { c, g } = makeCanvas(w, h);
  draw(new Pen(g));
  return line ? outline(c) : c;
}

export function bakeSecrets(): void {
  // A rusted buffer stop across the rails with a padlocked trackman's chest beside it.
  SS.chest = art((p) => {
    p.rect(1, 4, 14, 3, RUST); p.hline(1, 14, 4, AMBER); p.rect(2, 7, 2, 6, CRAN); p.rect(12, 7, 2, 6, CRAN);
    p.rect(4, 9, 8, 6, SHADOW); p.rect(5, 10, 6, 4, RUST); p.hline(5, 10, 10, AMBER); p.px(8, 12, LANTERN); p.px(8, 13, VOID);
    p.px(3, 5, RED); p.px(12, 5, RED);
  });
  // A corrugated tin generator shed with a vent and a warning plate.
  SS.shed = art((p) => {
    p.rect(1, 6, 14, 18, MIST); for (let x = 2; x < 15; x += 2) p.vline(x, 7, 23, TWILIGHT);
    p.rect(0, 4, 16, 3, SHADOW); p.hline(0, 15, 4, MIST);
    p.rect(4, 13, 6, 10, SHADOW); p.rect(5, 14, 4, 9, TWILIGHT); p.px(8, 18, LANTERN);
    p.rect(11, 9, 3, 3, VOID); p.hline(11, 13, 10, MIST);
    p.rect(11, 14, 3, 2, AMBER); p.px(12, 14, RED);
  }, 16, 24);
  // An oilskin bundle tied with twine, on a tuft of marsh grass.
  SS.bundle = art((p) => {
    for (const x of [2, 4, 12, 14]) { p.vline(x, 9, 14, MOSS); p.px(x, 8, FERN); }
    p.ellipse(8, 11, 6, 3.5, AMBER); p.ellipse(8, 10, 4.5, 2, LANTERN); p.vline(8, 8, 14, RUST); p.hline(3, 13, 11, RUST);
    p.px(5, 12, CRAN); p.px(11, 9, FOG);
  });
  // The great hollow stump, furred with moss, with a dark heart.
  SS.stump = art((p) => {
    p.rect(1, 6, 14, 10, RUST); for (const x of [3, 7, 11]) p.vline(x, 7, 15, CRAN);
    p.ellipse(8, 6, 7, 3, AMBER); p.ellipse(8, 6, 4.5, 2, SHADOW); p.ellipse(8, 6, 2.5, 1, VOID);
    for (let x = 1; x < 15; x++) if (x % 3) p.px(x, 4 + (x % 2), MOSS);
    p.hline(1, 4, 9, MOSS); p.hline(11, 14, 11, MOSS); p.px(2, 10, FERN); p.px(13, 12, FERN);
    p.hline(0, 2, 15, CRAN); p.hline(13, 15, 15, CRAN);
  });
  // A dry-stone wall with one stone pushed back: a dark little gap.
  SS.niche = art((p) => {
    p.rect(0, 2, 16, 14, MIST);
    for (const [x, y, w] of [[0, 2, 6], [6, 2, 5], [11, 2, 5], [0, 7, 4], [12, 7, 4], [0, 12, 7], [7, 12, 9]]) { p.rect(x, y, w - 1, 4, FOG); p.hline(x, x + w - 2, y + 3, TWILIGHT); }
    p.rect(4, 7, 8, 5, SHADOW); p.rect(5, 8, 6, 3, VOID); p.px(9, 9, RED); p.px(6, 10, LANTERN);
    p.px(2, 2, MOSS); p.px(14, 13, MOSS);
  }, 16, 16, false);
  // A rusted tin box wedged under a root.
  SS.tinbox = art((p) => {
    p.line(0, 6, 15, 9, RUST); p.line(0, 7, 15, 10, CRAN);
    p.rect(4, 9, 8, 5, TWILIGHT); p.hline(4, 11, 9, MIST); p.px(10, 11, RUST); p.px(5, 13, RUST);
    p.px(1, 12, MOSS); p.px(14, 13, MOSS); p.px(13, 12, FERN);
  });
  // Turned earth: a low mound with a few pebbles and a root end.
  SS.earth = art((p) => {
    p.ellipse(8, 11, 6, 3, CRAN); p.ellipse(8, 10, 4.5, 2, RUST);
    p.px(5, 10, AMBER); p.px(10, 9, AMBER); p.px(8, 12, MIST); p.px(12, 11, FOG); p.line(2, 8, 4, 10, AMBER);
  }, 16, 16, false);
  // A canvas surveyor's satchel with a brass buckle and a rolled chart.
  SS.satchel = art((p) => {
    p.rect(3, 7, 10, 7, AMBER); p.rect(3, 7, 10, 3, RUST); p.px(8, 9, LANTERN); p.px(8, 10, SHADOW);
    p.line(4, 7, 8, 2, CRAN); p.line(12, 7, 8, 2, CRAN);
    p.rect(11, 4, 3, 9, FOG); p.hline(11, 13, 4, MOON); p.px(12, 8, RED);
  });
  // The sawmill's donkey boiler: a riveted drum, a stack and a brass whistle.
  SS.boiler = art((p) => {
    p.rect(1, 10, 14, 13, SHADOW); p.rect(2, 11, 12, 11, RUST); for (const y of [13, 17, 21]) p.hline(2, 13, y, CRAN);
    for (const x of [3, 7, 11]) for (const y of [12, 16, 20]) p.px(x, y, AMBER);
    p.rect(4, 15, 5, 5, VOID); p.rect(5, 16, 3, 3, CRAN);
    p.rect(10, 2, 3, 9, SHADOW); p.vline(11, 2, 9, TWILIGHT);
    p.rect(13, 6, 2, 3, AMBER); p.px(14, 5, LANTERN); p.vline(13, 9, 10, AMBER);
  }, 16, 24);

  // Bag icons: letters, ledgers, notes and the pet's buried treasures.
  const icons: Record<string, Canv> = {
    armistice_postcard: art((p) => { p.rect(2, 4, 12, 9, FOG); p.rect(10, 5, 3, 3, RED); p.px(11, 6, TWILIGHT); for (const y of [6, 8, 10]) p.hline(3, 8, y, MIST); p.vline(9, 5, 12, MIST); }),
    moonshine_ledger: art((p) => { p.rect(3, 2, 10, 12, CRAN); p.rect(4, 3, 8, 10, RUST); p.hline(5, 10, 5, AMBER); p.px(7, 8, LANTERN); p.px(9, 8, LANTERN); p.px(8, 9, LANTERN); }),
    survey_notes: art((p) => { p.rect(3, 3, 10, 11, LANTERN); p.rect(3, 3, 10, 2, RUST); for (let y = 6; y < 13; y += 2) p.hline(4, 11, y, AMBER); p.line(5, 12, 10, 7, SHADOW); }),
    rail_letters: art((p) => { p.rect(2, 5, 12, 8, FOG); p.rect(3, 4, 12, 8, MOON); p.line(3, 4, 9, 8, MIST); p.line(14, 4, 9, 8, MIST); p.vline(8, 4, 12, RED); p.hline(3, 14, 8, RED); }),
    rubber_ball: art((p) => { p.ellipse(8, 9, 5, 5, RED); p.hline(3, 13, 9, LANTERN); p.px(6, 6, FOG); }),
    brass_button: art((p) => { p.ellipse(8, 8, 5, 5, AMBER); p.ellipse(8, 8, 3, 3, LANTERN); p.px(7, 7, RUST); p.px(9, 7, RUST); p.px(8, 9, RUST); }),
    // A 35 mm film canister with its leader pulled out.
    film_roll: art((p) => { p.rect(3, 4, 7, 9, AMBER); p.rect(3, 4, 7, 2, SHADOW); p.rect(3, 11, 7, 2, SHADOW); p.hline(4, 8, 7, LANTERN); p.rect(5, 2, 3, 2, MIST); p.rect(10, 6, 4, 5, SHADOW); p.hline(10, 13, 7, RUST); p.px(11, 9, FOG); p.px(13, 9, FOG); }),
    // A coil of braided rope with a steel carabiner.
    climbing_rope: art((p) => { p.ellipse(7, 9, 5.5, 4.5, AMBER); p.ellipse(7, 9, 3.5, 2.5, RUST); p.ellipse(7, 9, 2, 1.2, SHADOW); for (const [x, y] of [[3, 7], [6, 5], [10, 6], [11, 10], [5, 12]]) p.px(x, y, LANTERN); p.ellipse(13, 4, 2, 2.5, MIST); p.px(13, 4, SHADOW); }),
    // A folded order of service with a little steeple printed on the front.
    order_of_service: art((p) => { p.rect(3, 3, 10, 11, FOG); p.vline(8, 3, 13, MIST); p.vline(10, 5, 8, TWILIGHT); p.px(9, 6, TWILIGHT); p.px(11, 6, TWILIGHT); p.rect(9, 8, 3, 2, TWILIGHT); for (const y of [10, 12]) p.hline(4, 7, y, MIST); }),
    soup_bone: art((p) => { p.rect(5, 7, 7, 3, FOG); for (const x of [3, 12]) { p.ellipse(x + 1, 7, 2, 1.6, FOG); p.ellipse(x + 1, 10, 2, 1.6, FOG); } p.hline(5, 11, 9, MIST); }),
  };
  for (const [id, c] of Object.entries(icons)) ICON[id] = c;
}
