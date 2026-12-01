/**
 * Batch 4 of the upgraded cryptid art: the small folk and spirits.
 *
 * Fresno Nightcrawler, Squonk, Albatwitch, Pukwudgie, Dover Demon,
 * Hopkinsville Goblin, Will-o'-the-Wisp.
 *
 * Silhouette first: two walking legs, a sagging pig, a hunched ape with
 * an apple, a quilled knee-high spirit, a huge-headed spindly biped,
 * a small figure with enormous ears, and a floating flame.
 */
import { Pen } from './canvas';
import { P } from './palette';
import { Ramp, Ramps } from './cryptidPaint';
import type { CreatureArt } from './cryptidArt';

const PALE_BODY: Ramp = { dark: P.TWILIGHT, mid: P.MOON, light: P.FOG, line: P.VIOLET };
const PALE_WARM: Ramp = { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.TWILIGHT };
const PALE_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BODY: Ramp = { dark: P.VOID, mid: P.TWILIGHT, light: P.MIST, line: P.VOID };
const STORM_WARM: Ramp = { dark: P.TWILIGHT, mid: P.MIST, light: P.LANTERN, line: P.TWILIGHT };
const STORM_BONE: Ramp = { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE };

/* ---------------------------------------------------------------- */
/* Fresno Nightcrawler: two long pale legs, no arms.                 */
/* ---------------------------------------------------------------- */

const FRESNO_RAMPS: Ramps = {
  legs: { dark: P.VIOLET, mid: P.FOG, light: P.LANTERN, line: P.VIOLET },
  fold: { dark: P.VIOLET, mid: P.MOON, light: P.FOG, line: P.VIOLET },
};

