/**
 * Batch 2 of the upgraded cryptid art: the water and bog roster.
 *
 * Hoop Snake, Altamaha-ha, Chessie, Bessie, Van Meter Visitor, Loveland Frog,
 * Ole Slippery Skin.
 *
 * Silhouette first: each one owns a distinct outline (a wheel, three humps,
 * a periscoping neck, an S with barbels, a horned bat-winged figure, an upright frog, a bear)
 * before any shading or detail is added.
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
/* Hoop Snake: a green ring of body with its tail in its jaws.       */
/* ---------------------------------------------------------------- */

const HOOP_RAMPS: Ramps = {
  scale: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  belly: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  head: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.VOID },
};

const hoopSnake: CreatureArt = {
  frames: 4,
  seed: 211,
  textures: {},
  ramps: HOOP_RAMPS,
  albino: { ...HOOP_RAMPS, scale: PALE_BODY, belly: PALE_WARM, head: PALE_BODY },
  static: { ...HOOP_RAMPS, scale: STORM_BODY, belly: STORM_WARM, head: STORM_BODY },
  draw(p) {
    // One thick loop, tail tip meeting the jaws at the upper left.
    p.use('scale');
    p.curve(
      [
        [9.0, 6.2], [13.8, 5.6], [18.0, 8.6], [19.7, 13.0], [18.0, 18.0],
        [13.4, 21.0], [7.8, 20.2], [3.9, 16.8], [3.2, 11.8], [5.0, 7.8], [7.0, 6.4],
      ],
      1.7,
    );
    // Head and snout clamp shut on the tapered tail.
    p.use('head');
    p.ellipse(8.4, 5.2, 2.7, 2.1);
    p.thick(8.4, 5.4, 5.6, 6.2, 0.95);
    p.thick(7.8, 6.9, 6.0, 7.2, 0.4);
    // The pale tail tip runs over the lower jaw, into the mouth.
    p.use('belly');
    p.thick(7.8, 7.2, 5.2, 6.4, 0.55);
  },
  details(g, f) {
    const p = new Pen(g);
    // Scale diamonds travel around the ring, so the wheel reads as rolling.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + f * 0.34;
      const x = 11.6 + Math.cos(a) * 7.9;
      const y = 13.3 + Math.sin(a) * 7.9;
      p.px(x, y, P.FERN);
      p.px(x + 1, y + 1, P.MOSS);
      p.px(x - 1, y + 1, P.PINE);
    }
    // Lantern eye at the top of the head.
    p.rect(7.6, 4.5, 2, 2, P.LANTERN);
    p.px(8.3, 4.5, P.RED);
    p.px(8.3, 5.0, P.RED);
    p.px(7.6, 4.5, P.FOG);
    // Dark jaw lines above and below the pale tail tip.
    p.hline(5.4, 7.8, 6.0, P.VOID);
    p.hline(5.4, 7.6, 7.5, P.VOID);
    p.px(5.6, 5.8, P.FOG);
    p.px(6.2, 5.9, P.FOG);
    p.px(6.2, 7.6, P.FOG);
    p.px(5.0, 6.8, P.PINE);
    p.px(7.2, 7.8, P.SHADOW);
    // A shed scale glint.
    p.px(18.6, 16.6, P.FERN);
  },
};

/* ---------------------------------------------------------------- */
/* Altamaha-ha: three humps, fern fins, a sturgeon snout.            */
/* ---------------------------------------------------------------- */

const ALTA_RAMPS: Ramps = {
  hide: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  fin: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  belly: { dark: P.PINE, mid: P.MOSS, light: P.FERN, line: P.PINE },
};

