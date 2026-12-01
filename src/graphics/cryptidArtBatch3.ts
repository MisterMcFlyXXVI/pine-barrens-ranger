/**
 * Batch 3 of the upgraded cryptid art: wings, auras and visitors.
 *
 * Mothman, Jersey Devil, Snallygaster, Thunderbird, The Awful,
 * Flatwoods Monster, Indrid Cold.
 *
 * Silhouette first: a winged man, a winged horse, a beaked tentacled
 * reptile, a thunderbird with a lightning crest, a griffin, a floating
 * hooded skirt and a thin suited man.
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
/* Mothman: a tall dark figure with moth wings and red eyes.         */
/* ---------------------------------------------------------------- */

const MOTH_RAMPS: Ramps = {
  body: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
  wing: { dark: P.PINE, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
};

const mothman: CreatureArt = {
  frames: 4,
  seed: 251,
  textures: {},
  ramps: MOTH_RAMPS,
  albino: { ...MOTH_RAMPS, body: PALE_BODY, wing: PALE_BONE },
  static: { ...MOTH_RAMPS, body: STORM_BODY, wing: STORM_BONE },
  draw(p, f) {
    const flap = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Thin legs.
    p.use('body');
    p.thick(10.6, 17.0, 10.2, 22.0, 1.0);
    p.thick(13.4, 17.0, 13.8, 22.0, 1.0);
    // Huge moth wings, spread from the shoulders.
    p.use('wing');
    p.poly([[10.2, 8.0], [4.0, 2.8 + flap], [1.0, 5.8], [1.4, 12.0], [7.0, 14.8], [10.6, 12.4]]);
    p.poly([[13.8, 8.0], [20.0, 2.8 + flap], [23.0, 5.8], [22.6, 12.0], [17.0, 14.8], [13.4, 12.4]]);
    // Tall torso and a small pointed head.
    p.use('body');
    p.organic(12, 12.4, 2.8, 5.6, 3, 0.06);
    p.ellipse(12, 5.4, 2.2, 2.0);
    // Long thin arms.
    p.thick(9.6, 13.0, 8.6, 18.0, 0.7);
    p.thick(14.4, 13.0, 15.4, 18.0, 0.7);
  },
  details(g, f) {
    const p = new Pen(g);
    const flap = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Two burning eyes.
    p.rect(10.2, 5.2, 2, 2, P.RED);
    p.rect(12.6, 5.2, 2, 2, P.RED);
    p.px(10.2, 5.2, P.LANTERN);
    p.px(12.6, 5.2, P.LANTERN);
    // Antennae.
    p.px(11.2, 3.6, P.MIST);
    p.px(10.6, 2.8, P.MIST);
    p.px(10.0, 2.0, P.MIST);
    p.px(12.8, 3.6, P.MIST);
    p.px(13.4, 2.8, P.MIST);
    p.px(14.0, 2.0, P.MIST);
    // Wing veins and pale edges.
    p.px(5.0, 6.0 + flap, P.TWILIGHT);
    p.px(3.4, 8.4, P.TWILIGHT);
    p.px(4.4, 11.0, P.TWILIGHT);
    p.px(8.0, 12.6, P.TWILIGHT);
    p.px(19.0, 6.0 + flap, P.TWILIGHT);
    p.px(20.6, 8.4, P.TWILIGHT);
    p.px(19.6, 11.0, P.TWILIGHT);
    p.px(16.0, 12.6, P.TWILIGHT);
    p.px(2.0, 10.0, P.MIST);
    p.px(22.0, 10.0, P.MIST);
    // Chest ridges.
    p.hline(10.8, 13.2, 12.4, P.PINE);
    p.hline(10.8, 13.2, 13.4, P.PINE);
    p.hline(10.8, 13.2, 14.4, P.SHADOW);
  },
};

/* ---------------------------------------------------------------- */
/* Jersey Devil: horse head, bat wings, hooves and a forked tail.    */
/* ---------------------------------------------------------------- */

const JERSEY_RAMPS: Ramps = {
  hide: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  wing: { dark: P.VOID, mid: P.SHADOW, light: P.CRAN, line: P.VOID },
  mane: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  tail: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  hoof: { dark: P.VOID, mid: P.SHADOW, light: P.CRAN, line: P.VOID },
};

const jerseyDevil: CreatureArt = {
  frames: 4,
  seed: 257,
  textures: {},
  ramps: JERSEY_RAMPS,
  albino: { ...JERSEY_RAMPS, hide: PALE_BODY, wing: PALE_BONE, mane: PALE_BONE, tail: PALE_BONE, hoof: PALE_WARM },
  static: { ...JERSEY_RAMPS, hide: STORM_BODY, wing: STORM_BODY, mane: STORM_BONE, tail: STORM_BONE, hoof: STORM_WARM },
  draw(p, f) {
    const flap = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Bat wings behind the body.
    p.use('wing');
    p.poly([[10.0, 10.4], [5.0, 2.0 + flap], [1.0, 5.0], [0.6, 10.0], [3.2, 13.4], [6.0, 11.6], [8.8, 14.2], [10.6, 12.0]]);
    p.poly([[14.0, 10.4], [19.0, 2.0 + flap], [23.0, 5.0], [23.4, 10.0], [20.8, 13.4], [18.0, 11.6], [15.2, 14.2], [13.4, 12.0]]);
    // Amber forked tail.
    p.use('tail');
    p.curve([[7.5, 13.0], [4.5, 15.0], [2.5, 18.0]], 0.5);
    p.curve([[2.5, 18.0], [1.4, 20.0]], 0.4);
    p.curve([[2.5, 18.0], [3.6, 20.2]], 0.4);
    // Body, thin legs, hooves.
    p.use('hide');
    p.organic(12, 12.5, 3.6, 2.8, 7, 0.06);
    p.thick(10.4, 14.4, 9.6, 20.6, 0.9);
    p.thick(13.6, 14.4, 14.4, 20.6, 0.9);
    p.use('hoof');
    p.ellipse(9.4, 21.2, 1.1, 0.6);
    p.ellipse(14.6, 21.2, 1.1, 0.6);
    // Horse neck and head.
    p.use('hide');
    p.thick(14.0, 11.6, 16.2, 9.2, 1.6);
    p.organic(16.8, 8.2, 2.4, 2.6, 11, 0.06);
    p.ellipse(19.0, 10.0, 2.0, 1.2);
    p.poly([[15.6, 5.8], [16.0, 3.8], [16.8, 6.0]]);
    p.poly([[17.6, 5.6], [18.6, 3.8], [19.0, 6.0]]);
    // Mane down the neck.
    p.use('mane');
    p.curve([[15.0, 10.4], [15.4, 7.6], [16.0, 5.6]], 0.6);
  },
  details(g, f) {
    const p = new Pen(g);
    const flap = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Glowing eye and a long face.
    p.rect(17.0, 7.0, 2, 2, P.LANTERN);
    p.px(17.4, 7.4, P.RED);
    p.px(20.8, 9.8, P.VOID);
    p.hline(19.4, 21.2, 10.6, P.PINE);
    // Mane and wing-finger highlights.
    p.px(15.2, 9.0, P.AMBER);
    p.px(15.6, 6.8, P.LANTERN);
    p.px(3.4, 6.0 + flap, P.AMBER);
    p.px(2.0, 9.0, P.AMBER);
    p.px(5.0, 12.0, P.RUST);
    p.px(19.6, 6.0 + flap, P.AMBER);
    p.px(21.4, 9.0, P.AMBER);
    p.px(19.0, 12.0, P.RUST);
    // Hoof shine and tail forks.
    p.px(9.0, 21.0, P.AMBER);
    p.px(15.0, 21.0, P.AMBER);
    p.px(1.6, 19.6, P.LANTERN);
    p.px(3.4, 19.8, P.LANTERN);
  },
};

/* ---------------------------------------------------------------- */
/* Snallygaster: winged reptile, metal beak, red tentacles.          */
/* ---------------------------------------------------------------- */

const SNALLY_RAMPS: Ramps = {
  reptile: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  wing: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  metal: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT },
  tentacle: { dark: P.CRAN, mid: P.RED, light: P.AMBER, line: P.VOID },
  claw: { dark: P.PINE, mid: P.MOSS, light: P.FERN, line: P.VOID },
};