const fresno: CreatureArt = {
  frames: 4,
  seed: 293,
  textures: {},
  ramps: FRESNO_RAMPS,
  albino: { ...FRESNO_RAMPS, legs: PALE_BONE, fold: PALE_WARM },
  static: { ...FRESNO_RAMPS, legs: STORM_BONE, fold: STORM_WARM },
  draw(p, f) {
    const step = f === 1 ? 1 : f === 3 ? -1 : 0;
    const liftL = f === 1 ? -0.8 : 0;
    const liftR = f === 3 ? -0.8 : 0;
    // Loose white trousers: wide thighs tapering to the hems.
    p.use('legs');
    p.thick(10.4, 10.0, 9.7, 14.6, 1.7);
    p.thick(9.7, 14.6, 8.9 + step * 0.6, 21.4 + liftL, 1.05);
    p.thick(13.6, 10.0, 14.3, 14.6, 1.7);
    p.thick(14.3, 14.6, 15.1 - step * 0.6, 21.4 + liftR, 1.05);
    p.ellipse(8.9 + step * 0.6, 21.8 + liftL, 1.1, 0.5);
    p.ellipse(15.1 - step * 0.6, 21.8 + liftR, 1.1, 0.5);
    // Wide waistband and a small head with no neck.
    p.organic(12 + step * 0.2, 9.4, 3.2, 2.0, 3, 0.05);
    p.ellipse(12 + step * 0.2, 6.9, 1.9, 1.5);
  },
  details(g, f) {
    const p = new Pen(g);
    const step = f === 1 ? 1 : f === 3 ? -1 : 0;
    const liftL = f === 1 ? -0.8 : 0;
    const liftR = f === 3 ? -0.8 : 0;
    // Waistband, crotch and knee creases.
    p.hline(9.0 + step * 0.2, 15.0 + step * 0.2, 8.8, P.VIOLET);
    p.px(12 + step * 0.2, 11.6, P.VIOLET);
    p.px(9.6, 13.4, P.VIOLET);
    p.px(14.4, 13.4, P.VIOLET);
    p.px(9.4, 15.0, P.VIOLET);
    p.px(14.6, 15.0, P.VIOLET);
    // Cloth folds down each trouser leg.
    p.px(9.6, 11.6, P.MIST);
    p.px(14.4, 11.6, P.MIST);
    p.px(9.2 + step * 0.6, 18.0 + liftL * 0.5, P.MIST);
    p.px(14.8 - step * 0.6, 18.0 + liftR * 0.5, P.MIST);
    p.px(8.6 + step * 0.6, 20.4 + liftL, P.VIOLET);
    p.px(15.4 - step * 0.6, 20.4 + liftR, P.VIOLET);
    // A crease under the head; no face.
    p.px(11.4 + step * 0.2, 8.2, P.VIOLET);
    p.px(12.6 + step * 0.2, 8.2, P.VIOLET);
    // A soft highlight on the head.
    p.px(11.8 + step * 0.2, 6.2, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Squonk: a sagging, weeping pig.                                   */
/* ---------------------------------------------------------------- */

const SQUONK_RAMPS: Ramps = {
  hide: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  belly: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  tear: { dark: P.TWILIGHT, mid: P.MIST, light: P.FOG, line: P.TWILIGHT },
};

const squonk: CreatureArt = {
  frames: 4,
  seed: 307,
  textures: {},
  ramps: SQUONK_RAMPS,
  albino: { ...SQUONK_RAMPS, hide: PALE_BODY, belly: PALE_WARM, tear: PALE_BONE },
  static: { ...SQUONK_RAMPS, hide: STORM_BODY, belly: STORM_WARM, tear: STORM_BONE },
  draw(p, f) {
    const tremble = f === 1 ? 0.5 : f === 2 ? -0.5 : 0;
    // Short legs.
    p.use('hide');
    p.thick(8.4, 16.0, 8.0, 20.6, 1.2);
    p.thick(11.2, 16.4, 11.0, 20.8, 1.1);
    p.thick(14.6, 16.0, 14.8, 20.6, 1.2);
    p.thick(17.2, 15.6, 17.4, 20.4, 1.1);
    // Sagging body and belly.
    p.organic(11.6, 14.2, 5.4, 3.4, 3, 0.08);
    p.use('belly');
    p.organic(11.8, 15.4, 4.4, 1.9, 7, 0.1);
    // Big drooping head and long snout.
    p.use('hide');
    p.organic(16.4, 11.4 + tremble, 3.6, 3.2, 7, 0.06);
    p.ellipse(19.2, 13.2 + tremble, 2.2, 1.3);
    // Floppy ears.
    p.poly([[13.2, 8.6], [12.4, 11.4], [14.8, 10.0]]);
    p.poly([[17.0, 8.2], [16.4, 11.0], [18.4, 9.6]]);
    // Curly tail.
    p.thick(6.2, 13.2, 5.0, 12.2, 0.4);
    p.thick(5.0, 12.2, 4.6, 13.4, 0.35);
  },
  details(g, f) {
    const p = new Pen(g);
    const drop = f === 1 ? 1 : f === 2 ? 2 : 0;
    // Heavy, sad eyes.
    p.hline(14.4, 16.0, 10.2, P.VOID);
    p.px(14.8, 10.6, P.LANTERN);
    p.px(15.6, 10.6, P.LANTERN);
    p.px(14.8, 11.0, P.RED);
    p.hline(16.8, 18.2, 10.0, P.VOID);
    p.px(17.2, 10.4, P.LANTERN);
    p.px(17.2, 10.8, P.RED);
    // Wrinkles and a wet snout.
    p.hline(15.0, 18.2, 12.4, P.CRAN);
    p.hline(16.0, 19.4, 14.2, P.CRAN);
    p.px(20.4, 12.8, P.LANTERN);
    p.px(20.6, 13.4, P.CRAN);
    p.px(18.0, 14.0, P.CRAN);
    // Tears at the corners, falling.
    p.px(14.2, 11.6, P.MIST);
    p.px(14.0, 12.4 + drop * 0.6, P.TWILIGHT);
    p.px(18.4, 11.4, P.MIST);
    p.px(18.6, 12.2 + drop * 0.6, P.TWILIGHT);
    p.px(18.6, 13.2 + drop, P.FOG);
    // A small puddle.
    p.px(10.4, 21.4, P.MIST);
    p.px(11.2, 21.6, P.TWILIGHT);
    p.px(12.0, 21.4, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* Albatwitch: a hunched orchard ape with an apple.                  */
/* ---------------------------------------------------------------- */

const ALBATWITCH_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.PINE, light: P.FOREST, line: P.VOID },
  face: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  apple: { dark: P.CRAN, mid: P.RED, light: P.AMBER, line: P.VOID },
  leaf: { dark: P.PINE, mid: P.MOSS, light: P.FERN, line: P.PINE },
};

const albatwitch: CreatureArt = {
  frames: 4,
  seed: 311,
  textures: {},
  ramps: ALBATWITCH_RAMPS,
  albino: { ...ALBATWITCH_RAMPS, fur: PALE_BODY, face: PALE_WARM, apple: PALE_WARM, leaf: PALE_BONE },
  static: { ...ALBATWITCH_RAMPS, fur: STORM_BODY, face: STORM_WARM, apple: STORM_WARM, leaf: STORM_BONE },
  draw(p, f) {
    const toss = f === 1 ? -1.2 : f === 2 ? 0.4 : 0;
    // Short bent legs and feet.
    p.use('fur');
    p.thick(10.4, 16.4, 9.4, 20.4, 1.1);
    p.thick(13.6, 16.4, 14.0, 20.4, 1.1);
    p.ellipse(9.2, 20.8, 1.3, 0.6);
    p.ellipse(14.2, 20.8, 1.3, 0.6);
    // Hunched torso.
    p.organic(12, 13.8, 3.4, 3.2, 3, 0.08);
    // Big forward head, lit face patch and muzzle.
    p.ellipse(14.6, 9.6, 3.3, 2.9);
    p.use('face');
    p.ellipse(15.2, 10.2, 2.0, 1.7);
    p.use('fur');
    p.ellipse(17.4, 10.8, 1.8, 1.2);
    p.poly([[12.0, 8.0], [11.4, 6.0], [13.0, 7.6]]);
    p.poly([[15.8, 7.6], [17.2, 6.0], [17.6, 8.4]]);
    // Long arms; the right one is raised to juggle.
    p.thick(9.8, 12.4, 7.6, 15.8, 0.9);
    p.thick(7.6, 15.8, 8.4, 18.8, 0.8);
    p.thick(14.2, 13.2, 16.8, 11.0, 0.9);
    p.thick(16.8, 11.0, 17.6, 8.0 + toss * 0.4, 0.8);
    // The apple, tossed above the hand.
    p.use('apple');
    p.organic(18.6, 6.0 + toss, 2.2, 2.0, 11, 0.06);
    p.use('leaf');
    p.px(19.4, 4.2 + toss);
    p.px(19.8, 3.8 + toss);
  },
  details(g, f) {
    const p = new Pen(g);
    const toss = f === 1 ? -1.2 : f === 2 ? 0.4 : 0;
    // Eyes in the dark face.
    p.px(13.2, 9.0, P.LANTERN);
    p.px(13.2, 9.5, P.RED);
    p.px(15.4, 9.2, P.LANTERN);
    p.px(15.4, 9.7, P.RED);
    p.hline(13.4, 16.0, 11.4, P.VOID);
    // Apple highlight, stem and a leaf.
    p.px(19.2, 5.2 + toss, P.LANTERN);
    p.px(18.2, 5.2 + toss, P.CRAN);
    p.px(19.2, 3.8 + toss, P.PINE);
    p.px(20.2, 4.2 + toss, P.MOSS);
    // Juggling arc.
    p.px(17.8, 5.4 + toss, P.MIST);
    p.px(19.6, 7.0 + toss, P.MIST);
    p.px(20.4, 8.4 + toss, P.MIST);
    // Fur highlights.
    p.px(9.0, 12.4, P.FOREST);
    p.px(12.0, 14.6, P.FOREST);
    p.px(15.2, 15.2, P.FOREST);
    p.px(7.8, 17.6, P.PINE);
  },
};

/* ---------------------------------------------------------------- */
/* Pukwudgie: a knee-high spirit in a mantle of quills.              */
/* ---------------------------------------------------------------- */

const PUK_RAMPS: Ramps = {
  skin: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  tunic: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  quill: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.VIOLET },
};

const pukwudgie: CreatureArt = {
  frames: 4,
  seed: 313,
  textures: {},
  ramps: PUK_RAMPS,
  albino: { ...PUK_RAMPS, skin: PALE_BODY, tunic: PALE_WARM, quill: PALE_BONE },
  static: { ...PUK_RAMPS, skin: STORM_BODY, tunic: STORM_WARM, quill: STORM_BONE },
  draw(p, f) {
    const bristle = f === 1 ? 0.8 : 0;
    // The quill mantle, behind the body.
    p.use('quill');
    p.poly([[8.4, 11.0], [4.6, 7.0 - bristle], [7.0, 11.6]]);
    p.poly([[9.2, 10.2], [6.2, 5.4 - bristle], [8.2, 10.8]]);
    p.poly([[15.6, 11.0], [19.4, 7.0 - bristle], [17.0, 11.6]]);
    p.poly([[14.8, 10.2], [17.8, 5.4 - bristle], [15.8, 10.8]]);
    p.poly([[11.4, 10.4], [12.0, 4.6 - bristle], [12.8, 10.2]]);
    // Legs and feet.
    p.use('skin');
    p.thick(10.8, 16.0, 10.2, 20.8, 1.0);
    p.thick(13.2, 16.0, 13.8, 20.8, 1.0);
    p.ellipse(10.0, 21.2, 1.1, 0.5);
    p.ellipse(14.0, 21.2, 1.1, 0.5);
    // Tunic and arms.
    p.use('tunic');
    p.organic(12, 13.6, 2.8, 3.2, 3, 0.06);
    p.use('skin');
    p.thick(9.4, 11.6, 8.2, 15.2, 0.8);
    p.thick(14.6, 11.6, 15.8, 15.2, 0.8);
    // Big head and pointed ears.
    p.organic(12, 8.2, 2.8, 2.6, 7, 0.06);
    p.poly([[9.6, 7.2], [7.4, 5.4], [9.2, 8.8]]);
    p.poly([[14.4, 7.2], [16.6, 5.4], [14.8, 8.8]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const bristle = f === 1 ? 1 : 0;
    // Bright eyes and a small mouth.
    p.rect(10.6, 7.8, 2, 2, P.LANTERN);
    p.rect(12.6, 7.8, 2, 2, P.LANTERN);
    p.px(10.6, 7.8, P.RED);
    p.px(12.6, 7.8, P.RED);
    p.px(11.8, 9.6, P.VOID);
    p.px(12.4, 9.6, P.VOID);
    // Quill tips.
    p.px(4.4, 6.8 - bristle, P.LANTERN);
    p.px(6.0, 5.2 - bristle, P.FOG);
    p.px(19.6, 6.8 - bristle, P.LANTERN);
    p.px(18.0, 5.2 - bristle, P.FOG);
    p.px(12.0, 4.4 - bristle, P.LANTERN);
    // Tunic belt and ear insides.
    p.hline(10.0, 14.0, 14.4, P.PINE);
    p.px(8.6, 7.4, P.CRAN);
    p.px(15.4, 7.4, P.CRAN);
  },
};

/* ---------------------------------------------------------------- */
/* Dover Demon: a spindly biped under an oversized head.             */
/* ---------------------------------------------------------------- */

const DOVER_RAMPS: Ramps = {
  skin: { dark: P.CRAN, mid: P.AMBER, light: P.LANTERN, line: P.VOID },
  belly: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
};

const doverDemon: CreatureArt = {
  frames: 4,
  seed: 317,
  textures: {},
  ramps: DOVER_RAMPS,
  albino: { ...DOVER_RAMPS, skin: PALE_BODY, belly: PALE_WARM },
  static: { ...DOVER_RAMPS, skin: STORM_BODY, belly: STORM_WARM },
  draw(p, f) {
    const tilt = f === 1 ? 0.8 : f === 2 ? -0.6 : 0;
    // Thin bent legs and long toes.
    p.use('skin');
    p.thick(10.6, 16.8, 9.2, 20.8, 1.0);
    p.thick(13.4, 16.8, 14.8, 20.8, 1.0);
    // Thin torso and a pale belly.
    p.organic(12, 14.2, 2.2, 3.4, 3, 0.06);
    p.use('belly');
    p.ellipse(12, 14.6, 1.2, 2.0);
    // Long thin arms.
    p.use('skin');
    p.thick(10.0, 11.6, 7.4, 15.4, 0.8);
    p.thick(7.4, 15.4, 6.8, 18.6, 0.7);
    p.thick(14.0, 11.6, 16.6, 15.4, 0.8);
    p.thick(16.6, 15.4, 17.2, 18.6, 0.7);
    // The enormous head, wider at the crown.
    p.use('skin');
    p.organic(12 + tilt * 0.4, 6.8, 4.4, 3.6, 7, 0.05);
  },
  details(g, f) {
    const p = new Pen(g);
    const tilt = f === 1 ? 0.8 : f === 2 ? -0.6 : 0;
    // Huge red eyes with lantern glints.
    p.ellipse(9.4 + tilt * 0.4, 6.0, 1.9, 1.6, P.RED);
    p.ellipse(14.6 + tilt * 0.4, 6.0, 1.9, 1.6, P.RED);
    p.px(8.8 + tilt * 0.4, 5.6, P.LANTERN);
    p.px(14.0 + tilt * 0.4, 5.6, P.LANTERN);
    p.px(10.0 + tilt * 0.4, 6.4, P.CRAN);
    p.px(15.2 + tilt * 0.4, 6.4, P.CRAN);
    // A small mouth.
    p.hline(11.2 + tilt * 0.4, 12.8 + tilt * 0.4, 9.4, P.CRAN);
    // Long fingers and toes.
    p.px(6.2, 19.2, P.AMBER);
    p.px(6.8, 19.4, P.AMBER);
    p.px(7.4, 19.2, P.AMBER);
    p.px(16.6, 19.4, P.AMBER);
    p.px(17.2, 19.2, P.AMBER);
    p.px(17.8, 19.4, P.AMBER);
    p.px(8.4, 21.2, P.AMBER);
    p.px(9.0, 21.4, P.AMBER);
    p.px(15.0, 21.4, P.AMBER);
    p.px(15.6, 21.2, P.AMBER);
    // Head highlight.
    p.px(10.4 + tilt * 0.4, 4.2, P.AMBER);
    p.px(13.4 + tilt * 0.4, 4.0, P.AMBER);
  },
};

/* ---------------------------------------------------------------- */
/* Hopkinsville Goblin: a small figure with enormous pointed ears.   */
/* ---------------------------------------------------------------- */

const HOP_RAMPS: Ramps = {
  metal: { dark: P.FOREST, mid: P.MOSS, light: P.FOG, line: P.PINE },
  ear: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  sheen: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT },
};

const hopkinsville: CreatureArt = {
  frames: 4,
  seed: 331,
  textures: {},
  ramps: HOP_RAMPS,
  albino: { ...HOP_RAMPS, metal: PALE_BODY, ear: PALE_BONE, sheen: PALE_BONE },
  static: { ...HOP_RAMPS, metal: STORM_BODY, ear: STORM_BONE, sheen: STORM_BONE },
  draw(p, f) {
    const hover = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Dangling legs.
    p.use('metal');
    p.thick(10.8, 16.2 + hover, 10.2, 19.4 + hover, 0.8);
    p.thick(13.2, 16.2 + hover, 13.8, 19.4 + hover, 0.8);
    // Small body and thin arms.
    p.organic(12, 14.0 + hover, 2.4, 3.0, 3, 0.06);
    p.thick(9.6, 12.0 + hover, 8.4, 15.6 + hover, 0.7);
    p.thick(14.4, 12.0 + hover, 15.6, 15.6 + hover, 0.7);
    // Head and enormous pointed ears.
    p.ellipse(12, 8.4 + hover, 2.6, 2.2);
    p.use('ear');
    p.poly([[10.0, 7.4 + hover], [4.6, 3.0 + hover], [8.2, 8.6 + hover]]);
    p.poly([[14.0, 7.4 + hover], [19.4, 3.0 + hover], [15.8, 8.6 + hover]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const hover = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Big glowing eyes.
    p.rect(10.6, 7.6 + hover, 2, 2, P.LANTERN);
    p.rect(12.6, 7.6 + hover, 2, 2, P.LANTERN);
    p.px(11.4, 7.6 + hover, P.RED);
    p.px(13.4, 7.6 + hover, P.RED);
    p.px(11.4, 8.2 + hover, P.AMBER);
    p.px(13.4, 8.2 + hover, P.AMBER);
    // Tiny mouth.
    p.hline(11.6, 12.6, 9.6 + hover, P.PINE);
    // Ear membranes.
    p.px(7.4, 6.2 + hover, P.FERN);
    p.px(6.2, 5.4 + hover, P.MOSS);
    p.px(16.6, 6.2 + hover, P.FERN);
    p.px(17.8, 5.4 + hover, P.MOSS);
    // Metallic sheen and hovering glow.
    p.px(9.8, 13.2 + hover, P.FOG);
    p.px(14.0, 14.4 + hover, P.MIST);
    p.px(11.0, 20.2 + hover, P.MIST);
    p.px(12.2, 20.4 + hover, P.MIST);
    p.px(13.4, 20.2 + hover, P.MIST);
    p.px(9.0, 16.4 + hover, P.FERN);
  },
};

/* ---------------------------------------------------------------- */
/* Will-o'-the-Wisp: a floating flame over a figure-eight trail.     */
/* ---------------------------------------------------------------- */

const WISP_RAMPS: Ramps = {
  flame: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.TWILIGHT },
  core: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.MOON },
  trail: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.TWILIGHT },
};

const wisp: CreatureArt = {
  frames: 4,
  seed: 337,
  textures: {},
  ramps: WISP_RAMPS,
  albino: { ...WISP_RAMPS, flame: PALE_WARM, core: PALE_BONE, trail: PALE_WARM },
  static: { ...WISP_RAMPS, flame: STORM_WARM, core: STORM_BONE, trail: STORM_WARM },
  draw(p, f) {
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
    // A low, soft blue halo, cold as a marsh light.
    p.use('flame');
    p.organic(12 + sway * 0.4, 12.2, 3.2, 3.4, 3, 0.12);
    p.poly([[9.8, 10.6], [10.6, 7.0 + sway * 0.3], [12.2, 10.2]]);
    p.poly([[12.6, 10.2], [14.0 + sway * 0.3, 7.8], [14.8, 10.8]]);
    // Pale blue-white core.
    p.use('core');
    p.organic(12 + sway * 0.3, 12.0, 2.0, 2.3, 7, 0.1);
    p.ellipse(12 + sway * 0.2, 12.2, 0.9, 1.2);
    // A single curling ribbon of light, fading out.
    p.use('trail');
    p.curve([[12, 15.6], [9.2, 17.6], [10.2, 20.2], [8.2, 21.0]], 0.3);
  },
  details(g, f) {
    const p = new Pen(g);
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Core glint.
    p.px(12 + sway * 0.2, 11.6, P.LANTERN);
    p.px(12 + sway * 0.2, 12.4, P.LANTERN);
    // Sparks drifting in a loose figure-eight.
    p.px(8.6 + sway, 9.6, P.MOON);
    p.px(15.4 - sway, 9.2, P.LANTERN);
    p.px(8.0, 13.2, P.MIST);
    p.px(16.0, 13.0, P.MOON);
    p.px(10.2, 8.0, P.MOON);
    p.px(13.8, 7.2, P.LANTERN);
    // Trail beads and drifting motes.
    p.px(8.8, 19.4, P.MIST);
    p.px(15.4, 19.8, P.MOON);
    p.px(15.8, 18.4, P.MIST);
    p.px(16.4, 19.8, P.MOON);
    p.px(14.8, 21.2, P.TWILIGHT);
    // A faint glow on the wet ground.
    p.px(9.8, 22.0, P.TWILIGHT);
    p.px(12.0, 22.2, P.MIST);
    p.px(14.2, 22.0, P.TWILIGHT);
  },
};

/** Registry entries for batch 4, merged into CRYPTID_ART. */
export const BATCH4: Record<string, CreatureArt> = {
  nightcrawler: fresno,
  squonk,
  albatwitch,
  pukwudgie,
  dover_demon: doverDemon,
  hopkinsville_goblin: hopkinsville,
  wisp,
};