const altamaha: CreatureArt = {
  frames: 4,
  seed: 223,
  textures: {},
  ramps: ALTA_RAMPS,
  albino: { ...ALTA_RAMPS, hide: PALE_BODY, fin: PALE_BONE, belly: PALE_WARM },
  static: { ...ALTA_RAMPS, hide: STORM_BODY, fin: STORM_BONE, belly: STORM_WARM },
  draw(p, f) {
    const w = f === 1 ? 1 : f === 2 ? -1 : 0; // sine phase
    // Three humps, tail low at the left, head lifted at the right.
    p.use('hide');
    p.curve(
      [
        [2.8, 18.2], [5.6, 12.8 + w], [8.8, 16.6], [12.2, 11.0 + w],
        [15.4, 15.6], [18.2, 10.4 + w], [20.2, 8.6],
      ],
      2.0,
    );
    // Sturgeon head and snout.
    p.ellipse(20.6, 8.2, 2.6, 2.2);
    p.use('fin');
    p.ellipse(22.4, 9.1, 1.5, 1.0);
    // Tall fern fins on each hump, plus a split tail fin.
    p.poly([[4.4, 11.8 + w], [5.2, 8.2 + w], [6.2, 11.6 + w]]);
    p.poly([[11.1, 10.2 + w], [11.9, 6.6 + w], [12.9, 10.0 + w]]);
    p.poly([[17.1, 9.6 + w], [17.9, 6.2 + w], [18.8, 9.4 + w]]);
    p.poly([[3.0, 18.0], [1.0, 15.2], [1.2, 20.6]]);
    p.poly([[3.4, 18.6], [1.6, 20.8], [2.2, 18.2]]);
    // A pale underside running the length of the body.
    p.use('belly');
    p.curve(
      [[3.4, 19.6], [6.0, 14.8 + w], [9.0, 18.6], [12.4, 13.0 + w], [15.6, 17.6], [18.4, 12.4 + w]],
      0.45,
    );
  },
  details(g, f) {
    const p = new Pen(g);
    const w = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Eye in a dark socket, nostril, long mouth.
    p.hline(19.0, 21.4, 7.0 + w, P.VOID);
    p.px(19.5, 7.3 + w, P.LANTERN);
    p.px(20.2, 7.3 + w, P.LANTERN);
    p.px(19.5, 7.8 + w, P.RED);
    p.px(23.2, 8.9 + w, P.VOID);
    p.hline(21.2, 23.4, 9.5 + w, P.PINE);
    // Gill slits and lateral line.
    for (const x of [18.6, 19.2]) {
      p.px(x, 9.8 + w, P.PINE);
      p.px(x, 10.4 + w, P.PINE);
    }
    for (const [x, y] of [[6.6, 14.0], [9.4, 17.0], [13.2, 14.6]]) p.px(x, y, P.MOSS);
    // Fin rays.
    p.px(5.2, 10.4 + w, P.FERN);
    p.px(12.0, 9.0 + w, P.FERN);
    p.px(18.0, 8.4 + w, P.FERN);
    // A trace of water on the back.
    p.px(15.8, 13.8, P.MIST);
    p.px(16.2, 13.4, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* Chessie: a dark-teal neck periscoping out of a coil.              */
/* ---------------------------------------------------------------- */

const CHESSIE_RAMPS: Ramps = {
  hide: { dark: P.VOID, mid: P.PINE, light: P.TWILIGHT, line: P.VOID },
  belly: { dark: P.PINE, mid: P.TWILIGHT, light: P.MIST, line: P.VOID },
  ridge: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.VOID },
};

const chessie: CreatureArt = {
  frames: 4,
  seed: 227,
  textures: {},
  ramps: CHESSIE_RAMPS,
  albino: { ...CHESSIE_RAMPS, hide: PALE_BODY, belly: PALE_WARM, ridge: PALE_BONE },
  static: { ...CHESSIE_RAMPS, hide: STORM_BODY, belly: STORM_WARM, ridge: STORM_BONE },
  draw(p, f) {
    const dip = f === 1 ? 1.4 : f === 2 ? 0.5 : 0;
    // A half-sunk coil with a real hole, then a long neck.
    p.use('hide');
    p.curve(
      [[4.0, 19.8], [3.6, 16.6], [6.0, 14.4], [10.0, 14.6], [13.2, 16.6], [13.6, 19.4], [10.8, 20.8], [7.6, 20.4], [5.4, 18.6]],
      1.9,
    );
    p.curve([[13.2, 16.6], [15.0, 12.4], [15.6, 8.0 + dip]], 1.8);
    // Horse head, long muzzle and two upright ears.
    p.ellipse(16.6, 5.6 + dip, 2.6, 2.2);
    p.ellipse(18.8, 6.6 + dip, 2.2, 1.3);
    p.poly([[15.0, 3.6 + dip], [15.4, 1.4 + dip], [16.4, 3.8 + dip]]);
    p.poly([[17.6, 3.4 + dip], [18.4, 1.4 + dip], [18.9, 3.9 + dip]]);
    // A ridged crest down the back of the neck.
    p.use('ridge');
    for (let i = 0; i < 5; i++) {
      const y = 15.2 - i * 1.9 + dip * 0.5;
      p.poly([[14.0, y], [12.4, y - 0.9], [14.1, y - 1.5]]);
    }
    // A pale throat.
    p.use('belly');
    p.curve([[16.6, 7.4 + dip], [14.8, 11.0], [14.2, 15.4]], 0.5);
  },
  details(g, f) {
    const p = new Pen(g);
    const dip = f === 1 ? 1.4 : f === 2 ? 0.5 : 0;
    // Lantern-red eye, nostril and jaw line.
    p.hline(15.2, 17.2, 4.8 + dip, P.VOID);
    p.px(15.6, 5.1 + dip, P.RED);
    p.px(16.2, 5.1 + dip, P.RED);
    p.px(15.6, 5.6 + dip, P.LANTERN);
    p.px(20.6, 6.5 + dip, P.VOID);
    p.px(19.4, 5.8 + dip, P.MIST);
    p.px(20.2, 6.0 + dip, P.MIST);
    p.hline(19.4, 21.0, 7.5 + dip, P.PINE);
    // Crest tips and oil-slick sheen.
    p.px(12.6, 15.0, P.MOON);
    p.px(12.7, 13.1, P.MIST);
    p.px(12.8, 11.2, P.MOON);
    p.px(4.6, 16.8, P.MIST);
    p.px(6.0, 14.6, P.MIST);
    p.px(10.4, 14.8, P.TWILIGHT);
    // Ripples where the coil breaks the surface.
    p.px(3.0, 21.0, P.FOG);
    p.px(5.4, 21.3, P.MIST);
    p.px(8.0, 21.0, P.FOG);
  },
};

/* ---------------------------------------------------------------- */
/* Bessie: a mossy serpent with two long amber barbels.              */
/* ---------------------------------------------------------------- */

const BESSIE_RAMPS: Ramps = {
  hide: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  belly: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  barbel: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  fin: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
};

const bessie: CreatureArt = {
  frames: 4,
  seed: 229,
  textures: {},
  ramps: BESSIE_RAMPS,
  albino: { ...BESSIE_RAMPS, hide: PALE_BODY, belly: PALE_WARM, barbel: PALE_BONE, fin: PALE_BONE },
  static: { ...BESSIE_RAMPS, hide: STORM_BODY, belly: STORM_WARM, barbel: STORM_BONE, fin: STORM_BONE },
  draw(p, f) {
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Chunky S body, broad at the shoulder.
    p.use('hide');
    p.curve(
      [[3.2, 20.4], [4.8, 16.4], [8.4, 14.8], [11.4, 16.0], [13.6, 12.4], [13.8, 8.4 + sway]],
      2.1,
    );
    // Broad blunt head and snout, separated from the neck.
    p.ellipse(16.0, 6.4, 3.0, 2.4);
    p.ellipse(19.0, 7.2, 2.2, 1.4);
    p.use('belly');
    p.curve([[14.6, 8.4], [17.6, 9.4], [20.4, 8.6]], 0.45);
    // The barbels: two long amber whiskers trailing off the snout.
    p.use('barbel');
    p.curve([[20.2, 8.2], [21.4, 10.8 + sway], [21.2, 13.6]], 0.35);
    p.curve([[21.2, 7.6], [22.8, 9.4 + sway], [23.2, 11.8]], 0.32);
    // Low dorsal fins standing proud of the back.
    p.use('fin');
    p.poly([[9.6, 14.6], [10.8, 11.6], [11.8, 14.2]]);
    p.poly([[12.0, 13.2], [13.2, 10.4], [13.9, 12.9]]);
  },
  details(g, f) {
    const p = new Pen(g);
    const sway = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Lantern eye under a heavy brow.
    p.hline(14.2, 16.8, 5.2, P.VOID);
    p.px(14.7, 5.6, P.LANTERN);
    p.px(15.4, 5.6, P.LANTERN);
    p.px(14.7, 6.1, P.RED);
    // Mouth, nostril and barbel highlights.
    p.hline(19.4, 21.8, 7.4, P.PINE);
    p.px(20.6, 8.0, P.LANTERN);
    p.px(21.4, 11.8 + sway, P.LANTERN);
    p.px(23.0, 10.4 + sway, P.AMBER);
    p.px(23.2, 11.2 + sway, P.LANTERN);
    // Scales and surface ripples.
    p.px(6.2, 17.4, P.MOSS);
    p.px(9.0, 15.6, P.FERN);
    p.px(11.2, 14.4, P.MOSS);
    p.px(2.2, 21.0, P.MIST);
    p.px(4.8, 21.2, P.FOG);
    p.px(7.6, 21.0, P.MIST);
  },
};

/* ---------------------------------------------------------------- */
/* Van Meter Visitor: bat-winged figure with a blazing brow horn.    */
/* ---------------------------------------------------------------- */

const VISITOR_RAMPS: Ramps = {
  hide: { dark: P.TWILIGHT, mid: P.VIOLET, light: P.MIST, line: P.VOID },
  wing: { dark: P.VOID, mid: P.TWILIGHT, light: P.VIOLET, line: P.VOID },
  belly: { dark: P.TWILIGHT, mid: P.MIST, light: P.FOG, line: P.VOID },
  horn: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.RUST },
};

const vanMeterVisitor: CreatureArt = {
  frames: 2,
  seed: 233,
  textures: { hide: 'smooth', wing: 'smooth', belly: 'smooth', horn: 'smooth' },
  ramps: VISITOR_RAMPS,
  albino: { ...VISITOR_RAMPS, hide: PALE_BODY, wing: PALE_WARM, belly: PALE_BONE, horn: PALE_BONE },
  static: { ...VISITOR_RAMPS, hide: STORM_BODY, wing: STORM_WARM, belly: STORM_BONE, horn: STORM_BONE },
  draw(p, f) {
    const lift = f ? -1.1 : 0.7; // the wings beat between the two frames
    const bob = f ? -0.4 : 0.2;
    // Broad bat wings, scalloped between long finger bones.
    p.use('wing');
    p.poly([[10.6, 10.2 + bob], [7.2, 7.0 + lift], [2.8, 4.2 + lift], [0.8, 8.8 + lift * 0.5], [3.0, 8.4 + lift * 0.4], [1.8, 12.2], [4.4, 11.4], [3.8, 15.2], [6.2, 13.0], [7.4, 14.8], [9.2, 12.8], [10.4, 13.4]]);
    p.poly([[13.4, 10.2 + bob], [16.8, 7.0 + lift], [21.2, 4.2 + lift], [23.2, 8.8 + lift * 0.5], [21.0, 8.4 + lift * 0.4], [22.2, 12.2], [19.6, 11.4], [20.2, 15.2], [17.8, 13.0], [16.6, 14.8], [14.8, 12.8], [13.6, 13.4]]);
    p.thick(10.8, 10.6 + bob, 3.0, 4.6 + lift, 0.55);
    p.thick(13.2, 10.6 + bob, 21.0, 4.6 + lift, 0.55);
    // Lean torso and pale belly.
    p.use('hide');
    p.organic(12, 13.0 + bob, 2.7, 3.9, 5, 0.06);
    p.use('belly');
    p.organic(12, 14.4 + bob, 1.8, 2.2, 7, 0.08);
    // Bent legs with broad three-toed feet.
    p.use('hide');
    p.thick(10.8, 16.0 + bob, 10.2, 20.6, 0.75);
    p.thick(13.2, 16.0 + bob, 13.8, 20.6, 0.75);
    p.use('belly');
    p.ellipse(9.6, 21.0, 1.3, 0.55);
    p.ellipse(14.4, 21.0, 1.3, 0.55);
    // Small clawed arms folded at the chest.
    p.use('hide');
    p.thick(10.4, 12.4 + bob, 8.8, 14.6, 0.5);
    p.thick(13.6, 12.4 + bob, 15.2, 14.6, 0.5);
    // Head with a short, blunt horn on the brow.
    p.organic(12, 8.0 + bob, 1.9, 1.7, 3, 0.05);
    p.use('horn');
    p.thick(12, 6.8 + bob, 12, 4.8 + bob, 0.75);
    p.ellipse(12, 4.3 + bob, 0.95, 0.85);
  },
  details(g, f) {
    const p = new Pen(g);
    const bob = f ? -0.4 : 0.2;
    // Big lamp-yellow eyes, no red glow: its light is on its brow.
    p.rect(10, 8, 2, 2, P.LANTERN); p.px(10, 8, P.FOG); p.px(11, 9, P.VOID);
    p.rect(13, 8, 2, 2, P.LANTERN); p.px(13, 8, P.FOG); p.px(14, 9, P.VOID);
    // Beak-like mouth and tiny fangs.
    p.hline(11.2, 12.8, 9.0 + bob, P.VOID);
    p.px(11.4, 8.7 + bob, P.RUST);
    p.px(12.6, 8.7 + bob, P.RUST);
    // Wing finger bones.
    p.line(8.0, 8.0 + bob, 3.2, 5.4, P.TWILIGHT);
    p.line(7.0, 10.4, 2.0, 10.0, P.TWILIGHT);
    p.line(16.0, 8.0 + bob, 20.8, 5.4, P.TWILIGHT);
    p.line(17.0, 10.4, 22.0, 10.0, P.TWILIGHT);
    // Toes.
    p.px(8.6, 21.2, P.PINE); p.px(9.6, 21.3, P.PINE); p.px(10.6, 21.2, P.PINE);
    p.px(13.4, 21.2, P.PINE); p.px(14.4, 21.3, P.PINE); p.px(15.4, 21.2, P.PINE);
    // The horn's beam, stronger on the second frame.
    p.px(12, 3, P.LANTERN);
    if (f) {
      p.px(12, 2, P.FOG); p.px(12, 1, P.MOON);
      p.px(10, 2, P.LANTERN); p.px(14, 2, P.LANTERN);
      p.px(9, 1, P.MOON); p.px(15, 1, P.MOON);
    } else {
      p.px(11, 3, P.AMBER); p.px(13, 3, P.AMBER);
      p.px(12, 2, P.FOG);
    }
  },
};

/* ---------------------------------------------------------------- */
/* Loveland Frog: upright frog in an amber vest, sparking wand.      */
/* ---------------------------------------------------------------- */

const LOVELAND_RAMPS: Ramps = {
  skin: { dark: P.PINE, mid: P.FOREST, light: P.MOSS, line: P.VOID },
  belly: { dark: P.FOREST, mid: P.MOSS, light: P.FERN, line: P.PINE },
  vest: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  wand: { dark: P.MIST, mid: P.FOG, light: P.LANTERN, line: P.PINE },
};

const lovelandFrog: CreatureArt = {
  frames: 4,
  seed: 239,
  textures: {},
  ramps: LOVELAND_RAMPS,
  albino: { ...LOVELAND_RAMPS, skin: PALE_BODY, belly: PALE_WARM, vest: PALE_BONE, wand: PALE_BONE },
  static: { ...LOVELAND_RAMPS, skin: STORM_BODY, belly: STORM_WARM, vest: STORM_BONE, wand: STORM_BONE },
  draw(p, f) {
    const wave = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Long bent frog legs.
    p.use('skin');
    p.thick(10.2, 15.8, 8.2, 19.2, 1.4);
    p.thick(8.2, 19.2, 9.6, 22.2, 1.1);
    p.thick(13.8, 15.8, 15.8, 19.2, 1.4);
    p.thick(15.8, 19.2, 14.4, 22.2, 1.1);
    p.use('belly');
    p.ellipse(9.6, 22.4, 1.6, 0.7);
    p.ellipse(14.4, 22.4, 1.6, 0.7);
    // Torso and amber vest.
    p.use('skin');
    p.organic(12, 12.4, 3.6, 4.2, 11, 0.08);
    p.use('vest');
    p.organic(12, 11.8, 3.5, 3.5, 13, 0.1);
    p.use('belly');
    p.organic(12, 13.8, 2.0, 2.4, 17, 0.1);
    // Arms.
    p.use('skin');
    p.thick(9.4, 10.4, 7.4, 13.0, 1.0);
    p.thick(7.4, 13.0, 8.2, 15.2, 0.9);
    p.thick(14.6, 10.4, 16.6, 12.8, 1.0);
    p.thick(16.6, 12.8, 16.9, 14.8, 0.9);
    // Head with a wide frog mouth line.
    p.use('skin');
    p.organic(12, 6.6, 4.0, 3.2, 19, 0.06);
    // The wand, held up in the right hand.
    p.use('wand');
    p.thick(17.0, 14.6 + wave * 0.3, 19.2, 9.4 + wave, 0.5);
    p.px(19.4, 8.8 + wave);
    p.px(19.8, 8.4 + wave);
  },
  details(g, f) {
    const p = new Pen(g);
    const wave = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Bulging frog eyes on top of the head.
    for (const x of [9.2, 13.6]) {
      p.ellipse(x + 1, 3.8, 1.8, 1.6, P.PINE);
      p.ellipse(x + 1, 3.8, 1.3, 1.1, P.LANTERN);
      p.hline(x + 0.6, x + 1.6, 3.8, P.RED);
      p.px(x + 0.4, 3.2, P.FOG);
    }
    // Wide mouth, turned up at the corners.
    p.hline(9.6, 14.4, 7.4, P.VOID);
    p.px(9.4, 7.0, P.VOID);
    p.px(14.6, 7.0, P.VOID);
    p.px(9.6, 7.6, P.SHADOW);
    p.px(14.4, 7.6, P.SHADOW);
    p.hline(10.6, 13.4, 15.8, P.FOREST);
    // Vest: lapels, buttons and pocket.
    p.hline(10.2, 11.4, 9.6, P.CRAN);
    p.hline(12.6, 13.8, 9.6, P.CRAN);
    p.px(12.0, 10.6, P.LANTERN);
    p.px(12.0, 12.2, P.LANTERN);
    p.px(13.2, 13.0, P.CRAN);
    // Webbed toes.
    for (const x of [8.4, 9.6, 10.8]) p.px(x, 22.8, P.FERN);
    for (const x of [13.4, 14.6, 15.8]) p.px(x, 22.8, P.FERN);
    // Wand spark: a bright core and four rays.
    p.px(19.4, 8.6 + wave, P.LANTERN);
    p.px(18.6, 8.0 + wave, P.VIOLET);
    p.px(20.2, 8.0 + wave, P.VIOLET);
    p.px(19.4, 7.2 + wave, P.VIOLET);
    p.px(19.4, 9.4 + wave, P.VIOLET);
    p.px(18.8, 9.0 + wave, P.MOON);
  },
};

/* ---------------------------------------------------------------- */
/* Ole Slippery Skin: an oil-sheened black bear by the springs.      */
/* ---------------------------------------------------------------- */

const SLICK_RAMPS: Ramps = {
  fur: { dark: P.VOID, mid: P.SHADOW, light: P.TWILIGHT, line: P.VOID },
  sheen: { dark: P.TWILIGHT, mid: P.MIST, light: P.MOON, line: P.VOID },
  sulfur: { dark: P.RUST, mid: P.AMBER, light: P.LANTERN, line: P.CRAN },
  water: { dark: P.TWILIGHT, mid: P.MIST, light: P.FOG, line: P.VOID },
};

const slipperySkin: CreatureArt = {
  frames: 4,
  seed: 241,
  textures: {},
  ramps: SLICK_RAMPS,
  albino: { ...SLICK_RAMPS, fur: PALE_BODY, sheen: PALE_BONE, sulfur: PALE_BONE, water: PALE_BONE },
  static: { ...SLICK_RAMPS, fur: STORM_BODY, sheen: STORM_BONE, sulfur: STORM_BONE, water: STORM_BONE },
  draw(p, f) {
    const shim = f === 1 ? 0.6 : f === 2 ? -0.4 : 0;
    // Four heavy legs and a short tail.
    p.use('fur');
    p.thick(6.2, 16.4, 5.8, 21.8, 1.7);
    p.thick(9.4, 16.8, 9.4, 21.8, 1.5);
    p.thick(15.0, 16.4, 15.0, 21.8, 1.7);
    p.thick(18.0, 16.2, 18.4, 21.8, 1.5);
    p.thick(3.4, 13.2, 2.0, 14.8, 0.9);
    p.ellipse(5.6, 22.2, 1.5, 0.7);
    p.ellipse(9.4, 22.0, 1.4, 0.7);
    p.ellipse(15.0, 22.2, 1.5, 0.7);
    p.ellipse(18.4, 22.0, 1.4, 0.7);
    // Heavy body, rump and shoulder hump.
    p.organic(10.4, 13.8, 6.4, 4.2, 17, 0.08);
    p.organic(5.6, 14.4, 3.2, 3.4, 19, 0.1);
    p.organic(15.0, 12.0, 3.4, 3.4, 23, 0.08);
    // Head, blue-sheened muzzle, two round ears.
    p.organic(18.8, 11.6, 3.2, 2.8, 29, 0.06);
    p.use('sheen');
    p.ellipse(21.0, 12.6, 1.7, 1.2);
    p.use('fur');
    p.ellipse(17.0, 7.6, 1.2, 1.1);
    p.ellipse(20.4, 7.4, 1.2, 1.1);
    // Oil beads catch the light along the spine.
    p.use('sheen');
    p.curve([[5.2, 11.4], [6.4, 10.8]], 0.5);
    p.curve([[8.4, 10.1 + shim], [10.2, 10.2]], 0.5);
    p.curve([[12.2, 10.3], [13.8, 9.9]], 0.5);
    p.curve([[15.8, 9.3 + shim], [17.2, 9.6]], 0.5);
  },
  details(g, f) {
    const p = new Pen(g);
    const shim = f === 1 ? 1 : f === 2 ? -1 : 0;
    // Small red eye in a black socket.
    p.hline(17.4, 19.6, 10.6, P.VOID);
    p.px(18.0, 11.1, P.RED);
    p.px(18.5, 11.1, P.RED);
    p.px(18.0, 11.5, P.LANTERN);
    p.px(18.8, 10.6, P.TWILIGHT);
    p.px(20.0, 11.4, P.MIST);
    // Nose, mouth and a pale chin.
    p.px(22.9, 12.4, P.VOID);
    p.px(22.8, 12.0, P.TWILIGHT);
    p.hline(20.4, 22.8, 13.4, P.SHADOW);
    p.px(20.8, 13.7, P.TWILIGHT);
    p.px(21.6, 13.6, P.MIST);
    // Ear insides and a sheen on the flank.
    p.px(17.0, 7.6, P.TWILIGHT);
    p.px(20.4, 7.4, P.TWILIGHT);
    p.px(9.0, 12.4, P.TWILIGHT);
    p.px(12.0, 11.9, P.MIST);
    // Claws on the front paws.
    p.px(17.6, 22.4, P.FOG);
    p.px(18.8, 22.4, P.FOG);
    p.px(4.8, 22.4, P.FOG);
    // Spring water dripping off the belly.
    p.px(7.6, 18.6 + shim * 0.5, P.MIST);
    p.px(7.6, 19.8 + shim, P.FOG);
    p.px(12.8, 18.4 + shim * 0.5, P.MIST);
    p.px(12.8, 19.6 + shim, P.TWILIGHT);
    // Sulfur fumes curling off the shoulder.
    p.px(16.6, 7.2 - shim * 0.4, P.AMBER);
    p.px(17.2, 6.2 - shim * 0.4, P.LANTERN);
    p.px(16.8, 5.2 - shim * 0.4, P.AMBER);
    p.px(17.4, 4.2 - shim * 0.4, P.LANTERN);
    p.px(4.8, 9.4, P.AMBER);
    p.px(4.4, 8.2, P.LANTERN);
  },
};

/** Registry entries for batch 2, merged into CRYPTID_ART. */
export const BATCH2: Record<string, CreatureArt> = {
  hoop_snake: hoopSnake,
  altamaha,
  chessie,
  bessie,
  van_meter_visitor: vanMeterVisitor,
  loveland_frog: lovelandFrog,
  slippery_skin: slipperySkin,
};