const snallygaster: CreatureArt = {
  frames: 4,
  seed: 263,
  textures: {},
  ramps: SNALLY_RAMPS,
  albino: { ...SNALLY_RAMPS, reptile: PALE_BODY, wing: PALE_BODY, metal: PALE_BONE, tentacle: PALE_WARM, claw: PALE_BONE },
  static: { ...SNALLY_RAMPS, reptile: STORM_BODY, wing: STORM_BODY, metal: STORM_BONE, tentacle: STORM_WARM, claw: STORM_BONE },
  draw(p, f) {
    const snap = f === 1 ? 1.2 : 0;
    // Bird-like wings.
    p.use('wing');
    p.poly([[8.0, 10.0], [2.0, 3.0], [0.8, 8.0], [1.6, 13.0], [6.5, 14.0]]);
    p.poly([[16.0, 10.0], [22.0, 3.0], [23.2, 8.0], [22.4, 13.0], [17.5, 14.0]]);
    // Barrel body and short legs.
    p.use('reptile');
    p.organic(11.5, 12.5, 4.4, 3.6, 13, 0.08);
    p.thick(10.0, 15.6, 9.4, 20.0, 1.1);
    p.thick(14.0, 15.6, 14.6, 20.0, 1.1);
    p.use('claw');
    p.ellipse(9.0, 20.4, 1.2, 0.6);
    p.ellipse(15.0, 20.4, 1.2, 0.6);
    // Head.
    p.use('reptile');
    p.ellipse(15.8, 7.6, 2.8, 2.4);
    // Metal beak, upper and lower halves.
    p.use('metal');
    p.poly([[17.4, 7.4], [21.6, 9.0], [17.8, 9.6]]);
    p.poly([[17.8, 9.8 + snap], [21.4, 10.4 + snap], [17.8, 11.0 + snap]]);
    // Red tentacles.
    p.use('tentacle');
    p.curve([[15.2, 10.2], [16.0, 13.0], [15.4, 16.0]], 0.6);
    p.curve([[16.4, 10.6], [17.6, 13.6], [17.0, 17.2]], 0.6);
    p.curve([[14.2, 10.8], [13.0, 13.8], [13.6, 16.6]], 0.6);
  },
  details(g, f) {
    const p = new Pen(g);
    const snap = f === 1 ? 2 : 0;
    // Eye under a heavy brow.
    p.hline(14.4, 16.4, 6.2, P.VOID);
    p.px(14.8, 6.8, P.LANTERN);
    p.px(15.4, 6.8, P.LANTERN);
    p.px(14.8, 7.3, P.RED);
    // Beak split and teeth.
    p.hline(18.0, 21.2, 9.7 + snap * 0.5, P.VOID);
    p.px(18.4, 9.0, P.FOG);
    p.px(19.6, 9.4, P.FOG);
    p.px(18.6, 10.2 + snap, P.FOG);
    // Tentacle tips and wing veins.
    p.px(15.4, 16.2, P.AMBER);
    p.px(17.0, 17.4, P.AMBER);
    p.px(13.6, 16.8, P.AMBER);
    p.px(4.0, 6.0, P.MOSS);
    p.px(2.6, 10.0, P.MOSS);
    p.px(20.0, 6.0, P.MOSS);
    p.px(21.4, 10.0, P.MOSS);
    // Breast scales.
    p.px(10.4, 12.0, P.MOSS);
    p.px(12.0, 13.2, P.FERN);
    p.px(13.4, 11.6, P.MOSS);
  },
};

/* ---------------------------------------------------------------- */
/* Thunderbird: a massive wingspan with a lightning crest.           */
/* ---------------------------------------------------------------- */

const THUNDER_RAMPS: Ramps = {
  plumage: { dark: P.PINE, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  crest: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  beak: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  talon: { dark: P.CRAN, mid: P.RED, light: P.AMBER, line: P.VOID },
};

const thunderbird: CreatureArt = {
  frames: 4,
  seed: 269,
  textures: {},
  ramps: THUNDER_RAMPS,
  albino: { ...THUNDER_RAMPS, plumage: PALE_BODY, crest: PALE_BONE, beak: PALE_BONE, talon: PALE_WARM },
  static: { ...THUNDER_RAMPS, plumage: STORM_BODY, crest: STORM_BONE, beak: STORM_BONE, talon: STORM_WARM },
  draw(p, f) {
    const beat = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Tail fan.
    p.use('plumage');
    p.poly([[10.0, 16.0], [7.8, 22.0], [12.0, 20.0], [16.2, 22.0], [14.0, 16.0]]);
    // Huge wings, notched at the trailing edge.
    p.poly([[10.5, 10.0], [4.0, 4.0 + beat], [0.6, 7.0], [1.2, 13.0], [4.0, 11.4], [5.2, 13.6], [8.0, 14.5]]);
    p.poly([[13.5, 10.0], [20.0, 4.0 + beat], [23.4, 7.0], [22.8, 13.0], [20.0, 11.4], [18.8, 13.6], [16.0, 14.5]]);
    // Body and head.
    p.organic(12, 12.8, 2.8, 3.6, 17, 0.06);
    p.ellipse(12, 6.2, 2.2, 1.9);
    // Beak.
    p.use('beak');
    p.poly([[12.6, 7.4], [15.4, 8.4], [12.6, 9.2]]);
    // Lightning crest.
    p.use('crest');
    p.poly([[10.4, 4.6], [9.6, 1.6], [11.2, 3.6], [11.4, 1.2], [12.2, 3.8], [13.0, 1.8], [13.4, 4.8]]);
    // Legs and talons.
    p.use('talon');
    p.thick(10.6, 16.0, 9.8, 20.4, 0.7);
    p.thick(13.4, 16.0, 14.2, 20.4, 0.7);
    p.poly([[9.2, 20.2], [8.2, 22.0], [10.2, 21.2]]);
    p.poly([[14.8, 20.2], [15.8, 22.0], [13.8, 21.2]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const beat = f === 1 ? -1 : f === 2 ? 1 : 0;
    // Eye.
    p.px(11.2, 5.8, P.AMBER);
    p.px(11.8, 5.8, P.AMBER);
    p.px(11.8, 6.2, P.RED);
    // Lightning tips on the wings.
    p.px(3.0, 5.0 + beat, P.LANTERN);
    p.px(2.0, 6.4 + beat, P.LANTERN);
    p.px(1.4, 9.0, P.LANTERN);
    p.px(21.0, 5.0 + beat, P.LANTERN);
    p.px(22.0, 6.4 + beat, P.LANTERN);
    p.px(22.6, 9.0, P.LANTERN);
    // Crest sparks.
    p.px(9.4, 1.0, P.LANTERN);
    p.px(11.4, 0.8, P.LANTERN);
    p.px(13.2, 1.4, P.LANTERN);
    // Feather lines.
    p.px(5.4, 8.0 + beat, P.MIST);
    p.px(7.4, 11.0, P.MIST);
    p.px(18.6, 8.0 + beat, P.MIST);
    p.px(16.6, 11.0, P.MIST);
    p.px(4.6, 12.4, P.MIST);
    p.px(19.4, 12.4, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* The Awful: lion body, eagle head and wings, red talons.           */
/* ---------------------------------------------------------------- */

const AWFUL_RAMPS: Ramps = {
  lion: { dark: P.CRAN, mid: P.RUST, light: P.AMBER, line: P.VOID },
  eagle: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  crest: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  beak: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  talon: { dark: P.CRAN, mid: P.RED, light: P.AMBER, line: P.VOID },
};

const awful: CreatureArt = {
  frames: 4,
  seed: 271,
  textures: {},
  ramps: AWFUL_RAMPS,
  albino: { ...AWFUL_RAMPS, lion: PALE_WARM, eagle: PALE_BODY, crest: PALE_BONE, beak: PALE_BONE, talon: PALE_WARM },
  static: { ...AWFUL_RAMPS, lion: STORM_WARM, eagle: STORM_BODY, crest: STORM_BONE, beak: STORM_BONE, talon: STORM_WARM },
  draw(p, f) {
    const spread = f === 1 ? 1 : 0;
    // Wings raised behind the lion body.
    p.use('eagle');
    p.poly([[13.5, 10.0], [8.0, 3.0 - spread], [4.5, 6.0], [6.5, 11.5], [12.0, 12.5]]);
    p.poly([[14.5, 10.0], [20.0, 3.0 - spread], [23.5, 6.0], [21.5, 11.5], [16.0, 12.5]]);
    // Lion body, rump and four legs.
    p.use('lion');
    p.organic(11, 13.5, 5.4, 3.2, 19, 0.06);
    p.ellipse(6.5, 13.5, 3.0, 2.8);
    p.thick(7.2, 15.4, 6.6, 21.0, 1.2);
    p.thick(9.8, 16.0, 9.4, 21.0, 1.1);
    p.thick(14.2, 16.0, 14.2, 21.0, 1.1);
    p.thick(16.8, 15.4, 17.2, 21.0, 1.2);
    // Tail with a tuft.
    p.curve([[3.8, 13.0], [2.2, 10.4], [2.8, 8.4]], 0.6);
    p.use('eagle');
    p.ellipse(2.8, 7.8, 1.1, 1.0);
    // Eagle neck, head, hooked beak, crest.
    p.use('eagle');
    p.thick(15.0, 12.0, 17.2, 8.6, 1.8);
    p.ellipse(17.6, 7.4, 2.4, 2.2);
    p.use('beak');
    p.poly([[19.4, 7.0], [22.2, 8.6], [19.8, 9.2], [20.4, 10.2], [18.8, 9.4]]);
    p.use('crest');
    p.poly([[16.4, 5.6], [15.6, 2.6], [17.0, 4.4], [17.4, 2.0], [18.0, 4.6], [18.8, 2.6], [19.0, 5.4]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const spread = f === 1 ? 1 : 0;
    // Eagle eye.
    p.hline(16.6, 18.4, 6.4, P.VOID);
    p.px(17.0, 6.8, P.LANTERN);
    p.px(17.6, 6.8, P.AMBER);
    p.px(17.0, 7.2, P.RED);
    // Beak hook and mouth.
    p.px(21.6, 9.0, P.CRAN);
    p.px(20.2, 9.4, P.CRAN);
    // Talons on the front paws.
    p.px(16.2, 21.2, P.RED);
    p.px(17.4, 21.2, P.RED);
    p.px(18.2, 20.8, P.AMBER);
    p.px(6.0, 21.2, P.AMBER);
    p.px(7.2, 21.2, P.AMBER);
    // Wing feather tips.
    p.px(6.0, 5.0 - spread, P.LANTERN);
    p.px(5.0, 8.4, P.AMBER);
    p.px(7.0, 10.6, P.AMBER);
    p.px(18.0, 5.0 - spread, P.LANTERN);
    p.px(19.0, 8.4, P.AMBER);
    p.px(17.0, 10.6, P.AMBER);
    // Lion fur and tail tuft.
    p.px(8.4, 12.2, P.AMBER);
    p.px(12.4, 11.8, P.RUST);
    p.px(2.4, 7.4, P.LANTERN);
    p.px(9.8, 21.2, P.CRAN);
  },
};

/* ---------------------------------------------------------------- */
/* Flatwoods Monster: a floating hooded skirt with red eyes.         */
/* ---------------------------------------------------------------- */

const FLAT_RAMPS: Ramps = {
  skirt: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  cowl: { dark: P.VOID, mid: P.CRAN, light: P.RUST, line: P.VOID },
  face: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
  aura: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.VIOLET },
  claw: { dark: P.PINE, mid: P.FOREST, light: P.FERN, line: P.VOID },
};

const flatwoods: CreatureArt = {
  frames: 4,
  seed: 277,
  textures: {},
  ramps: FLAT_RAMPS,
  albino: { ...FLAT_RAMPS, skirt: PALE_BODY, cowl: PALE_WARM, face: PALE_BODY, aura: PALE_BONE, claw: PALE_BONE },
  static: { ...FLAT_RAMPS, skirt: STORM_BODY, cowl: STORM_WARM, face: STORM_BODY, aura: STORM_BONE, claw: STORM_BONE },
  draw(p, f) {
    const bob = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Bell-shaped armored skirt with a scalloped hem.
    p.use('skirt');
    p.poly([
      [8.0, 9.0 + bob], [5.2, 15.0 + bob], [3.4, 18.4 + bob], [6.0, 19.4 + bob],
      [8.0, 18.8 + bob], [10.0, 19.6 + bob], [12.0, 18.8 + bob], [14.0, 19.6 + bob],
      [16.0, 18.8 + bob], [18.0, 19.4 + bob], [20.6, 18.4 + bob], [18.8, 15.0 + bob], [16.0, 9.0 + bob],
    ]);
    // Torso beneath the hood.
    p.organic(12, 11.4 + bob, 3.8, 3.0, 3, 0.06);
    // Spade-shaped cowl.
    p.use('cowl');
    p.poly([
      [12.0, 1.6 + bob], [15.6, 4.8 + bob], [15.4, 8.2 + bob],
      [12.0, 9.4 + bob], [8.6, 8.2 + bob], [8.4, 4.8 + bob],
    ]);
    // Dark face inside the hood.
    p.use('face');
    p.ellipse(12, 6.0 + bob, 2.2, 1.7);
    // Thin clawed arms.
    p.use('skirt');
    p.thick(8.4, 12.2 + bob, 6.2, 15.2 + bob, 0.7);
    p.thick(15.6, 12.2 + bob, 17.8, 15.2 + bob, 0.7);
  },
  details(g, f) {
    const p = new Pen(g);
    const bob = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Two red eyes in the black face.
    p.rect(10.4, 5.2 + bob, 2, 2, P.RED);
    p.rect(12.4, 5.2 + bob, 2, 2, P.RED);
    p.px(10.4, 5.2 + bob, P.LANTERN);
    p.px(12.4, 5.2 + bob, P.LANTERN);
    // Claws at the arm ends.
    p.px(5.8, 15.4 + bob, P.FERN);
    p.px(6.2, 16.0 + bob, P.FERN);
    p.px(18.2, 15.4 + bob, P.FERN);
    p.px(17.8, 16.0 + bob, P.FERN);
    // Skirt seams and a pale hem.
    p.hline(5.4, 9.4, 13.0 + bob, P.MOSS);
    p.hline(14.6, 18.6, 13.0 + bob, P.MOSS);
    p.px(4.0, 18.6 + bob, P.FERN);
    p.px(12.0, 19.8 + bob, P.FERN);
    p.px(20.0, 18.6 + bob, P.FERN);
    // Violet aura.
    p.px(3.0, 9.0 + bob, P.MOON);
    p.px(21.0, 9.0 + bob, P.MOON);
    p.px(2.2, 13.0, P.VIOLET);
    p.px(21.8, 13.0, P.VIOLET);
    p.px(5.0, 4.0 + bob, P.VIOLET);
    p.px(19.0, 4.0 + bob, P.VIOLET);
    p.px(12.0, 0.8 + bob, P.MOON);
  },
};

/* ---------------------------------------------------------------- */
/* Indrid Cold: a thin man in a green suit with a shadow face.       */
/* ---------------------------------------------------------------- */

const INDRID_RAMPS: Ramps = {
  suit: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  shirt: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.TWILIGHT },
  face: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
  skin: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  shoe: { dark: P.VOID, mid: P.SHADOW, light: P.PINE, line: P.VOID },
  hand: { dark: P.MOSS, mid: P.FERN, light: P.FOG, line: P.PINE },
};

const indrid: CreatureArt = {
  frames: 4,
  seed: 281,
  textures: {},
  ramps: INDRID_RAMPS,
  albino: {
    ...INDRID_RAMPS,
    suit: PALE_BODY,
    shirt: PALE_BONE,
    face: { dark: P.TWILIGHT, mid: P.VIOLET, light: P.MOON, line: P.VIOLET },
    skin: PALE_WARM,
    shoe: PALE_BODY,
    hand: PALE_BONE,
  },
  static: {
    ...INDRID_RAMPS,
    suit: STORM_BODY,
    shirt: STORM_BONE,
    face: { dark: P.VOID, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
    skin: STORM_BODY,
    shoe: STORM_BODY,
    hand: STORM_BONE,
  },
  draw(p, f) {
    const shimmer = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Legs and shoes.
    p.use('suit');
    p.thick(10.6, 15.6, 10.2, 21.6, 1.2);
    p.thick(13.4, 15.6, 13.8, 21.6, 1.2);
    p.use('shoe');
    p.ellipse(9.8, 22.2, 1.4, 0.6);
    p.ellipse(14.2, 22.2, 1.4, 0.6);
    // Narrow suited torso.
    p.use('suit');
    p.organic(12, 11.6, 3.0, 4.4, 7, 0.06);
    // Arms and pale hands.
    p.thick(9.2, 10.0, 8.2, 15.0, 0.8);
    p.thick(14.8, 10.0, 15.8, 15.0, 0.8);
    p.use('hand');
    p.ellipse(8.0, 15.4, 0.7, 0.8);
    p.ellipse(16.0, 15.4, 0.7, 0.8);
    // Shirt front.
    p.use('shirt');
    p.poly([[10.8, 8.8], [12.0, 10.2], [13.2, 8.8], [12.0, 13.4]]);
    // Head, pale rim and shadowed face.
    p.use('skin');
    p.ellipse(12, 6.4, 2.4, 2.4);
    p.use('face');
    p.ellipse(12, 6.6, 2.0, 1.9);
    // A faint shimmer along the suit edge.
    p.use('suit');
    p.px(9.2, 11.0 + shimmer * 0.3);
    p.px(9.4, 13.0);
  },
  details(g, f) {
    const p = new Pen(g);
    const shim = f === 1 ? 1 : f === 2 ? -1 : 0;
    // The wide grin, floating in the dark.
    p.hline(9.8, 14.2, 6.8, P.FOG);
    p.px(9.6, 6.6, P.FOG);
    p.px(14.4, 6.6, P.FOG);
    p.px(10.0, 7.0, P.MIST);
    p.px(14.0, 7.0, P.MIST);
    // Two small bright eyes above the grin.
    p.px(10.8, 5.6, P.LANTERN);
    p.px(13.0, 5.6, P.LANTERN);
    // Shirt collar, tie and buttons.
    p.px(10.6, 9.0, P.FOG);
    p.px(13.4, 9.0, P.FOG);
    p.hline(12.0, 12.0, 9.6, P.CRAN);
    p.px(12.0, 10.4, P.CRAN);
    p.px(12.0, 11.8, P.MIST);
    p.px(12.0, 13.0, P.MIST);
    // Suit shimmer.
    p.px(9.4, 10.4 + shim * 0.5, P.FERN);
    p.px(9.4, 12.6 - shim * 0.5, P.MOSS);
    p.px(14.8, 11.6 + shim * 0.5, P.FERN);
    p.px(10.4, 16.6 - shim * 0.5, P.MOSS);
    // Frame 3: the grin edges catch the light.
    if (f === 3) {
      p.px(9.4, 6.4, P.LANTERN);
      p.px(14.6, 6.4, P.LANTERN);
    }
  },
};

/** Registry entries for batch 3, merged into CRYPTID_ART. */
export const BATCH3: Record<string, CreatureArt> = {
  mothman,
  jersey_devil: jerseyDevil,
  snallygaster,
  thunderbird,
  awful,
  flatwoods,
  indrid_cold: indrid,
};
